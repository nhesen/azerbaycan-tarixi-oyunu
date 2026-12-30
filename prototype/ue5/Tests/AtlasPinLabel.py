"""A selected stop name must not disappear behind the plan controls."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 320, 'height': 480})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.evaluate("""()=>{
        window.labels=[]
        const drawText=ctx.fillText.bind(ctx)
        ctx.fillText=(name,x,y,...args)=>{
            if(ctx.fillStyle==='#ffffff' && ctx.textAlign==='center'){
                const width=ctx.measureText(name).width
                labels.push([name,x-width/2,x+width/2,y])
            }
            drawText(name,x,y,...args)
        }
    }""")
    for query in ('neriman nerimanov metro girisi 3', '195 sayli usaq bagcasi dayanacaq'):
        p.click('#fold')
        p.fill('#q', query)
        p.evaluate('labels.length=0')
        p.press('#q','Enter')
        p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        lines, target, edge = p.evaluate("[labels,chosen[0],$('tools').getBoundingClientRect().left]")
        matches = [line for line in lines if line[0] in target]
        assert matches and all(0 <= left < right < edge for _,left,right,_ in matches), matches
        assert target in ' '.join(line[0] for line in matches), matches
    print('Selected metro and long bus labels fit beside the toolbar on 320 px screens.')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
