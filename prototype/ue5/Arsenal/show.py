"""Build the self-contained Qala pair viewer. The original GLBs stay untouched."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import struct
import zlib

HERE = Path(__file__).resolve().parent
THREE = HERE / 'viewer-lib'
TITLE = 'Qala_AKM_RPK_v6.html'


def encode(raw):
    return base64.b64encode(raw).decode('ascii')


def compact(raw):
    return encode(zlib.compress(raw, 3))


def pack(path, images):
    raw = path.read_bytes()
    magic, version, size, n, kind = struct.unpack_from('<4sIII4s', raw)
    assert (magic, version, size, kind) == (b'glTF', 2, len(raw), b'JSON'), path
    doc = json.loads(raw[20:20+n])
    data = memoryview(raw)[n+28:]
    clips = {a['name'] for a in doc['animations']}
    assert {'idle', 'walk', 'run', 'switch', 'Reload', 'grip'} <= clips
    assert {o['name'] for o in doc['nodes'] if 'mesh' in o} >= {'Housing', 'Magazine_A', 'Magazine_B', 'Gloves'}
    # The viewer keeps its own compact representation. Textures are shared
    # between both models, but only the active model occupies GPU resources.
    picture_views = {im['bufferView']: im for im in doc['images']}
    packed = bytearray()
    for index, view in enumerate(doc['bufferViews']):
        pos = view.get('byteOffset', 0)
        part = data[pos:pos + view['byteLength']]
        assert len(part) == view['byteLength'] and 'byteStride' not in view
        if index in picture_views:
            key = hashlib.sha256(part).hexdigest()
            if key not in images:
                images[key] = encode(part)
            picture_views[index]['key'] = key
        else:
            view['byteOffset'] = len(packed)
            packed.extend(part)
            packed.extend(b'\0' * (-len(packed) % 4))
    return dict(doc=doc, binary=compact(packed), sha256=hashlib.sha256(raw).hexdigest())


PAGE = """<!DOCTYPE html><html lang="az">
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Qala Qapısı · AKM və RPK</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#111719;color:#eeeee7;--gold:#efc384;--dim:#abb8ba;--edge:#b1ccce2a;--black:#0d1214;
font:15px Arial,sans-serif;line-height:1.3;display:grid;grid-template-rows:auto minmax(280px,1fr) auto;height:100vh;height:100dvh;color-scheme:dark}
button,select{font:inherit;color:inherit;cursor:pointer;background:transparent;border:1px solid transparent;min-height:40px;border-radius:6px;padding:0 15px;touch-action:manipulation;white-space:nowrap}
button,header,.bar,.logo,.pill,.tools,.info,.clip,.sound,.tempo,footer,.hotkeys,.motion{display:flex;align-items:center}button{justify-content:center;gap:9px}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #ffdba1;outline-offset:2px}
[hidden]{display:none!important}
svg{width:19px;height:19px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linejoin:round;stroke-linecap:round}
header,footer,.bar{justify-content:space-between}header,footer{padding:0 clamp(14px,3.4vw,65px)}
header{height:75px;background:#0e1416;border-bottom:1px solid var(--edge);gap:15px}
.logo{font:bold 20px Georgia,serif;color:var(--gold);letter-spacing:.11em;gap:13px}.logo svg{width:35px;height:40px}
.tag,.meta,.over,kbd,.readout,.index,.small{font:12px Consolas,monospace;color:var(--dim);letter-spacing:.07em}
.tag{padding:4px 0 4px 20px;border-left:1px solid var(--edge);margin-left:8px}
.pill,.tools,.light{padding:4px;border:1px solid var(--edge);border-radius:9px;background:#0f171aea;box-shadow:0 4px 16px #0001}
.pill{gap:3px}.pill button{min-height:34px;font-size:14px;color:#d0d7d5}
.pill button[aria-pressed=true]{background:#334448;color:#fff}.switch button{min-width:100px;font-weight:600;letter-spacing:.1em}
.switch button[aria-pressed=true]{background:var(--gold);color:#171d1e}.switch .small{color:inherit;opacity:.68;font-size:11px}
kbd{font-size:11px;letter-spacing:0;padding:2px 5px;border-radius:4px;border:1px solid #aebaba5e;color:inherit}
#stage{position:relative;min-height:0;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 42%,#46575c,#26343a 52%,#10191d)}
canvas{width:100%;height:100%;position:absolute;inset:0;display:block;touch-action:none;cursor:grab;z-index:-2}canvas:active{cursor:grabbing}
#stage:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,#050a0e5e,transparent 24%,transparent 77%,#060d10a6)}
.bar,.info{position:absolute;left:clamp(14px,3.4vw,65px);right:clamp(14px,3.4vw,65px);pointer-events:none}
.bar>*:not(.title),.tools{pointer-events:auto}.bar{top:22px;gap:12px}.info{bottom:22px;justify-content:space-between;align-items:end}
.light{display:flex;align-items:center;padding:0 8px 0 13px;gap:5px;color:var(--gold)}
select{padding:0 4px;font-size:14px;color:#eee}option{background:#162126}
.tools{gap:2px}.tools button{min-width:36px;padding:0 7px;min-height:34px}
#percent{font:13px Consolas,monospace;text-align:center;min-width:46px}
.meta{font-size:12px;color:#e7ddcc;letter-spacing:.16em;text-shadow:0 1px 3px #0009}
h1{font:500 clamp(37px,4.5vw,74px)/1 Georgia,serif;letter-spacing:.03em;margin:.11em 0 0;color:#fff9ef;text-shadow:0 2px 14px #0006}
#waiting{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;font-size:15px;padding:15px 24px;background:#0d1416eb;border-radius:7px;color:var(--gold);width:max-content;max-width:82%}
footer{background:#101719;border-top:1px solid var(--edge);flex-direction:column;align-items:stretch;gap:18px;padding-top:20px;padding-bottom:max(17px,env(safe-area-inset-bottom))}
.clip,.motion,.tempo,.hotkeys{gap:10px}.motion,.tempo{gap:8px}
.clip{display:grid;grid-template-columns:174px auto minmax(60px,1fr) auto auto;gap:15px}
#play,#reload{background:var(--gold);color:#171918;font-size:14px;font-weight:bold}
#play{padding:0;width:42px;border-radius:50%;height:42px}#play svg{fill:currentColor;stroke-width:1}
#reload{padding:0 17px}#reload kbd{border-color:#63451270}
input[type=range]{width:100%;margin:0;height:28px;appearance:none;background:transparent;cursor:pointer;touch-action:none;accent-color:var(--gold)}
input[type=range]::-webkit-slider-runnable-track{height:5px;border-radius:8px;background:linear-gradient(90deg,var(--gold) var(--done),#465256 var(--done))}
input[type=range]::-webkit-slider-thumb{appearance:none;background:var(--gold);border:2px solid #fff5df;border-radius:100%;height:15px;width:15px;margin-top:-5px}
.readout{font-size:13px;white-space:nowrap}#hint{font-size:16px;font-weight:bold;white-space:nowrap}#step{color:var(--gold)}
.tempo{border-left:1px solid var(--edge);padding-left:10px}#mute{padding:0;width:37px}
.motion{justify-content:space-between}.motion .pill{background:var(--black);box-shadow:none}
.motion .pill [aria-pressed=true]{background:#3d372b;color:var(--gold)}.motion .pill button{padding:0 17px}
.hotkeys{font-size:12px;color:var(--dim);gap:13px}.hotkeys span{white-space:nowrap}
button:hover,.pill button:hover{background:#405154;color:white}
#play:hover,#reload:hover{background:#ffdeb1}
@media(max-width:1060px){.hotkeys .gesture,.tag{display:none}.clip{grid-template-columns:145px auto minmax(40px,1fr) auto auto}.motion .pill button{padding:0 11px}}
@media(max-width:830px){.hotkeys{display:none}.motion .pill{flex:1;justify-content:space-evenly}.motion .pill button{flex:1}.clip{gap:8px;grid-template-columns:120px auto minmax(24px,1fr) auto auto}.bar,.info{left:15px;right:15px}}
@media(max-width:680px){
 body{font-size:14px;grid-template-rows:auto minmax(280px,1fr) auto}
 header{height:61px;gap:8px;padding:0 13px}.logo{font-size:15px;letter-spacing:.07em;gap:7px}.logo svg{width:25px;height:32px}
 .switch button{min-width:58px;padding:0 10px}.switch .small,kbd{display:none}
 .pill button,.motion .pill button{font-size:13px;padding:0 9px;min-height:34px}
 .bar{top:12px;gap:6px}.info{bottom:15px}.bar,.info{left:12px;right:12px}.light{padding:0 5px 0 8px;gap:1px}
 select{font-size:13px}.clip{grid-template-columns:auto 1fr auto;gap:10px}.clip #hint{grid-column:1/3;grid-row:1;font-size:15px}.clip .tempo{grid-column:3;grid-row:1;border:none;padding:0;gap:4px}
 .clip .readout{text-align:right;font-size:12px}.clip #play{width:37px;height:37px}
 footer{gap:11px;padding:8px 13px max(15px,env(safe-area-inset-bottom))}.motion{gap:9px}.motion .pill{gap:0}.motion .pill button{padding:0 5px}
 #reload{min-width:40px;padding:0 10px;font-size:13px}#reload span{display:none}#reload svg{width:20px;height:20px}.meta{font-size:10px}.tools button{min-width:32px}
}
@media(max-width:399px){.light svg,.lens svg{display:none}.motion .pill button{font-size:12px;padding:0 3px}.motion{gap:4px}.logo{font-size:14px}#reload{min-width:32px;padding:0 5px}.bar .pill button{padding:0 7px}.clip .readout{font-size:11px}.switch button{min-width:52px}}
@media(max-width:350px){.motion .pill button{font-size:11px;padding:0 2px}.motion{gap:3px}footer{padding-left:7px;padding-right:7px}.bar .pill button{padding:0 4px}}
@media(max-height:540px) and (orientation:landscape){header{height:48px}.logo svg{height:31px}.info{bottom:9px}.bar{top:8px}h1{font-size:32px}.meta,.hotkeys,.clip #hint{display:none}footer{padding-top:6px;padding-bottom:6px;gap:5px}.clip{display:flex}.motion button{min-height:32px!important}body{grid-template-rows:auto minmax(170px,1fr) auto}.motion .pill{padding:2px}.motion .pill button{font-size:12px}.pill button,.tools button{min-height:29px}.clip #play{flex:none;width:32px;height:32px}.logo{font-size:15px}.bar .pill button{font-size:13px}.tempo{flex:none}}
@media(max-width:520px){#reload{display:none}.motion .pill{flex:1}.motion .pill button{flex:1;padding:0 2px}}
@media(max-width:359px){.motion .pill button{font-size:11px}}
</style>
<header><div class="logo"><svg viewBox="0 0 38 42"><path d="M3 7h5v4h5V7h4v8h4V7h4v4h5V7h5v19L19 38 3 26ZM11 11v21m16-21v21M15 35V24l4-4 4 4v11M19 2l2 2-2 2-2-2z"/></svg>QALA QAPISI<span class="tag">SİLAHLAR</span></div>
<nav class="switch pill" aria-label="Modeli seç"><button data-weapon="0" aria-pressed="true"><span class="small">01</span>AKM</button><button data-weapon="1"><span class="small">02</span>RPK</button></nav></header>
<main id="stage"><div class="bar"><nav class="pill lens" aria-label="Görünüş">
<button data-lens="0" aria-pressed="true">Əldə</button><button data-lens="1">Yandan</button><button id="solo" data-lens="2">Yalnız silah</button></nav>
<label class="light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M2 12h2m16 0h2M12 2v2m0 16v2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg>
<select id="light" aria-label="İşıqlandırma"><option value="neutral">Studiya</option><option value="warm">İsti işıq</option><option value="cool">Soyuq işıq</option></select></label></div>
<div class="info"><div class="title"><div class="meta">1990 — 1995</div><h1 id="name">AKM</h1></div>
<div class="tools"><button id="minus" aria-label="Uzaqlaşdır" title="Uzaqlaşdır"><svg viewBox="0 0 24 24"><path d="M5 12H19"/></svg></button>
<span id="percent">100%</span><button id="plus" aria-label="Yaxınlaşdır" title="Yaxınlaşdır"><svg viewBox="0 0 24 24"><path d="M5 12H19M12 5V19"/></svg></button>
<button id="reset" title="İlkin görünüş (Esc)" aria-label="İlkin görünüş"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button></div></div>
<div role="status" id="waiting">Model açılır…</div><noscript>3D görünüş üçün JavaScript-i aktivləşdir.</noscript></main>
<footer>
<div class="clip"><div id="hint">Hazır</div>
<button id="play" aria-label="Başlat" title="Başlat / fasilə (boşluq)"><svg viewBox="0 0 24 24"><path id="playIcon" d="M7 4l13 8-13 8Z"/></svg></button>
<input type="range" id="seek" min="0" max="3.2" step="0.001" value="0" style="--done:0%" aria-label="Kadr">
<div class="readout"><span id="step">000</span> / <span id="total">096</span></div>
<div class="tempo"><select id="rate" aria-label="Sürət"><option value="1">1×</option><option value=".5">0,5×</option><option value=".25">0,25×</option></select>
<button id="mute" aria-label="Səsi bağla" title="Səs"><svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z"/><path id="wave" d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/></svg></button></div></div>
<div class="motion">
<button id="reload" title="Tutuşu göstər (I)" aria-label="Tutuşu göstər"><svg viewBox="0 0 24 24"><path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/></svg><span>Tutuşu göstər</span><kbd>I</kbd></button>
<nav class="pill" aria-label="Hərəkət"><button data-take="Reload" title="R">Daraq</button><button data-take="idle">Duruş</button><button data-take="walk">Yeriş</button><button data-take="run">Qaçış</button><button data-take="switch">Dəyişmə</button><button data-take="grip" aria-pressed="true">Tutuş</button></nav>
<div class="hotkeys"><span><kbd>V</kbd> Baxış</span><span><kbd>N</kbd> Model</span><span><kbd>P</kbd> Hərəkət</span><span class="gesture">Sürüklə və çevir</span></div>
</div></footer>"""


def build(folder, output):
    pictures = {}
    rows = []
    for model in ('AKM', 'RPK'):
        row = pack(folder / f'SK_{model}_Reload.glb', pictures)
        row['name'] = model
        row['audio'] = encode((HERE / 'foley' / (model.lower() + '.wav')).read_bytes())
        rows.append(row)
    scripts = (HERE / 'optics.js').read_text('utf-8') + '\n' + (HERE / 'player.js').read_text('utf-8')
    with output.open('w', encoding='utf-8') as out:
        out.write(PAGE)
        out.write('\n<script>/*\n' + (THREE / 'THREE-LICENSE.txt').read_text('utf-8') + '\n*/\n')
        out.write((THREE / 'three.min.js').read_text('utf-8'))
        out.write('\n</script><script>\n')
        for key, value in (('rows', rows), ('pictures', pictures), ('skyData', compact((HERE / 'studio.bin').read_bytes()))):
            out.write('const ' + key + '=')
            out.write(json.dumps(value, separators=(',', ':')).replace('<', '\\u003c'))
            out.write(';\n')
        out.write(scripts + '\n</script></html>')
    print(output, len(pictures), 'distinct images', output.stat().st_size, 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', type=Path, default=HERE / 'animated/GLB')
    parser.add_argument('--output', type=Path, default=HERE / TITLE)
    args = parser.parse_args()
    build(args.input, args.output)
