'use strict';
// Editorial checks for this episode. No network calls or archive downloads.
const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const read=name=>readFileSync(join(__dirname,'history',name),'utf8');
const episode=()=>JSON.parse(read('serur.az.json'));
const notes=()=>read('serur-sources.md');

function review(p,md) {
  const all=[...p.prologue,...p.cards,...p.equipment,...p.museum];
  const index=new Map(all.map(c=>[c.id,c]));
  assert.equal(index.size,all.length);
  const sources=new Map();
  for (const [,id,link] of md.matchAll(/^\| ([A-Z0-9]+) \| \[[^\]]+\]\((https:\/\/[^)\s]+)\)/gm)) {
    assert.ok(!sources.has(id),id);
    sources.set(id,new URL(link));
  }
  const used=new Set();
  for (const c of all) {
    for (const key of c.sources) {
      assert.ok(sources.has(key),key);
      used.add(key);
    }
    assert.ok(c.limit.trim() && c.fact.trim() && c.evidence.trim(),c.id);
    assert.ok(!Object.hasOwn(c,'playerResult'),c.id);
    if (p.museum.includes(c)) assert.equal(c.fiction,undefined);
    else assert.ok(c.fiction.trim() && c.fiction!==c.fact,c.id);
  }
  assert.deepEqual(used,new Set(sources.keys()));
  const verify=(id,...refs)=>{
    const c=index.get(id);
    assert.ok(c,id);
    for (const key of refs) assert.ok(c.sources.includes(key),key);
    return c;
  };
  const cebani=verify('cebani-1500','A16');
  assert.match(cebani.fact,/1500.*1538/);
  const court=verify('serur-1501-vadi','NK17','TDV1','TDV2','W6','HG221','MATM907');
  assert.equal(court.year,1501);
  assert.match(court.limit,/1501.*1502/);
  assert.notEqual(sources.get('TDV1').href,sources.get('TDV2').href);
  verify('serur-1501-qizilbas','GR115','NM30');
  verify('serur-1501-agqoyunlu','PS97','D05','BAR66');
  verify('muzey-yaqub-debilqe','MET211','A26');
  const coin=verify('muzey-tebriz-sahi','HCR18187');
  const early=verify('muzey-tebriz-907','MATM907','W6');
  assert.match(early.fact,/\b907\b.*\b1501\b.*\b1502\b/);
  assert.doesNotMatch(early.fact,/\b(928|1522)\b/);
  assert.ok(!coin.sources.includes('MATM907') && !early.sources.includes('HCR18187'));
  assert.equal(sources.get('MATM907').pathname,'/az/book/33');
  assert.match(coin.fact,/\b928\b.*\b1522\b/);
  assert.doesNotMatch(coin.fact,/\b1501\b/);
  assert.equal(sources.get('HCR18187').pathname,'/coin/hcr18187');
  assert.equal(sources.get('MET211').pathname,'/art/collection/search/21977');
  assert.notEqual(sources.get('D06').href,sources.get('MET211').href);
  verify('muzey-teberzin','MATM3764');
}

test('Tarix · Şərur ili, Şirvan hakimiyyəti və muzey əşyaları ayrı mənbələrlə izlənir',()=>{
  review(episode(),notes());
});

test('Tarix · əşyanın keçidini dəyişmək, alternativ ili silmək və qələbəni fakta qatmaq aşkarlanır',()=>{
  const p=episode(),md=notes();
  review(p,md);
  assert.throws(()=>review(p,md.replace('/coin/hcr18187','/coin/hcr18188')),assert.AssertionError);
  assert.throws(()=>review(p,md.replace('/search/21977','/search/22014')),assert.AssertionError);
  const hidden=episode();
  hidden.cards.find(c=>c.id==='serur-1501-vadi').limit='Yalnız 1501';
  assert.throws(()=>review(hidden,md),assert.AssertionError);
  const played=episode();
  played.cards[1].playerResult='B';
  assert.throws(()=>review(played,md),assert.AssertionError);
  const mixed=episode();
  mixed.museum.find(c=>c.id==='muzey-tebriz-907').fact=
    mixed.museum.find(c=>c.id==='muzey-tebriz-sahi').fact;
  assert.throws(()=>review(mixed,md),assert.AssertionError);
});
