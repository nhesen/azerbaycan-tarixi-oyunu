"""Render an offline comparison of a Fəth build and the three Baku Drive GLBs."""
import argparse
import base64
import json
import mimetypes
from pathlib import Path
import shutil
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
MODELS = ('DoubleGates', 'MaidenTower', 'ShirvanshahPalace')
PAGE = """<!doctype html>
<script type="importmap">{"imports":{
  "three":"./vendor/build/three.module.js","three/addons/":"./vendor/jsm/"
}}</script>"""


def capture(browser, root, source):
    # Use virtual routes so the GLBs never need to be published or copied
    # to the public game directory.
    def route(request):
        url = urlparse(request.request.url)
        if url.netloc != '127.0.0.1':
            return request.abort()
        if url.path == '/':
            return request.fulfill(content_type='text/html', body=PAGE)
        if url.path == '/original.glb':
            return request.fulfill(content_type='model/gltf-binary', path=source)
        file = (root / url.path.lstrip('/')).resolve()
        if not file.is_relative_to(root) or not file.is_file():
            return request.abort()
        kind = mimetypes.guess_type(file)[0] or 'application/octet-stream'
        return request.fulfill(content_type=kind, path=file)

    page = browser.new_page()
    try:
        page.route('**/*', route)
        page.goto('http://127.0.0.1/')
        result = page.evaluate((HERE / 'capture.js').read_text('utf-8'), source.stem)
    finally:
        page.close()
    frames = result['albedo']
    print(source.stem, result['count'], 'triangles,', sum(f['visible'] for f in frames),
          'unlit pixels,', sum(f['rgb'] for f in frames), 'RGB and',
          sum(f['coverage'] for f in frames), 'coverage differences', flush=True)
    return result


def export(root, art, chromium, output):
    template = (HERE / 'report.html').read_text('utf-8')
    for path, mime in [('tamga.svg', 'image/svg+xml'), ('assets/credits.txt', 'text/plain'),
                       ('assets/NotoSans-Regular.ttf', 'font/ttf'), ('assets/NotoSerif-Bold.ttf', 'font/ttf')]:
        data = base64.b64encode((root / path).read_bytes()).decode('ascii')
        template = template.replace('feth/' + path, f'data:{mime};base64,{data}')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium)
        results = [capture(browser, root, (art / 'heroes' / (name + '.glb')).resolve(strict=True))
                   for name in MODELS]
        browser.close()
    html = template.replace('RESULTS', json.dumps(results, separators=(',', ':')))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, 'utf-8')
    print(output, output.stat().st_size, 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path, help='Game directory from Feth/build.py')
    parser.add_argument('output', type=Path, help='New HTML file outside the repository')
    parser.add_argument('--art', type=Path, default=Path('/workspace/baku-drive/art'))
    parser.add_argument('--chromium', default=shutil.which('chromium'))
    args = parser.parse_args()
    dest = args.output.resolve()
    if dest.suffix.lower() != '.html' or dest.exists() or any((p / '.git').exists() for p in dest.parents):
        parser.error('Select a new HTML file outside Git')
    export(args.build.resolve(strict=True), args.art, args.chromium, dest)
