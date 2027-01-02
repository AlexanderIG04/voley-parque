// Mapa «Tormenta»: el parque de noche con lluvia, relámpagos, suelo mojado, paraguas y su propia música
window.TORMENTA=(()=>{
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const R2=Math.PI*2;
  /* ---------- paraguas del público: van pegados a la malla de cada vecino, con el mango en su mano ---------- */
  const COLS=['#e5484d','#2f6fe0','#ffc93c','#3aa66a','#8a5ad8','#2b3142','#f2f2f2'];
  function umbrella(hand,i){
    const parts=[],col=new THREE.Color(COLS[i%COLS.length]),dark=new THREE.Color(0x3a3f48);
    const put=(geo,c,x,y,z)=>{const g=geo.index?geo.toNonIndexed():geo;g.translate(x,y,z);g.computeVertexNormals();const n=g.attributes.position.count,a=new Float32Array(n*3);
      for(let v=0;v<n;v++)a.set([c.r,c.g,c.b],v*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));parts.push(g)};
    const top=Math.max(hand.y+.72,1.74),len=top-hand.y+.08,cx=hand.x*.5,cz=hand.z*.7; // la copa queda sobre la cabeza
    const stick=new THREE.CylinderGeometry(.028,.028,1,6);stick.scale(1,Math.hypot(len,hand.x-cx,hand.z-cz),1);
    stick.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(cx-hand.x,len,cz-hand.z).normalize())));
    put(stick,dark,(hand.x+cx)/2,hand.y-.08+len/2,(hand.z+cz)/2);
    const dome=new THREE.SphereGeometry(.54,8,4,0,R2,0,1.05);dome.scale(1,.55,1);
    put(dome,col,cx,top-.29,cz);
    const under=new THREE.CircleGeometry(.465,8);under.rotateX(Math.PI/2);put(under,col.clone().multiplyScalar(.55),cx,top-.135,cz);
    put(new THREE.SphereGeometry(.04,6,5),dark,cx,top+.05,cz);
    return parts;
  }
  // los vecinos se separan lo justo para que los paraguas no se metan unos en otros (mismo orden que parkSpots)
  const APART=[[-5.9],[-4.7],[-3.5],[4.1],[5.2],[6.3],[-1.2],[,.4],[,1.55],[,-.75],[-5.15],[-4.05],[1.2],[,1.85],[,2.95],[],[2.1],[3.15]];
  const spots=list=>list.map((p,i)=>{const[x,z]=APART[i]||[];return{...p,x:x??p.x,z:z??p.z}});
  /* ---------- escenario ---------- */
  let G,rain,drop,pos,rings,splashes=[],drips=[],bolt,flashAt=-9,nextFlash=3,prevY=9,prevOver=false,steps=[],ballTrail=0,last=0,sndQ=[];
  const clock=()=>window.STORMT!==undefined?window.STORMT:performance.now()/1000;
  function build(){
    G=new THREE.Group();
    const add=(map,x,z,w,h,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);G.add(m);return m};
    const wet=new THREE.Mesh(new THREE.PlaneGeometry(40,30),new THREE.MeshPhongMaterial({color:0x0a1530,transparent:true,opacity:.44,shininess:120,specular:0x8899cc,depthWrite:false}));
    wet.rotation.x=-Math.PI/2;wet.position.y=.008;G.add(wet);
    const streak=rgb=>texture(64,256,g=>{for(let i=0;i<256;i+=3){const a=Math.sin(Math.PI*i/256)**2*(.5+.5*Math.sin(i*.37)),gr=g.createLinearGradient(0,0,64,0);gr.addColorStop(0,`rgba(${rgb},0)`);gr.addColorStop(.5,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(0,i,64,2)}});
    const warm=streak('255,170,60'),cold=streak('150,190,255');
    for(const[x,z,w,h,o,m]of[[-5.6,-2.6,1.3,6,.75,0],[5.4,-.8,1.2,5.5,.7,0],[-2.2,3.2,1,4,.35,1],[2.8,-4,1.4,4.5,.4,1],[-3.4,-4.4,.8,3,.55,0],[3.9,2.8,.9,3.2,.45,0],[0,1.2,.7,2.6,.22,1]])add(m?cold:warm,x,z,w,h,o);
    const puddle=texture(128,128,g=>{g.fillStyle='rgba(120,160,230,.55)';g.beginPath();for(let i=0;i<=24;i++){const a=i/24*R2,r=38+rnd()*24;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.fill()});
    for(const[x,z,s]of[[-3.6,1.8,2],[3.2,-1.6,1.6],[4.6,3,1.3],[-4.8,-3.8,1.7],[1.4,3.6,1.1],[-1.8,-2.9,1]])add(puddle,x,z,s*1.3,s*.8,.34);
    const ringGeo=new THREE.RingGeometry(.8,1,18);
    rings=Array.from({length:130},()=>{const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;G.add(m);return{m,p:rnd(),x:-8+rnd()*16,z:-6+rnd()*12}});
    const N=2600;drop=[];pos=new Float32Array(N*6);for(let i=0;i<N;i++)drop.push([-11+rnd()*22,rnd()*9,-11+rnd()*20,9+rnd()*5]);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    rain=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xbcd0ff,transparent:true,opacity:.5,depthWrite:false}));rain.frustumCulled=false;G.add(rain);
    // gotas sueltas (salpicaduras, carreras, planchas, estela del balón) y ondas
    const dGeo=new THREE.SphereGeometry(.03,6,5);
    drips=Array.from({length:220},()=>{const m=new THREE.Mesh(dGeo,new THREE.MeshBasicMaterial({color:0xeaf4ff,transparent:true,depthWrite:false}));m.visible=false;G.add(m);return{m,life:0}});
    splashes=Array.from({length:18},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.84,1,28),new THREE.MeshBasicMaterial({color:0xeaf4ff,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;G.add(m);return{m,life:0}});
    bolt=new THREE.Group();G.add(bolt);
    const old=scene;scene=bolt;let p=[-6,16,-26];const pts=[p];for(let i=0;i<9;i++){p=[p[0]+(rnd()-.35)*2.4,p[1]-1.6,p[2]];pts.push(p)}
    for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.11,0xffffff);scene=old;
    bolt.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:0xeaf2ff,fog:false})});
    return G;
  }
  let di=0,si=0;
  function drips_(x,y,z,n,sp,up,life=.45){for(let k=0;k<n;k++){const d=drips[di=(di+1)%drips.length],a=rnd()*R2,v=sp*(.4+rnd()*.8);Object.assign(d,{life,max:life,vx:Math.cos(a)*v,vy:up*(.5+rnd()*.8),vz:Math.sin(a)*v});d.m.position.set(x,y,z)}}
  function ripple(x,z,size,life=.4){const s=splashes[si=(si+1)%splashes.length];Object.assign(s,{life,max:life,size});s.m.position.set(x,.045,z)}
  const snd=n=>{if(typeof play==='function')play(n)};
  function thunder(t){flashAt=t;sndQ.push([t+.35+rnd()*.5,'thunder'])}
  function frame(){
    const t=clock(),dt=Math.max(0,Math.min(.05,t-last));last=t;
    // relámpagos: de vez en cuando, más seguidos en punto de partido y uno al ganar
    const tense=S.mp>=0&&!S.over;
    if(t>=nextFlash){thunder(t);nextFlash=t+(tense?2.5+rnd()*2.5:8+rnd()*7)}
    if(S.over&&!prevOver)thunder(t);prevOver=!!S.over;
    for(const q of sndQ.slice())if(t>=q[0]){snd(q[1]);sndQ.splice(sndQ.indexOf(q),1)}
    const a=t-flashAt,env=a<0||a>.75?0:a<.07?1:a<.13?.2:a<.2?.85:Math.max(0,.6*(1-(a-.2)/.55)),flash=env*.8;
    scene.background.set(0x070b1c).lerp(new THREE.Color(0x8fa4e8),flash);scene.fog.color.copy(scene.background);
    hemi.color.set(0x8198d8);hemi.intensity=.43+flash*1.1;sun.intensity=.5+flash*.7;bolt.visible=flash>.35;
    drop.forEach(([x,y,z,v],i)=>{const h=((y-t*v*(tense?1.25:1))%9+9)%9,l=tense?.55:.42;pos.set([x,h,z,x+(tense?.16:.09),h+l,z+.02],i*6)});rain.geometry.attributes.position.needsUpdate=true;
    rings.forEach(r=>{const u=(r.p+t*1.9)%1;r.m.position.set(r.x,.03,r.z);r.m.scale.setScalar(.03+u*.2);r.m.material.opacity=.55*(1-u)});
    // el balón toca el suelo: salpicadura pequeña
    const b=S.b;if(b.y<R+.09&&prevY>=R+.09){drips_(b.x,.05,b.z,12,.9,1.5,.35);ripple(b.x,b.z,.55,.35);snd('splash')}prevY=b.y;
    // carreras que chapotean y planchas que derrapan
    S.p.forEach((p,i)=>{const s=steps[i]||(steps[i]={t:0,dive:0});
      if(p.dive>0){if(!s.dive){drips_(p.x,.05,p.z,16,1.5,1.7,.45);ripple(p.x,p.z,.8,.45);snd('splash')}drips_(p.x,.05,p.z,2,.8,1.1,.35);if(t>s.t){ripple(p.x,p.z,.45,.35);s.t=t+.07}}
      else if(Math.hypot(p.vx||0,p.vz||0)>2&&!(p.y>0)&&t>s.t){drips_(p.x,.04,p.z,4,.55,.9,.28);ripple(p.x,p.z,.26,.28);s.t=t+.2}
      s.dive=p.dive>0});
    // el balón mojado deja gotas en los golpes fuertes
    if(S.hard&&S.state==='play'&&t>ballTrail){drips_(b.x,b.y,b.z,2,.5,.3,.4);ballTrail=t+.025}
    for(const d of drips){d.m.visible=d.life>0&&d.m.position.y>0;if(d.life<=0)continue;d.life-=dt;d.vy-=9*dt;d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;d.m.position.z+=d.vz*dt;d.m.scale.set(1,1+Math.abs(d.vy)*.3,1);d.m.material.opacity=Math.max(0,d.life/d.max)}
    for(const s of splashes){s.m.visible=s.life>0;if(!s.m.visible)continue;s.life-=dt;const u=1-s.life/s.max;s.m.scale.setScalar(.08+u*s.size);s.m.material.opacity=.8*Math.max(0,1-u)}
    // los columpios se mecen con el viento
    seats.forEach((g,n)=>g.rotation.z=S.sw[n].a+Math.sin(t*1.7+n*2.1)*.09+Math.sin(t*.6+n)*.05);
  }
  return{build,frame,umbrella,spots,thunder:()=>thunder(clock()),reset(){nextFlash=clock()+2.5;sndQ=[];prevY=9}};
})();
