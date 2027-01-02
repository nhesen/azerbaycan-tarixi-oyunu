"""Win all three Fəth battles through the browser controls with Python Playwright.

Pass the URL of a served game or the path to an export from standalone.py.
The offline test runs the exported document in memory with networking disabled.
"""
import argparse
from pathlib import Path
import shutil

from playwright.sync_api import expect, sync_playwright


# Pace only the battle loop so keyboard input lands on the same simulation
# steps even on a slow software GPU. The game caps each elapsed time at 200 ms.
# The other animation callbacks (including Playwright's) run normally.
FRAME_DRIVER = """
(() => {
  const request = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  let pending, last = 0, id = 0;
  window.requestAnimationFrame = callback => {
    if (callback.name !== 'tick') return request(callback);
    pending = callback;
    return --id;
  };
  window.cancelAnimationFrame = handle => {
    if (handle < 0 && handle === id) pending = null;
    else cancel(handle);
  };
  window.nextBattleFrame = () => {
    if (!pending) throw Error('Expected the game to schedule a battle frame');
    const draw = pending;
    pending = null;
    last = Math.max(last, performance.now()) + 200;
    draw(last);
    return [document.querySelector('#panel').open, document.querySelector('#role').textContent];
  };
})();
"""

# Movement keys and their [start, stop) frame intervals. The palace route
# works for both the road and reserve deployments chosen by the game.
ROUTES = (
    ('Qoşa qala qapısı', [('w', 3, 20)]),
    ('Qız qalası', [('w', 0, 16), ('a', 13, 18)]),
    ('Şirvanşahlar sarayı', [('w', 4, 22), ('d', 0, 5)]),
)


def exercise(browser, source, images=None):
    page = browser.new_page(viewport={'width': 960, 'height': 600})
    page.set_default_timeout(200000)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url) if req.url.startswith('http') else None)
    standalone = not source.startswith(('http:', 'https:'))

    def photo(name):
        if images:
            page.screenshot(path=images / (name + '.jpg'), quality=93)

    if standalone:
        page.context.set_offline(True)
        page.evaluate('document.open()')
        page.evaluate(FRAME_DRIVER)
        with Path(source).open(encoding='utf-8') as export:
            while chunk := export.read(2**20):
                page.evaluate('part => document.write(part)', chunk)
        page.evaluate('document.close()')
    else:
        page.add_init_script(FRAME_DRIVER)
        page.goto(source)

    loc = page.locator
    expect(loc('.pin:visible')).to_have_count(3, timeout=20000)
    expect(loc('#progress')).to_have_text('0 / 3')
    page.click('#quality')
    loc('#choices').get_by_text('Yüngül', exact=True).click()

    for site, (name, movements) in enumerate(ROUTES, start=1):
        page.click('#start' if site == 1 else '#choices .primary')
        page.wait_for_selector('#top:visible, #error:not(:empty)')
        expect(loc('#error')).to_be_empty()
        expect(loc('#siteName')).to_have_text(name)
        print(name, flush=True)
        page.keyboard.press('e')
        page.keyboard.down('Space')
        role = loc('#role').inner_text()
        for frame in range(300):
            for key, start, stop in movements:
                if frame == start:
                    page.keyboard.down(key)
                if frame == stop:
                    page.keyboard.up(key)
            finished, current = page.evaluate('nextBattleFrame()')
            if finished:
                break
            if current != role:
                # Succession clears held keys. Resume attacking as the new commander.
                page.keyboard.up('Space')
                page.keyboard.down('Space')
                role = current
            if frame % 25 == 0:
                photo(f'fight-{site}-{frame}')
        else:
            raise AssertionError(f'{name} did not end within 60 seconds of game time')
        page.keyboard.up('Space')
        photo(f'finish-{site}')
        assert not errors, errors
        title = 'İçərişəhər səndədir' if site == len(ROUTES) else 'Qələbə'
        expect(loc('#panelTitle')).to_have_text(title)
        print(title, loc('#detail').inner_text().splitlines()[0], flush=True)

    page.click('#choices button:last-child')
    expect(loc('#progress')).to_contain_text('3 / 3')
    if standalone:
        assert not requests, requests
    else:
        page.reload()
        expect(loc('#progress')).to_contain_text('3 / 3')
    expect(loc('.pin.won')).to_have_count(3, timeout=20000)
    photo('won')
    assert not errors, errors
    print('Three battles won via keyboard.', len(requests), 'HTTP requests')
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    parser.add_argument('--images', type=Path)
    parser.add_argument('--chromium', default=shutil.which('chromium'))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, args=[
            '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-accelerated-2d-canvas'])
        try:
            exercise(browser, args.source, args.images)
        finally:
            browser.close()
