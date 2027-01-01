"""Build Fəth outside the checkout with Python, numpy, pyooz, ffmpeg and Node 18+.

python3 -B build.py /workspace/qala-web/feth --deps /workspace/scratch/feth
Without --deps, use local node_modules or install packages in a temporary folder.
Serve the resulting directory as static files over HTTP.
"""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from gate_rules import compile_gate

HERE = Path(__file__).resolve().parent
UE = HERE.parent
M1 = UE.parent / 'm1'
M0 = UE.parent / 'm0'

NOTICE = """Fəth · Qala qapısı
Baku Drive by orzazade and contributors, https://github.com/orzazade/baku-drive
Old City scenery, terrain, roads and landmarks are cropped, reoriented,
reindexed and lit for WebGL. The tactical board adapts the published layout.
Full and simplified meshes, original JPEG and transcoded WebP textures. Art licensed under CC BY 4.0
https://creativecommons.org/licenses/by/4.0/
Wind ambience from Baku Drive (airwind_0.wav, CC0), converted to mono MP3.
Poly Haven CC0 sky and paving surfaces. Kloofendal 48d sky by Greg Zaal
and Jarod Guest. See detailed attribution in the attached licence notices.
M1 fighters use retextured clothing, added harnesses and adapted animations.
The low detail models have reduced meshes and baked atlas textures.

The adapted database assets/map.json is available under ODbL 1.0
https://opendatacommons.org/licenses/odbl/1-0/
© OpenStreetMap contributors, Overture Maps Foundation and Microsoft Global ML
Building Footprints. Streets, landmarks, buildings and water were cropped and rounded.
Heights partly from Che et al., 3D-GloBFP (2024), CC BY 4.0
https://doi.org/10.5281/zenodo.11391077
Three.js is distributed under the MIT license.

The following source notices also describe assets from the larger projects.
"""


def dependencies(temp, deps):
    modules = temp / 'node_modules'
    if deps is not None or (HERE / 'node_modules').is_dir():
        root = (deps or HERE).resolve()
        modules.symlink_to(root if root.name == 'node_modules' else root / 'node_modules',
                           target_is_directory=True)
    else:
        shutil.copyfile(HERE / 'package.json', temp / 'package.json')
        subprocess.run(['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund'],
                       cwd=temp, check=True)
    pins = json.loads((HERE / 'package.json').read_bytes())['dependencies']
    for name, version in pins.items():
        manifest = modules / name / 'package.json'
        if not manifest.is_file() or json.loads(manifest.read_bytes())['version'] != version:
            raise ValueError(f'Expected {name}@{version} in {modules.resolve()}')
    return modules / 'three'


