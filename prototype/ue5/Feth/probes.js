// Optional diffuse light transport, computed at build time by bake_light.py.
// The field covers the 6v6 battle volume. Outside it, use the HDR sky probe.
import * as T from 'three';

const project = `
  #include <lights_fragment_end>
  if (useCourtField) {
    vec3 worldN = inverseTransformDirection(normal, viewMatrix);
    vec3 worldP = cameraPosition - (vec4(vViewPosition,0.0) * viewMatrix).xyz;
    vec3 uvw = (worldP + worldN * .17 + vec3(14.,courtBase,33.)) / vec3(40.,12.,64.);
    vec3 edge = min(uvw, vec3(1.)-uvw) * vec3(40.,12.,64.);
    float cover = smoothstep(0.,1.8,min(edge.x,edge.z)) * smoothstep(0.,1.5,12.-uvw.y*12.);
    vec4 sh = texture(courtField,uvw) * (255./256.);
    float light = sh.a + (2./1.5)*dot(sh.rgb-vec3(.5),worldN);
    // The hemisphere light already varies with the surface normal.
    float ratio = clamp(light / (.84 + .16 * worldN.y), .27, 1.18);
    float gain = mix(1.,ratio,cover);
    reflectedLight.indirectDiffuse *= gain;
    reflectedLight.indirectSpecular *= sqrt(gain);
  }
`;

export function courtLighting(scene){
  const enabled=document.documentElement.hasAttribute('data-irradiance');
  const field={value:null},active={value:false},base={value:0};
  const linked=new WeakSet();
  let loaded;
  async function select(index){
    if(!enabled || loaded===index)return;
    const url=new URL('./assets/world/light' + index + '.bin',import.meta.url);
    const response=await fetch(url);
    if(!response.ok)throw Error('İşıq cədvəli '+response.status);
    const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
    const array=new Uint8Array(await new Response(stream).arrayBuffer());
    if(array.length!==160*48*256*4)throw Error('İşıq cədvəli natamamdır');
    const volume=new T.Data3DTexture(array,160,48,256);
    volume.format=T.RGBAFormat;
    volume.minFilter=volume.magFilter=T.LinearFilter;
    volume.needsUpdate=true;
    field.value?.dispose();
    field.value=volume;
    base.value=index===3?1.5:0;
    loaded=index;
    active.value=true;
  }
  function link(){
    if(!enabled)return;
    scene.traverse(o=>{
      const m=o.material;
      if(!m || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial) || linked.has(m))return;
      linked.add(m);
      const before=m.onBeforeCompile, key=m.customProgramCacheKey();
      m.onBeforeCompile=(shader,renderer)=>{
        before.call(m,shader,renderer);
        shader.uniforms.courtBase=base;
        shader.uniforms.courtField=field;
        shader.uniforms.useCourtField=active;
        shader.fragmentShader='uniform highp sampler3D courtField; uniform bool useCourtField; uniform float courtBase;\n'+
          shader.fragmentShader.replace('#include <lights_fragment_end>',project);
      };
      m.customProgramCacheKey=()=>key+'|court-diffuse';
      m.needsUpdate=true;
    });
  }
  return {select,link,setActive(value){active.value=enabled && value;}};
}
