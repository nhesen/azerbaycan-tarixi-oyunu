"""Check the 64 chords and the 16 street-facing gates on the real Atlas mesh."""
import os
from AtlasBrowser import URL, sync_playwright

PROBE = """()=>{
 const {cos,sin,PI,abs}=Math
 const normals=Array.from({length:64},(_,i)=>{
   const a=-.279+(i+.5)*PI/32
   return [cos(a),sin(a)]
 })
 const spans=new Map()
 let lip=Infinity,canopy=-Infinity
 let inset=0,overlap=0,bands=0,ceilings=0
 bakuLandmarks((a,b,c,m)=>{
   if(a[0]<6000)return
   if(m===0x354954 && [a,b,c].every(p=>p[2]===4.08))ceilings++
   const v=[a,b,c]
   if(m===0xffc65c || m===0x354954){
     for(const [x,y] of v){
       const radius=Math.max(...normals.map(([u,w])=>(x-6542.34)*u+(y+6660.5)*w))
       if(m===0xffc65c)lip=Math.min(lip,radius)
       else canopy=Math.max(canopy,radius)
     }
   }
   if(![0x274553,0x415d6a,0x698b98,0x597987,0xeac178].includes(m))return
   const x=(a[0]+b[0]+c[0])/3-6542.34,y=(a[1]+b[1]+c[1])/3+6660.5
   const dot=normals.map(([u,w])=>x*u+y*w)
   const i=dot.indexOf(Math.max(...dot)),[u,w]=normals[i]
   if(v.some(([X,Y])=>abs((X-6542.34)*u+(Y+6660.5)*w-141*cos(PI/64)-.045)>1e-6))inset++
   const bay=i*8+4+Math.floor((y*u-x*w)/1.6)
   const bottom=Math.min(...v.map(p=>p[2])),top=Math.max(...v.map(p=>p[2]))
   if(!spans.has(bay))spans.set(bay,[])
   spans.get(bay).push([bottom,top])
   if(m===0xeac178)bands++
 },i=>i===2)
 for(const parts of spans.values()){
   for(const [lo,hi] of parts)if(lo<1.37&&hi>1.22&&(lo!==1.22||hi!==1.37)
     &&parts.some(([a,b])=>a===1.22&&b===1.37))overlap++
 }
 return {joint:Math.round((lip-canopy)*1000),bays:spans.size,inset,overlap,bands,ceilings}
}"""


def run(browser):
    p = browser.new_page(offline=True, viewport={'width': 960, 'height': 620})
    p.goto(URL)
    p.wait_for_selector('#load', state='detached')
    mesh = p.evaluate(PROBE)
    print(mesh)
    assert mesh == dict(joint=0, bays=512, inset=0, overlap=0, bands=256, ceilings=32)
    p.keyboard.press('5')
    p.click('#show3d')
    p.wait_for_selector('#city3d[data-ready=yes]')
    glass = p.evaluate("""()=>{
        const gl=$('cityView').getContext('webgl2')
        const data=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4)
        gl.getBufferSubData(gl.ARRAY_BUFFER,0,data)
        const corners=[0,0,0,0]
        for(let j=6;j<data.length;j+=7)if(Math.abs(data[j]-2.85)<.001){
          const u=data[j-2],v=data[j-1]
          if(![0,1].includes(u)||![0,1].includes(v))throw Error('Invalid glass UV')
          corners[u+2*v]++
        }
        return corners
    }""")
    panes = 64*8*2 + 16*8
    assert glass == [2*panes, panes, panes, 2*panes], glass
    assert not p.evaluate('baku3D.state().glError')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            run(browser)
        finally:
            browser.close()
