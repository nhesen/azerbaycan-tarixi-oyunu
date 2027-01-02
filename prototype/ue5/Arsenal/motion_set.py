from rig import D,motion_cycles,grip_frames,local_channels
def actionset(k,rig,bones,frames):
 act=rig.animation_data.action
 for name,(duration,track) in {**motion_cycles(k,frames),'grip':(3.2,grip_frames(k))}.items():
  action=D.actions.new(name);action.use_fake_user=True;rig.animation_data.action=action
  for i,n in enumerate(bones):
   if i==0:continue
   p=rig.pose.bones[n];p.rotation_mode='QUATERNION'
   for f,ts in enumerate(track):
    loc,q,sca=local_channels(p,ts[i])
    if f and p.rotation_quaternion.dot(q)<0:q.negate()
    p.location=loc;p.rotation_quaternion=q;p.scale=sca
    for attr in ('location','rotation_quaternion','scale'):p.keyframe_insert(data_path=attr,frame=f,group=n)
  for fc in action.fcurves:
   for pt in fc.keyframe_points:pt.interpolation='LINEAR'
 rig.animation_data.action=act
