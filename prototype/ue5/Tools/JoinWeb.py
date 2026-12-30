"""Join the existing single-file Godot 4.8 web export and the offline 3D atlas.

python -B Tools/JoinWeb.py Qala_Qapisi_3D_Web.html Baki_3D.html Qala_Baki_Web.html
Use only trusted local exports. No archive or external service is needed.
"""
import argparse
import base64
import binascii
import gzip
import io
from pathlib import Path
import zlib

STYLE = """
 #visit{position:fixed;top:14px;right:15px;padding:10px 14px;border-radius:7px;background:#f1ce91;color:#192e32;box-shadow:0 3px 14px #07141733}
 #info{bottom:auto;left:12px;right:auto;top:14px}
 #visit:hover{background:#ffdfab}
 #visit kbd{border:1px solid #70572b88;padding:2px 5px;border-radius:4px;margin-left:8px;font:600 11px system-ui}
 #map{background:#102628}
 #map header{height:44px;display:flex;align-items:center;gap:15px;padding:5px 12px}
 #map iframe{height:calc(100% - 44px)}
 #map #back{position:static;transform:none;padding:6px 12px;white-space:nowrap}
 #status{color:#efce98;font-size:12px}
 @media(max-width:700px){#info{top:20%;left:6px}#visit{top:6px;right:6px;font-size:12px;padding:7px 9px}}
 @media(max-height:400px){#visit{top:20%;right:6px}}
"""

MENU = """<button hidden id="visit" aria-keyshortcuts="U">Bakını 3D gəz<kbd>U</kbd></button>
 <div hidden id="map" role="dialog" aria-modal="true" aria-label="Bakı xəritəsi">
 <header><button id="back">Oyuna keç · F10 →</button><span role="status" id="status"></span></header></div>"""

BRIDGE = """
// Start only one renderer per document. Replace the local document on each
// transition so the atlas never shares a live scene with the WASM game.
const route=new URL(location.href).searchParams.get('qala')
const inGame=route==='oyun'
let leaving=false
function navigate(mode){
 if(leaving||location.protocol!=='file:')return
 const dest=new URL(location.href)
 dest.searchParams.set('qala',mode)
 leaving=true
 location.replace(dest.href)
}
window.qalaAtlas=(direct=false)=>{
 if(!inGame||document.body.dataset.mode!=='INTRO'||$('splash')||$('notice').open)return
 if(document.pointerLockElement)document.exitPointerLock()
 navigate(direct?'3d':'plan')
}
$('visit').onclick=()=>window.qalaAtlas(true)
$('info').onclick=()=>$('notice').showModal()
$('close').onclick=()=>$('notice').close()
$('notice').onclose=()=>$('canvas').focus()
window.addEventListener('keydown',e=>{
 if(!inGame||e.metaKey||e.ctrlKey||e.altKey)return
 if($('notice').open){e.stopImmediatePropagation();return}
 if(document.body.dataset.mode==='INTRO' && (e.code==='KeyU'||e.code==='KeyK')){
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat)window.qalaAtlas(e.code==='KeyU')
 }
},true)
async function showCity(){
 for(const id of ['index.wasm','index.pck','canvas','visit','info','splash'])$(id)?.remove()
 document.body.dataset.mode='CITY'
 $('map').hidden=false
 $('back').onclick=()=>{
   $('status').textContent='Oyun açılır…'
   navigate('oyun')
 }
 function shortcut(e){
   if(e.code!=='F10'||e.repeat||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return
   e.preventDefault();$('back').click()
 }
 window.addEventListener('keydown',shortcut,true)
 $('status').textContent='Bakı yüklənir…'
 const frame=document.createElement('iframe')
 frame.id='atlas';frame.title='Bakı xəritəsi'
 $('map').append(frame)
 try{
   const response=await content('city','text/html;charset=utf-8')
   const html=await response.text()
   frame.onload=()=>{
     const doc=frame.contentDocument
     if(!doc?.getElementById('show3d'))return
     frame.contentWindow.addEventListener('keydown',shortcut,true)
     const ready=()=>{
       if(doc.getElementById('load'))return
       observer.disconnect()
       $('status').textContent='Müasir Bakı'
       frame.contentWindow.focus()
       if(route!=='plan')doc.getElementById('show3d').click()
     }
     const observer=new MutationObserver(ready)
     observer.observe(doc.body,{childList:true})
     ready()
   }
   frame.srcdoc=html
 }catch(e){$('status').textContent='Xəritə açıla bilmədi.';console.error(e)}
}
if(location.protocol!=='file:'){
 fail('HTML faylını kompüterdə saxlayıb birbaşa aç.')
}else if(!inGame){
 showCity()
}else{
 $('city')?.remove()
"""

