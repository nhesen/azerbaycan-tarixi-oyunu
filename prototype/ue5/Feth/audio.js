// Short mono effects generated once. Render the impact and its resonances
// into one buffer, even when several fighters strike on the same tick.
function effects(ctx) {
  function sound(seconds, sample) {
    const clip = ctx.createBuffer(1, Math.ceil(seconds*ctx.sampleRate), ctx.sampleRate);
    const data = clip.getChannelData(0);
    let low = 0, air = 0;
    for (let i=0; i<data.length; i++) {
      const t = i/ctx.sampleRate;
      const white = Math.random()*2-1;
      low += .055*(white-low);
      air += .43*(white-air);
      data[i] = Math.min(1,t*900,(seconds-t)*60) * sample(t, low, air-low, white-air);
    }
    return clip;
  }
  const ring = (t,hz,loss) => Math.sin(Math.PI*2*hz*t) * Math.exp(-loss*t);
  return {
    sword: sound(.29, (t,b,m) => (1.5*b+.8*m)*Math.exp(-310*(t-.095)**2)),
    arrow: sound(.34, (t,b,m,h) => .29*ring(t,585-370*t,26)+.2*ring(t,1440,44)+
      .78*h*Math.exp(-57*t)+m*Math.exp(-470*(t-.085)**2)),
    block: sound(.62, (t,b,m,h) => .48*h*Math.exp(-48*t)+.28*ring(t,422,24)+
      .22*ring(t,1358,11)+.19*ring(t,2231,9)+.16*ring(t,3617,17)),
    hit: sound(.25, (t,b,m,h) => (.9*m+1.3*b+.4*h)*Math.exp(-23*t)+.52*ring(t,163-258*t,29)),
    hoof: sound(.19, (t,b,m) => .39*ring(t,164,36)+.27*ring(t,638,63)+
      .18*ring(t,1302,88)+(1.4*b+.39*m)*Math.exp(-30*t)),
    step: sound(.2, (t,b,m) => (.55*m+1.6*b)*Math.exp(-19*t)+.2*ring(t,112,42)),
  };
}

export class Soundscape {
  enable(active) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    this.active = !!active && !!Audio;
    if (this.active && !this.ctx) {
      try { this.ctx = new Audio(); }
      catch { this.active = false; return; }
      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      this.clips = effects(ctx);
      // CC0 airwind_0.wav from the Baku Drive pack. Missing ambience
      // shouldn't stop the local combat effects or prevent play.
      fetch(new URL('./assets/wind.mp3', import.meta.url))
        .then(response => response.arrayBuffer()).then(bytes => ctx.decodeAudioData(bytes))
        .then(buffer => {
          const source = ctx.createBufferSource(), gain = ctx.createGain();
          source.buffer = buffer;
          source.loop = true;
          gain.gain.value = .18;
          source.connect(gain).connect(this.master);
          source.start();
        }).catch(() => {});
    }
    if (!this.ctx) return;
    if (this.active) this.ctx.resume().catch(() => {});
    else {
      this.master.gain.value = 0;
      this.bus?.disconnect();
      this.bus = null;
      this.ctx.suspend().catch(() => {});
    }
  }

  play(name, level, pan, delay = 0) {
    const ctx = this.ctx;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = this.clips[name];
    source.playbackRate.value = .91 + Math.random()*.18;
    gain.gain.value = level;
    source.connect(gain);
    if (ctx.createStereoPanner) {
      const spatial = ctx.createStereoPanner();
      spatial.pan.value = pan;
      gain.connect(spatial).connect(this.bus);
    } else gain.connect(this.bus);
    source.start(ctx.currentTime + delay);
  }

  update(s, dt) {
    const reset = this.state !== s || this.round !== s.id;
    if (reset) {
      this.state = s;
      this.round = s.id;
      this.motion = new Map();
      this.last = null;
      this.bus?.disconnect();
      this.bus = null;
    }
    const first = s.events.lastIndexOf(this.last) + 1;
    this.last = s.events[s.events.length-1];
    if (!this.active) { this.motion.clear(); return; }
    const playing = dt > 0 && !s.paused && !s.result;
    this.master.gain.value = playing ? .78 : 0;
    if (!playing) {
      this.bus?.disconnect();
      this.bus = null;
      return;
    }
    if (!this.bus) {
      this.bus = this.ctx.createGain();
      this.bus.connect(this.master);
    }
    const ear = s.units.find(u => u.id === s.selected);
    if (!ear) return;
    const seen = s.scenario === 'classic' ? null : globalThis.Battle.sight(s);
    for (const u of s.units) {
      const prev = this.motion.get(u.id);
      const now = {x:u.x, y:u.y, attack:u.attack, stride:0};
      this.motion.set(u.id, now);
      if (seen && u.side !== ear.side && !(u.hp > 0 ? seen.has(u.id) :
          globalThis.Battle.visiblePoint(s,u.x,u.y,u.layer))) continue;
      const x = u.x-ear.x, y = u.y-ear.y, d = Math.hypot(x,y);
      if (d > 22) continue;
      const level = u === ear ? 1 : .73/(1+(d/6)**2);
      const pan = .82*(Math.sin(ear.dir)*x - Math.cos(ear.dir)*y)/Math.max(2,d);
      let shot = false;
      for (let i=first; i<s.events.length; i++) {
        const e = s.events[i];
        if (e.id !== u.id || s.t-e.t > .25) continue;
        if (e.type === 'arrow') shot = true;
        if (['hit','block','arrow'].includes(e.type)) this.play(e.type, .67*level, pan);
      }
      if (u.hp <= 0) continue;
      if (!shot && u.attack && !prev?.attack && !u.ammo) this.play('sword', .55*level, pan);
      if (!prev || d > (u.mounted ? 17 : 6)) continue;
      const stride = u.mounted ? 1.48 : .86;
      const moved = Math.hypot(u.x-prev.x,u.y-prev.y);
      now.stride = prev.stride + moved;
      if (now.stride < stride) continue;
      now.stride %= stride;
      if (u.mounted) {
        this.play('hoof', .41*level, pan);
        this.play('hoof', .29*level, pan, .075);
      } else this.play('step', .29*level, pan);
    }
  }
}
