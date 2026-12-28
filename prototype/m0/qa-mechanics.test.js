'use strict';
// Bu faylı battle.js ilə eyni qovluqda "node --test qa-mechanics.test.js" ilə işə salın.
// Gedişlər yalnız başlanğıc heyəti və mövqeləri qurur. Bütün atışlar canlı step yolundadır.
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const { create, settle, step, firstHit, order, swap } = globalThis.Battle;
const unit = (s, id) => s.units.find(u => u.id === id);
function place(s, id, x, y, hp) {
  const u = unit(s, id);
  return Object.assign(u, {x, y, hp: hp ?? u.hp});
}

function duel(drawSteps, dt, reverse) {
  const s = create({bots:true});
  if (reverse) s.units.reverse();
  place(s, 'A05', 14, -5, 30);
  place(s, 'B05', 14, 5.56, 30);
  settle(s, 0, {kills:s.units.filter(u => u.n !== 5).map(u => u.id)});
  assert.equal(s.selected, 'A05');
  assert.deepEqual(s.commanders, {A:'A05', B:'B05'});
  // Hər iki gedişdə t=0.8-ə qədər addım, giriş, ox və başlanğıc eynidir.
  for (let i = 0; i < 40; i++) step(s, .02, {attack: i < drawSteps});
  assert.equal(s.arrows.length, 2);
  // Hər iki ox eyni xəttdədir. Bədənin radiusu 0.39, oxun radiusu 0.045-dir.
  const arrival = {};
  for (const arrow of s.arrows) {
    const target = unit(s, arrow.owner === 'A05' ? 'B05' : 'A05');
    assert.ok(Math.abs(arrow.x - target.x) < 1e-8);
    assert.ok(arrow.vy * (target.y - arrow.y) > 0);
    arrival[arrow.owner] = s.t + (Math.abs(target.y - arrow.y) - target.r - .045) / Math.abs(arrow.vy);
  }
  for (let i = 0; i < 2000 && !s.result; ++i) step(s, dt);
  assert.ok(s.result);
  assert.equal(s.events.filter(e => e.type === 'result').length, 1);
  return {arrival, result:s.result, changes:s.ownershipChanges};
}

for (const [steps, winner] of [[35, 'A'], [36, null], [37, 'B'], [38, 'B']]) {
  test('R01b · iki son oxçu, A ' + steps + ' addım gərir, 20 ms və 1 ms altaddım', () => {
    const fine = duel(steps, .001, false);
    const normal = duel(steps, .02, false);
    const reversed = duel(steps, .02, true);
    assert.deepEqual(normal.arrival, fine.arrival);
    assert.deepEqual(normal, reversed);
    const { A05:a, B05:b } = normal.arrival;
    assert.equal(Math.abs(a - b) < 1e-8 ? null : a < b ? 'A' : 'B', winner);
    const expected = {winner, reason:winner ? 'loss' : 'double'};
    for (const run of [fine, normal]) {
      assert.deepEqual(run.result, expected, 'İlk təmaslar ' + JSON.stringify(normal.arrival));
      assert.equal(run.changes, winner === 'A' ? 1 : 0);
    }
  });
}

for (const [crossAt, ammo] of [[34, 8], [35, 8], [null, 7]]) {
  test('R06 · avtonom A05, ' + (crossAt === null ? 'açıq xətt' : 'A02 xəttə ' + (crossAt + 1) + '-ci addımda girir'), () => {
    const s = create({bots:true});
    settle(s, 0, {kills:['A01']});
    assert.equal(s.selected, 'A02');
    const archer = place(s, 'A05', 14, -.5);
    const enemy = place(s, 'B06', 14, 10.5);
    const ally = place(s, 'A02', 14.48, 4);
    for (let i = 0; i < 36; i++) step(s, .02, i === crossAt ? {dx:-1} : {});
    assert.equal(s.t, .72);
    assert.equal(archer.ammo, 8);
    assert.equal(firstHit(s, archer, enemy, archer.id, .045).target.id, crossAt === null ? 'B06' : 'A02');
    assert.ok(Battle.visible(s, archer, ally));
    step(s, .02);
    assert.equal(archer.ammo, ammo);
    assert.equal(s.arrows.filter(a => a.owner === 'A05').length, 8 - ammo);
    for (let i = 0; i < 25; i++) step(s, .02);
    assert.equal(s.events.filter(e => e.type === 'arrow' && e.id === 'A05').length, 8 - ammo);
    assert.equal(enemy.hp < enemy.maxHp, crossAt === null);
    assert.equal(ally.hp, ally.maxHp);
  });
}

test('R02 · 01 və 02 eyni anda itir, 03 və 04 əmri verir, gec müəllif rədd edilir', () => {
  for (const side of ['A', 'B']) for (const reverse of [false, true]) {
    const s = create({bots:false});
    if (reverse) s.units.reverse();
    s.selected = side+'01';
    assert.ok(swap(s));
    const archer = unit(s, side+'05');
    const cavalry = unit(s, side+'06');
    const before = [archer.x, archer.y, archer.hp, archer.ammo, s.units.length];
    settle(s, 0, {kills:[side+'01', side+'02']});
    assert.equal(s.commanders[side], side+'03');
    assert.equal(s.selected, archer.id);
    assert.ok(order(s, 'advance', 'horse', side+'03', s.id));
    assert.equal(cavalry.order, 'advance');
    assert.equal(order(s, 'hold', 'horse', side+'01', s.id), false);
    settle(s, 0, {kills:[side+'03']});
    assert.equal(s.commanders[side], side+'04');
    assert.equal(order(s, 'hold', 'horse', side+'03', s.id), false);
    assert.equal(cavalry.order, 'advance');
    assert.ok(order(s, 'hold', 'horse', side+'04', s.id));
    assert.equal(cavalry.order, 'hold');
    assert.deepEqual(s.events.filter(e=>e.type==='order').map(e=>e.issuer), [side+'03',side+'04']);
    assert.deepEqual([archer.x, archer.y, archer.hp, archer.ammo, s.units.length], before);
    assert.equal(s.selected, archer.id);
    assert.ok(swap(s));
    assert.equal(s.selected, side+'04');
  }
});
