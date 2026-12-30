"""All five destination buttons should stay inside the 3D panel on touch screens."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, has_touch=True, viewport={'width': 320, 'height': 480})
    p.set_default_timeout(60000)
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.tap('#fold')
    p.fill('#q', '195 sayli usaq bagcasi dayanacaq')
    p.press('#q', 'Enter')
    p.tap('#fold')
    p.tap('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    p.tap('#foot')
    p.wait_for_selector('#bearing')
    p.wait_for_selector('#cityOutside')
    failures = []
    for width, height in [(320, 480), (300, 480), (280, 500)]:
        p.set_viewport_size({'width': width, 'height': height})
        boxes = p.evaluate('''() => {
            const bar = $('viewBar').getBoundingClientRect()
            return [...document.querySelectorAll('#site3d button')].map(button => {
                const r = button.getBoundingClientRect()
                const target = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)
                return [bar.left-r.left, r.right-bar.right, bar.top-r.top, r.bottom-bar.bottom,
                        r.width, r.height, button.contains(target)]
            })
        }''')
        assert len(boxes) == 5
        for i, (left, right, top, bottom, w, h, reachable) in enumerate(boxes, 1):
            if max(left, right, top, bottom) > 0 or w < 35 or h < 44 or not reachable:
                failures.append((width, i, boxes[i-1]))
    assert not failures, failures
    p.tap('#site3d button:last-child')
    p.wait_for_selector('#site3d button:last-child[aria-pressed=true]')
    assert p.is_hidden('#cityOutside')
    p.close()
    print('All five 3D touch targets fit at 320×480 300×480 and 280×500. Stadium tap OK.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
