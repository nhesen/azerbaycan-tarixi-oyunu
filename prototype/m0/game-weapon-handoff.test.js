'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle,get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
// The outgoing bot draw or first mounted strike and its recovery are real.
// Only the distance of B05's incoming shot sets the time of the transfer.
function duel({bow,delay=.010,dt=.02,hp=64,reverse=false,manual=false}){
  const s=B.create(),base=bow?.72:1.22;
  const player=Object.assign(get(s,bow?'A01':'A05'),{x:0,y:-21,hp});
  const heir=Object.assign(get(s,bow?'A05':'A01'),{x:12,y:9,ammo:bow?1:0});
  const enemy=Object.assign(get(s,bow?'B02':'B06'),{x:bow?16:13.45,y:9,hp:78});
  Object.assign(get(s,'B05'),{x:0,y:player.y+player.r+.045+28*(base+delay),dir:-Math.PI/2});
  if(reverse)s.units.reverse();
  if(!bow||manual)assert.ok(B.swap(s));
  B.settle(s,0,{release:'B05',kills:['A02','A03','A04']});
  assert.ok(B.order(s,'advance','horse','A01'));
  for(let n=0;n<(bow?36:61);n++)B.step(s,.02,manual?{attack:true,aim:0}:{});
  if(manual){assert.ok(B.acceptRelease(s,0));assert.ok(B.swap(s));}
  assert.equal(s.selected,player.id);
  assert.equal(s.t,base);
  assert.equal(enemy.hp,bow?78:39);
  if(bow&&!manual)assert.ok(heir.draw>=.72);
  if(!bow)near(heir.cool,.02);
  for(let left=.04;left>1e-9;left-=dt)B.step(s,Math.min(dt,left));
  near(s.events.find(e=>e.type==='hit'&&e.id===player.id).t,base+delay);
  assert.equal(player.hp,hp-64);
  assert.equal(s.selected,hp===64?heir.id:player.id);
  assert.equal(get(s,'A06').order,'advance');
  if(bow&&hp===64){
    assert.equal(B.order(s,'hold','horse','A01'),false);
    assert.equal(get(s,'A06').order,'advance');
    assert.ok(B.order(s,'hold','horse','A05'));
    assert.equal(get(s,'A06').order,'hold');
  }
  const shots=s.events.filter(e=>e.type==='arrow'&&e.id===heir.id);
  const hits=s.events.filter(e=>e.type==='hit'&&e.from===heir.id&&e.t>base);
  return {s,heir,enemy,shots,hits};
}
test('R02 · varis oxçunun buraxılmamış bot atışı son oxu xərcləmir',()=>{
  for(const reverse of [false,true])for(const dt of [.02,.013,.01,.005,.001]){
    for(const delay of [dt/2,dt]){
      const {heir,shots,s}=duel({bow:true,dt,delay,reverse});
      assert.equal(heir.ammo,1);
      assert.equal(shots.length,0);
      assert.equal(heir.draw+heir.cool+heir.attack,0);
      B.step(s,.1,{attack:true,aim:0});
      assert.ok(B.acceptRelease(s,0));
      B.step(s,.02);
      assert.equal(heir.ammo,0);
    }
  }
});
test('R02 · oxçu öldükdə A01-in növbədəki bot zərbəsi və gözləmə vaxtı silinir',()=>{
  for(const reverse of [false,true])for(const dt of [.02,.013,.01,.005,.001]){
    for(const delay of [.009,.01,.011,.019]){
      const {s,heir,enemy,hits}=duel({bow:false,delay,dt,reverse});
      assert.equal(hits.length,0);
      assert.equal(enemy.hp,39);
      assert.equal(heir.hp,62);
      assert.equal(heir.cool+heir.attack,0);
      B.step(s,.02,{attack:true,aim:0});
      assert.equal(enemy.hp,0);
      near(heir.cool,.61);
    }
  }
});
test('R02 · Tab-dan əvvəl təsdiqlənmiş əl atışı və uçuşdakı ox varislikdən sonra qalır',()=>{
  for(const reverse of [false,true])for(const manual of [false,true]){
    const {s,heir,shots}=duel({bow:true,manual,reverse,delay:manual?.01:.021});
    assert.equal(heir.ammo,0);
    assert.equal(shots.length,1);
    near(shots[0].t,.74);
    near(shots[0].accepted,manual?.72:.74);
    near(heir.cool,.84);
    assert.equal(s.arrows.length,1);
    B.step(s,.2);
    assert.equal(s.events.filter(e=>e.type==='hit'&&e.from===heir.id).length,1);
  }
});
test('R02 · sağ qalan oyunçu, artıq dəyən və eynianlı zərbə bot hücumunu ləğv etmir',()=>{
  for(const reverse of [false,true]){
    const archer=duel({bow:true,hp:65,reverse});
    assert.equal(archer.shots.length,1);
    for(const [hp,delay] of [[65,.01],[64,.02],[64,.021]]){
      const {enemy,heir,hits}=duel({bow:false,hp,delay,reverse});
      assert.equal(hits.length,1);
      near(hits[0].t,1.24);
      assert.equal(enemy.hp,0);
      near(heir.cool,1.20);
    }
  }
});
