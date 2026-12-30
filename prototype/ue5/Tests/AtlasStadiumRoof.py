"""Compare the actual Atlas stadium mesh to Baku Drive 6a50df41,
buildings/olympic-stadium/shape.py (metres above the pitch datum).
"""
import os
from AtlasBrowser import URL, sync_playwright

# (height, radius) at the membrane limits, roof ribs and inside edge.
RINGS = [(13.95, 145.47), (51.5, 150.6), (51.75, 143.4),
         (60.2, 102.6), (60.4, 98.5)]

PROFILE = """rings=>{
    const sections = rings.map(()=>new Set())
    const errors = rings.map(()=>0)
    let peak = -Infinity
    bakuLandmarks((a,b,c)=>{
        for(const [x,y,z] of [a,b,c]){
            peak=Math.max(peak,z)
            const u=x-6542.34, v=y+6660.5
            rings.forEach(([h,r],i)=>{
                if(Math.abs(h-z)>1e-6)return
                sections[i].add(Math.atan2(v,u).toFixed(7))
                errors[i]=Math.max(errors[i],Math.abs(Math.hypot(u,v)-r))
            })
        }
    },i=>i===2)
    return {peak, counts:sections.map(s=>s.size), errors}
}"""


def run(browser):
    page = browser.new_page(offline=True)
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    profile = page.evaluate(PROFILE, RINGS)
    page.close()
    print(profile)
    assert abs(profile['peak'] - 60.4) < 1e-6, profile
    for section, count, error in zip(RINGS, profile['counts'], profile['errors']):
        assert count >= 64 and error < 1e-6, (section, count, error)


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            run(browser)
        finally:
            browser.close()
