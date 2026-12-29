'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);

// Entire battles from the regular starting positions. The roster stays in
// the caller's order, even when all pushing must use a stable order.
function replay(reverse,bend){
  const s=B.create({scenario:bend?'bend':'classic',adaptive:bend});
  if(reverse)s.units.reverse();
  const roster=s.units.slice();
  const times=bend?[100,380,550]:[212,295,1128];
  for(let i=0;i<3750 && !s.result;i++){
    if(bend && (i===25 || i===50))assert.ok(B.swap(s));
    const n=times.indexOf(i);
    if(n>=0)assert.ok(B.order(s,'advance',['foot','horse','archer'][n]));
    B.step(s,.02);
  }
  assert.deepEqual(s.units,roster);
  assert.deepEqual(s.result,{winner:'B',reason:'control'});
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return [s.t,s.zone,s.units.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(u=>[u.id,u.x,u.y,u.hp])];
}
for(const bend of [false,true])test('R01 · sıxlıqda siyahı sırası meydanın hökmünü dəyişmir · '+(bend?'dar döngə':'klassik'),()=>{
  assert.deepEqual(replay(true,bend),replay(false,bend));
});

// Start with tangent bodies. Only the rearmost archer moves.
function line(s,n,x,y){
  assert.ok(B.swap(s));
  return ['A05','A02','A03','A04'].slice(0,n).map((id,i)=>
    Object.assign(get(s,id),{x,y:y-.78*(n-i-1)}));
}
test('R01 · üç piyadanın son 20 ms-də sərhədi keçməsi və kənarda qalması',()=>{
  for(const reverse of [false,true])for(const gap of [.025,.030]){
    const s=B.create({bots:false});
    B.settle(s,330);
    const row=line(s,3,3,5-gap);
    Object.assign(get(s,'B02'),{x:0,y:8});
    B.settle(s,0);B.settle(s,29.98);
    assert.equal(s.zone.time,29.98);
    if(reverse)s.units.reverse();
    B.step(s,.02,{dy:1});
    const enters=gap===.025;
    assert.equal(B.inZone(row[2]),enters);
    assert.equal(s.t,360);
    assert.deepEqual(s.result,enters?{winner:null,reason:'time'}:{winner:'B',reason:'control'});
  }
});

test('Q1 · divar, künc, sahə kənarı və boş at önündə sıxılan 3–4 piyadanın ayrılması',()=>{
  for(const reverse of [false,true])for(const n of [3,4])
  for(const [x,y,horse] of [[4,-1.39001],[1.211,-1.39001],[4,29.61],[4,7.86,true]]){
    const s=B.create({bots:false}),row=line(s,n,x,y);
    if(horse){
      Object.assign(get(s,'A06'),{x,y:9});
      B.settle(s,0,{kills:['A06']});
      assert.equal(s.horses.length,1);
    }
    if(reverse)s.units.reverse();
    for(let i=0;i<75;i++){
      B.step(s,.02,{dy:1});
      for(const [j,u] of row.entries()){
        assert.ok(u.hp && u.y<=y+1e-8 && u.x===x);
        if(j)assert.ok(u.y-row[j-1].y>=.68,'Örtüşmə 10 sm-dən çoxdur');
      }
    }
    const u=row[0],before=u.y;
    B.step(s,.02,{dy:-1});
    assert.ok(u.y<before-.06,'Geri addım bağlanıb');
  }
});
