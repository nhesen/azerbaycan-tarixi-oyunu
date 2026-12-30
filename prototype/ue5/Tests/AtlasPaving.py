"""Evaluate the actual road shader's paving mask on the Atlas palette."""
import os
from pathlib import Path
import re
from AtlasBrowser import sync_playwright


def run(browser):
    code = (Path(__file__).resolve().parents[1]/'Atlas/City3D.js').read_text('utf8')
    mask = re.search(r'^ +paving=(.+);$',code,re.M)[1]
    lawn = re.search(r"layer\(2,'#([0-9a-f]{6})'\)",code)[1]
    stone = re.search(r"ctx.fillStyle='#([0-9a-f]{6})';ctx.fillRect\(0,0,size,size\)",code)[1]
    palette = [list(bytes.fromhex(color)) for color in (lawn, stone, '787571', 'c1b89f', 'ddd2b7', 'd4c9b5', 'baab93')]
    p = browser.new_page(offline=True)
    result = p.evaluate("""([mask,palette])=>{
      const gl=document.createElement('canvas').getContext('webgl2')
      const pg=gl.createProgram()
      for(const [type,src] of [
        [gl.VERTEX_SHADER,'void main(){gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;}'],
        [gl.FRAGMENT_SHADER,'precision highp float;uniform vec3 ink;out vec4 color;'+
          'void main(){float amount='+mask+';color=vec4(vec3(amount),1.);}']]){
        const shader=gl.createShader(type)
        gl.shaderSource(shader,'#version 300 es\\n'+src);gl.compileShader(shader)
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
        gl.attachShader(pg,shader)
      }
      gl.linkProgram(pg);gl.useProgram(pg);gl.viewport(0,0,1,1)
      return palette.map(rgb=>{
        gl.uniform3fv(gl.getUniformLocation(pg,'ink'),rgb.map(c=>c/255))
        gl.drawArrays(gl.POINTS,0,1)
        const v=new Uint8Array(4)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,v)
        if(gl.getError())throw Error('Invalid mask sample')
        return v[0]
      })
    }""",[mask,palette])
    print('Grass, paving, asphalt, markings, sidewalk, path', result)
    assert result == [0,255,0,0,0,255,255]
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
