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

// C3 · görünüş, yaddaş və əmrin icrası ayrı yoxlanır. sight yalnız
// idarəçinin gördüklərini qaytarır. Tam s.units oyunçu müşahidəsi deyil.
const {visible, visiblePoint, sight, firstHit} = globalThis.Battle;
const scene = scenario => create({scenario, bots:false});
const seen = s => [...sight(s)].sort();

test('Ssenari · naməlum giriş ilkin C2 quruluşuna qayıdır', () => {
  const expected = create();
  assert.equal(expected.scenario, 'classic');
  for (const scenario of ['','x',null,'__proto__','constructor','OPEN']) {
    assert.deepEqual(create({scenario}), expected);
  }
});

for (const scenario of ['classic','open','bend']) {
  test(`Ssenari · ${scenario} yenidən başlayanda yalnız döyüş nömrəsi dəyişir`, () => {
    const s = scene(scenario);
    const old = s.id;
    assert.equal(s.scenario, scenario);
    swap(s);
    order(s, 'advance','horse');
    run(s, 0.5, {dx:1, attack:true});
    kill(s, 'A01','B06');
    s.paused = true;
    assert.equal(restart(s,old), true);
    assert.equal(restart(s,old), false);
    assert.deepEqual(s, {...scene(scenario), id:old+1});
  });
}

for (const scenario of ['open','bend']) {
  test(`C3 · ${scenario} açılışında sərkərdənin və oxçunun fərqli baxışları`, () => {
    const s = scene(scenario);
    const open = scenario === 'open';
    const a = unit(s,'A01'), b = unit(s,'B06'), archer = unit(s,'A05');
    assert.deepEqual([a.x,a.y],open ? [8.8,-8] : [-5.8,-3]);
    assert.deepEqual([b.x,b.y],[14,2]);
    assert.deepEqual([archer.x,archer.y],[-0.15,-8.6]);
    assert.equal(visible(s,a,b),open);
    assert.equal(visible(s, a.id,b.id),open);
    assert.equal(visiblePoint(s,b.x,b.y),open);
    assert.ok(sight(s) instanceof Set);
    assert.equal(sight(s).has('B06'),open);
    assert.ok(ids('A').every(id => sight(s).has(id)));
    assert.equal(s.intel.road?.viewer ?? null,open ? 'A01' : null);
    assert.equal(s.intel.shield,null);
    const before = structuredClone(s.units);
    assert.ok(swap(s));
    assert.ok(visible(s,'A05','B06'));
    assert.ok(sight(s).has('B06'));
    assert.ok(sight(s).has('B03'));
    assert.equal(s.intel.road?.viewer,'A05');
    assert.equal(s.intel.shield?.id,'A03');
    assert.equal(s.intel.shield?.viewer,'A05');
    const hit = firstHit(s, archer, unit(s,'B03'), archer.id, 0.045);
    assert.equal(hit.target?.id,'A03');
    assert.ok(hit.t > 0 && hit.t < 1);
    assert.deepEqual(s.units,before);
    assert.ok(swap(s));
    assert.equal(sight(s).has('B06'),open);
    assert.equal(s.selected,'A01');
    assert.deepEqual(s.units,before);
    assert.equal(s.t,0);
  });
}

test('Görünüş · məsafə həddi, bağlı divar, ayrı qat və ölü müşahidəçi', () => {
  const s = scene('bend');
  const viewer = put(s,'A01',14,-20);
  const target = put(s,'B06',14,2);
  assert.ok(visible(s,viewer,target));
  target.y += 0.001;
  assert.equal(visible(s,viewer,target),false);
  put(s,'A01',4,-3);
  put(s,'B06',4,3);
  assert.equal(visible(s,viewer,target),false);
  assert.equal(visiblePoint(s,4,3),false);
  put(s,'A01',0,-3);
  put(s,'B06',0,3);
  assert.ok(visible(s,viewer,target));
  target.layer = 1;
  assert.equal(visible(s,viewer,target),false);
  assert.equal(visiblePoint(s,0,3,1),false);
  target.layer = 0;
  kill(s, 'A01');
  assert.equal(visible(s,viewer,target),false);
  kill(s, 'B06');
  assert.equal(visible(s,'A05','B06'),false);
  assert.equal(sight(s).has('B06'),false);
});

