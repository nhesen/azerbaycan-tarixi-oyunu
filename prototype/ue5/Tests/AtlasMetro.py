"""Baku Drive 6a50df41 mapdata/metro-signs.json 'to' offsets, east/north metres.
ODbL 1.0, © OpenStreetMap contributors and Baku Drive by orzazade.
"""
import os
from AtlasBrowser import URL, sync_playwright

POSTS = [
    (7708.9,5268.5), (8578.9,4497.2), (8515.6,4475.2), (9264.3,3150.4),
    (9487.3,1779.9), (9487,1599.8), (9422.2,416.4), (763.4,1088.3),
    (577,1059.9), (-3417.3,2381), (-3390.1,2108.1), (-3048.3,3818.3), (33.7,6215.7)
]


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 1280, 'height': 760})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.fill('#q', 'Neftçilər metro')
    rows = p.locator('#spots .row')
    assert rows.count() == 2, rows.all_text_contents()
    rows.first.click()
    p.evaluate('new Promise(r=>requestAnimationFrame(()=>r()))')
    assert p.evaluate('''posts=>metroSigns.length===posts.length&&posts.every(([x,n],i)=>{
      const [,a,b]=metroSigns[i],path=baku3D.street(a,b,[a,b,2.97])
      return x===a&&-n===b&&baku3D.blocked(a,b)&&!baku3D.blocked(a+.45,b)&&path&&Math.hypot(a-path[0],b-path[1])<25
    })''', POSTS)
    assert p.evaluate('''()=>chosen===metroSigns[1]&&metroSigns.slice(1,3).every(([,x,y])=>{
      const u=Math.round(ax+(x-X)*z),v=Math.round(ay+(y-Y)*z)
      const pixels=ctx.getImageData(u-10,v-10,20,20).data
      let red=0
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]>150&&pixels[i+1]<65&&pixels[i+2]<95)red++
      return red>60
    })''')
    p.fill('#q','20 yanvar metro')
    p.press('#q','Enter')
    assert p.evaluate('chosen===metroSigns[11]&&X===-3048.3&&Y===-3818.3')
    print('13 sign coordinates, nearby roads, both Neftçilər markers and search OK.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
