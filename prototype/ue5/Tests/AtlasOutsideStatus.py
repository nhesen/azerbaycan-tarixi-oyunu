"""Compact keyboard selection should announce the same coverage warning as the map."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 320, 'height': 480})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    warning = page.text_content('#outside')
    assert warning and page.get_attribute('#searchNote', 'role') == 'status'
    for query, node, outside in [('195 sayli usaq bagcasi dayanacaq', 1430720251, True),
                                 ('iceriseher dayanacaq', 4905789822, False)]:
        page.press('#fold', 'Enter')
        page.fill('#q', query)
        page.press('#q', 'Enter')
        page.wait_for_selector('#outside', state='visible' if outside else 'hidden')
        assert page.evaluate("document.activeElement === $('fold') && chosen[3]") == node
        note = page.text_content('#searchNote')
        assert page.evaluate('chosen[0]') in note and (warning in note) == outside, note
    page.close()
    print('Keyboard selection announces the coverage warning and clears it on return.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
