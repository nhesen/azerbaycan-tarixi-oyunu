// The square is the protected M0 battle board in metres (north = -Z).
// Beyond the two rows of houses the original Baku Drive district is streamed
// in the frame of the selected landmark. Never scale the landmark to the board.
import * as T from 'three';
import {loadBaku,monument,pavingSurface} from './art.js';
import {createStreets} from './streets.js';
import {createDistrict} from './district.js';

function place(group,geometry,material,x,y,z){
  const obj=new T.Mesh(geometry,material);
  obj.position.set(x,y,z);
  obj.castShadow=obj.receiveShadow=true;
  group.add(obj);
  return obj;
}

// The player can cross between the gate and the road. Change the course of
// the paving and add narrow stone gutters without adding invisible obstacles.
async function square(scene,kit,low){
  const [cobble,fan,slab,stone]=await Promise.all(
    ['square_cobblestone','patterned_cobblestone','concrete_pavers_02','sandstone_blocks_04']
      .map(key=>pavingSurface(kit,key,low)));
  const group=new T.Group();
  group.name='Meydan';
  scene.add(group);
  const trim=slab.clone();
  trim.color.set(0xa59b8b);
  cobble.color.set(0xfff3df);
  fan.color.set(0xf1e4cb);
  slab.color.set(0xfff1d8);
  function paving(x0,x1,z0,z1,material,sx,sz=sx,turn=false){
    const width=x1-x0,depth=z1-z0;
    const plane=new T.PlaneGeometry(width,depth);
    const uv=plane.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const a=(x0+width*uv.getX(i))/sx, b=(z1-depth*uv.getY(i))/sz;
      uv.setXY(i,turn?b:a,turn?-a:b);
    }
    const mesh=place(group,plane,material,(x0+x1)/2,0,(z0+z1)/2);
    mesh.rotation.x=-Math.PI/2;
    mesh.castShadow=false;
  }
  const borders=[-27,-7.64,-7.39,-2.42,-2.19,2.19,2.42,9,9.26,17.6,17.86,19.39,19.64,39];
  const courses=[
    [slab,3.8],[trim,1.9],[cobble,3.4],[trim,1.9],[fan,3.32],
    [trim,1.9],[cobble,3.4],[trim,1.9],[fan,3.32],[trim,1.9],
    [cobble,3.4],[trim,1.9],[slab,3.8]
  ];
  for(const [i,[mat,scale]] of courses.entries()){
    const left=borders[i],right=borders[i+1];
    if(i<2 || i>10)paving(left,right,-34,32,mat,scale);
    else {
      paving(left,right,-34,-15,mat,scale);
      paving(left,right,-15,-14.7,trim,1.9,1.9,true);
      paving(left,right,-14.7,-3.45,mat===trim?slab:cobble,3.4,3.4,true);
      paving(left,right,-3.45,-3.15,trim,1.9,1.9,true);
      paving(left,right,-3.15,32,mat,scale);
    }
  }
  // Dressed limestone parapet, exactly 2.25 x 1 m. Each block has its own
  // texture coordinates to avoid stretching a wall tile across the capstone.
  function ashlar(x,y,z,w,h,d,shade){
    const geo=new T.BoxGeometry(w,h,d);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const a=i<8?d:w,b=i>=8 && i<16?d:h;
      uv.setXY(i,x*.57+uv.getX(i)*a*.55,y*.91+uv.getY(i)*b*.55);
    }
    const mat=stone.clone();
    mat.color.set(shade);
    return place(group,geo,mat,x,y,z);
  }
  ashlar(-1.875,.086,5.5,2.25,.172,1,0xa0907f);
  for(let i=0;i<3;i++){
    const count=i===1?4:3;
    for(let j=0;j<count;j++){
      const w=2.12/count;
      ashlar(-2.935+(j+.5)*w,.306+i*.257,5.5,w-.008,.251,.877,
        [0xe6dfce,0xc8bba6,0xbeb198,0xd6ccb6][(i+j)%4]);
    }
  }
  ashlar(-1.875,.95,5.5,2.2,.066,.94,0xb7a187);
  for(let i=0;i<2;i++)ashlar(-2.4375+1.125*i,1.045,5.5,1.118,.123,1,0xffeccd);
}

