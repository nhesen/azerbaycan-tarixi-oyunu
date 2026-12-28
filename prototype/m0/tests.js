'use strict';

// node tests.js — sənəddəki gözləntilərdən çıxarılan sınaqlar.
// settle girişləri verilmiş andakı nəticəni təcrid edir.
// "step" sınaqları isə hərəkət və döyüş dövrəsini də işlədir.
const test = require('node:test');
const assert = require('node:assert/strict');
require('./battle.js');
const {create, step, settle, swap, cancel, order, restart} = globalThis.Battle;
const dt = 0.020;
const unit = (s, id) => s.units.find(u => u.id === id);
const put = (s, id, x = 0, y = 9) => Object.assign(unit(s, id), {x, y});
const ids = side => [1, 2, 3, 4, 5, 6].map(n => side + '0' + n);
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, `${x} ≠ ${y}`);
const kill = (s, ...kills) => settle(s, 0, {kills});

function start(time = 0, occupant) {
  const s = create({bots: false});
  s.t = time;
  if (occupant) put(s, occupant);
  settle(s, 0);
  return s;
}

function run(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds / dt); ++i) step(s, dt, input);
}

function result(s, t, winner, reason) {
  near(s.t, t);
  assert.equal(s.result?.winner, winner);
  assert.equal(s.result?.reason, reason);
  assert.equal(s.owner, winner || 'B');
}

test('C2 · 12 döyüşçü, 4 atlı, iki oxçu və boş meydan', () => {
  const s = create();
  assert.equal(s.t, 0);
  assert.equal(s.owner, 'B');
  assert.equal(s.selected, 'A01');
  assert.deepEqual(s.commanders, {A: 'A01', B: 'B01'});
  assert.equal(s.zone.time, 0);
  assert.equal(s.units.length, 12);
  assert.equal(s.horses.length, 0);
  for (const side of ['A', 'B']) {
    const team = ids(side).map(id => unit(s, id));
    assert.ok(team.every(u => u.hp > 0 && u.hp === u.maxHp && u.order === 'hold'));
    assert.deepEqual(team.filter(u => u.mounted).map(u => u.n), [1, 6]);
    assert.equal(team[4].ammo, 8);
    assert.deepEqual(team.map(u => [u.x, u.y]), side === 'A'
      ? [[-4,-18],[-1,-13],[0,-13],[1,-13],[2,-16],[14,-15]]
      : [[-4,25],[1,20],[0,20],[-1,20],[-2,22],[14,21]]);
  }
});

test('M0-01 · 129-da giriş sayğacı silir, 135-də yeni 30 saniyə başlayır', () => {
  const s = start(100, 'A02');
  settle(s, 29);
  near(s.zone.time, 29);
  put(s, 'B02', 3, 10);
  settle(s, 0);
  assert.equal(s.zone.contested, true);
  near(s.zone.time, 0);
  settle(s, 6);
  put(s, 'B02', 1, 20);
  settle(s, 0);
  near(s.zone.time, 0);
  assert.equal(s.zone.side, 'A');
  settle(s, 30 - dt);
  assert.equal(s.result, null);
  settle(s, dt);
  result(s, 165, 'A', 'control');
});

for (const [t, end, winner, reason] of [
  [329, 359, 'A', 'control'], [330, 360, 'A', 'control'], [331, 360, null, 'time']
]) {
  test(`M0-02 · step · ${t}-dən tək nəzarət, yekun ${end}`, () => {
    const s = start(t, 'A02');
    run(s, end - t - dt);
    assert.equal(s.result, null);
    step(s, dt);
    result(s, end, winner, reason);
    near(s.zone.time, end - t);
    run(s, 1);
    result(s, end, winner, reason);
  });
}

