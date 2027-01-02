"""Tileable material fields for the AKM and RPK inspection hands."""
import numpy as np
N=1024
y,x=np.mgrid[0:N,0:N].astype('f')
a=np.fromfile('cache/mat5.bin','u1').reshape(N,N,4).astype('f')
b=np.fromfile('cache/mat6.bin','u1').reshape(N,N,4).astype('f')
rnd=np.random.default_rng(19142)
def noise(scale):
 t=rnd.standard_normal((scale,scale)).astype('f')
 u=x*(scale/N);v=y*(scale/N);ix=u.astype(int);iy=v.astype(int);u-=ix;v-=iy
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (1-v)*((1-u)*t[iy,ix]+u*t[iy,(ix+1)%scale])+v*((1-u)*t[(iy+1)%scale,ix]+u*t[(iy+1)%scale,(ix+1)%scale])
def normal(z):
 return [(np.roll(z,1,i)-np.roll(z,-1,i))*.5 for i in (1,0)]
def maps(rgb,du,dv,ao,r):
 length=np.sqrt(du*du+dv*dv+1)
 out=np.empty((N,N,9),'f')
 out[:,:,:3]=rgb;out[:,:,3]=127.5*(1+du/length);out[:,:,4]=127.5*(1-dv/length);out[:,:,5]=127.5*(1+1/length)
 out[:,:,6]=ao*255;out[:,:,7]=255*r;out[:,:,8]=0
 return np.clip(out+.5,0,255).astype('u1')
def gloves():
 large=noise(5);fine=noise(81);grain=noise(442);micro=noise(1024)
 # Shallow branching break lines between the pebbles in the leather.
 fold=np.exp(-abs(1.3*noise(11)+.25*noise(33)+.09*noise(98))*19)*np.clip(.73+.48*large,0,1)
 split=np.exp(-abs(1.08*noise(27)+.32*fine+.18*grain)*10)
 pits=np.clip(.7*grain+.25*fine-1.24,0,1)
 edge=(a[:,:,0]-25)*.014+(b[:,:,0]-44)*.005
 du,dv=normal(.067*grain-.45*fold-.16*split-.12*pits+.018*micro)
 light=1+edge+.037*large-.22*fold-.085*split+.046*fine+.04*micro-.26*pits
 yield 'hide',maps(light[:,:,None]*[116,101,84],du+(a[:,:,2]-128)*.008+(b[:,:,2]-128)*.005,dv-(a[:,:,3]-128)*.008-(b[:,:,3]-128)*.005,1-.31*fold-.145*split-.14*pits,.481+.17*fold+.06*split+.032*micro+.032*large+.0016*(b[:,:,1]-122)-.25*edge)
 # Two-over-one twill with a slightly irregular yarn pitch. Distinguish the
 # raised threads from the flattened lines worn by the sleeve.
 u=(x+.47*fine+1.6*large+.14*grain)*176/N;v=(y+.47*noise(79)+1.3*noise(6))*192/N
 weft=np.cos(2*np.pi*v);warp=np.cos(2*np.pi*u)
 over=np.clip(.5+1.27*np.sin(2*np.pi*(v-u)*.5),0,1)
 thread=weft*(1-over)+warp*over
 dyestreak=noise(17)*.03+(rnd.standard_normal(N)[np.newaxis,:]+rnd.standard_normal(N)[:,None])*.023
 light=1.+.112*thread+.069*micro+.049*fine+.039*large+dyestreak
 du,dv=normal(.13*thread+.042*micro+.054*fine)
 yield 'cloth',maps(light[:,:,None]*[153,145,117],du,dv,.943+.057*thread,.775+.073*micro+.06*large+.032*thread)
 nap=np.sin(2*np.pi*(748*x+184*y)/N+grain+.53*large)
 roughgrain=.066*grain+.087*micro+.057*fine+.047*large
 fiber=np.clip((micro+1.43*nap-2.6)*.65,0,1)
 du,dv=normal(.073*micro+.045*grain+.041*nap+.055*noise(148))
 yield 'suede',maps((1.+roughgrain+.19*fiber-.09*split)[:,:,None]*[104,99,93],du,dv,.97-.155*split+.023*grain,.702+.071*grain+.049*large+.029*nap)

