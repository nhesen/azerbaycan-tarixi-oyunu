'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const {create,order,swap,step}=globalThis.Battle;

// Supplement the original no-arrow solution. These two plans differ only
// in their cavalry timing. All times below are counts of 20 ms steps.
function play(bendVariant,foot,horse,archer) {
  const s=create({scenario:'bend',adaptive:true,bendVariant});
  for (let tick=0; tick<3750 && !s.result; ++tick) {
    if (tick===25 || tick===50) assert.ok(swap(s));
    if (tick===foot) assert.ok(order(s,'advance','foot'));
    if (tick===horse) assert.ok(order(s,'advance','horse'));
    if (tick===archer) assert.ok(order(s,'advance','archer'));
    step(s,.02);
  }
  const commander=s.units.find(u=>u.id==='A01');
  assert.deepEqual([commander.x,commander.y],[-5.8,-3]);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return s.result.winner;
}

// node game-cross-plan.test.js --batch sweeps all three command times.
// --dense covers every 20 ms offset within the same ±100 ms window.
const dense=process.argv.includes('--dense');
const cavalry=dense ? Array.from({length:11},(_,i)=>i-5) : [-5,0,5];
const offsets=dense || process.argv.includes('--batch') ? cavalry : [0];
test('Dar döngə · yalnız süvarinin vaxtını dəyişəndə iki düzülüşdə əks nəticə',()=>{
  for (const f of offsets) for (const a of offsets) for (const h of cavalry) {
    const winners = horse => ['road','reserve'].map(v=>play(v,100+f,horse+h,550+a));
    assert.deepEqual(winners(330),['A','B']);
    assert.deepEqual(winners(380),['B','A']);
  }
});
