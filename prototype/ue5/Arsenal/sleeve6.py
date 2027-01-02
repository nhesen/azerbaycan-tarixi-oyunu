"""Qala first-person sleeve skin. Coordinates are the artist's metre-space bind.
The cuff follows the wrist. Separate forearm and upper sleeve controls retain
the cut of the leather and allow the rolled canvas to bend around the elbow.
"""
from math import pi,sin,cos,sqrt
import numpy as np
from mathutils import Vector as V, Matrix as M, Euler

def smooth(x):
    x=np.clip(x,0.,1.)
    return x*x*(3.-2.*x)

def _rest(side,k):
    left=side==4
    if left:
        y=.039 if k=='akm' else .0395
        origin=np.array([-.050,y,-.011])
        direction=np.array([-.53,.396,-.79])
        bend=np.array([.49,.38,-.064])
        neutral=(Euler((.028,-.043,-.06),'XYZ').to_matrix() @ M(((0,0,1),(-1,0,0),(0,-1,0)))).to_quaternion()
    else:
        origin=np.array([-.050,-.0335,-.016])
        direction=np.array([-1.,-.53,-.38])
        bend=np.zeros(3)
        neutral=Euler((0.,-.22,0.),'XYZ').to_quaternion()
    direction/=np.linalg.norm(direction)
    u=np.cross(direction,[0.,1.,0.]);u/=np.linalg.norm(u)
    v=np.cross(direction,u)*(-1 if left else 1)
    return origin,direction,u,v,bend,neutral

def _straighten(points,origin,axis,u,v,bend):
    # Undo the inspection pose's fixed cloth bend before applying a live
    # elbow rotation. Recover axial position by local normal projection.
    rel=points-origin
    t=rel@axis
    for _ in range(6):
        dist=np.maximum(t-.183,0.)
        arc=np.minimum(dist/.132,1.)
        along=np.where(dist<.132,.5*arc*dist,dist-.066)
        radial=(rel-axis*t[:,None]-along[:,None]*bend
                -np.maximum(t-.09,0.)[:,None]*v*.095
                -np.maximum(t-.162,0.)[:,None]*u*.041)
        tangent=axis+arc[:,None]*bend
        t+=np.sum(radial*tangent,axis=1)/np.sum(tangent*tangent,axis=1)
    # Inverse minimal rotation from the local tangent to the resting axis.
    tangent/=np.linalg.norm(tangent,axis=1)[:,None]
    rotor=np.cross(tangent,axis)
    q=np.cross(rotor,radial)
    radial+=q+np.cross(rotor,q)/(1.+tangent@axis)[:,None]
    radial-=np.outer(radial@axis,axis)
    return t,radial

def _unit(vec):
    return vec.normalized()

def _joint(q,pivot,location):
    m=q.to_matrix().to_4x4()
    m.translation=location-q@pivot
    return m

def bind_sleeves(xyz,ids,bones,k):
    """Reshape only the canvas in xyz and return sparse normalized weights.
    Bone IDs are allocated after the caller's grip and finger controls.
    """
    weights={}
    controls=[]
    pivots={}
    if k not in ('akm','rpk'):
        return {},lambda f,base:[]
    ids=np.asarray(ids)
    for side in (4,5):
        left=side==4
        suffix='L' if left else 'R'
        i=len(bones)
        bones.extend(['Forearm.'+suffix,'UpperArm.'+suffix])
        origin,axis,u,v,bend,neutral=_rest(side,k)
        # Spatial selection only. The forearm starts beyond the strap.
        same=np.flatnonzero(ids==side)
        candidates=same[((xyz[same]-origin)@axis)>.036]
        t,radial=_straighten(xyz[candidates],origin,axis,u,v,bend)
        pivot=.044
        length=.252 if left else .225
        elbow=pivot+length
        upper=.471 if left else .281
        fore=smooth((t-.043)/.095)
        joint=smooth((t-(elbow-.083))/.167)
        # Bias the broader extensor mass toward the elbow and preserve a
        # shallow ring of loose fabric over the compressed side of the joint.
        r=np.linalg.norm(radial,axis=1)
        a=np.arctan2(radial@v,radial@u)
        belly=np.exp(-((t-.195)/.075)**2)
        crease=np.exp(-((t-elbow)/.057)**2)
        fullness=(1.+.058*belly*(1.+.48*np.sin(a-.62)) + .15*crease
                  +.046*crease*np.cos((t-elbow)*171.+1.1*np.sin(2*a)))
        xt=t+(.280*smooth((t-.373)/.293) if left else .011*smooth((t-.402)/.089))
        new=origin+xt[:,None]*axis+radial*fullness[:,None]
        factor=smooth((t-.062)/.088)
        xyz[candidates]+=factor[:,None]*(new-xyz[candidates])
        for vid,b,c in zip(candidates,fore,joint):
            if b<=1.e-6:continue
            row=[(side,1.-b),(i,b*(1.-c)),(i+1,b*c)]
            total=sum(a for j,a in row if a>=1.e-5)
            weights[int(vid)]=[(j,float(a/total)) for j,a in row if a>=1.e-5]
        pivots[i]=V(origin+pivot*axis)
        pivots[i+1]=V(origin+elbow*axis)
        controls.append((side,V(origin+pivot*axis),V(origin+elbow*axis),V(axis),neutral,length,upper))
    def adjust(f,base):
        pose=[]
        wave=sin(pi*f/96.)**2
        for side,pivot,elbow,axis,neutral,length,upper in controls:
            left=side==4
            hand=base[side]
            wrist=hand@pivot
            gesture=hand.to_quaternion()
            # First-person shoulder proxies stay behind the image plane.
            # The left shoulder yields slightly at the bottom of the arc.
            shoulder=V((-.438,.057,-.342) if left else (-.317,-.164,-.202))
            shoulder+=V((.011,.005,-.027) if left else (.003,-.006,-.009))*wave
            pole=V((.15,.47,-1.) if left else (.12,-.82,-1.))
            # Move the leading elbow round the large drum while the hand
            # stays on the fore-end. Relax over a broad arc on withdrawal.
            phase=min(f,96.-f)
            clearance=1.-float(smooth((phase-4.)/18.)) if left else 0.
            diff=shoulder-wrist
            d=max(.001,diff.length)
            ray=diff/d
            normal=_unit(pole-ray*pole.dot(ray))
            # Smooth the reach limit through the crossover.
            maximum=length+upper-.006
            dc=min(maximum,max(abs(length-upper)+.003,d))
            reach=(length*length+dc*dc-upper*upper)/(2.*dc)
            aim=_unit(ray*reach+normal*sqrt(max(.00001,length*length-reach*reach)))
            if left:
                support=V((-.66,.61,-.49) if k=='rpk' else (-.74,.48,-.51))
                aim=_unit(aim.lerp(support,clearance))
            joint=wrist+aim*length
            upper_axis=_unit(shoulder-joint)
            # Transport the rest orientation onto the elbow arc. A fraction
            # of wrist twist reaches the forearm and less reaches the shoulder.
            reference=(neutral@axis).rotation_difference(aim)@neutral
            driven=(gesture@axis).rotation_difference(aim)@gesture
            lower=reference.slerp(driven,.56 if left else .72)
            high=aim.rotation_difference(upper_axis)@reference.slerp(driven,.22)
            pose.extend([_joint(lower,pivot,wrist),_joint(high,elbow,joint)])
        return pose
    adjust.pivots=pivots
    return weights,adjust
