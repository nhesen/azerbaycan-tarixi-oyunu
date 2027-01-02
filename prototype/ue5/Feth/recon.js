// [station, eye, look-at point, vertical field of view, orbit degrees, rise]. All coordinates are in
// metres in the landmark's local frame, shared with the battle district.
export const stations=[
  [
    ['Darvaza',[19,13,1],[4,5,-39],50,25,7],
    ['Meydan',[28,26,16],[4,4,-36],54,20,-3],
    ['Surlar',[2,16,-72],[3,5,-39],45,36,10],
  ],
  [
    ['Qüllə',[-31,22,-12],[-9,11,-54],51,34,8],
    ['Küçə',[19,30,9],[-9,8,-54],52,23,-5],
    ['Sahil',[-7,35,-95],[-9,9,-54],54,-38,11],
  ],
  [
    ['Saray',[-87,48,-117],[-9,2,-96],54,38,14],
    ['İçərişəhər',[31,48,-183],[-9,2,-90],54,16,12],
    ['Günbəzlər',[45,70,-67],[-8,-4,-84],54,-32,18],
  ],
];

// Follow a circular track about the building, easing into both endpoints.
// Deriving the pose from time avoids differences between 30 and 120 Hz.
export function stationEye(shot,seconds){
  const [,eye,target,,degrees,rise]=shot;
  const t=.5-.5*Math.cos(seconds*Math.PI/6);
  if(!t)return eye;
  const angle=t*degrees*Math.PI/180;
  const c=Math.cos(angle),s=Math.sin(angle);
  const x=eye[0]-target[0],z=eye[2]-target[2];
  return [target[0]+x*c+z*s,eye[1]+rise*t,target[2]+z*c-x*s];
}
