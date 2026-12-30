"""A projected transit marker must yield to the site buttons on a narrow screen."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, has_touch=True, viewport={'width': 320, 'height': 480})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    page.click('#fold')
    page.fill('#q', 'iceriseher dayanacaq')
    page.press('#q', 'Enter')
    page.click('#fold')
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    page.keyboard.press('f')
    page.wait_for_selector('#targetPin.bus')
    pin = page.locator('#targetPin')
    bearing = page.locator('#bearing')
    start = pin.bounding_box()
    bar = page.locator('#viewBar').bounding_box()
    assert start['y'] > bar['y'] + bar['height']

    def drag(y1, y2, x1=155, x2=155):
        page.mouse.move(x1, y1)
        page.mouse.down()
        page.mouse.move(x2, y2)
        page.mouse.up()
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')

    drag(210, 290)
    assert bearing.is_visible() and 'irəlidə' in bearing.inner_text()
    assert pin.is_hidden(), (pin.bounding_box(), page.locator('#viewBar').bounding_box())
    drag(290, 210)
    assert pin.is_visible() and abs(pin.bounding_box()['y'] - start['y']) < 1
    assert bearing.is_visible()
    # A normalized centre inside the frustum can still crop the badge.
    drag(225, 225, 160, 88)
    assert pin.is_hidden() and bearing.is_visible()
    drag(225, 225, 88, 160)
    assert pin.is_visible() and abs(pin.bounding_box()['x'] - start['x']) < 1
    page.close()
    print('320×480 bus marker hides under the site buttons and returns with the camera.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
