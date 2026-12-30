"""Check both OSM runway widths and keep aeroways out of pedestrian entry search."""
import os
from AtlasBrowser import URL, sync_playwright

# OSM 24498049 and 24498125, rounded source vertices and widths in metres.
RUNWAYS = [[16845.25,-9755.5,16591.5,-10817,60],
           [18738,-10696,18729.5,-11455.5,45]]


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    for a,b,c,d,width in RUNWAYS:
        x,y = (a+c)/2,(b+d)/2
        p.evaluate('''([x,y])=>{select(["Test",x,y]);z=3;draw()}''', [x,y])
        p.evaluate('new Promise(r=>requestAnimationFrame(()=>r()))')
        # Measure the paved cross-section well away from the center line.
        inside = p.evaluate('''([a,b,c,d,w])=>{
          const len=Math.hypot(c-a,d-b),u=(d-b)/len,v=(a-c)/len
          const read=t=>ctx.getImageData(ax+u*t*z,ay+v*t*z,1,1).data[0]
          return [-1,1].map(k=>[read(k*(w/2-2)),read(k*(w/2+2))])
        }''', [a,b,c,d,width])
        assert all(outer-inner>40 for inner,outer in inside), (width,inside)
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready="yes"]')
        assert p.evaluate('''([x,y])=>{
           const entry=baku3D.street(x,y)
           return !entry||Math.hypot(entry[0]-x,entry[1]-y)>5
        }''',[x,y])
        # Inspect the two actual road textures. A plan-only fix must fail.
        colors = p.evaluate('''([a,b,c,d,w])=>{
          const gl=$('cityView').getContext('webgl2'),pg=gl.getParameter(gl.CURRENT_PROGRAM)
          const fb=gl.createFramebuffer(),samples=[]
          const length=Math.hypot(c-a,d-b),u=(d-b)/length,v=(a-c)/length
          for(const [unit,name,span] of [[0,'originXY',2160],[2,'streetCentre',256]]){
            gl.activeTexture(gl.TEXTURE0+unit)
            const tex=gl.getParameter(gl.TEXTURE_BINDING_2D)
            const [ox,oy]=gl.getUniform(pg,gl.getUniformLocation(pg,name))
            const size=unit===2?1024:Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE))
            gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
            gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
            const read=t=>{
              const px=new Uint8Array(4)
              const x=((a+c)/2-ox+u*t)*size/span+size/2
              const y=((b+d)/2-oy+v*t)*size/span+size/2
              gl.readPixels(Math.floor(x),Math.floor(y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
              return px[0]
            }
            for(const k of [-1,1])samples.push([read(k*(w/2-3)),read(k*(w/2+3))])
          }
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb)
          return samples
        }''',[a,b,c,d,width])
        assert all(abs(inner-104)<5 and abs(outer-104)>8 for inner,outer in colors), colors
        assert not p.evaluate('baku3D.state().glError')
        p.keyboard.press('m')
    assert p.evaluate('shapes.filter(f=>f.airfield).length') == 171
    print('60/45 m runway cross-sections, no runway spawn, 171 mapped aeroways.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
