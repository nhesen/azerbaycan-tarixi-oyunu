"""Actual WebGL buffer sizes, allocation errors, release and retry in an offline atlas."""
import os
from AtlasBrowser import URL, sync_playwright

INJECT = """()=>{
  const gl=$('cityView').getContext('webgl2')
  const upload=gl.bufferData, texture=gl.texImage2D
  window.fault='buffer'
  window.refused=[]
  gl.bufferData=function(target,src,usage){
    if(fault==='buffer'){
      fault=null
      refused.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING))
      // Trigger a real GL_INVALID_VALUE without exhausting the host.
      return upload.call(this,target,-1,usage)
    }
    return upload.call(this,target,src,usage)
  }
  gl.texImage2D=function(...args){
    if(fault==='road'&&gl.getParameter(gl.ACTIVE_TEXTURE)===gl.TEXTURE2){
      fault=null
      refused.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING))
      throw new DOMException('test road tile allocation','QuotaExceededError')
    }
    return texture.apply(this,args)
  }
  window.released=()=>refused.every(b=>b&&!gl.isBuffer(b))
  window.meshReport=()=>{
    const size=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)
    const {triangles,glError}=baku3D.state()
    const pixels=new Uint8Array(size)
    gl.getBufferSubData(gl.ARRAY_BUFFER,0,pixels)
    const pixel=pixels.slice(12,16)
    let water=0
    for(let i=12;i<size;i+=28){
      if(pixels[i+3]!==255)throw Error('packed alpha')
      if(pixels[i]===0x51&&pixels[i+1]===0x8f&&pixels[i+2]===0x88)water++
    }
    if(baku3D.state().focus[0]<0 && water!==24)throw Error('lost pool colour '+water)
    return [size,triangles,glError,gl.getVertexAttrib(1,gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),
      gl.getVertexAttribOffset(2,gl.VERTEX_ATTRIB_ARRAY_POINTER),Array.from(pixel)]
  }
}"""


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 570})
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.keyboard.press('2')
    p.evaluate(INJECT)

    def outcome():
        p.wait_for_function("!!$('viewError').textContent || $('city3d').dataset.ready==='yes'")
        return p.evaluate("[baku3D.state(),released(),$('viewError').textContent]")

    def fallback():
        state, released, message = outcome()
        print('fallback', state, released, message, flush=True)
        assert not state['on'] and not state['triangles'] and message and released
        assert p.is_hidden('#city3d') and p.is_enabled('#show3d')
        assert not errors, errors

    def ready():
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready=yes]')
        size, triangles, error, normalized, offset, rgba = p.evaluate('window.meshReport()')
        print('mesh', size, triangles, rgba, flush=True)
        assert size == 28 * 3 * triangles and triangles > 40000 and error == 0
        assert normalized and offset == 16 and rgba == [0, 0, 0, 255]
        assert p.evaluate("!$('viewError').textContent && released()")

    p.click('#show3d')
    fallback()
    ready()
    # This fails after enter() has finished, on the first frame in another district.
    p.evaluate("window.fault='road'")
    p.keyboard.press('5')
    p.wait_for_function("!window.fault")
    fallback()
    ready()
    assert p.evaluate('baku3D.state().focus[0]>6500')
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as api:
        b = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--disable-gpu-watchdog', '--use-gl=angle', '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader'])
        try:
            run(b)
        finally:
            b.close()
