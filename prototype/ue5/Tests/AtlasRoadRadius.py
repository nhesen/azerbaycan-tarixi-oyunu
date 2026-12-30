"""A segment may cross the search circle even if the view projects outside."""
import os
from math import dist
from AtlasBrowser import URL, sync_playwright


def run(browser):
    page = browser.new_page(offline=True)
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    pin = page.evaluate('sites[4].slice(1)')
    for offset in (399, 400, 401):
        result = page.evaluate("""offset=>{
            const [,x,y]=sites[4], b=y+offset
            grid.clear()
            grid.set(key(Math.floor(x/tile), Math.floor(b/tile)),
                     [{a:x-200,b,c:x+200,d:b,t:3,p:[x-200,b,x+200,b]}])
            return baku3D.street(x,y,[6660,-6500,23])
        }""", offset)
        if offset < 400:
            assert result and dist(pin, result[:2]) == offset, (pin, result)
        else:
            assert result is None, result
    page.close()
    print('Stadium segment accepted at 399 m, rejected at 400 and 401 m.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