for (const offset of [-dt, 0, dt]) {
  test(`M0-03 · B xəttə ${360 + offset}-də çatır`, () => {
    const s = start(330, 'A02');
    settle(s, 30 - dt);
    assert.equal(s.result, null);
    if (offset <= 0) {
      put(s, 'B02', 5, 9);
      settle(s, dt + offset);
      near(s.zone.time, 0);
      if (offset < 0) settle(s, dt);
      result(s, 360, null, 'time');
    } else {
      settle(s, dt);
      result(s, 360, 'A', 'control');
      put(s, 'B02', 5, 9);
      settle(s, dt);
      result(s, 360, 'A', 'control');
      near(s.zone.time, 30);
    }
  });
}

for (const gap of [0, dt, null]) {
  test(`M0-04 · A02 → A03, fasilə ${gap ?? 'daimi'}`, () => {
    const s = start(100, 'A02');
    settle(s, 15);
    put(s, 'A02', -6, 9);
    if (gap !== 0) {
      settle(s, 0);
      near(s.zone.time, 0);
      if (gap === null) {
        settle(s, 245);
        return result(s, 360, null, 'time');
      }
      settle(s, gap);
    }
    put(s, 'A03');
    settle(s, 0);
    near(s.zone.time, gap === 0 ? 15 : 0);
    settle(s, gap === 0 ? 15 : 30);
    result(s, gap === 0 ? 130 : 145 + dt, 'A', 'control');
  });
}

test('M0-05 · sərhəd daxildir, yaralı iştirak edir, ölü və sahibsiz at sayılmır', () => {
  for (const [x, y] of [[-5,5],[-5,13],[5,5],[5,13]]) {
    const s = start();
    put(s, 'A06', x, y).hp = 1;
    settle(s, 0);
    settle(s, 2);
    near(s.zone.time, 2);
    kill(s, 'A06');
    assert.equal(s.horses.length, 1);
    assert.equal(s.zone.side, null);
    near(s.zone.time, 0);
    put(s, 'A02', x, y);
    kill(s, 'A02');
    settle(s, 1);
    assert.equal(s.zone.side, null);
  }
});

for (const both of [false, true]) {
  test(`M0-06 · 150-də tam itki nəzarətdən üstündür, ikiqat itki = ${both}`, () => {
    const s = start(120, both ? 'A01' : 'A02');
    kill(s, ...ids('B').slice(1), ...(both ? ids('A').slice(1) : []));
    settle(s, 30 - dt);
    assert.equal(s.result, null);
    settle(s, dt, {kills: both ? ['A01', 'B01'] : ['B01']});
    result(s, 150, both ? null : 'A', both ? 'double' : 'loss');
    near(s.zone.time, both ? 0 : 30);
    assert.equal(s.commanders.B, null);
    if (both) assert.equal(s.commanders.A, null);
  });
}

test('M0-07 · step · fasilədə 250 addım sonra 129 və 29 dəyişmir', () => {
  const s = start(100, 'A02');
  run(s, 29);
  near(s.t, 129);
  near(s.zone.time, 29);
  s.paused = true;
  cancel(s);
  const x = unit(s, 'A01').x;
  run(s, 5, {dx: 1, dy: 0, attack: true});
  near(unit(s, 'A01').x, x);
  near(s.t, 129);
  near(s.zone.time, 29);
  assert.equal(s.result, null);
  s.paused = false;
  run(s, 1);
  result(s, 130, 'A', 'control');
});

test('M0-07d · step · oxçuya keçid saatı saxlamır', () => {
  const s = start(100, 'A02');
  settle(s, 29);
  assert.ok(swap(s));
  assert.equal(s.selected, 'A05');
  run(s, 5);
  result(s, 130, 'A', 'control');
});

test('M0-08 · itirilən oxçuya keçmək olmaz, yaralı komandirə yol tələb olunmur', () => {
  const s = start();
  kill(s, 'A05');
  assert.equal(swap(s), false);
  assert.equal(s.selected, 'A01');
  const b = start();
  const c = put(b, 'A01', -4, 4);
  c.hp = 1;
  assert.ok(swap(b));
  assert.equal(b.selected, 'A05');
  assert.ok(swap(b));
  assert.equal(b.selected, 'A01');
  assert.deepEqual([c.hp, c.x, c.y], [1, -4, 4]);
});

