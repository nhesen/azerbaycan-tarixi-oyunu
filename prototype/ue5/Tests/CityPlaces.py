"""Cross-check geometry against external location references, independently of sites[].

Run like City3D.py. These public points identify places, not surveyed building
corners or measured street widths. The city database retains its ODbL attribution.
"""
import os
from playwright.sync_api import sync_playwright
from AtlasBrowser import URL

# latitude, longitude. Links and scope in Tests/OXU.md.
POINTS = [
    (40.3661, 49.8372), (40.366149, 49.833443), (40.37083, 49.83694),
    (40.364085, 49.831641), (40.42998, 49.91953), (40.3682, 49.8323),
    (40.367, 49.833),
]

CHECK = """refs=>{
  const vertices=[]
  bakuLandmarks((a,b,c)=>vertices.push(a,b,c))
  return refs.map(([lat,lon],i)=>{
    const x=(lon-49.8425)*84931.2522986807,y=(40.37-lat)*111041.75618990547
    let vertex=Infinity,roof=0,basins=0,houses=0,road=Infinity
    for(const [u,v,z] of vertices){
      const d=Math.hypot(x-u,y-v)
      vertex=Math.min(d,vertex)
      if(d<20)roof=Math.max(roof,z)
    }
    for(const {p,t,a,b,c,d} of shapes){
      if(x<a-100||x>c+100||y<b-100||y>d+100)continue
      if(t===0&&a>=-590&&c<=-373&&b>=-196&&d<=-10)basins++
      if(t>=8&&Math.hypot(x-(a+c)/2,y-(b+d)/2)<70)houses++
      if(t===7)for(let j=2;j<p.length;j+=2){
        const m=p[j-2],n=p[j-1],u=p[j]-m,v=p[j+1]-n
        const k=Math.max(0,Math.min(1,((x-m)*u+(y-n)*v)/(u*u+v*v||1)))
        road=Math.min(road,Math.hypot(m+k*u-x,n+k*v-y))
      }
    }
    // Distinct tests for architecture, the public square, road, and old-city blocks.
    switch(i){
      case 0:return vertex<10&&Math.abs(roof-28)<.01
      case 1:return vertex<10&&roof>10
      case 2:return basins===7
      case 3:return vertex<10&&roof>20
      case 4:return vertex<10&&roof<2
      case 5:return road<6
      case 6:return houses>=20
    }
  })
}"""


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            page = browser.new_page(offline=True, service_workers='block')
            page.goto(URL)
            page.wait_for_selector('#load', state='detached')
            matched = page.evaluate(CHECK, POINTS)
            assert all(matched), matched
            # A north/south reflection must not produce the same result.
            mirrored = page.evaluate(CHECK, [(80.74 - lat, lon) for lat, lon in POINTS])
            assert not any(mirrored), mirrored
            print('7 location checks passed. All 7 reflected positions rejected.')
        finally:
            browser.close()
