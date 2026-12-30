"""Run with python Tests/AtlasBrowser.py after installing Playwright and Chromium.
Set QALA_CHROMIUM to test a local executable. No web server or downloads required.
"""
from math import isclose
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

PATH = Path(os.environ.get('QALA_ATLAS',Path(__file__).resolve().parents[1] / 'Atlas/Baki.html')).resolve()
URL = PATH.as_uri()
FILES = {URL,*(PATH.with_name(n).as_uri() for n in ('Data.js','Relief.js','Trees.js','Passages.js','City3D.js','Landmarks.js'))} if PATH.name=='Baki.html' else {URL}


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 1280, 'height': 760})
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url) if req.url not in FILES else None)
    page.set_default_timeout(8000)
    page.set_default_navigation_timeout(30000)  # Cold local loads can contend with the software renderer.
    loc = page.locator

    def settled():
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
        assert page.evaluate('!queued && stamp > 0')

    def start():
        page.goto(URL)
        expect(loc('#load')).to_have_count(0)
        settled()

    start()
    # Count decoded features rather than relying on the displayed totals.
    counts = page.evaluate('shapes.reduce((a,f)=>(a[f.t]++,a), Array(10).fill(0))')
    stats = sum(counts[8:]), sum(counts[3:8]), page.evaluate('streets.length')
    assert stats == (126754, 33685, 1315), stats
    assert page.evaluate('''() => {
        const samples = new Set();
        for (let i=50;i<1200;i+=23) for (let j=40;j<750;j+=23)
            samples.add(ctx.getImageData(i,j,1,1).data.join());
        return samples.size>8;
    }'''), 'canvas is blank'
    rows = loc('#spots .row')
    expect(rows).to_have_count(5)
    centers = set()
    for i in range(5):
        rows.nth(i).click()
        settled()
        assert page.evaluate('i=>chosen===sites[i] && X===chosen[1] && Y===chosen[2]', i)
        centers.add(loc('#pick').inner_text())
    assert len(centers) == 5
    loc('#q').fill('NİZAMİ')
    expect(rows.first).to_contain_text('Nizami')
    loc('#q').press('Enter')
    settled()
    assert page.evaluate("chosen[0].includes('Nizami') && X===chosen[1] && Y===chosen[2]"), \
        'street search must center even an outlying street'
    loc('#q').fill('zzzzzzzzzz')
    expect(rows).to_have_count(0)
    loc('#home').click()
    settled()
    expect(rows).to_have_count(5)
    initial = page.evaluate('z')
    loc('#plus').click()
    assert page.evaluate('z') > initial
    loc('#minus').click()
    settled()
    assert isclose(page.evaluate('z'), initial)
    loc('#depth').click()
    assert page.evaluate("!tilt && !document.querySelector('#depth').classList.contains('on')")
    loc('#depth').click()
    assert page.evaluate('tilt')
    before = page.evaluate('X')
    page.mouse.move(600, 350)
    page.mouse.down()
    page.mouse.move(720, 350, steps=3)
    page.mouse.up()
    settled()
    assert isclose((before-page.evaluate('X'))*initial, 120, abs_tol=1)
    loc('#measure').click()
    page.mouse.click(600, 350)
    page.mouse.click(720, 350)
    settled()
    expect(loc('#pick')).to_have_text(f'{round(120/initial)} m')
    page.keyboard.press('Escape')
    assert page.evaluate('!ruler && !measure.length')
    for trigger in ['#help', '#credit']:
        loc(trigger).click()
        expect(loc('#more')).to_be_visible()
        expect(loc('#more')).to_contain_text('OpenStreetMap')
        loc('#close').click()
        expect(loc('#more')).to_be_hidden()

    # The CSS compact layout includes both boundary values. The first frame
    # must center the target even at the exact breakpoint.
    for width, height, compact in [(730, 720, True), (940, 560, True), (731, 561, False)]:
        page.set_viewport_size({'width': width, 'height': height})
        start()
        assert loc('#inside').is_hidden() == compact, (width, height)
        assert page.evaluate('ax') == width/2 + (0 if compact else 118)
        assert page.evaluate('document.elementFromPoint(ax,ay)===map')
    page.set_viewport_size({'width': 390, 'height': 844})
    start()
    expect(loc('#inside')).to_be_hidden()
    loc('#fold').click()
    expect(loc('#q')).to_be_visible()
    assert page.evaluate("document.querySelector('.panel').getBoundingClientRect().right < "
                         "document.querySelector('#tools').getBoundingClientRect().left")
    rows.nth(1).click()
    expect(loc('#inside')).to_be_hidden()
    settled()
    assert page.evaluate('chosen===sites[1] && map.clientWidth===390 && map.clientHeight===844')
    assert not errors and not requests, (errors, requests)
    print('Offline atlas OK. Buildings, road sections, street names:', stats)
    print('5 places, search, zoom, depth, pan, ruler, dialogs, mobile. No external requests.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(chromium)
        finally:
            chromium.close()
