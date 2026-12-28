// Şərur mətn layihəsi olan inteqrasiya qovluğunda işlədilir.
// Bu sınaq istinad bütövlüyünü ölçür. Mənbə və fakt yoxlaması redaktora qalır.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const read = name => readFileSync(join(__dirname,'history',name), 'utf8');
const data = () => JSON.parse(read('serur.az.json'));
const rows = p => [...p.prologue, ...p.cards, ...p.equipment, ...p.museum];
const present = v => typeof v === 'string' && v.trim().length > 0;

function refs(p, md) {
  const sources = new Map();
  for (const [,key,url] of md.matchAll(/^\|\s*([A-Z0-9]+)\s*\|\s*\[[^\]]+\]\((https:\/\/[^)\s]+)\)/gm)) {
    assert.ok(!sources.has(key), 'Təkrarlanan mənbə açarı '+key);
    sources.set(key, new URL(url));
  }
  const seen = new Set();
  for (const item of rows(p)) {
    assert.ok(present(item.id) && !seen.has(item.id), 'Kart açarı '+item.id);
    seen.add(item.id);
    assert.ok(Array.isArray(item.sources) && item.sources.length, item.id);
    assert.equal(new Set(item.sources).size, item.sources.length, item.id);
    for (const key of item.sources)
      assert.ok(sources.has(key), item.id+' üçün mənbə tapılmadı '+key);
  }
  return sources;
}

test('Tarix · Azərbaycan dilindəki kartlar və istinadlar',()=>{
  const p=data();
  assert.equal(p.locale,'az');
  assert.equal(p.sourceFile,'serur-sources.md');
  const sources=refs(p,read(p.sourceFile));
  assert.ok(sources.has('HCR18187'));
  assert.ok(sources.has('MATM3764'));
  for (const key of ['fact','fiction','limit','playerResult']) assert.ok(present(p.labels[key]));
  assert.notEqual(p.labels.fact,p.labels.fiction);
  assert.notEqual(p.labels.fact,p.labels.playerResult);
  for (const item of rows(p))
    for (const k of ['title','fact','evidence','limit']) assert.ok(present(item[k]),item.id+' '+k);
});

test('Tarix · Cəbani, Bakı, Şərur və Təbriz ardıcıllığı',()=>{
  const p=data();
  const events = [...p.prologue, ...p.cards];
  const expected=[['cebani-1500',1500],['baki-1501',1501],['serur-1501-vadi',1501],
    ['serur-1501-netice',1501],['serur-1501-tebriz',1501]];
  assert.deepEqual(events.filter(x=>expected.some(([id])=>id===x.id)).map(x=>[x.id,x.year]),expected);
  for (const entry of [...events,...p.equipment]) {
    assert.ok(present(entry.fiction),entry.id);
    assert.notEqual(entry.fact,entry.fiction,entry.id);
  }
  for(const id of ['serur-1501-qizilbas','serur-1501-agqoyunlu']){
    const item=p.equipment.find(x=>x.id===id);
    assert.ok(item);
    assert.equal(item.evidence,'Dövr üzrə müqayisə');
  }
});

test('Tarix · Təbriz şahisinin ili və əşyaların mənbə açarları',()=>{
  const p=data();
  const coin=p.museum.find(x=>x.id==='muzey-tebriz-sahi');
  const axe=p.museum.find(x=>x.id==='muzey-teberzin');
  assert.ok(coin?.sources.includes('HCR18187'));
  assert.ok(axe?.sources.includes('MATM3764'));
  for(const item of [coin,axe])assert.equal(item.fiction,undefined);
  for(const year of [/\b928\b/,/\b1522\b/])assert.match(coin.fact,year);
  assert.doesNotMatch(coin.fact,/\b1501\b/);
});

test('Tarix · qəsdən pozulmuş açar, istinad və təkrarlanan sətir rədd edilir',()=>{
  const p=data(), md=read('serur-sources.md');
  refs(p,md);
  const duplicate=structuredClone(p);
  duplicate.cards[0].id=duplicate.prologue[0].id;
  assert.throws(()=>refs(duplicate,md), /Kart açarı/);
  const missing=structuredClone(p);
  missing.cards[0].sources=['UNKNOWN'];
  assert.throws(()=>refs(missing,md), /mənbə tapılmadı/);
  assert.throws(()=>refs(p,md+'\n'+md), /Təkrarlanan mənbə/);
});
