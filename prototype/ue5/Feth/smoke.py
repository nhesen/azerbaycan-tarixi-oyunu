"""Run with Python Playwright and Chromium against a deployed Fəth directory.

Example: python3 -B smoke.py http://127.0.0.1:3000/feth/
Also accepts a path to an export from standalone.py for a network-free smoke test.
"""
import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def exercise(browser, page_source, images=None):
    page = browser.new_page(viewport={'width': 1120, 'height': 690})
    page.set_default_timeout(150000)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url) if req.url.startswith('http') else None)
    loc = page.locator
    standalone = not page_source.startswith(('http:', 'https:'))
    if standalone:
        page.context.set_offline(True)
        # Avoid passing the entire city pack as one CDP string.
        page.evaluate('document.open()')
        with Path(page_source).open(encoding='utf-8') as source:
            while chunk := source.read(2**20):
                page.evaluate('part=>document.write(part)',chunk)
        page.evaluate('document.close()')
    else:
        page.goto(page_source)
    expect(loc('.pin:visible')).to_have_count(3,timeout=20000)
    assert not errors, errors
    # Browser-only fixture: keep a reference to the unmodified running rules.
    # Finish rounds deterministically without tying a UI test to AI behaviour.
    page.evaluate("""() => {
      for(const rules of [Battle,DoubleGate]){
        const create=rules.create;
        rules.create = config => (window.round=create(config));
      }
    }""")

    def photo(name):
        print(name, flush=True)
        if images:
            page.screenshot(path=images / (name + '.jpg'),quality=93)

    def check_layout():
        page.wait_for_function("""()=>[...document.querySelectorAll('.pin,.mission,#start')].every(b=>{
           const r=b.getBoundingClientRect();
           return r.left>=0 && r.right<=innerWidth && r.top>=0;
        })""")

    def outcome(team):
        page.evaluate("""team=>Battle.settle(round,0,{
          kills:round.units.filter(u=>u.side===team).map(u=>u.id)
        })""",team)
        loc('#panel[open]').wait_for()

    check_layout()
    photo('Xerite')
    page.set_viewport_size({'width':390,'height':844})
    check_layout()
    photo('Mobil')
    page.set_viewport_size({'width':1120,'height':690})
    check_layout()
    page.click('#help')
    page.keyboard.press('Escape')
    page.click('#sources')
    expect(loc('#detail a[download]')).to_have_count(2)
    page.keyboard.press('Escape')
    page.click('#scout')
    loc('#recon:visible').wait_for()
    expect(loc('#landmark')).to_have_text('Qoşa qala qapısı')
    assert page.evaluate("typeof window.round==='undefined'")
    pan=loc('#pan')
    expect(pan).to_have_attribute('aria-pressed','false')
    page.keyboard.press('Space')
    expect(pan).to_have_attribute('aria-pressed','true')
    page.keyboard.press('h')
    expect(loc('#recon')).to_have_class('hideText')
    page.keyboard.press('h')
    page.click('#angles button:nth-child(2)')
    expect(loc('#angles button:nth-child(2)')).to_have_attribute('aria-pressed','true')
    expect(pan).to_have_attribute('aria-pressed','true')
    pan.click()
    expect(pan).to_have_attribute('aria-pressed','false')
    assert page.evaluate("typeof window.round==='undefined'")
    page.click('#closer')
    photo('Baki')
    pan.click()
    page.click('#deploy')
    expect(pan).to_have_attribute('aria-pressed','false')
    loc('#top:visible').wait_for()
    assert page.evaluate("Battle===DoubleGate && round.units[0].x===.2")
    page.wait_for_function('round.t>0')
    assert page.evaluate("round.scenario==='classic' && round.units.length===12")
    expect(loc('#role')).to_have_text('Atlı sərkərdə')
    photo('Qapi')
    page.keyboard.press('h')
    expect(loc('#top')).to_be_hidden()
    page.keyboard.press('h')
    expect(loc('#top')).to_be_visible()
    page.keyboard.press('2')
    page.keyboard.press('e')
    page.keyboard.press('Tab')
    expect(loc('#role')).to_have_text('Oxçu',timeout=20000)
    page.keyboard.down('Space')
    page.wait_for_function('round.units[4].draw>0')
    assert page.evaluate("round.units.filter(v=>v.order==='advance' && v.side==='A').length===3")
    page.keyboard.up('Space')
    page.wait_for_function('round.units[4].ammo===7')
    page.keyboard.press('Tab')
    expect(loc('#role')).to_have_text('Atlı sərkərdə',timeout=20000)
    page.keyboard.press('m')
    page.keyboard.down('w')
    page.wait_for_function('round.units[0].y>-14.4')
    page.keyboard.up('w')
    page.keyboard.press('Escape')
    expect(loc('#panelTitle')).to_have_text('Fasilə')
    before=page.evaluate('round.t')
    page.wait_for_timeout(250)
    assert page.evaluate('round.t') == before
    page.keyboard.press('p')
    page.wait_for_function('round.t>'+str(before))
    outcome('B')
    expect(loc('#panelTitle')).to_have_text('Qələbə')
    page.click('#choices .primary')
    page.wait_for_function("round.scenario==='open' && round.t>0")
    photo('Qiz')
    outcome('A')
    expect(loc('#panelTitle')).to_have_text('Məğlubiyyət')
    page.click('#choices button:last-child')
    expect(loc('#progress')).to_have_text('1 / 3')
    page.locator('.pin').nth(2).click()
    page.click('#start')
    page.wait_for_function("round.scenario==='bend' && round.t>0")
    photo('Saray')
    page.click('#swap')
    page.wait_for_function("round.selected==='A05'")
    assert page.evaluate("!!(round.intel.road || round.intel.bendCheck)")
    page.click('#pause')
    page.click('#choices button:last-child')
    page.locator('.mission').first.click()
    page.click('#training')
    page.wait_for_function("Battle!==DoubleGate && round.scenario==='classic' && round.t>0")
    assert page.evaluate("round.units[0].x===-4")
    outcome('B')
    page.click('#choices button:last-child')
    expect(loc('#progress')).to_have_text('1 / 3')
    # Offline documents may have no localStorage. Switching quality must
    # actually rebuild the renderer without losing the active site or wins.
    page.locator('.mission').nth(1).click()
    page.evaluate("window.previousScene=document.getElementById('scene')")
    page.click('#quality')
    loc('#choices').get_by_text('Orta', exact=True).click()
    expect(loc('#quality')).to_have_text('Qrafika · Orta')
    expect(loc('#progress')).to_have_text('1 / 3')
    assert page.evaluate("!!window.previousScene && !previousScene.isConnected")
    page.click('#scout')
    loc('#recon:visible').wait_for()
    expect(loc('#landmark')).to_have_text('Qız qalası')
    assert page.evaluate('''() => {
      const scene=document.getElementById('scene'), gl=scene.getContext('webgl2');
      return !gl.isContextLost() && gl.drawingBufferWidth===innerWidth &&
        !scene.dispatchEvent(new WheelEvent('wheel',{deltaY:-80,cancelable:true}));
    }''')
    page.keyboard.press('Escape')
    expect(loc('#campaign')).to_be_visible()
    if standalone:
        assert not requests, requests
    else:
        page.reload()
        expect(loc('#progress')).to_have_text('1 / 3')
        page.click('#reset')
        page.click('#choices button:last-child')
        expect(loc('#progress')).to_have_text('0 / 3')
    assert not errors,errors
    print('Three sites, orders, handoff, shooting, intel, movement, pause and outcomes OK.',len(requests),'HTTP requests')
    page.close()


if __name__ == '__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source')
    ap.add_argument('--images', type=Path)
    ap.add_argument('--chromium',default='/usr/bin/chromium')
    args=ap.parse_args()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=args.chromium,args=[
            '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-accelerated-2d-canvas'])
        exercise(b,args.source,args.images)
        b.close()
