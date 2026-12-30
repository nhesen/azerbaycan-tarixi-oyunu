"""Offline palace entrance, stair mesh, pedestrian contact and return in Chromium."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

# OSM footprint of the residence in Atlas metres, independent of sites[].
# Its west face is at x=-777 m. The recess must not enter the building.
CYPRESSES = """()=>{
 // Measure across the sun direction in metres. Only opaque triangles
 // reach the shadow pass. Ignore other green objects in the courtyard.
 const trees=bakuPalacePlan.trees.map(([x,y])=>({x,y,core:[Infinity,-Infinity],tips:[Infinity,-Infinity]}))
 bakuLandmarks((a,b,c,col,membrane,glazed)=>{
   if(col!==0x694a38&&((col>>8&255)<=(col>>16&255)||col===0x518f88))return
   const tree=trees.find(t=>Math.hypot(a[0]-t.x,a[1]-t.y)<1.65)
   if(!tree)return
   const span=glazed?tree.tips:tree.core
   for(const [x,y] of [a,b,c]){
     const q=((x-tree.x)*.50719+(y-tree.y)*.71394)/Math.hypot(.50719,.71394)
     span[0]=Math.min(span[0],q)
     span[1]=Math.max(span[1],q)
   }
 },i=>i===1)
 return trees.map(({core,tips})=>[core[1]-core[0],tips[1]-tips[0]])
}"""


PROBE = """()=>{
 const {abs,hypot}=Math
 const treads=[],body=[]
 bakuLandmarks((a,b,c)=>{
   if(a[0]<-800||a[0]>-740||a[1]<400||a[1]>450)return
   if(a[2]===0&&a[0]>=-789.6&&a[1]>=404.9&&a[1]<=442.1)body.push(a)
   if(a[2]!==b[2]||a[2]!==c[2]||a[2]<=0||a[2]>1.21)return
   if(Math.min(a[1],b[1],c[1])<415.66&&Math.max(a[1],b[1],c[1])>415.66&&
       Math.min(a[0],b[0],c[0])>=-781.16&&Math.max(a[0],b[0],c[0])<=-777)
     treads.push([Math.min(a[0],b[0],c[0]),Math.max(a[0],b[0],c[0]),a[2]])
 })
 const corners=[[-777,405],[-753,405],[-749.75,417.5],[-789.5,434.5],[-777,442],[-764.75,442]]
 const fit=dx=>Math.max(...corners.map(([x,y])=>Math.min(...body.map(([u,v])=>hypot(x+dx-u,y-v)))))
 const hits=[[-785,415.28],[-793.6,415.26],[-778.18,414],[-778.18,417.3],[-777.5,415.66],
             [-778.18,415.66],[-782,415.66],[-793.6,417.6]].map(p=>baku3D.blocked(...p))
 const clear=treads.every(([a,b,h])=>abs(bakuPalaceStep((a+b)/2,415.66)-h)<1e-5)
 const top=[...new Set(treads.map(p=>Math.round(p[2]*100)))].sort((a,b)=>a-b)
 return {hits,clear,top,fit:fit(0),shifted:fit(-10)}
}"""

# Dispatch input to the real movement loop and release on the first rendered
# frame past each waypoint. No position changes or synthetic terrain.
WALK = """async()=>{
 const event=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 const heights=new Set(),next=()=>new Promise(done=>requestAnimationFrame(done))
 async function leg(key,axis,limit,sign){
   const code='Key'+key
   event(code,true)
   try{
     for(let i=0;i<240;i++){
       await next()
       const {position:[x,y,z],focus,walk}=baku3D.state()
       if(!walk||baku3D.blocked(x,y))throw Error('blocked '+[x,y])
       const h=z-baku3D.land(x,y)-1.72
       if(Math.abs(h-bakuPalaceStep(x,y))>.001)throw Error('eye height')
       if(h>.01)heights.add(Math.round(100*h))
       if((focus[axis]-limit)*sign>=0)return
     }
     throw Error('stuck '+code+' '+baku3D.state().focus)
   }finally{event(code,false)}
 }
 await leg('W',0,-790,1)
 await leg('D',1,419.2,1)
 await leg('W',0,-782.15,1)
 await leg('A',1,415.72,-1)
 await leg('W',0,-778.32,1)
 const top=baku3D.state().position
 event('KeyW',true)
 try{for(let i=0;i<22;i++)await next()}finally{event('KeyW',false)}
 const door=baku3D.state().position
 await leg('S',0,-781.48,-1)
 return {heights:[...heights],top,door,exit:baku3D.state().position}
}"""


def run(browser, game, shot):
    p = browser.new_page(offline=True, service_workers='block', viewport={'width': 1440, 'height': 944})
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(game.resolve(strict=True).as_uri())
    layer = p.frame_locator('#atlas')
    layer.locator('#city3d[data-ready="yes"]').wait_for()
    p.keyboard.press('2')
    p.keyboard.press('f')
    layer.locator('#city3d[data-mode="walk"]').wait_for()
    f = p.frames[1]
    start = f.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(baku3D.state()))))')
    spans = f.evaluate(CYPRESSES)
    assert len(spans) == 7 and all(1.3 < tips < 2.5 and .70*tips < core < tips
                                   for core, tips in spans), spans
    result = f.evaluate(PROBE)
    print(result, flush=True)
    assert result['fit'] < .25 and result['shifted'] > 9
    assert result['hits'] == [True]*5 + [False]*3
    assert result['top'] == list(range(17, 120, 17)) and result['clear']
    assert start['walk'] and -800 < start['position'][0] < -797
    if shot:
        p.screenshot(path=shot, quality=95)
    p.set_viewport_size({'width': 720, 'height': 480})
    # Turn to the east through a normal mouse drag.
    p.mouse.move(360, 248)
    p.mouse.down()
    p.mouse.move(376, 248)
    p.mouse.up()
    assert abs(f.evaluate('baku3D.state().yaw') - 1.5708) < .002
    walk = f.evaluate(WALK)
    print(walk, flush=True)
    assert sorted(walk['heights']) == result['top']
    assert -777.84 < walk['door'][0] < -777.62
    assert abs(walk['top'][2] - walk['exit'][2] - 1.19) < .005
    assert not errors and f.evaluate('!baku3D.state().glError')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    parser.add_argument('--shot')
    args = parser.parse_args()
    with sync_playwright() as api:
        b = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--disable-gpu-watchdog', '--use-gl=angle', '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader'])
        try:
            run(b, args.game, args.shot)
        finally:
            b.close()
