
"""Original stereo handling effects for 96-frame, 30 fps game animation.
Create six independent 3.2 s files using Python 3, SciPy and NumPy.
All sound is generated offline from stochastic friction and impact models.
"""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44_100
F=SR//30
L=96*F
folder=Path(__file__).resolve().parent
# Per-prop differences: seed, body frequency, drag, ring, extra rattles, weight
PROPS={'akm': (5148, 285, 1.09, 1.02,5,1.07),
       'ak74':(7099, 440, 0.83, 0.44,3,0.86),
       'ppsh':(6412, 193, 1.23, 1.16,9,1.24),
       'rpk': (2926, 216, 1.17, 0.84,7,1.16),
       'svd': (9843, 349, 0.94, 0.79,4,0.95),
       'pm':  (1383, 554, 0.66, 0.67,2,0.69)}

def rms(x):return np.sqrt(np.mean(x**2)+1e-19)
def normalize(x):return x/rms(x)
def filt(x,lo,hi,order=2):
    return signal.sosfilt(signal.butter(order,[lo,min(hi,19_900)],'bandpass',fs=SR,output='sos'),x,axis=0)
def modulate(rng,n,f):
    N=max(int(n/SR*f)+1,4)
    return np.interp(np.arange(n),np.linspace(0,n,N),rng.normal(0,1,N))
