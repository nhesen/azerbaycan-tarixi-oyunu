"""Package the output of build.py as a self-contained Chrome/Edge HTML file.

python3 -B standalone.py /workspace/qala-web/feth /workspace/Feth.html
"""
import argparse
import base64
import json
from pathlib import Path
import posixpath
import re

MIME = {'.hdr': 'application/octet-stream', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.bin': 'application/octet-stream',
        '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.txt': 'text/plain;charset=utf-8',
        '.json': 'application/json;charset=utf-8'}
CLASSIC = ('commander.js', 'battle.js', 'double-gate.js')


def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def literal(obj):
    # Preserve UTF-8, including markup in template strings, within a script tag.
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def module_source(path, root, dependencies):
    # Blob URLs have no directory. Give every static and deferred import a
    # stable module name and resolve relative asset expressions from the pack.
    folder = path.parent.relative_to(root).as_posix()

    def specifier(match):
        name = match[2]
        if name == 'three':
            name = 'vendor/build/three.module.js'
        elif name.startswith('three/addons/'):
            name = name.replace('three/addons/', 'vendor/jsm/')
        else:
            name = posixpath.normpath(posixpath.join(folder, name))
        if not (root / name).is_file() or not (root / name).resolve().is_relative_to(root.resolve()):
            raise FileNotFoundError(name)
        dependencies.append(name)
        return match[1] + 'feth/' + name

    source = path.read_text('utf-8')
    source = re.sub(r"""(\b(?:from\s+|import\s*\(\s*)['"])((?:\.{1,2}/|three)[^'"]*)""",
                    specifier, source)
    source = re.sub(r"""new URL\((['"]\./assets/[^\n,]+),\s*import.meta.url\)""",
                    r'new URL(globalThis.fethAssets[\1])', source)
    if path.name == 'app.js':
        source = source.replace("fetch('./assets/map.json')",
                                "fetch(globalThis.fethAssets['./assets/map.json'])")
        for name in ('map.json', 'credits.txt'):
            link = 'href="${globalThis.fethAssets[\'./assets/' + name + '\']}" download="' + name + '"'
            source = re.sub(r'href="assets/' + re.escape(name) + '"[^>]*', link, source)
    return source


def package(root):
    html = (root / 'index.html').read_text('utf-8')
    html = html.replace('<a href="Qala-Qapisi-Baki.html" download>Oflayn endir</a>', '')
    css = (root / 'style.css').read_text('utf-8')
    for font in (root / 'assets').glob('*.ttf'):
        css = css.replace('url(assets/' + font.name + ')', 'url(data:font/ttf;base64,' + encode(font) + ')')
    icon = 'data:image/svg+xml;base64,' + encode(root / 'tamga.svg')
    html = re.sub(r'"(?:\./)?tamga\.svg"', '"' + icon + '"', html)
    html = html.replace('<link rel="stylesheet" href="./style.css">', '<style>' + css + '</style>')
    html = re.sub(r'<script type="importmap">.*?</script>', '', html, flags=re.S)
    for name in CLASSIC:
        code = (root / name).read_text('utf-8').replace('</script', r'<\/script')
        html = html.replace(f'<script src="./{name}"></script>', '<script>\n' + code + '\n</script>')

    assets = {'./' + p.relative_to(root).as_posix(): [MIME[p.suffix], encode(p)]
              for p in sorted((root / 'assets').rglob('*')) if p.suffix in MIME}
    # Follow only the game entry point. A server may contain extra examples or
    # optional libraries unrelated to this export.
    pending, modules = ['app.js'], {}
    while pending:
        name = pending.pop()
        if 'feth/' + name not in modules:
            modules['feth/' + name] = module_source(root / name, root, pending)
    bootstrap = """<script>
(() => {
  const files = Object.create(null);
  // Defer large meshes, high-resolution maps and alternative graphics tiers
  // until the selected mission actually reads their URL.
  for (const [path, entry] of Object.entries(ASSETS)) {
    let url;
    Object.defineProperty(files,path,{enumerable:true,get(){
      if (url) return url;
      const [type, encoded] = entry;
      let data;
      if (Uint8Array.fromBase64) data=Uint8Array.fromBase64(encoded);
      else {
        const raw = atob(encoded);
        data = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
      }
      url=URL.createObjectURL(new Blob([data],{type}));
      entry[1]=null;
      return url;
    }});
  }
  globalThis.fethAssets = Object.freeze(files);
  const imports = {};
  for (const [key, source] of Object.entries(MODULES)) {
    imports[key] = URL.createObjectURL(new Blob([source], {type:'text/javascript;charset=utf-8'}));
  }
  const mapping = document.createElement('script');
  mapping.type = 'importmap';
  mapping.textContent = JSON.stringify({imports});
  document.head.append(mapping);
  import('feth/app.js').catch(error => {
    document.querySelector('#error').textContent = error.message;
    console.error(error);
  });
})();
</script>"""
    bootstrap = bootstrap.replace('MODULES', literal(modules), 1).replace('ASSETS', literal(assets), 1)
    html = html.replace('<script type="module" src="./app.js"></script>', bootstrap)
    if '<script src=' in html or '<link rel="stylesheet"' in html or 'src="./app.js"' in html:
        raise ValueError('Unresolved script or CSS. Check index.html.')
    return html


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(args.build.resolve()):
        parser.error('Write the standalone HTML outside the web build.')
    if any((path / '.git').exists() for path in args.output.resolve().parents):
        parser.error('Save the standalone export outside Git.')
    text = package(args.build)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(text.encode('utf-8'))
    print(args.output, args.output.stat().st_size, 'bytes')
