// The two gate passages are at combat X=0 and X=10.2. Sample only the
// original survey surface in mesh-local metres. The translated world parent,
// props, wall caps and roofs must never change where a fighter stands.
const ground = /^@0\/(ground|grass|cobbles|kerbs|pave\w+|roads|lines|letters)$/;
const xMin = -4, yMin = -20, xMax = 14, yMax = 18; // includes the 1 m rim
const step = 10; // samples per metre
const width = (xMax - xMin) * step + 1, height = (yMax - yMin) * step + 1;
const stride = xMax - xMin + 1;
const cell = (x,y) => Math.floor(y) * stride + Math.floor(x);

export function gateFloor(group) {
  // Bin projected triangles by square metre. This keeps exact off-grid tests
  // inexpensive, even along a kerb where interpolation can cut a corner.
  const bins = Array.from({length:stride*(yMax-yMin+1)}, () => []);
  group.traverse(mesh => {
    if (!mesh.isMesh || !ground.test(mesh.name)) return;
    const {index,attributes:{position:p}} = mesh.geometry;
    const count = index ? index.count : p.count;
    for (let i=0; i<count; i+=3) {
      const a=index?index.getX(i):i, b=index?index.getX(i+1):i+1, c=index?index.getX(i+2):i+2;
      const x=p.getX(a)+1.35-xMin, y=-p.getZ(a)-39.33-yMin;
      const bx=p.getX(b)-p.getX(a), by=p.getZ(a)-p.getZ(b);
      const cx=p.getX(c)-p.getX(a), cy=p.getZ(a)-p.getZ(c);
      const determinant=bx*cy-by*cx;
      if (Math.abs(determinant)<1e-10) continue;
      const left=Math.max(0,Math.floor(x+Math.min(0,bx,cx)));
      const right=Math.min(xMax-xMin,Math.floor(x+Math.max(0,bx,cx)));
      const top=Math.max(0,Math.floor(y+Math.min(0,by,cy)));
      const bottom=Math.min(yMax-yMin,Math.floor(y+Math.max(0,by,cy)));
      const h=p.getY(a);
      const tri={x,y,h,dh:p.getY(b)-h,dk:p.getY(c)-h,
        ux:cy/determinant,uy:-cx/determinant,vx:-by/determinant,vy:bx/determinant};
      for (let row=top;row<=bottom;row++) {
        for (let col=left;col<=right;col++) bins[row*stride+col].push(tri);
      }
    }
  });

  function sample(x,y) {
    let highest=-Infinity;
    for (const t of bins[cell(x,y)]) {
      const dx=x-t.x, dy=y-t.y;
      const u=dx*t.ux+dy*t.uy, v=dx*t.vx+dy*t.vy;
      if (u>=-1e-8 && v>=-1e-8 && u+v<=1+1e-8) {
        highest=Math.max(highest, t.h+u*t.dh+v*t.dk);
      }
    }
    return highest;
  }

  // The survey cut follows whole triangle centroids. Extend the last measured
  // heights into clipped edge cells and tiny cracks between quantised tiles.
  const field=new Float32Array(width*height);
  const queue=new Uint32Array(field.length);
  let tail=0;
  for (let row=0;row<height;row++) {
    for (let col=0;col<width;col++) {
      const i=row*width+col;
      field[i]=sample(col/step,row/step);
      if (Number.isFinite(field[i])) queue[tail++]=i;
    }
  }
  if (!tail) throw new Error('Qoşa Qala Qapısının yer səthi tapılmadı');
  function fill(i,h) {
    if (field[i]===-Infinity) {
      field[i]=h;
      queue[tail++]=i;
    }
  }
  for (let at=0;at<tail && tail<field.length;at++) {
    const i=queue[at], h=field[i];
    if (i%width) fill(i-1,h);
    if (i%width<width-1) fill(i+1,h);
    if (i>=width) fill(i-width,h);
    if (i+width<field.length) fill(i+width,h);
  }
  return function elevation(x,y) {
    const u=Math.max(0,Math.min(xMax-xMin,x-xMin));
    const v=Math.max(0,Math.min(yMax-yMin,y-yMin));
    const col=Math.round(u*step), row=Math.round(v*step);
    if (col===u*step && row===v*step) return field[row*width+col];
    const h=sample(u,v);
    return Number.isFinite(h) ? h : field[row*width+col];
  };
}