def build(temp, args):
    three = dependencies(temp, args.deps)
    dist = temp / 'dist'
    assets = dist / 'assets'
    assets.mkdir(parents=True)
    for source in [HERE / 'index.html', HERE / 'style.css', HERE / 'tamga.svg',
                   *sorted(HERE.glob('*.js')), M0 / 'commander.js', M0 / 'battle.js']:
        shutil.copyfile(source, dist / source.name)
    (dist / 'double-gate.js').write_text(compile_gate(M0 / 'battle.js'), 'utf-8')
    shutil.copyfile(M1 / 'assets/sky.hdr', assets / 'sky.hdr')
    for name in ('NotoSans-Regular.ttf', 'NotoSerif-Bold.ttf'):
        shutil.copyfile(M1 / 'ui' / name, assets / name)

    for name in ('LICENSE', 'build/three.module.js', 'build/three.core.js',
                 'jsm/loaders/GLTFLoader.js', 'jsm/loaders/HDRLoader.js', 'jsm/utils/BufferGeometryUtils.js',
                 'jsm/utils/SkeletonUtils.js'):
        target = dist / 'vendor' / name
        target.parent.mkdir(exist_ok=True, parents=True)
        root = three / 'examples' if name.startswith('jsm/') else three
        shutil.copyfile(root / name, target)

    notices = [three / 'LICENSE', UE / 'UE_Baki/LICENSE', UE / 'UE_Baki/CREDITS.md',
               UE / 'Atlas/ODbL.md', M1 / 'ui/OFL.txt', M1 / 'assets/ASSET_LICENSES.md']
    (assets / 'credits.txt').write_text(
        '\n\n'.join([NOTICE, *(path.read_text('utf-8') for path in notices)]), 'utf-8')

    # Resolve Node imports from the staging folder, leaving source trees untouched.
    actor_tool = temp / 'prepare-actors.mjs'
    shutil.copyfile(HERE / actor_tool.name, actor_tool)
    subprocess.run(['node', actor_tool, M1 / 'assets', assets / 'actors'], check=True)
    subprocess.run([sys.executable, '-B', HERE / 'prepare_map.py',
                    args.content / 'City/Data/city.json', assets / 'map.json'], check=True)
    subprocess.run([sys.executable, '-B', HERE / 'prepare_world.py', args.art.resolve(),
                    assets / 'world', '--content', args.content.resolve()], cwd=temp, check=True)
    for task, folder in (('prepare_district.py', 'district'), ('prepare_survey.py', 'world')):
        subprocess.run([sys.executable, '-B', HERE / task, '--content', args.content,
                        '--art', args.art, '--output', assets / folder], check=True)
    if args.views:
        photos = assets / 'views'
        photos.mkdir()
        for index in range(3):
            photo = args.views / f'{index}.jpg'
            data = photo.read_bytes()
            if not data.startswith(b'\xff\xd8\xff') or not data.endswith(b'\xff\xd9'):
                raise ValueError('Expected a JPEG capture in '+str(photo))
            (photos / photo.name).write_bytes(data)
    if args.lighting:
        for index in range(4):
            name = f'light{index}.bin'
            shutil.copyfile(args.lighting / name, assets / 'world' / name)
        doc = dist / 'index.html'
        doc.write_text(doc.read_text('utf-8').replace('<html lang="az">',
                       '<html lang="az" data-irradiance>'), 'utf-8')
    if args.views:
        doc = dist / 'index.html'
        doc.write_text(doc.read_text('utf-8').replace('<html lang="az"', '<html lang="az" data-views'), 'utf-8')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i',
                    args.content / 'Sounds/airwind_0.wav', '-map_metadata', '-1',
                    '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k',
                    assets / 'wind.mp3'], check=True)
    return dist


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dist', type=Path, help='Dedicated output directory outside Git')
    parser.add_argument('--deps', type=Path, help='Existing npm project or node_modules')
    parser.add_argument('--art', type=Path, default=Path('/workspace/baku-drive/art'))
    parser.add_argument('--content', type=Path, default=Path('/workspace/Qala_UE58/Content'))
    parser.add_argument('--views', type=Path, help='Directory of in-game loading screens (0.jpg, 1.jpg, 2.jpg)')
    parser.add_argument('--lighting', type=Path, help='Directory of light*.bin from bake_light.py')
    parser.add_argument('--offline', action='store_true', help='Offer the single-file download in the map menu')
    args = parser.parse_args()
    dest = args.dist.resolve()
    if any((folder / '.git').exists() for folder in (dest, *dest.parents)):
        parser.error('Select an output directory outside Git')
    dest.parent.mkdir(parents=True, exist_ok=True)
    # Only publish after all converters succeed. Never clear unrelated files.
    with tempfile.TemporaryDirectory(dir=dest.parent) as folder:
        dist = build(Path(folder), args)
        if args.offline:
            from standalone import package
            name = 'Qala-Qapisi-Baki.html'
            (dist / name).write_text(package(dist), 'utf-8')
            index = dist / 'index.html'
            marker = '<button id="sources">'
            link = f'<a href="{name}" download>Oflayn endir</a>'
            index.write_text(index.read_text('utf-8').replace(marker, link + marker), 'utf-8')
        paths = sorted(dist.rglob('*'))
        if any((dest / src.relative_to(dist)).is_symlink() for src in paths):
            parser.error('Unexpected symlink in deployment directory')
        for src in paths:
            target = dest / src.relative_to(dist)
            if src.is_file():
                target.parent.mkdir(parents=True, exist_ok=True)
                src.replace(target)
    print('Fəth', dest / 'index.html')


if __name__ == '__main__':
    main()