test('Görünüş · təkrar baxış məlumat yaratmır, köhnə müşahidə düşməni izləmir', () => {
  const s = scene('bend');
  const initial = structuredClone(s);
  for (let i=0;i<5;i++) {
    assert.equal(sight(s).has('B06'),false);
    assert.equal(visiblePoint(s,14,2),false);
  }
  assert.deepEqual(s,initial);
  swap(s);
  const record = structuredClone(s.intel.seen.B06);
  const road = structuredClone(s.intel.road);
  assert.deepEqual([record.x,record.y,record.viewer],[14,2,'A05']);
  swap(s);
  put(s,'B06',15,3);
  run(s,1);
  assert.equal(sight(s).has('B06'),false);
  assert.deepEqual(s.intel.seen.B06,record);
  assert.deepEqual(s.intel.road,road);
  swap(s);
  assert.ok(sight(s).has('B06'));
  const updated = s.intel.seen.B06;
  assert.deepEqual([updated.x,updated.y,updated.viewer,updated.t],[15,3,'A05',1]);
});

test('C3 · oxçu kənara çəkildikdə atış xətti açılır, ilkin əmr və sursat qalır', () => {
  const s = scene('bend');
  order(s,'hold','foot');
  order(s,'advance','horse');
  const cavalry = unit(s,'A06');
  swap(s);
  const shooter = unit(s,'A05');
  const hit = () => firstHit(s,shooter,unit(s,'B03'),shooter.id,0.045).target?.id;
  assert.equal(hit(),'A03');
  run(s,0.36,{dx:1});
  assert.equal(hit(),'B03');
  assert.ok(shooter.x > 1);
  const x = shooter.x;
  swap(s);
  assert.equal(shooter.x,x);
  assert.equal(cavalry.order,'advance');
  assert.equal(unit(s,'A03').order,'hold');
  checkShot(s,0);
});

// Eyni görünüş, divarın arxasında iki fərqli dünya. Müsbət cütdə
// eyni süvari maneəsiz istiqamətdə görünür və oxçu yayı gərir.
for (const side of ['A','B']) {
  test(`R04 · ${side} tərəfinin qərarına divar arxasındakı süvari təsir etmir`, () => {
    const sign = side === 'A' ? 1 : -1;
    const other = side === 'A' ? 'B' : 'A';
    const rider = other+'06', archer = side+'05';
    function trace(x, y, exposed) {
      const s = create({scenario:'bend'});
      put(s,archer,4,-3*sign);
      put(s,side+'04',1,-8*sign);
      put(s,side+'06',14,-10*sign);
      ids(other).forEach((id,i) => put(s,id,-6 + i*2,24*sign));
      put(s,rider,x,y*sign);
      assert.equal(order(s,'advance','archer',side+'01'),true);
      const decisions = [];
      for (let i=0;i<10;i++) {
        step(s,dt);
        const own = s.units.filter(u => u.side === side);
        assert.equal(own.some(u => visible(s,u,rider)),exposed);
        const snapshot = {own, orders:s.events.filter(e =>
          e.type === 'order' && e.issuer[0] === side)};
        if (side === 'A') {
          snapshot.sight = seen(s);
          snapshot.intel = s.intel;
        }
        decisions.push(structuredClone(snapshot));
      }
      assert.equal(unit(s,archer).draw > 0, exposed);
      return decisions;
    }
    const left = trace(3,3,false);
    const right = trace(6,3,false);
    assert.deepEqual(left,right);
    assert.notDeepEqual(left,trace(8,-3,true));
  });
}

