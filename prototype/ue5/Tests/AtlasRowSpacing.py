"""Baku Drive tree rows use ceil(length / 6 m) half-open intervals."""
from math import ceil, dist
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 1280, 'height': 760})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    row = page.evaluate('bakuTrees[1][0].map(pair=>pair.map(v=>v/4))')
    assert row == [[758.75, -460], [784.25, -401.75]], row
    page.evaluate('end=>select(["Ağaclar",...end])', row[-1])
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready="yes"]')
    a, b = row
    n = ceil(dist(a, b) / 6)
    assert n == 11

    def sample(i):
        return [x + (y-x)*i/n for x,y in zip(a, b)]

    points = [sample(i) for i in range(n+1)] + [sample(i+.5) for i in range(n)]
    blocked = page.evaluate('points=>points.map(p=>baku3D.blocked(...p))', points)
    assert not page.evaluate('baku3D.state().glError')
    assert blocked == [True]*n + [False]*(n+1), blocked
    page.close()
    print('11 mapped row trunks, open endpoint and 11 clear gaps.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
