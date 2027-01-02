// High detail only. Recover view-space positions from the scene depth so
// contact shadows work on the city, skinned actors and the gate cutaway
// without drawing their silhouettes a second time.
import * as T from 'three';

const vertexShader=`
  varying vec2 coord;
  void main(){
    coord=position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }`;
const shared=`
  varying vec2 coord;
  uniform highp sampler2D zBuffer;
  uniform vec2 planes;
  float depthAt(vec2 uv){
    float d=texture2D(zBuffer,uv).r;
    return (planes.x*planes.y)/(planes.y-d*(planes.y-planes.x));
  }`;

const contact=shared+`
  uniform vec2 size, inverseFocal;
  vec3 point(vec2 uv){
    return vec3((uv*2.-1.)*inverseFocal,-1.) * depthAt(uv);
  }
  vec3 tangent(vec3 a,vec3 b){
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    vec2 uv=(floor(coord*size)+.5)/size;
    vec3 P=point(uv);
    float z=-P.z;
    gl_FragColor=vec4(1.,z,0.,1.);
    if(z>168.)return;
    vec2 stepX=vec2(1./size.x,0.);
    vec2 stepY=vec2(0.,1./size.y);
    vec3 dx=tangent(point(uv+stepX)-P,P-point(uv-stepX));
    vec3 dy=tangent(point(uv+stepY)-P,P-point(uv-stepY));
    vec3 n=cross(dx,dy);
    n*=inversesqrt(max(dot(n,n),1.e-16));
    float radius=clamp(.07*z,.86,4.1);
    float reach=min(radius*size.y/(2.*z*inverseFocal.y),76.);
    float angle=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 turn=vec2(cos(angle),sin(angle));
    float sum=0.;
    for(int i=0;i<16;i++){
      float fraction=(float(i)+.75)/16.;
      vec2 offset=round(turn*(2.+reach*fraction*fraction));
      vec3 delta=point(uv+offset/size)-P;
      float d2=max(dot(delta,delta),.000001);
      float attenuation=clamp(1.-d2/(radius*radius),0.,1.);
      float cosine=(dot(n,delta)-.00048*z-.002)*inversesqrt(d2);
      sum+=max(0.,cosine-.066)*attenuation*attenuation;
      turn=mat2(-.73736888,.67549029,-.67549029,-.73736888)*turn;
    }
    float shade=min(.65,sum*(2.42/16.))*(1.-smoothstep(95.,168.,z));
    gl_FragColor.r=1.-shade;
  }`;

const resolve=shared+`
  uniform highp sampler2D lit, occlusion;
  uniform vec2 grid;
  bool usable(vec3 c){return !any(isnan(c)) && !any(isinf(c));}
  vec3 radiance(float depth){
    // Fetch exactly one HDR pixel. Linear filtering spreads non-finite
    // samples from thin trim into adjacent pixels even at zero weight.
    ivec2 pixel=ivec2(gl_FragCoord.xy);
    vec3 c=texelFetch(lit,pixel,0).rgb;
    if(usable(c))return c;
    // Only on a failed MSAA resolve, sample valid pixels at the same
    // surface depth. Do not blend the sky across a foreground silhouette.
    ivec2 bounds=textureSize(lit,0)-1;
    for(int r=1;r<=8;r*=2){
      vec3 total=vec3(0.);
      float count=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        if(x==0 && y==0)continue;
        ivec2 p=clamp(pixel+ivec2(x,y)*r,ivec2(0),bounds);
        vec3 q=texelFetch(lit,p,0).rgb;
        if(!usable(q))continue;
        float d=texelFetch(zBuffer,p,0).r;
        float z=(planes.x*planes.y)/(planes.y-d*(planes.y-planes.x));
        float w=1./(1.+80.*abs(z-depth));
        total+=w*q;
        count+=w;
      }
      if(count>0.)return total/count;
    }
    return vec3(.26);
  }
  void main(){
    float depth=depthAt(coord);
    vec3 light=radiance(depth);
    if(depth<168.){
      vec2 centre=coord*grid-.5;
      vec2 nearest=floor(centre+.5);
      float total=0.,weight=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 cell=nearest+vec2(float(x),float(y));
        vec2 tap=texture2D(occlusion,(cell+.5)/grid).rg;
        vec2 diff=cell-centre;
        float dz=(depth-tap.g)/(.025+.008*depth);
        float w=max(0.,1.-dot(diff,diff)*.295)/(1.+dz*dz);
        weight+=w;
        total+=tap.r*w;
      }
      // A narrow railing can disappear in the reduced depth field. The
      // neutral term avoids transferring the wall shadow onto that railing.
      light*=(total+.085)/(weight+.085);
    }
    gl_FragColor=vec4(light,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function makePass(renderer,scene,camera,level){
  const direct=()=>renderer.render(scene,camera);
  if(level!=='high' || !renderer.extensions.has('EXT_color_buffer_float'))return direct;
  const gl=renderer.getContext();
  const samples=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
  const depthSamples=samples(gl.DEPTH_COMPONENT24);
  const count=samples(gl.RGBA16F).find(n=>n>=2 && n<=4 && depthSamples.includes(n));
  if(!count)return direct;
  const lit=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType, samples:count,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  });
  const ao=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false
  });
  const plane=new T.BufferGeometry();
  plane.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const size=new T.Vector2(),grid=new T.Vector2(),inverseFocal=new T.Vector2();
  const uniforms={
    zBuffer:{value:lit.depthTexture},lit:{value:lit.texture},occlusion:{value:ao.texture},
    size:{value:size},grid:{value:grid},inverseFocal:{value:inverseFocal},
    planes:{value:new T.Vector2(camera.near,camera.far)}
  };
  function triangle(fragmentShader){
    const mesh=new T.Mesh(plane,new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false
    }));
    mesh.frustumCulled=false;
    return mesh;
  }
  const shade=triangle(contact),blend=triangle(resolve);
  let unsupported=false;
  return ()=>{
    if(unsupported)return direct();
    renderer.getDrawingBufferSize(size);
    grid.copy(size).multiplyScalar(.5).ceil();
    const p=camera.projectionMatrix.elements;
    inverseFocal.set(1/p[0],1/p[5]);
    const resized=lit.width!==size.x || lit.height!==size.y;
    lit.setSize(size.x,size.y);
    ao.setSize(grid.x,grid.y);
    renderer.setRenderTarget(lit);
    if(resized && gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
      renderer.setRenderTarget(null);
      lit.dispose();
      ao.dispose();
      unsupported=true;
      return direct();
    }
    renderer.render(scene,camera);
    renderer.setRenderTarget(ao);
    renderer.render(shade,camera);
    renderer.setRenderTarget(null);
    renderer.render(blend,camera);
  };
}
