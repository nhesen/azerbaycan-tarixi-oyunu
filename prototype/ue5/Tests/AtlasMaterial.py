"""A fixed Philharmonic vertex must have the same material height across tiles."""
import os
from AtlasBrowser import URL, sync_playwright

SAMPLE = """()=>{
 const gl=$('cityView').getContext('webgl2'), pg=gl.getParameter(gl.CURRENT_PROGRAM)
 const [x,y]=gl.getUniform(pg,gl.getUniformLocation(pg,'originXY'))
 const loc=gl.getUniformLocation(pg,'originZ')
 const z=loc?gl.getUniform(pg,loc):0
 const stride=gl.getVertexAttrib(2,gl.VERTEX_ATTRIB_ARRAY_STRIDE)/4
 const block=new Float32Array(8192*stride)
 const size=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4
 for(let i=0;i<size;i+=block.length){
   const n=Math.min(size-i,block.length)
   gl.getBufferSubData(gl.ARRAY_BUFFER,i*4,block,0,n)
   for(let j=0;j<n;j+=stride){
     if(Math.abs(block[j+6]-3.1)<.001 && Math.abs(block[j]+x+928)<80 && Math.abs(block[j+1]+y-650)<80)
       return [block[j]+x,block[j+1]+y,block[j+2]+z,z]
   }
 }
 throw Error('No Philharmonic material in the district')
}"""


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    samples = []
    for dx in (0, 261):
        p.evaluate('dx=>select(["Test",sites[3][1]+dx,sites[3][2]])', dx)
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready="yes"]')
        samples.append(p.evaluate(SAMPLE))
        assert not p.evaluate('baku3D.state().glError')
        p.keyboard.press('m')
    a, b = samples
    assert max(abs(a[i]-b[i]) for i in range(3)) < .001, samples
    assert abs(a[3]-b[3]) > 10, samples
    print('Shared vertex within 1 mm across district bases', a[3], b[3])


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
