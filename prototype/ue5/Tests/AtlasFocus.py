"""3D keyboard navigation must not enter the covered plan or lose the selection."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width':390, 'height':844})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.click('#fold')
    p.fill('#q', 'İstiqlaliyyət')
    p.press('#q', 'Enter')
    assert p.is_hidden('#inside')
    p.evaluate('baku3D.enter()')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    p.keyboard.press('Shift+Tab')
    assert not p.evaluate('document.activeElement.matches("#credit,#map,.panel *,#tools *")')
    p.focus('#cityMapLink')
    p.keyboard.press('Enter')
    assert p.is_visible('#more')
    p.keyboard.press('Escape')
    p.wait_for_selector('#more', state='hidden')
    p.keyboard.press('m')
    assert p.evaluate('document.activeElement===document.getElementById("fold")')
    assert p.input_value('#q') == 'İstiqlaliyyət'
    p.keyboard.press('Enter')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    p.keyboard.press('5')
    p.keyboard.press('m')
    assert p.input_value('#q') == ''
    assert p.locator('#spots .active').inner_text().endswith('Olimpiya stadionu')
    assert p.evaluate('document.activeElement===document.getElementById("show3d")')
    print('3D focus, credits, folded return, retained search and site switch OK.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
