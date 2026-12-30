"""Check the Philharmonic in the offline game, including the actual window mesh."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

# Cast rays from the rotunda centre across the lower windows. Intersect the
# emitted triangles instead of checking a hand-entered nominal wall radius.
PROBE = """()=>{
 const {sin,cos,abs,PI,hypot}=Math, angle=.474
 const cx=-928-14.03*cos(angle)-6.12*sin(angle)
 const cy=650-14.03*sin(angle)+6.12*cos(angle)
 const mesh=[], tips=new Map()
 let leaks=0
 bakuLandmarks((a,b,c,col)=>{
   if(a[0]>-865 || a[1]<550)return
   mesh.push([a,b,c,col])
   for(const p of [a,b,c]){
     if(p[2]>31)tips.set(p.join(','),p)
     if(p[2]===0&&!bakuLandmarkBlocked(...p))leaks++
   }
 })
 function glazing(i){
   const q=angle+PI+i*PI/9,dx=cos(q),dy=sin(q)
   const proj=([x,y,z])=>[(y-cy)*dx-(x-cx)*dy,z-2.48,(x-cx)*dx+(y-cy)*dy]
   let wall=0,pane=0
   for(const [a,b,c,m] of mesh){
     if(Math.min(a[2],b[2],c[2])>2.48||Math.max(a[2],b[2],c[2])<2.48)continue
     const [u,v,w]=[proj(a),proj(b),proj(c)]
     const det=(j,k)=>j[0]*k[1]-j[1]*k[0]
     const A=det(v,w),B=det(w,u),C=det(u,v),D=A+B+C
     if(abs(D)<1e-8||Math.min(A/D,B/D,C/D)<-1e-7)continue
     const r=(u[2]*A+v[2]*B+w[2]*C)/D
     if(r<14||r>16)continue
     if(m===0x263f47||m===0x443e37)pane=Math.max(pane,r)
     else wall=Math.max(wall,r)
   }
   return pane&&wall?pane-wall:-100
 }
 const gaps=Array.from({length:7},(_,i)=>glazing(i-3))
 const {position:[x,y,z],yaw,pitch}=baku3D.state()
 const foot=baku3D.land(-928,650)
 const gl=$('cityView').getContext('webgl2'),pg=gl.getParameter(gl.CURRENT_PROGRAM)
 const [sxScale,syScale]=gl.getUniform(pg,gl.getUniformLocation(pg,'scale'))
 const projected=Array.from(tips.values(),([u,v,h])=>{
   const f=(u-x)*sin(yaw)-(v-y)*cos(yaw),dz=foot+h-z
   const depth=f*cos(pitch)+dz*sin(pitch)
   const sx=sxScale*((u-x)*cos(yaw)+(v-y)*sin(yaw))/depth
   const sy=syScale*(dz*cos(pitch)-f*sin(pitch))/depth
   return [sx,sy,depth]
 })
 let distance=0
 while(distance<50&&!baku3D.blocked(x+sin(yaw)*distance,y-cos(yaw)*distance))distance+=.125
 return {gaps,leaks,projected,distance}
}"""


def run(browser, game, shot):
    page = browser.new_page(offline=True, service_workers='block', viewport={'width': 1440, 'height': 944})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(game.resolve(strict=True).as_uri())
    layer = page.frame_locator('#atlas')
    layer.locator('#city3d[data-ready="yes"]').wait_for()
    frame = page.frames[1]
    page.keyboard.press('4')
    page.keyboard.press('f')
    layer.locator('#city3d[data-mode="walk"]').wait_for()
    settle = '()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(baku3D.state()))))'
    state = frame.evaluate(settle)
    assert state['walk'] and state['focus'] == state['position'][:2]
    r = frame.evaluate(PROBE)
    print(r, flush=True)
    assert min(r['gaps']) > .03 and max(r['gaps']) < .16
    assert r['leaks'] == 0 and 28 < r['distance'] < 39
    tips = sorted(r['projected'])
    assert len(tips) == 2 and tips[0][0] < -.25 and tips[1][0] > .25
    assert all(abs(x) < .84 and 0 < y < .73 and d > 0 for x, y, d in tips)
    if shot:
        page.screenshot(path=shot, quality=95)
    page.keyboard.down('w')
    try:
        frame.wait_for_function('p=>Math.hypot(...baku3D.state().focus.map((v,i)=>v-p[i]))>.1',
                                arg=state['focus'])
    finally:
        page.keyboard.up('w')
    after = frame.evaluate(settle)
    assert not errors and not after['glError']
    assert frame.evaluate('p=>!baku3D.blocked(...p)', after['focus'])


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