test('M0-09 · hər iki sərkərdə eyni anda itir, iki varis və bir aktiv oxçu qalır', () => {
  const s = start();
  swap(s);
  kill(s, 'A01', 'B01');
  assert.equal(s.result, null);
  assert.equal(s.selected, 'A05');
  assert.deepEqual(s.commanders, {A:'A02', B:'B02'});
  for (const side of ['A','B']) {
    assert.equal(unit(s, side+'06').order, 'hold');
    assert.ok(order(s, 'advance', 'horse', side+'02'));
    assert.equal(unit(s, side+'06').order, 'advance');
  }
  swap(s);
  assert.equal(s.selected, 'A02');
});

for (const [kills, target] of [
  [['A05'], 'A01'], [['A01','A05','A02','A06'], 'A03'], [ids('A'), null]
]) {
  test(`M0-10 · idarə itiriləndə hədəf ${target ?? 'yoxdur'}`, () => {
    const s = start();
    swap(s);
    kill(s, ...kills);
    assert.equal(s.commanders.A, target);
    assert.equal(s.selected, target);
    if (!target) result(s, 0, 'B', 'loss');
    else assert.equal(s.result, null);
  });
}

function drawBow(s) {
  assert.ok(swap(s));
  run(s, 0.5, {aim: Math.PI / 2, attack:true});
  assert.ok(unit(s,'A05').draw > 0);
  assert.equal(s.arrows.length, 0);
}

function checkShot(s, count) {
  assert.equal(unit(s,'A05').ammo, 8 - count);
  assert.equal(s.arrows.length, count);
  if (count) assert.equal(s.arrows[0].owner, 'A05');
}

test('M0-11a · step · gərilmiş yayla keçid avtomatik atış yaratmır', () => {
  const s = start();
  drawBow(s);
  swap(s);
  cancel(s);
  step(s, dt);
  assert.equal(s.selected, 'A01');
  checkShot(s, 0);
});

test('M0-11b · step · bir gərmə və buraxılış, iki boş giriş, bir ox', () => {
  const s = start();
  drawBow(s);
  step(s, dt, {attack:false});
  step(s, dt);
  step(s, dt);
  checkShot(s, 1);
});

for (const [code, lossTime, change, cancelled, arrows] of [
  ['11c', null, false, true, 0],
  ['12a', -1, true, false, 0],
  ['12b', 0, true, false, 0],
  ['12c', 1, true, false, 1],
  ['12d', null, true, false, 1],
  ['12e', null, true, true, 0]
]) {
  test(`M0-${code} · buraxılışın sərhədi, uçuş sayı ${arrows}`, () => {
    const s = start();
    drawBow(s);
    if (lossTime === -1) kill(s,'A05');
    settle(s, dt, {kills: lossTime === 0 ? ['A05'] : [],
      swap: change, cancel: cancelled, release: 'A05'});
    if (lossTime === 1) settle(s, dt, {kills:['A05']});
    assert.equal(s.selected, change ? 'A01' : 'A05');
    checkShot(s, arrows);
  });
}

test('M0-13 · hər iki tərəfin boş atı sərhəddədir, yalnız sağ piyada sayılır', () => {
  const s = start();
  put(s,'A01', -5, 9);
  put(s,'B06', 5, 9);
  kill(s,'A01','B06');
  kill(s,'A01','B06');
  assert.equal(s.horses.length, 2);
  assert.deepEqual(s.horses.map(h => h.x).sort((a,b) => a-b), [-5,5]);
  assert.equal(s.selected, 'A02');
  assert.equal(unit(s,'A02').mounted, false);
  assert.equal(s.zone.side, null);
  put(s,'B02');
  settle(s);
  settle(s, 1);
  assert.equal(s.zone.side, 'B');
  near(s.zone.time, 1);
});

