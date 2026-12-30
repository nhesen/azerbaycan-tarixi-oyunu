"""Walls must reach terrain dips and roofs must clear peaks between vertices."""
import os
from AtlasBrowser import URL, sync_playwright

PROBE = """()=>{
    const gl=$('cityView').getContext('webgl2')
    const a=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4)
    gl.getBufferSubData(gl.ARRAY_BUFFER,0,a)
    const [x,y]=baku3D.state().focus, z=baku3D.land(x,y)
    const ends=[[1380.75,-6890.25],[1386.5,-6655.5]]
    const base=[Infinity,Infinity]
    let walls=0, doors=false
    for(let i=0;i<a.length;i+=21){
        if(a[i+6]===0)continue
        const ids=[i,i+7,i+14].map(j=>ends.findIndex(([u,v])=>
            Math.hypot(x+a[j]-u,y+a[j+1]-v)<.001))
        if(ids.includes(-1)||!ids.includes(0)||!ids.includes(1))continue
        walls++
        if(a[i+6]<1.125)doors=true
        ids.forEach((id,k)=>base[id]=Math.min(base[id],z+a[i+k*7+2]))
    }
    return {walls,doors,base,ground:baku3D.land(1383.833,-6764.384),error:gl.getError()}
}"""


ROOF_PROBE = """ends=>{
    const gl=$('cityView').getContext('webgl2')
    const a=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4)
    gl.getBufferSubData(gl.ARRAY_BUFFER,0,a)
    const [x,y]=baku3D.state().focus
    // Adjacent buildings can share a corner. Select the complete roof edge.
    // With the camera centred on the peak, local z is the clearance.
    let roof=Infinity
    for(let i=0;i<a.length;i+=21){
        if(a[i+6]!==2)continue
        if(ends.every(([u,v])=>[i,i+7,i+14].some(j=>
            Math.hypot(x+a[j]-u,y+a[j+1]-v)<.001)))roof=Math.min(roof,a[i+2])
    }
    return {gap:Number.isFinite(roof)?roof:null,focus:[x,y],error:gl.getError()}
}"""


def run(browser):
    page = browser.new_page(offline=True, viewport={'width': 960, 'height': 600})
    page.goto(URL)
    page.wait_for_selector('#load', state='detached')
    page.evaluate('X=1370; Y=-6764.384')
    page.click('#show3d')
    page.wait_for_selector('#city3d[data-ready=yes]')
    mesh = page.evaluate(PROBE)
    print(mesh)
    assert mesh['walls'] >= 2 and not mesh['error'], mesh
    assert not mesh['doors'], mesh
    assert max(mesh['base']) <= mesh['ground'] + .001, mesh

    # A grid node inside a large building, then a wall/grid intersection.
    for peak, edge in [
        ([3315, -5640], [[3099.75, -5773.75], [3170.25, -5491.5]]),
        ([930, -356.94275], [[784.25, -293.25], [1034.25, -402.5]]),
    ]:
        page.keyboard.press('m')
        page.wait_for_selector('#city3d', state='hidden')
        page.evaluate('p=>{[X,Y]=p}', peak)
        page.click('#show3d')
        page.wait_for_selector('#city3d[data-ready=yes]')
        cap = page.evaluate(ROOF_PROBE, edge)
        assert not cap['error'] and cap['focus'] == peak, cap
        assert cap['gap'] is not None and abs(cap['gap'] - 1) < .001, cap
    page.close()


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
