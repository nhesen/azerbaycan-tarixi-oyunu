"""Bake optional offline diffuse lighting for the static M0 scene from build.py.

python3 -B bake_light.py /workspace/scratch/feth-build --samples 512
Requires libembree-dev 4, g++ with OpenMP, Chromium and Python Playwright.
Both the browser origin and the geometry sink are virtual Playwright routes.
"""
import argparse
import gzip
import json
import mimetypes
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
PAGE = """<!doctype html>
<script type="importmap">{"imports":{"three":"./vendor/build/three.module.js"}}</script>"""

# Run the *same* scene builder as the application, with an empty, static scene.
# Only expanded triangles and mean diffuse reflectance need to leave the page.
EXTRACT = """
async index=>{
  const T=await import('three');
  const {createWorld}=await import('./world.js');
  const scene=new T.Scene();
  const world=await createWorld(scene,'high',index===3?0:index);
  if(index===3){
    await world.showCity(true,0,true);
    // Extend the field under the sloping gate road below the map datum.
    scene.position.y=1.5;
  }else await world.showCity(false,index);
  scene.updateMatrixWorld(true);
  const list=[];
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh || mesh.material.transparent || mesh.material.alphaTest>0)return;
    list.push(mesh);
  });
  let data=new Float32Array(10*65536), cursor=0;
  const matrix=new T.Matrix4(), point=new T.Vector3(), tint=new T.Color();
  const flush=async()=>{
    if(cursor)await fetch('/geometry',{method:'POST',body:data.subarray(0,cursor)});
    cursor=0;
  };
  for(const mesh of list){
    const g=mesh.geometry;
    const {position:p,color}=g.attributes;
    const idx=g.index?.array;
    const count=idx?idx.length:p.count;
    const material=mesh.material;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      tint.setRGB(1,1,1);
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,matrix);
        matrix.premultiply(mesh.matrixWorld);
        if(mesh.instanceColor)mesh.getColorAt(i,tint);
      }else matrix.copy(mesh.matrixWorld);
      // Façades already have average diffuse reflectance at each vertex.
      const vertexAlbedo=material.userData.vertexAlbedo;
      if(!vertexAlbedo)tint.multiply(material.color);
      const base=(.2126*tint.r+.7152*tint.g+.0722*tint.b)*(!vertexAlbedo && material.map?.isTexture ? .59 : .86);
      for(let j=0;j<count;j+=3){
        let luma=0, near=false;
        for(let k=j;k<j+3;k++){
          const id=idx?idx[k]:k;
          point.fromBufferAttribute(p,id).applyMatrix4(matrix);
          if(Math.abs(point.x)<72 && Math.abs(point.z)<84 && point.y>-.5)near=true;
          data[cursor++]=point.x;
          data[cursor++]=point.y;
          data[cursor++]=point.z;
          luma+=!color?1:.2126*color.getX(id)+.7152*color.getY(id)+.0722*color.getZ(id);
        }
        if(!near){cursor-=9;continue;}
        data[cursor++]=T.MathUtils.clamp(base*luma/3,.055,.71);
        if(cursor===data.length)await flush();
      }
    }
  }
  await flush();
}
"""


def extract(root, folder, indices):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for index in indices:
            page = browser.new_page()
            with (folder / f'{index}.mesh').open('wb') as data:
                def route(r):
                    path = urlparse(r.request.url).path
                    if path == '/geometry' and r.request.method == 'POST':
                        data.write(r.request.post_data_buffer)
                        r.fulfill(status=204)
                    elif path == '/':
                        r.fulfill(content_type='text/html', body=PAGE)
                    else:
                        file = (root / path.lstrip('/')).resolve()
                        if not file.is_file() or not file.is_relative_to(root):
                            r.abort()
                        else:
                            kind = mimetypes.guess_type(file)[0] or 'application/octet-stream'
                            r.fulfill(path=file, content_type=kind)
                page.route('**/*', route)
                page.goto('http://127.0.0.1/')
                page.evaluate(EXTRACT, index)
                print(index, data.tell()//40, 'triangles', flush=True)
            page.close()
        browser.close()


def bake(root, cache, args):
    if not args.reuse:
        extract(root, cache, args.sites)
    executable = cache / 'bake'
    subprocess.run(['g++', '-O3', '-std=c++17', '-fopenmp', HERE/'bake.cpp',
                    '-l:libembree4.so.4', '-o', executable], check=True)
    layouts = json.loads((HERE/'site_layout.json').read_text())
    for index in args.sites:
        output = cache/f'{index}.light'
        subprocess.run([executable, cache/f'{index}.mesh', output,
                        str(layouts[0 if index==3 else index]['thetaDegrees']), str(args.samples)],
                       env={**os.environ, 'OMP_NUM_THREADS': str(args.jobs)}, check=True)
        encoded = gzip.compress(output.read_bytes(), compresslevel=6, mtime=0)
        if output.stat().st_size != 160*48*256*4:
            raise ValueError(output)
        target = root/'assets'/'world'/f'light{index}.bin'
        temporary = target.with_suffix('.tmp')
        temporary.write_bytes(encoded)
        temporary.replace(target)
        print(target, len(encoded), 'bytes', flush=True)


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path)
    parser.add_argument('--cache', type=Path)
    parser.add_argument('--reuse', action='store_true', help='Reuse unchanged scene meshes in --cache')
    parser.add_argument('--samples', type=int, default=512)
    parser.add_argument('--jobs', type=int, default=3)
    parser.add_argument('--sites', type=int, nargs='+', default=[0,1,2,3], choices=[0,1,2,3])
    args = parser.parse_args()
    root = args.build.resolve()
    if not (root/'assets/world/icheri.bin').is_file() or any(
            (folder/'.git').exists() for folder in (root,*root.parents)):
        parser.error('Point to a web build outside the checkout.')
    if not 4 <= args.samples <= 65536 or args.jobs < 1:
        parser.error('Select 4 to 65536 samples and at least 1 CPU thread.')
    if args.cache:
        args.cache.mkdir(parents=True,exist_ok=True)
        bake(root, args.cache.resolve(), args)
    elif args.reuse:
        parser.error('--reuse requires --cache')
    else:
        with tempfile.TemporaryDirectory() as cache:
            bake(root, Path(cache), args)
    if all((root / 'assets/world' / f'light{i}.bin').is_file() for i in range(4)):
        index = root / 'index.html'
        content = index.read_text('utf-8')
        if 'data-irradiance' not in content:
            index.write_text(content.replace('<html lang="az"', '<html lang="az" data-irradiance'), 'utf-8')