for (const control of [true, false]) {
  test(`M0-14 · ${control ? 'nəzarətlə' : 'tam itki ilə'} yekun, tək təkrar, köhnə girişlərin rəddi`, () => {
    const s = start(135, control ? 'A02' : null);
    const old = s.id;
    unit(s,'A05').ammo = 1;
    unit(s,'B05').ammo = 2;
    settle(s, 30, {kills: control ? [] : ids('B')});
    const reason = control ? 'control' : 'loss';
    result(s, 165, 'A', reason);
    assert.equal(s.ownershipChanges, 1);
    for (let i = 0; i < 2; i++) {
      assert.equal(order(s, 'advance'), false);
      assert.equal(swap(s), false);
      settle(s, dt, {kills:ids('A')});
      step(s, dt, {dx:1, attack:true});
      result(s, 165, 'A', reason);
    }
    assert.equal(s.events.filter(e => e.type === 'result').length, 1);
    assert.equal(s.ownershipChanges, 1);
    assert.equal(restart(s, old), true);
    assert.equal(restart(s, old), false);
    assert.equal(s.id, old + 1);
    assert.equal(s.ownershipChanges, 0);
    assert.equal(order(s, 'advance', 'horse', 'A01', old), false);
    settle(s, dt, {id: old, kills: ids('B'), release:'A05'});
    assert.equal(s.result, null);
    assert.equal(s.t, 0);
    assert.equal(s.zone.time, 0);
    assert.equal(s.selected, 'A01');
    assert.equal(s.horses.length, 0);
    assert.equal(s.units.filter(u => u.hp > 0 && u.order === 'hold').length, 12);
    checkShot(s, 0);
    assert.equal(unit(s,'B05').ammo, 8);
  });
}

for (const side of ['A','B']) {
  test(`M0-15 · ${side}03 → 04, gecikmiş əmr rədd edilir, oxçu idarədə qalır`, () => {
    const s = start();
    const [c1, c2, c3, c4, archer, horse] = ids(side);
    s.selected = archer; // B üçün ayrıca güzgü gedişidir.
    s.units.reverse();   // Təsadüfi siyahı sırası varisi seçməməlidir.
    const u = unit(s, c3);
    const [x, y] = [u.x, u.y];
    u.hp = 1;
    kill(s, c2, c1);
    assert.equal(s.commanders[side], c3);
    assert.equal(s.selected, archer);
    assert.deepEqual([u.hp, u.mounted, u.x, u.y], [1, false, x, y]);
    assert.equal(unit(s,horse).order,'hold');
    assert.equal(order(s,'advance','horse',c3), true);
    assert.equal(unit(s,horse).order,'advance');
    assert.equal(order(s,'hold','horse',c1), false);
    assert.equal(order(s,'hold','horse',c4), false);
    assert.equal(unit(s,horse).order,'advance');
    kill(s, c3);
    assert.equal(s.commanders[side], c4);
    assert.equal(unit(s,horse).order,'advance');
    assert.equal(order(s,'hold','horse',c3), false);
    assert.equal(order(s,'hold','horse',c4), true);
    assert.equal(unit(s,horse).order,'hold');
    assert.equal(s.selected, archer);
    assert.equal(unit(s,archer).ammo, 8);
    assert.deepEqual(s.events.filter(e => e.type === 'command').map(e => e.id), [c3, c4]);
    assert.equal(swap(s), true);
    assert.equal(s.selected, c4);
  });
}

