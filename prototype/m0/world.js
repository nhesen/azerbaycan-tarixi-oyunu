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
  let c, city, gateFloor, shortFloor;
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
    for(const x of [-3.08,2.8,-8,19.77]) paving(x,-30,.28,56,.75,['#f2d9a4','#d1b686','#ebcb94']);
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
    // Interlocking eight-point stone medallion on the control square.
    c.save(); c.translate(0,-9);
    for(const r of [2.89,2.72,1.74,1.16,.88])oval(0,0,r,r,null,'#78573583',.045);
    for(let i=0;i<8;i++){
      c.rotate(TAU/8);
      path('#8463378a',.05,[0,-2.71,.67,-1.65,0,-.89,-.67,-1.65],'#e4c99191');
      star(0,-1.78,.26,'#947143c7');
    }
    star(0,0,.84,'#9d7648');star(0,0,.57,'#f8dfa8');c.restore();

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
      glow(x+r*.8,y+r*.65,r*1.45,r*1.4,'#24190ace');
      rect(x-.12,y-1,.24,1,'#483421');
      const colors=pick([['#213c2c','#445d32','#66793c','#93a150','#b2b960'],
        ['#283c2b','#3b572e','#617534','#87934a','#a1a359'],
        ['#424728','#6a6d29','#96913a','#b2a142','#d9bf53']]);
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
  function badge(zone,color,zoom){
    if(!zone.contested&&!zone.side)return;
    c.save();
    // Counteract camera foreshortening for text. Size stays useful on M.
    const k=Math.max(1,23/zoom);
    c.translate(0,-13-.68*k);
    c.scale(k,k/Y);
    const w=zone.contested?.68:1.84;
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
  function control(s,t,zoom) {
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
    badge(zone,color,zoom);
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
      const walk=Math.sin(distance*(u.mounted?3.6:5.8));
      now.set(u,{x:u.x,y:u.y,time:state.t,distance,walk,
        angle:moving?Math.atan2(-dy,dx):0});
    }
    history.set(state,now);
    return now;
  }
  function footprint(u,k,g) {
    const mounted=u.mounted??true;
    c.save();c.translate(u.x,-u.y);c.scale(k,k);
    if(g?.distance){
      c.save();c.rotate(g.angle);
      for(let i=0;i<(mounted?6:3);i++){
        const age=(g.distance*.8+i/6)%1;
        c.globalAlpha=(1-age)*.56;
        const x=-(mounted?.78:.34)-age*.84;
        oval(x,(i%2?1:-1)*(.16+.24*age),.13+age*.14,.11+age*.08,'#f7d99b');
      }
      c.restore();
    }
    c.translate(.17,.13);c.rotate(-u.dir);
    oval(.13,.08,mounted?1.43:.6,mounted?.64:.51,'#37251038');
    oval(0,0,mounted?1.12:.47,mounted?.51:.38,'#28190d5a');
    c.restore();
  }
  function horse(u,z,cloth,walk,loose=false) {
    const light=u.n===1 || u.id?.endsWith('1');
    const saddle=light?'#ad8656':'#733d24',skin=light?'#f0e1bc':'#985531';
    const edge='#37251c',mane=light?'#654434':'#301e1c';
    c.save();
    c.translate(0,-z*.6);c.rotate(-u.dir);c.scale(1.09,1.04);
    for (const a of [-1,1])for(const b of [-1,1]){
      const x=a*.72,y=b*.35,step=a*b*walk*.19;
      line(edge,.2,x,y,x+step,y*1.48);
      line(skin,.12,x,y,x+step,y*1.4);
    }
    path(edge,.06,[-.78,-.14,-1.24,-.18,-1.65,walk*.23,-1.18,.11,-.79,.15],mane);
    oval(-.46,0,.68,.51,skin,edge,.068);
    oval(.36,0,.66,.49,skin,edge,.068);
    oval(-.31,0,.50,.53,cloth[1],edge,.062);
    line('#ecc276',.062,-.54,-.44,-.77,0,-.54,.44);
    if(loose){
      oval(-.23,0,.34,.38,'#533322','#d3a365',.05);
      line('#bc8850',.065,-.48,-.13,-.23,0,-.48,.13);
      c.translate(.51,0);c.rotate(.37);c.translate(-.51,0);
    }
    oval(.78,0,.61,.32,skin,edge,.07);
    line(mane,.2,.25,0,1.24,.025);
    line(saddle,.044,.86,-.31,.82,-.08,1.17,.14);
    line(saddle,.044,.85,.3,.92,.05,1.12,-.19);
    for(const b of [-1,1]){
      line(edge,.04,1.26,b*.16,.36,b*.39);
      path(edge,.05,[1.07,b*.17,1.01,b*.35,1.32,b*.16],skin);
    }
    oval(1.32,0,.41,.245,skin,edge,.068);
    oval(1.62,0,.15,.19,mane);
    line(edge,.085,1.49,-.2,1.49,.2);
    line('#e0af55',.029,1.5,-.2,1.5,.2);
    for(const b of [-1,1])oval(1.28,b*.19,.059,.043,edge);
    c.restore();
  }
  function actor(u,s,t,k,walk) {
    if(u.hp<=0)return;
    const cloth=palette[u.side],active=s.selected===u.id;
    const rider=u.mounted??(u.n===1||u.n===6);
    const captain=s.commanders[u.side]===u.id;
    const archer=u.n===5,spin=u.dir||0;
    const swing=Math.max(0,Math.min(1,(u.attack||0)/.24));
    const z=(rider?1.27:.75)+.038*walk;
    const radius=rider?1.42:.63,ink='#241b1c';
    c.save(); c.translate(u.x,-u.y);c.scale(k,k);
    if(active){
      const pulse=Math.sin(t*4)*.042;
      oval(0,0,radius+pulse,radius+pulse,'#45ece72d','#07333fd7',.16);
      oval(0,0,radius+pulse,radius+pulse,null,'#bffff8',.082);
      c.save();c.rotate(-spin);
      path('#143b42',.04,[radius+.09,-.23,radius+.49,0,radius+.09,.23],'#ccfff7');
      c.restore();
    }
    if(rider)horse(u,z,cloth,walk);
    else{
      c.save();c.rotate(-spin);
      for(const a of [-1,1])oval(walk*.13*a,a*.185,.21,.112,ink);
      c.restore();
    }
    c.translate(0,-z);
    c.rotate(-spin);
    if(!archer&&swing>0){
      c.beginPath();c.arc(0,0,1.31,-1.1,1.05);
      c.strokeStyle='#fff6c8a8';c.lineWidth=.09;c.stroke();
    }
    const width=captain?.48:.36;
    path(ink,.058,[.12,-width,-.31,-width,-.78,-width*.85,-.63,-.055,
      -.8,width*.85,-.38,width,.12,width],cloth[1]);
    poly(cloth[0],.03,-width,-.33,-width,-.64,-width*.8,-.26,-.16,.01,.01);
    line(captain?'#f2c468':cloth[0],.052,-.29,-width,-.64,-width*.8,-.5,0,-.65,width*.8,-.29,width);
    oval(-.02,0,.36,width+.09,cloth[0],ink,.07);
    for(const b of [-1,1]){
      oval(.08,b*width,.213,.154,'#495961',ink,.062);
      line('#dcd7bb',.062,-.03,width*b,.16,width*b);
    }
    if(archer&&u.ammo){
      const draw=Math.min(1,u.draw||0);
      line(ink,.12,.07,-.4,.55,-.24);
      line(ink,.12,.05,.39,.52-.48*draw,0);
      line('#fff0c1',.036,.38,-.82,.55-.55*draw,0,.38,.82);
      const bow=[.38,-.82,.59,-.59,.79,-.21,.79,.21,.59,.59,.38,.82];
      line(ink,.118,...bow);line('#d8893e',.062,...bow);
      line(ink,.065,.35-.53*draw,0,1.22-.37*draw,0);
      line('#efd589',.025,.35-.53*draw,0,1.22-.37*draw,0);
    }else{
      c.save(); c.translate(.21,width+.025);
      c.rotate(u.block?1.22:.57-(1-swing)*1.9*(swing>0?1:0));
      line(ink,.12,-.19,0,.19,0);
      line('#efc566',.085,.07,-.21,.07,.21);
      path(ink,.047,[.12,-.085,1.03,-.064,1.25,0,1.02,.065,.12,.085],'#eaf3ea');
      line('#748992',.041,.13,.058,1.09,.042);c.restore();
      c.save();
      const block=u.block;
      c.translate(block?.52:.16,block?0:-width-.068);
      c.rotate(block?0:-1.18);
      if(block)oval(0,0,.33,.69,'#b2f4ff92','#eafaff',.052);
      oval(0,0,.205,.419,cloth[2],ink,.074);
      oval(.03,0,.15,.38,cloth[1],'#dcb370',.065);
      oval(.074,0,.109,.124,'#f2cb87',ink,.038);
      c.restore();
    }
    // Lamellar helm, neck guard, brass ridge, and a commander's plume.
    oval(.05,0,.284,.278,'#34434c',ink,.068);
    oval(.038,0,.23,.23,archer?cloth[2]:'#b9c6bf');
    oval(.085,.04,.191,.177,archer?cloth[1]:'#6d8084');
    line(ink,.092,.22,-.13,.24,.12);
    line(captain?'#ffd883':'#e5e4d5',.067,-.19,0,.25,0);
    if(captain)path(ink,.044,[.08,0,-.21,-.12,-.58,-.09,-.77,.05,-.21,.09],'#ffd884');
    if(u.hit>0)oval(0,0,.43,.47,'#fff8e499');
    c.restore();
  }
  // Health comes last, so that a nearer horse or sword cannot hide it.
  function health(u,s,zoom,scale) {
    const captain=s.commanders[u.side]===u.id, active=s.selected===u.id;
    const rider=u.mounted??(u.n===1||u.n===6);
    const cloth=palette[u.side];
    const lower=u.side==='A';
    const offset=lower?(rider?1.42:.58):-(rider?2.9:2.02);
    c.save();c.translate(u.x,-u.y+offset*scale);
    const bar=Math.max((captain?1.22:.84)*scale,8/zoom),h=Math.max(.12,2.4/zoom);
    const border=Math.max(.04,.95/zoom);
    if(active) {
      rect(-bar/2-2*border,-2*border,bar+4*border,h+4*border,'#effff8');
    }
    rect(-bar/2-border,-border,bar+2*border,h+2*border,'#101924');
    rect(-bar/2,0,bar*Math.min(1,u.hp/u.maxHp),h,cloth[0]);
    if(captain){
      const k=Math.max(.15,2.3/zoom);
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
    const {t,target}=rules.firstHit(s,u,{x:u.x+dx,y:u.y+dy},u.id,.045);
    const blocked=t<=1 && (!target || u.side===target.side);
    const color=blocked?'#ffe488':target?'#ff7759':'#e3fff8';
    const x=u.x+dx*Math.min(1,t),y=-u.y-dy*Math.min(1,t)-.78;
    const w=Math.max(.06,1.55/zoom);
    c.save();
    c.setLineDash([.28,.22]);
    line('#1c222ecc',w*2.4,u.x,-u.y-.78,x,y);
    line(color,w,u.x,-u.y-.78,x,y);
    c.setLineDash([]);
    if(t<=1){
      const r=Math.max(.29,5.5/zoom);
      oval(x,y,r,r,'#172129bb',color,w);
      if(blocked){
        const q=r*.49;
        line(color,w,x-q,y-q,x+q,y+q);
        line(color,w,x-q,y+q,x+q,y-q);
      }else oval(x,y,r*.27,r*.27,color);
    }
    c.restore();
  }
  // Ground obstacle only. Local clearance matches canStand before the
  // approaching unit's own radius is added. It is not an extra fighter.
  function riderless(h,zoom,timer) {
    const inGate=Math.abs(h.x)<=1.6 && Math.abs(h.y)<=1;
    const r=inGate?.91:.75, ink='#38281e', amber='#ffbd46';
    c.save(); c.translate(h.x,-h.y);
    const stroke=Math.max(.068,1.65/zoom);
    oval(0,0,r,r,'#d4771b40',ink,stroke*2.2);
    for(let i=0;i<8;i++)arc(0,0,r,i*TAU/8+.07,(i+1)*TAU/8-.07,amber,stroke);
    c.save();c.scale(.75,.75);
    horse(h,.79,palette[h.side]||palette.A,0,true,timer);
    c.restore();
    // Crossed wooden rails over a small lozenge. No team/health colour.
    const k=Math.max(.27,5.7/zoom);
    c.translate(0,r+.06); c.scale(k,k/Y);
    path(ink,.23,[-1,0,-.68,-.8,.68,-.8,1,0,.68,.8,-.68,.8],amber);
    line(ink,.32,-.39,-.39,.39,.39);
    line(ink,.32,-.39,.39,.39,-.39);
    c.restore();
  }
  function cutaway(s) {
    let gate=0,short=0;
    for(const u of s.units.concat(s.horses)){
      if(u.hp<=0)continue;
      gate=Math.max(gate,Math.min(1,(u.y+2.6)*.85,(5.65-u.y)*.36,9.4-Math.abs(u.x)));
      short=Math.max(short,Math.min(1,u.y+6.5,-u.y-1.8,2.4-Math.abs(u.x+1.875)));
    }
    function floorPlan(x,y,w,h){
      rect(x,y,w,h,'#4f3827bc');
      c.strokeStyle='#f6daa7';c.lineWidth=.077;c.strokeRect(x,y,w,h);
      for(let u=x+.21;u<x+w-.35;u+=.55)
        line('#e9c59063',.038,u,y+h-.1,u+.26,y+.1);
    }
    c.save();
    if(gate>0){
      c.globalAlpha=.68*gate;
      c.drawImage(gateFloor,-8,-5.4,16,6.4);
      c.globalAlpha=gate;
      floorPlan(-8,-1,6.4,2);floorPlan(1.6,-1,6.4,2);
    }
    if(short>0){
      c.globalAlpha=.68*short;
      c.drawImage(shortFloor,-3,3.5,2.25,2.5);
      c.globalAlpha=short;
      floorPlan(-3,5,2.25,1);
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
    control(s,timer,v.scale);
    for(const [side,sign] of [['A',1],['B',-1]]){
      const y=sign>0?21:-23;
      for(const x of [-6.9,18.8]){
        if(tactical && side!==viewer?.side && !Battle.visiblePoint(state,x,-y))continue;
        banner(x,y,3.1,palette[side],timer);
      }
    }
    const sorted=s.units.filter(u=>u.hp>0).sort((a,b)=>b.y-a.y);
    const overview=v.overview??(v.scale<=17);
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
      else actor(u,s,timer,sizes.get(u),motion.get(u).walk);
    }
    c.save();
    // Keep arrow trails and guidance inside the battlefield at shaft height.
    c.beginPath();c.rect(-8,-30-.78,28,56);c.clip();
    sight(s,v.scale,tactical);
    if(tactical){
      c.beginPath();contour(polyline,-.78);c.clip();
    }
    for(const a of s.arrows) {
      c.save();c.translate(a.x,-a.y-.78);
      c.rotate(-Math.atan2(a.vy,a.vx));
      line('#513925',.081,-.89,0,0,0);
      line('#fff8c8',.034,-1.8,0,-.58,0);
      poly('#15212a',.12,0,-.16,-.084,-.16,.084);c.restore();
    }
    c.restore();
    if(!overview)for(const u of ordered)health(u,s,v.scale,sizes.get(u));
    c.restore();
  }
  globalThis.World=Object.freeze({draw,project,unproject});
})();
