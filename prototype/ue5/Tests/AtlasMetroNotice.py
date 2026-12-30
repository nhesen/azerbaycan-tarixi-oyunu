"""Keep the dated entrance warning when changing the camera or restoring a walk."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, has_touch=True, viewport={'width': 320, 'height': 480})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    for entrance in (3, 4):
        if p.is_hidden('#q'):
            p.click('#fold')
        p.fill('#q', f'Nəriman Nərimanov metro girişi {entrance}')
        p.press('#q', 'Enter')
        note = p.evaluate('entryNote(chosen)')
        assert ('26.12.2026' in note and 'təmir' in note) == (entrance == 3)
        for restore in (False, True):
            if p.is_hidden('#show3d'):
                p.click('#fold')
            p.click('#show3d')
            p.wait_for_selector('#city3d[data-ready=yes]')
            assert p.inner_text('#cityMsg') == note
            if not restore:
                p.keyboard.press('f')
            p.wait_for_selector('#bearing')
            description = p.evaluate("""$('cityView').ariaDescribedByElements.map(el=>el.textContent).join(' ')""")
            assert "Nəriman Nərimanov" in description and ("təmir" in description) == (entrance == 3)
            assert p.inner_text('#cityMsg') == note
            if note:
                assert p.evaluate("""()=>{
                    const r=$('cityMsg').getBoundingClientRect()
                    return r.width>0 && r.right<=innerWidth && r.left>$('stick').getBoundingClientRect().right
                        && r.bottom<$('controls').getBoundingClientRect().top
                        && r.top>$('viewBar').getBoundingClientRect().bottom
                }""")
                if not restore:
                    p.wait_for_selector('#targetPin')
                    for start, end, state in [(240, 190, 'hidden'), (190, 240, 'visible')]:
                        p.mouse.move(160, start)
                        p.mouse.down()
                        p.mouse.move(160, end)
                        p.mouse.up()
                        p.wait_for_selector('#targetPin', state=state, timeout=3500)
            p.keyboard.press('m')
    p.close()
    print('Metro 3 notice preserved in orbit, walk and restore, absent at entrance 4.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
