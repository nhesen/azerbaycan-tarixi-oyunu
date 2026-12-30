"""Offline footprint, access and keyboard regressions for the arched streets."""
import argparse
from math import dist
import os
from pathlib import Path
from urllib.parse import urlsplit
import sys
from playwright.sync_api import sync_playwright
from AtlasBrowser import FILES, URL

TOOLS = Path(__file__).resolve().parents[1] / 'Tools'
sys.path.insert(0, str(TOOLS))
from Passages import eligible

SCAN = """()=>{
  const bad=[]
  for(const {id,x,y,a,b,u,v,half} of gateways){
    const len=Math.hypot(a-x,b-y)
    for(let i=-1;i<=len+1;i+=.125){
      if(baku3D.blocked(x+i*u,y+i*v)){bad.push([id,'axis',i]);break}
    }
    for(const k of [-1,1]){
      const x0=(x+a)/2,y0=(y+b)/2
      for(const [d,expect] of [[half-.5,false],[half-.2,true],[half+.15,true]]){
        if(baku3D.blocked(x0-v*k*d,y0+u*k*d)!==expect)
          bad.push([id,'masonry',k,d])
      }
    }
  }
  const wall=shapes.find(f=>f.gate?.openings.some(g=>g.id===319502485))
  const p=[0,0,5,0,10,0,10,10,5,10,0,10]
  if(!passageParts(p,5,0,5,10,1.5)||passageParts(p,5,0,5,9,1.5)
     ||passageParts(p,0,0,5,0,1.5))bad.push('mismatched or adjacent walls')
  // Restricted building, and solid wall between two neighbouring roads.
  if(!baku3D.blocked(19360.75,-10147)||!baku3D.blocked(-800,-255))bad.push('closed wall')
  return [gateways.length,gateEntries.length,wall?.gate.openings.length,bad]
}"""


def filters():
    tags = {'tunnel': 'building_passage', 'highway': 'service'}
    assert eligible({'tags': tags, 'nodes': [1, 2]})
    assert not eligible({'tags': tags, 'nodes': [1, 2, 3]})
    for changes in ({'access': 'private'}, {'foot': 'no'}, {'layer': '-1'},
                    {'tunnel': 'yes'}, {'tunnel': None}, {'highway': 'steps'}):
        assert not eligible({'tags': {**tags, **changes}, 'nodes': [1, 2]}), changes


def run(browser, shots, game):
    page = browser.new_page(offline=True, viewport={'width': 1024, 'height': 640})
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    url = game.resolve(strict=True).as_uri() if game else URL

    def request(r):
        allowed = urlsplit(r.url)[:3] == urlsplit(url)[:3] if game else r.url in FILES
        if not allowed:
            errors.append(r.url[:80])

    page.on('request', request)
    page.goto(url, wait_until='domcontentloaded')
    p = page
    if game:
        frame = page.wait_for_selector('#atlas')
        p = frame.content_frame()
        p.wait_for_selector('#city3d[data-ready="yes"]')
        page.keyboard.press('m')
        p.wait_for_selector('#city3d', state='hidden')
    p.wait_for_selector('#load', state='detached')
    result = p.evaluate(SCAN)
    assert result == [37, 4, 3, []], result
    print('37 axes and both sides, 4 search entries, 3 passages in one block', flush=True)
    if shots:
        shots.mkdir(exist_ok=True)
    p.fill('#q', 'tagli kecid')
    assert p.locator('#spots button').count() == 4
    p.get_by_role('button', name='Tolstoy', exact=False).click()
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    page.keyboard.press('f')
    p.wait_for_function('baku3D.state().walk')
    start = p.evaluate('baku3D.state().focus')
    assert dist(start, [-778.63, -241.086]) < .01, start
    assert p.evaluate(SCAN) == result
    if shots:
        page.screenshot(path=str(shots / 'portal.jpg'), quality=94)
    for key, predicate in [('w', '>23.1'), ('s', '<1.2')]:
        page.keyboard.down('Shift')
        page.keyboard.down(key)
        try:
            p.wait_for_function("""a=>{const [x,y]=baku3D.state().focus
               return Math.hypot(x-a[0],y-a[1])""" + predicate + '}', arg=start)
        finally:
            page.keyboard.up(key)
            page.keyboard.up('Shift')
        s = p.evaluate('baku3D.state()')
        assert not s['glError'] and not p.evaluate('p=>baku3D.blocked(...p)', s['focus'])
        print(key, 'distance from entrance camera', round(dist(s['focus'], start), 2), flush=True)
        if key == 'w' and shots:
            page.screenshot(path=str(shots / 'exit.jpg'), quality=94)
    page.keyboard.press('m')
    p.wait_for_selector('#city3d', state='hidden')
    if game:
        page.keyboard.press('F10')
        page.wait_for_url('**?qala=oyun', wait_until='domcontentloaded')
        page.wait_for_selector('body[data-mode="INTRO"]')
        page.wait_for_selector('#splash', state='detached')
        assert p.is_detached()
        page.keyboard.press('Enter')
        page.wait_for_selector('body[data-mode="PLAY"]')
        print('F10 after passage, menu and duel', flush=True)
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    filters()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--game', type=Path, help='Run inside the joined offline game')
    args = parser.parse_args()
    with sync_playwright() as app:
        browser = app.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--disable-gpu-watchdog', '--enable-unsafe-swiftshader', '--use-gl=angle',
            '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        try:
            run(browser, args.shots, args.game)
        finally:
            browser.close()
