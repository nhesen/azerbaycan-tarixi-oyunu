"""Offline Fountains Square regression. Run like City3D.py, optionally with --shot PATH."""
import argparse
from math import dist
import os
from playwright.sync_api import Error, sync_playwright
from AtlasBrowser import FILES, URL

# Independent OSM way bounds in QBM metres (quarter-metre precision).
BOUNDS = {
    25452496: (-515.25, -93.75, -504.5, -83.25),
    176301122: (-435.5, -77.25, -428.75, -70.75),
    176301129: (-485, -115.5, -479.75, -110),
    273101278: (-421.75, -151.75, -410.25, -140.25),
    1503981675: (-434.75, -159, -429.75, -154.25),
    1503981676: (-420.75, -163.75, -414.5, -157.5),
    1503988891: (-483.25, -134.25, -425, -76.5),
}

# Sample actual GPU input. A flat ground alone must not pass with missing water,
# a slanted mesh, jets on the wrong site, or an uncovered basin.
MESH = """boxes=>{
 const gl=$('cityView').getContext('webgl2'), pg=gl.getParameter(gl.CURRENT_PROGRAM)
 const [ox,oy]=gl.getUniform(pg,gl.getUniformLocation(pg,'originXY'))
 const stats=boxes.map(()=>({lo:Infinity,hi:-Infinity,top:-Infinity,water:0,jets:0}))
 // A packed colour occupies one word. Query the active layout so old
 // nine-float offsets cannot silently sample coordinates as materials.
 const stride=gl.getVertexAttrib(2,gl.VERTEX_ATTRIB_ARRAY_STRIDE)/4
 const tag=gl.getVertexAttribOffset(2,gl.VERTEX_ATTRIB_ARRAY_POINTER)/4+2
 if(stride!==7||tag!==6)throw Error('Unexpected atlas vertex layout')
 let palace=0
 const block=new Float32Array(stride*8192),size=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4
 for(let i=0;i<size;i+=block.length){
   const n=Math.min(size-i,block.length)
   gl.getBufferSubData(gl.ARRAY_BUFFER,i*4,block,0,n)
   for(let j=0;j<n;j+=stride){
     const kind=block[j+tag]
     if(kind<5)continue
     const x=block[j]+ox,y=block[j+1]+oy,z=block[j+2]
     // The same city tile contains the octagonal palace courtyard pool.
     if(kind===5&&Math.hypot(x+785,y-415.28)<1.92){palace++;continue}
     const s=stats[boxes.findIndex(([a,b,c,d])=>a<x&&x<c&&b<y&&y<d)]
     if(!s)throw Error('Water outside mapped basins')
     if(kind===5){
       s.water++;s.lo=Math.min(s.lo,z);s.hi=Math.max(s.hi,z)
     }else if(kind===6){s.jets++;s.top=Math.max(s.top,z)}
   }
 }
 if(palace!==24)throw Error('Unexpected courtyard pool mesh')
 return stats
}"""


def run(browser, shot):
    p = browser.new_page(offline=True, viewport={'width': 1440, 'height': 900},
                         service_workers='block', reduced_motion='reduce')
    issues = []
    p.on('pageerror', lambda err: issues.append(str(err)))
    p.on('request', lambda req: issues.append(req.url) if req.url not in FILES else None)
    p.add_init_script("""window.draws=0
        const draw=WebGL2RenderingContext.prototype.drawArrays
        WebGL2RenderingContext.prototype.drawArrays=function(...a){
          draws++;return draw.apply(this,a)
        }""")
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    p.keyboard.press('3')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    bounds = list(BOUNDS.values())
    slopes = p.evaluate("""boxes=>boxes.map(([a,b,c,d])=>{
      const f=shapes.find(q=>!q.t&&a===q.a&&b===q.b&&c===q.c&&d===q.d)
      const heights=[]
      for(let j=0;j<f.p.length;j+=2)heights.push(baku3D.land(f.p[j],f.p[j+1]))
      return Math.max(...heights)-Math.min(...heights)
    })""", bounds)
    assert max(slopes) < .01, slopes
    for way, row in zip(BOUNDS, p.evaluate(MESH, bounds)):
        assert row['water'] >= 6 and row['jets'] > 0, (way, row)
        assert row['hi']-row['lo'] < .01 and row['top'] > row['hi']+.9, (way, row)
    try:
        p.evaluate(MESH, bounds[1:])
    except Error as error:
        assert 'Water outside mapped basins' in str(error), error
    else:
        raise AssertionError('Missing western basin was accepted')
    assert p.evaluate("""baku3D.blocked(-515.45,-87.75) &&
        !baku3D.blocked(-515.9,-87.75) && baku3D.blocked(-444.5,-92.75) &&
        !baku3D.blocked(-462,-118)""")
    p.keyboard.press('f')
    p.wait_for_function('baku3D.state().walk && baku3D.state().position[0]===baku3D.state().focus[0]')
    start = p.evaluate('baku3D.state().focus')
    draws = p.evaluate('draws')
    p.wait_for_timeout(300)
    assert p.evaluate('draws') == draws, 'Motion continued despite reduced motion'
    p.emulate_media(reduced_motion='no-preference')
    p.wait_for_function('n=>draws>=n+6', arg=draws)
    if shot:
        p.screenshot(path=shot, quality=95)
    p.set_viewport_size({'width': 560, 'height': 360})
    p.keyboard.down('Shift')
    p.keyboard.down('w')
    try:
        p.wait_for_function("""()=>{const [x,y]=baku3D.state().focus
          return Math.hypot(x+509.875,y+88.5)<5.9}""")
        p.wait_for_function('n=>draws>=n+12', arg=p.evaluate('draws'))
    finally:
        p.keyboard.up('w')
        p.keyboard.up('Shift')
    end = p.evaluate('baku3D.state().focus')
    assert dist(start, end) > 4.5 and 5.2 < dist(end, (-509.875, -88.5)) < 5.9, end
    assert p.evaluate('!baku3D.blocked(...baku3D.state().focus)&&!baku3D.state().glError')
    p.keyboard.press('m')
    p.wait_for_function('!baku3D.state().on && !baku3D.state().triangles')
    draws = p.evaluate('draws')
    p.wait_for_timeout(350)
    assert p.evaluate('draws') == draws and not issues, issues
    print(f'7 level water meshes with jets. {dist(start,end):.2f} m to rim. Motion and release OK.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shot')
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
            '--disable-gpu-watchdog'])
        try:
            run(browser, parser.parse_args().shot)
        finally:
            browser.close()
