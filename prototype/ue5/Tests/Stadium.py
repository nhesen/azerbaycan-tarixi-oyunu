"""Check the stadium mesh, pedestrian clearance and WebGL budget in the offline map."""
import os
from AtlasBrowser import URL, sync_playwright


PROBE = """()=>{
 const {cos,sin,hypot,PI}=Math
 const {focus:[x,y],yaw,triangles,glError}=baku3D.state()
 const gl=$('cityView').getContext('webgl2')
 const buffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
 window.released=()=>!gl.isBuffer(buffer)
 const bytes=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)
 const centres=[[-448,428],[-783,422],[6542.34,-6660.5],[-928,650]]
 const radius=[20,60,155,60]
 // OSM 615735310, transformed independently into map metres.
 const apron=[]
 let walls=0,panels=0,gates=0,leaks=0,far=0
 bakuLandmarks((a,b,c,m,membrane)=>{
   const id=a[0]>0?2:a[0]<-860&&a[1]>550?3:a[0]<-610?1:0
   const [cx,cy]=centres[id]
   for(const [u,v,h] of [a,b,c]){
     if(hypot(u-cx,v-cy)>radius[id])far++
     if(id===2&&h===0){
       walls++
       const r=hypot(u-cx,v-cy)
       if(!bakuLandmarkBlocked(u+.33*(u-cx)/r,v+.33*(v-cy)/r))leaks++
     }
   }
   if(m===0x487548)apron.push(a,b,c)
   if(membrane)panels++
   if(id===2&&m===0xeac178)gates++
 })
 const corners=[[6493.521,-6703.202],[6564.523,-6723.534],[6595.430,-6616.645],[6524.436,-6596.313]]
 const fit=shift=>Math.max(...corners.map(([u,v])=>Math.min(...apron.map(([a,b])=>
   hypot(u+shift-a,v-b)))))
 let distance=0
 while(distance<180&&!baku3D.blocked(x+sin(yaw)*distance,y-cos(yaw)*distance))distance+=.125
 const boundary=r=>Array.from({length:128},(_,i)=>bakuLandmarkBlocked(
     6542.34+r*cos(i*PI/64),-6660.5+r*sin(i*PI/64))).filter(Boolean).length
 return {fit:fit(0),shifted:fit(10),walls,panels,gates,leaks,far,distance,triangles,bytes,glError,
         inside:boundary(141.58),outside:boundary(141.63)}
}"""


def run(browser):
    page = browser.new_page(offline=True, viewport=dict(width=960, height=600))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    page.keyboard.press('5')
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    page.keyboard.press('f')
    page.wait_for_selector('#city3d[data-mode=walk]')
    page.wait_for_function("baku3D.state().position[0]===baku3D.state().focus[0]")
    r = page.evaluate(PROBE)
    print(r, flush=True)
    assert r['fit'] < .02 and r['shifted'] > 9
    assert r['panels'] == 64 * 5 * 4 and r['gates'] == 16 * 8 * 2
    assert r['walls'] and not r['leaks'] and not r['far']
    assert r['inside'] == 128 and r['outside'] == 0
    assert 150 < r['distance'] < 156 and not r['glError']
    assert 0 < r['triangles'] <= 150000 and r['bytes'] == r['triangles'] * 84
    page.keyboard.press('m')
    assert page.evaluate('released() && !baku3D.state().on')
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--disable-gpu-watchdog', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
