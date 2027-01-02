// One 6.6 km sea-level plane. Baku Drive's M_Sea sets colour and roughness
// on 180 m and 35 m scales. The existing daylight probe supplies reflections.
export function caspian(THREE, lowDetail) {
  if (lowDetail) return new THREE.MeshBasicMaterial({color:0x407984,side:THREE.DoubleSide});

  // Periodic value noise. Integer periods keep the texture edges continuous.
  let seed=81217;
  function noise(nx,ny) {
    const values=Float32Array.from({length:nx*ny},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    });
    return (u,v)=>{
      const x=u*nx, y=v*ny;
      const i=Math.floor(x), j=Math.floor(y), next=(i+1)%nx;
      const a=j*nx, b=((j+1)%ny)*nx;
      const dx=x-i, dy=y-j;
      const s=dx*dx*(3-2*dx), t=dy*dy*(3-2*dy);
      return ((1-s)*values[a+i]+s*values[a+next])*(1-t)
           + ((1-s)*values[b+i]+s*values[b+next])*t;
    };
  }
  function tile(size,metres,fill) {
    const data=new Uint8ClampedArray(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=4*(y*size+x);
      fill(data,i,x,y);
      data[i+3]=255;
    }
    const tex=new THREE.DataTexture(new Uint8Array(data.buffer),size,size);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.setScalar(6600/metres);
    tex.magFilter=THREE.LinearFilter;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;
    tex.needsUpdate=true;
    return tex;
  }
  function variation(metres,min,max) {
    const n=noise(16,16);
    return tile(128,16*metres,(data,i,x,y)=>{
      data[i]=data[i+1]=data[i+2]=255*(min+(max-min)*n(x/128,y/128))/max;
    });
  }

  // Crosswind ripples perturb just the reflected direction. Mipmaps suppress
  // the finer ripples towards the horizon, with no animated shader or pass.
  const size=256, height=new Float32Array(size*size);
  const swell=noise(9,17), wave=noise(22,39), ripple=noise(51,92);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size;
    height[y*size+x]=swell(u,v)+.52*wave(u,v)+.29*ripple(u,v);
  }
  const at=(x,y)=>height[(y&255)*size+(x&255)];
  const normals=tile(size,224,(data,i,x,y)=>{
    data[i]=127.5+255*(at(x-1,y)-at(x+1,y));
    data[i+1]=127.5+255*(at(x,y-1)-at(x,y+1));
    data[i+2]=255;
  });
  normals.anisotropy=4;
  return new THREE.MeshStandardMaterial({
    color:new THREE.Color().setRGB(.012,.050,.068).multiplyScalar(1.1),
    map:variation(180,.9,1.1), metalness:0,
    roughness:.16, roughnessMap:variation(35,.10,.16),
    normalMap:normals, normalScale:new THREE.Vector2(.075,.075),
    side:THREE.DoubleSide
  });
}
