"""Pose-space leather and two-joint curls for Qala's original inspection gloves.
All channels are palette-space transforms. This keeps the same weighted motion
in a Blender armature, an exported skin and the 64-entry Qala palette.
"""
import numpy as np
from math import sin,cos,pi
from mathutils import Matrix as M, Vector as V

def ramp(x,a,b):
    s=max(0.,min(1.,(x-a)/(b-a)))
    return s*s*s*(s*(s*6-15)+10)
def bend(p,a,rock=0.):
    return M.Translation(p) @ M.Rotation(a,4,'Z') @ M.Rotation(rock,4,'Y') @ M.Translation(-p)
def pressure(p,t):
    # The leather crests flatten and spread at the sides. Lining is
    # anchored near the point of contact. No change to the prop itself.
    return M.Translation(p) @ M.Diagonal(V((1-.163*t,1-.152*t,1+.041*t,1.))) @ M.Translation(-p)

def parameter(pos,points):
    # Closest position on the centre curve of the sewn finger.
    q=np.array(points,'f8')
    u=q[1:]-q[:-1]
    a=pos[:,None,:]-q[None,:-1,:]
    fraction=np.clip((a*u).sum(2)/(u*u).sum(1),0.,1.)
    d=a-fraction[:,:,None]*u
    idx=np.argmin((d*d).sum(2),axis=1)
    row=np.arange(len(pos))
    t=idx+fraction[row,idx]
    return t,d[row,idx],u[idx]

class Hand:
    def __init__(self,xyz,info,bones,k):
        self.k=k
        self.parts=[];self.weights={}
        for side,j,beg,end,ctrl,outer in info:
            left=side==4;tag='L' if left else 'R'
            name=['Index','Middle','Ring','Little','Thumb'][j]
            mcp=j+6 if left else len(bones)
            if not left:bones.append(name+'.base.R')
            pip=len(bones)
            bones.extend([name+'.mid.'+tag,name+'.end.'+tag,name+'.fold.'+tag,name+'.pad.'+tag])
            points=[V(q) for q in ctrl]
            self.parts.append((side,j,mcp,pip,points))
            pos=xyz[beg:end]
            t,rad,along=parameter(pos,ctrl)
            def ease(lo,hi):
                s=np.clip((t-lo)/(hi-lo),0,1)
                return s*s*(3-2*s)
            a=ease(.61,1.49)
            b=ease(1.94,2.96)
            # The panel and stitches follow the skin field, not rigid rings.
            out=np.column_stack([along[:,1],-along[:,0],np.zeros(len(t))])
            if left:out=-out
            if j==4:out=-out
            out/=np.maximum(np.linalg.norm(out,axis=1)[:,None],.000001)
            facing=np.clip((rad*out).sum(1)/.009,-1,1)
            outside=np.clip(.53+.57*facing,.02,1.)
            ridges=.77+.23*np.sin((t-.13)*5.1+j*.41)**2
            pad=(.13+.84*outside)*ridges*(.6+.4*ease(2.3,3.81))
            pad*=1.-.6*ease(3.89,4.)
            fold=(.11+.83*outside)*ridges*(.77+.23*np.cos(t*8.3))
            f=(1.-a);s=(a-b);h=b
            wt=np.stack((f,s*(1-fold),h*(1-pad),s*fold,h*pad),1)
            for offset,row in enumerate(wt):
                pairs=[(i,float(w)) for i,w in zip((mcp,pip,pip+1,pip+2,pip+3),row) if w>.0003]
                total=sum(v for _,v in pairs)
                self.weights[beg+offset]=[(i,w/total) for i,w in pairs]
    def sample(self,frame,base,demo=False):
        x=min(frame,96-frame)
        pose=list(base);rpk=self.k=='rpk'
        for side,j,mcp,pip,ctrl in self.parts:
            left=side==4;thumb=j==4
            if not left:pose.append(base[5])
            assert len(pose)==pip
            # Delayed joint response and a short settling motion differ by digit.
            tau=(0.,1.65,3.55,5.12,2.4)[j]
            if demo:
                def flex(lag):
                    start=(1 if left else 43)+tau+lag
                    stop=(25 if left else 66)+(5.12-tau)*1.15+lag*.55
                    return ramp(frame,start,start+10.5)*(1.-ramp(frame,stop,stop+12.75))
                a,b,c=flex(0),flex(.98),flex(2.15)
                press=1.-flex(-.8)
            elif left:
                def opening(lag):
                    return ramp(x,5.1+tau*.41+lag,10.32+tau*.4+lag)*(1-ramp(x,14.35+tau*.36+lag,20.7+tau*.26+lag))
                a,b,c=opening(0),opening(.59),opening(1.05)
                press=1.-opening(-.47)
            else:
                # The supporting hand stays on the prop while the fingers
                # change pressure at different times during the weight transfer.
                a=(ramp(frame,4+tau,13+tau)*(1-ramp(frame,31+tau,48+tau))+
                   ramp(frame,49+tau,63+tau)*(1-ramp(frame,72+tau,86+tau)))
                a*=.178 if j else .245
                b=a*(.86+.11*cos(frame*.23+tau));c=b*.82
                press=1.-a*1.77
            sgn=(1 if left else -1)*(-1 if thumb else 1)
            if left:
                span=[.77,.94,1.05,1.11,.55][j]*(.96 if rpk else 1.)
                f0,f1,f2=(.16,.35,.39) if demo else (.25,.39,.44)
            else:
                span=[.79,.38,1.03,1.08,.61][j]
                f0,f1,f2=(.145,.395,.485) if demo else (.115,.274,.304)
            roll=(j-1.6)*.017 if not thumb else .048
            origin=base[mcp] if left else base[5]
            # Allow a larger fan around the RPK drum without changing the palm.
            if left and not demo:
                spread=ramp(x,1.1,16)
                dz=[4.26,-.45,.31,-1.89,0.][j] if rpk else [.36,0.,.16,-3.28,0.][j]
                if not rpk and j<4:
                    # Separate the two raised leather welts as the wrist returns.
                    dz+=(.1 if j<2 else -.22)*ramp(frame,84,86)*(1.-ramp(frame,87,89))
                origin=origin @ M.Translation((0.,0.,.001*spread*dz))
                if rpk and j==0:
                    # Maintain fingertip clearance between quaternion keys on the moving drum.
                    lift=ramp(x,21,30)
                    origin=M.Translation(base[2].to_3x3() @ V((.00049,-.00012,.00044))*lift) @ origin
            first=origin @ bend(ctrl[0],a*sgn*f0*span,roll*a)
            second=first @ bend(ctrl[1],b*sgn*f1*span,-b*roll*.38)
            end=second @ bend(ctrl[2].lerp(ctrl[3],.47),c*sgn*f2*span,c*.024*(j-1.5))
            pose[mcp]=first
            contact=(.88+.1*sin(j*2.1+1.3)) if j else .78
            if not left and j==0:contact=.42
            press*=contact
            if not demo:
                press*=1.-.24*ramp(x,21,34)*(1.-ramp(x,38,46))
            padpoint=ctrl[3].lerp(ctrl[4],.32)
            mid=ctrl[1].lerp(ctrl[2],.61)
            pose.extend([second,end,second @ pressure(mid,press),end @ pressure(padpoint,press)])
        return pose
