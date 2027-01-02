import {neighbourhood} from './neighbourhood.js';
import * as T from 'three';
import {makePass} from './contact.js';
import {createActors} from './actors.js';
import {courtLighting} from './probes.js';
import {daylight} from './daylight.js';
import {clearTextures} from './art.js';
import {createWorld} from './world.js';

const ally='#49dfd2', enemy='#fd6552', gold='#ffdb83', ink='#092027';
const position=new T.Vector3(), north=new T.Vector3(0,0,-1);
const clip=T.MathUtils.clamp;
function standard(background) {
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=320;
  const c=canvas.getContext('2d');
  c.fillStyle=background;
  c.fillRect(0,0,512,320);
  c.strokeStyle=c.fillStyle='#f2ca79';
  c.lineWidth=4;
  c.strokeRect(7,7,498,306);
  c.lineWidth=2;
  c.strokeRect(28,28,456,264);
  for(let n=0;n<16;n++)for(const y of [18,302]){
    c.save();
    c.translate(31+30*n,y);
    c.rotate(Math.PI/4);
    c.fillRect(-4,-4,8,8);
    c.restore();
  }
  c.save();
  c.translate(242,160);
  c.lineWidth=5;
  for(const angle of [0,Math.PI/4]){
    c.rotate(angle);
    c.strokeRect(-76,-76,152,152);
  }
  c.restore();
  c.beginPath();
  c.arc(242,160,62,0,2*Math.PI);
  c.stroke();
  c.translate(242,160);
  c.scale(3,3);
  c.translate(-32,-32);
  c.fill(new Path2D('M21 42V23h4v4h4v-4h6v4h4v-4h4v19h-7v-7q-4-6-8 0v7Z'));
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function court(parent){
  const scene=new T.Group();
  parent.add(scene);
  const paint=new T.MeshBasicMaterial({color:gold,transparent:true,opacity:.82,depthWrite:false});
  const cloth=[standard('#73532e'),standard('#00666a'),standard('#912436')];
  const banner=new T.MeshStandardMaterial({side:T.DoubleSide,map:cloth[0],roughness:.86});
  const brass=new T.MeshStandardMaterial({color:0xe5b468,metalness:.66,roughness:.37});
  const flags=[];
  function place(geometry,x,y,z,material){
    const obj=new T.Mesh(geometry,material);
    obj.position.set(x,y,z);
    obj.castShadow=obj.receiveShadow=material!==paint;
    scene.add(obj);
    return obj;
  }
  const marks=[],standards=[];
  function guide(g,x,z){
    g.rotateX(-Math.PI/2);
    const mesh=place(g,x,.026,z,paint);
    marks.push(mesh);
  }
  const wood=new T.MeshLambertMaterial({color:0x674636});
  for(const sign of [-1,1]){
    guide(new T.PlaneGeometry(10,.053,60,1),0,sign*4-9);
    guide(new T.PlaneGeometry(.053,8,1,48),sign*5,-9);
    // Two silk standards, each flown outside the playable objective.
    const x=sign*5, first=scene.children.length;
    place(new T.CylinderGeometry(.032,.048,4,10),x,2,-13,wood);
    for(const y of [.15,3.02,3.93])place(new T.CylinderGeometry(.052,.054,.136,10),x,y,-13,brass);
    place(new T.ConeGeometry(.083,.34,8),x,4.16,-13,brass);
    const plane=new T.PlaneGeometry(1.55,.9,20,6);
    plane.translate(.775,0,0);
    const flag=place(plane,x,3.49,-13,banner);
    flag.scale.x=sign;
    flags.push(plane);
    for(const obj of scene.children.slice(first))standards.push([obj,obj.position.y]);
  }
  guide(new T.RingGeometry(1.58,1.62,32),0,-9);
  let previous;
  return (s,elevation)=>{
    if(s!==previous){
      previous=s;
      scene.position.x=Battle.court?3:0;
      for(const obj of marks){
        const p=obj.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          p.setY(i,elevation(scene.position.x+obj.position.x+p.getX(i),-obj.position.z-p.getZ(i)));
        }
        p.needsUpdate=true;
        obj.geometry.computeBoundingSphere();
      }
      for(const [obj,y] of standards){
        obj.position.y=y+elevation(obj.position.x+scene.position.x,-obj.position.z);
      }
    }
    const side=s.zone.side;
    paint.color.set(side==='B'?enemy:side==='A'?ally:gold);
    banner.map=cloth[side==='A'?1:side==='B'?2:0];
    for(const [j,plane] of flags.entries()){
      const {position:p,uv}=plane.attributes;
      for(let i=0;i<p.count;i++){
        const x=uv.getX(i), y=uv.getY(i);
        const wave=s.t*4.3-6*x+.4*y+j;
        p.setXYZ(i,x*(1.49+.043*Math.sin(wave)),(y-.5)*.9+x*(.052*Math.cos(wave)-.095),
          x*(.21*Math.sin(wave)+.052*Math.sin(2.7*wave+y)));
      }
      p.needsUpdate=true;
      plane.computeVertexNormals();
    }
  };
}

