'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const {create, step, order, firstHit} = globalThis.Battle;

// Mirror the same line of fire for both sides. The selected opponent runs east.
function lane(side, x) {
  const s = create({scenario:'bend',adaptive:true});
  for (const u of s.units) Object.assign(u,{x:2*u.n,y:u.side==='A' ? -24 : 27});
  const sign = side==='B' ? 1 : -1;
  const put = (id,x,y) => Object.assign(s.units.find(u=>u.id===id),{x,y:sign*y});
  const archer = put(side+'05',12,10);
  const friend = put(side+'03',x,4);
  const target = put(side==='B' ? 'A01' : 'B01',7.752,-3);
  s.selected = target.id;
  // A05 otherwise guards the bow for the player.
  if (side==='A') assert.ok(order(s,'advance','archer'));
  const contact = () => firstHit(s,archer,target,archer.id,.06).target;
  const tick = () => step(s,.02,{dx:1});
  for (let i=0;i<35;i++) tick();
  assert.equal(s.t,.70);
  assert.ok(archer.draw>.69);
  return {s,archer,friend,target,contact,tick};
}

for (const side of ['A','B']) {
  test(`QA-103 · ${side}05 · erkən maneə, buraxılış anındakı maneə və açıq xətt`, () => {
    for (const x of [12.37,12.42,12.50]) {
      const {s,archer,friend,target,contact,tick} = lane(side,x);
      assert.equal(contact(),x===12.37 ? friend : target);
      tick();
      assert.equal(s.t,.72);
      assert.equal(contact(),x===12.50 ? target : friend);
      if (x===12.37) assert.equal(archer.draw,0);
      else assert.ok(archer.draw>=.72);
      assert.equal(archer.ammo,8);
      tick();
      const shots = x===12.50 ? 1 : 0;
      assert.equal(archer.ammo,8-shots,`${side}05, x=${x}`);
      assert.equal(s.arrows.length,shots);
      assert.equal(s.events.filter(e=>e.type==='arrow' && e.id===archer.id).length,shots);
      assert.equal(archer.draw,0);
      assert.equal(friend.hp,friend.maxHp);
      assert.equal(target.hp,target.maxHp);
    }
  });
}

test('QA-103 · gərmə tamamlananda görünməz olan hədəfə avtomatik atış yoxdur', () => {
  const {s,archer,target,tick} = lane('B',12.50);
  tick();
  assert.ok(archer.draw>=.72);
  target.layer = 1;
  tick();
  assert.equal(archer.draw,0);
  assert.equal(archer.ammo,8);
  assert.equal(s.arrows.length,0);
});
