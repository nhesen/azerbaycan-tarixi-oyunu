'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const B=globalThis.Battle, C=globalThis.Commander;
test('Ehtiyat · 5 saniyəlik möhlət başqa kəşfiyyatçının köhnə xəbərini yenidən qüvvəyə mindirmir',()=>{
  const s=B.create({bots:false,scenario:'bend'});
  B.settle(s,4,{kills:['B06','A01','A06']});
  const put=(id,x,y)=>Object.assign(s.units.find(u=>u.id===id),{x,y});
  const observe=C.connect(B,s);
  for(let t=4;t<=9;t++){
    put('B03',Math.min(3,1.5*(t-4)),4);
    put('B04',0,4.9);
    put('A04',0,t===4?-18:-19); // Only B03 sees A04 at t=4.
    put('A05',0,t<=6?-8:-6.9); // B04 reports the new position at t=7.
    put('A02',1.5,t<8?4.9:5.1);
    put('A03',-1.5,t<8?4.9:5.1);
    B.settle(s,t===4?0:1);
    const d=observe(s);
    if(t<8) assert.equal(d.reserve,null);
    if(t===8){
      assert.equal(d.reserve,'B04_A05_6');
      assert.equal(d.memory.find(r=>r.event==='A04').age,4);
      assert.equal(d.orders.find(o=>o.id==='B05').cmd,'advance');
      assert.ok(B.order(s,'advance','archer',d.leader));
    }
    if(t===9){
      assert.equal(d.memory.find(r=>r.event==='A05').rear,false);
      assert.equal(d.memory.find(r=>r.id==='B03_A04_4').age,5);
      assert.equal(d.reserve,null);
      assert.equal(d.plan,'commit');
    }
  }
});
