'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const B=globalThis.Battle,C=globalThis.Commander;

// A02 stands on the lower court. B01 can see A03 on its own layer.
// In this fixture, B02 can also report A02 from the ground after two seconds.
function probe(x,y,layer=0) {
  const s=B.create({scenario:'open',bots:false,adaptive:true});
  const unit=id=>s.units.find(v=>v.id===id);
  Object.assign(unit('B01'),{x:0,y:17,layer});
  Object.assign(unit('A02'),{x:1,y:8});
  Object.assign(unit('A03'),{x,y,layer});
  B.settle(s,0,{kills:['B06']});
  const observe=C.connect(B,s);
  observe(s);
  B.settle(s,2);
  const d=observe(s);
  assert.equal(d.zone.side,'A');
  assert.ok(B.visible(s,'B01','A03'));
  assert.equal(d.stagger!==null,B.inZone(unit('A03')), 'A03 '+[x,y,layer].join('/'));
}

test('R04 · üst keçiddəki görünən rəqib aşağı meydanda ikinci təmas sayıla bilməz',()=>{
  probe(-1,6,0);
  probe(-1,6,1);
});

test('R04 · qərar dəqiq mövqeyə əsaslanır, yuvarlaqlaşdırma ilə meydan böyümür',()=>{
  for (const [x,y] of [[-1,5],[-1,13],[5,8],[-5,8],[-1,4.9996],[-1,13.0004],[5.0004,8],[-5.0004,8]]) probe(x,y);
});

test('R04 · saxta meydan nişanı və şərq yoluna yuvarlaqlaşan nöqtə nəzərə alınmır',()=>{
  const c=C.create();
  const sight={battle:1,observer:'B02',kind:'sight',event:'A02',id:'p',observed:3,sent:3,received:5};
  assert.equal(c.submit({...sight,x:1,y:7,layer:-1}),false);
  assert.equal(c.submit({...sight,x:1,y:7,layer:'0'}),false);
  assert.ok(c.submit({...sight,x:7.9996,y:7,onCourt:true,east:true}));
  const d=c.decide({battle:1,t:5,leader:'B01',roster:['B01','B02']});
  assert.equal(d.memory[0].onCourt,false);
  assert.equal(d.memory[0].east,false);
});

test('R02 · dəstə artıq irəliləyirsə meydanın tərəfi dəyişəndə dayanıb qalmır',()=>{
  const c=C.create();
  for(const id of ['A02','A04']) c.submit({battle:1,observer:'B01',kind:'sight',event:id,
    id,observed:10,sent:10,received:10,x:id==='A02'?1:-1,y:7});
  const d=c.decide({battle:1,t:10,leader:'B01',roster:['B01','B02','B04','B05'],
    hasBow:true,zone:{side:'A',time:.04},nearFront:true});
  assert.equal(d.stagger,null);
  assert.ok(d.orders.every(o=>o.cmd==='advance'));
});