def replace(text, start, stop, new):
    if text.count(start)!=1 or text.count(stop)!=1 or text.index(stop)<text.index(start):
        raise ValueError('Expected a single original M2 menu block: '+start)
    return text[:text.index(start)]+new+text[text.index(stop):]


def game_blocks(raw):
    """Validate both original M2 archives before copying their encoded bytes."""
    signatures = {'index.pck': b'GDPC', 'index.wasm': b'\x00asm\x01\x00\x00\x00'}
    offsets = []
    for name in (*signatures, 'city'):
        marker = f'<script id="{name}" type="application/octet-stream">'.encode()
        if raw.count(marker) != 1:
            raise ValueError(f'Expected a single {name} block')
        start = raw.index(marker)
        offsets.append((start, start + len(marker)))
    if offsets != sorted(offsets):
        raise ValueError('Expected index.pck, index.wasm and city in M2 order')

    closing = b'</script>'
    for i, (name, signature) in enumerate(signatures.items()):
        start, stop = offsets[i][1], offsets[i + 1][0]
        end = raw.find(closing, start, stop)
        if end < 0 or raw[end + len(closing):stop].strip():
            raise ValueError(f'Malformed {name} block')
        try:
            archive = base64.b64decode(memoryview(raw)[start:end], validate=True)
            with gzip.GzipFile(fileobj=io.BytesIO(archive), mode='rb') as stream:
                if stream.read(len(signature)) != signature:
                    raise ValueError(f'Invalid {name} header')
                # Read through the gzip trailer to check the CRC and length.
                while stream.read(1024 * 1024):
                    pass
        except (binascii.Error, gzip.BadGzipFile, EOFError, zlib.error) as exc:
            raise ValueError(f'Corrupt {name} archive') from exc
    return offsets[0][0], offsets[-1][1]


def build(source, atlas, target):
    raw=source.read_bytes()
    city=atlas.read_bytes()
    if (b'<script src=' in city or b'const baku3D=' not in city
            or b'id="show3d"' not in city or b'id="cityView"' not in city):
        raise ValueError('Use a self-contained 3D atlas')
    start,end=game_blocks(raw)
    head=raw[:start].decode()
    head=replace(head,'<div hidden id="map">','<button id="info"',MENU+'\n ')
    head=head.replace('</style>',STYLE+'</style>',1)
    tail=raw[raw.index(b'</script>',end):].decode()
    tail=replace(tail,'window.qalaAtlas=async()=>','const config={',BRIDGE)
    tail=tail.replace("$('info').hidden=state","$('visit').hidden=$('info').hidden=state",1)
    if tail.count('new Engine(config).startGame(') != 1 or not tail.endswith('</script></body></html>'):
        raise ValueError('Unexpected engine startup block')
    tail=tail.removesuffix('</script></body></html>') + '\n}\n</script></body></html>'
    with target.open('xb') as out:
        out.write(head.encode())
        out.write(memoryview(raw)[start:end])
        out.write(base64.b64encode(gzip.compress(city,compresslevel=4,mtime=0)))
        out.write(tail.encode())
    print(target,target.stat().st_size,'bytes')


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    for name in ('source','atlas','target'):
        args.add_argument(name,type=Path)
    cfg=args.parse_args()
    build(cfg.source,cfg.atlas,cfg.target)
