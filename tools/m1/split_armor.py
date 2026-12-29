"""Blender 4.3, run with rider.blend open and --python split_armor.py.
Keep source UVs. Shared materials are taken from rider.glb at runtime.
The six original objects and textures in rider.blend are never saved over.
"""
import bpy
import bmesh
from mathutils import Vector
from pathlib import Path

source = Path(bpy.data.filepath)
assert source.name == 'rider.blend'
dst = source.parent.parent / "armor.glb"

def v(x, y, z):
    # Godot to Blender
    return Vector((x, -z, y))

# Elbow and wrist positions in source space. Local -Y in Godot points down a limb.
parts = {
    "Cuirass": (v(0,0,0), v(0,-1,0)),
    "UpperL": (v(-.228,.525,-.044),v(-.275,.274,-.154)),
    "UpperR": (v(.229,.525,-.044),v(.296,.281,-.125)),
    "BracerL": (v(-.275,.274,-.154),v(-.198,.295,-.465)),
    "BracerR": (v(.296,.281,-.125),v(.366,.459,-.40)),
    "GloveL": (v(-.198,.295,-.465),v(-.198,-.705,-.465)),
    "BladeHand": (v(.366,.459,-.40),v(.366,-.541,-.40)),
    "Sash": (v(0,0,0),v(0,-1,0)),
}
def classify(obj, center, span):
    x,y,z = center
    if obj == "Torso":
        if abs(x)>.223:
            return 'UpperR' if x>0 else 'UpperL'
        return 'Cuirass'
    if obj == "Saddle_coat":
        return "Sash" if abs(x)<.08 and z>0 else ""
    if obj == "Rein_arm":
        return 'GloveL' if y>.412 else 'BracerL'
    return 'BladeHand' if y>.348 or z>.505 else 'BracerR'

def label(obj):
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.index_update()
    lut={}
    remaining=set(bm.verts)
    while remaining:
        first=remaining.pop()
        island=[first]
        for vert in island:
            for edge in vert.link_edges:
                nxt=edge.other_vert(vert)
                if nxt in remaining:
                    remaining.remove(nxt)
                    island.append(nxt)
        pts=[obj.matrix_world @ vert.co for vert in island]
        lo=Vector([min(p[i] for p in pts) for i in range(3)])
        hi=Vector([max(p[i] for p in pts) for i in range(3)])
        kind=classify(obj.name,(lo+hi)*.5,hi-lo)
        for vert in island:
            lut[vert.index]=kind
    bm.free()
    return lut

bpy.ops.object.select_all(action='DESELECT')
for name in ('Torso','Rein_arm','Sword_arm','Saddle_coat'):
    original=bpy.data.objects[name]
    labels=label(original)
    for key in sorted(set(labels.values())-{""}):
        bm=bmesh.new()
        bm.from_mesh(original.data)
        bm.verts.index_update()
        bmesh.ops.delete(bm,geom=[vert for vert in bm.verts if labels[vert.index]!=key],context='VERTS')
        origin,end=parts[key]
        rot=(end-origin).rotation_difference(v(0,-1,0))
        for vert in bm.verts:
            local=rot@(original.matrix_world@vert.co-origin)
            if key.startswith(('Bracer','Upper')):
                local.z*=(.287 if key.startswith('Bracer') else .308)/(end-origin).length
            if key=='BladeHand' and local.z<.06 and local.y>0.012:
                # Taper the finger ends, varying the bend across the grip.
                local.y-=.13*abs(local.z)
                local.x-=.12*max(0,local.y-.016)
            vert.co=local
        mesh=original.data.copy()
        bm.to_mesh(mesh)
        bm.free()
        obj=bpy.data.objects.new(key,mesh)
        bpy.context.collection.objects.link(obj)
        obj.select_set(True)
for m in bpy.data.materials:
    m.use_nodes=False
bpy.ops.export_scene.gltf(filepath=str(dst), use_selection=True, export_format='GLB',
    export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',
    export_animations=False,export_image_format='NONE')
