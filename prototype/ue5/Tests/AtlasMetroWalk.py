"""A nearer road can put a wall between the walker and a metro entrance."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, reduced_motion='reduce', viewport={'width': 880, 'height': 600})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    for name, osm, direct in [
        ('Koroğlu metro girişi 5', 5160776207, True),
        ('İnşaatçılar metro girişi 1', 5163514301, True),
        ('Dərnəgül metro girişi 2', 5165707433, False),
        # Just inside the facade, with part of the arrival circle still on the street.
        ('İçərişəhər metro girişi', 5158426525, True),
    ]:
        p.fill('#q', name)
        p.press('#q', 'Enter')
        assert p.evaluate('chosen[3]') == osm
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready=yes]')
        p.keyboard.press('f')
        p.wait_for_selector('#bearing')
        result = p.evaluate("""direct=>{
            const {focus:[x,y],yaw,walk,glError}=baku3D.state()
            const d=Math.hypot(chosen[1]-x,chosen[2]-y)
            const end=Math.hypot(x+d*Math.sin(yaw)-chosen[1],y-d*Math.cos(yaw)-chosen[2])
            for(let m=0;m<=(direct?Math.max(5,d-.5):5);m+=.0625)
                if(baku3D.blocked(x+m*Math.sin(yaw),y-m*Math.cos(yaw)))return {blocked:m,d}
            return {ok:walk&&!glError&&d<40&&(direct?end<.01:end>1),d}
        }""", direct)
        print(name, result)
        assert result.get('ok'), result
        assert ('bina daxilində' in p.inner_text('#cityMsg')) == (not direct)
        p.keyboard.press('m')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
