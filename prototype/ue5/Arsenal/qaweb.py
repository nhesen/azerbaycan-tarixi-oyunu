"""Verify the offline viewer from disk, with no network or Unreal Engine."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

source = Path(sys.argv[1] if len(sys.argv)>1 else 'Qala_AKM_RPK_v6.html').resolve()
out = source.parent
browser = os.environ.get('CHROMIUM', '/tmp/chromium')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=browser if Path(browser).is_file() else None,
        headless=True, args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader',
            '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
    p = b.new_page(viewport={'width':1280,'height':800},offline=True)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)) or print(str(err)[:400],flush=True))
    p.on('console',lambda msg:print(msg.text[:350],flush=True) if msg.type=='error' else None)
    p.set_default_timeout(240000)
    p.goto(source.as_uri(),wait_until='domcontentloaded')
    run = p.evaluate
    def ready():
        p.wait_for_function('window.loadedMaps>0 && worldReady && $("waiting").hidden')
        assert run('rows.length===2 && !!model && renderer.info.render.triangles>0 && !renderer.getContext().getError()')
        print('PASS loaded',run('[rows[cur].name,rows[cur].sha256,window.loadedMaps,renderer.info.render.triangles]'),flush=True)
    def snapshot(name):
        assert run('document.body.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight+1')
        p.screenshot(path=str(out/(name+'.jpg')),quality=92)
    ready()
    assert run("take==='grip' && Math.abs(duration()-3.2)<.001")
    snapshot('desktop')
    p.keyboard.press('i')
    assert run("take==='grip' && active")
    run('halt();phase=61/30;cue()')
    snapshot('right')
    p.set_viewport_size({'width':390,'height':740})
    p.wait_for_timeout(500)
    snapshot('mobile')
    p.keyboard.press('v')
    assert run('mode===1')
    p.keyboard.press('r')
    assert run("take==='Reload' && active && !fx.muted")
    run('halt();phase=1.09;cue()')
    p.locator('#light').select_option('cool')
    p.locator('#mute').click()
    p.locator('#rate').select_option('.5')
    assert run('fx.muted && speed===.5 && keyLight.color.getHex()===0xb7d9ff')
    p.locator('#solo').click()
    assert run("mode===2 && model.swivel.children.filter(q=>q.name==='Gloves'&&q.visible).length===0")
    p.keyboard.press('n')
    ready()
    assert run('cur===1 && mode===2 && fx.muted && phase===0')
    p.locator('#light').select_option('warm')
    p.set_viewport_size({'width':1040,'height':680})
    p.wait_for_timeout(400)
    snapshot('solo')
    p.locator('#plus').click()
    assert run('zoom>1')
    p.mouse.move(475,315)
    p.mouse.down()
    p.mouse.move(516,325)
    p.mouse.up()
    assert run('Math.abs(yaw)>.1')
    p.keyboard.press('Escape')
    assert run('zoom===1 && yaw===0')
    p.keyboard.press('v')
    p.set_viewport_size({'width':460,'height':740})
    for name in ('idle','walk','run','switch','grip','Reload'):
        p.keyboard.press('p')
        run("halt();clockbar.value=duration()*.66;clockbar.dispatchEvent(new Event('input'))")
        assert run('take')==name and run('!active && Math.abs(phase/duration()-.66)<.01 && !renderer.getContext().getError()')
        print('PASS',name,run('[phase,duration()]'),flush=True)
    assert not errors, errors
    print('PASS offline AKM and RPK, mobile, desktop, solo, controls, six clips, R V N P I.',flush=True)
    b.close()
