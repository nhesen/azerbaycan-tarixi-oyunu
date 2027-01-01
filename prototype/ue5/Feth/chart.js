// Local metres east/north. Keep the pins on the same projection as the streets.
export function drawMap(map, won, selected) {
  const canvas = document.querySelector('#chart');
  const {width:w,height:h} = canvas.getBoundingClientRect();
  const ratio = Math.min(2,devicePixelRatio);
  canvas.width = w*ratio;
  canvas.height = h*ratio;
  const c = canvas.getContext('2d');
  const small = innerWidth<=850;
  const m = Math.min(w/(small?675:1260),h/(small?720:855));
  const cx = w*(small?.5:.692)+620*m, cy = h*(small?.63:.55)-312*m;
  c.setTransform(ratio,0,0,ratio,0,0);
  c.fillStyle='#224345';
  c.fillRect(0,0,w,h);
  c.save();
  c.translate(cx,cy);
  c.scale(m,-m);
  c.lineJoin='round';
  const path = (p, start=0) => {
    c.beginPath();
    for (let i=start;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
  };
  const stroke = (color,width) => {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke();
  };
  for(const p of map.water) {
    path(p);
    c.closePath();
    stroke('#47988c55',34);
    stroke('#60aa9c99',12);
    stroke('#d7d098',2);
    c.fillStyle='#0a303d';
    c.fill();
    c.save();
    c.clip();
    for(let y=-1090;y<=460;y+=6) {
      c.beginPath();
      for(let x=-1540;x<=360;x+=6) c.lineTo(x,y+Math.cos(x/7+y*.04));
      stroke('#8dc9bb33',.8);
    }
    c.restore();
  }
  for(const p of map.streets) {
    path(p,1);
    stroke('#b7c2a135',p[0]*1.5);
    stroke(p[0]>8?'#e3c982bd':'#d9d2ab77',p[0]*.69);
  }
  for(const p of map.roofs) {
    c.fillStyle='#081a1f85';
    const dz = Math.min(13,p[0]/3);
    c.save();
    c.translate(dz,-dz*1.2);
    path(p,1);
    c.fill();
    c.restore();
  }
  for(const p of map.roofs) {
    path(p,1);
    c.closePath();
    const old = Math.hypot(p[1]+627,p[2]+357) < 267;
    c.fillStyle = old ? '#948264':'#526762';
    c.fill();
    stroke(old?'#f8d79b92':'#cad7b36e',1.1);
  }
  let last;
  for(const [x,y] of map.walls) {
    if(last && Math.hypot(last[0]-x,last[1]-y)<16) {
      path([...last,x,y]);
      stroke('#0c2222',9);
      stroke('#e4b569',5);
    }
    c.fillStyle='#edc17e';
    c.fillRect(x-3,y-3,6,6);
    last=[x,y];
  }
  for(let i=0;i<map.sites.length;i++) {
    const [x,y] = map.sites[i];
    if(won.includes(i) || i===selected) {
      const color=won.includes(i)?'#33dbc5':'#ffc567';
      const glow=c.createRadialGradient(x,y,5,x,y,160);
      glow.addColorStop(0,color+'77');
      glow.addColorStop(1,color+'00');
      c.fillStyle=glow;
      c.fillRect(x-160,y-160,320,320);
      c.beginPath();
      c.arc(x,y,92,0,Math.PI*2);
      c.setLineDash([4,4]);
      stroke(color+'bf',1.7);
      c.setLineDash([]);
    }
    const pin=document.querySelectorAll('.pin')[i];
    pin.style.left=(cx+x*m)+'px';
    pin.style.top=(cy-y*m)+'px';
  }
  c.restore();
  const label = (text,x,y,angle) => {
    c.save();
    c.translate(cx+x*m,cy-y*m);
    c.rotate(angle);
    c.font='italic '+Math.min(22,18*m)+'px Georgia';
    c.letterSpacing='3px';
    c.fillStyle='#f6e6bfba';
    c.textAlign='center';
    c.shadowColor='#001415';
    c.shadowBlur=6;
    c.fillText(text,0,0);
    c.restore();
  };
  label('Xəzər dənizi',-290,-638,-.43);
  label('Fəvvarələr meydanı',-386,69,-.12);
  label('Filarmoniya bağı',-890,-626,-.46);
  document.querySelector('#scale').style.width=(100*m)+'px';
}