function projectiles(scene){
  const shaft=new T.CylinderGeometry(.016,.016,.78,5);
  shaft.rotateX(Math.PI/2);
  const material=new T.MeshBasicMaterial({color:0xffffff});
  const arrows=new T.InstancedMesh(shaft,material,64);
  arrows.frustumCulled=false;
  scene.add(arrows);
  const frame=new T.Object3D(),tone=new T.Color();
  return (s,elevation)=>{
    let count=0;
    for(const a of s.arrows){
      if(count>=64)break;
      if(s.scenario!=='classic' && !Battle.visiblePoint(s,a.x,a.y,a.layer))continue;
      frame.position.set(a.x,1.38+elevation(a.x,a.y),-a.y);
      frame.rotation.y=Math.atan2(a.vx,-a.vy);
      frame.translateZ(-.39);
      frame.updateMatrix();
      arrows.setMatrixAt(count,frame.matrix);
      arrows.setColorAt(count++,tone.set(a.owner[0]==='A'?gold:enemy));
    }
    arrows.count=count;
    arrows.instanceMatrix.needsUpdate=true;
    if(count)arrows.instanceColor.needsUpdate=true;
  };
}

function tacticalMap(canvas){
  const c=canvas.getContext('2d');

  return (s,seen,u,yaw)=>{
    const battle=!!Battle.court;
    const [x0,y0,x1,y1]=Battle.field||[-8,-26,20,30];
    const [cx,cy,ex,ey]=Battle.court||[-5,5,5,13];
    const k=battle?9:6;
    const x=v=>131+(v-(x0+x1)/2)*k,y=v=>182-(v-(y0+y1)/2)*k;
    c.fillStyle='#0a1e22';c.fillRect(0,0,262,364);
    c.fillStyle='#455654';c.fillRect(x(x0),y(y1),k*(x1-x0),k*(y1-y0));
    c.fillStyle='#5a6760';
    for(const [a,b] of battle?[[-1.6,3.2],[8.6,3.2]]:[[-2,4],[10,8]])c.fillRect(x(a),y(y1),k*b,k*(y1-y0));
    c.fillStyle='#edce96';
    for(const [a,b,d,e] of Battle.sightWalls)c.fillRect(x(a),y(e),(d-a)*k,(e-b)*k);
    const color=s.zone.side==='B'?enemy:s.zone.side==='A'?ally:gold;
    c.strokeStyle=color;c.fillStyle=color+'40';c.lineWidth=3;
    c.fillRect(x(cx),y(ey),k*(ex-cx),k*(ey-cy));c.strokeRect(x(cx),y(ey),k*(ex-cx),k*(ey-cy));
    if(u){
      c.beginPath(); c.moveTo(x(u.x),y(u.y));
      c.arc(x(u.x),y(u.y),86,yaw-2.22,yaw-.92);
      c.fillStyle='#fffbe626';c.fill();
    }
    for(const v of s.units){
      if(!seen.has(v.id))continue;
      c.save();c.translate(x(v.x),y(v.y));c.rotate(-v.dir);
      c.fillStyle=v.side==='A'?ally:enemy;
      const player=v===u;
      c.strokeStyle=player?'#fff':ink;c.lineWidth=player?3:1;
      c.beginPath();
      if(player || v.mounted){
        c.moveTo(11,0);c.lineTo(-6,-7);c.lineTo(-6,7);c.closePath();
      } else if(v.n===5)c.rect(-5,-5,10,10);
      else c.arc(0,0,5,0,Math.PI*2);
      c.fill();c.stroke();c.restore();
    }
  };
}

