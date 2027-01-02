import * as T from 'three';

// The main shadow map follows the court. A fixed depth map covers the
// 232 m district outside it, including the lower promenade. It is refreshed
// only on loading a site or changing the geometry between scout and battle.
export function neighbourhood(renderer,scene,actors,sun,level){
  if(level!=='high')return ()=>{};
  const size=Math.min(renderer.capabilities.maxTextureSize,3072);
  const depth=new T.DepthTexture(size,size);
  depth.compareFunction=T.LessEqualCompare;
  depth.minFilter=depth.magFilter=T.LinearFilter;
  const buffer=new T.WebGLRenderTarget(size,size,{depthTexture:depth,format:T.RedFormat});
  const camera=new T.OrthographicCamera(-239,239,239,-239,1,799);
  const caster=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false});
  const projection=new T.Matrix4();
  const bound=new WeakSet();
  const gl=renderer.getContext();
  let available;
  function shade(material){
    if(bound.has(material))return;
    bound.add(material);
    material.onBeforeCompile=shader=>{
      shader.uniforms.districtMatrix={value:projection};
      shader.uniforms.districtDepth={value:depth};
      shader.vertexShader='uniform mat4 districtMatrix; varying vec3 districtCoord;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`#include <project_vertex>
        districtCoord=.5+.5*(districtMatrix*modelMatrix*vec4(transformed,1.)).xyz;`);
      shader.fragmentShader='uniform highp sampler2DShadow districtDepth; varying vec3 districtCoord;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          vec3 uvz=districtCoord;
          float edge=max(abs(2.*uvz.x-1.),abs(2.*uvz.y-1.));
          float distanceFade=1.-smoothstep(.92,.998,edge);
          if(distanceFade>0.){
            float block=1.-texture(districtDepth,uvz-vec3(0.,0.,.00046));
            outgoingLight*=mix(vec3(1.),vec3(.43,.48,.57),block*distanceFade);
          }
          #include <opaque_fragment>`);
    };
    material.needsUpdate=true;
  }
  return ()=>{
    if(available===false)return;
    camera.position.subVectors(sun.position,sun.target.position).normalize().multiplyScalar(400);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const previous=renderer.getRenderTarget(), auto=renderer.shadowMap.enabled;
    const background=scene.background, override=scene.overrideMaterial, visible=actors.visible;
    try {
      actors.visible=false;
      scene.overrideMaterial=caster;
      scene.background=null;
      renderer.shadowMap.enabled=false;
      renderer.setRenderTarget(buffer);
      if(available===undefined){
        available=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
        if(!available){
          buffer.dispose();
          return;
        }
      }
      renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(previous);
      renderer.shadowMap.enabled=auto;
      scene.background=background;
      scene.overrideMaterial=override;
      actors.visible=visible;
    }
    scene.traverseVisible(object=>{
      if(object.isMesh && object.parent.name.startsWith('District ') &&
         object.material.isMeshBasicMaterial)shade(object.material);
    });
  };
}
