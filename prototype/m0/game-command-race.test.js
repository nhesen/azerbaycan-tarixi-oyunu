// R01b / R02. These operations share a battle ID and a simulation timestamp.
// Count the old battle's results separately, even after restart clears the log.
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B=globalThis.Battle;
const schedules=['CLR','CRL','LCR','LRC','RCL','RLC'];
const unit=(s,id)=>s.units.find(u=>u.id===id);
const results=events=>events.filter(e=>e.type==='result');

for(const bendVariant of ['road','reserve']){
  test('Əmr, itki və təkrar · '+bendVariant+' · altı sıra, bir döyüş və ən çox bir hökm',()=>{
    for(const schedule of schedules)for(const winner of ['A','B',null]){
      const options={scenario:'bend',bendVariant,adaptive:true};
      const s=B.create(options), id=s.id, oldLog=s.events;
      B.swap(s);B.step(s,.4,{attack:true,aim:Math.PI/2});
      assert.ok(B.acceptRelease(s));
      assert.ok(B.swap(s));
      const kills=s.units.filter(u=>u.side!==winner).map(u=>u.id);
      for(const op of schedule){
        if(op==='C'){
          const accepted=B.order(s,'advance','horse','A01',id);
          assert.equal(accepted,schedule[0]==='C',schedule);
        }
        if(op==='L'){
          const frame={id,kills,release:'A05',swap:true};
          B.settle(s,0,frame);
          B.settle(s,0,frame);
          if(s.id===id){
            assert.equal(s.result.winner,winner);
            assert.equal(s.ownershipChanges,winner==='A'?1:0);
          }
        }
        if(op==='R'){
          assert.equal(B.restart(s,id),true);
          assert.equal(B.restart(s,id),false);
        }
      }
      const oldResults=results(oldLog);
      assert.equal(oldResults.length,Number(schedule.indexOf('L')<schedule.indexOf('R')),schedule);
      if(oldResults.length)assert.equal(oldResults[0].winner,winner);
      assert.equal(B.order(s,'advance','all','A01',id),false);
      B.step(s,.5,{id,dx:1,attack:true});
      B.settle(s,0,{id,kills,release:'A05'});
      assert.deepEqual(s,{...B.create(options),id:id+1});
      B.step(s,.02);
      assert.equal(s.result,null);
      assert.equal(s.serial,0);
      assert.equal(unit(s,'A05').ammo,8);
      assert.equal(unit(s,'A06').order,'hold');
      assert.ok(s.decisions.every(d=>d.battle===id+1));
    }
  });
}

test('R02 · əmr və iki itki eyni anda, gecikən müəllif yeni əmri əvəz etmir',()=>{
  for(const commandFirst of [true,false])for(const reverse of [true,false]){
    const s=B.create({bots:false});
    if(reverse)s.units.reverse();
    const lost=()=>B.settle(s,0,{id:1,kills:['A01','A02']});
    if(!commandFirst)lost();
    assert.equal(B.order(s,'advance','horse','A01',1),commandFirst);
    if(commandFirst)lost();
    assert.equal(unit(s,'A06').order,commandFirst?'advance':'hold');
    assert.equal(s.selected,'A03');
    assert.equal(s.commanders.A,'A03');
    assert.ok(B.order(s,'hold','horse','A03',1));
    assert.equal(B.order(s,'advance','horse','A01',1),false);
    assert.equal(unit(s,'A06').order,'hold');
    assert.equal(results(s.events).length,0);
    assert.equal(s.events.filter(e=>e.type==='command').length,1);
  }
});
