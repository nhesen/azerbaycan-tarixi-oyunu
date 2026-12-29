'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;

test('Dar döngə · B04 sıxlıqdan çıxarkən B01-in atının dairəsini kəsmir',()=>{
  for(const reverse of [false,true]){
    const s=B.create({scenario:'bend',adaptive:true,bendVariant:'road'});
    if(reverse)s.units.reverse();
    const u=s.units.find(v=>v.id==='B04');
    let escaped=false,held=0,advancing=0;
    for(let i=0;i<950;i++){
      if(i===25||i===50)assert.ok(B.swap(s));
      const cmd=[100,380,550].indexOf(i);
      if(cmd>=0)assert.ok(B.order(s,'advance',['foot','horse','archer'][cmd]));
      const h=s.horses.find(v=>v.id==='B01');
      const x=u.x,y=u.y;
      B.step(s,.02);
      if(!h || !u.hp)continue;
      const dx=u.x-x,dy=u.y-y,r=u.r+.75;
      const gap=t=>Math.hypot(x+dx*t-h.x,y+dy*t-h.y)-r;
      if(u.order==='advance')advancing++;
      if(u.order==='hold' && Math.abs(gap(0)+.14)<1e-8 && !dx && !dy)held++;
      const t=-((x-h.x)*dx+(y-h.y)*dy)/(dx*dx+dy*dy);
      if(t>0 && t<1 && gap(0)>=-1e-8)assert.ok(gap(t)>=-1e-8,'Atın dairəsini kəsdi · '+s.t);
      if(Math.abs(gap(0))<1e-8 && gap(1)>1e-3 && Math.hypot(dx,dy)>.06)escaped=true;
    }
    // The original commander keeps B04 on the same post even when B01
    // falls. A stationary hold is a different control, never an escape.
    assert.ok(s.horses.some(h=>h.id==='B01') && u.hp && B.inZone(u));
    if(advancing)assert.ok(escaped,'Canlı B04 atın yanından addım atmayıb');
    else assert.ok(held>=90 && u.order==='hold' && !escaped);
  }
});
