"""Measure both Philharmonic spires with the actual WebGL projection on resize."""
import os
from AtlasBrowser import URL, sync_playwright
from Philharmonic import PROBE


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 580})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.keyboard.press('4')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    p.keyboard.press('f')
    for w, h in [(840, 580), (390, 844), (844, 390)]:
        p.set_viewport_size({'width': w, 'height': h})
        p.wait_for_function('w=>$("cityView").width===w', arg=w)
        tips = sorted(p.evaluate(PROBE)['projected'])
        assert len(tips) == 2 and tips[0][0] < -.2 and tips[1][0] > .2
        assert all(abs(x) < .84 and 0 < y < .73 and d > 0 for x, y, d in tips), (w, tips)
        assert p.evaluate('baku3D.state().walk && !baku3D.state().glError')
        print(w, h, [round(t[0], 3) for t in tips])


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
