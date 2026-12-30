"""A long station name must not push the site controls onto the walking stick."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, has_touch=True, viewport={'width': 568, 'height': 320})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    if page.is_hidden('#q'):
        page.click('#fold')
    page.fill('#q', 'Nəriman Nərimanov metro girişi 3')
    page.press('#q', 'Enter')
    if page.is_hidden('#show3d'):
        page.click('#fold')
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    page.keyboard.press('f')
    page.wait_for_selector('#bearing')
    page.wait_for_selector('#stick')
    assert page.inner_text('#district') == page.evaluate('chosen[0]')
    assert page.evaluate("""()=>{
        const d=$('district')
        return d.clientHeight>0 && d.scrollHeight<=d.clientHeight && d.scrollWidth<=d.clientWidth
    }"""), 'Clipped station name'
    for n in (1, 5):
        button = page.locator('#site3d button').nth(n - 1)
        assert button.inner_text() == str(n)
        assert button.evaluate("""b=>{
            const r=b.getBoundingClientRect()
            return r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth &&
                r.top>=0 && r.bottom<=innerHeight && b.scrollWidth<=b.clientWidth &&
                b.scrollHeight<=b.clientHeight && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
        }"""), n
    bar, stick, controls = [page.locator('#'+name).bounding_box() for name in ('viewBar', 'stick', 'controls')]
    assert bar['y'] + bar['height'] <= stick['y'], (bar, stick)
    assert stick['y'] + stick['height'] <= controls['y'], (stick, controls)
    page.close()
    print('568×320 touch controls clear of joystick, full station name and site buttons visible.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
