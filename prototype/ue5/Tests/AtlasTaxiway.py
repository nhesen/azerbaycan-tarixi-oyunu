"""A service road can cross a taxiway without being tagged as an aeroway."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 960, 'height': 600})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    entry = page.evaluate('baku3D.street(18937.5,-10080.5)')
    assert entry and entry[2] < 25, entry
    assert page.evaluate("""([x,y,_,yaw])=>{
          for(const {airfield,p} of shapes){
            if(!airfield)continue
            for(let i=2;i<p.length;i+=2){
              const a=p[i-2],b=p[i-1],u=p[i]-a,v=p[i+1]-b
              for(let j=0;j<=40;j++){
                const dx=x+Math.sin(yaw)*j/8-a,dy=y-Math.cos(yaw)*j/8-b
                const t=Math.min(1,Math.max(0,(dx*u+dy*v)/(u*u+v*v||1)))
                if(Math.hypot(dx-t*u,dy-t*v)<=(airfield===true?23:airfield)/2+.33)return false
              }
            }
          }
          return true
        }""",entry), entry
    # OSM 1468492828, across a long straight section. Source defaults
    # to 18 metres on the plan, 23 metres on the 3D surface.
    page.evaluate('select(["T",18247.625,-11040.375]);z=5;draw()')
    page.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    plan = page.evaluate('[-10,-8,8,10].map(t=>ctx.getImageData(ax+10*z,ay+(t-.33)*z,1,1).data[0])')
    assert plan[1:3] == [104,104] and min(plan[0],plan[3]) > 125, plan
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    for unit in (0,2):
        values = page.evaluate("""unit=>{
          const gl=$('cityView').getContext('webgl2')
          const fb=gl.createFramebuffer()
          gl.activeTexture(gl.TEXTURE0+unit)
          const tex=gl.getParameter(gl.TEXTURE_BINDING_2D)
          gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
          const size=unit?1024:Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE))
          const k=size/(unit?256:2160)
          const red=[-13,-10,10,13].map(t=>{
            const px=new Uint8Array(4)
            gl.readPixels(size/2,Math.floor(size/2+t*k),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
            return px[0]
          })
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb)
          return red
        }""",unit)
        assert values[1:3] == [104,104] and min(values[0],values[3]) > 125, values
    assert not page.evaluate('baku3D.state().glError')
    # A collapsed segment has no heading. Do not turn it into a spawn.
    assert page.evaluate('''()=>{
        grid.clear()
        const load=x=>grid.set(key(Math.floor(-943/tile),Math.floor(1028/tile)),
            [{a:-943,b:1028,c:x,d:1028,t:3,p:[-943,1028,x,1028]}])
        load(-943)
        if(baku3D.street(-949.11,633.94))return false
        load(-930)
        return !!baku3D.street(-949.11,633.94)
    }''')
    print('18/23 m, both GPU textures, service road entry',entry)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
