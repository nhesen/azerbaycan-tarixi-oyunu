"""Sample both paving joints in world metres at a 2 m viewing distance."""
import os
from pathlib import Path
from AtlasBrowser import sync_playwright


def run(browser):
    source = (Path(__file__).resolve().parents[1] / 'Atlas/City3D.js').read_text('utf8')
    block = source[source.index('vec2 pixelSpan='):source.index('float mist=')]
    page = browser.new_page(offline=True)
    samples = page.evaluate("""block=>{
        const canvas=document.createElement('canvas')
        canvas.width=81
        canvas.height=4
        const gl=canvas.getContext('webgl2',{antialias:false})
        const program=gl.createProgram()
        const vertex=`void main(){
            vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
            gl_Position=vec4(p,0.,1.);
        }`
        const fragment=`precision highp float;
        out vec4 color;
        void main(){
            float offset=(gl_FragCoord.x-40.5)*.001;
            vec2 coord=gl_FragCoord.y<2.?vec2(offset,.25):vec2(.25,offset);
            float paving=1.,r=2.;
            vec3 c=vec3(1.);
            ${block}
            color=vec4(c,1.);
        }`
        for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
            const shader=gl.createShader(type)
            gl.shaderSource(shader,'#version 300 es\\n'+src)
            gl.compileShader(shader)
            if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
            gl.attachShader(program,shader)
        }
        gl.linkProgram(program)
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
        gl.useProgram(program)
        gl.disable(gl.DITHER)
        gl.drawArrays(gl.TRIANGLES,0,3)
        const pixels=new Uint8Array(81*4*4)
        gl.readPixels(0,0,81,4,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError())throw Error('Invalid paving samples')
        return [0,2].map(row=>Array.from({length:81},(_,x)=>pixels[(row*81+x)*4]))
    }""", block)
    page.close()
    # Full-strength joint darkens the stone by 18%. Measure at half contrast.
    spans = [[i-40 for i, value in enumerate(row) if value < round(255*.91)] for row in samples]
    assert spans == [list(range(-9, 10))]*2, spans
    assert all(abs(a-b) <= 1 for row in samples for a,b in zip(row, reversed(row)))
    print('Both paving joints centred, 19 mm wide at half contrast.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
