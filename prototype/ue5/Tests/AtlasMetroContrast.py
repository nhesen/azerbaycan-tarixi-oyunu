"""Sample the north-facing M on the shaded Qara Qarayev sign in walk mode."""
import os
from statistics import median

from AtlasBrowser import URL, sync_playwright


# Read the walk frame before the browser discards the drawing buffer.
SAMPLE = """async () => {
 $('foot').click()
 await new Promise(requestAnimationFrame)
 const gl=$('cityView').getContext('webgl2'), pg=gl.getParameter(gl.CURRENT_PROGRAM)
 const uniform=name=>gl.getUniform(pg,gl.getUniformLocation(pg,name))
 const [x,y]=chosen.slice(1), z=baku3D.land(x,y)+2.97
 const [a,b]=uniform('originXY'), c=uniform('originZ'), eye=uniform('eye')
 const [sx,sy]=uniform('scale'), w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 function sample(offset,height,face){
   const d=[x+offset-a-eye[0],y-face-b-eye[1],z+height-c-eye[2]]
   const dot=name=>uniform(name).reduce((sum,k,i)=>sum+k*d[i],0)
   const depth=dot('front')
   const u=Math.floor((1+sx*dot('rightDir')/depth)*w/2)
   const v=Math.floor((1+sy*dot('up')/depth)*h/2)
   const rgba=new Uint8Array(4)
   gl.readPixels(u,v,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
   return Array.from(rgba.slice(0,3))
 }
 const rows=[-.24,-.21,-.18,-.15,-.12]
 return [baku3D.state(), ...[-1,1].map(side=>rows.map(t=>
   [sample(.255*side,t,.465),sample(.38*side,t,.46)]))]
}"""


def luminance(rgb):
    def linear(value):
        x = value / 255
        return x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4

    return sum(weight * linear(value) for weight, value in zip((.2126, .7152, .0722), rgb))


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 960, 'height': 720})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    page.fill('#q', 'Qara Qarayev metro')
    page.press('#q', 'Enter')
    assert page.evaluate('chosen===metroSigns[0]')
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready="yes"]')
    state, *strokes = page.evaluate(SAMPLE)
    assert state['walk'] and not state['glError'], state
    for pairs in strokes:
        contrast = median((luminance(ink)+.05)/(luminance(red)+.05) for ink, red in pairs)
        assert contrast >= 4.5, (contrast, pairs)
        print('Shaded M stroke contrast', round(contrast, 2))
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
