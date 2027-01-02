import test from 'node:test';
import assert from 'node:assert/strict';
import {stations,stationEye} from './recon.js';

test('nine labelled viewpoints have finite camera and target coordinates',()=>{
  assert.equal(stations.length,3);
  for(const district of stations){
    assert.equal(district.length,3);
    assert.equal(new Set(district.map(p=>p[0])).size,3);
    for(const [name,eye,look,fov,degrees,rise] of district){
      assert.ok(name && eye.length===3 && look.length===3);
      assert.ok([...eye,...look,fov,degrees,rise].every(Number.isFinite));
      assert.ok(fov>20 && fov<90 && degrees!==0 && rise!==0);
    }
  }
});

test('a tour turns in its surveyed direction and eases back without drifting',()=>{
  for(const shot of stations.flat()){
    const [,eye,[x,,z],,turn,rise]=shot;
    const original=structuredClone(shot);
    const dx=eye[0]-x,dz=eye[2]-z;
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
    assert.deepEqual(stationEye(shot,0),eye);
    assert.deepEqual(stationEye(shot,12),eye);
    let last=eye;
    for(let frame=1;frame<=360;frame++){
      const seconds=frame/30;
      const current=stationEye(shot,seconds);
      const [u,y,v]=current;
      const difference=(a,b)=>Math.hypot(...a.map((k,i)=>k-b[i]));
      near(Math.hypot(u-x,v-z),Math.hypot(dx,dz));
      near(difference(current,stationEye(shot,12-seconds)),0);
      assert.ok(difference(last,current)<1);
      if(frame===180){
        near(y,eye[1]+rise);
        near(Math.atan2(dz*(u-x)-dx*(v-z),dx*(u-x)+dz*(v-z))*180/Math.PI,turn);
      }
      if(frame===1 || frame===180 || frame===360)assert.ok(difference(last,current)<.01);
      last=current;
    }
    assert.deepEqual(shot,original);
  }
});
