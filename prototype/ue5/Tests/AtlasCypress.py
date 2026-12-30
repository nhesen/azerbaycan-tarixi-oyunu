"""Offline geometry and collision checks for the seven palace cypresses."""
from pathlib import Path
import subprocess

CHECK = r"""
const assert = require('node:assert/strict')
const trees = bakuPalacePlan.trees
// Original courtyard planting positions, in centimetres.
assert.deepEqual(trees.map(([x,y])=>[Math.round(x*100),Math.round(y*100)]).sort(),[
  [-79360,40650],[-79360,41088],[-79360,41526],[-79360,41964],
  [-78850,40675],[-78362,40675],[-77874,40675]
].sort())
const meshes = trees.map(() => [])
bakuLandmarks((a,b,c,color,membrane,mapped,uv) => {
  const i = trees.findIndex(([x,y,,r]) => Math.hypot(a[0]-x, a[1]-y) < r*1.5)
  if(i >= 0) meshes[i].push({vertices:[a,b,c], mapped, uv})
}, i => i === 1)

let total = 0, sprays = 0
for(const [i,faces] of meshes.entries()){
  const [x,y,,radius] = trees[i]
  const dist = p => Math.hypot(p[0]-x, p[1]-y)
  assert(bakuLandmarkBlocked(x,y), 'trunk must block walking')
  const roots = new Set(), quads = new Map()
  for(const {vertices,mapped,uv} of faces){
    const [a,b,c] = vertices
    const u = b.map((v,k)=>v-a[k]), v = c.map((z,k)=>z-a[k])
    assert(Math.hypot(...[0,1,2].map(k=>u[k]*v[(k+1)%3]-v[k]*u[(k+1)%3])) > 1e-9,
           'degenerate cypress triangle')
    for(const p of vertices){
      assert(p.every(Number.isFinite))
      if(p[2]===0) roots.add(p)
      // Clip rising edges at head height as well as checking low vertices.
      if(p[2] > 1.86) continue
      assert(dist(p) < radius*.84+.12, 'foliage outside collision envelope')
      for(const q of vertices) if(q[2] > 1.86){
        const t = (1.86-p[2])/(q[2]-p[2])
        assert(dist(p.map((z,k)=>z+t*(q[k]-z))) < radius*.84+.12, 'head clearance')
      }
    }
    if(!mapped) continue
    assert(uv && uv.length === 3)
    const corners = uv.map(pair => pair.join())
    assert.equal(new Set(corners).size,3)
    assert(corners.every(key=>['0,0','0,1','1,0','1,1'].includes(key)))
    // Match by shared diagonal, independently of emission order.
    const diagonal = corners.includes('0,0') && corners.includes('1,1')
      ? ['0,0','1,1'] : ['0,1','1,0']
    const key = diagonal.map(k=>vertices[corners.indexOf(k)].join()).join('/')
    if(quads.has(key)){
      assert.equal(new Set([...quads.get(key),...corners]).size,4,'incomplete UV pair')
      quads.delete(key)
      sprays++
    }else quads.set(key,corners)
  }
  assert.equal(quads.size,0,'unpaired UV triangle')
  assert(faces.some(f=>f.mapped),'missing textured foliage on tree '+i)
  assert(roots.size >= 3 && [...roots].every(p=>dist(p)<.4),'misplaced trunk')
  total += faces.length
}
// Seven trees shared by the downtown views should fit within 1 MiB at 28 B/vertex.
assert(total*3*28 <= 1024*1024, 'courtyard tree mesh budget')
console.log(trees.length,'trunks,',sprays,'paired sprays,',total,'triangles')
"""

if __name__ == '__main__':
    source = Path(__file__).resolve().parents[1] / 'Atlas/Landmarks.js'
    subprocess.run(['node', '-'], input=source.read_text('utf8') + '\n' + CHECK,
                   text=True, check=True)