for (const extra of [false, true]) {
  test(`M0-16 · oxçu komandirdir, əmr alan süvari ${extra ? 'var' : 'yoxdur'}`, () => {
    const s = start(0, 'A05');
    swap(s);
    unit(s,'A05').ammo = 7;
    settle(s, 10);
    kill(s, ...ids('A').filter(id => id !== 'A05' && (!extra || id !== 'A06')));
    assert.equal(s.commanders.A, 'A05');
    assert.equal(s.selected, 'A05');
    assert.equal(s.result, null);
    near(s.zone.time, 10);
    assert.equal(order(s,'advance','horse'), extra);
    if (extra) assert.equal(unit(s,'A06').order,'advance');
    else assert.equal(order(s,'advance'), false);
    swap(s);
    assert.equal(s.selected,'A05');
    assert.equal(unit(s,'A05').ammo, 7);
    assert.equal(s.arrows.length, 0);
    settle(s, 1);
    near(s.zone.time, 11);
    settle(s, 19);
    result(s, 30, 'A', 'control');
  });
}

// Bu hissə fiziki gedişi yoxlayır. Qəbul üçün real oyunçu, kamera,
// cihaz, qrafik kadr və idarəetmə düymələri ayrıca sınaq tələb edir.
for (const layer of [0, 1]) {
  test(`M0-05 · step · B06 küncü iki kadr arasında keçir, qat L${layer}`, () => {
    const s = start(100, 'A02');
    settle(s, 10);
    // Sürəti ayrıca ölçürük. Yolu 20 ms ərzində elə qururuq ki,
    // hər iki son nöqtə kənarda, ortadakı 12 ms isə meydanda olsun.
    const probe = start();
    probe.selected = s.selected = 'B06';
    const input = {dx:-1, dy:-1};
    const before = unit(probe, 'B06').x;
    step(probe, dt, input);
    const d = before - unit(probe, 'B06').x;
    assert.ok(d > 0);
    const b = put(s, 'B06', 5 + 0.2*d, 5 + 0.8*d);
    b.layer = layer;
    step(s, dt, input);
    assert.ok(b.y < 5);
    assert.equal(s.zone.side, 'A');
    near(s.zone.time, layer ? 10.02 : 0.004);
    run(s, 31);
    result(s, layer ? 130 : 140.016, 'A','control');
  });
}

test('M0-09e · eyni anda ölən idarəçinin köhnə seçimi yeni komandiri üstələmir', () => {
  const s = start();
  settle(s, dt, {kills:['A01'], swap:true});
  assert.equal(s.selected,'A02');
  assert.equal(s.commanders.A,'A02');
});

test('M0-13a · step · qapının ortasında boş at olduqda kənardan sızmaq olmur', () => {
  for (const x of [-1.2, 0, 1.2]) {
    for (const blocked of [false,true]) {
      const s = start();
      swap(s);
      const a = put(s, 'A05', x,-2);
      if (blocked) {
        put(s, 'A06',0,0);
        kill(s,'A06');
      }
      run(s, 1.5, {dy:1});
      assert.ok(blocked ? a.y < 0 : a.y > 1, `x=${x}, y=${a.y}, maneə=${blocked}`);
    }
  }
});

for (const [name, x, clear] of [
  ['qalxan', -0.15, false], ['açıq', 1.05, true], ['daş', -1.95, false]
]) {
  test(`C3 · step · oxun ilk təması, ${name}`, () => {
    const s = start();
    swap(s);
    put(s, 'A05', x,-8.60);
    const ally = put(s,'A03',0,-4);
    const target = put(s,'B03',0,4);
    run(s, 0.5, {attack:true, aim:Math.atan2(12.6,-x)});
    step(s,dt);
    checkShot(s,1);
    run(s,1);
    assert.equal(ally.hp, ally.maxHp);
    assert.equal(target.hp < target.maxHp, clear);
    assert.equal(s.arrows.length,0);
  });
}

