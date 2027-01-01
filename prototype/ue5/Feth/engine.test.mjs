// node --test engine.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import '../../m0/commander.js';
import '../../m0/battle.js';
import {CampaignBattle} from './engine.js';

const get = (b, id) => b.s.units.find(u => u.id === id);
const put = (b, id, x, y) => Object.assign(get(b, id), {x, y});
const kills = (b, ...ids) => Battle.settle(b.s, 0, {kills: ids});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' != ' + b);

test('6v6 · the adaptive commander issues orders and moves troops', () => {
  const b = new CampaignBattle();
  assert.equal(b.s.units.length, 12);
  assert.equal(b.s.units.filter(u => u.mounted).length, 4);
  assert.equal(b.s.units.filter(u => u.ammo).length, 2);
  assert.ok(b.s.adaptive && b.s.bots);
  for (let i = 0; i < 30; i++) b.update(.1);
  assert.ok(b.s.decisions.length && b.s.planStarted);
  assert.ok(b.s.events.some(e => e.type === 'order' && e.issuer === 'B01'));
  assert.ok(get(b, 'B03').y < 20);
});

test('20 ms steps are deterministic across render rates and bounded after a stall', () => {
  const a = new CampaignBattle({scenario: 'bend'});
  const b = new CampaignBattle({scenario: 'bend'});
  const input = {x: 1, y: -1, sprint: true, aim: 0};
  for (let i = 0; i < 60; i++) a.update(1 / 60, input);
  for (let i = 0; i < 50; i++) b.update(.02, input);
  assert.equal(a.s.t, 1);
  assert.deepEqual(a.s, b.s);
  for (const dt of [-1, NaN, Infinity]) a.update(dt);
  a.s.paused = true;
  a.update(.1);
  assert.equal(a.s.t, 1);
  a.s.paused = false;
  a.update(10);
  assert.equal(a.s.t, 1.2);
});

test('movement is normalized and sprint never exceeds the native speed', () => {
  for (const sprint of [true, false]) {
    const b = new CampaignBattle();
    const u = get(b, 'A01');
    b.update(.1, {x: 1, y: 1, aim: 0, sprint});
    near(Math.hypot(u.x + 4, u.y + 18), .59 * (sprint ? 1 : .75));
    assert.equal(u.dir, 0);
  }
});

test('all four command groups remain independent across control transfers', () => {
  const b = new CampaignBattle();
  assert.ok(b.order(1, 'advance'));
  assert.ok(b.order(2, 'hold'));
  assert.ok(b.swap());
  assert.equal(b.s.selected, 'A05');
  assert.ok(b.order(3, 'hold'));
  assert.ok(b.order(4, 'advance'));
  assert.ok(b.swap());
  assert.equal(b.s.selected, 'A01');
  assert.deepEqual(b.s.units.filter(u => u.order === 'advance').map(u => u.id), ['A05']);
  assert.equal(b.order(0, 'advance'), false);
  assert.equal(b.order(5, 'advance'), false);
  assert.equal(b.order(1, 'retreat'), false);
});

test('accepted bow release survives a swap, spends one arrow and keeps its aim', () => {
  const b = new CampaignBattle();
  b.swap();
  b.update(.2, {attack: true});
  const u = get(b, 'A05');
  near(u.draw, .2);
  assert.ok(b.release(0));
  assert.equal(b.release(0), false);
  assert.ok(b.swap());
  b.update(.02, {aim: Math.PI});
  assert.equal(u.ammo, 7);
  assert.equal(b.s.arrows.length, 1);
  near(b.s.arrows[0].vy, 0);
  assert.ok(b.s.arrows[0].vx > 0);
});

test('a short tap survives a partial frame, cancel and block lower the bow', () => {
  const b = new CampaignBattle();
  b.swap();
  b.update(.01, {attack: true, aim: 0});
  b.release(0);
  b.update(.03);
  assert.equal(get(b, 'A05').ammo, 7);
  const c = new CampaignBattle();
  c.swap();
  c.update(.1, {attack: true});
  c.update(.02, {attack: true, block: true});
  c.update(.02, {attack: true});
  assert.equal(c.release(0), false);
  c.update(.1, {attack: true});
  assert.ok(c.release(0));
  c.cancel();
  c.update(.02);
  assert.equal(get(c, 'A05').ammo, 8);
  assert.equal(c.s.arrows.length, 0);
});

