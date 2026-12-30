"""Baku Drive 6a50df41 region.rs and the Atlas camera use opposite row axes."""
from math import dist
import os
from pathlib import Path
import re
from AtlasBrowser import URL, sync_playwright

# Full region.rs extensions, including the discontinuity in row 25.
STRIPS = [(r,-2,-1) for r in range(18,22)] + [
    (22,39,42), (23,30,44), (24,25,47), (25,34,38), (25,43,47),
    (26,44,47), (27,43,48), (28,43,48), (29,43,48), (30,43,47),
]


def targets():
    adapter = (Path(__file__).resolve().parents[1]/'UE_Baki/adapter.py').read_text(encoding='utf8')
    assert 'FVector(Site.X * 100.0, Site.Y * 100.0, 0.0)' in adapter
    table = re.search(r'QalaSites\[\]\s*=\s*\{(.*?)\};', adapter, re.S)[1]
    pairs = re.findall(r'\{\s*(-?[\d.]+),\s*(-?[\d.]+)\s*\}', table)
    assert len(pairs) == 5
    return [(float(x),float(y)) for x,y in pairs]


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 390, 'height': 844})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    data = p.evaluate("""()=>{
       const has=driveTiles.contains
       const rows=[]
       for(let r=0;r<31;r++){
         const cols=[]
         for(let i=-2;i<=48;i++)if(has(500*i-4750,4000-500*r))cols.push(i)
         rows.push(cols)
       }
       return {rows,pins:sites.map(s=>s.slice(1)),
         outside:streets.filter(([,x,y])=>!has(x,y)).length,
         inRange:sites.every(([,x,y])=>has(x,y)),
         edges:[[-6000,-5000],[-6000.01,-5000],[-5000,4250],[-5000,4250.01],
                [14499,-8500],[14500,-8500],[16500,-8500],[19500,-10000],
                [10000,-7000],[14500,-7000]].map(([x,y])=>has(x,y))}
    }""")
    expected = {(r,c) for r in range(24) for c in range(30)}
    expected.update((r,c) for r,a,b in STRIPS for c in range(a,b+1))
    actual = {(r,c) for r,cols in enumerate(data['rows']) for c in cols}
    assert actual == expected and len(actual) == 807, actual ^ expected
    assert data['outside'] == 211 and data['inRange']
    assert data['edges'] == [True,False,True,False,True,False,True,False,False,True]
    delta = max(dist(a,b) for a,b in zip(targets(),data['pins'],strict=True))
    assert delta < .006
    p.evaluate('select(streets.find(s=>s[1]===14640&&s[2]===-8618.25))')
    p.wait_for_selector('#outside', state='visible')
    assert p.get_attribute('#map','aria-describedby') == 'pick outside'
    assert p.evaluate('X===14640 && Y===-8618.25')
    p.set_viewport_size({'width': 320, 'height': 480})
    p.click('#fold')
    p.locator('#help').scroll_into_view_if_needed()
    assert p.evaluate("document.querySelector('.panel').getBoundingClientRect().bottom < $('status').getBoundingClientRect().top")
    p.set_viewport_size({'width': 390, 'height': 844})
    p.keyboard.press('5')
    p.wait_for_selector('#outside', state='hidden')
    assert p.get_attribute('#map','aria-describedby') == 'pick'
    p.click('#fold')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    p.keyboard.press('f')
    p.wait_for_selector('#city3d[data-mode=walk]')
    assert p.is_visible('#needle')
    assert p.evaluate("$('viewBar').getBoundingClientRect().right < $('viewPin').getBoundingClientRect().left")
    for width in (390, 640, 864, 871):
        p.set_viewport_size({'width': width, 'height': 526})
        assert p.is_visible('#cityHint') == (width >= 640), width
        if width >= 640:
            assert p.evaluate('''()=>{
                const bar=$('controls')
                return $('cityHint').textContent.includes('WASD') &&
                  bar.scrollWidth<=bar.clientWidth && bar.getBoundingClientRect().right<=innerWidth &&
                  ['foot','leave3d'].every(id=>getComputedStyle($(id),'::after').content.includes($(id).getAttribute('aria-keyshortcuts')))
            }'''), width
    p.set_viewport_size({'width': 390, 'height': 844})
    state = p.evaluate('baku3D.state()')
    p.keyboard.press('m')
    p.wait_for_selector('#city3d', state='hidden')
    p.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    assert p.evaluate('footMarker') == state['focus'] + [state['yaw']]
    assert p.evaluate('ctx.getImageData(ax,ay,1,1).data[2]') == 173
    p.keyboard.press('ArrowRight')
    assert p.evaluate('footMarker[0]!==X && footMarker[1]===Y')
    print('807 tiles, 211 Atlas-only street points, max pin delta',delta,'m, pedestrian return OK')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
