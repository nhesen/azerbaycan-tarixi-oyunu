"""Chromium offline regression checks for the 3D atlas. No UE or server required."""
from math import dist, isclose
import os
from playwright.sync_api import sync_playwright
from AtlasBrowser import URL, FILES

# Independent rounded coordinates from the city's five entry targets, in metres.
SITES = ((-447.67, 428.18), (-767.86, 424.73), (-494.81, -88.61),
         (-949.11, 633.94), (6540.47, -6665.73))


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 840, 'height': 570},
                         service_workers='block')
    issues = []
    p.on('pageerror', lambda error: issues.append(str(error)))
    p.on('request', lambda r: issues.append(r.url) if r.url not in FILES else None)
    p.on('crash', lambda _: issues.append('renderer crashed'))
    p.set_default_timeout(30000)
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')

    def settle():
        return p.evaluate('''new Promise(done=>requestAnimationFrame(()=>
              requestAnimationFrame(()=>done(baku3D.state()))))''')

    def start():
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready="yes"]')
        assert settle()['on']

    def frame(walk):
        s = settle()
        assert s['on'] and s['walk'] is walk and s['triangles'] > 40000, s
        assert s['glError'] == 0, s
        # A stale tile would draw the previous district under the new position.
        assert p.evaluate('''s=>{
            const gl=$('cityView').getContext('webgl2'),pg=gl.getParameter(gl.CURRENT_PROGRAM)
            const xy=gl.getUniform(pg,gl.getUniformLocation(pg,'streetCentre'))
            return xy.every((n,i)=>Math.abs(n-s.focus[i])<=64)
        }''', s)
        return s

    start()
    assert p.evaluate('bakuTrees.map(a=>a.length)') == [1945, 256]
    # Peninsula / lake mask, stadium stands, palace wall, tower and out-of-map.
    for point in [[1061, 1333], [6663, -6660], [-819, 443.4], [-448, 428], [22000, 0]]:
        assert p.evaluate('p=>baku3D.blocked(...p)', point), point
    assert p.evaluate('!baku3D.street(1061,1333)')
    sea = p.evaluate('''[[1061,1333],[105.25,242],[564.5,79.25],[1183.5,-291],
                        [-347,671.75]].map(p=>baku3D.land(...p))''')
    assert max(sea)-min(sea)<.01, sea
    assert p.evaluate('baku3D.blocked(NaN,0) && baku3D.blocked(0,Infinity)')
    heights = []
    for index, site in enumerate(SITES, 1):
        p.keyboard.press(str(index))
        a = frame(False)
        assert dist(a['focus'], site) < .01, a
        p.keyboard.press('f')
        w = frame(True)
        assert dist(w['focus'], site) < 400
        assert not p.evaluate('p=>baku3D.blocked(...p)', w['focus'])
        surface = p.evaluate('p=>baku3D.land(...p)', w['focus'])
        heights.append(surface)
        assert isclose(w['position'][2]-surface, 1.72, abs_tol=.001), w
        assert p.evaluate('''s=>Array.from({length:10},(_,i)=>(i+1)*.45).every(d=>
           !baku3D.blocked(s.focus[0]+Math.sin(s.yaw)*d,s.focus[1]-Math.cos(s.yaw)*d))''', w)
        if index == 1:
            p.keyboard.down('w')
            try:
                p.wait_for_function('x=>Math.abs(baku3D.state().focus[0]-x)>.025',
                                    arg=w['focus'][0])
            finally:
                p.keyboard.up('w')
            s = frame(True)
            assert not p.evaluate('p=>baku3D.blocked(...p)', s['focus'])
            assert dist(s['focus'], w['focus']) > .02
        before = frame(True) if index == 1 else w
        p.keyboard.press('f')
        frame(False)
        p.keyboard.press('f')
        after = frame(True)
        for key in ('focus', 'yaw', 'pitch'):
            assert before[key] == after[key], (index, key, before, after)
        if index == 1:
            p.keyboard.press('m')
            assert not settle()['on']
            start()
            restored = frame(True)
            for key in ('focus', 'yaw', 'pitch'):
                assert before[key] == restored[key], (key, before, restored)
        p.keyboard.press('f')
        frame(False)
    assert max(heights)-min(heights) > 10
    assert p.evaluate('''()=>{
        const gl=$('cityView').getContext('webgl2')
        const buffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
        const textures=[0,1,2].map(i=>{
            gl.activeTexture(gl.TEXTURE0+i)
            return gl.getParameter(gl.TEXTURE_BINDING_2D)
        })
        const program=gl.getParameter(gl.CURRENT_PROGRAM)
        window.released=()=>!gl.isBuffer(buffer)&&textures.every(t=>!gl.isTexture(t))&&!gl.isProgram(program)
        return gl.isBuffer(buffer)&&textures.every(t=>gl.isTexture(t))&&gl.isProgram(program)
    }''')
    p.keyboard.press('m')
    assert not settle()['on']
    assert p.evaluate('released() && !baku3D.state().triangles')
    assert p.evaluate('X===baku3D.state().focus[0] && Y===baku3D.state().focus[1]')
    p.keyboard.press('ArrowLeft')
    centre = p.evaluate('[X, Y]')
    start()
    assert frame(False)['focus'] == centre
    p.keyboard.press('m')
    assert not settle()['on']
    p.fill('#q', 'İstiqlaliyyət')
    p.press('#q', 'Enter')
    assert p.evaluate("byName(chosen[0]).includes('istiqlaliyyet')")
    start()
    p.click('#foot')
    w = frame(True)
    assert p.evaluate('''s=>{
        const [,x,y,a]=chosen,dx=s.focus[0]-x,dy=s.focus[1]-y
        return Math.abs(Math.hypot(dx,dy)-7)<.01 &&
          Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<.001 && Math.abs(Math.cos(s.yaw-a))<.001 &&
          Array.from({length:20},(_,i)=>.25*(i+1)).every(d=>
            !baku3D.blocked(s.focus[0]+Math.sin(s.yaw)*d,s.focus[1]-Math.cos(s.yaw)*d))
    }''', w), w
    p.evaluate('''()=>{
        window.loss=$('cityView').getContext('webgl2').getExtension('WEBGL_lose_context')
        loss.loseContext()
    }''')
    p.wait_for_function("$('city3d').dataset.ready==='lost'")
    assert p.is_disabled('#show3d') and p.is_hidden('#city3d')
    assert p.evaluate("!baku3D.state().triangles && !!$('viewError').textContent")
    p.evaluate("loss.restoreContext()")
    p.wait_for_function("!$('show3d').disabled")
    assert p.evaluate("!$('viewError').textContent")
    start()
    recovered = frame(True)
    for key in ('focus', 'yaw', 'pitch', 'triangles'):
        assert recovered[key] == w[key], (key, w, recovered)
    p.keyboard.press('f')
    frame(False)
    p.keyboard.press('Escape')
    assert not settle()['on']
    assert not issues, issues
    p.close()
    # Machines without WebGL retain access to the 2D map.
    q = browser.new_page(offline=True)
    q.add_init_script("""const previous=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(format,...args){
          return format==='webgl2'?null:previous.call(this,format,...args)
        }""")
    q.goto(URL)
    q.wait_for_selector('#load', state='detached')
    q.click('#show3d')
    q.wait_for_selector('#viewError:not(:empty)')
    assert q.is_hidden('#city3d') and q.is_enabled('#show3d')
    q.click('#spots .row:nth-child(2)')
    assert q.evaluate('chosen===sites[1]')
    q.close()
    print('Offline WebGL2 OK. 5 aerial and 5 walk views, ground, collisions, '
          'movement, İstiqlaliyyət, map return and WebGL fallback.')


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--disable-gpu-watchdog', '--enable-unsafe-swiftshader', '--use-gl=angle',
                  '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        try:
            run(browser)
        finally:
            browser.close()
