'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);

// Start in contact without overlap. The player moves north into the file.
function queue(ids,gate,reverse){
  const s=B.create();
  if(ids[0]==='A05')assert.ok(B.swap(s));
  if(gate){
    Object.assign(get(s,'B06'),{x:0,y:0});
    B.settle(s,0,{kills:['B06']});
    assert.equal(s.horses.length,1);
  }
  const edge=gate?-.91:-1;
  let y=edge-1e-5;
  const row=ids.slice().reverse().map(id=>{
    const u=get(s,id);
    Object.assign(u,{x:gate?0:4,y:y-u.r});
    y-=2*u.r;
    return u;
  }).reverse();
  if(reverse)s.units.reverse();
  return {s,row,edge};
}

test('Q1 · boş at və divar önündə piyada ilə süvari bir-birinə 10 sm-dən çox girmir',()=>{
  for(const dt of [.02,.01,.005,.001])for(const gate of [true,false])for(const reverse of [false,true])
  for(const middle of ['A01','B01']){
    const {s,row,edge}=queue(['A05',middle,'A02'],gate,reverse);
    const [archer,rider,foot]=row;
    const start=archer.y;
    for(let i=0;i<Math.round(1.2/dt);i++){
      B.step(s,dt,{dy:1});
      assert.ok(foot.y+foot.r<=edge+1e-8 && foot.hp && rider.hp);
      assert.ok(foot.y-rider.y>=foot.r+rider.r-.1-1e-8);
      assert.ok(rider.y-archer.y>=rider.r+archer.r-.1-1e-8);
    }
    assert.ok(archer.y>start && !s.result);
    assert.equal(foot.hp<foot.maxHp,middle==='B01');
    assert.equal(rider.hp<rider.maxHp,middle==='B01');
    const before=archer.y;
    B.step(s,.02,{dy:-1});
    assert.ok(before-archer.y>.06);
  }
});

test('Q1 · iki süvari və dörd nəfərlik qarışıq sıra',()=>{
  for(const ids of [['A05','A01','A06'],['A01','A06','A02'],['A05','A02','A01','A03'],['A05','A02','A03','A01']]){
    const {s,row}=queue(ids,true,false);
    for(let i=0;i<60;i++){
      B.step(s,.02,{dy:1});
      for(let j=1;j<row.length;j++){
        const a=row[j-1],b=row[j];
        assert.ok(b.y-a.y>=b.r+a.r-.1-1e-8);
      }
    }
  }
});

test('Q1 · digər qatda dayanan süvari oxçunun addımını məhdudlaşdırmır',()=>{
  const {s,row:[u,rider,foot]}=queue(['A05','A01','A02'],true,true);
  rider.layer=1;
  const start=u.y,front=foot.y;
  B.step(s,.2,{dy:1});
  assert.ok(Math.abs(u.y-start-3.45*.2)<1e-8);
  assert.equal(front,foot.y);
});

test('Q1 · 10 sm həddinin iki tərəfində süvari və piyadaya eyni qayda tətbiq olunur',()=>{
  for(const reverse of [false,true])for(const last of [.0085,.0086]){
    // After 40 ms the final 0.1 ms difference straddles the 10 cm limit.
    const depth=ids=>{
      const {s,row:[,middle,front]}=queue(ids,true,reverse);
      B.step(s,.04,{dy:1}); B.step(s,last,{dy:1});
      return middle.r+front.r-(front.y-middle.y);
    };
    const foot=depth(['A05','A02','A03']),rider=depth(['A05','A01','A02']);
    assert.ok(Math.abs(foot-rider)<1e-8);
    if(last===.0085)assert.ok(rider>.0998 && rider<.1);
    else assert.ok(rider<.095);
  }
});

test('Q1 · iki dəstənin uzun sırasında aradakı təmaslar emal sırasından itmir',()=>{
  for(const reverse of [false,true])for(const gate of [false,true])for(const dt of [.02,.01]){
    const ids=['A01','B02','B04','A02','B03','A03','A04'];
    const {s,row,edge}=queue(ids,gate,reverse);
    for(let i=0;i<Math.round(1.2/dt);i++){
      B.step(s,dt,{dy:1});
      assert.ok(row.at(-1).y+row.at(-1).r<=edge+1e-8);
      // A02 may fall to the second volley. Its last pose is not a body.
      const live=row.filter(u=>u.hp);
      for(let j=1;j<live.length;j++){
        const a=live[j-1],b=live[j];
        assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=b.r+a.r-.1-1e-8,a.id+' '+b.id+' · '+s.t);
      }
    }
    assert.ok(row[0].hp>0 && row.at(-1).hp>0);
    assert.ok(row[0].hp<row[0].maxHp && row[3].hp<row[3].maxHp);
    const start=row[0].y;
    B.step(s,.02,{dy:-1});
    assert.ok(start-row[0].y>.11);
  }
});

test('Q1 · sahibsiz at və divar önündə ağır basqıdan sonra 11 canlı döyüşçü',()=>{
  for(const gate of [true,false])for(const reverse of [true,false]){
    const ids=['A01','B01','A02','B04','B05','B03','A06','A05','A04','A03','B02'];
    const {s,row}=queue(ids,gate,reverse);
    s.bots=false;
    for(let i=0;i<60;i++){
      B.step(s,.02,{dy:1});
      for(let j=1;j<row.length;j++){
        const a=row[j-1],b=row[j];
        assert.ok(a.hp && b.hp && b.y-a.y>=b.r+a.r-.1-1e-8,a.id+' '+b.id+' · '+s.t);
      }
    }
    const start=row[0].y;
    B.step(s,.02,{dy:-1});
    assert.ok(start-row[0].y>.11);
  }
});
