"""Offline ray probes for the Maiden Tower windows. All dimensions are metres."""
from pathlib import Path
import subprocess


CHECK = r"""
const assert = require('node:assert/strict')
const faces = []
bakuLandmarks((a,b,c)=>faces.push([a,b,c]), i=>i===0)
const points = faces.flat()
assert.equal(Math.max(...points.map(p=>p[2])),28,'changed parapet height')
const along = ([x,y])=>(x+448.95)*Math.cos(.297)+(y-427.84)*Math.sin(.297)
assert(Math.abs(Math.max(...points.map(along))-18.86)<.01,'changed spur extent')

// Transform to lateral, height and depth coordinates. Projecting onto the
// first two axes gives barycentric weights for each wall-normal ray.
function radialProbe(angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const local=([x,y,z])=>[-s*(x+448.95)+c*(y-427.84), z,
                           c*(x+448.95)+s*(y-427.84)]
  const triangles=faces.map(face=>face.map(local))
  return (x,z)=>{
    let hit=-Infinity
    for(const [a,b,d] of triangles){
      const dx=b[0]-a[0],dz=b[1]-a[1],ex=d[0]-a[0],ez=d[1]-a[1]
      const det=dx*ez-dz*ex
      if(Math.abs(det)<1e-10)continue
      const u=((x-a[0])*ez-(z-a[1])*ex)/det
      const v=(dx*(z-a[1])-dz*(x-a[0]))/det
      if(u<0 || v<0 || u+v>1)continue
      hit=Math.max(hit,a[2]+u*(b[2]-a[2])+v*(d[2]-a[2]))
    }
    assert(hit>5.9 && hit<8.2,'missing wall or rear surface')
    return hit
  }
}
// Fixed survey of the model, independent of the generator's course indices.
const depths=[]
for(const [angle,samples] of [
  [.82060,[[.34,25.9],[.34,22.4],[.14,19.85],[.17,17.3],[.20,14.8]]],
  [1.34420,[[.22,19.3],[.22,15.8],[.22,12.75]]]
]){
  const ray=radialProbe(angle)
  for(const [x,z] of samples){
    const left=ray(x-.42,z),right=ray(x+.42,z),rear=ray(x,z)
    assert(Math.abs(left-right)<.02,'broken window surround')
    const depth=Math.min(left,right)-rear
    assert(depth>.7 && depth<1.1,'missing recess at height '+z+' (depth '+depth+')')
    depths.push(depth.toFixed(2))
  }
}
console.log('Tower recess depths (m)',depths.join(', '))
"""

if __name__ == '__main__':
    source = Path(__file__).resolve().parents[1] / 'Atlas/Landmarks.js'
    subprocess.run(['node', '-'], input=source.read_text('utf8') + '\n' + CHECK,
                   text=True, check=True)
