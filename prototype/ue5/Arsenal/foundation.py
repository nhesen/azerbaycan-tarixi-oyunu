# Tileable original material fields. A different grain field for each surface family.
import numpy as np,struct,zlib,os
from pathlib import Path
root=Path(__file__).parent
def write_png(p,colors):
 h,w,c=colors.shape
 def chunk(t,d):
  return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
 a=b''.join(b'\0'+row.tobytes() for row in colors)
 p.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(a,5))+chunk(b'IEND',b''))
import json
out=root/'game/Tools/SourceArt'
P=out/'materials.json'
mats=json.loads(P.read_text())[:56];assert len(mats)==56
rng=np.random.default_rng(174277)
clip=lambda x:np.clip(x,0,1)
def sample(w,h):
 a=rng.normal(size=(N,N))
 p=np.fft.ifft2(np.fft.fft2(a)*np.exp(-16*((fy*h)**2+(fx*w)**2))).real
 return (p-p.mean())/p.std()
def ink(n):
 global N,fx,fy
 N=1024 if n in [0,3] else 512
 fx=np.fft.fftfreq(N)[None];fy=fx.T
 y,x=np.mgrid[0:N,0:N]*np.pi*2/N
 h=sample(.42,.42);m=sample(3,3);g=sample(12,12);l=sample(36,28)
 brush=sample(15,.5)
 # scattered clusters of abraded finish
 scratch=np.zeros((N,N))
 for j in range(N//2):
  ax,ay=rng.integers(0,N,2);phi=rng.normal(0,.55) if j%4 else rng.uniform(0,3.14)
  dx,dy=np.cos(phi),np.sin(phi);length=int(rng.uniform(8,N*.09))
  for k in range(1+(j%5==1)*4):
   a=np.arange(length//(1+k//2));t=rng.normal(0,2.5)
   ix=ax+a*dx+t*dy;iy=ay+a*dy-t*dx+.3*np.sin(a*.24)
   c=(.15+rng.random()*.84)*np.sin(3.141*a/len(a))**.4
   np.maximum.at(scratch,(iy.astype(int)%N,ix.astype(int)%N),c)
 wear=clip(sample(9,.47)-1.97)*clip(.53+m*.25)+clip(sample(.6,7)-2.43)
 wear=np.minimum(1,wear+scratch)
 tint=np.array([(134,141,150),(112,117,123),(218,221,222),(169,94,51),(173,120,112),(84,85,85),(111,92,75),(138,136,108),(68,69,70),(240,232,209)][n])
 v=1+.039*h+.045*m+.053*g+.047*l+.038*brush+.65*wear
 rough=[.38,.49,.30,.395,.44,.66,.53,.82,.72,.55][n]+.038*h+.036*m+.029*g+.026*l-.12*wear
 metal=[.87,.72,.94,.012,.033,0,0,0,.01,.14][n]+0*x
 height=.028*h+.023*brush+.05*m+.025*g-.095*wear
 if n==3:
  warp=2.9*sample(138,75)+.71*sample(72,20)+.13*sample(43,4)
  rings=(.5+.5*np.cos(19*y+warp*2.4+1.35*np.sin(3*y+x)))**5
  sy=(np.arange(N)[:,None]+warp*9).astype(int)%N
  grain=sample(41,.74)[sy,np.arange(N)]
  pores=clip(sample(6,.65)-1.15)
  v=.96+.077*g+.092*l+.053*h+.105*grain+.094*np.cos(8*y+warp*1.1)-.23*rings-.23*pores+.32*wear
  height=.028*h+.044*grain-.017*rings-.075*pores-.084*wear
  rough+=.036*pores+.027*grain
 if n==4:v=1+.08*sample(9,2)+.065*g+.058*m+.073*h+.37*wear
 if n in (6,8):
  folds=clip(1.-np.abs(sample(5,4))*3.2)
  v=.96+.087*h+.072*m+.09*g+.046*l+.063*sample(.95,.91)-.14*folds+.42*wear
  height=.098*h+.062*sample(.85,.9)+.098*m-.115*folds-.1*wear
 if n in (7,9):
  thread=np.cos(76*x+9*y)*np.cos(81*y-10*x)+.41*np.sin(140*y-17*x)
  v=.945+.09*h+.047*m+.061*g+.16*thread
  height=.185*thread+.064*h
 val=v.clip(.39,1.7)[...,None]*tint/255
 if n==3:val[:,:,1:]*=(.99+.31*(v-1))[...,None]
 gx,gy=[(np.roll(height,1,i)-np.roll(height,-1,i)) for i in (1,0)]
 z=np.stack([gx,-gy,np.ones_like(x)],2);z=z/np.linalg.norm(z,axis=2)[...,None]
 p=dict(normal_scale=1.,r=1.,m=1.)
 for suffix,a in [('base',val),('normal',z*.5+.5),('orm',np.stack([1-.085*clip(1-v),rough,metal],2))]:
  p[suffix]='a3_%02d_%s.png'%(n,suffix);write_png(out/p[suffix],np.rint(255*clip(a)).astype('u1'))
 mats.append(p);print('OK',n,flush=True)
for n in range(10):ink(n)
P.write_text(json.dumps(mats,indent=2)+'\n')

