'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./battle.js');
const { create, step } = globalThis.Battle;

// R06. Qalxanla bədən yalnız eyni xətt boyu eyni təmas anında müqayisə edilir.
// Sıra dəyişəndə döyüşçülər yerlərini və rollarını dəyişmirlər.
function strike(offset, reverse) {
  const s = create({bots:true});
  step(s, 1);
  const u = id => s.units.find(x => x.id === id);
  Object.assign(u('A01'), {x:14, y:0});
  Object.assign(u('B02'), {x:13.55, y:1.4 + offset, cool:1});
  Object.assign(u('B03'), {x:14.45, y:1.4, cool:1});
  if (reverse) s.units.reverse();
  step(s, .02, {aim:Math.PI/2, attack:true});
  assert.equal(u('B02').block, false);
  assert.equal(u('B03').block, true);
  assert.ok(Math.sin(u('B03').dir)<-.32);
  const hits = s.events.filter(e => e.from === 'A01' && (e.type === 'block' || e.type === 'hit'));
  assert.equal(hits.length, 1);
  return [u('B02').hp, u('B03').hp, hits[0].type, hits[0].id];
}

for (const [offset, label] of [[-.05,'bədən öndə'], [0,'eynianlı təmas'], [.05,'blok öndə']]) {
  test('R06 · ' + label + ', siyahı sırasından asılı deyil', () => {
    const normal = strike(offset, false);
    const reverse = strike(offset, true);
    assert.deepEqual(normal, reverse);
    assert.deepEqual(normal, offset<0 ? [55,94,'hit','B02'] : [94,94,'block','B03']);
  });
}
