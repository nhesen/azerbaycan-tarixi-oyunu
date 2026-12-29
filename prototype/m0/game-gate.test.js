// Q1. Isolate the route from combat and keep the opposing army alive on L1.
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const find=(s,id)=>s.units.find(u=>u.id===id);
function setup({x=0,y=0,layer=0,scenario='bend'}={}){
  const s=B.create({scenario});
  for(const u of s.units)if(u.side==='B')u.layer=1;
  if(x!==null){
    Object.assign(find(s,'A06'),{x,y,layer});
    B.settle(s,0,{kills:['A06']});
  }
  assert.ok(B.order(s,'advance','foot'));
  return s;
}
function crossing(s){
  const troops=['A02','A03','A04'].map(id=>find(s,id));
  const east=new Set(),gate=new Set(),court=new Set();
  for(let i=0;i<600;i++){
    B.step(s,.02);
    for(const u of troops){
      if(Math.abs(u.y)<.04){
        if(u.x>8+u.r)east.add(u.id);
        else if(Math.abs(u.x)<1.6-u.r)gate.add(u.id);
        else assert.fail('Divarın içindən keçid');
      }
      if(B.inZone(u))court.add(u.id);
    }
  }
  return {east:east.size,gate:gate.size,court:court.size};
}
test('Q1 · keçilməz qapıda üç piyada eyni tərəfdə ilişmədən geniş yola dönür',()=>{
  for(const scenario of ['bend','open','classic']){
    const s=setup({scenario});
    assert.deepEqual(crossing(s),{east:3,gate:0,court:3},scenario);
    assert.equal(s.zone.side,'A');
  }
});
test('Q1 · boş yol, yuxarı qatda at və yan keçidi olan at lazımsız döngə yaratmır',()=>{
  for(const opts of [{x:null},{layer:1},{x:.5},{x:-.5},{x:-.2,y:.5},{x:.3,y:-.75}])
    assert.deepEqual(crossing(setup(opts)),{east:0,gate:3,court:3},JSON.stringify(opts));
});
test('Q1 · divar arxasındakı atı görməyən piyadanın yolu eyni qalır',()=>{
  function first(x){
    const s=setup({x}),u=find(s,'A02');
    Object.assign(u,{x:-6.5,y:-3});
    s.selected=u.id;assert.equal(B.visiblePoint(s,0,0),false);s.selected='A01';
    B.step(s,.1);
    return [u.x,u.y,u.dir];
  }
  assert.deepEqual(first(0),first(null));
});

test('Q1 · atın yanında qalan piyada əvvəlcə geri çəkilir, sonra dolanır',()=>{
  const s=setup(),u=find(s,'A03');
  Object.assign(u,{x:0,y:-1.08});
  B.step(s,.04);
  assert.ok(u.y< -1.08);
  assert.deepEqual(crossing(s),{east:3,gate:0,court:3});
  assert.ok(B.restart(s,1));assert.ok(B.order(s,'advance','foot'));
  for(const v of s.units)if(v.side==='B')v.layer=1;
  assert.deepEqual(crossing(s),{east:0,gate:3,court:3});
});

test('Q1 · Dar döngədə sərkərdə qapıda itir, A02 piyadaları açıq yola göndərir',()=>{
  const s=B.create({scenario:'bend',adaptive:true}),leader=find(s,'A01');
  // Only player input and normal combat, no forced casualty or relocation.
  for(let i=0;i<1000 && leader.hp>0;i++){
    const dx=Math.abs(leader.x)>.06?-Math.sign(leader.x):0;
    const dy=!dx && Math.abs(leader.y)>.06?-Math.sign(leader.y):0;
    B.step(s,.02,{dx,dy});
  }
  assert.equal(s.selected,'A02');
  const horse=s.horses.find(h=>h.id==='A01');
  assert.ok(Math.abs(horse.x)<.09 && Math.abs(horse.y)<1);
  assert.ok(B.swap(s));assert.ok(B.order(s,'advance','foot'));
  const east=new Set();
  for(let i=0;i<240;i++){
    B.step(s,.02);
    for(const id of ['A03','A04']){
      const u=find(s,id);
      if(u.hp>0 && u.x>8+u.r && Math.abs(u.y)<1)east.add(id);
    }
  }
  assert.deepEqual([...east].sort(),['A03','A04']);
  assert.equal(find(s,'A05').ammo,8);
});
