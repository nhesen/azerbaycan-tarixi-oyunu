import bpy as b,numpy as np,struct,math,json,os
from mathutils import Vector
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
src=Path('../ue5dev/QalaQapisi/Tools/SourceArt').resolve()
meta=json.loads((src/'materials.json').read_text())
materials={}
def mat(mid):
 if mid in materials:return materials[mid]
 q=meta[mid];m=b.data.materials.new('PBR'+str(mid));m.use_nodes=True
 nodes=m.node_tree.nodes;link=m.node_tree.links.new
 bs=nodes['Principled BSDF'];v=nodes.new('ShaderNodeVertexColor');v.layer_name='VC'
 color=v.outputs[0]
 def tex(key):
  t=nodes.new('ShaderNodeTexImage'); t.image=b.data.images.load(str(src/q[key]),check_existing=True)
  if key!='base':t.image.colorspace_settings.name='Non-Color'
  return t.outputs[0]
 if q['base']:
  mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;link(tex('base'),mix.inputs[1]);link(color,mix.inputs[2]);color=mix.outputs[0]
 link(color,bs.inputs['Base Color'])
 if q['normal']:
  normal=nodes.new('ShaderNodeNormalMap');link(tex('normal'),normal.inputs['Color']);link(normal.outputs[0],bs.inputs['Normal'])
 if q['orm']:
  split=nodes.new('ShaderNodeSeparateColor');link(tex('orm'),split.inputs[0])
  for ch,factor,key in [(1,'r','Roughness'),(2,'m','Metallic')]:
   mul=nodes.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=q[factor];link(split.outputs[ch],mul.inputs[0]);link(mul.outputs[0],bs.inputs[key])
 else:
  bs.inputs['Roughness'].default_value=q['r'];bs.inputs['Metallic'].default_value=q['m']
 materials[mid]=m;return m
with open('posed.bin','rb')as file:
 while 1:
  header=file.read(32)
  if not header:break
  mid,n,ni,kind,x,y,z,yaw=struct.unpack('<iiii4f',header)
  raw=np.fromfile(file,dtype=[('v','f4',(12,)),('c','u1',(4,))],count=n)
  idx=np.fromfile(file,dtype=np.int32,count=ni)
  v=raw['v'];co=v[:,[1,0,2]]*.01;norm=v[:,[4,3,5]]
  me=b.data.meshes.new('Qala');me.vertices.add(n);me.loops.add(ni);me.polygons.add(ni//3)
  me.vertices.foreach_set('co',co.ravel());me.loops.foreach_set('vertex_index',idx)
  me.polygons.foreach_set('loop_start',np.arange(0,ni,3,dtype='i4'));me.update(calc_edges=True)
  layer=me.uv_layers.new();uv=v[idx,10:12];uv[:,1]=1.-uv[:,1];layer.data.foreach_set('uv',uv.ravel())
  colors=me.color_attributes.new(name='VC',type='FLOAT_COLOR',domain='POINT');colors.data.foreach_set('color',(raw['c'].astype('f4')/255).ravel())
  me.polygons.foreach_set('use_smooth',np.ones(ni//3,dtype=bool))
  me.normals_split_custom_set_from_vertices(norm.tolist())
  obj=b.data.objects.new(['Horse','Player','Guard','Yard'][kind],me);s.collection.objects.link(obj)
  obj.location=(y,x,z);obj.rotation_euler[2]=-yaw
  me.materials.append(mat(mid))
print('Built',len(s.objects),flush=True)
cam=b.data.cameras.new('Camera');c=b.data.objects.new('Camera',cam);s.collection.objects.link(c);s.camera=c
c.location=(1.04,-12.95,1.57);target=Vector((-1.65,0,2.76))
c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler()
cam.lens=25.7
s.world=b.data.worlds.new('Outdoor');s.world.use_nodes=True;w=s.world.node_tree
sky=w.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_disc=False;sky.sun_elevation=math.radians(38); sky.sun_rotation=math.radians(145);sky.air_density=1.5;sky.dust_density=.6
w.links.new(sky.outputs[0],w.nodes['Background'].inputs[0]);w.nodes['Background'].inputs[1].default_value=.19
li=b.data.lights.new('Sun','SUN');li.energy=6;li.color=(1,.85,.64);li.angle=.025;sun=b.data.objects.new('Sun',li);s.collection.objects.link(sun);sun.rotation_euler=Vector((.463,.637,-.616)).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.samples=int(os.getenv('SAMPLES','1'));s.cycles.max_bounces=3;s.cycles.use_denoising=False;s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=1;s.cycles.sample_clamp_indirect=4
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=int(os.getenv('PCT','40'))
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
s.render.filepath=str(Path(os.getenv('OUT','test.jpg')).resolve())
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=0
b.ops.render.render(write_still=True)
