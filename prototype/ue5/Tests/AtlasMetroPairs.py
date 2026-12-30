"""Disambiguate nearby entrances by map position without inventing exit numbers."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 960, 'height': 640})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    for name, ids, axis, labels in [
        ('Ulduz', [3896343824, 3896343827], 2, ['şimal', 'cənub']),
        ('Cəfər Cabbarlı', [5950559506, 5950559505], 1, ['qərb', 'şərq']),
        ('Bakmil', [5160292902, 5160292901], 2, ['şimal', 'cənub']),
    ]:
        points = p.evaluate('ids=>ids.map(id=>[...transit.keys()].find(s=>s[3]===id))', ids)
        assert points[0][axis] < points[1][axis]
        for point, direction in zip(points, labels):
            prefix = 'Metro girişi 1' if name == 'Bakmil' else 'Metro girişi'
            assert point[0] == f'{prefix} · {name} · {direction}', point
            p.fill('#q', f'{name} metro {direction}')
            assert p.locator('#spots .row').count() == 1
            p.press('#q', 'Enter')
            assert p.evaluate('chosen[3]') == point[3]
    p.fill('#q', 'Sahil metro çıxış')
    assert p.locator('#spots .row').count() == 1
    print('Six distinct metro search results, shared Bakmil number, Sahil exit preserved.')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