test('M0-15 · step · A03 əmri hərəkətə çevrilir, B03 süni intellekti də davam edir', () => {
  const s = create();
  swap(s);
  kill(s, 'A01', 'A02', 'B01', 'B02');
  assert.equal(s.selected,'A05');
  assert.equal(order(s,'advance','horse','A03'),true);
  assert.equal(order(s,'hold','horse','A01'),false);
  const a = unit(s,'A06');
  const b = unit(s,'B06');
  const startY = a.y;
  const startB = b.y;
  run(s,3);
  assert.ok(a.y > startY + 0.25);
  assert.ok(b.y < startB - 0.25);
  assert.ok(s.events.some(e => e.type === 'order' && e.issuer === 'B03'));
  assert.equal(unit(s,'A04').order,'hold');
  kill(s, 'A03');
  assert.ok(order(s,'hold','horse','A04'));
  const y = a.y;
  run(s, 0.5);
  near(a.y, y);
});

test('6+6 · passiv oyunçu qarşısında yerli rəqib meydanı tutur, əvvəlki sahib dəyişmir', () => {
  const s = create();
  run(s, 360);
  assert.equal(s.result?.winner, 'B');
  assert.equal(s.result?.reason, 'control');
  assert.ok(s.t > 30 && s.t <= 360);
  assert.equal(s.ownershipChanges, 0);
  near(s.zone.time, 30);
});

test('L1 · step · üst qatda olan hədəfə aşağı qatdan üfüqi ox dəymir', () => {
  for (const layer of [0, 1]) {
    const s = start();
    put(s, 'A05', 0, 6);
    const target = put(s,'B03', 0, 11);
    target.layer = layer;
    drawBow(s);
    run(s, 0.4);
    assert.equal(target.hp < target.maxHp, layer === 0);
  }
});

test('R06 · step · ön blok qoruyur, arxadan zərbəni saxlamır', () => {
  for (const [block, aim, guarded] of [
    [false, Math.PI/2, false], [true, Math.PI/2, true], [true, -Math.PI/2, false]
  ]) {
    const s = create();
    const a = put(s, 'A01', 12, -8);
    put(s, 'B02',12,-6.5);
    step(s, dt, {block, aim});
    assert.equal(a.hp === a.maxHp, guarded);
  }
});

test('M0-06b · step · iki son zərbə eyni anda dəyir, siyahı sırası nəticəni dəyişmir', () => {
  for (const reverse of [false, true]) {
    const s = create();
    put(s, 'A01', 12,-8).hp = 1;
    put(s, 'B01', 12,-6.5).hp = 1;
    kill(s, ...s.units.filter(u => u.n !== 1).map(u => u.id));
    if (reverse) s.units.reverse();
    step(s,dt,{aim:Math.PI/2, attack:true});
    result(s, dt, null, 'double');
    const hits = s.events.filter(e => e.type === 'hit');
    assert.equal(hits.length,2);
    for (const hit of hits) near(hit.t, dt);
    assert.equal(s.events.filter(e => e.type === 'result').length,1);
    assert.equal(s.ownershipChanges,0);
  }
});

// İki təkrarlana bilən gediş. Balans dəyişirsə, qələbəni mümkün edən
// real girişləri yenidən tapın. Yekun və sursat tələblərini saxlayın.
test('6+6 · yalnız bölük əmrləri ilə, idarəçi dəyişikliyi olmadan qələbə mümkündür', () => {
  const s = create();
  order(s, 'advance','foot');
  order(s, 'advance','horse');
  run(s,8);
  assert.ok(order(s,'advance','archer'));
  run(s,42);
  assert.equal(s.result?.winner,'A');
  assert.equal(s.owner,'A');
  assert.equal(s.selected,'A01');
});

test('6+6 · A tərəfi bir ox da işlətmədən qələbə qazana bilir', () => {
  const s = create();
  order(s,'advance','foot');
  order(s,'advance','horse');
  for (let i = 0; i < 2500 && !s.result; ++i) {
    const u = unit(s,s.selected);
    const move = s.t < 0.8 ? {dx:1} : u.y < 7 ? {dy:1} : {};
    step(s,dt,{...move, attack: s.t > 5});
  }
  assert.equal(s.result?.winner,'A');
  assert.equal(s.owner,'A');
  assert.equal(unit(s,'A05').ammo,8);
});
