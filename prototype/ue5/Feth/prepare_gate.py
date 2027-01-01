"""Low/medium Qoşa Qala Qapısı from Baku Drive's DoubleGates.glb (CC BY 4.0).
Original art by orzazade and contributors, https://github.com/orzazade/baku-drive
"""
import subprocess

import numpy as np


# Use the same meshoptimizer build as prepare-actors.mjs. Data on stdin is
# four uint32 counts, float32 positions and tint, then three uint32 index lists.
_SIMPLIFY = """
const {MeshoptSimplifier: mesh} = require("meshoptimizer");
const data = require("node:fs").readFileSync(0);
let offset = data.byteOffset;
function read(Type, count) {
    const plane = new Type(data.buffer, offset, count);
    offset += plane.byteLength;
    return plane;
}
mesh.ready.then(() => {
    const [vertices, ...counts] = read(Uint32Array, 4);
    const positions = read(Float32Array, vertices*3);
    const tint = read(Float32Array, vertices);
    // Spend detail on the masonry around the doors. Limit object-space
    // error on the arch mouldings, even if this retains a few more faces.
    const budgets = [45000, 59000, 50000];
    counts.forEach((size, i) => {
        const [triangles] = mesh.simplifyWithAttributes(
            read(Uint32Array, size), positions, 3, tint, 1, [.003], null,
            budgets[i]*3, .003, ["Sparse"]);
        process.stdout.write(Buffer.from(triangles.buffer, triangles.byteOffset, triangles.byteLength));
    });
});
"""


def add_gate(packer, doc, read, raw):
    """Keep the two vaults, their reveals, spandrels and ironwork intact."""
    name = 'DoubleGates'
    parts = {}
    for prim in next(m for m in doc['meshes'] if m['name'] == name)['primitives']:
        material = packer.textures.material(doc, raw, prim['material'], name)
        a = prim['attributes']
        parts[material['name']] = (
            read(a['POSITION']), read(a['NORMAL']), read(a['COLOR_0'])[:, :3],
            read(a['TEXCOORD_0']), read(prim['indices']).reshape(-1, 3), material)
    stone, dressed = parts['HeroStone'], parts['HeroDressed']
    position, normal, color, uv = (np.vstack(pair) for pair in zip(stone[:4], dressed[:4]))
    border = len(stone[0])

    # Disjoint face runs in the licensed export. Each material starts with
    # the gate piers, then the towers and upper courses. The last run is
    # the continuous vault shell in Stone and individual blocks in Dressed.
    if (len(stone[4]), len(dressed[4])) != (508188, 463574):
        raise ValueError('Check DoubleGates.glb face ranges against the new source mesh')
    piers, wall, slabs, towers, vaults = np.split(stone[4], [175892, 243872, 243896, 503878])
    # The two flat soffits above the openings need independent UVs per side.
    shell = np.vstack((vaults, slabs))
    top = np.vstack((wall, towers))
    trim, caps, blocks = np.split(dressed[4] + border, [40748, 154020])

    # Towers have split vertices along material and UV boundaries. Weld only
    # bit-identical positions there to keep seams together through reduction.
    _, first, inverse = np.unique(position.view('V12').ravel(), return_index=True,
                                  return_inverse=True)
    welded = first[inverse.ravel()][np.vstack((top, caps))]
    batches = [np.vstack((piers, trim)), welded, blocks]
    payload = [np.array([len(position), *(f.size for f in batches)], '<u4').tobytes(),
               position.astype('<f4', copy=False).tobytes(),
               color[:, 0].astype('<f4', copy=False).tobytes()]
    payload += [f.astype('<u4', copy=False).tobytes() for f in batches]
    out = subprocess.run(['node', '--input-type=commonjs', '-e', _SIMPLIFY], input=b''.join(payload),
                         stdout=subprocess.PIPE, check=True)
    faces = np.vstack((np.frombuffer(out.stdout, '<u4').reshape(-1, 3), shell))
    # Remove faces that collapse to a line on the same 16-bit grid used
    # by both draws. A shared grid prevents hairline cracks at seams.
    bounds = (position.min(axis=0), np.ptp(position, axis=0))
    step = bounds[1] / 65535
    grid = np.rint((position - bounds[0]) / step).astype('i8')
    a, b, c = grid[faces].transpose(1, 0, 2)
    faces = faces[np.any(np.cross(b-a, c-a), axis=1)]
    if not 100000 <= len(faces) <= 170000:
        raise ValueError(f'Unexpected DoubleGates preview triangle count {len(faces)}')

    # Give boundary faces the material of the majority of their vertices.
    # The weighted face sum smooths tiny bevels without losing stone courses.
    dressed_faces = (faces >= border).sum(axis=1) >= 2
    for part, indices in ((stone, faces[~dressed_faces]), (dressed, faces[dressed_faces])):
        a, b, c = grid[indices].transpose(1, 0, 2)
        area_normals = np.cross((b-a)*step, (c-a)*step)
        normals = np.zeros_like(position)
        for corners in indices.T:
            np.add.at(normals, corners, area_normals)
        normals[shell] = normal[shell]
        # Opposite faces can cancel. Fall back to a nondegenerate neighbour.
        missing = ~normals.any(axis=1)
        corners = np.flatnonzero(missing[indices])
        normals[indices.ravel()[corners]] = area_normals[corners // 3]
        normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1.e-15)
        packer.primitive(name, position, normals, color, uv, indices, part[5], bounds=bounds)
    packer.primitive(name, *parts['HeroIron'])
