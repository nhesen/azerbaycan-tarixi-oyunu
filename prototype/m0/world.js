// Qala qapısı. World units are metres. The static city is painted once, offline.
(() => {
  'use strict';
  const Y = .8, TAU = 2 * Math.PI, P = 32;
  const palette = {
    A: ['#19c9c8','#006070','#073b49','#b7fff4'],
    B: ['#f36340','#ac301d','#631a1e','#fff1c5']
  };
  function project(x,y,v) {
    return {x:v.w/2+(x-v.x)*v.scale,y:v.h/2+(v.y-y)*Y*v.scale};
  }
  function unproject(x,y,v) {
    return {x:v.x+(x-v.w/2)/v.scale,y:v.y-(y-v.h/2)/(Y*v.scale)};
  }

  // Painting helpers. World-space y runs down on this drawing surface.
  let c, city, gateFloor, shortFloor, cutawayMask;
  function rect(x,y,w,h,color) {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  }
  function path(color,width,pts,fill) {
    c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(fill){c.closePath(); c.fillStyle=fill; c.fill();}
    if(width){c.lineWidth=width; c.strokeStyle=color; c.stroke();}
  }
  function poly(color,...pts){path(null,0,pts,color);}
  function line(color,width,...pts){path(color,width,pts);}
  function oval(x,y,rx,ry,color,border,w=.035) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU);
    if(color){c.fillStyle=color;c.fill();}
    if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke();}
  }
  function gradient(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col)); return g;
  }
  function glow(x,y,w,h,color) {
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    rect(-1,-1,2,2,g); c.restore();
  }
  function star(x,y,r,color) {
    const pts=[];
    for(let i=0;i<16;i++){
      const a=TAU*i/16,b=i%2?r*.55:r;
      pts.push(x+b*Math.cos(a),y+b*Math.sin(a));
    }
    path(null,0,pts,color);
  }

  function bake() {
    const layer=document.createElement('canvas');
    layer.width=84*P;layer.height=Math.ceil(112*P*Y);
    c=layer.getContext('2d',{alpha:false});
    c.scale(P,P*Y); c.translate(36,56);
    c.lineJoin='round'; c.lineCap='round';
    let seed=1729;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=colors=>colors[Math.floor(rnd()*colors.length)];
    rect(-36,-56,84,112,'#898055');
    // Uneven sand, grass, and pale paving in the two lanes.
    rect(-8,-30,28,56,gradient(-7,-30,17,25,'#b49d6c','#c5a56e','#dabe86'));
    for(let i=0;i<2100;i++){
      const x=-16+rnd()*44,y=-36+rnd()*72;
      glow(x,y,1+rnd()*4,1+rnd()*3,pick(['#ffc88324','#513c1d20','#63773936','#ffefab37']));
    }
    for(const [x,y,rx,ry] of [[-7,14,4,15],[-7,-18,5,19],[7,11,4,14],[7,-17,4,8],[19,2,4,32],[5,3,3,3]]){
      glow(x,y,rx,ry,'#56663294');
      for(let i=0;i<1100;i++){
        const a=rnd()*TAU,d=rnd(),u=x+Math.cos(a)*d*rx,v=y+Math.sin(a)*d*ry;
        line(pick(['#495e245e','#54602566','#f3dd9099','#a19545aa']),.035,u,v,u+.13*rnd()-.04,v-.19*rnd());
      }
    }
    function paving(x,y,w,h,size,colors) {
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
      rect(x,y,w,h,'#866c4f90');
      for(let v=y;v<y+h;v+=size){
        let u=x-rnd()*size*1.7;
        while(u<x+w){
          const d=(1.1+rnd())*size,b=.018+rnd()*.017;
          rect(u+b,v+b,d-b,size-b,pick(colors));
          rect(u+b,v+b,d-b,.043,'#fff4c847');
          rect(u+d-.043,v+b,.043,size-b,'#6a492b21');
          if(rnd()<.1)line('#6749263a',.026,u+d*.38,v,u+d*.7,v+.17,u+d*.61,v+.26);
          u+=d;
        }
      }
      c.restore();
    }
    const pales=['#ccb690','#cbaf84','#d4bc92','#dfc69a','#cdb78d','#c8b089'];
    paving(-2.8,-31,5.6,59,.52,pales);
    paving(-5.6,-13.6,11.2,9.2,.7,['#c8ab7d','#d9bf90','#ccaf80','#d0b98b']);
    for(const x of [-3.08,2.8,-8,19.77]){
      // The road edge stones stop at the square, never cross its mosaic.
      c.save();
      if(Math.abs(x)<4){
        c.beginPath();c.rect(x,-31,.28,17.4);c.rect(x,-4.4,.28,31);c.clip();
      }
      paving(x,-30,.28,56,.75,['#f2d9a4','#d1b686','#ebcb94']);
      c.restore();
    }
    for(const x of [12,15.7]) {
      for(let i=0;i<4;i++) {
        const k=x+i*.12;
        line('#76411415',.19,k,24,k+.34,14,k,5,k,-6,k-.3,-12,k,-28);
      }
    }
    // Worn hoof prints follow the broad road. They are part of the
    // scenery and are never generated from any soldier's route.
    for(let i=0;i<42;i++){
      const x=13.8+.32*Math.sin(i*.4)+(i%2?.24:-.24), y=19-i*.94;
      arc(x,y,.115,Math.PI*.83,Math.PI*2.16,'#71482754',.045);
      arc(x,y+.055,.115,Math.PI*.83,Math.PI*2.16,'#fff4c35c',.029);
    }
    for(let i=0;i<34000;i++){
      const x=-12+rnd()*35,y=-34+rnd()*64,size=.023+rnd()**4*.105;
      rect(x,y,size*1.5,size,pick(['#70442126','#ffefd138','#4b271821']));
    }
    // Dry grasses and compressed wheel ruts distinguish the open cavalry
    // lane from the paved approach. These marks never track live actors.
    function verge(){
      let seed=309;
      const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      c.save();
      c.beginPath();c.rect(-8,-30,28,56);c.clip();
      const roadTone=gradient(7.6,0,19.8,0,'#6e773810','#8a8d3a49','#a3754274',
        '#d2985667','#edd0934d','#c081496b','#858e4847','#94984d12');
      rect(7.6,-30,12.2,56,roadTone);
      // A dispersed stony shoulder, with no raised curb or false barrier.
      for(let i=0;i<980;i++){
        const v=next()*56-30;
        const u=(i%2?10.76:16.96)+Math.sin(v*.4)*.36+(next()-.5)*1.4;
        const d=.017+.098*next()**3;
        oval(u+.033,v+.021,d*1.36,d*.74,'#56392448');
        oval(u,v,d*1.14,d*.71,i%3?'#caab79':'#988457');
        line('#fff2af6e',.028,u-.58*d,v-.3*d,u+.18*d,v-.37*d);
      }
      for(let i=0;i<122;i++){
        const y=next()*55-30;
        const edge=[-3.48,3.4,9.3,18.1][i%4],x=edge+(next()-.5)*.91;
        if(Math.abs(x)<6&&y>-14&&y<1.6)continue;
        const size=.28+.93*next();
        glow(x,y,size,size*.68,'#64703257');
        for(let j=0;j<10;j++){
          const u=x+(next()-.5)*size,v=y+(next()-.5)*size*.76;
          const h=size*(.08+next()*.19);
          oval(u+h*.48,v+.045,h*.74,h*.29,'#492b1738');
          for(const k of [-1,0,1]){
            const end=u+k*h*.63;
            poly(k===0?'#a6a44a':k===1?'#646b32':'#83883c',
              u-.04,v,end,v-h*(.65+.52*next()),u+.041,v);
          }
          if(i%6===0&&j%2===0){
            oval(u,v-h,.055,.047,i%12?'#b04f2a':'#fee28e');
            oval(u-.013,v-h-.011,.024,.021,'#ffe8a0');
          }
        }
      }
      // Warm light catches the lane centre while cool foliage shadows
      // frame the play field. Nothing here depends on a moving entity.
      rect(-8,-30,28,56,gradient(-8,0,20,0,'#272f423d','#3648560f','#eed77b12','#ffdb860c','#2f344b3c'));
      c.restore();
    }
    verge();
    // Quiet, mineral-toned inlays on the square. The bright zone boundary,
    // control progress and the banner remain independent dynamic overlays.
    function mosaic(){
      c.save();c.translate(0,-9);
      const umber='#73533787',cream='#ead6a9',lapis='#4557576d';
      const stroke=(w,h,size,ink)=>{
        c.lineWidth=size;c.strokeStyle=ink;c.strokeRect(-w,-h,w*2,h*2);
      };
      stroke(5.35,4.35,.22,'#8c64373f');
      stroke(5.45,4.45,.05,'#f6e0ac');
      stroke(5.23,4.23,.036,umber);
      for(let i=0;i<4;i++){
        const w=i%2?4:5,v=i%2?5.34:4.34;
        for(let j=-w;j<=w;j+=.5){
          poly('#e9cea6ce',j-.199,v,j,v-.106,j+.199,v,j,v+.106);
        }
        c.rotate(Math.PI/2);
      }
      // Small recessed panels are quadrants of the same star lattice.
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        for(const v of [-2.97,2.97]){
          const u=4.02;
          poly(umber,u-.62,v,u,v-.62,u+.62,v,u,v+.62);
          poly(cream,u-.54,v,u,v-.54,u+.54,v,u,v+.54);
          poly('#95683b91',u-.342,v,u,v-.342,u+.342,v,u,v+.342);
          poly(cream,u-.165,v,u,v-.165,u+.165,v,u,v+.165);
        }
        c.restore();
      }
      oval(0,0,2.91,2.91,'#b69b7396',umber,.05);
      oval(0,0,2.84,2.84,null,'#f6dda7b0',.071);
      oval(0,0,2.73,2.73,'#b39769b0',umber,.052);
      // Each kite is paired with an interlocking eight-point rosette.
      for(let i=0;i<8;i++){
        c.rotate(TAU/8);
        path(umber,.049,[0,-2.72,.683,-1.65,0,-.83,-.683,-1.65,0,-2.72],cream);
        path('#786548b3',.034,[0,-2.44,.498,-1.65,0,-1.03,-.498,-1.65,0,-2.44],lapis);
        star(0,-1.74,.291,'#f1d5a4');star(0,-1.74,.13,'#966d44');
        c.save();c.rotate(TAU/16);
        poly('#f0c47ea6',0,-2.64,.343,-2.33,0,-1.84,-.343,-2.33);
        line('#9264409a',.055,-.26,-2.32,0,-2.07,.26,-2.32);
        c.restore();
      }
      oval(0,0,.97,.97,'#edcf96',umber,.044);
      star(0,0,.92,'#785840');star(0,0,.67,'#edc686');star(0,0,.44,'#f7e6c0');
      // Local wear softens the inlay and removes any glossy UI appearance.
      for(let i=0;i<32;i++){
        c.rotate(TAU/32);
        line('#5c3a244a',.034,0,-2.87,0,-2.74);
        line('#fff6c974',.04,.044,-2.87,.044,-2.74);
      }
      c.restore();
    }
    mosaic();
    // A low afternoon sun casts a single coherent shadow to the southeast.
    function wall(x,y,w,h,z,merlons) {
      const rise=z*.75,top=y-rise;
      poly('#40291559',x,y+h,x+w,y+h,x+w,y,x+w+z*.91,y+z*.6,
        x+w+z*.91,y+h+z*.6,x+z*.91,y+h+z*.6);
      rect(x,y+h,w,.48,gradient(x,y+h,x,y+h+.48,'#37231680','#49321900'));
      rect(x,top+h,w,rise,'#71563c');
      const rows=Math.round(rise/.38);
      for(let j=0;j<rows;j++){
        const d=rise/rows,v=top+h+j*d;
        let u=x;
        while(u<x+w-.01){
          const len=Math.min(w+x-u,(j%2&&u===x)?.39:.62+rnd()*.4);
          rect(u+.018,v+.016,len-.026,d-.026,pick(['#b88d5d','#ab7e4b','#b88a54','#c29a69','#ba915e']));
          rect(u+.018,v+.016,len-.026,.05,'#f6daa439');u+=len;
        }
      }
      rect(x,top+h,w,rise,gradient(x,top+h,x,y+h,'#281d16a0','#432d1333','#4a32175e'));
      paving(x,top,w,h,.55,pales);
      rect(x,top,w,.1,'#fff0bc');
      rect(x-.05,top+h-.08,w+.1,.17,'#edcc93');
      rect(x-.05,top+h+.09,w+.1,.11,'#72502d');
      if(!merlons)return;
      const n=Math.ceil(w/1.27),inc=w/n;
      for(let i=0;i<n;i++){
        const u=x+i*inc;
        poly('#5e351c72',u+.7,top,u+1.15,top+.4,u+1.15,top+1,u,top+.6);
        rect(u,top-.06,.7,.74,'#987045');rect(u,top-.43,.7,.59,'#f1d3a2');
        rect(u,top-.43,.7,.08,'#fff1c7');
        if(i%2&&z<4)rect(u+.18,top+h+.63,.13,.59,'#47311e');
      }
    }
    // Distant limestone houses. Each rooftop belongs to one of four
    // families: terraced, shaded, domed or a small bath-house cluster.
    // Detail is baked only and never depends on a player's line of sight.
    function roof(x,y,w,h) {
      const z=1.3+rnd()*2.3;
      wall(x,y,w,h,z,false);
      const top=y-.75*z;
      // Keep the existing street layout independent of the new motifs.
      const dome=w>3.4&&rnd()<.55;
      const cloth=dome?'#b64934':pick(['#994331','#386068','#b38747']);
      if(x+w<-25||x>37||y<-38||y>43)return;
      const code=Math.floor(Math.abs(x*38+y*49+w*93));
      const kind=code%7;
      c.save();c.translate(x,top);
      rect(.16,.16,w-.32,h-.32,gradient(.16,.16,w,h,'#61402b','#ba925f','#cba873'));
      rect(.16,.16,w-.32,.19,'#825a3c');
      rect(.16,.16,.17,h-.32,'#916b44');
      poly('#2c232752',.33,.35,w-.16,.35,w-.16,.72,.86,.72,.86,h-.16,.33,h-.16);
      for(let u=.73;u<w-.5;u+=1.18){
        // Deep shutters let the wall read as a facade at the minimap scale.
        const v=h+.36,dh=Math.min(.87,z*.75-.45);
        rect(u-.32,v,.64,dh,'#d7b37c');
        rect(u-.25,v+.034,.5,dh-.06,'#35271e');
        for(const s of [-1,1]){
          rect(u+s*.19-.055,v+.04,.11,dh-.072,kind%2?'#714230':'#365558');
          line('#e4b77e59',.039,u+s*.1,v+.05,u+s*.1,v+dh-.03);
        }
        rect(u-.37,v+dh,.74,.067,'#f0c78c');
        poly('#241c1a69',u-.37,v+dh+.063,u+.37,v+dh+.063,u+.56,v+dh+.18,u-.2,v+dh+.18);
        arc(u,v+.062,.28,Math.PI,TAU,'#dcb887',.076);
        arc(u,v+.062,.18,Math.PI,TAU,'#513521',.15);
      }
      function cupola(u,v,r,verdigris){
        c.save();c.translate(u,v);c.scale(r,r);
        poly('#2c1d1d52',-.72,.46,.5,-.76,1.31,.04,1.4,.59,.88,1.12,.22,1.21);
        // Octagonal tambour, shaded vertical panels and limestone cornice.
        const pts=[];
        for(let i=0;i<8;i++){
          const a=(i+.5)*TAU/8;
          pts.push(Math.cos(a)*1.08,Math.sin(a)*1.08);
        }
        c.save();c.translate(0,.19);
        poly('#583c26',...pts);
        line('#bf925a',.035,...pts,pts[0],pts[1]);
        c.restore();
        poly('#d4b478',...pts);
        line('#f5d799',.04,...pts,pts[0],pts[1]);
        const g=c.createRadialGradient(-.4,-.54,.04,-.03,-.26,1.17);
        const colors=verdigris?['#b3c9ad','#6b9d8d','#336367','#204748']:
          ['#ffe3ab','#ddbb86','#98734f','#6a4b37'];
        colors.forEach((color,i)=>g.addColorStop(i/3,color));
        oval(0,-.14,.946,.92,g,'#46322182',.051);
        for(let i=0;i<12;i++){
          const a=i*TAU/12;
          line('#fae7aa38',.027,0,-.42,.51*Math.cos(a),-.32+.42*Math.sin(a),
            .91*Math.cos(a),-.14+.89*Math.sin(a));
        }
        oval(.04,-.37,.172,.135,'#2c201c88');
        oval(0,-.44,.131,.117,'#ffe9af','#ab8045',.049);
        if(r>1){
          line('#6e4c2f',.094,0,-.48,0,-.83);
          line('#ffd687',.044,-.019,-.48,-.019,-.83);
          oval(0,-.85,.069,.069,'#ffe2a5');
        }
        c.restore();
      }
      // A planted terrace breaks up runs of similar copper roofs.
      function vine(u,v,size){
        for(let i=0;i<15;i++){
          const a=i*2.4, k=Math.sqrt(i/15)*size, t=size*(.31-i*.009);
          const du=Math.cos(a)*k,dv=Math.sin(a)*k;
          oval(u+du+.095,v+dv+.11,t,t*.9,'#271d1b69');
          oval(u+du,v+dv,t,t*.9,i%3?'#566233':'#818243');
          oval(u+du-.037,v+dv-.063,t*.64,t*.44,i%2?'#bbb560':'#868e42');
        }
      }
      if(dome&&kind<3){
        cupola(w*.48,h*.51,Math.min(w,h)*.347,code%3===1);
      }else if(dome&&kind===3){
        const r=Math.min(w,h)*.176;
        for(const v of [.31,.71])for(const u of [.29,.7])cupola(u*w,v*h,r,false);
      }else if(kind===4){
        // Vine arbor overlooking the enclosed courtyard.
        const u=w*.22,v=h*.16;
        for(let i=0;i<9;i++){
          const x=u+i*w*.067;
          rect(x+.32,v+.32,.115,h*.61,'#3220194e');
          rect(x,v,.115,h*.61,'#673a27');
          rect(x,v,.041,h*.61,'#e9b96c');
        }
        for(const dh of [.06,.53])rect(u-.12,v+dh*h,w*.61,.105,'#684426');
        vine(w*.3,h*.24,.61);
        vine(w*.47,h*.33,.71);
        vine(w*.71,h*.62,.49);
      }else{
        // A flat roof with a drying carpet or a timber shade canopy.
        const a=w*.18,b=h*.26,l=w*(.43+code%4*.037),d=h*.45;
        if(kind%2){
          const trim='#efc579';
          c.save();c.translate(w*.46,h*.52);c.rotate((kind-3)*.067);
          rect(-l*.5+.087,-d*.5+.09,l,d,'#46342177');
          rect(-l*.5,-d*.5,l,d,cloth);
          c.strokeStyle=trim;c.lineWidth=.037;c.strokeRect(.1-l*.5,.1-d*.5,l-.2,d-.2);
          const r=Math.min(l,d)*.245;
          for(const sign of [-1,1]){
            const u=sign*l*.39;
            for(let j=1;j<8;j++){
              const v=d*(j/8-.5);
              line('#f4d698ad',.032,u*1.29,v,u*1.45,v);
            }
            poly(trim,u,0,u*.79,-.135,u*.62,0,u*.79,.135);
          }
          if(kind===1){
            star(0,0,r,trim);star(0,0,r*.64,'#53352b');star(0,0,r*.24,trim);
          }else{
            for(const dx of [-.16,0,.16]){
              poly(trim,l*dx-r*.43,0,l*dx,-r*.82,l*dx+r*.43,0,l*dx,r*.82);
              poly('#472527',l*dx-r*.25,0,l*dx,-r*.5,l*dx+r*.25,0,l*dx,r*.5);
            }
          }
          c.restore();
        }else{
          poly('#301f1b6e',a,b,a+l,b,a+l+.42,b+d+.32,a+.42,b+d+.32);
          rect(a,b,l,d,cloth);
          for(let i=0;i<7;i++){
            const u=a+i*l/7;
            rect(u,b,l*.052,d,'#f8d69f91');
            oval(u+l/14,b+d,l/14,.084,cloth);
          }
          for(const u of [a,a+l])line('#523624',.073,u,b-.104,u,b+d+.13);
        }
        // Two clay pots, with a roof vent and its short cast shadow.
        for(const v of [.37,.57]){
          const u=w*.815;
          oval(u+.12,h*v+.13,.239,.18,'#271d1b75');
          oval(u,h*v,.183,.175,'#a75a38','#e8b781',.043);
          oval(u-.027,h*v-.066,.09,.073,'#44241e','#e99864',.034);
        }
        const u=w*.72,v=h*.8;
        poly('#32232870',u,v,u+.37,v,u+.74,v+.27,u+.39,v+.27);
        rect(u,v-.42,.37,.5,'#765036');
        rect(u-.038,v-.51,.46,.28,'#e2c48d');
        rect(u+.053,v-.467,.276,.155,'#4b3527');
      }
      if(code%3===0||kind===6){
        const u=w*(kind%2?.26:.79),v=h-.13;
        vine(u,v,.48);
        vine(u+.22,v+.24,.3);
        vine(u+.36,v+.45,.19);
      }
      c.restore();
    }
    for(let row=-46;row<55;row+=7){
      for(const edge of [-1,1]){
        let x=edge<0?-10.7:22.8;
        for(let i=0;i<4;i++){
          const w=3.3+rnd()*3;
          roof(edge<0?x-w:x,row+rnd(),w,3.5+rnd()*2.7);x+=edge*(w+.4+rnd()*2.5);
        }
      }
    }
    for(const y of [-36,35,43])for(let x=-8;x<20;x+=5)roof(x,y,4.8,4.5);
    wall(-8.6,-30,.6,56,.68,false);
    wall(20,-30,.6,56,.68,false);
    wall(-8,-30.7,28,.7,1.6,true);
    wall(-8,26,28,.8,1.1,false);

    // Cache small patches of floor for the overhead cutaway when units
    // walk behind a high wall. The obstacle outline keeps its true footprint.
    function floor(x,y,w,h) {
      const patch=document.createElement('canvas');
      patch.width=P*w; patch.height=Math.ceil(P*Y*h);
      patch.getContext('2d').drawImage(layer,-(36+x)*P,-(56+y)*P*Y);
      return patch;
    }
    gateFloor=floor(-8,-5.4,16,6.4); shortFloor=floor(-3,3.5,2.25,2.5);
    wall(-8,-1,6.4,2,4.5,true);wall(1.6,-1,6.4,2,4.5,true);
    // Dark passage remains visible under the lintel, with a sunlight strip at the exit.
    rect(-1.6,-1.83,3.2,3,gradient(0,-1.8,0,1.2,'#26170cb8','#281a0f69','#130f0800'));
    wall(-1.6,-3.55,3.2,2,1.1,true);
    // Hand-cut limestone. Course seams turn with the cylindrical towers.
    // Use local noise so additions here cannot reseed the rest of the map.
    function portal(){
      let grain=7188;
      const noise=()=>((grain=Math.imul(grain,1664525)+1013904223>>>0)/4294967296);
      const ashlar=['#bf9967','#edc189','#d6b585','#c9a571','#dfbd8a','#e4c292','#c6a077'];
      const stone=()=>ashlar[Math.floor(noise()*ashlar.length)];
      function slit(x,y,h){
        // Recessed opening, bevel, lintel and bottom ledge.
        poly('#755136',x-.155,y+h,x-.15,y,x,y-.105,x+.15,y,x+.15,y+h);
        poly('#302521',x-.104,y+h-.03,x-.1,y+.02,x,y-.054,x+.1,y+.02,x+.1,y+h-.03);
        poly('#a28053',x+.06,y+.02,x+.15,y,x+.15,y+h,x+.05,y+h);
        line('#ffe2a2',.041,x-.147,y+h,x+.15,y+h,x+.15,y);
        rect(x-.12,y+h,.3,.11,'#432f235e');
      }
      function coping(x,u,y,depth){
        const w=u-x;
        rect(x,y,w,depth,'#62442d');
        rect(x+.023,y,w-.046,depth-.04,gradient(x,y,x,y+depth,'#b08658','#997046'));
        rect(x,y-.49,w,.51,stone());
        rect(x,y-.5,w,.46,'#fff4c551');
        rect(x,y-.49,w,.075,'#fff5c6');
        rect(x+.04,y+.025,w*.8,.039,'#efc087');
        rect(x,y-.49,.052,.53,'#fff2bd99');
        rect(u-.09,y+.03,.09,depth-.08,'#4c38262d');
      }
      // The narrow arrow loops on each wing sit under an overhanging
      // limestone cornice. Keep all decoration within the actual wall.
      for(const x of [-8,3.86]){
        const w=4.14;
        rect(x,-2.36,w,3.35,gradient(x,-2.36,x,1,'#e9c68600','#fff2bf18','#311e2239'));
        for(let i=0;i<8;i++){
          const u=x+.13+i*.51;
          poly('#33221f61',u,-2.16,u+.2,-2.16,u+.45,-1.85,u+.22,-1.85);
          rect(u,-2.22,.22,.22,'#885f36');rect(u,-2.22,.22,.082,'#ddb780');
        }
        rect(x,.49,w,.095,'#ffdd9c47');
        rect(x,.585,w,.051,'#4f362b77');
        for(let i=0;i<160;i++){
          const u=x+noise()*w,v=-2.24+noise()*3;
          rect(u,v,.022+noise()*.108,.019+noise()*.022,i%2?'#ffdb8136':'#48301d26');
        }
      }
      for(const x of [-6.475,-4.333,7.01,4.87])slit(x,-1.92,.91);
      // A pointed entry arch with two spring centres. Its dark aperture
      // is entirely between x=±1.6. It does not change either sight wall.
      const span=1.6,offset=.39,r=span+offset,spring=-.23;
      const halfAngle=Math.acos(offset/r);
      function springPoint(a,rho){
        return [-offset+Math.cos(a)*rho,spring-Math.sin(a)*rho];
      }
      c.save();
      // Build the recessed spandrels and the walls around the arch in
      // one plane; leave the threshold unobstructed for moving units.
      c.beginPath();c.rect(-2.24,-2.7,4.48,2.5);
      c.moveTo(-span,spring);
      for(let i=0;i<=18;i++){
        const [x,y]=springPoint(i*halfAngle/18,r);c.lineTo(-x,y);
      }
      for(let i=18;i>=0;i--)c.lineTo(...springPoint(i*halfAngle/18,r));
      c.closePath();c.clip('evenodd');
      rect(-2.2,-2.7,4.4,2.5,'#665038');
      for(let j=0;j<7;j++){
        for(let i=-3;i<3;i++){
          const x=i*.78-(j%2?0:.39),y=j*.37-2.68;
          rect(x,y,.759,.346,stone());
          rect(x,y,.759,.036,'#f9e3b5a6');
        }
      }
      rect(-2.2,-2.7,4.4,2.5,gradient(-1.6,0,1.6,0,'#251c18b7','#3a292351','#6e52304f'));
      c.restore();
      // Deep cast ledge and a coursed stone moulding on both returns.
      rect(-1.98,-2.78,3.96,.44,gradient(0,-2.78,0,-2.34,'#21171794','#3a262300'));
      rect(-1.93,-2.92,3.86,.18,'#997348');
      rect(-1.93,-2.94,3.86,.083,'#f8dd9d');
      c.save();
      c.beginPath();c.moveTo(-span,1.17);c.lineTo(-span,spring);
      for(let i=0;i<=18;i++){
        const [x,y]=springPoint(i*halfAngle/18,r);c.lineTo(-x,y);
      }
      for(let i=18;i>=0;i--)c.lineTo(...springPoint(i*halfAngle/18,r));
      c.lineTo(span,1.17);c.closePath();c.clip();
      rect(-span,-2.5,3.2,3.7,gradient(0,-2.25,0,1.2,'#201e20','#23222499','#47322346','#47322300'));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        rect(.64,-2.4,.96,3.6,gradient(.64,0,1.6,0,'#211c1a00','#211c1a58','#201817a0'));
        // Masonry reveals run into the tunnel.
        for(let j=0;j<5;j++){
          const v=1.15-j*.33;
          line('#241e1944',.041,1.58,v,.96,v-1.12);
        }
        c.restore();
      }
      c.restore();
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        // The spring course sits against the adjacent tower.
        for(let j=0;j<8;j++){
          const a=j*halfAngle/8,b=(j+1)*halfAngle/8;
          const p=springPoint(a,r),q=springPoint(b,r);
          const t=springPoint(a,r+.38),u=springPoint(b,r+.38);
          path('#61452e',.034,[...p,...t,...u,...q,...p],stone());
          line(side>0?'#8b613c':'#ffe5aa',.071,...p,...q);
          line('#fff0bb',.041,...t,...u);
          line('#46301e90',.046,p[0],p[1]+.076,q[0],q[1]+.076);
        }
        c.restore();
      }
      // Limestone keystone, no historical insignia.
      poly('#65482c',-.37,-2.75,.37,-2.75,.21,-2.11,0,-1.94,-.21,-2.11);
      poly('#f1cd8e',-.31,-2.74,.31,-2.74,.17,-2.17,0,-2.04,-.17,-2.17);
      line('#fff0c3',.057,-.33,-2.73,.33,-2.73);
      star(0,-2.42,.183,'#795332');star(0,-2.42,.096,'#ffebae');
      // Segmented, cylindrical limestone towers. One shaded side.
      for(const x of [-2.78,2.78]){
        c.save();c.translate(x,0);
        const rad=1.164, base=.06, top=-3.50;
        glow(.52,.33,2.17,1.64,'#2a2018c8');
        const n=10,step=(base-top)/n;
        for(let row=0;row<n;row++){
          const cy=top+step*row, a0=-(row%2)*.22;
          for(let a=a0;a<Math.PI;a+=.48){
            const a1=Math.max(0,a),a2=Math.min(a+.48,Math.PI);
            const x1=Math.cos(a1)*rad,x2=Math.cos(a2)*rad;
            const y1=cy+Math.sin(a1)*rad,y2=cy+Math.sin(a2)*rad;
            path('#886640',.029,[x1,y1,x2,y2,x2,y2+step,x1,y1+step,x1,y1],stone());
            line('#fff3bb6b',.046,x1,y1+.022,x2,y2+.022);
          }
        }
        c.beginPath();c.arc(0,top,rad,0,Math.PI);c.arc(0,base,rad,Math.PI,0,true);
        c.closePath();c.clip();
        rect(-rad,top,2*rad,base-top+rad,gradient(-rad,0,rad,0,
          '#fff2cd63','#ffe6b528','#63371836','#392b24ac','#2c2521c2'));
        rect(-rad,top,2*rad,base-top+rad,gradient(0,top,0,base+rad,
          '#2a201bca','#35282009','#66412600','#3c2b2299'));
        for(const shift of [.61,3.08]){
          for(const [dy,width,color] of [[.16,.15,'#2419145c'],[0,.13,'#936940'],[-.047,.051,'#f3cc90']])
            arc(0,top+shift+dy,rad,0,Math.PI,color,width);
        }
        for(const u of [-.78,.78])slit(u,-1.79,.68);
        c.restore();

        // Crenellations cast small shadows across the paved tower top.
        c.save();c.translate(x,top);
        oval(0,.27,1.22,1.22,'#513827');
        oval(0,.18,1.22,1.22,'#bb9568');
        oval(0,.04,1.22,1.22,'#ecd3a2','#755536',.038);
        oval(0,0,.92,.92,gradient(-1,-1,.5,1,'#301f19','#76563c','#e4bd7b'));
        for(let i=0;i<10;i++){
          const a=i*TAU/10;
          c.save();c.rotate(a);
          line('#745638',.036,0,.89,0,1.24);
          c.restore();
        }
        for(let j=0;j<9;j++){
          const a=Math.PI+j*TAU/9-Math.PI/18;
          const u=Math.cos(a)*1.04,v=Math.sin(a)*1.04;
          if(v<0)poly('#281b165e',u-.23,v,u+.24,v,u+.68,v+.37,u+.14,v+.42);
        }
        for(const j of [7,6,8,5,0,4,1,3,2]){
          const a=j*TAU/9-Math.PI/18;
          const u=Math.cos(a)*1.04,v=Math.sin(a)*1.04;
          coping(u-.213,u+.213,v+.07,.32);
        }
        c.restore();

        // Woven silk panels with an angular carpet border, eight point
        // rosette and small tassels. Plain motif shared by both sides.
        c.save();c.translate(x,-2.01);
        const tip=1.99;
        poly('#36231f87',-.37,.1,.57,.12,.56,1.7,.11,tip+.16,-.34,1.7);
        poly(gradient(-.44,0,.44,0,'#123b43','#1d6972','#15424b','#237379','#13373f'),
          -.44,0,.44,0,.44,1.58,0,tip,-.44,1.58);
        line('#d8b46c',.053,-.382,.035,-.382,1.55,0,tip-.07,.382,1.55,.382,.035);
        for(const u of [-.285,.285])for(let j=0;j<9;j++){
          const v=.21+j*.151;
          poly('#ecc98b',u-.04,v,u,v-.059,u+.04,v,u,v+.059);
        }
        for(const v of [.32,1.41])star(0,v,.113,'#ffda84');
        star(0,.88,.295,'#ffdc92');star(0,.88,.19,'#914e2b');star(0,.88,.098,'#ffe5a8');
        line('#2f1c17',.112,-.55,-.025,.55,-.025);
        line('#f4cd8b',.047,-.55,-.056,.55,-.056);
        for(const u of [-.54,.54])oval(u,-.024,.071,.071,'#f0c884');
        line('#ffd789',.038,0,tip-.07,0,tip+.12);
        poly('#e6b979',-.06,tip+.21,0,tip+.063,.06,tip+.21);
        c.restore();
      }
    }
    portal();
    wall(-3,5,2.25,1,1.85,false);
    // Rubble, edge plants and low arcades stay outside the passable lanes.
    for(const x of [-8.6,20.7]){
      for(let y=-29;y<25;y+=2+rnd()*2){
        const w=.34+rnd()*.3;
        rect(x-w/2,y,w,.73,'#765035');
        rect(x-w/2,y-.45,w,.59,'#ffe2a5');
      }
    }
    function tree(x,y,r) {
      const slender=Math.floor(Math.abs(y*3+x*2))%4===0;
      if(x<0){
        // Afternoon cast shadows from the western row reach the shoulder.
        c.save();
        c.beginPath();c.rect(-8,-30,7,24.6);c.rect(-8,1.3,7,24.7);c.clip();
        c.translate(x+r*1.47,y+r*.61);
        if(slender){c.rotate(.51);c.scale(r*1.27,r*.48);}
        else c.scale(r,r*.77);
        c.beginPath();
        for(let i=0;i<31;i++){
          const a=i*TAU/31, d=.92+Math.sin(i*2.71)*.107+Math.cos(i*3.93)*.096;
          const u=d*Math.cos(a),v=d*Math.sin(a);
          if(!i)c.moveTo(u,v);else c.lineTo(u,v);
        }
        c.closePath();c.fillStyle='#29323a35';c.fill();
        for(let i=0;i<36;i++){
          const a=i*TAU/36, d=.95+.11*Math.sin(i*2.58);
          oval(Math.cos(a)*d,Math.sin(a)*d,.09,.095,'#2f382622');
        }
        c.restore();
      }
      glow(x+r*.8,y+r*.65,r*1.45,r*1.4,'#24190ace');
      rect(x-.12,y-1,.24,1,'#483421');
      const colors=pick([['#213c2c','#445d32','#66793c','#93a150','#b2b960'],
        ['#283c2b','#3b572e','#617534','#87934a','#a1a359'],
        ['#424728','#6a6d29','#96913a','#b2a142','#d9bf53']]);
      // Slender cypresses alternate with broader olive-green crowns. Use
      // the same random stream for either silhouette so adjacent trees stay put.
      if(slender){
        poly('#112e28',x-r*.43,y-r*.41,x-r*.51,y-r*1.17,x,y-r*2.6,
          x+r*.49,y-r*1.17,x+r*.29,y-r*.35,x,y-r*.14);
        for(let i=0;i<140;i++){
          const a=rnd(),b=rnd(),d=rnd(),shine=rnd();
          const u=(a-.5)*(.13+.91*Math.sin(b*2.73)), v=.44+b*2.09;
          const size=r*(.105+.17*d)*(1-.63*b);
          const color=u>.2?'#1d3930':u>0?'#325138':shine>.56?'#718648':'#496637';
          oval(x+u*r,y-v*r,size,size*1.31,color);
          if(shine>.57)oval(x+u*r-size*.35,y-v*r-size*.51,size*.61,size*.62,
            u>.05?'#57753e':'#9ca352');
        }
        return;
      }
      for(let j=0;j<9;j++){
        const a=j*TAU/8,u=x+Math.cos(a)*r*.62,v=y-r+Math.sin(a)*r*.6;
        oval(u,v,r*.48,r*.48,colors[0]);
      }
      for(let j=0;j<140;j++){
        const a=rnd()*TAU,d=Math.sqrt(rnd())*.94,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
        const u=x+dx*r,v=y-r+dy*r,b=(.08+.2*rnd())*r;
        const i=Math.min(3,Math.max(0,Math.floor(2.6-d*.9-(dx+dy)*1.3+rnd()*.7)));
        oval(u,v,b,b*.92,colors[i]);
        oval(u-b*.24,v-b*.28,b*.7,b*.51,colors[i+1]);
      }
    }
    for(const x of [-9.75,21.72]){
      for(let y=-32;y<=33;y+=2+rnd()*4)tree(x+(rnd()-.5)*1.1,y,1+rnd()*1.05);
    }
    for(const x of [-7,19]){
      for(let y=-26;y<26;y+=1+rnd()*3){
        for(let n=0;n<8;n++)oval(x+rnd()-.5,y+rnd(),.12,.1,pick(['#596431','#7f803c','#998349']));
      }
    }

    for(const [x,y] of [[-7.8,-.97],[7.7,-1],[-3,5],[-8.2,19],[20,7]]){
      for(let k=0;k<16;k++){
        const u=x+rnd()*.58-.24,v=y+rnd()*1.25-.93;
        oval(u,v,.095,.066,'#7e7136');
        oval(u-.025,v-.04,.067,.046,'#a2a14d');
      }
    }
    // Distant neighborhoods stay quieter than the battle lane.
    for(const [x,dir] of [[-8,-1],[20,1]]) {
      rect(x,-56,dir*28,112,gradient(x,0,x+dir*14,0,'#22291f10','#17222a88','#11202ad9'));
    }
    for(const [x,dx] of [[-36,1],[48,-1]]){
      rect(x,-56,12*dx,112,gradient(x,0,x+dx*12,0,'#202a2a','#202a2a00'));
    }
    for(const [y,dy] of [[-56,1],[56,-1]]){
      rect(-36,y,84,dy*13,gradient(0,y,0,y+dy*13,'#202a2a','#202a2a00'));
    }
    return layer;
  }
  function banner(x,y,h,color,t) {
    c.save(); c.translate(x,y);
    line('#573817',.095,0,.12,0,-h);
    line('#ecce83',.034,-.035,0,-.035,-h);
    oval(0,-h,.108,.108,'#ffe59c','#8c6129');
    const k=Math.sin(t*4+x*.37)*.095,v=.14-h;
    path('#fff1b7',.037,[.04,v, .53,v-.1, 1.07,v+k, 1.48,v+k-.08,
      1.23,v+.34+k,1.5,v+.72+k,1.05,v+.8+k,.54,v+.7,.04,v+.78],
      gradient(0,v,1.5,v,color[0],color[1],color[0]));
    star(.53,v+.31,.24,'#ffe9a9');
    c.restore();
  }
  function arc(x,y,r,start,end,color,w){
    // A complete turn from a negative start can collapse into an empty
    // path on software Canvas. Normalise only an actual full circle.
    if(end-start>=TAU){start=0;end=TAU;}
    c.beginPath();c.arc(x,y,r,start,end);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  // The public 10 x 8 m zone stays fixed. Its border is a short row of
  // woven diamonds. In a standoff the two colours alternate, with a
  // crossed-swords symbol that is legible even in a monochrome view.
  function braid(zone,color,zoom) {
    const both=zone.contested;
    c.save();c.translate(0,-9);
    c.lineWidth=Math.max(.19,2/zoom);c.strokeStyle=both?'#5e4020':color[1];
    c.strokeRect(-5,-4,10,8);
    c.lineWidth=Math.max(.09,1/zoom);c.strokeStyle=both?'#feca64':color[0];
    c.strokeRect(-5,-4,10,8);
    if(zone.side||both){
      for(let edge=0;edge<4;edge++){
        const n=edge%2?8:10,y=edge%2?-4.77:-3.77;
        for(let i=1;i<n;i++){
          const x=i-n/2;
          const thread=both?palette[(i+edge)%2?'A':'B']:color;
          path(thread[1],.052,[x-.43,y,x,y+.17,x+.43,y,x,y-.17],thread[0]);
          if(zoom>20)poly('#ffefb8',x-.14,y,x,y+.079,x+.14,y,x,y-.079);
        }
        c.rotate(Math.PI/2);
      }
    }
    c.restore();
  }
  // Slide the public clock along the north rim. Never displace a map unit
  // or consult hidden actors when choosing which part of the rim is clear.
  function clockPosition(s,zoom,overview,k,w){
    const dx=(w+.12)*k,dy=.54*k/Y;
    const boxes=[];
    for(const u of s.units.concat(s.horses)){
      if(u.hp<=0)continue;
      const radius=Math.max(7/zoom,u.mounted?.78:.58);
      const half=overview?radius:Math.max(.93,radius);
      const rise=overview?radius/Y:u.mounted?3.3:2.55;
      const drop=overview?radius/Y:u.mounted?1.9:1;
      boxes.push({left:u.x-half,right:u.x+half,top:-u.y-rise,bottom:-u.y+drop});
    }
    // Test the central position and both edges of every occupied span.
    // A second tier keeps the label near the flag in a packed approach.
    let best=Infinity,point;
    for(let row=0;row<=2;row++){
      const y=-13-.68*k-row*2*dy;
      const spans=boxes.filter(p=>y+dy>p.top&&y-dy<p.bottom);
      const slots=[0];
      for(const r of spans)slots.push(r.right+dx,r.left-dx);
      for(const x of slots){
        if(Math.abs(x)>Math.max(5,dx+.85*k))continue;
        let cost=Math.abs(x)+row*(dx+1.8);
        for(const p of spans){
          const overlap=Math.min(x+dx,p.right)-Math.max(x-dx,p.left);
          if(overlap>1e-6)cost+=90+overlap*10;
        }
        if(cost<best){best=cost;point={x,y};}
        if(cost===0)return point;
      }
    }
    return point;
  }
  function badge(s,color,zoom,overview){
    const zone=s.zone;
    if(!zone.contested&&!zone.side)return;
    c.save();
    // Counteract camera foreshortening for text. Size stays useful on M.
    const k=Math.max(1,23/zoom);
    const w=zone.contested?.68:1.84;
    const {x,y}=clockPosition(s,zoom,overview,k,w);
    if(y< -13-.69*k){
      const anchor=Math.max(-5,Math.min(5,x));
      line('#372c24',.17*k,x,y,anchor,-13);
      line(color[0],.074*k,x,y,anchor,-13);
    }
    c.translate(x,y);c.scale(k,k/Y);
    path('#312516',.12,[-w,0,-w+.24,-.41,w-.24,-.41,w,0,w-.24,.41,-w+.24,.41],'#162729');
    path(color[0],.056,[-w,0,-w+.24,-.41,w-.24,-.41,w,0,w-.24,.41,-w+.24,.41,-w,0]);
    if(zone.contested){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        line('#ffdc86',.09,-.27,.27,-.14,.14);
        line('#ffdc86',.052,-.24,.05,-.04,.25);
        poly('#fff0cb',-.16,.10,.21,-.26,.31,-.29,.27,-.18,-.09,.17);
        c.restore();
      }
    }else{
      // Only report completed tenths. A contest at 29.96 must still
      // interrupt the capture without the badge ever showing 30.0.
      const tenths=Math.min(300,Math.floor(zone.time*10));
      const label=Math.floor(tenths/10)+','+tenths%10+' / 30';
      star(-1.33,0,.19,color[0]);
      c.fillStyle='#fff6d5'; c.font='bold 20px sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.scale(.024,.024);c.fillText(label,9,1,103);
    }
    c.restore();
  }
  function control(s,t,zoom,overview) {
    const zone=s.zone;
    const color=zone.contested?['#f5b74b','#98511d']:zone.side?palette[zone.side]:['#ffe2a1','#835e37'];
    rect(-5,-13,10,8,color[0]+(zone.side?'30':'19'));
    braid(zone,color,zoom);
    for(const x of [-5,5])for(const y of [-13,-5]){
      line(color[1],.26,x*.86,y,x,y,x,y+(y===-13?.7:-.7));
      line(color[0],.16,x*.86,y,x,y,x,y+(y===-13?.7:-.7));
      star(x,y,.18,'#fff5d3');
    }
    if(zone.side){
      const r=3.27,start=-Math.PI/2;
      const end=start+TAU*Math.min(zone.time/30,1);
      const w=Math.max(.165,1.85/zoom);
      oval(0,-9,r,r,null,'#2d291ece',w+.094);
      oval(0,-9,r,r,null,'#ffefb466',w);
      if(zone.time>0)arc(0,-9,r,start,end,color[0],w);
      for(let i=0;i<6;i++){
        const a=start+TAU*i/6;
        oval(r*Math.cos(a),-9+r*Math.sin(a),.074,.074,'#fff5d0');
      }
      oval(r*Math.cos(end),-9+r*Math.sin(end),w,w,'#fff9d2',color[1],.052);
    }
    glow(.22,-8.88,.88,.43,'#39240699');
    banner(0,-9,2.55,color,t);
    badge(s,color,zoom,overview);
  }
  // Retain motion only across two consecutive, visible simulation samples.
  // A stationary fighter, a hidden track or a restart cannot produce dust.
  const history=new WeakMap();
  function gait(state,visible){
    const previous=history.get(state),now=new Map();
    for(const u of visible){
      const last=previous?.get(u),dt=state.t-last?.time;
      if(dt===0 && last.x===u.x && last.y===u.y){now.set(u,last);continue;}
      const dx=u.x-last?.x,dy=u.y-last?.y,d=Math.hypot(dx,dy);
      const moving=dt>0 && dt<=.25 && d>dt*.12 && d<dt*8;
      const distance=moving?last.distance+d:0;
      // Integrate stride in metres. Accelerating does not reset the phase.
      const trot=moving?Math.max(0,Math.min(1,(d/dt-2)/2.5)):0;
      const stride=1.56+.88*trot;
      const phase=moving?((last.phase||0)+d/stride)%1:0;
      const walk=u.mounted?(moving?-Math.cos(phase*2*TAU):0):Math.sin(distance*5.8);
      now.set(u,{x:u.x,y:u.y,time:state.t,distance,walk,trot,stride,phase,
        angle:moving?Math.atan2(-dy,dx):0});
    }
    history.set(state,now);
    return now;
  }
  function footprint(u,k,g) {
    const mounted=u.mounted??true;
    if(g)g.scale=k; // renderer-only scale, never a change to the simulation
    c.save();c.translate(u.x,-u.y);c.scale(k,k);
    if(g?.distance){
      c.save();c.rotate(g.angle);
      for(let i=0;i<(mounted?6:3);i++){
        const age=(g.distance*.8+i/6)%1;
        c.globalAlpha=(1-age)*(mounted?.39:.56);
        const x=-(mounted?.78:.34)-age*.84;
        oval(x,(i%2?1:-1)*(.16+.24*age),.13+age*.14,.11+age*.08,'#f7d99b');
      }
      c.restore();
    }
    if(mounted){
      c.translate(.29,.21);c.rotate(-u.dir);
      glow(0,0,1.73,.8,'#361d16a6');
      glow(1.16,.02,.92,.41,'#36221373');
      c.beginPath();c.moveTo(-1.14,0);
      c.bezierCurveTo(-1.15,-.83,.25,-.5,1.53,-.21);
      c.bezierCurveTo(1.89,-.13,1.84,.19,1.51,.2);
      c.bezierCurveTo(.41,.37,-1.1,1.01,-1.14,0);
      c.fillStyle='#331e153b';c.fill();
    }else{
      c.translate(.17,.13);c.rotate(-u.dir);
      oval(.13,.08,.6,.51,'#37251038');
      oval(0,0,.47,.38,'#28190d5a');
    }
    c.restore();
  }
  function horse(u,z,cloth,walk,loose=false,time=0,pose=null) {
    const light=u.n===1 || u.id?.endsWith('1');
    const edge='#311f1c',mane=light?'#663e29':'#29171a',gold='#ffcf74';
    const shine=light?'#fff6d9':'#f3af54',skin=light?'#e0be8d':'#b35624';
    const shade=light?'#946349':'#5a2722',leather='#472320';
    const moving=!!pose?.distance;
    const phase=(pose?.phase||0)*TAU;
    const idle=time+(light?1.85:0)+(u.side==='A'?1.2:0);
    const sway=moving?Math.sin(phase):Math.sin(idle*1.7);
    const dir=u.dir||0,sn=Math.sin(dir),cs=Math.cos(dir),height=z*.6;
    // Convert a vertical offset to horse-local coordinates. Weight-bearing
    // hooves stay on the ground while the saddle rises with each diagonal.
    c.save();c.translate(0,-height);c.rotate(-dir);
    for(const end of [-1,1])for(const side of [-1,1]){
      const x=end*.70-side*.075,y=side*.223;
      let dx=0,dy=0,lift=0;
      if(moving){
        // Left hind, left fore, right hind, right fore. Faster strides
        // converge to diagonal pairs, with a short suspension interval.
        const contact=.58-.16*pose.trot;
        const p=(pose.phase+contact/2+(side===1?.5:0)+(end===1?.75-.25*pose.trot:0))%1;
        const swing=Math.max(0,(p-contact)/(1-contact));
        // Ground travel stays in metres even with a compressed silhouette.
        const reach=pose.stride*(contact/2-p+swing*swing*(3-2*swing))/(pose.scale||1);
        const angle=pose.angle+dir;
        dx=reach*Math.cos(angle);dy=reach*Math.sin(angle);
        lift=Math.sin(Math.PI*swing)*(.15+.15*pose.trot);
      }
      const fx=x+dx-sn*(height-lift),fy=y+dy+cs*(height-lift);
      const knee=x+.46*dx-sn*.36*height+end*(.08+lift*.61);
      const hock=y+.46*dy+cs*.36*height;
      oval(fx-sn*lift,fy+cs*lift,.14,.095,'#3c231956');
      line(edge,.156,x,y,knee,hock,fx,fy);
      line(edge,.219,x,y,knee,hock);
      const far=cs*side-sn*end<0;
      line(far?mane:shade,.088,knee,hock,fx,fy);
      line(far?shade:skin,.15,x,y,knee,hock);
      line(far?'#b88454':'#f9eac0',.064,(knee+fx)*.5,(hock+fy)*.5,fx,fy);
      oval(fx,fy,.112,.085,'#211920');
    }
    // The dark tail sweeps behind the croup. It bends more at the tip.
    const wave=.15*sway+.17*Math.sin(idle*2.3);
    const drop=moving?.11:.29;
    const tx=-.84-sn*drop,ty=wave+cs*drop;
    c.save();c.translate(-.91,0);
    c.beginPath();c.moveTo(0,-.11);
    c.bezierCurveTo(-.51,-.29,-.59,ty,tx-.08,ty-.11);
    c.lineTo(tx+.064,ty-.021);c.lineTo(tx-.046,ty+.044);
    c.bezierCurveTo(-.48,ty+.22,-.39,.09,0,.14);
    c.closePath();c.fillStyle=mane;c.fill();
    line('#eda85c96',.036,-.13,-.045,-.39,-.021,-.56,ty*.67,tx+.10,ty);
    line('#180a12aa',.045,-.29,.031,-.48,ty*.71,tx+.16,ty+.093);
    c.restore();
    // Light comes from the same upper left as the city walls.
    const lx=(sn-cs)*.37,ly=-(cs+sn)*.37;
    const coat=gradient(lx,ly,-lx,-ly,shine,skin,shade);
    c.beginPath();c.moveTo(.93,0);
    c.bezierCurveTo(.94,-.55,.51,-.52,-.04,-.46);
    c.bezierCurveTo(-.42,-.43,-1.10,-.68,-1.10,0);
    c.bezierCurveTo(-1.10,.68,-.42,.43,-.04,.46);
    c.bezierCurveTo(.51,.52,.94,.55,.93,0);
    c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=edge;c.lineWidth=.052;c.stroke();
    oval(-.78+lx*.22,ly*.52,.17,.096,'#fff3c552');
    oval(.61+lx*.22,ly*.48,.143,.125,'#fff3c554');
    line(shade,.04,-1.04,0,-.75,0);
    // Woven saddle blanket, leather cantle and empty stirrups.
    path(edge,.046,[-.72,-.34,-.52,-.54,.25,-.49,.33,0,.25,.49,-.52,.54,-.72,.34],cloth[2]);
    line(gold,.047,.16,-.43,-.49,-.47,-.65,-.31,-.65,.31,-.49,.47,.16,.43);
    for(const b of [-1,1]){
      line(cloth[0],.067,-.55,b*.29,-.37,b*.398,.18,b*.37);
      line(leather,.078,.35,b*.48,.54,b*.24);
      oval(.38,b*.441,.052,.047,gold);
      if(loose){
        line(leather,.062,-.20,b*.21,-.1,b*.56);
        oval(-.08,b*.58,.115,.093,null,gold,.041);
      }
    }
    oval(-.15,0,.34,.33,gradient(0,-.28,0,.28,'#b97145',leather,'#814123'),edge,.05);
    line('#f8b95e',.052,-.39,-.23,-.47,0,-.39,.23);
    // Raise the neck in profile, and turn riderless horses away from
    // the charge. Each ear swivels independently of the head movement.
    const nod=(loose?.34:0)-cs*.114+sway*(moving?.043:.06);
    c.translate(.44,0);c.rotate(nod);c.translate(-.44,0);
    const tip=1.693+(moving?.056*walk:.026*Math.sin(idle*2));
    const neck=gradient(.83+lx,ly,.83-lx,-ly,shine,skin,shade);
    path(edge,.043,[.32,-.32,.69,-.39,1.04,-.24,1.22,-.13,1.22,.16,.75,.39,.33,.28],neck);
    path(mane,.025,[1.24,-.062,.68,-.165,.28,-.18,.45,-.07,.23,.018,.58,.146,.49,.046,.91,.158,.78,.041,1.23,.09],mane);
    line('#db985166',.04,.53,-.058,.88,-.051,1.07,.016);
    for(const b of [-1,1]){
      line(leather,.041,tip-.16,b*.153,.98,b*.34,.31,b*.39);
      const ear=.983+.052*Math.sin(idle*2.69+b);
      path(edge,.042,[1.039,b*.136,ear,b*.378,1.179,b*.265,1.208,b*.146],skin);
      line(mane,.039,ear+.038,b*.289,1.104,b*.188);
    }
    const face=gradient(1.35+lx*.69,ly*.68,1.35-lx*.69,-ly*.68,shine,skin,shade);
    path(edge,.052,[1,-.12,1.13,-.236,1.30,-.252,tip-.16,-.166,
      tip,-.134,tip,.14,tip-.16,.166,1.30,.252,1.13,.23,1,.13],face);
    poly('#fff4d2',1.17,0,1.25,-.072,tip-.09,0,1.25,.071);
    oval(tip-.026,0,.126,.158,light?'#836054':'#411f1c',edge,.034);
    line(leather,.088,tip-.173,-.176,tip-.173,.176);
    line(gold,.028,tip-.173,-.176,tip-.173,.176);
    line(leather,.059,1.16,-.216,1.125,0,1.16,.216);
    oval(1.128,0,.046,.046,gold);
    for(const b of [-1,1]){
      oval(1.288,b*.204,.055,.039,'#1e1419');
      oval(tip,b*.09,.042,.03,'#1e1419');
    }
    c.restore();
  }
  function actor(u,s,t,k,pose) {
    const {walk}=pose;
    if(u.hp<=0)return;
    const cloth=palette[u.side], active=s.selected===u.id;
    const rider=u.mounted??(u.n===1||u.n===6);
    // Succession changes the command badge, never the soldier's equipment.
    const officer=u.n===1;
    const archer=u.n===5, spin=u.dir||0, ink='#231919';
    const swing=Math.min(1,Math.max(0,(u.attack||0)/.24));
    const z=(rider?1.27:.75)+.038*walk;
    const radius=rider?1.42:.63;
    c.save(); c.translate(u.x,-u.y); c.scale(k,k);
    if(active){
      const pulse=Math.sin(t*4)*.042;
      oval(0,0,radius+pulse,radius+pulse,'#45ece72d','#07333fd7',.16);
      oval(0,0,radius+pulse,radius+pulse,null,'#bffff8',.082);
      c.save(); c.rotate(-spin);
      path('#143b42',.04,[radius+.09,-.23,radius+.49,0,radius+.09,.23],'#ccfff7');
      c.restore();
    }
    if(rider)horse(u,z,cloth,walk,false,t,pose);
    c.translate(0,-z);
    c.rotate(-spin);

    // Facing is +x. Carry weight, hems and boot contact down the screen
    // even when a fighter turns sideways. Keep speculars on the sunward side.
    const dx=-Math.sin(spin),dy=Math.cos(spin);
    const lx=dx+dy,ly=dy-dx;
    const width=officer?.41:archer?.30:.34;
    // battle.js starts release with .86 s cooldown and .22 s attack;
    // those clocks tick together. An archer can also strike in melee.
    const release=archer&&u.attack>0&&Math.abs((u.cool-u.attack)-(.86-.22))<.001;
    const bow=(release||(archer&&u.ammo&&!u.attack))&&!u.block;
    const nocked=bow&&!u.cool&&u.ammo>0;
    const striking=swing>0&&!bow;
    const phase=1-swing;
    const steel=gradient(-lx*.27,-ly*.27,lx*.27,ly*.27,
      '#fcf2d2','#8da7ae','#405463','#253345');
    const gold=gradient(-lx*.26,-ly*.26,lx*.26,ly*.26,
      '#fff6bc','#e4b245','#965932');
    for(const b of [-1,1]){
      const x=rider?.18:walk*b*.19;
      const y=b*(rider?.51:.18);
      const drop=rider?z*.50:z;
      const toe=x+dx*drop,heel=y+dy*drop;
      const kneeX=x+.08+dx*(drop-.25),kneeY=y+dy*(drop-.25);
      line(ink,.235,-.07+dx*.26,b*.16+dy*.26,kneeX,kneeY,toe,heel);
      line(cloth[2],.15,-.06+dx*.3,b*.18+dy*.3,kneeX,kneeY);
      line('#643d2a',.14,kneeX,kneeY,toe,heel);
      oval(toe+.055,heel,.17,.087,'#462821',ink,.048);
      line(rider?'#e9bc66':'#b1774b',.034,toe-.018,heel-.06,toe+.105,heel-.055);
    }

    // A split riding coat with bright silk ridges and a narrow woven trim.
    const drop=rider?.28:.33;
    const flutter=.028*walk+(officer?.018*Math.sin(t*3.1):0);
    const hem=dx*drop-(officer?.8:.59), off=dy*drop+flutter;
    const tail=width*(officer?1.21:1);
    // The skirt wraps the hips so front-facing infantry retain their
    // colours and the coat cannot collapse to a thin strip on a turn.
    if(!rider){
      c.save();c.rotate(spin);
      path(ink,.045,[-.28,-.02,-.32,.47,-.07,.53,.015,.44,.27,.53,.29,.05],cloth[1]);
      poly(cloth[0],-.25,.025,-.297,.424,-.16,.48,-.05,.25,-.11,.05);
      line('#f3c779',.041,-.289,.434,-.086,.479,.021,.41,.255,.478);
      c.restore();
    }
    const edge=officer?'#ffda7a':cloth[3];
    path(ink,.058,[.1,-width,-.31,-width,hem,off-tail,
      hem+.1,off-.05,hem-.03,off+.11,hem-.08,off+tail,-.24,width,.1,width],
      cloth[2]);
    poly(cloth[0],-.1,-width,-.32,-width,hem,off-tail,hem+.08,off-.055,-.15,.07);
    poly(cloth[1],-.21,-.18,hem+.08,off-.055,hem-.07,off+tail,-.23,width);
    poly(cloth[0],-.12,.14,hem+.07,off+tail*.72,-.25,width);
    line(edge,.04,-.27,-width+.04,hem+.06,off-tail+.065,hem+.14,off-.055,
      hem+.055,off+.12,hem+.005,off+tail-.068,-.27,width-.03);
    poly(cloth[2]+'9f',-.19,-.19,hem+.048,off-tail*.59,hem+.068,off-tail*.36);
    poly('#fcefb45c',-.2,-width+.018,hem+.043,off-tail*.84,hem+.051,off-tail*.67);
    poly('#141f385e',-.231,.064,hem+.07,off+tail*.4,hem+.07,off+.17);
    if(archer){
      // Leather quiver. Empty when all eight arrows have been spent.
      for(let i=0;i<Math.min(u.ammo-(nocked?1:0),3);i++){
        const end=-.83-.072*i,v=.35-i*.115;
        line(ink,.055,-.28,.12,end,v);
        line('#eadab2',.036,end+.12,v-.02,end,v);
      }
      path(ink,.04,[-.2,-.02,-.2,.16,-.57,.41,-.68,.16],'#874222');
      line('#e5b668',.044,-.67,.16,-.58,.39);
    }
    oval(0,0,.32,width+.043,cloth[0],ink,.052);
    path(cloth[2],.04,[-.14,-width,-.27,0,-.13,width,.18,width,.31,0,.18,-width],steel);
    line('#714327',.105,-.23,-width+.03,.18,width-.06);
    line('#daac62',.03,-.19,-width+.03,.22,width-.06);
    for(const b of [-1,1]){
      c.save(); c.scale(1,b);
      path(ink,.044,[-.22,width-.055,-.07,width-.128,.17,width-.104,
        .275,width+.025,.19,width+.124,-.13,width+.12,-.22,width+.06],steel);
      line(officer?'#ffdb80':cloth[3],.04,-.15,width+.045,.036,width+.076,.204,width+.04);
      c.restore();
    }
    if(striking){
      // Contact is already authoritative. Fade the visual follow-through.
      c.save();c.globalAlpha=.72*swing;
      c.beginPath();c.arc(0,0,archer?1.08:1.31,-1.1,1.05);
      c.strokeStyle='#fff6c8';c.lineWidth=.09;c.stroke();
      c.restore();
    }

    function arm(b,x,y){
      line(ink,.19,.07,b*width,x,y);
      line(cloth[1],.124,.07,b*width,x,y);
      line('#b97b48',.094,.11+x*.45,b*width*.5+y*.5,x,y);
      oval(x,y,.077,.073,'#c78f5d',ink,.038);
    }
    const draw=Math.max(0,Math.min(1,u.draw||0));
    const gripX=bow?.73:u.block?.48:.27;
    const gripY=bow?-.052:u.block?0:-width-.105;
    const nock=.485-.47*draw+(release?.105*swing:0);
    arm(-1,gripX,gripY);
    arm(1,bow?nock:.32,bow?.035:width+.12);

    // Nape, cheeks and brow carry the facing direction under the metal cone.
    oval(-.008,0,.304,.273,'#243341',ink,.05);
    oval(.151,0,.218,.18,'#5c3425',ink,.04);
    oval(.187,0,.145,.14,'#d48e54');
    line(ink,.045,.248,-.132,.267,.113);
    poly('#f3b370',.24,-.035,.362,-.019,.294,.038,.208,.038);
    c.save();c.translate(-dx*.113,-dy*.113);
    if(archer){
      oval(.01,0,.255,.253,cloth[2],ink,.04);
      oval(-.02,0,.19,.228,cloth[1]);
      line(cloth[0],.087,.021,-.213,-.124,-.085,-.17,.11,-.016,.217);
      line('#eed9a0',.046,.156,-.185,.028,-.074,-.024,.075,.136,.212);
    }else{
      oval(0,0,.268,.254,ink);
      oval(.004,0,.242,.232,steel,officer?'#f4c358':'#d6c7a7',.043);
      const tipX=-.134*dx-.027,tipY=-.134*dy;
      for(const side of [-1,1]){
        poly('#22334a70',tipX,tipY,-.13,side*.187,.089,side*.208);
        line('#f3eac976',.022,tipX,tipY,-.12,side*.185);
      }
      line(officer?'#e9ad4d':'#d4e2e2',.047,-.213,0,tipX,tipY,.22,0);
      poly('#f6eed8a6',-.185,-.102,tipX,tipY,-.2,.046);
      oval(tipX,tipY,.052,.052,gold,ink,.023);
    }
    c.restore();
    if(officer){
      const wave=.045*Math.sin(t*3.5)+walk*.05;
      path(ink,.036,[-.026,0,-.184,-.147,-.38,-.186,-.67,-.092+wave,
        -.89,.104+wave,-.58,.04+wave,-.67,.138+wave,-.27,.09],'#dc8c26');
      poly('#ffefaa',-.026,0,-.184,-.147,-.38,-.186,-.67,-.092+wave,
        -.89,.104+wave,-.45,-.028+wave,-.244,-.016);
    }

    if(bow){
      const tip=.54-.105*draw+(release?.04*swing:0);
      line('#f7ecc8',.035,tip,-.85,nock,0,tip,.85);
      for(const b of [-1,1]){
        const limb=[.73,0,.81,b*.28,.75,b*.49,tip,b*.79,tip+.044,b*.892];
        line(ink,.109,...limb);
        line('#dc8332',.061,...limb);
        line('#ffdf96',.045,tip,b*.79,tip+.044,b*.892);
      }
      line('#523123',.096,.73,-.094,.73,.094);
      if(nocked){
        line(ink,.061,nock,0,nock+1.024,0);
        line('#ffd477',.039,nock,0,nock+1.024,0);
        poly(ink,nock+1.136,0,nock+.95,-.065,nock+.95,.065);
      }
    }else{
      // One-handed curved blade and round shield. Blocking moves the
      // shield in front of the fighter while preserving the shot centre.
      c.save(); c.translate(.32,width+.12);
      c.scale(archer?.73:.93,1);
      const cut=striking?1.62*Math.sin(Math.PI*phase)+.62*swing:0;
      c.rotate(u.block?1.22:.49-cut);
      line(ink,.113,-.164,-.052,-.111,0,.17,0);
      line('#f6cb73',.067,.056,-.174,.086,.017,.059,.165);
      path(ink,.047,[.125,-.065,.72,-.038,1.021,-.106,1.259,-.23,
        1.154,-.074,.951,.035,.694,.091,.125,.065],'#eff9ff');
      poly('#839bad',.16,.052,.692,.072,.966,.016,1.145,-.092,.93,-.026,.635,.002,.16,-.012);
      c.restore();
      c.save();c.translate(gripX,gripY);c.rotate(u.block?0:-.93);
      if(archer)c.scale(.78,.78);
      if(u.block)oval(.04,0,.349,.71,'#b9efec9a','#edfffe',.056);
      c.scale(u.block?.59:.68,1);
      oval(0,0,.413,.431,cloth[2],ink,.076);
      oval(.035,0,.389,.41,cloth[1],'#efc579',.049);
      oval(.055,0,.305,.318,cloth[0],cloth[2],.048);
      star(.055,0,.275,cloth[2]);
      oval(.055,0,.135,.132,gold,ink,.034);
      oval(.016,-.036,.042,.041,'#fff5c9');
      for(const a of [-.18,.18])for(const b of [-.225,.225])
        oval(.055+a,b,.024,.024,'#ffecac');
      c.restore();
    }
    if(u.hit>0)oval(0,0,.43,.47,'#fff8e499');
    c.restore();
  }
  // Health comes last, so that a nearer horse or sword cannot hide it.
  // Use visible actors only. Anchor bars to the same column as the fighter.
  // Reserve the active strip first, then the officers, then stable unit IDs.
  function healthLayout(visible,s,zoom,sizes){
    const taken=[],faces=[];
    const priority=u=>u.id===s.selected?0:s.commanders[u.side]===u.id?1:2;
    const sorted=visible.slice().sort((a,b)=>priority(a)-priority(b)||a.id.localeCompare(b.id));
    for(const u of sorted){
      const k=sizes.get(u),y=-u.y-(u.mounted?1.8:1.18)*k;
      faces.push({left:u.x-.38*k,right:u.x+.38*k,top:y-.44*k,bottom:y+.38*k});
    }
    const gap=.85/(zoom*Y);
    for(const u of sorted){
      const captain=s.commanders[u.side]===u.id,active=s.selected===u.id;
      const k=sizes.get(u),down=u.side==='A'?1:-1;
      const foot=(u.mounted?1.42:.58)*k,head=-(u.mounted?2.9:2.02)*k;
      const bar=Math.max((captain?1.22:.84)*k,8/zoom),h=Math.max(.12,2.4/zoom);
      const border=Math.max(.04,.95/zoom),edge=border*(active?2:1);
      const rank=captain?Math.max(.15,2.3/zoom):0;
      const up=Math.max(edge,rank*1.85),height=h+up+edge+gap;
      const left=u.x-bar/2-edge,right=u.x+bar/2+edge;
      const intersects=r=>left<r.right+gap && right>r.left-gap;
      const bars=taken.filter(intersects),heads=faces.filter(intersects);
      let best=Infinity,choice;
      for(const dir of [down,-down]){
        const anchor=-u.y+(dir>0?foot:head);
        // Snap to a neighbouring edge instead of skipping a whole row.
        // The outermost edge is always free even in a crowded gateway.
        const slots=[anchor];
        for(const r of bars.concat(heads)){
          const edgeY=dir>0?r.bottom+gap+up:r.top-gap-h-edge;
          if((edgeY-anchor)*dir>0)slots.push(edgeY);
        }
        for(const y of slots){
          const cost=Math.abs(y-anchor)/height+(dir===down?0:.76);
          if(cost>=best)continue;
          const top=y-up,bottom=y+h+edge;
          if(bars.some(r=>bottom+gap>r.top+1e-7 && top-gap<r.bottom-1e-7))continue;
          const score=cost+heads.reduce((n,r)=>n+(top<r.bottom && bottom>r.top?2.75:0),0);
          if(score<best){
            best=score;
            choice={u,left,right,top,bottom,y,bar,h,border,rank,active};
          }
        }
        if(best===0)break;
      }
      taken.push(choice);
    }
    return taken;
  }
  function health({u,y,bar,h,border,rank,active}) {
    const cloth=palette[u.side];
    c.save();c.translate(u.x,y);
    if(active) {
      rect(-bar/2-2*border,-2*border,bar+4*border,h+4*border,'#effff8');
    }
    rect(-bar/2-border,-border,bar+2*border,h+2*border,'#101924');
    rect(-bar/2,0,bar*Math.min(1,u.hp/u.maxHp),h,cloth[0]);
    if(rank){
      const k=rank;
      line('#442914',k*.63,-k,-k*1.5,0,-k*.7,k,-k*1.5);
      line('#ffe28c',k*.39,-k,-k*1.5,0,-k*.7,k,-k*1.5);
    }
    c.restore();
  }
  function marker(u,s,zoom) {
    const active=u.id===s.selected,captain=s.commanders[u.side]===u.id;
    const color=palette[u.side],r=Math.max(4.5/zoom,u.mounted?.51:.39);
    c.save();c.translate(u.x,-u.y);c.scale(r,r/Y);
    if(active)oval(0,0,1.35,1.35,null,'#faffea',.28);
    oval(0,0,1,1,color[1],'#1a1d1b',.25);
    arc(0,0,.86,-Math.PI/2,TAU*(u.hp/u.maxHp)-Math.PI/2,color[0],.25);
    if(captain)star(0,0,.71,'#fff0aa');
    else if(u.n===5)line('#fff8dc',.21,-.41,.32,0,-.37,.41,.32);
    else if(u.mounted)poly('#ffe0a4',-.53,0,0,-.56,.53,0,0,.56);
    else oval(0,0,.32,.32,'#fffae0');
    c.restore();
  }
  // Only this projection is passed to the tactical drawing functions. An
  // unseen unit cannot cause a gate cutaway or shorten the archer's guide.
  // The plaza timer is a public objective in all three modes.
  function observed(s) {
    const seen=Battle.sight(s);
    const point=p=>Battle.visiblePoint(s,p.x,p.y,p.layer??0);
    return {
      selected:s.selected,commanders:s.commanders,zone:s.zone,result:s.result,
      units:s.units.filter(u=>seen.has(u.id)),
      horses:s.horses.filter(point),arrows:s.arrows.filter(point)
    };
  }
  // Emit rays on both sides of each corner so that even the narrowest
  // part of the opening stays accurately aligned. The cache is independent
  // of enemies, map zoom, view position and frame rate.
  let fieldCache=null;
  function visibilityPolygon(viewer) {
    if(!viewer)return [];
    const {x,y}=viewer, radius=Battle.sightRadius;
    if(fieldCache?.x===x && fieldCache.y===y && fieldCache.radius===radius)
      return fieldCache.points;
    const angles=[];
    for(let n=0;n<180;n++)angles.push(TAU*n/180);
    for(const [l,b,r,t] of Battle.sightWalls) {
      for(const u of [l,r])for(const v of [b,t]){
        const angle=Math.atan2(v-y,u-x);
        for(const shift of [-.00001,0,.00001])angles.push((angle+shift+TAU)%TAU);
      }
    }
    const points=[];
    for(const a of angles.sort((a,b)=>a-b)){
      const dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
      const f=Math.min(1,Battle.wallHit(viewer,{x:x+dx,y:y+dy}));
      points.push(x+dx*f,-y-dy*f);
    }
    fieldCache={x,y,radius,points};
    return points;
  }
  function contour(points,offset=0) {
    if(!points.length)return;
    c.moveTo(points[0],points[1]+offset);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]+offset);
    c.closePath();
  }
  function shade(points,zoom) {
    c.save();
    c.beginPath();c.rect(-8,-30,28,56);c.clip();
    c.beginPath();c.rect(-40,-60,88,120);contour(points);
    c.fillStyle='#10293e78'; c.fill('evenodd');
    c.beginPath();contour(points);
    c.strokeStyle='#b7eee76b';c.lineWidth=Math.max(.044,1/zoom);c.stroke();
    c.restore();
  }
  // A snapshot of the first contact along the current aim. This does not
  // predict future motion or claim that a hit will bypass a raised shield.
  function sight(s,zoom,tactical) {
    const u=s.units.find(unit=>unit.id===s.selected);
    const rules=globalThis.Battle;
    if(!u || u.hp<=0 || u.n!==5 || !u.ammo || u.block || s.result ||
       u.cool>0 || !rules?.firstHit)return;
    const range=u.draw ? rules.arrowRange(u.draw) : 6;
    const len=tactical?Math.min(range,rules.sightRadius):range;
    const dx=Math.cos(u.dir)*len,dy=Math.sin(u.dir)*len;
    // s is the observed projection in tactical modes. An empty line means
    // no *observed* obstruction, never proof of safety outside that view.
    const {t,target}=rules.firstHit(s,u,{x:u.x+dx,y:u.y+dy},u.id,.045);
    const hit=t<=1,ally=hit && target?.side===u.side;
    const tone=!hit?'#e3fff8':!target?'#ffbe55':ally?'#ffe484':'#ff7759';
    const x=dx*Math.min(t,1)*zoom,y=-dy*Math.min(t,1)*zoom*Y;
    const d=Math.hypot(x,y),r=Math.max(5.7,.267*zoom);
    const ahead=Math.atan2(y,x);

    // Draw in screen pixels. Rounded metre-long caps used to close every
    // other gap on the small map and vertically compress the contact marks.
    c.save();c.translate(u.x,-u.y-.78);c.scale(1/zoom,1/(zoom*Y));
    const ink='#172129';
    const start=Math.min(Math.max(5,.79*zoom),d*.32);
    const end=d-(hit?.32*r:r)-1;
    if(end>start){
      const dash=Math.max(4.8,.25*zoom),gap=Math.max(3.1,.14*zoom);
      const w=Math.max(1.42,.053*zoom);
      c.save();c.rotate(ahead);
      c.lineCap='butt';c.setLineDash([dash,gap]);
      line(ink,w+1.9,start,0,end,0);
      line(tone,w,start,0,end,0);
      c.restore();
    }
    c.translate(x,y);
    if(hit){
      // Mark the exact impact. Set the glyph beside the ray to keep
      // health bars, the target and very short paths unobscured.
      const nx=Math.cos(ahead),ny=Math.sin(ahead);
      const gx=u.x+x/zoom,gy=u.y-y/(zoom*Y);
      let side=2.38*r;
      if(gx-ny*side/zoom < -7.5 || gx-ny*side/zoom > 19.5 ||
          gy-nx*side/(zoom*Y) < -25.5 || gy-nx*side/(zoom*Y) > 29.5)side=-side;
      const mx=-ny*side-nx*.55*r,my=nx*side-ny*.55*r;
      line(ink,.48*r,mx,my,0,0);
      line(tone,.205*r,mx,my,0,0);
      oval(0,0,.25*r,.25*r,'#fffbeb',ink,.14*r);
      c.translate(mx,my);
    }
    c.scale(r,r);
    if(!hit){
      // Open chevron. Its point is the guide limit, not a hit prediction.
      c.rotate(ahead);
      line(ink,.61,-.82,-.68,0,0,-.82,.68);
      line(tone,.28,-.82,-.68,0,0,-.82,.68);
    }else{
      const shape=!target?[-.85,-.85,.85,-.85,.85,.85,-.85,.85]:
        ally?[-.93,-.84,.93,-.84,.80,.31,0,1.05,-.80,.31]:
        [0,-1.12,1.12,0,0,1.12,-1.12,0];
      path(ink,.55,shape,ink);
      path(tone,.22,shape,ink);
      if(!target){
        line('#fff6d5',.26,-.39,-.39,.39,.39);
        line('#fff6d5',.26,-.39,.39,.39,-.39);
      }else if(ally)line('#ffeb98',.35,-.45,-.08,.45,-.08);
      else oval(0,0,.32,.32,'#fff8e4');
    }
    c.restore();
  }
  // The arrowhead terminates at the live projectile position. This uses
  // only its visible velocity and remains under the existing sight clip.
  function flyingArrow(a,zoom) {
    const angle=Math.atan2(-a.vy*Y,a.vx);
    const k=Math.max(1,zoom*.055);
    const foreshortening=Math.hypot(a.vx,a.vy*Y)/(Math.hypot(a.vx,a.vy)||1);
    const length=Math.max(13,zoom*.89*foreshortening);
    c.save();c.translate(a.x,-a.y-.78);c.scale(1/zoom,1/(zoom*Y));c.rotate(angle);
    line('#fff1b0a6',1.4*k,-1.61*length,0,-.8*length,0);
    line('#271b17',2.7*k,-length,0,-2.7*k,0);
    line('#fff4c8',1.25*k,-length,0,-2.7*k,0);
    c.scale(k,k);
    poly('#1a2126',0,0,-5.4,-2.69,-4.45,0,-5.4,2.69);
    poly('#ffdd86',-.89,0,-4.29,-1.18,-3.8,0);
    c.restore();
  }
  // Ground obstacle only. Local clearance matches canStand before the
  // approaching unit's own radius is added. It is not an extra fighter.
  const clearance=h=>(Math.abs(h.x)<=1.6 && Math.abs(h.y)<=1) ? .91 : .75;
  function riderless(h,zoom,timer) {
    const r=clearance(h), ink='#38281e', amber='#ffbd46';
    c.save(); c.translate(h.x,-h.y);
    const stroke=Math.max(.068,1.65/zoom);
    oval(0,0,r,r,'#d4771b40',ink,stroke*2.2);
    for(let i=0;i<8;i++)arc(0,0,r,i*TAU/8+.07,(i+1)*TAU/8-.07,amber,stroke);
    c.scale(.75,.75);
    horse(h,.79,palette[h.side]||palette.A,0,true,timer);
    c.restore();
  }
  // Prefer the original lower rim, then clear flanks. If boxed in,
  // choose the least overlap with visible figures and reserved labels.
  function obstacleSign(h,zoom,units,reserved,overview){
    const r=clearance(h)+.06,k=Math.max(.27,5.7/zoom);
    const ink='#38281e', amber='#ffbd46';
    const figures=units.map(u=>{
      const a=overview?Math.max(5/zoom,u.mounted?.57:.44):u.mounted?.71:.6;
      const rise=overview?a/Y:u.mounted?1.84:1.31;
      return {left:u.x-a,right:u.x+a,top:-u.y-rise,bottom:-u.y+(overview?rise:.12)};
    });
    let best=Infinity,p;
    const slots=[[0,1],[-.72,-.7],[.72,-.7],[-1,0],[1,0],[-.71,.71],[.71,.71],[0,-1],[0,0]];
    for(const [dx,dy] of slots){
      const x=h.x+dx*r,y=-h.y+dy*r;
      const left=x-1.16*k,right=x+1.16*k,top=y-.96*k/Y,bottom=y+.96*k/Y;
      const overlap=(sum,o)=>sum+Math.max(0,Math.min(right,o.right)-Math.max(left,o.left))*
        Math.max(0,Math.min(bottom,o.bottom)-Math.max(top,o.top));
      const score=figures.reduce(overlap,0)+4*reserved.reduce(overlap,0);
      if(score<best){best=score;p={x,y,left,right,top,bottom};}
      if(!score)break;
    }
    reserved.push(p);
    const size=best>0 && overview?k*.72:k;
    c.save();c.translate(p.x,p.y);c.scale(size,size/Y);
    path(ink,.23,[-1,0,-.68,-.8,.68,-.8,1,0,.68,.8,-.68,.8],amber);
    line(ink,.32,-.39,-.39,.39,.39);
    line(ink,.32,-.39,.39,.39,-.39);
    c.restore();
  }
  function cutaway(s) {
    // One reusable half-resolution mask. Only the observed bodies passed
    // by draw() can reveal ground through the projected masonry.
    const p=P/2,q=p*Y,bodies=s.units.filter(u=>u.hp>0).concat(s.horses);
    if(!cutawayMask){
      const tile=document.createElement('canvas');
      tile.width=16*p;tile.height=Math.ceil(6.4*q);
      cutawayMask=tile.getContext('2d');
      cutawayMask.scale(p,q);
    }
    const mask=cutawayMask;
    function reveal(floor,x,y,w,h,back){
      let active=false;
      for(const u of bodies){
        const dx=u.x-x,dy=-u.y-y;
        const alpha=Math.min(1,dx+.35,w-dx+.35,dy+.4,u.y-back+.5);
        if(alpha<=0)continue;
        if(!active){mask.clearRect(0,0,16,6.5);active=true;}
        const v=dy-.49,r=u.mounted?2.18:1.99;
        const g=mask.createRadialGradient(dx,v,.94,dx,v,r);
        g.addColorStop(0,'#000');g.addColorStop(1,'#0000');
        mask.fillStyle=g;mask.globalAlpha=alpha;
        mask.fillRect(dx-r,v-r,2*r,2*r);
      }
      if(!active)return;
      mask.globalAlpha=1;mask.globalCompositeOperation='source-in';
      mask.drawImage(floor,0,0,w,h);
      mask.globalCompositeOperation='source-over';
      c.globalAlpha=.92;
      c.drawImage(mask.canvas,0,0,w*p,h*q,x,y,w,h);
      c.globalAlpha=1;
    }
    c.save();
    reveal(gateFloor,-8,-5.4,16,6.4,1);
    reveal(shortFloor,-3,3.5,2.25,2.5,-5);
    // Highlight only nearby parts of the actual collision edges.
    for(const u of bodies)for(const [l,b,r,t] of Battle.sightWalls){
      if(u.x<l-2.1||u.x>r+2.1||u.y<b-2.1||u.y>t+2.1)continue;
      const edge=c.createRadialGradient(u.x,-u.y,.8,u.x,-u.y,2.1);
      edge.addColorStop(0,'#ffe6ab');edge.addColorStop(1,'#ffe6ab00');
      c.strokeStyle=edge;c.lineWidth=.09;c.strokeRect(l,-t,r-l,t-b);
    }
    c.restore();
  }
  function draw(ctx,state,v) {
    if(!city)city=bake();
    c=ctx;
    const tactical=state.scenario==='open'||state.scenario==='bend';
    const layer=state.units.find(u=>u.id===state.selected)?.layer??0;
    const s=tactical?observed(state):{...state,
      horses:state.horses.filter(h=>(h.layer??0)===layer)};
    const viewer=s.units.find(u=>u.id===s.selected);
    const polyline=tactical?visibilityPolygon(viewer):null;
    const timer=v.time??state.t;
    c.save();
    c.lineCap='round';c.lineJoin='round';
    rect(0,0,v.w,v.h,'#202a2a');
    c.translate(v.w*.5,v.h*.5);c.scale(v.scale,v.scale*Y);
    c.translate(-v.x,v.y);

    c.drawImage(city,-36,-56,84,112);
    cutaway(s);
    if(tactical)shade(polyline,v.scale);
    const overview=v.overview??(v.scale<=17);
    control(s,timer,v.scale,overview);
    for(const [side,sign] of [['A',1],['B',-1]]){
      const y=sign>0?21:-23;
      for(const x of [-6.9,18.8]){
        if(tactical && side!==viewer?.side && !Battle.visiblePoint(state,x,-y))continue;
        banner(x,y,3.1,palette[side],timer);
      }
    }
    const sorted=s.units.filter(u=>u.hp>0).sort((a,b)=>b.y-a.y);
    const motion=gait(state,sorted);
    const sizes=new Map();
    for(const u of sorted){
      const closest=sorted.reduce((min,p)=>p===u?min:Math.min(min,Math.hypot(u.x-p.x,u.y-p.y)),3);
      const k=Math.min(1,(u.mounted?.52:.59)+.15*closest);
      sizes.set(u,k);
      if(!overview)footprint(u,k,motion.get(u));
    }
    for(const h of s.horses) {
      footprint(h,.75);
      riderless(h,v.scale,timer);
    }
    const ordered=sorted.filter(u=>u!==viewer);
    if(viewer?.hp>0)ordered.push(viewer);
    for(const u of ordered){
      if(overview)marker(u,s,v.scale);
      else actor(u,s,timer,sizes.get(u),motion.get(u));
    }
    const strips=overview?[]:healthLayout(sorted,s,v.scale,sizes);
    const reserved=strips.slice();
    for(const h of s.horses)obstacleSign(h,v.scale,sorted,reserved,overview);
    c.save();
    // Keep arrow trails and guidance inside the battlefield at shaft height.
    c.beginPath();c.rect(-8,-30-.78,28,56);c.clip();
    sight(s,v.scale,tactical);
    if(tactical){
      c.beginPath();contour(polyline,-.78);c.clip();
    }
    for(const a of s.arrows)flyingArrow(a,v.scale);
    c.restore();
    for(const strip of strips)health(strip);
    c.restore();
  }
  globalThis.World=Object.freeze({draw,project,unproject});
})();
