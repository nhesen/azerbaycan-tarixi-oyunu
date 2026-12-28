'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./battle.js');
const {create,step,settle,firstHit} = globalThis.Battle;

// A01 swings north. For a real arrow the player controls the defending B03
// while A05 has already committed a release. No two fighters overlap.
function strike(sword,guard,wall,offset,reverse) {
  const s = create({bots:sword});
  step(s,1);
  const put = (id,x,y) => Object.assign(s.units.find(u=>u.id===id),{x,y});
  const pad = sword ? .19 : .045;
  const attacker = put(sword ? 'A01' : 'A05',wall ? 8 : 14,wall ? -1.86 : 0);
  const gap = wall ? .415 : sword ? .45 : .40;
  // At x=8 the south face of the wall starts at y=-1. The body centre
  // lies outside that wall. Its padded arc just reaches the same corner.
  const y = wall ? -1 + Math.sqrt((.39 + pad)**2-gap**2) + offset : 1.4;
  const defender = put('B03',attacker.x + gap,y);
  const body = wall ? null : put('B02',attacker.x - gap,y + offset);
  if (body) body.cool=1;
  defender.block = guard!=='none';
  defender.cool = defender.block ? 1 : .2;
  defender.dir = guard==='rear' ? Math.PI/2 : -Math.PI/2;
  // Give the rear-facing bot a closer target behind it so its guard stays up.
  if (sword && guard==='rear') put('A02',defender.x,defender.y+1);
  if (reverse) s.units.reverse();
  const len = sword ? 2.22 : 3;
  const end = {x:attacker.x,y:attacker.y+len};
  const prediction = firstHit(s,attacker,end,attacker.id,pad);
  if (sword) {
    step(s,.02,{attack:true,aim:Math.PI/2});
  } else {
    s.selected=defender.id;
    settle(s,0,{release:attacker.id});
    assert.equal(s.arrows.length,1);
    step(s,.06,{block:defender.block,aim:defender.dir});
    assert.equal(attacker.ammo,7);
    assert.equal(s.arrows.length,0);
  }
  assert.equal(defender.block,guard!=='none');
  if (guard==='rear') assert.ok(Math.sin(defender.dir)>.32);
  if (guard==='front') assert.ok(Math.sin(defender.dir)<-.32);
  const contacts = s.events.filter(e=>e.from===attacker.id && ['hit','block'].includes(e.type));
  return {
    prediction:prediction.target?.id ?? null,
    contacts:contacts.map(e=>[e.type,e.id]),
    damage:[body ? body.maxHp-body.hp : 0,defender.maxHp-defender.hp]
  };
}

for (const sword of [true,false]) {
  const weapon = sword ? 'qılınc' : 'ox';
  const amount = sword ? 39 : 64;
  for (const [guard,label] of [['front','ön blok'],['rear','arxa blok'],['none','iki bədən']]) {
    test(`QA-108 · ${weapon} · ${label} · eyni təmas və ±5 sm, hər iki sıra`, () => {
      for (const offset of [-.05,.05,0]) {
        const first = offset>0 || (offset===0 && guard==='front') ? 'B03' : 'B02';
        const blocked = first==='B03' && guard==='front';
        const expected = {
          prediction:first,
          contacts:[[blocked ? 'block' : 'hit',first]],
          damage:[first==='B02' ? amount : 0,first==='B03' && !blocked ? amount : 0]
        };
        for (const reverse of [false,true])
          assert.deepEqual(strike(sword,guard,false,offset,reverse),expected);
      }
    });
  }
  test(`QA-108 · ${weapon} · divar yalnız bərabərlikdə və daha erkən təmasda üstündür`, () => {
    for (const offset of [-.05,.05,0]) for (const guard of ['front','none']) {
      const before = offset<0;
      const expected = {
        prediction:before ? 'B03' : null,
        contacts:before ? [[guard==='front' ? 'block' : 'hit','B03']] : [],
        damage:[0,before && guard==='none' ? amount : 0]
      };
      for (const reverse of [false,true])
        assert.deepEqual(strike(sword,guard,true,offset,reverse),expected);
    }
  });
}