export async function makeView(quality,site){
  const canvas=document.querySelector('#scene');
  const marks=document.querySelector('#marks'),c=marks.getContext('2d');
  const minimap=tacticalMap(document.querySelector('#mini'));
  const gl=canvas.getContext('webgl2',{antialias:quality==='high' || quality==='medium',powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2');
  const renderer=new T.WebGLRenderer({canvas,context:gl});
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'';
  const software=/swiftshader|llvmpipe|microsoft basic render/i.test(gpu);
  const low=quality==='low' || (quality==='auto' && (software || navigator.deviceMemory<=3));
  const dedicated=/geforce (gtx 16|rtx)|radeon rx [56789]\d{3}|apple m[2345]/i.test(gpu);
  const level=low?'low':quality==='high' || (quality==='auto' && dedicated)?'high':'medium';
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.12,3200);
  const fighters=new T.Group();
  scene.add(fighters);
  const flags=court(fighters),arrows=projectiles(fighters),lighting=courtLighting(scene);
  const [world,actors,light]=await Promise.all([
    createWorld(scene,level,site),createActors(fighters,low),daylight(scene,renderer,level)
  ]);
  const wideShadows=neighbourhood(renderer,scene,fighters,light.sun,level);
  const paintFrame=makePass(renderer,scene,camera,level);
  const selection=new T.Mesh(new T.RingGeometry(.97,1,48),new T.MeshBasicMaterial({color:ally,transparent:true,opacity:.68}));
  selection.rotation.x=-Math.PI/2;
  fighters.add(selection);
  let width,height,overhead=false,yaw=0,follow=null,scale=low?(software?.68:.9):1.45;
  let zoomGoal=0, distanceFactor=0, district=0;
  const focus=new T.Vector3(),look=new T.Vector3(),arm=new T.Vector3();
  const cursor=new T.Vector2(),ray=new T.Raycaster();
  const plane=new T.Plane(new T.Vector3(0,1,0),-1.15);
  function resize(){
    width=innerWidth;height=innerHeight;
    const ratio=Math.min(devicePixelRatio,2);
    marks.width=width*ratio;marks.height=height*ratio;
    c.setTransform(ratio,0,0,ratio,0,0);
    renderer.setPixelRatio(Math.min(devicePixelRatio,scale,1920/width));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
  }
  let siege=false, elevation=()=>0;
  async function start(site,atGate=false){
    siege=atGate;
    const [angle]=await Promise.all([world.setSite(site),lighting.select(siege?3:site)]);
    ({elevation}=await world.showCity(siege,site,siege));
    light.orient(angle);
    wideShadows();
    light.sun.shadow.autoUpdate=!low;
    fighters.visible=true;
    lighting.setActive(true);
    district=site;
    distanceFactor=zoomGoal=site===2?.18:0;
    yaw=0;overhead=false;follow=null;
    resize();
  }
  function zoom(amount){
    if(!overhead)zoomGoal=clip(zoomGoal+amount,0,1);
  }
  function motion(x,y,turn){
    if(!overhead)yaw+=turn*2.45;
    const co=Math.cos(yaw),si=Math.sin(yaw);
    return {x:x*co+y*si,y:y*co-x*si};
  }
  function bearing(pointer,u){
    cursor.set(pointer.clientX/width*2-1,1-pointer.clientY/height*2);
    ray.setFromCamera(cursor,camera);
    plane.constant=-1.15-elevation(u.x,u.y);
    if(!ray.ray.intersectPlane(plane,position))ray.ray.at(75,position);
    return Math.atan2(-position.z-u.y,position.x-u.x);
  }
  function frameCamera(u,dt){
    if(!u)return;
    position.set(u.x,(u.mounted?1.6:1.15)+elevation(u.x,u.y),-u.y);
    if(follow!==u.id)focus.copy(position);
    else focus.lerp(position,1-Math.exp(-dt*16));
    follow=u.id;
    distanceFactor+= (zoomGoal-distanceFactor)*(1-Math.exp(-dt*7));
    const fov=overhead?54:(siege?68:district===1?68:59)+Math.max(0,1.24-camera.aspect)*13;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    if(overhead){
      if(siege)camera.position.set(5,Math.max(46,24/camera.aspect),6);
      else camera.position.set(6,Math.max(62,31/camera.aspect),5.2);
      camera.lookAt(siege?5:6,0,siege?1:-2);
    } else {
      const distance=(u.mounted?(siege?8.3:7.1):5.8)+distanceFactor*7;
      const height=(u.mounted?2.78:2.35)+distanceFactor*11;
      arm.copy(north).applyAxisAngle(T.Object3D.DEFAULT_UP,-yaw);
      camera.position.copy(focus).addScaledVector(arm,-distance);
      camera.position.y+=height;
      look.copy(focus).addScaledVector(arm,7.35+distanceFactor*1.8);
      if(district===1)look.y+=.75*(1-distanceFactor);
      if(siege){
        const eye=camera.position;
        // The stone vault is just over four metres at its apex. Follow the
        // rider under the original arch, lowering and drawing in the boom
        // while its segment passes close to the gate plane.
        const deltaZ=eye.z-focus.z;
        const part=clip(-focus.z/(Math.abs(deltaZ)<.01?.01:deltaZ),0,1);
        const x=T.MathUtils.lerp(focus.x,eye.x,part);
        const axisDistance=Math.min(Math.abs(x),Math.abs(x-10.2));
        const near=Math.abs(T.MathUtils.lerp(focus.z,eye.z,part));
        const through=(1-T.MathUtils.smoothstep(near,1,5))*
          (1-T.MathUtils.smoothstep(axisDistance,.95,2.35))*
          (1-T.MathUtils.smoothstep(distanceFactor,.025,.42));
        eye.addScaledVector(arm,through*(u.mounted?2.75:1.3));
        eye.y=T.MathUtils.lerp(eye.y,focus.y+(u.mounted?1.46:1.4),through);
        look.y+=T.MathUtils.lerp(1.21,-.57,through)*(1-distanceFactor);
        // When the boom would enter solid stone beside either opening,
        // tuck it onto the rider's side and look down into the melee.
        // Keep the original path through the two clear passages.
        const gap=Math.abs(focus.z),back=(focus.z-eye.z)*Math.sign(focus.z);
        if(back>0 && gap>1.14 && back>gap-1.52){
          const solid=T.MathUtils.smoothstep(axisDistance,.94,1.65)*
            T.MathUtils.smoothstep(gap,1.14,1.58);
          const limit=clip((gap-1.52)/back,0,1);
          const fraction=1-solid*(1-limit);
          const lift=1-fraction;
          eye.x=T.MathUtils.lerp(focus.x,eye.x,fraction);
          eye.z=T.MathUtils.lerp(focus.z,eye.z,fraction);
          eye.y+=lift*Math.max(0,5.35-(eye.y-focus.y));
          const range=fraction*fraction;
          look.x=T.MathUtils.lerp(focus.x+arm.x*1.25,look.x,range);
          look.z=T.MathUtils.lerp(focus.z+arm.z*1.25,look.z,range);
          look.y=T.MathUtils.lerp(focus.y-.32,look.y,range);
        }
      }
      camera.lookAt(look);
    }
    camera.updateMatrixWorld();
    world.update(camera,focus);
  }
  function screen(x,y,h){
    position.set(x,h+elevation(x,y),-y).project(camera);
    if(position.z>1 || position.z< -1)return null;
    return [(1+position.x)*width/2,(1-position.y)*height/2];
  }
  function segment(a,b,color,thick){
    if(!a || !b)return;
    c.strokeStyle=color;c.lineWidth=thick;
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  }
  function indicators(s,seen,u,target){
    c.clearRect(0,0,width,height);
    for(const v of s.units){
      if(!seen.has(v.id))continue;
      const color=v.side==='A'?ally:enemy;
      // In the introductory map the minimap shows both armies, but labels
      // in the chase view shouldn't float on the near face of the gate.
      if(!overhead && u && v.side!==u.side && Battle.wallHit(u,v)!==Infinity)continue;
      const p=screen(v.x,v.y,v.mounted?3.22:2.14);
      if(!p || p[0]<0 || p[0]>width || p[1]<0 || p[1]>height)continue;
      const [x,y]=p;
      if(v!==u || overhead){
        const commander=s.commanders[v.side]===v.id;
        c.fillStyle=ink;
        c.fillRect(x-13,y-5,26,5);
        c.fillStyle=color;
        c.fillRect(x-12,y-4,24*v.hp/v.maxHp,3);
        if(commander || v===u || v.n===5){
          c.font='bold 15px system-ui';c.textAlign='center';
          c.strokeStyle=ink;c.lineWidth=2;
          const icon=v===u?'▼':commander?'♛':'◇';
          c.strokeText(icon,x,y-8);c.fillText(icon,x,y-8);
        }
      }
    }
    if(overhead)for(const a of s.arrows){
      if(s.scenario!=='classic' && !Battle.visiblePoint(s,a.x,a.y,a.layer))continue;
      const p=screen(a.x,a.y,1.38),q=screen(a.x-a.vx*.055,a.y-a.vy*.055,1.38);
      segment(p,q,ink,3.5);segment(p,q,a.owner[0]==='A'?gold:enemy,2.2);
    }
    if(target){
      const p=screen(u.x,u.y,1.44),q=screen(target.x,target.y,1.36);
      const color={clear:ally,enemy:enemy,wall:'#ffeccc',ally:gold}[target.kind];
      c.setLineDash([8,5]);segment(p,q,ink,4);segment(p,q,color,2);c.setLineDash([]);
      if(q){
        c.strokeStyle=color;c.lineWidth=3;
        c.beginPath();c.arc(...q,10-5*u.draw,0,Math.PI*2);c.stroke();
      }
    }
    if(u?.hit){
      const vignette=c.createRadialGradient(width*.5,height*.5,height*.22,width*.5,height*.5,width*.65);
      vignette.addColorStop(0,'#dd310000');vignette.addColorStop(1,'rgba(200,44,12,'+clip(u.hit*4,0,.85)+')');
      c.fillStyle=vignette;c.fillRect(0,0,width,height);
    }
  }
  function draw(s,dt,target){
    const u=s.units.find(v=>v.id===s.selected);
    const seen=s.scenario==='classic'?new Set(s.units.filter(v=>v.hp>0).map(v=>v.id)):Battle.sight(s);
    frameCamera(u,dt);
    flags(s,elevation);
    arrows(s,elevation);
    const clean=document.querySelector('#game').classList.contains('clean');
    selection.visible=!!u && !clean;
    if(u){
      selection.position.set(u.x,.033+elevation(u.x,u.y),-u.y);
      const ring=selection.geometry.attributes.position;
      for(let i=0;i<ring.count;i++){
        const dx=ring.getX(i), dy=ring.getY(i);
        const scale=u.mounted?1.24:.71;
        ring.setZ(i,(elevation(u.x+dx*scale,u.y+dy*scale)-elevation(u.x,u.y))/scale);
      }
      ring.needsUpdate=true;
      selection.scale.setScalar(u.mounted?1.24:.71);
    }
    actors.update(s,dt,elevation);
    if(dt===0){
      lighting.link();
      if(low)fighters.traverse(o=>{
        if(o.isMesh){
          o.castShadow=false;
          if(o.isSkinnedMesh)o.receiveShadow=true;
        }
      });
    }
    paintFrame();
    if(clean)return;
    indicators(s,seen,u,target);
    minimap(s,seen,u,yaw);
  }
  function toggle(){overhead=!overhead;yaw=0;}
  let shot, overview, stationEye;
  async function scout(index){
    const [angle,trip]=await Promise.all([world.setSite(index),import('./recon.js')]);
    const {localX:x,localZ:z}=await world.showCity(true,index);
    light.orient(angle,x,6,z,low?40:58);
    wideShadows();
    light.sun.shadow.autoUpdate=false;
    lighting.setActive(false);
    fighters.visible=false;
    overview=trip.stations[index];
    stationEye=trip.stationEye;
    resize();
    return overview.map(v=>v[0]);
  }
  // Camera motion is bounded to the paths surveyed at each landmark.
  function inspect(index,fieldOfView,seconds=0){
    shot=overview[index];
    camera.position.fromArray(stationEye(shot,seconds));
    look.fromArray(shot[2]);
    camera.lookAt(look);
    camera.fov=clip((shot[3]||52)+fieldOfView+Math.max(0,1.32-camera.aspect)*23,26,84);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    world.update(camera,look);
    paintFrame();
  }
  function dispose(){
    // This view owns a dedicated canvas. Release the old GPU allocations
    // before the next quality tier loads its meshes and shadow buffers.
    clearTextures();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return {start,draw,toggle,bearing,motion,resize,zoom,scout,inspect,dispose};
}
