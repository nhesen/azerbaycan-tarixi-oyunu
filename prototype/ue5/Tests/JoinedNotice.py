"""Keep the dated metro notice clear of the embedded game's touch controls."""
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
    layer.locator('#q').fill('Nəriman Nərimanov metro girişi 3')
    layer.locator('#q').press('Enter')
    layer.locator('#fold').tap()
    layer.locator('#show3d').tap()
    layer.locator('#city3d[data-ready=yes]').wait_for()
    layer.locator('#foot').tap()
    layer.locator('#stick').wait_for()
    notice = layer.locator('#cityMsg')
    for height in (364, 320):
        page.set_viewport_size({'width': 320, 'height': height})
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        assert notice.is_visible() and '26.12.2026' in notice.inner_text() and 'təmir' in notice.inner_text()
        hits = layer.locator('#site3d button, #stick, #controls button').evaluate_all("""els=>els.map(el=>{
            const r=el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })""")
        assert hits == [True]*8, (height, hits)
        assert layer.locator('#cityMapLink').evaluate("""el=>{
            const y=el.getBoundingClientRect().top
            return ['stick','controls'].every(id=>document.getElementById(id).getBoundingClientRect().bottom<=y)
        }"""), 'Map credit covers touch controls'
        assert notice.evaluate("""el=>{
            const r=el.getBoundingClientRect()
            return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
                el.scrollHeight<=el.clientHeight && el.scrollWidth<=el.clientWidth &&
                ['viewBar','stick','controls'].every(id=>{
                    const box=document.getElementById(id).getBoundingClientRect()
                    return r.top>=box.bottom || r.bottom<=box.top || r.left>=box.right || r.right<=box.left
                })
        }"""), (height, notice.bounding_box())
    layer.locator('#site3d button').nth(3).tap()
    assert layer.locator('#site3d [aria-pressed=true]').inner_text() == '4'
    assert not notice.text_content().strip()
    page.close()
    print('Metro notice clear of eight touch controls at both heights and cleared at site 4.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser, Path(sys.argv[1]))
        finally:
            browser.close()
