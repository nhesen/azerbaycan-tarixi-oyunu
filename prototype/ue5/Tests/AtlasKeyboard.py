"""Keyboard-only ruler tests. Use the same QALA_ATLAS and QALA_CHROMIUM as AtlasBrowser.py."""
import os
from playwright.sync_api import expect, sync_playwright
from AtlasBrowser import URL


def run(browser, width, height):
    page = browser.new_page(offline=True, viewport=dict(width=width, height=height))
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL)
    loc, press = page.locator, page.keyboard.press
    expect(loc('#load')).to_have_count(0, timeout=30000)
    # Reach the ruler by actual Tab order, without clicking or injecting focus.
    for _ in range(25):
        press('Tab')
        if page.evaluate('document.activeElement.id') == 'measure':
            break
    button, canvas = loc('#measure'), loc('#map')
    expect(button).to_be_focused()
    press('Enter')
    expect(button).to_have_attribute('aria-pressed', 'true')
    expect(canvas).to_be_focused()
    expect(loc('#pick')).to_contain_text('ilk nöqtəni')
    assert page.evaluate("map.matches(':focus-visible') && document.elementFromPoint(ax,ay)===map")
    # Holding Enter must never commit two points at the same location.
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(loc('#pick')).to_contain_text('ikinci nöqtəni')
    assert page.evaluate('measure.length===1')
    # An incidental mouse move must not preview a different endpoint under keyboard control.
    page.mouse.move(width * .7, height * .65)
    page.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    expect(loc('#pick')).to_contain_text('ikinci nöqtəni')
    press('ArrowRight')
    press('ArrowDown')
    press('Enter')
    distance = round(85 * 2**.5 / page.evaluate('z'))
    expect(loc('#pick')).to_have_text(f'{distance} m')
    expect(loc('#measureNote')).to_have_text(f'Məsafə {distance} m')
    press('Enter')
    assert page.evaluate('measure.length===1')
    press('Escape')
    expect(button).to_be_focused()
    expect(button).to_have_attribute('aria-pressed', 'false')
    assert page.evaluate('!ruler && !measure.length')
    if width >= 730:
        # Search Enter must still select a street, never a distance endpoint.
        press('Space')
        press('Tab')
        press('Tab')
        expect(loc('#q')).to_be_focused()
        page.keyboard.type('Nizami')
        press('Enter')
        assert page.evaluate("chosen[0].includes('Nizami') && ruler && !measure.length")
    assert not errors, errors
    page.close()
    print(f'{width}x{height} keyboard ruler OK, measured {distance} m')


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(chromium, 1280, 760)
            run(chromium, 390, 844)
        finally:
            chromium.close()
