"""The dated works notice belongs to one OSM entrance, not the entire station."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 480})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    for number, osm in [(3, 4601731342), (4, 1461542266)]:
        page.press('#fold', 'Enter')
        page.fill('#q', f'Nəriman Nərimanov metro girişi {number}')
        assert page.locator('#spots .row').count() == 1
        row = page.inner_text('#spots')
        assert page.evaluate("document.querySelector('.panel').getBoundingClientRect().bottom < $('status').getBoundingClientRect().top")
        page.press('#q', 'Enter')
        assert page.evaluate('chosen[3]') == osm
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        for text in (row, page.inner_text('#status'), page.text_content('#searchNote')):
            assert ('təmir' in text) == (number == 3), text
            assert ('26.12.2026' in text) == (number == 3), text
        assert page.evaluate("""()=>{
            const r=$('status').getBoundingClientRect()
            return r.right<=innerWidth && r.bottom<=$('credit').getBoundingClientRect().top
        }""")
    print('Dated station note shown for entrance 3 and cleared for entrance 4.')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