function keep(scene,kit){
  const walls=[];
  function section(name,x0,x1,y0,y1){
    const root=new T.Group();
    root.name=name;
    scene.add(root);
    const volume=new T.Box3(new T.Vector3(x0,y0,-1.21),new T.Vector3(x1,y1,1.21));
    const ghost=new T.MeshBasicMaterial({color:0xeedbb1,opacity:.13,
      transparent:true,depthWrite:false,side:T.FrontSide});
    walls.push({root,volume,ghost,hidden:false});
    return root;
  }
  function asset(root,key,x,y,z,sx,sy,sz,turn=0){
    const geo=kit[key];
    const obj=place(root,geo,geo.userData.surface,x,y,z);
    obj.scale.set(sx,sy,sz);
    obj.rotation.y=turn;
    obj.name=key;
    obj.userData.normal=obj.material;
  }
  const arch=section('Tağ',-1.93,1.93,2.8,5.16);
  asset(arch,'StoneArch',0,-.022,0,1.6/1.5,1.21,1.18);
  for(const s of [-1,1]){
    const x=4.8*s;
    const side=section('Qala divarı',x-3.2,x+3.2,0,6.3);
    asset(side,s<0?'WallRunB':'WallRunC',4.225*s,-.01,0,1.269,.625,1.07);
    asset(side,'WallTower',6.35*s,-.02,0,.47,.625,.602);
    for(const f of [-1,1]){
      asset(side,'OldCityLantern',2.35*s,2.32,f*.93,.82,.82,.82,f<0?Math.PI:0);
    }
  }
  const ray=new T.Ray(),hit=new T.Vector3();
  return (camera,focus)=>{
    const p=camera.position;
    ray.origin.copy(p);
    const distance=ray.direction.subVectors(focus,p).length();
    ray.direction.normalize();
    for(const wall of walls){
      const {root,volume,ghost}=wall;
      const hidden=p.y<28 && !!(volume.containsPoint(p) ||
        (ray.intersectBox(volume,hit) && p.distanceTo(hit)<distance-.06));
      if(hidden===wall.hidden)continue;
      wall.hidden=hidden;
      for(const obj of root.children){
        obj.material=hidden?ghost:obj.userData.normal;
        obj.castShadow=!hidden;
      }
    }
  };
}

