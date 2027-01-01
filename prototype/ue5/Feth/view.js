import * as T from 'three';
import {createActors} from './actors.js';
import {createWorld} from './world.js';

const ally='#49dfd2', enemy='#fd6552', gold='#ffdb83', ink='#092027';
const position=new T.Vector3(), north=new T.Vector3(0,0,-1);
const clip=T.MathUtils.clamp;
function atmosphere(scene){
  scene.fog=new T.Fog(0xf6e4c8,44,180);
  const sky=new T.Mesh(new T.SphereGeometry(210,36,18),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,
    vertexShader:`
      varying vec3 v;
      void main(){
        v=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 v;
      void main(){
        vec3 n=normalize(v);
        float h=smoothstep(-.08,.72,n.y);
        vec3 sky=mix(vec3(.96,.835,.67),vec3(.085,.41,.72),pow(h,.47));
        vec3 sun=normalize(vec3(.62,.35,-.88));
        float g=max(0.,dot(n,sun));
        gl_FragColor=vec4(sky+vec3(1.,.86,.52)*(.36*pow(g,16.)+1.8*pow(g,850.)),1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=-10;
  scene.add(sky);
  const sun=new T.DirectionalLight(0xffe5ba,2.3);
  sun.position.set(24,32,16);
  sun.castShadow=true;
  const shadow=sun.shadow;
  Object.assign(shadow.camera,{left:-35,right:35,top:33,bottom:-33,near:.1,far:100});
  shadow.camera.updateProjectionMatrix();
  shadow.mapSize.set(2048,2048);
  shadow.bias=-.00035;
  shadow.normalBias=.037;
  scene.add(sun,new T.HemisphereLight(0xfff9f1,0xffddb1,1.95));
  return sky;
}

function court(scene){
  const paint=new T.MeshBasicMaterial({color:gold});
  const banner=new T.MeshBasicMaterial({side:T.DoubleSide,color:gold});
  const flags=[];
  function place(geometry,x,y,z,material){
    const obj=new T.Mesh(geometry,material);
    obj.position.set(x,y,z);
    scene.add(obj);
    return obj;
  }
  const line=new T.BoxGeometry(10,.025,.095), edge=new T.BoxGeometry(.095,.025,8);
  const wood=new T.MeshLambertMaterial({color:0x654330});
  for(const sign of [-1,1]){
    place(line,0,.025,sign*4-9,paint);
    place(edge,sign*5,.025,-9,paint);
    // The standards sit outside the court. No invisible gameplay obstacles.
    const x=sign*5;
    place(new T.CylinderGeometry(.03,.047,4,8),x,2,-13,wood);
    place(new T.OctahedronGeometry(.15),x,4,-13,paint);
    const plane=new T.PlaneGeometry(1.4,.82,10,2);
    plane.translate(.7,0,0);
    const flag=place(plane,x,3.41,-13,banner);
    flag.scale.x=sign;
    flags.push(plane.attributes.position);
  }
  const sigil=place(new T.RingGeometry(1.6,1.68,8),0,.035,-9,paint);
  sigil.rotation.x=-Math.PI/2;
  return s=>{
    const color=s.zone.side==='B'?enemy:s.zone.side==='A'?ally:gold;
    paint.color.set(color);
    banner.color.set(color);
    for(const attr of flags){
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i);
        attr.setZ(i,x*.15*Math.sin(s.t*5-4*x+attr.getY(i)));
      }
      attr.needsUpdate=true;
    }
  };
}

function tacticalMap(canvas){
  const c=canvas.getContext('2d');
  const x=v=>131+(v-6)*6, y=v=>182-(v-2)*6;
  return (s,seen,u,yaw)=>{
    c.fillStyle='#0a1e22';c.fillRect(0,0,262,364);
    c.fillStyle='#455654';c.fillRect(x(-8),y(30),28*6,56*6);
    c.fillStyle='#5a6760';
    for(const [a,b] of [[-2,4],[10,8]])c.fillRect(x(a),y(30),6*b,56*6);
    c.fillStyle='#edce96';
    for(const [a,b,d,e] of Battle.sightWalls)c.fillRect(x(a),y(e),(d-a)*6,(e-b)*6);
    const color=s.zone.side==='B'?enemy:s.zone.side==='A'?ally:gold;
    c.strokeStyle=color;c.fillStyle=color+'40';c.lineWidth=3;
    c.fillRect(x(-5),y(13),60,48);c.strokeRect(x(-5),y(13),60,48);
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

export async function makeView(map,quality){
  const canvas=document.querySelector('#scene');
  const marks=document.querySelector('#marks'),c=marks.getContext('2d');
  const minimap=tacticalMap(document.querySelector('#mini'));
  const gl=canvas.getContext('webgl2',{antialias:quality==='high',powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2');
  const renderer=new T.WebGLRenderer({canvas,context:gl});
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=debug && /swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const low=quality==='low' || (quality==='auto' && (software || navigator.deviceMemory<=3));
  renderer.shadowMap.enabled=!low;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,310);
  const sky=atmosphere(scene),flags=court(scene);
  const [world,actors]=await Promise.all([createWorld(scene,map,low),createActors(scene,low)]);
  const selection=new T.Mesh(new T.RingGeometry(.96,1.018,48),new T.MeshBasicMaterial({color:ally}));
  selection.rotation.x=-Math.PI/2;
  scene.add(selection);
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
  function start(site){
    world.setSite(site);
    district=site;
    distanceFactor=zoomGoal=site===2?.34:0;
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
    if(!ray.ray.intersectPlane(plane,position))ray.ray.at(75,position);
    return Math.atan2(-position.z-u.y,position.x-u.x);
  }
  function frameCamera(u,dt){
    if(!u)return;
    position.set(u.x,u.mounted?1.6:1.15,-u.y);
    if(follow!==u.id)focus.copy(position);
    else focus.lerp(position,1-Math.exp(-dt*16));
    follow=u.id;
    distanceFactor+= (zoomGoal-distanceFactor)*(1-Math.exp(-dt*7));
    const fov=overhead?54:district===1?67:56;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    if(overhead){
      camera.position.set(6,Math.max(62,31/camera.aspect),5.2);
      camera.lookAt(6,0,-2);
    } else {
      const distance=(u.mounted?7.65:6.2)+distanceFactor*7;
      const height=(u.mounted?3.45:2.9)+distanceFactor*11;
      arm.copy(north).applyAxisAngle(T.Object3D.DEFAULT_UP,-yaw);
      camera.position.copy(focus).addScaledVector(arm,-distance);
      camera.position.y+=height;
      look.copy(focus).addScaledVector(arm,4.35+distanceFactor*3);
      camera.lookAt(look);
    }
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    world.update(camera,focus);
  }
  function screen(x,y,h){
    position.set(x,h,-y).project(camera);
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
    for(const a of s.arrows){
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
    flags(s);
    selection.visible=!!u;
    if(u){
      selection.position.set(u.x,.03,-u.y);
      selection.scale.setScalar(u.mounted?1.24:.71);
    }
    actors.update(s,dt);
    if(!low && dt===0){
      scene.traverse(obj=>{if(obj.isSkinnedMesh)obj.castShadow=true;});
    }
    renderer.render(scene,camera);
    indicators(s,seen,u,target);
    minimap(s,seen,u,yaw);
  }
  function toggle(){overhead=!overhead;yaw=0;}
  return {start,draw,toggle,bearing,motion,resize,zoom};
}
