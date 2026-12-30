"""Join the existing single-file Godot 4.8 web export and the offline 3D atlas.

python -B Tools/JoinWeb.py Qala_Qapisi_3D_Web.html Baki_3D.html Qala_Baki_Web.html
The current joined HTML can also be used as input to refresh only its Atlas.
Use only trusted local exports. No archive or external service is needed.
"""
import argparse
import base64
import binascii
import gzip
import io
import json
import re
import struct
import hashlib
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
 <header><button id="back">Oyun menyusu · F10 →</button><span role="status" id="status"></span></header></div>"""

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
 if(!inGame)return
 if($('notice').open){e.stopImmediatePropagation();return}
 if(document.body.dataset.mode==='INTRO' && (e.code==='KeyU'||e.code==='KeyK')){
    e.stopImmediatePropagation()
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
    e.preventDefault()
    if(!e.repeat)window.qalaAtlas(e.code==='KeyU')
 }
},true)
async function showCity(){
 for(const id of ['index.wasm','index.pck','canvas','visit','info','splash'])$(id)?.remove()
 document.body.dataset.mode='CITY'
 $('map').hidden=false
 $('back').onclick=()=>{
   if(leaving)return
   $('status').textContent='Menyu açılır…'
   // Drop the 3D buffers before starting Godot, including when F10 came
   // from inside the atlas. A plan or a still-loading frame can just close.
   frame.contentDocument?.querySelector('#city3d[data-ready="yes"] #leave3d')?.click()
   frame.remove()
   navigate('oyun')
 }
 function shortcut(e){
   if(e.code!=='F10'||e.isComposing||e.repeat||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return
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
     // The game header removes 44 px of usable height. In the embedded
     // walk view keep the stick and action buttons on opposite sides.
     const layout=doc.createElement('style')
     layout.media='(any-pointer:coarse) and (max-height:380px)'
     layout.textContent=`
       #city3d[data-mode=walk] #viewBar{top:6px;gap:3px;padding:4px}
       #city3d[data-mode=walk] #site3d{gap:4px}
       #city3d[data-mode=walk] #stick{left:12px;bottom:26px}
       #city3d[data-mode=walk] #controls{left:auto;right:10px;bottom:24px;gap:2px;padding:4px;max-width:calc(100% - 126px)}
       #city3d[data-mode=walk] #cityHint{display:none}
       #city3d[data-mode=walk] #cityMsg{bottom:132px}
       @media(max-height:340px){
         #city3d[data-mode=walk]:has(#cityMsg:not(:empty)) #viewBar{top:2px;padding:2px}
         #city3d[data-mode=walk]:has(#cityMsg:not(:empty)) #district{font-size:14px;line-height:1.05}
         #city3d[data-mode=walk] #cityMsg:not(:empty){left:10px;right:10px;bottom:127px;font-size:12px;line-height:14px;padding:2px 4px}
       }
       @media(max-width:389px){#city3d[data-mode=walk] #controls{flex-direction:column;align-items:stretch}}
     `
     doc.head.append(layout)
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


def export_sizes(raw):
    # Scope the lookup to the export config. Engine glue also mentions fileSizes.
    marker = b'const config={'
    if raw.count(marker) != 1:
        raise ValueError('Missing or duplicate Godot config')
    config = raw[raw.rindex(marker):].split(b'</script>',1)[0]
    fields = re.findall(rb'\bfileSizes\s*:\s*(\{[^{}]*\})', config)
    if len(fields) != 1:
        raise ValueError('Expected a single Godot fileSizes object')
    pairs = json.loads(fields[0], object_pairs_hook=list)
    sizes = dict(pairs)
    if (len(pairs) != 2 or set(sizes) != {'index.pck', 'index.wasm'} or
            any(type(n) is not int or n <= 0 for n in sizes.values())):
        raise ValueError('Invalid Godot fileSizes')
    return sizes


def check_pack(data):
    # The unencrypted Godot 4.8 export stores a directory after the file data.
    if len(data) < 104:
        raise ValueError('Short index.pck header')
    signature, version, major, minor, _, flags, base, directory = struct.unpack_from('<4s5IQQ',data)
    if ((signature, version, major, minor, flags) != (b'GDPC',4,4,8,2)
            or not 104 <= base <= directory <= len(data)-4):
        raise ValueError('Invalid index.pck directory')
    count, = struct.unpack_from('<I', data, directory)
    cursor = directory + 4
    view = memoryview(data)
    if not count:
        raise ValueError('Empty index.pck directory')
    names = set()
    for _ in range(count):
        if cursor+4 > len(data):
            raise ValueError('Short index.pck directory')
        length, = struct.unpack_from('<I',data,cursor)
        cursor += 4 + length
        if not length or cursor+36 > len(data):
            raise ValueError('Short index.pck entry')
        name = data[cursor-length:cursor].rstrip(b'\0')
        if not name or b'\0' in name or name in names:
            raise ValueError('Invalid or duplicate index.pck entry name')
        names.add(name)
        offset,size,checksum,options = struct.unpack_from('<QQ16sI',data,cursor)
        cursor += 36
        start = base+offset
        if options or start+size > directory:
            raise ValueError('Invalid index.pck file range')
        if hashlib.md5(view[start:start+size], usedforsecurity=False).digest() != checksum:
            raise ValueError('Damaged file in index.pck')
    if b'project.binary' not in names:
        raise ValueError('Missing project.binary in index.pck')
    if cursor != len(data):
        raise ValueError('Trailing data in index.pck')


def wasm_u32(data, cursor, end):
    value = 0
    for shift in range(0, 35, 7):
        if cursor >= end:
            raise ValueError('Short index.wasm integer')
        byte = data[cursor]
        cursor += 1
        if shift == 28 and byte > 15:
            raise ValueError('Invalid index.wasm integer')
        value |= (byte & 127) << shift
        if not byte & 128:
            return value, cursor
    raise ValueError('Invalid index.wasm integer')


def check_wasm(data):
    # Validate framing and match defined functions to bodies, without execution.
    cursor, counts = 8, {}
    while cursor < len(data):
        kind = data[cursor]
        length, cursor = wasm_u32(data, cursor+1, len(data))
        end = cursor + length
        if end > len(data) or kind > 13:
            raise ValueError('Invalid index.wasm section')
        if kind in (3, 10):
            if kind in counts:
                raise ValueError('Duplicate index.wasm function or code section')
            count, cursor = wasm_u32(data, cursor, end)
            counts[kind] = count
            for _ in range(count):
                number, cursor = wasm_u32(data, cursor, end)
                if kind == 10:
                    cursor += number
                    if number < 2 or cursor > end or data[cursor-1] != 0x0b:
                        raise ValueError('Invalid index.wasm function body')
            if cursor != end:
                raise ValueError('Trailing index.wasm section data')
        cursor = end
    if not counts.get(3) or counts[3] != counts.get(10):
        raise ValueError('Missing or mismatched index.wasm functions')


def game_blocks(raw):
    """Validate both original M2 archives before copying their encoded bytes."""
    signatures = {'index.pck': b'GDPC', 'index.wasm': b'\x00asm\x01\x00\x00\x00'}
    sizes = export_sizes(raw)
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
                # Reading one extra byte forces trailer verification at the expected end.
                data = stream.read(sizes[name]+1)
                if len(data) != sizes[name] or not data.startswith(signature):
                    raise ValueError(f'Invalid {name} header or uncompressed size')
                if name == 'index.pck':
                    check_pack(data)
                else:
                    check_wasm(data)
                del data
        except (binascii.Error, gzip.BadGzipFile, EOFError, zlib.error) as exc:
            raise ValueError(f'Corrupt {name} archive') from exc
    return offsets[0][0], offsets[-1][1]


def build(source, atlas, target):
    raw=source.read_bytes()
    city=atlas.read_bytes()
    # The standalone exporter inlines six local scripts. A missing layer
    # otherwise fails only after the player opens the embedded map.
    layers = (b'const data=', b'const bakuPassages=', b'const relief=', b'const bakuTrees=',
              b'function bakuLandmarks(', b'const baku3D=')
    if (re.search(rb'<script\b[^>]*\ssrc\s*=', city, re.I)
            or any(city.count(layer) != 1 for layer in layers)
            or b'id="show3d"' not in city or b'id="cityView"' not in city):
        raise ValueError('Use a self-contained 3D atlas')
    start,end=game_blocks(raw)
    head=raw[:start].decode()
    tail=raw[raw.index(b'</script>',end):].decode()
    if tail.count('new Engine(config).startGame(') != 1:
        raise ValueError('Unexpected engine startup block')
    closing='</script></body></html>'
    if '<div hidden id="map">' in head:
        head=replace(head,'<div hidden id="map">','<button id="info"',MENU+'\n ')
        head=head.replace('</style>',STYLE+'</style>',1)
        tail=replace(tail,'window.qalaAtlas=async()=>','const config={',BRIDGE)
        tail=tail.replace("$('info').hidden=state","$('visit').hidden=$('info').hidden=state",1)
        if not tail.endswith(closing):
            raise ValueError('Unexpected engine startup block')
        tail=tail.removesuffix(closing) + '\n}\n' + closing
    # A previously joined game already has its renderer guard and menu.
    # Only refresh known shells. Never wrap twice or silently reuse an old bridge.
    if (head.count(MENU) != 1 or head.count(STYLE) != 1 or tail.count(BRIDGE) != 1
            or not tail.endswith('\n}\n' + closing)):
        raise ValueError('Incomplete or incompatible joined game shell')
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
