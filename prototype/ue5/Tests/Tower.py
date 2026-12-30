"""Offline tower alignment, framing and contact checks on the bundled game."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

# OSM way 299418016 from the licensed local extract. Independent of sites[].
FOOTPRINT = [
    [-456.75, 425.25], [-457.25, 428.5], [-456.25, 432], [-454, 434.5],
    [-450.75, 436], [-447.25, 436], [-444, 434.5], [-441.5, 431],
    [-431.25, 434.75], [-430.5, 431.75], [-441, 425.25], [-442.75, 422.25],
    [-445.5, 420.25], [-448.75, 419.5], [-452.25, 420.25], [-455, 422.25],
]

CHECK = """points=>{
 const {sin,cos,abs,hypot}=Math
 const angle=2.129595714594046
 const step=(u,v)=>baku3D.blocked(-448.95+u*cos(angle)-v*sin(angle),
                                  427.84+u*sin(angle)+v*cos(angle))
 const contact=[9.65,10.15,10.35,10.9].map(u=>step(u,0))
 const sides=[-1,1].map(j=>[step(9.65,j*1.55),step(9.65,j*1.8)])
 // The old tapered box blocked a clear path around the rounded tip.
 // Step along the spur axis in 12.5 cm increments on its north side.
 const tip=(u,v)=>[-448.95+u*cos(.297)-v*sin(.297),427.84+u*sin(.297)+v*cos(.297)]
 const path=Array.from({length:8},(_,i)=>baku3D.blocked(...tip(20-i*.125,-1.725)))
 const nose=[19.15,19.22].map(u=>bakuLandmarkBlocked(...tip(u,0)))
 const {position:[x,y,z],yaw,pitch}=baku3D.state()
 const foot=baku3D.land(-448,428)
 let top=0,bottom=0,edge=0,height=0
 const base=[]
 bakuLandmarks((a,b,c)=>{
   for(const [u,v,h] of [a,b,c]){
     if(u< -460||u> -429||v<417||v>440)continue
     if(h===0)base.push([u,v])
     height=Math.max(height,h)
     const forward=(u-x)*sin(yaw)-(v-y)*cos(yaw),dz=foot+h-z
     const depth=forward*cos(pitch)+dz*sin(pitch)
     const sy=1.68*(dz*cos(pitch)-forward*sin(pitch))/depth
     const sx=1.68*((u-x)*cos(yaw)+(v-y)*sin(yaw))/depth*innerHeight/innerWidth
     top=Math.max(top,sy);bottom=Math.min(bottom,sy);edge=Math.max(edge,abs(sx))
   }
 })
 const error=pts=>Math.max(...pts.map(([x,y])=>Math.min(...base.map(([u,v])=>hypot(x-u,y-v)))))
 let distance=0
 while(distance<46&&!baku3D.blocked(x+sin(yaw)*distance,y-cos(yaw)*distance))distance+=.125
 return {path,nose,contact,sides,top,bottom,edge,height,distance,fit:error(points),
         shifted:error(points.map(([x,y])=>[x+10,y]))}
}"""


def run(browser, game, shot):
    page = browser.new_page(offline=True, service_workers='block', viewport={'width': 1440, 'height': 944})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(game.resolve(strict=True).as_uri())
    page.frame_locator('#atlas').locator('#city3d[data-ready="yes"]').wait_for()
    frame = page.frames[1]
    page.keyboard.press('1')
    page.keyboard.press('f')
    page.frame_locator('#atlas').locator('#city3d[data-mode="walk"]').wait_for()
    frame.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
    assert frame.evaluate('baku3D.state().walk && baku3D.state().focus[0]===baku3D.state().position[0]')
    r = frame.evaluate(CHECK, FOOTPRINT)
    print(r, flush=True)
    assert not any(r['path']) and r['nose'] == [True, False], r
    assert r['contact'] == [True, True, False, False]
    assert r['sides'] == [[True, False]] * 2
    assert r['height'] == 28 and r['fit'] < 1.7 and r['shifted'] > 8
    assert r['top'] < .85 and r['bottom'] > -.76 and r['edge'] < .6
    assert 33 < r['distance'] < 38
    assert not errors and frame.evaluate('!baku3D.state().glError')
    if shot:
        page.screenshot(path=shot, quality=95)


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
