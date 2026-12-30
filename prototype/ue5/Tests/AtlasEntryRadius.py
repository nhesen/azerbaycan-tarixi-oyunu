"""The camera's look-at point must never move the UE pedestrian search circle."""
from math import dist
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.keyboard.press('4')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    site = p.evaluate('sites[3].slice(1)')
    for y in (1040, 1028):
        # Isolate one synthetic segment after the real district is rendered.
        p.evaluate('''y=>{
          grid.clear()
          grid.set(key(Math.floor(-943/tile),Math.floor(y/tile)),
            [{a:-943,b:y,c:-930,d:y,t:3,p:[-943,y,-930,y]}])
        }''', y)
        p.keyboard.press('f')
        state = p.evaluate('baku3D.state()')
        assert state['walk'] == (y == 1028), (site, state)
        if state['walk']:
            assert 394 < dist(site, state['focus']) < 395
        else:
            assert '400 m' in p.inner_text('#cityMsg') and state['focus'] == site
    print('Philharmonic entrance rejected at 406 m and accepted at 394 m.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
