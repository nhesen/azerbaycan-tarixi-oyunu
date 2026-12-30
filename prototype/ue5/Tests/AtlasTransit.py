"""Use the real plan, transit points and keyboard. No network or UE package."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, has_touch=True, viewport={'width': 960, 'height': 660})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    assert p.evaluate('''()=>{
        const points=[...transit.keys()]
        return points.length===1347 && new Set(points.map(s=>s[3])).size===1347 &&
          !points.some(s=>s[3]===2556766917) && metroSigns.length===13
    }''')
    p.fill('#q', 'iceriseher dayanacaq')
    rows = p.locator('#spots .row')
    assert rows.count() == 2 and len(set(rows.all_text_contents())) == 2
    rows.first.focus()
    p.keyboard.press('Enter')
    assert p.evaluate('document.activeElement.getAttribute("aria-current")==="true"')
    assert p.evaluate('chosen.slice(1)') == [-963.75, 552.5, 4905789822]
    p.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    x,y = p.evaluate('visibleStops.find(([x,y,s])=>s[3]===11942263770).slice(0,2)')
    p.click('#measure')
    p.mouse.click(x,y)
    assert p.evaluate('measure.length===1&&chosen[3]===4905789822')
    p.click('#measure')
    p.mouse.click(x+7,y+8)
    assert p.evaluate('chosen.slice(1)') == [-985.75,486.75,11942263770]
    # At fractional zoom two visible stops can have overlapping touch targets.
    # Tap 16 CSS pixels from the second symbol and 23 from the first.
    p.evaluate('new Promise(done=>requestAnimationFrame(()=>done()))')
    p.evaluate('''()=>{
        visibleStops.splice(0,visibleStops.length,[550,330,sites[0]],[589,330,sites[1]])
    }''')
    p.mouse.click(573,330)
    assert p.evaluate('chosen[3]===11942263770')
    p.touchscreen.tap(573,330)
    assert p.evaluate('chosen===sites[1]')
    p.fill('#q', 'dayanacaq')
    assert rows.count() == 6
    p.click('#nextResults')
    assert rows.count() == 18 and p.evaluate("document.activeElement===$('spots').children[6]")
    p.fill('#q', 'sahil metro cixis')
    assert rows.count() == 1 and 'çıxışı' in rows.first.inner_text()
    rows.first.click()
    p.keyboard.press('5')
    p.keyboard.press('Enter')
    assert p.evaluate('chosen===sites[4] && document.activeElement===map')
    p.set_viewport_size({'width': 320, 'height': 480})
    p.fill('#q', 'İçərişəhər metro girişi')
    p.press('#q', 'Enter')
    assert p.evaluate('chosen.slice(1)') == [-930.75,453,5158426525]
    assert p.evaluate("""document.activeElement===$('fold')&&$('fold').getAttribute('aria-expanded')==='false'
        &&$('searchNote').textContent.includes('İçərişəhər')""")
    p.keyboard.press('Enter')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    p.keyboard.press('f')
    assert p.evaluate("""()=>{
        const {walk,focus:[x,y],glError}=baku3D.state()
        return walk&&!glError&&!baku3D.blocked(x,y)&&Math.hypot(x-chosen[1],y-chosen[2])<25
    }""")
    p.wait_for_selector('#targetPin')
    assert p.inner_text('#targetPin') == 'M'
    assert '5,6 m · irəlidə' in p.inner_text('#bearing')
    assert p.evaluate("""()=>{
        const {focus:[x,y],yaw}=baku3D.state(),dx=chosen[1]-x,dy=chosen[2]-y
        const marker=$('targetPin').getBoundingClientRect()
        for(let m=0;m<=5;m+=.125)
            if(baku3D.blocked(x+m*Math.sin(yaw),y-m*Math.cos(yaw)))return false
        return (dx*Math.sin(yaw)-dy*Math.cos(yaw))/Math.hypot(dx,dy)>.9999 &&
          Math.abs(marker.x+marker.width/2-innerWidth/2)<1 &&
          marker.top>$('viewBar').getBoundingClientRect().bottom
    }""")
    p.set_viewport_size({'width': 960, 'height': 660})
    p.mouse.move(180,300)
    p.mouse.down()
    p.mouse.move(704,300)
    p.mouse.up()
    p.wait_for_selector('#targetPin',state='hidden')
    assert 'arxada' in p.inner_text('#bearing')
    p.keyboard.press('f')
    assert p.is_hidden('#bearing')
    p.keyboard.press('f')
    p.wait_for_selector('#bearing')
    assert 'arxada' in p.inner_text('#bearing')
    p.keyboard.press('1')
    assert p.is_hidden('#bearing') and p.is_hidden('#targetPin')
    p.keyboard.press('m')
    p.fill('#q', 'iceriseher dayanacaq')
    p.press('#q', 'Enter')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    p.keyboard.press('f')
    p.wait_for_selector('#targetPin.bus')
    assert p.inner_text('#targetPin') == 'A' and '3,0 m · irəlidə' in p.inner_text('#bearing')
    print('1347 surface points, stop selection, ruler, metro entrance and walk OK')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
