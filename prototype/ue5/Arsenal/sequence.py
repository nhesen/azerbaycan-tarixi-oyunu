"""Record QGM + QAN previews from the project. Cadence is the source sampling rate."""
import wave,subprocess as sp,sys
from cinema import *
k=sys.argv[1];assert k in ['akm','rpk']
model=init(k)
schedule=[('idle',36,4 if k=='akm' else 5,'Detal'),('idle',24,0,'Duruş'),('walk',32,0,'Yeriş'),('run',22,0,'Qaçış'),('reload',96,0 if k=='akm' else 7,'Daraq dəyişmə'),('switch',26,0,'Dəyişmə')]
total=sum(q[1] for q in schedule)
with wave.open(str(work/(k+'.wav'))) as a, wave.open(k+'.wav','wb') as b:
 b.setparams(a.getparams());assert a.getframerate()==44100
 silence=bytes(1470*a.getnchannels()*a.getsampwidth())
 b.writeframes(silence*114);b.writeframes(a.readframes(a.getnframes()));b.writeframes(silence*26)
faces='/usr/share/fonts/truetype/dejavu/DejaVuSans'
fx=['vflip','scale=1280:720:flags=lanczos','drawbox=x=26:y=26:w=310:h=50:color=0x111817@0.82:t=fill','drawbox=x=26:y=26:w=4:h=50:color=0xdbaa67:t=fill',
 f"drawtext=fontfile={faces}-Bold.ttf:text='{k.upper()}':fontcolor=0xf8d09b:fontsize=22:x=47:y=41",
 f"drawtext=fontfile={faces}.ttf:text='QALA QAPISI   /   QGM   05':fontcolor=white@0.8:fontsize=14:x=w-tw-30:y=h-th-26:shadowcolor=black@0.85:shadowx=1:shadowy=1"]
i=0
for clip,n,side,label in schedule:
 fx.append(f"drawtext=fontfile={faces}.ttf:text='{label}':fontcolor=white:fontsize=20:x=134:y=40:enable='between(n,{i},{i+n-1})'")
 i+=n
cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-filter_threads','1','-vf',','.join(fx),'-c:v','libx264','-threads','2','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',k+'.mp4']
pr=sp.Popen(cmd,stdin=sp.PIPE)
start=time.time()
for index,(clip,n,side,label) in enumerate(schedule):
 for i in range(n):
  # Ease the step phase at each inspection transition, keep startup and end at rest.
  f=i
  if clip in ['walk','run']:
   tr=model[1][clip]
   blend=ss(min(i,n-i)/6)
   tr[i]=model[1]['idle'][0]*(1-blend)+blend*tr[i]
  if index==1:f=n-i
  pix=draw(model,clip,f,side,ss(i/(n-1)))
  pr.stdin.write(pix)
  if not i%20:print(k,label,i,time.time()-start,flush=True)
pr.stdin.close();assert pr.wait()==0
print('OK',k,total,time.time()-start,flush=True)

