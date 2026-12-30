"""Offline plan and WebGL camera must agree at the edges of Tools/Atlas.py."""
import os
from playwright.sync_api import sync_playwright
from AtlasBrowser import URL


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, "height": 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    assert p.evaluate('streets.every(([,x,y])=>x>=-7199&&x<=19799&&y>=-11699&&y<=4999)')
    for point, edge in [([20100, 5400], [19799, 4999]), ([-7500, -11700], [-7199, -11699])]:
        plan = p.evaluate('''p=>new Promise(done=>{
            [X,Y]=p;draw();requestAnimationFrame(()=>done([X,Y]))
        })''', point)
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready="yes"]')
        state = p.evaluate('baku3D.state()')
        assert state['glError'] == 0
        p.keyboard.press('m')
        p.wait_for_selector('#city3d', state='hidden')
        back = p.evaluate('new Promise(done=>requestAnimationFrame(()=>done([X,Y])))')
        assert plan == state['focus'][:2] == back == edge, (plan, state['focus'], back)
    print('Plan → WebGL → plan preserved both corners and all street centers fit.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