test('aim preview clips on shields and walls without revealing hidden enemies', () => {
  const b = new CampaignBattle();
  b.swap();
  put(b, 'A05', -6, -4);
  put(b, 'B02', -6, 2);
  const wall = b.target(Math.PI / 2);
  assert.equal(wall.kind, 'wall');
  near(wall.y, -1);
  put(b, 'B02', 16.1, -4); // Hit radius overlaps sight range, center remains hidden.
  assert.deepEqual(b.target(0), {kind: 'clear', x: 16, y: -4});
  put(b, 'B02', 10, -4);
  assert.equal(b.target(0).kind, 'enemy');
  assert.equal(b.target(0).id, 'B02');
  put(b, 'A03', 3, -4);
  const ally = b.target(0);
  assert.equal(ally.kind, 'ally');
  assert.equal(ally.id, 'A03');
  near(ally.x, 3 - .39 - .045);
});

test('R01a · thirty seconds of exclusive control wins at the 360 s deadline', () => {
  const b = new CampaignBattle();
  b.s.bots = false;
  b.s.t = 330;
  put(b, 'A02', 0, 9);
  Battle.settle(b.s);
  for (let i = 0; i < 150; i++) b.update(.2);
  assert.equal(b.s.t, 360);
  assert.deepEqual(b.s.result, {winner: 'A', reason: 'control'});
  assert.equal(b.s.owner, 'A');
});

test('R01b · elimination is immediate, simultaneous losses draw, no late input', () => {
  for (const loser of ['A', 'B', 'both']) {
    const b = new CampaignBattle();
    kills(b, ...b.s.units.filter(u => loser === 'both' || u.side === loser).map(u => u.id));
    assert.deepEqual(b.s.result, loser === 'both' ? {winner: null, reason: 'double'} :
      {winner: loser === 'A' ? 'B' : 'A', reason: 'loss'});
    assert.equal(b.order(1, 'advance'), false);
    assert.equal(b.swap(), false);
    if (loser !== 'B') assert.equal(b.target(0), null);
    b.update(.2, {attack: true});
    assert.equal(b.s.t, 0);
  }
});

test('R02 · the next living commander issues orders while the archer retains control', () => {
  const b = new CampaignBattle();
  b.swap();
  kills(b, 'A01');
  assert.equal(b.s.result, null);
  assert.equal(b.s.selected, 'A05');
  assert.equal(b.s.commanders.A, 'A02');
  assert.ok(b.order(2, 'advance'));
  assert.equal(get(b, 'A03').order, 'advance');
  assert.equal(b.s.events.at(-1).issuer, 'A02');
  assert.ok(b.swap());
  assert.equal(b.s.selected, 'A02');
  kills(b, 'A02');
  assert.equal(b.s.selected, 'A03');
  assert.ok(b.order(3, 'advance'));
  assert.equal(b.s.events.at(-1).issuer, 'A03');
});

test('the archer can distinguish an empty bend from a cavalry sortie', () => {
  for (const bendVariant of ['road', 'reserve']) {
    const b = new CampaignBattle({scenario: 'bend', bendVariant});
    assert.equal(b.s.intel.road, null);
    assert.equal(b.s.intel.bendCheck, null);
    assert.ok(b.swap());
    assert.equal(!!b.s.intel.road, bendVariant === 'road');
    assert.equal(!!b.s.intel.bendCheck, bendVariant === 'reserve');
    const observation = b.s.intel.road ?? b.s.intel.bendCheck;
    assert.equal(observation.viewer, 'A05');
    assert.ok(b.swap());
    assert.equal(b.s.intel.road ?? b.s.intel.bendCheck, observation);
  }
});

test('Qız qalası · timed group orders win, remaining idle loses', () => {
  for (const lead of [true,false]) {
    const b = new CampaignBattle({scenario: 'open'});
    if (lead) {
      b.order(2, 'advance');
      b.order(3, 'advance');
    }
    for (let i = 0; i < 1800 && !b.s.result; i++) {
      if (lead && i === 50) b.order(4, 'advance');
      b.update(.2);
    }
    assert.equal(b.s.result.winner, lead ? 'A' : 'B');
    assert.equal(b.s.owner, b.s.result.winner);
  }
});