def synth(name):
    seed,body,drag,ring,number,weight=PROPS[name]
    rnd=np.random.default_rng(seed);U=rnd.uniform
    track=np.zeros((L,2),dtype=np.float64)
    def noise(n,lo,hi,order=2):
        return normalize(filt(rnd.standard_normal(n+1200),lo,hi,order)[1200:])
    def event(frame,sound,gain,pan=0):
        p=np.broadcast_to(np.asarray(pan),len(sound))
        # Angled close microphone pair. Fractional sample interaural delay.
        t=np.arange(len(sound));start=round(frame*F)
        for ch,side in enumerate([-1.,1.]):
            y=np.interp(t+side*6.7*p,t,sound,left=0.,right=0.)
            y*=gain*np.sqrt(.5+.5*side*p)
            end=min(L,start+len(y))
            track[start:end,ch]+=y[:end-start]
    def cloth(first,last,gain,pan,part='cloth'):
        n=round((last-first)*F)
        t=np.linspace(0,1,n)
        amp=np.sin(np.pi*t)**1.36
        speed=(1+.32*np.sin(2*np.pi*t+U(0,6.28)))*np.exp(.24*modulate(rnd,n,20))
        # Skin of the cloth, thread scrape, low puff from hand movement.
        puff=noise(n,72,285)
        bodywash=noise(n,275,1570)
        thread=noise(n,1950,5950)
        fine=noise(n,4960,12410)
        grains=modulate(rnd,n,176)
        if part=='cloth':
            sig=.47*puff+.64*bodywash+.32*thread+.17*fine
            sig+=.28*noise(n,920,3300)*grains
        else:
            sig=.29*puff+.43*bodywash+.57*thread+.33*fine
            sig+=(.38*noise(n,1530,4720)+.15*fine)*grains
        event(first,sig*amp*speed,gain*(.72+.22*weight),pan[0]+(pan[1]-pan[0])*t)
    # Contact profiles. The broadband excitation and randomized partials
    # naturally decay faster at higher frequencies. No tuned oscillator.
    family=np.array([1,1.61,2.39,3.43,4.96,6.1,7.2,8.9,11.22,13.32,17.2,21.3,26.4])*U(.94,1.05,13)
    def impact(frame,gain,pan,kind='metal',size=1):
        sharp=kind=='snap';solid=kind=='pad'
        n=int(SR*(.094 if solid else .168));t=np.arange(n)/SR
        hard=(.22 if solid else 1.18 if sharp else 1.)
        center=body*size*(1.55 if sharp else .86 if solid else 1)
        # The first edge is broad and very short. It excites resonances in
        # both the large shell and smaller moving surfaces.
        impulse=noise(n,930*size,14140)*np.exp(-t/.0011)
        low=noise(n,74,296)*np.exp(-t/.017)
        shell=noise(n,center*.68,center*2.6)*np.exp(-t/.010)
        click=noise(n,1650,7990)*np.exp(-t/.0043)
        dull=.29 if sharp else 1.38 if solid else 1
        out=dull*(.50*low*weight+.59*shell)+hard*(.86*click+1.71*impulse)
        # Broad uneven modal response; varying strike position per impact.
        voiced=np.zeros(n)
        for j,v in enumerate(family):
            f=center*v*U(.982,1.018)
            if f>16_900:continue
            decay=(.010+.020*ring)*U(.62,1.24)/(1+f/5100)
            freq=f*(1+.013*np.exp(-t/.002))
            phase=rnd.uniform(-.9,.9)+np.cumsum(2*np.pi*freq/SR)
            voiced+=np.sin(phase)*np.exp(-t/decay)*U(.4,1.06)*min(1.0,f/630)
        out+=(.13+.14*ring)*hard*voiced
        out*=1-np.exp(-t/.000076)
        out[-160:]*=np.linspace(1,0,160)
        event(frame,out,gain,pan)
    def chatter(frame,gain,pan,nmul=1):
        n=round(number*nmul)
        start=frame
        for j in range(n):
            start+=U(.126,.618)*1.25**(j/6)
            impact(start,gain*(.58+.56*U())*np.exp(-j/(.44*n)),pan+U(-.08,.08),'snap',U(.85,1.59))
    def scrape(first,last,gain,pan):
        n=int((last-first)*F)
        t=np.linspace(0,1,n)
        p=pan[0]+(pan[1]-pan[0])*t
        # Irregular impacts under pressure plus friction across a rough seam.
        envelope=np.sin(np.pi*t)**.86
        grit=np.maximum(.01,1+.42*modulate(rnd,n,177))
        friction=noise(n,body*1.4,1750+body*1.2)*.51+noise(n,3500,9300)*(.13+.16*ring)
        friction+=.29*noise(n,1530,3950,3)+.25*noise(n,175,580)
        friction*=envelope*grit*np.exp(.31*modulate(rnd,n,52))
        event(first,friction,gain*drag,p)
        for f in np.sort(U(.01,.95,5+number)):
            impact(first+(last-first)*f,gain*U(.24,.63),p[round(f*(n-1))],"metal",U(.68,1.3))
    # Glove enters, touches and grips.
    cloth(8.1,20.31,.081,(-.46,-.07))
    cloth(14.8,20.4,.066,(-.32,-.08),'leather')
    impact(19.985,.38,-.07,'pad')
    impact(20.4,.129,-.055,'metal',.94)
    chatter(20.72,.077,-.086,.51)
    cloth(20.2,25.2,.055,(-.026,-.092),'leather')
    impact(24.85,.205,-.04,'metal',1.08)
    impact(25.18,.382,-.025,'snap',1.03)
    # Slide, separation, and receding cloth.
    scrape(25.44,31.55,.141,(-.06,-.21))
    impact(30.96,.42,-.12,'metal',.93)
    impact(31.56,.182,-.15,'snap',1.03)
    chatter(31.52,.156,-.22,.91)
    cloth(30.41,43.46,.101,(-.13,-.6))
    cloth(36.27,43.89,.065,(-.37,-.58),'leather')
    impact(42.23,.11,-.51,'pad')
    chatter(42.16,.027,-.48,.65)
    # Return. Wider metal shells get several faint loose knocks.
    cloth(49.92,63.8,.094,(-.55,-.082))
    cloth(57.56,66.96,.076,(-.29,-.061),'leather')
    chatter(52.76,.069,-.35,.79)
    impact(61.62,.135,-.099,'pad',1.3)
    # Approach and principal loud click. The peak stays on frame 70.
    scrape(63.04,67.62,.111,(-.18,-.052))
    impact(67.09,.343,-.048,'metal',.82)
    impact(67.75,.173,-.032,'snap',.88)
    scrape(67.86,69.92,.181,(-.035,-.023))
    impact(69.84,.481,-.02,'pad',.72)
    impact(70,.832,.018,'metal',.964)
    impact(70.145,.826,.033,'snap',1.186)
    impact(70.53,.291,.032,'metal',.738)
    chatter(70.41,.234,.017,1.03)
    impact(72.08,.147,.038,'pad',1.26)
    cloth(74.02,83.38,.063,(-.029,-.16),'leather')
    cloth(76.92,92.95,.072,(-.066,-.337))
    impact(86.51,.061,-.12,'pad')
    # Additional close detail selected by material, mass and loose surfaces.
    if name=='ppsh':
        for frame,g in [(20.4,.72),(30.85,.64),(36.62,.29),(53.85,.22),(67.15,.79),(70.03,1.08)]:
            t=np.arange(round(SR*.205))/SR
            base=noise(len(t),96,240,3)*.5+noise(len(t),320,550,4)*.32+noise(len(t),730,850,4)*.12
            event(frame,base*np.exp(-t/.045),g,.03)
            impact(frame+.81,.16*g,-.18,'metal',.72)
            impact(frame+1.24,.09*g,-.16,'metal',.98)
        chatter(35.81,.147,-.36)
        chatter(57.13,.12,-.29)
    elif name=='ak74':
        for frame in (20.49,25.56,31.18,67.27,70.16):
            impact(frame,.47,-.061,'pad',1.3)
            impact(frame+.13,.214,-.065,'pad',1.9)
    elif name=='pm':
        for frame in [24.93,29.29,67.38,70.03]:
            impact(frame,.29,-.02,'snap',1.6)
        scrape(27.9,29.7,.113,(-.08,-.23))
        cloth(78.92,88.24,.052,(-.13,-.25),'leather')
    elif name=='rpk':
        chatter(33.11,.19,-.31)
        chatter(59.42,.113,-.22)
        impact(42.18,.19,-.42,'pad',.72)
        impact(70.81,.305,.02,'metal',1.28)
        impact(71.74,.248,.03,'metal',1.66)
    elif name=='svd':
        impact(25.85,.216,-.087,'snap',1.46)
        scrape(27.23,30.85,.128,(-.138,-.25))
        impact(68.93,.195,.05,'snap',1.76)
        impact(71.63,.224,.055,'snap',1.95)
    # Small early reflections, quiet diffuse return. Keep it close and dry.
    stereo=np.zeros_like(track)
    for c in range(2):
        mono=track[:,c]*.62+track[:,1-c]*.38
        irlen=int(SR*.171)
        tt=np.arange(irlen)/SR
        tail=noise(irlen,260,6350)*np.exp(-tt/.032)*(1-np.exp(-tt/.009))
        tail*=.081/np.linalg.norm(tail)
        for dt,g in [(.0046,.068),(.0087,-.076),(.0142,.062),(.0212,.054),(.031,-.044),(.045,.041)]:
            tail[round(SR*(dt+U(-.001,.001)))]+=g
        stereo[:,c]=track[:,c]+signal.fftconvolve(mono,tail)[:L]
    stereo=filt(stereo,48,16900,2)
    # Gentle peak softening preserves crest while lifting cloth details.
    ref=np.max(np.abs(stereo))
    stereo=np.tanh(2.02*stereo/ref)
    stereo[:6*F]=0
    stereo[-3*F:-F]*=np.linspace(1,0,2*F)[:,None]
    stereo[-F:]=0
    peak=np.max(np.abs(signal.resample_poly(stereo,4,1,axis=0)))
    stereo*=10**(-2.1/20)/peak
    out=folder/(name+'.wav')
    wavfile.write(out,SR,np.rint(stereo*32767).astype(np.int16))
    rate,v=wavfile.read(out)
    assert rate==44100 and v.shape==(141120,2) and v.dtype==np.int16
    assert not np.any(v[:8820]) and not np.any(v[-1470:])
    a=v.astype('float64')/32768
    true_peak=np.max(np.abs(signal.resample_poly(a,4,1,axis=0)))
    assert true_peak<.80
    print(f"{name:5}  {20*np.log10(true_peak):.2f} dBTP  {20*np.log10(rms(a)):.1f} dBFS RMS  stereo correlation {np.corrcoef(a.T)[0,1]:.2f}  peak frame {np.argmax(np.max(np.abs(a),axis=1))/F:.2f}",flush=True)
if __name__=='__main__':
    for prop in PROPS:synth(prop)

