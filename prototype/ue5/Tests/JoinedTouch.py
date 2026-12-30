"""Exercise the real embedded Atlas below the 44 px game header, offline."""
from itertools import combinations
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


def run(browser, path):
    page = browser.new_page(offline=True, has_touch=True, viewport={'width': 320, 'height': 524})
    page.set_default_timeout(60000)
    page.goto(path.resolve(strict=True).as_uri() + '?qala=plan', wait_until='domcontentloaded')
    layer = page.frame_locator('#atlas')
    layer.locator('#pick').wait_for(state='attached')
    layer.locator('#load').wait_for(state='detached')
    layer.locator('#fold').tap()
    layer.locator('#q').fill('195 sayli usaq bagcasi dayanacaq')
    layer.locator('#q').press('Enter')
    layer.locator('#fold').tap()
    layer.locator('#show3d').tap()
    layer.locator('#city3d[data-ready=yes]').wait_for()
    layer.locator('#foot').tap()
    layer.locator('#cityOutside').wait_for()
    layer.locator('#stick').wait_for()
    for width, height in [(320, 320), (320, 364), (560, 364), (390, 844)]:
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        assert layer.locator('#bearing').is_visible() and layer.locator('#cityOutside').is_visible()
        hits = layer.locator('#site3d button, #stick, #controls button').evaluate_all("""els=>els.map(el=>{
            const r=el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })""")
        assert hits == [True]*8, (width, height, hits)
        boxes = [layer.locator('#'+key).bounding_box() for key in ('viewBar', 'stick', 'controls')]
        for box in boxes:
            assert 0 <= box['x'] <= width-box['width'] and 44 <= box['y'] <= height-box['height'], box
        for a, b in combinations(boxes, 2):
            assert any(a[k]+a[size] <= b[k] or b[k]+b[size] <= a[k]
                       for k, size in [('x','width'), ('y','height')]), (width, height, boxes)
    page.set_viewport_size(dict(width=320, height=320))
    layer.locator('#site3d button:first-child').tap()
    layer.locator('#cityOutside').wait_for(state='hidden')
    assert layer.locator('#site3d [aria-pressed=true]').inner_text() == '1'
    assert page.locator('#back').is_visible()
    page.close()
    print('Four touch layouts, eight controls, outside stop to Maiden Tower OK.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser, Path(sys.argv[1]))
        finally:
            browser.close()
