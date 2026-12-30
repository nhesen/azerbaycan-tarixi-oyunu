"""Terrain cache footprint and height stability on deliberately colliding nodes."""
import os
from AtlasBrowser import URL, sync_playwright


def run(browser):
    p = browser.new_page(offline=True, viewport={'width':840,'height':580})
    p.add_init_script("""{
      window.terrainArrays=[]
      for(const name of ['Float32Array','Uint32Array']){
        window[name]=new Proxy(window[name],{construct(type,args){
          const array=new type(...args)
          if(typeof args[0]==='number' && [65536,2100*1320].includes(args[0]))
            terrainArrays.push(array.byteLength)
          return array
        }})
      }
    }""")
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    samples = p.evaluate('''()=>{
      const pts=[[1061,1333],[-448,428],[-949,634],[6540,-6666],[16915,-9461],
                 [-7199,-11699],[19799,4999]]
      for(let j=-30;j<=30;j++)
        pts.push([1234.25+15*j,-5367.75+15*j])
      return pts.map(([x,y])=>{
        const cold=baku3D.land(x,y),warm=baku3D.land(x,y)
        baku3D.land(x+(x>0?-3840:3840),y)
        baku3D.land(x,y+(y>0?-3840:3840))
        return [cold,warm,baku3D.land(x,y)]
      })
    }''')
    # Reading the same wrong node twice also gives zero drift in an unkeyed cache.
    sea, hill, again = p.evaluate('''[1061,-2779,1061].map(x=>baku3D.land(x,1333))''')
    assert sea == again == -29 and abs(hill-120.936269) < .0001
    sizes = p.evaluate('terrainArrays')
    delta = max(max(row)-min(row) for row in samples)
    print('Cache allocations:', sizes, 'max height drift:',delta)
    assert delta == 0 and sum(sizes) == 524288
    assert len({row[0] for row in samples}) > 20
    assert not p.evaluate('baku3D.state().glError')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
