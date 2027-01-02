// Shared studio, camera and touch controls. Rendering is demand-driven when paused.
const $ = id => document.getElementById(id), T = THREE, stage = $('stage');
function fail(reason) {
  $('waiting').hidden = false;
  $('waiting').textContent = 'Model açılmadı. WebGL 2 dəstəyi olan Chrome və ya Edge brauzerində qrafik sürətləndirməni aktivləşdir.';
  console.error(reason);
}
let renderer;
try {
  renderer = new T.WebGLRenderer({antialias:true,alpha:true});
} catch (e) { fail(e); throw e; }
const canvas = renderer.domElement;
canvas.setAttribute('aria-label','Modeli sürükləyərək çevir, təkərlə böyüt. Shift ilə sürükləyərək kadrı dəyiş.');
canvas.title = 'Sürüklə və çevir · Shift ilə sürüşdür · İki dəfə toxun və sıfırla';
stage.append(canvas);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), portrait=new T.PerspectiveCamera(48,1,.006,60), side=new T.OrthographicCamera(-1,1,1,-1,.001,60);
const keyLight=new T.DirectionalLight(0xffedcd,2.3), rim=new T.DirectionalLight(0xbadaff,1.2), fill=new T.DirectionalLight(0xffecd7,.46);
keyLight.position.set(.45,.88,.6);
keyLight.castShadow=true;
Object.assign(keyLight.shadow.camera,{near:.1,far:2.5,left:-.77,right:.77,top:.64,bottom:-.64});
keyLight.shadow.camera.updateProjectionMatrix();
keyLight.shadow.mapSize.set(1024,1024);
keyLight.shadow.bias=-.00012;
keyLight.shadow.normalBias=.00062;
rim.position.set(2,1,-2);fill.position.set(-1,2,1);
scene.add(keyLight,rim,fill);
let worldReady=false, sky, mode=0, zoom=1, yaw=0, pitch=0, tx=0, ty=0, fit=1;
const lightSettings={
 neutral:[0xffedcd,2.4,0xbadaff,1.2,.96,.38,.45,.88,.60],
 warm:[0xffb66c,3.4,0xffdfa8,.95,.93,.34,-.67,.46,.62],
 cool:[0xb7d9ff,2.65,0x92c4ff,1.8,.94,.26,.05,.81,.76]
};
function relight(){
 const [a,p,b,q,e,w,x,y,z]=lightSettings[$('light').value];
 keyLight.color.setHex(a);keyLight.intensity=p;keyLight.position.set(x,y,z);
 rim.color.setHex(b);rim.intensity=q;scene.backgroundIntensity=w;
 renderer.toneMappingExposure=e;
 draw();
}
$('light').onchange=relight;
const clamp=(t,a,b)=>Math.min(b,Math.max(a,t));
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function draw(){
 if(!model||!worldReady)return;
 const width=stage.clientWidth,height=stage.clientHeight,aspect=width/height;
 const rpk=cur===1;
 if(mode===2){
  scene.background=null;
  model.swivel.position.set(rpk?-.174:-.106,.020,0);
  model.rotation.set(.13+pitch,-.13+yaw,0,'ZXY');
  fit=Math.max(.49,(rpk?1.21:1.04)/aspect);
  side.right=fit*aspect/2;side.left=-side.right;side.top=fit/2;side.bottom=-side.top;
  side.zoom=zoom;side.position.set(tx,ty,10);side.updateProjectionMatrix();
  renderer.render(scene,side);return;
 }
 scene.background=sky;scene.backgroundBlurriness=.14;
 model.rotation.set(0,0,0);model.swivel.position.set(0,0,0);
 const t=take==='Reload'?phase*30:0;
 const u=smooth((t-4)/26)*smooth((95-t)/27),k=smooth((t-12)/24)*smooth((78-t)/20);
 const mix=(a,b)=>a+(b-a)*u, v=(x,y,z)=>new T.Vector3(x,z,-y);
 let eye=v(mix(-.257,-.15),mix(.222,.52),mix(.211,.157));
 let aim=v(mix(.144,.098),mix(.022,0),mix(.056,.01)-.029*k);
 if(mode===1){
   eye=v(mix(-.185,-.225),mix(-.638,-.555),mix(.154,.139));aim=v(.108,0,.013-.036*k);
 }
 if(take==='grip'&&mode===0){
   const h=smooth((phase*30-32)/19);
   eye=v(.372-.28*h,-.318+.053*h,.077-.042*h);
   aim=v(.265*(1-h),-.004+.002*h,.025-.034*h);
 }
 const orbit=eye.sub(aim),sp=new T.Spherical().setFromVector3(orbit);
 sp.theta-=yaw;sp.phi+=pitch;sp.makeSafe();orbit.setFromSpherical(sp);
 const C=portrait;
 C.aspect=aspect;
 const rad=take==='grip'&&mode===0?Math.max(.282,Math.min(.62,.304/aspect)):(mode===1?Math.max(.322,Math.min(.682,.576/aspect)):Math.max(.337,Math.min(.733,.545/aspect)))*(1+.216*u);
 fit=2*rad*orbit.length();
 C.fov=2*Math.atan(rad)*180/Math.PI;
 C.position.copy(aim).add(orbit);C.up.set(0,1,0);C.lookAt(aim);
 if(mode===0)C.rotateZ(.04-u*.11);
 C.translateX(tx);C.translateY(ty);C.zoom=zoom;C.updateProjectionMatrix();renderer.render(scene,C);
}
function resize(){
 if(stage.clientWidth&&stage.clientHeight)renderer.setSize(stage.clientWidth,stage.clientHeight,false);
 draw();
}
function magnify(r=1,x=0,y=0){
 const before=zoom;zoom=clamp(zoom*r,.48,5.5);
 const delta=fit*(1/before-1/zoom);
 tx=clamp(tx+x*delta,-.8,.8);ty=clamp(ty+y*delta,-.55,.55);
 $('percent').textContent=Math.round(100*zoom)+'%';draw();
}
function home(){tx=ty=pitch=yaw=0;zoom=1;magnify()}
$('reset').onclick=home;
$('plus').onclick=()=>magnify(1.25);
$('minus').onclick=()=>magnify(.8);
const pointers=new Map();
function dist(){
 const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
}
canvas.onpointerdown=e=>{pointers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.ondblclick=home;
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const d=pointers.size===2?dist():0;
 pointers.set(e.pointerId,e);
 const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;
 if(d||e.shiftKey||e.buttons===2){
  const scale=fit/stage.clientHeight/zoom/(d?2:1);tx-=dx*scale;ty+=dy*scale;
  magnify(d?dist()/d:1);
 }else{yaw+=dx*.009;pitch=clamp(pitch+dy*.009,-1.35,1.35);draw()}
};
canvas.onwheel=e=>{
 e.preventDefault();const h=stage.clientHeight;
 magnify(Math.exp(-e.deltaY*.0016),(e.offsetX-stage.clientWidth*.5)/h,.5-e.offsetY/h);
};
