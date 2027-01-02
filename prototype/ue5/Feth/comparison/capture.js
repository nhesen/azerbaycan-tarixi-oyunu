async function compare(name) {
  const T = await import('three');
  const {GLTFLoader} = await import('three/addons/loaders/GLTFLoader.js');
  const {monument} = await import('./art.js');
  const layout = {model:name, marks:{[name]:[0,0,0,0]}};
  const [original, pack] = await Promise.all([
    new GLTFLoader().loadAsync('./original.glb'),
    monument(layout, 'high'),
  ]);
  const models = [original.scene, pack];
  const bounds = models.map(model => new T.Box3().setFromObject(model, true));
  if (!bounds[0].equals(bounds[1])) throw Error(name + ' bounds differ');
  const sets = models.map(model => {
    const parts = [];
    model.traverse(obj => {
      if (obj.isMesh) parts.push({obj, material:obj.material});
    });
    return parts;
  });
  const triangles = sets.map(parts => parts.reduce((n,p) => n + p.obj.geometry.index.count/3, 0));
  if (!triangles[0] || triangles[0] !== triangles[1]) throw Error(name + ' triangle count differs');
  const roles = sets.map(parts => parts.map(p => p.material.name).join('|'));
  if (roles[0] !== roles[1]) throw Error(name + ' material names differ');

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 16/9, .07, 1500);
  const width = 1600, height = 900;
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
  renderer.setSize(width, height);
  const gl = renderer.getContext();
  const pixels = models.map(() => new Uint8Array(width*height*4));
  const centre = bounds[0].getCenter(new T.Vector3());
  const size = bounds[0].getSize(new T.Vector3());

  // Fit all eight corners in the original camera frustum, then reuse that
  // camera unchanged for both models. Never fit the game model independently.
  function frame(direction) {
    camera.position.copy(centre).add(direction);
    camera.lookAt(centre);
    camera.updateMatrixWorld();
    let distance = 0;
    for (let i=0; i<8; i++) {
      const offset = new T.Vector3(i&1 ? .5:-.5, i&2 ? .5:-.5, i&4 ? .5:-.5);
      const point = centre.clone().add(offset.multiply(size)).applyMatrix4(camera.matrixWorldInverse);
      const rise = Math.max(Math.abs(point.x)/camera.aspect, Math.abs(point.y));
      distance = Math.max(distance, rise*1.04/Math.tan(Math.PI*camera.fov/360) + point.z);
    }
    camera.translateZ(distance);
    camera.updateMatrixWorld();
  }

  function capture(direction) {
    frame(direction);
    const images = models.map((model,i) => {
      scene.add(model);
      renderer.render(scene,camera);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels[i]);
      if (gl.getError() !== 0 || gl.isContextLost()) throw Error(name + ' WebGL readback failed');
      scene.remove(model);
      return renderer.domElement.toDataURL('image/png');
    });
    const [a,b] = pixels;
    let visible=0, coverage=0, rgb=0;
    for (let k=0; k<a.length; k+=4) {
      if (!a[k+3] && !b[k+3]) continue;
      visible++;
      if (a[k+3] !== b[k+3]) coverage++;
      if (a[k] !== b[k] || a[k+1] !== b[k+1] || a[k+2] !== b[k+2]) rgb++;
    }
    if (!visible) throw Error(name + ' empty frame');
    return {images, visible, coverage, rgb};
  }

  const views = [new T.Vector3(.15,.23,1), new T.Vector3(-.64,.5,-1), new T.Vector3(.41,1.36,.25)];
  // Keep each model's own base map, UVs and vertex colours. Standardise
  // sampling, lighting and culling only for the unlit comparison.
  for (const {obj,material} of sets.flat()) {
    const map = material.map?.clone() ?? null;
    if (map) {
      map.anisotropy = 8;
      map.needsUpdate = true;
    }
    obj.material = new T.MeshBasicMaterial({map, side:T.DoubleSide, vertexColors:true});
  }
  const albedo = views.map(capture);
  for (const {obj,material} of sets.flat()) {
    obj.material.map?.dispose();
    obj.material.dispose();
    obj.material = material;
  }

  // The lit comparison intentionally retains differences in game materials.
  const ambient = new T.HemisphereLight(0xfff7f0,0x918476,1.75);
  const sun = new T.DirectionalLight(0xfff2da,2.3);
  sun.position.set(-.48,.82,.22);
  scene.add(ambient,sun);
  const material = views.map(capture);
  renderer.dispose();
  renderer.forceContextLoss();
  return {count:triangles[0], albedo, material};
}
