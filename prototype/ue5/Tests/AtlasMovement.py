"""Drive real keyboard handlers for a controlled 50 ms WebGL frame."""
import os
from AtlasBrowser import URL, sync_playwright

CHECK = """()=>{
 const frames=[], old=window.requestAnimationFrame, start=performance.now()
 window.requestAnimationFrame=f=>frames.push(f)
 function send(type,code,repeat=false){
   cityView.dispatchEvent(new KeyboardEvent(type,{code,repeat,bubbles:true}))
 }
 function walk(shift){
   send('keydown',shift)
   const idle=frames.length
   send('keydown','KeyW')
   frames.shift()(start+100)
   const a=baku3D.state().focus
   frames.shift()(start+150)
   const b=baku3D.state().focus
   window.dispatchEvent(new Event('blur'))
   frames.shift()(start+200)
   send('keydown','KeyW',true)
   const stale=frames.length
   for(const f of frames.splice(0)){window.dispatchEvent(new Event("blur"));f(start+250)}
   window.dispatchEvent(new Event('blur'))
   return [idle, Math.hypot(a[0]-b[0],a[1]-b[1]),stale]
 }
 try{return [walk('ShiftLeft'),walk('ShiftRight')]}
 finally{window.requestAnimationFrame=old}
}"""


def run(browser):
    p = browser.new_page(offline=True, reduced_motion='reduce', viewport={'width': 840, 'height': 570})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    p.keyboard.press('f')
    p.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    results = p.evaluate(CHECK)
    assert all(not idle and abs(d-.25)<.001 and not stale for idle,d,stale in results), results
    assert p.evaluate('baku3D.state().walk && !baku3D.state().glError')
    print('Both Shifts run 5 m/s, no Shift-only or stale repeat frames.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