// A camera passing through the deep arch must not show the back of a wall
// instead of the commander. Open a small sight corridor only on the near
// side, leaving the original geometry and its cast shadow in place.
function cutaway(main,eye,street=false){
  main.traverse(obj=>{
    const mat=obj.material;
    if(!mat || mat.userData.corridor || street && obj.userData.paving)return;
    const previous=mat.onBeforeCompile, key=mat.customProgramCacheKey();
    mat.onBeforeCompile=(shader,renderer)=>{
      previous.call(mat,shader,renderer);
      shader.uniforms.gateFocus=eye;
      shader.fragmentShader='uniform vec4 gateFocus;\n'+shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if (gateFocus.w>0.5) {
          vec3 v = -(vec4(vViewPosition,0.) * viewMatrix).xyz;
          vec3 a = gateFocus.xyz-cameraPosition;
          float t=dot(a,v)/max(dot(a,a),.01);
          if(t<.995 && length(v-a*t)<mix(3.9,1.45,clamp(t,0.,1.))) discard;
        }`);
    };
    mat.customProgramCacheKey=()=>key+'|eye-cutaway';
    mat.needsUpdate=true;
    mat.userData.corridor=true;
  });
}

export async function createWorld(parent,level,initialSite){
  const scene=new T.Group();
  parent.add(scene);
  const wallFocus={value:new T.Vector4(0,0,0,0)};
  const streetFocus={value:new T.Vector4(0,0,0,0)};
  const cityCamera={position:new T.Vector3()},cityFocus=new T.Vector3();
  let siege=false,elevation;
  const low=level==='low';
  const [kit,district]=await Promise.all([loadBaku(low),createDistrict(scene,low,initialSite)]);
  const {layouts}=kit.data;
  const board=new T.Group();
  board.name='Fəth';
  scene.add(board);
  const streets=createStreets(board,kit,low,initialSite);
  const updateKeep=keep(board,kit);
  let survey;
  const cache=new Map();
  let current,selection;
  async function setSite(index){
    const layout=layouts[index];
    selection=index;
    if(!cache.has(index)){
      const loading=Promise.all([monument(layout,level),monument(layout,level,true)]);
      cache.set(index,loading);
      loading.catch(()=>cache.delete(index));
    }
    const [[main,towers]]=await Promise.all([cache.get(index),district.setSite(index)]);
    if(index===selection && main!==current?.main){
      if(current){
        scene.remove(current.main,current.towers);
        streets.setSite(index);
      }
      if(index===0 && !main.userData.cutaway){
        cutaway(main,wallFocus);
        main.userData.cutaway=true;
      }
      scene.add(main,towers);
      current={main,towers};
    }
    return layout.thetaDegrees;
  }
  await Promise.all([square(board,kit,low),setSite(initialSite)]);
  // For reconnaissance show the untouched city underneath the 6v6 inset.
  // The extra buildings, side streets and terrain are loaded on demand.
  async function showCity(enabled,index,play=false){
    if(play && (!enabled || index!==0))throw Error('Invalid gate frame');
    wallFocus.value.w=streetFocus.value.w=0;
    siege=play;
    scene.position.set(0,0,0);
    const rim=!enabled && index!==0 && level==='high';
    if(enabled || rim){
      if(!survey){
        const {createSurvey}=await import('./survey.js');
        survey=await createSurvey(scene,level,index);
      }else await survey.setSite(index);
    }
    board.visible=!enabled;
    survey?.setVisible(enabled,rim);
    district.setSurvey(enabled,rim);
    current.main.visible=true;
    if(play){
      if(!elevation){
        const {gateFloor}=await import('./gate_floor.js');
        elevation=gateFloor(survey.current);
        cutaway(survey.current,streetFocus,true);
      }
      scene.position.set(1.35,0,39.33);
    }
    return {...layouts[index],elevation:play?elevation:()=>0};
  }
  function update(camera,focus){
    if(siege){
      cityCamera.position.subVectors(camera.position,scene.position);
      cityFocus.subVectors(focus,scene.position);
      district.update(cityCamera,cityFocus);
      survey.update?.(camera);
      const from=camera.position.z, to=focus.z;
      const through=Math.min(from,to)<1.3 && Math.max(from,to)>-1.3;
      let clear=false;
      if(through && camera.position.y<3.78){
        const offset=from-to;
        const crossing=z=>T.MathUtils.lerp(focus.x,camera.position.x,
          T.MathUtils.clamp((z-to)/(Math.abs(offset)<.001?.001:offset),0,1));
        clear=[0,10.2].some(center=>Math.abs(crossing(1.15)-center)<1.22 &&
                                    Math.abs(crossing(-1.15)-center)<1.22);
      }
      streetFocus.value.set(focus.x,focus.y,focus.z,camera.position.y<25?1:0);
      wallFocus.value.set(focus.x,focus.y,focus.z,through && !clear && camera.position.y<25?1:0);
      return;
    }
    if(!board.visible){district.update(camera,focus);survey.update?.(camera);return;}
    updateKeep(camera,focus);
    streets.update(camera,focus);
    district.update(camera,focus);
    const eye=camera.position;
    current.main.visible=eye.z>-31 || eye.z<focus.z-2 && eye.y>20 || eye.y>26;
  }
  return {setSite,showCity,update};
}
