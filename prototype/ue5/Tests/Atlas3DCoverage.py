"""The offline camera may cross the Baku Drive footprint in either direction."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.set_default_timeout(60000)
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    assert p.evaluate('[...transit.keys()].filter(([,x,y])=>!driveTiles.contains(x,y)).length') == 57
    p.fill('#q', '195 sayli usaq bagcasi dayanacaq')
    p.press('#q', 'Enter')
    p.wait_for_selector('#outside')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    assert p.evaluate("!!document.querySelector('#city3d #cityOutside')")
    note = p.locator('#cityOutside')
    assert note.is_visible() and 'Baku Drive' in note.inner_text()
    p.keyboard.press('f')
    p.wait_for_selector('#city3d[data-mode=walk]')
    assert p.evaluate('!driveTiles.contains(...baku3D.state().focus)') and note.is_visible()
    assert p.is_visible('#bearing')
    p.keyboard.press('1')
    p.wait_for_selector('#cityOutside', state='hidden')
    assert p.evaluate('driveTiles.contains(...baku3D.state().focus)')
    assert p.is_hidden('#bearing') and p.is_hidden('#targetPin')
    p.keyboard.press('m')
    p.wait_for_selector('#outside', state='hidden')
    p.close()
    print('57 outlying stops, orbit and walk warning, return to Qız qalası and plan OK.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
