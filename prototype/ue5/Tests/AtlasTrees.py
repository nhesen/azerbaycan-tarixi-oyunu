"""Distinct OSM trunks sharing a 3 m index cell must both block the walker."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 570})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.evaluate('select(["Ağaclar",1800,-600])')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    pairs = p.evaluate('''()=>{
      const cells=new Map()
      for(const [a,b] of bakuTrees[0]){
        const key=[Math.floor(a/12), Math.floor(b/12)].join()
        if(!cells.has(key))cells.set(key,[])
        cells.get(key).push([a/4,b/4])
      }
      return [...cells.values()].filter(group=>group.length>1)
    }''')
    assert len(pairs) == 5
    for a, b in pairs:
        assert p.evaluate('''([a,b])=>baku3D.blocked(...a)&&baku3D.blocked(...b)
            && !baku3D.blocked((a[0]+b[0])/2,(a[1]+b[1])/2)''', [a,b]), (a,b)
    assert not p.evaluate('baku3D.state().glError')
    print('5 shared cells, 10 mapped tree collisions, 5 clear midpoints.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
