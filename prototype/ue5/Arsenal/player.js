let phase=0, active=false, take='grip', fx=null, speed=1, latest=0, ticket=0;
let model=null, cur=0, muted=false;
const clockbar=$('seek'), modes=['Reload','idle','walk','run','switch','grip'];
const base64=s=>{const raw=atob(s),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);return b};
const baked=async s=>new Uint8Array(await new Response(new Blob([base64(s)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
async function textureOf(info){
 const url=URL.createObjectURL(new Blob([base64(pictures[info.key])],{type:info.mimeType}));
 try{
  const map=await new T.TextureLoader().loadAsync(url);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.flipY=false;map.anisotropy=4;
  return map;
 }finally{URL.revokeObjectURL(url)}
}
function decode(f,bin,byImage){
 const attributes={};
 function attr(key){
  if(attributes[key])return attributes[key];
  const a=f.accessors[key],v=f.bufferViews[a.bufferView],type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  const n={VEC4:4,VEC3:3,VEC2:2,SCALAR:1,MAT4:16}[a.type];
  return attributes[key]=new T.BufferAttribute(new type(bin.buffer,(v.byteOffset||0)+(a.byteOffset||0),a.count*n),n,!!a.normalized);
 }
 const group=new T.Group(),root=new T.Group(),bones=f.nodes.map(n=>{
  const v=new T.Bone();v.name=n.name;
  if(n.translation)v.position.fromArray(n.translation);
  if(n.rotation)v.quaternion.fromArray(n.rotation);
  if(n.scale)v.scale.fromArray(n.scale);return v
 });
 f.nodes.forEach((n,j)=>{for(const i of n.children||[])bones[j].add(bones[i])});
 root.add(bones[f.scenes[0].nodes[0]]);group.add(root);group.swivel=root;
 const tex=f.textures.map(t=>byImage[t.source]);
 const mats=f.materials.map(m=>{
  const q=m.pbrMetallicRoughness||{},a={roughness:q.roughnessFactor??1,metalness:q.metallicFactor??1,color:new T.Color().fromArray(q.baseColorFactor||[1,1,1]),side:T.DoubleSide};
  if(q.baseColorTexture){a.map=tex[q.baseColorTexture.index];a.map.colorSpace=T.SRGBColorSpace}
  if(q.metallicRoughnessTexture){a.metalnessMap=a.roughnessMap=tex[q.metallicRoughnessTexture.index]}
  if(m.normalTexture){a.normalMap=tex[m.normalTexture.index];a.normalScale=new T.Vector2(1,1)}
  if(m.occlusionTexture){a.aoMap=tex[m.occlusionTexture.index];a.aoMapIntensity=.72}
  return new T.MeshStandardMaterial(a)
 });
 const skins=f.skins.map(s=>{
  const matrices=attr(s.inverseBindMatrices).array;
  return new T.Skeleton(s.joints.map(i=>bones[i]),s.joints.map((v,i)=>new T.Matrix4().fromArray(matrices,i*16)))
 });
 for(const n of f.nodes){
  if(n.mesh===undefined)continue;
  for(const p of f.meshes[n.mesh].primitives){
   const b=new T.BufferGeometry(),a=p.attributes;
   for(const [k,v] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TANGENT:'tangent',COLOR_0:'color',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'})){
    if(a[k]!=null)b.setAttribute(v,attr(a[k]))
   }
   b.setIndex(attr(p.indices));
   const m=new T.SkinnedMesh(b,mats[p.material]);m.bind(skins[n.skin],new T.Matrix4());
   if(a.COLOR_0!=null)m.material.vertexColors=true;
   m.castShadow=m.receiveShadow=true;
   m.frustumCulled=false;m.name=n.name;root.add(m)
  }
 }
 const clips={};
 for(const a of f.animations){
  const tracks=a.channels.map(c=>{
   let s=a.samplers[c.sampler],input=attr(s.input).array,out=attr(s.output).array;
   let {node,path}=c.target;
   let dst=bones[node][{rotation:'quaternion',translation:'position',scale:'scale'}[path]],dim=path==='rotation'?4:3;
   const v=dst.clone();
   return {end:input[input.length-1],sample(t){
    if(input.length===1){dst.fromArray(out);return}
    let i=0;while(i<input.length-2 && input[i+1]<t)i++;
    dst.fromArray(out,i*dim);v.fromArray(out,(i+1)*dim);
    let dx=input[i+1]-input[i],r=dx?(t-input[i])/dx:0;
    if(dim===4)dst.slerp(v,r);else dst.lerp(v,r)
   }}
  });
  clips[a.name]={tracks,end:Math.max(...tracks.map(t=>t.end))}
 }
 group.pose=function(mode,time){
  const a=clips[mode],t=Math.min(time,a.end);
  for(const track of a.tracks)track.sample(Math.min(t,track.end))
 };
 group.clips=clips;group.pose('Reload',0);return group
}

const duration=()=>model?.clips[take].end||3.2;
const buttons = kind => [...document.querySelectorAll('[data-'+kind+']')];
function pressed(kind,value){for(const b of buttons(kind))b.setAttribute('aria-pressed',b.dataset[kind]===String(value))}
function release(){
 halt();window.loadedMaps=0;
 if(fx){fx.removeAttribute('src');fx.load();fx=null}
 if(!model)return;
 scene.remove(model);const garbage=new Set(model.images);
 model.traverse(o=>{if(o.isMesh){garbage.add(o.geometry);garbage.add(o.material);garbage.add(o.skeleton)}});
 for(const item of garbage)item.dispose();
 model=null;
}
function cue(){
 if(!model)return;
 model.pose(take,phase);
 const frames=t=>String(Math.round(30*t)).padStart(3,'0');
 $('step').textContent=frames(phase);$('total').textContent=frames(duration());
 clockbar.max=duration();clockbar.value=phase;clockbar.style.setProperty('--done',100*phase/duration()+'%');
 $('playIcon').setAttribute('d',active?'M6 4h4v16H6ZM14 4h4v16h-4Z':'M7 4l13 8-13 8Z');
 $('play').setAttribute('aria-label',active?'Fasilə':phase>=duration()-.01?'Təkrar':'Başlat');
 $('hint').textContent=take==='grip'?(phase<1.10?'Sol əl':phase<1.67?'Keçid':phase<2.85?'Sağ əl':'Tutuş'):take!=='Reload'?buttons('take')[modes.indexOf(take)].textContent:phase<.56?'Hazır':phase<.867?'Tutuş':phase<1.52?'Daraq çıxır':phase<2.33?'Geri dönüş':phase<2.55?'Daraq oturur':'İlkin duruş';
 draw();
}
function halt(){active=false;if(fx)fx.pause()}
function cameraMode(n){
 mode=n;
 pressed('lens',mode);
 if(model)model.traverse(o=>{if(o.isMesh&&o.name==='Gloves')o.visible=mode!==2});
 home();
}
function resume(reset=false){
 if(!model)return;
 if(reset||phase>=duration()-.01)phase=0;
 active=true;latest=performance.now();
 if(fx&&take==='Reload'){
  fx.currentTime=phase;fx.playbackRate=speed;
  fx.play().catch(()=>{});
 }
 cue();
}
function switchTake(name){
 if(!model)return;
 halt();take=name;if(mode===2&&name==='grip')cameraMode(0);pressed('take',name);resume(true);
}
function tick(ms){
 requestAnimationFrame(tick);
 if(!active||!model||ms-latest<16)return;
 let next=phase+(ms-latest)*speed/1000;
 if(take==='Reload'&&fx&&!fx.paused&&fx.currentTime>.012)next=fx.currentTime;
 latest=ms;
 if(next>=duration()){
   if(take==='Reload'||take==='switch'||take==='grip'){next=duration();halt()}
   else next%=duration();
 }
 phase=next;cue();
}
const env=baked(skyData).then(q=>{
 const v=new DataView(q.buffer);
 sky=new T.DataTexture(new Uint16Array(q.buffer,8),v.getUint32(0,true),v.getUint32(4,true),T.RGBAFormat,T.HalfFloatType);
 sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true;
 scene.environment=sky;worldReady=true;
});
async function show(i){
 const id=++ticket;release();
 cur=(i+rows.length)%rows.length;
 const row=rows[cur];
 $('name').textContent=row.name;pressed('weapon',cur);
 $('waiting').hidden=false;$('waiting').textContent='Model açılır…';
 const images=new Map();
 try {
  for(const info of row.doc.images)if(!images.has(info.key))images.set(info.key,textureOf(info));
  const [bin,textures]=await Promise.all([baked(row.binary),Promise.all(row.doc.images.map(im=>images.get(im.key))),env]);
  if(id!==ticket){textures.forEach(t=>t.dispose());return}
  model=decode(row.doc,bin,textures);model.images=textures;
  scene.add(model);
  fx=new Audio('data:audio/wav;base64,'+row.audio);fx.volume=.56;fx.muted=muted;
  phase=0;window.loadedMaps=images.size;
  cameraMode(mode);cue();
  $('waiting').hidden=true;
 }catch(error){if(id===ticket)fail(error)}
}
for(const b of buttons('weapon'))b.onclick=()=>{const i=Number(b.dataset.weapon);if(i!==cur||!model)show(i)};
for(const b of buttons('lens'))b.onclick=()=>cameraMode(Number(b.dataset.lens));
for(const b of buttons('take'))b.onclick=()=>switchTake(b.dataset.take);
$('rate').onchange=()=>{speed=Number($('rate').value);if(fx)fx.playbackRate=speed};
$('mute').onclick=()=>{
 muted=!muted;if(fx)fx.muted=muted;
 $('mute').setAttribute('aria-label',muted?'Səsi aç':'Səsi bağla');
 $('wave').setAttribute('d',muted?'M16 9l6 6M16 15l6-6':'M16 8Q20 12 16 16M19 5Q26 12 19 19');
};
$('play').onclick=()=>{if(active){halt();cue()}else resume()};
$('reload').onclick=()=>switchTake('grip');
clockbar.oninput=()=>{halt();phase=Number(clockbar.value);cue()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){halt();cue()}});
window.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.target.tagName==='SELECT'&&['ArrowLeft','ArrowRight','Space','Enter','ArrowUp','ArrowDown'].includes(e.code))return;
 if(e.code==='KeyN')show(cur+1);
 else if(e.code==='KeyR')switchTake('Reload');
 else if(e.code==='KeyI'){e.preventDefault();switchTake('grip')}
 else if(e.code==='KeyV')cameraMode(mode===0?1:0);
 else if(e.code==='KeyP')switchTake(modes[(modes.indexOf(take)+1)%modes.length]);
 else if(e.code==='Space'){$('play').click();e.preventDefault()}
 else if(e.code==='Escape')home();
 else if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
  e.preventDefault();halt();phase=clamp(phase+(e.code==='ArrowRight'?1:-1)/30,0,duration());cue();
 }
};
new ResizeObserver(resize).observe(stage);resize();relight();show(0);requestAnimationFrame(tick);