test('C3 · yeni müşahidə alınana qədər gizli süvarinin yeri bilinmir', () => {
  const variants = [[14,2],[15,3]].map(([x,y]) => {
    const s = create({scenario:'bend'});
    put(s,'B06',x,y);
    run(s,1);
    return s;
  });
  const [a,b] = variants;
  assert.deepEqual(seen(a),ids('A'));
  assert.deepEqual(seen(a),seen(b));
  assert.deepEqual(a.intel,b.intel);
  assert.equal(a.intel.seen.B06,undefined);
  for (const s of variants) {
    assert.ok(swap(s));
    assert.ok(sight(s).has('B06'));
    assert.equal(s.intel.road.viewer,'A05');
    assert.equal(s.intel.road.t,1);
    assert.equal(s.intel.road.x,unit(s,'B06').x);
    assert.equal(s.intel.road.y,unit(s,'B06').y);
  }
  assert.notDeepEqual(a.intel.road,b.intel.road);
});

test('C3 · divar hədəfdən əvvəl gəlir, ölən dost artıq atışa mane olmur', () => {
  const s = scene('bend');
  const u = unit(s,'A05'), target = unit(s,'B03');
  const ray = () => firstHit(s,u,target,u.id,0.045);
  assert.equal(ray().target?.id,'A03');
  kill(s,'A03');
  assert.equal(ray().target?.id,'B03');
  put(s,'A05',-1.95,-8.6);
  assert.equal(visible(s,u,target),false);
  assert.equal(ray().target,null);
  near(ray().t,2.6/12.6);
  swap(s);
  assert.equal(s.intel.shield,null);
  assert.equal(s.intel.seen.B03,undefined);
});

test('C3 · açıq yolda yalnız əmrlə qələbə, sərkərdə yerində qalır', () => {
  const s = create({scenario:'open'});
  const commander = unit(s,'A01');
  assert.equal(s.intel.road?.viewer,commander.id);
  run(s,1);
  assert.ok(order(s,'advance','horse'));
  assert.ok(order(s,'advance','foot'));
  run(s,9);
  assert.equal(unit(s,'A05').ammo,8);
  assert.ok(order(s,'advance','archer'));
  run(s,40);
  assert.equal(s.result?.winner,'A');
  assert.equal(s.owner,'A');
  assert.equal(s.selected,'A01');
  assert.deepEqual([commander.x,commander.y],[8.8,-8]);
});

for (const scenario of ['bend','open']) {
  test(`C3 · ${scenario} gedişində A bir ox belə işlətmədən qalib gələ bilir`, () => {
    const s = create({scenario});
    if (scenario === 'bend') {
      assert.equal(s.intel.road,null);
      assert.ok(swap(s));
      run(s,1);
      assert.equal(s.intel.shield?.id,'A03');
      assert.equal(s.intel.road?.viewer,'A05');
      assert.ok(swap(s));
      run(s,1);
    } else run(s,2);
    assert.equal(s.selected,'A01');
    assert.ok(order(s,'advance','horse'));
    assert.equal(unit(s,'A03').order,'hold');
    run(s,4);
    assert.ok(order(s,'advance','foot'));
    run(s,2);
    const route = scenario === 'bend'
      ? [[1.1,1,0],[2.2,0,1]]
      : [[2.2,0,1],[0.76,-1,1],[0.94,-1,0]];
    for (const [t,dx,dy] of route) run(s,t,{dx,dy,attack:true});
    run(s,30,{attack:true});
    assert.equal(s.result?.winner,'A');
    assert.equal(s.owner,'A');
    assert.equal(unit(s,'A05').ammo,8);
    assert.equal(s.ownershipChanges,1);
  });
}

test('L1 · sürücüsüz at öz qatında qalır və aşağıdakı yolu kəsmir', () => {
  for (const layer of [0,1]) {
    const s = scene('bend');
    put(s,'B06',0,0).layer = layer;
    const archer = put(s,'A05',0,-2);
    swap(s);
    kill(s,'B06');
    const horse = s.horses[0];
    assert.equal(horse.layer,layer);
    assert.equal(visiblePoint(s,horse.x,horse.y,horse.layer),layer === 0);
    run(s,1.5,{dy:1});
    assert.ok(layer ? archer.y > 1 : archer.y < 0);
  }
});

