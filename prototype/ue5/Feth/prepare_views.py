"""Capture the three loading images from an already built WebGL game.

The result is optional. Pass the output directory to build.py --views.
No overlays, image editor, Epic runtime or external image service is needed.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright


def capture(browser, url, output):
    output.mkdir(parents=True, exist_ok=True)
    page = browser.new_page(viewport={'width':1920, 'height':1080}, device_scale_factor=1)
    page.set_default_timeout(360000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.add_init_script("""localStorage.setItem('qala.feth.v1',JSON.stringify({
        quality:'high', sound:false
    }));""")
    page.goto(url)
    for site in range(3):
        page.wait_for_selector('.pin:visible')
        page.locator('.mission').nth(site).click()
        page.click('#scout')
        page.wait_for_selector('#recon:visible,#error:not(:empty)')
        if errors or page.locator('#error').inner_text():
            raise RuntimeError(errors or page.locator('#error').inner_text())
        page.keyboard.press('h')
        page.wait_for_selector('#recon.hideText',state='attached')
        shot = page.screenshot(type='jpeg',quality=94)
        if errors or len(shot) < 30000:
            raise RuntimeError(errors or 'Empty view')
        filename = output / f'{site}.jpg'
        filename.write_bytes(shot)
        print(filename, len(shot), flush=True)
        page.keyboard.press('Escape')
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('output',type=Path)
    parser.add_argument('--chromium',default='/usr/bin/chromium')
    args = parser.parse_args()
    if any((folder/'.git').exists() for folder in [args.output.resolve(),*args.output.resolve().parents]):
        parser.error('Keep the captured views outside Git')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,args=[
            '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-accelerated-2d-canvas'])
        capture(browser,args.url,args.output)
        browser.close()
