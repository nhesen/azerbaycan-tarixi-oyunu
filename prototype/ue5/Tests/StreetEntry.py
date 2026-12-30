"""Check named streets, former dead ends and an oblique footpath in WebGL."""
import argparse
from math import dist
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from AtlasBrowser import URL

CASES = ('4-cü Kiçik Qala döngəsi', 'Rəsulzadə küç.', r'döngə 9 \ Xutor')
SCAN = """()=>{
  const saved=chosen, errors=[]
  try {
    for (const st of streets) {
      chosen=st
      const [name,x,y]=st,pos=baku3D.street(x,y)
      if(!pos||Math.hypot(pos[0]-x,pos[1]-y)>12){errors.push([name,'entry']);continue}
      const [u,v,,a]=pos
      for(let i=0;i<=40;i++){
        if(baku3D.blocked(u+Math.sin(a)*i/8,v-Math.cos(a)*i/8)){
          errors.push([name,'blocked',i/8]);break
        }
      }
    }
  } finally {chosen=saved}
  return [streets.length, errors]
}"""


FIRST_STEP = """async ()=>{
    // Finish the transition to foot mode, then drive one frame at the
    // 75 ms cap. Real frame times can hide this particular corner.
    await new Promise(resolve=>requestAnimationFrame(resolve))
    const cv=$('cityView'), start=baku3D.state()
    const emit=(type,code)=>cv.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
    const next=window.requestAnimationFrame
    let move
    try {
        window.requestAnimationFrame=fn=>{move=fn;return 1}
        emit('keydown','ShiftLeft')
        emit('keydown','KeyW')
        window.requestAnimationFrame=next
        move(performance.now()+100)
    } finally {
        window.requestAnimationFrame=next
        emit('keyup','KeyW')
        emit('keyup','ShiftLeft')
    }
    const end=baku3D.state()
    const expected=[start.focus[0]+Math.sin(start.yaw)*.375,start.focus[1]-Math.cos(start.yaw)*.375]
    return {start:start.focus,end:end.focus,expected,free:!baku3D.blocked(...expected),
            walking:end.walk,error:end.glError}
}"""


def run(browser, shots):
    p = browser.new_page(offline=True, viewport={'width': 960, 'height': 600})
    p.set_default_timeout(45000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    count, bad = p.evaluate(SCAN)
    assert count >= 1315 and not bad, (count, bad[:6])
    print(count, 'named entries on the base map, no generated trees', flush=True)
    if shots:
        shots.mkdir(exist_ok=True)
    for i, name in enumerate(CASES):
        p.fill('#q', name)
        p.press('#q', 'Enter')
        assert p.evaluate('chosen[0]') == name
        p.click('#show3d')
        p.wait_for_selector('#city3d[data-ready="yes"]')
        p.keyboard.press('f')
        p.wait_for_function('baku3D.state().walk')
        start = p.evaluate('baku3D.state()')
        assert p.evaluate('''()=>{const {focus:[x,y],yaw}=baku3D.state()
            for(let i=0;i<=40;i++)
                if(baku3D.blocked(x+Math.sin(yaw)*i/8,y-Math.cos(yaw)*i/8))return false
            return true}'''), name
        if shots:
            p.screenshot(path=str(shots / f'entry-{i}.jpg'), quality=91)
        p.keyboard.down('Shift')
        p.keyboard.down('w')
        try:
            p.wait_for_function('''a=>{const [x,y]=baku3D.state().focus
                return Math.hypot(x-a[0],y-a[1])>=4.55}''', arg=start['focus'])
        finally:
            p.keyboard.up('w')
            p.keyboard.up('Shift')
        end = p.evaluate('baku3D.state()')
        assert not p.evaluate('a=>baku3D.blocked(...a)', end['focus'])
        assert not end['glError']
        print(name, round(dist(start['focus'],end['focus']),2), 'm', flush=True)
        p.keyboard.press('m')
        p.wait_for_selector('#city3d', state='hidden')
    # The mapped stop faces a diagonal road next to a building. An X-only
    # intermediate point hits the facade despite a clear straight approach.
    p.evaluate('select([...transit.keys()].find(q=>q[3]===14208914109))')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready="yes"]')
    p.keyboard.press('f')
    p.wait_for_function('baku3D.state().walk')
    step = p.evaluate(FIRST_STEP)
    assert step['walking'] and not step['error'] and step['free'], step
    assert dist(step['start'], [8636.9684, -409.4089]) < .01, step
    assert dist(step['end'], step['expected']) < .001, step
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with sync_playwright() as app:
        b = app.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'), args=[
            '--disable-gpu-watchdog', '--enable-unsafe-swiftshader', '--use-gl=angle',
            '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        try:
            run(b, args.shots)
        finally:
            b.close()
