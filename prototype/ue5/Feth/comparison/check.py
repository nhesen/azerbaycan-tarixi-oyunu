"""Exercise an exported comparison offline and check the unlit pixel counts."""
import argparse
from pathlib import Path
import shutil

from playwright.sync_api import expect, sync_playwright


def check(browser, report):
    page = browser.new_page()
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.set_content(report.read_text('utf-8'))
    page.wait_for_function("typeof stats !== 'undefined'")
    triangles, pixels = page.evaluate("""() => [
      stats.reduce((n,s) => n+s.count, 0),
      stats.flatMap(s => s.albedo).reduce((n,f) => n+f.visible, 0)
    ]""")
    assert triangles == 3375440 and pixels > 0, (triangles, pixels)
    for width, height in [(1440, 900), (390, 844)]:
        page.set_viewport_size(dict(width=width, height=height))
        for model in range(3):
            page.locator('nav button').nth(model).click()
            for angle in range(3):
                page.locator('.angles button').nth(angle).click()
                for mode in ['material', 'albedo']:
                    page.locator('.mode button').nth(int(mode == 'albedo')).click()
                    expect(page.locator('#loading')).to_be_hidden(timeout=15000)
                    page.wait_for_function("""([i,j,k]) => {
                      const frame=stats[i][k][j];
                      return ['source','game'].every((id,side) => {
                        const el=document.getElementById(id);
                        return el.src===frame.images[side] && el.complete &&
                          el.naturalWidth===1600 && el.naturalHeight===900;
                      });
                    }""", arg=[model, angle, mode])
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        slider = page.locator('#bar')
        slider.press('Home')
        expect(slider).to_have_value('0')
        slider.press('End')
        expect(slider).to_have_value('100')
        slider.press('ArrowLeft')
        expect(slider).to_have_value('99')
    assert not errors, errors
    # Different lighting/materials are expected. Only like-for-like unlit
    # samples should have no RGB or coverage differences.
    differences = page.evaluate("""() => stats.flatMap(s=>s.albedo).map(
      f => [f.rgb, f.coverage]).filter(([rgb,mask]) => rgb || mask)""")
    assert not differences, differences
    print('9 views,', triangles, 'triangles,', pixels, 'matching unlit pixels, offline controls OK')
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('report', type=Path)
    parser.add_argument('--chromium', default=shutil.which('chromium'))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium)
        check(browser, args.report)
        browser.close()
