"""Look for the Neftçilər signs in the actual WebGL vertex buffer."""
from math import dist
import os
from AtlasBrowser import URL, sync_playwright

CHECK = """()=>{
 const gl=$('cityView').getContext('webgl2'),pg=gl.getParameter(gl.CURRENT_PROGRAM)
 const [ox,oy]=gl.getUniform(pg,gl.getUniformLocation(pg,'originXY'))
 const oz=gl.getUniform(pg,gl.getUniformLocation(pg,'originZ'))
 const n=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4
 const v=new Float32Array(n)
 gl.getBufferSubData(gl.ARRAY_BUFFER,0,v)
 return metroSigns.slice(1,3).map(([,x,y])=>{
   const base=baku3D.land(x,y)
   let top=-Infinity, bottom=Infinity
   for(let i=0;i<n;i+=7){
     if(v[i+6]!==2.25||Math.hypot(v[i]+ox-x,v[i+1]+oy-y)>.9)continue
     const z=v[i+2]+oz-base
     top=Math.max(top,z);bottom=Math.min(bottom,z)
   }
   return [bottom,top,baku3D.blocked(x,y)]
 })
}"""


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.fill('#q', 'Neftçilər metro')
    p.press('#q', 'Enter')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    for low, high, solid in p.evaluate(CHECK):
        assert solid and -.5 < low < .01 and 3 < high < 4, (low, high, solid)
    p.keyboard.press('f')
    state = p.evaluate('new Promise(r=>requestAnimationFrame(()=>r(baku3D.state())))')
    assert state['walk'] and not state['glError']
    assert 5 < dist(state['focus'], [8578.9, -4497.2]) < 25
    assert p.evaluate('''()=>{
      const {focus:[x,y],yaw}=baku3D.state(),a=chosen[1]-x,b=chosen[2]-y
      return (Math.sin(yaw)*a-Math.cos(yaw)*b)/Math.hypot(a,b)>.999
    }''')
    print('Both metro posts grounded, solid and approached facing the selected sign.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