test('L1 · bot başqa qatda qalan atdan yayınmaq üçün istiqamətini dəyişmir', () => {
  function route(x,layer) {
    const s = create({scenario:'bend'});
    put(s,'B06',x,-7.3).layer = layer;
    kill(s,'B06');
    order(s,'advance','horse');
    run(s,0.16);
    const a = unit(s,'A06');
    return [a.x,a.y,a.dir];
  }
  const clear = route(18,0);
  assert.deepEqual(route(14,1),clear);
  assert.notDeepEqual(route(14,0),clear);
});

// Sabit toxum uğursuz gedişi təkrarlamağa imkan verir. Bu, çətinlik və
// insan davranışı haqqında ölçmə deyil. İstiqamət, əmr və seçim dəyişir.
test('96 qarışıq gediş · saat, sursat, varis, görünüş, yaddaş və təkrar', () => {
  let seed = 21947;
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (const scenario of ['classic','open','bend']) {
    const s = create({scenario});
    for (let attempt = 0; attempt < 32; ++attempt) {
      let time = 0, ammo = 16, input = {}, next = 0;
      const old = s.id;
      for (let i = 0; i <= 18000 && !s.result; ++i) {
        if (i === next) {
          next += Math.round(random()*125) + 3;
          if (random() < 0.72) order(s, random() < 0.8 ? 'advance' : 'hold',
            ['foot','all','horse','archer'][Math.floor(random()*4)]);
          if (random() < 0.25) swap(s);
          input = {dx: Math.round(random()*2) - 1, dy: Math.round(random()*1.5-0.25),
            attack: random() < 0.66, block: random() < 0.1};
        }
        const prior = {...s.intel.seen};
        step(s,dt,input);
        assert.ok(s.t >= time && s.t <= 360 && s.zone.time >= 0 && s.zone.time <= 30);
        time = s.t;
        assert.equal(s.units.length,12);
        assert.equal(s.units.filter(u => u.mounted && u.hp > 0).length + s.horses.length,4);
        let remaining = 0;
        for (const u of s.units) {
          assert.ok(Number.isFinite(u.x + u.y + u.dir + u.hp + u.ammo));
          assert.ok(u.hp >= 0 && u.hp <= u.maxHp && u.ammo >= 0 && u.ammo <= 8);
          remaining += u.ammo;
        }
        assert.ok(remaining <= ammo && remaining + s.arrows.length <= 16);
        ammo = remaining;
        for (const side of ['A','B']) {
          const live = s.units.filter(u => u.side === side && u.hp > 0);
          const expected = live.map(u => u.id).sort()[0] ?? null;
          assert.equal(s.commanders[side],expected);
        }
        assert.ok(s.result || unit(s,s.selected)?.hp > 0);
        assert.ok(s.ownershipChanges <= 1);
        if (scenario === 'classic' || s.result) continue;
        const current = sight(s);
        for (const u of s.units) {
          assert.equal(current.has(u.id),visible(s,s.selected,u));
          if (u.side === 'A') continue;
          const note = s.intel.seen[u.id];
          if (current.has(u.id)) {
            assert.equal(note?.viewer,s.selected);
            assert.equal(note?.t,s.t);
            assert.equal(note?.x,u.x);
            assert.equal(note?.y,u.y);
          } else assert.deepEqual(note,prior[u.id]);
        }
      }
      assert.ok(s.result, `${scenario} · ${attempt+1}`);
      assert.equal(s.events.filter(e => e.type === 'result').length,1);
      assert.ok(restart(s,old));
      assert.equal(restart(s,old),false);
      assert.deepEqual(s,{...create({scenario}),id:old+1});
    }
  }
});
