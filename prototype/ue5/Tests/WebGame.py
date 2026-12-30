"""Chromium integration for the local single-file game. No server, account or Unreal.
Pass --stress for K and U reentry, --districts to visit both Godot districts
before combat in the same document. --shots DIR saves actual frames.
"""
import argparse
from pathlib import Path
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright


def run(browser, path, stress, shots, districts=False):
    url = path.resolve(strict=True).as_uri()
    page = browser.new_page(viewport={'width': 864, 'height': 570}, offline=True,
                            service_workers='block')
    page.set_default_timeout(75000)
    errors = []
    starts = []
    releases = []

    def requested(req):
        if urlsplit(req.url)[:3] != urlsplit(url)[:3]:
            errors.append('request ' + req.url[:100])

    def logged(msg):
        if msg.text == 'Atlas GPU resources released':
            releases.append(True)
        if 'Godot Engine v' in msg.text:
            starts.append(msg.text[:40])
        if msg.type == 'error':
            errors.append(msg.text[:220])

    page.on('pageerror', lambda e: errors.append(str(e)[:200]))
    page.on('console', logged)
    page.on('request', requested)
    page.on('crash', lambda *_: print('Renderer crash', flush=True))

    def shot(name):
        if shots:
            shots.mkdir(exist_ok=True)
            page.screenshot(path=str(shots / (name + '.jpg')), quality=91)

    def mode(state):
        page.wait_for_function('s=>document.body.dataset.mode===s', arg=state)
        print(state, flush=True)

    def city(is3d, n):
        mode('CITY')
        layer = page.frame_locator('#atlas')
        layer.locator('#pick').wait_for(state='attached')
        layer.locator('#load').wait_for(state='detached')
        assert page.evaluate("""['canvas','index.wasm','index.pck'].every(
            id=>!document.getElementById(id))""")
        assert len(starts) == n, starts
        old = page.frames[1]
        if is3d:
            layer.locator('#city3d[data-ready="yes"]').wait_for(state='visible')
            if n:
                page.keyboard.press('2')
                old.wait_for_function("baku3D.state().focus[0]<-760")
            page.keyboard.press('f')
            layer.locator('#city3d[data-mode="walk"]').wait_for()
            old.wait_for_function("""()=>{
                const s=baku3D.state()
                return s.position[0]===s.focus[0] && s.walk
            }""")
            before = old.evaluate('baku3D.state().focus')
            page.keyboard.down('w')
            try:
                old.wait_for_function('p=>Math.abs(baku3D.state().focus[1]-p[1])>.03',arg=before)
            finally:
                page.keyboard.up('w')
            assert old.evaluate("""() => {
                const s=baku3D.state()
                return !baku3D.blocked(...s.focus) && s.triangles>0 && s.glError===0
            }""")
            for key in ['Enter','b','v','p']:
                page.keyboard.press(key)
            assert page.evaluate("document.body.dataset.mode==='CITY'")
            shot('walk'+str(n))
            print('3D walk, no Godot startup', flush=True)
        else:
            assert not old.evaluate('baku3D.state().on')
            if not old.locator('#q').is_visible():
                old.locator('#fold').click()
            old.locator('#q').fill('İstiqlaliyyət')
        # Shift+F10 belongs to the browser context menu. Neither the
        # document nor the focused atlas should consume modified shortcuts.
        for context in (page, old):
            assert context.evaluate('''() => ['shiftKey','altKey','ctrlKey','metaKey','repeat','isComposing'].every(
                key => window.dispatchEvent(new KeyboardEvent('keydown',
                    {code:'F10',cancelable:true,[key]:true})))''')
        assert page.evaluate("document.body.dataset.mode==='CITY' && !leaving")
        previous = len(releases)
        if is3d:
            old.evaluate("""() => {
                document.getElementById('leave3d').addEventListener('click', () => {
                    const s = baku3D.state()
                    if (!s.on && !s.triangles && cityView.width === 1 && cityView.height === 1)
                        console.debug('Atlas GPU resources released')
                }, {once:true})
            }""")
        if n:
            page.keyboard.press('F10')
        else:
            page.locator('#back').click()
        page.wait_for_url('**?qala=oyun', wait_until='domcontentloaded')
        assert len(releases) == previous + int(is3d), 'Atlas did not release its 3D scene before return'
        mode('INTRO')
        page.wait_for_selector('#splash', state='detached')
        assert page.evaluate("""document.activeElement === document.querySelector('canvas#canvas') &&
            !!document.activeElement && document.getElementById('map').hidden &&
            !document.querySelector('#notice[open]')"""), 'Keyboard focus did not return to Godot'
        assert old.is_detached() and len(page.frames) == 1 and len(starts) == n+1
        assert page.evaluate("!document.getElementById('city')")

    page.goto(url, wait_until='domcontentloaded')
    city(True, 0)
    shot('menu')
    if stress:
        page.locator('#info').click()
        page.wait_for_selector('#notice[open]')
        for key in ('k','u'):
            page.keyboard.press(key)
            assert page.evaluate("$('notice').open && !leaving")
        page.keyboard.press('Escape')
        page.wait_for_selector('#notice', state='hidden')
        page.wait_for_function("document.activeElement === document.getElementById('canvas')")
        # Modified combinations must not invoke the menu or leak into Godot.
        # Dispatch in-page so the browser itself does not open a new tab.
        assert page.evaluate("""()=>{
            let leaked=0
            const record=()=>leaked++
            window.addEventListener('keydown',record)
            for(const code of ['KeyK','KeyU']){
              for(const flag of ['ctrlKey','metaKey','altKey','shiftKey','repeat','isComposing']){
                window.dispatchEvent(new KeyboardEvent('keydown',{code,[flag]:true,cancelable:true}))
              }
            }
            window.removeEventListener('keydown',record)
            return !leaving && !leaked && document.body.dataset.mode==='INTRO'
        }""")
        for count, key in enumerate(('k', 'u'), 1):
            page.keyboard.press(key)
            page.wait_for_url('**?qala=' + ('3d' if key == 'u' else 'plan'),
                              wait_until='domcontentloaded')
            city(key == 'u', count)
    boots = len(starts)
    if districts:
        # Previously crashed here. Exercise both in one engine instance, then
        # make sure the player can still enter combat without reloading Godot.
        for key, state in [('v','OLD'), ('b','BAKI')]:
            page.keyboard.press(key)
            mode(state)
            assert page.evaluate('''state=>{
                window.qalaAtlas(true)
                return document.body.dataset.mode===state && !leaving &&
                  document.getElementById('map').hidden && document.getElementById('visit').hidden
            }''', state)
            shot(state.lower())
            page.keyboard.press('Escape')
            mode('INTRO')
            assert len(starts) == boots and len(page.frames) == 1
            assert page.is_visible('#visit')
    page.keyboard.press('Enter')
    mode('PLAY')
    page.keyboard.press('p')
    mode('PAUSE')
    for state in ['PAUSE','PLAY']:
        if state == 'PLAY':
            page.keyboard.press('p')
            mode('PLAY')
        page.keyboard.press('k')
        page.keyboard.press('u')
        assert page.evaluate("""state=>{
            window.qalaAtlas(true)
            return document.body.dataset.mode===state && !leaving &&
              document.getElementById('map').hidden && document.getElementById('visit').hidden
        }""", state)
    assert len(starts) == boots and len(page.frames) == 1, starts
    shot('resume')
    assert not errors, errors
    print('PASS. Separate renderers, movement, return, duel, input guards, offline.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path)
    parser.add_argument('--stress', action='store_true')
    parser.add_argument('--districts', action='store_true')
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with sync_playwright() as app:
        chrome = app.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--autoplay-policy=no-user-gesture-required', '--disable-gpu-watchdog',
            '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
            '--ignore-gpu-blocklist', '--enable-webgl', '--disable-background-networking'])
        try:
            run(chrome, args.file, args.stress, args.shots, args.districts)
        finally:
            chrome.close()
