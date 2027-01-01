// The project sky is Kloofendal 48d, Greg Zaal and Jarod Guest (CC0).
// Use the same sky for the horizon and the reflection probes. Cap the small
// solar disc in the probe: the directional light already contributes its flux.
import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

export async function daylight(scene,renderer,level){
  const fast = level==='low';
  const fine = level==='high';
  const sky=await new HDRLoader().setDataType(T.FloatType).loadAsync(
    new URL('./assets/sky.hdr',import.meta.url).href);
  const pixels=sky.image.data;
  for(let i=0;i<pixels.length;i+=4){
    const max=Math.max(1,pixels[i]*.08,pixels[i+1]*.08,pixels[i+2]*.08);
    for(let j=0;j<3;j++)pixels[i+j]=pixels[i+j]/max;
  }
  // Half floats are filterable on WebGL2 without OES_texture_float_linear.
  const values=new Uint16Array(pixels.length);
  for(let i=0;i<pixels.length;i++)values[i]=T.DataUtils.toHalfFloat(pixels[i]);
  sky.type=T.HalfFloatType;
  sky.image.data=values;
  sky.mapping=T.EquirectangularReflectionMapping;
  sky.needsUpdate=true;
  scene.background=sky;
  scene.backgroundIntensity=1.48;
  scene.fog=new T.FogExp2(0xc2d0de,fast?.00103:.000652);
  if(!fast){
    scene.environment=sky;
    scene.environmentIntensity=.83;
  }
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.91;
  // On an integrated GPU capture the fixed buildings once when the map
  // changes. Animated contact shadows still follow each foot and hoof.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=fast?T.BasicShadowMap:T.PCFSoftShadowMap;

  const sun=new T.DirectionalLight(0xffebd2,3.58);
  sun.castShadow=true;
  sun.shadow.autoUpdate=!fast;
  const shadow=sun.shadow;
  const distance=100;
  Object.assign(shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:173});
  shadow.camera.updateProjectionMatrix();
  const size=Math.min(renderer.capabilities.maxTextureSize,fast?1024:fine?4096:2048);
  shadow.mapSize.set(size,size);
  const bounce=new T.HemisphereLight(0xcde6ff,0xffce9e,fast?2.16:1.38);
  scene.add(sun,sun.target,bounce);
  function orient(thetaDegrees=0,x=5,y=1,z=0,span=35){
    // Aerial stations include the full forecourt. Keep the tighter
    // texel size for the two armies and the vault in the chase view.
    Object.assign(shadow.camera,{left:-span,right:span,top:span,bottom:-span});
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias=(fast?.06:fine?.018:.03)*(span/35);
    shadow.bias=(fast?-.00042:-.00014)*(span/35);
    // The imported city uses an altitude of 33 degrees, UE azimuth -47.
    const a=T.MathUtils.degToRad(thetaDegrees);
    const alt=T.MathUtils.degToRad(33);
    const az=T.MathUtils.degToRad(-43)-a;
    sun.target.position.set(x,y,z);
    sun.position.setFromSphericalCoords(distance,Math.PI/2-alt,az).add(sun.target.position);
    scene.backgroundRotation.y=scene.environmentRotation.y=.595-(Math.PI/2-az);
    sun.target.updateMatrixWorld();
    sun.updateMatrixWorld();
    shadow.needsUpdate=true;
  }
  orient(180);
  return {sun,bounce,orient};
}
