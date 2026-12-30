"""Offline HiDPI and wide-screen regression for both atlas renderers."""
import os
from AtlasBrowser import URL, sync_playwright


def steer(page):
    # Send actual multi-touch events so Chromium owns pointer capture and IDs.
    cdp = page.context.new_cdp_session(page)
    rect = page.locator('#stick').bounding_box()
    x, y = rect['x'] + rect['width']/2, rect['y'] + rect['height']/2
    start = page.evaluate('baku3D.state()')

    def send(kind, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[
            dict(x=u, y=v, id=i+1) for i, (u, v) in enumerate(points)]))

    send('touchStart', (x, y))
    send('touchMove', (x, y-34))
    page.wait_for_function('p=>Math.hypot(...baku3D.state().focus.map((v,i)=>v-p[i]))>.1',
                           arg=start['focus'])
    send('touchStart', (x, y-34), (200, 350))
    send('touchMove', (x, y-34), (300, 350))
    page.wait_for_function('yaw=>Math.abs(baku3D.state().yaw-yaw-.6)<.01', arg=start['yaw'])
    # A third contact outside the camera gesture must not hijack or end it.
    page.evaluate("""()=>{
        const cv=document.getElementById('cityView')
        for(const type of ['pointermove','pointercancel'])
            cv.dispatchEvent(new PointerEvent(type,{pointerId:9999,clientX:1,clientY:1}))
    }""")
    send('touchMove', (x, y-34), (250, 350))
    page.wait_for_function('yaw=>Math.abs(baku3D.state().yaw-yaw-.3)<.01', arg=start['yaw'])
    send('touchCancel')
    page.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    stopped = page.evaluate('baku3D.state().focus')
    page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
    assert page.evaluate("baku3D.state().focus") == stopped
    assert page.evaluate("!baku3D.blocked(...baku3D.state().focus)")
    assert page.locator('#stick span').evaluate("e=>!e.style.transform")
    cdp.detach()


def check(browser, width, height, dpr):
    page = browser.new_page(offline=True, device_scale_factor=dpr, has_touch=True,
                            viewport={'width': width, 'height': height})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')

    def fits(selector):
        rect = page.locator(selector).bounding_box()
        assert rect == dict(x=0, y=0, width=width, height=height), (selector, rect, width, height)

    fits('#map')
    if page.is_hidden('#inside'):
        page.tap('#fold')
    page.tap('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    fits('#cityView')
    assert page.evaluate("cityView.width<=1650 && cityView.height<=1250")
    page.tap('#site3d button:last-child')
    page.tap('#foot')
    page.wait_for_selector('#city3d[data-mode=walk]')
    assert page.evaluate("baku3D.state().focus[0]>6000 && !baku3D.state().glError")
    assert page.locator('#site3d [aria-pressed=true]').all_text_contents() == ['5']
    if dpr == 3:
        steer(page)
    width, height = height, width
    page.set_viewport_size(dict(width=width, height=height))
    page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    fits('#cityView')
    page.tap('#leave3d')
    fits('#map')
    assert not errors, errors
    print(f'{height}x{width} DPR {dpr}, rotation, stadium walk and return OK')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-gpu-watchdog'])
        try:
            check(browser, 390, 844, 3)
            check(browser, 1920, 1080, 1)
        finally:
            browser.close()
