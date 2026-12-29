'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test('Dar döngə · B01 öz yürüş qərarı ilə iki boş atın yanından meydana keçir',()=>{
  for(const reverse of [false,true]){
    const s=B.create({scenario:'bend',bendVariant:'reserve',adaptive:true});
    if(reverse)s.units.reverse();
    const u=get(s,'B01');
    let previous,flips=0,inside=0,commit=0;
    for(let i=0;i<857;i++){
      if(i===108)assert.ok(B.order(s,'advance','foot'));
      if(i===325)assert.ok(B.order(s,'advance','horse'));
      // Only player controls. Space with D, then W, then in place.
      const input=i<343 || i>=571?{}:i<392?{dx:1,attack:true}:
        i<520?{dy:1,attack:true}:{attack:true};
      const x=u.x,y=u.y;
      B.step(s,.02,input);
      if(i<707)continue;
      const decision=s.decisions.at(-1);
      assert.ok(u.hp && !s.result && decision.leader===u.id);
      if(i===707){
        assert.equal(u.order,'hold');
        assert.equal(decision.plan,'commit');
        assert.ok(s.horses.filter(h=>gap(u,h)<u.r+1.8).length>=2);
      }
      if(decision.plan==='commit')commit++;
      const dx=u.x-x,dy=u.y-y;
      assert.ok(Math.hypot(dx,dy)<=.118+1e-8);
      if(previous && previous.dx*dx+previous.dy*dy< -1e-9)flips++;
      previous={dx,dy};
      if(B.inZone(u))inside++;
    }
    assert.ok(commit>=40);
    assert.equal(flips,0);
    assert.ok(inside>100);
  }
});

// Use the observed loose-horse geometry. The outgoing leader gives an
// accepted order before the transfer. Only the successor's own plan matters.
function handoff(mounted,prior,defend=false){
  const s=B.create({scenario:'bend',adaptive:true,bendVariant:'reserve'});
  for(const u of s.units)if(u.side==='A')u.layer=1;
  B.step(s,8.02);
  const u=get(s,mounted?'B06':'B04');
  const put=(id,x,y)=>Object.assign(get(s,id),{x,y,layer:0});
  const horse=mounted?'A06':'B06';
  put(horse,mounted?5.129:2.901,mounted?9.281:5.574);
  put('B01',mounted?3.189:0,mounted?10.55:20);
  put(u.id,mounted?5.177:3.018,mounted?11.472:4.553);
  if(defend)put('B05',-3,12);
  assert.ok(B.order(s,prior,mounted?'horse':'foot','B01'));
  const kills=s.units.filter(v=>v.side==='B' && v!==u && !(defend && v.n===5)).map(v=>v.id);
  if(mounted)kills.push(horse);
  B.settle(s,0,{kills});
  assert.equal(s.commanders.B,u.id);
  const trace=[];
  for(let i=0;i<150;i++){
    const start={x:u.x,y:u.y};
    B.step(s,.02);
    const d=s.decisions.at(-1);
    assert.equal(d.leader,u.id);
    assert.equal(d.plan,defend?'hold':null);
    if(!defend)assert.deepEqual(d.orders,[]);
    assert.equal(u.order,prior);
    assert.ok(gap(start,u)<=(mounted?.118:.069)+1e-8);
    for(const h of s.horses)assert.ok(gap(u,h)+1e-8>=Math.min(u.r+.75,gap(start,h)));
    trace.push([u.x,u.y,B.inZone(u)]);
  }
  return trace;
}
for(const mounted of [false,true])test('R02 · tək varisin keçmiş əmri marşrutu pozmur · '+(mounted?'süvari':'piyada'),()=>{
  const advance=handoff(mounted,'advance'),hold=handoff(mounted,'hold');
  assert.ok(advance.filter(p=>p[2]).length>90);
  assert.deepEqual(hold,advance);
});
test('R02 · yeni həqiqi mövqeyi saxla qərarı irəli əmrini dayandırır',()=>{
  assert.ok(handoff(false,'advance',true).every(([x,y])=>x===3.018 && y===4.553));
});
