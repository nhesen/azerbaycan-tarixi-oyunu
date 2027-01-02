import bmesh
def clean_lod(me):
    """Discard 2-face shells collapsed to a plane, before glTF validation."""
    bm=bmesh.new()
    bm.from_mesh(me)
    try:
        bad=[v for v in bm.verts if len(v.link_faces)==2 and len(v.link_edges)==2 and set(v.link_faces[0].verts)==set(v.link_faces[1].verts)]
        verts={a for v in bad for a in v.link_faces[0].verts}
        if verts:
            assert all(len(v.link_faces)==2 and len(v.link_edges)==2 for v in verts)
            bmesh.ops.delete(bm,geom=list(verts),context='VERTS')
            bm.to_mesh(me)
            me.update()
        print('cleaned shells',len(verts)//3,'validate',me.validate(),flush=True)
    finally:
        bm.free()
