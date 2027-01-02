/* Tienda (en pruebas todo está desbloqueado): auras, marcos, fondos, títulos, logos, celebraciones y corona.
   Lo equipado viaja con el aspecto del jugador (look.eq), así lo ven también los demás en la sala. */
(()=>{
const KEY='voley-equipo',LOGOKEY='voley-logo';
/* precios en estrellas (clave = pestaña + número) y lo que se gana por méritos (copas necesarias) */
const PRECIO={aa10:60,aa11:60,comp4:40,comp5:40,as1:80,as4:80,aa1:80,aa4:80,fr3:100,fr4:100,gest2:150,gest3:150,gest8:150,comp1:220,gest1:250,gest6:250,comp3:400,comp2:500,comp6:600,comp7:1000,comp8:150};
const MERITO={fr1:700,fr2:1200,bg1:300,bg2:1200};
// el regalo del King: sus dos efectos y su título son solo suyos; la corona y el marco le salen gratis
const isKing=()=>!!window.cuenta?.meta?.gifts?.includes('king');
const KING=['as5','aa5'],KINGFREE=['comp1','fr4'];
const has=k=>KING.includes(k)?isKing():KINGFREE.includes(k)&&isKing()||typeof rank==='undefined'||(MERITO[k]?Math.max(rank.cups,rank.best)>=MERITO[k]:!PRECIO[k]||(rank.own||[]).includes(k)||!!window.cuenta?.meta?.gifts?.includes('todo'));
// lo que no se tiene no se puede llevar puesto
const read=()=>{let e={};try{e=JSON.parse(localStorage.getItem(KEY))||{}}catch(x){}
  for(const k of['as','aa','fr','bg'])if(e[k]&&!has(k+e[k]))delete e[k];
  if(e.ea&&!has('gest'+e.ea))delete e.ea;for(const k of['e1','e2'])if(e[k]&&!has('gest'+e[k]))e[k]=11; // el hueco vuelve a la de serie
  if(e.co&&!has(e.co===2?'comp7':'comp1'))delete e.co;if(e.ti===16&&!isKing())delete e.ti;if(e.ch&&!has(e.ch===2?'comp6':'comp2'))delete e.ch;if(e.kt&&!has('comp3'))delete e.kt;if(e.kn&&!has('comp'+(e.kn+3)))delete e.kn;
  return e};
const RAR={C:['Común','#5aa9ff'],R:['Rara','#4fd17a'],E:['Épica','#b377ff'],L:['Legendaria','#ffc93c']};
/* [id, nombre, rareza, cómo se consigue]. «tienda» = se compra; lo demás se gana jugando. Sin precios todavía */
const SHOP='Se compra en la tienda';
const AURAS={as:[[1,'Sombra','L','#1a1020'],[4,'Lila','C','#c36eff'],[5,'Real','L','#9b3fe0']],
  aa:[[10,'Verde viento','R','#19c34b'],[11,'Celeste','R','#5abeff'],[1,'Rojo sombra','L','#eb0a1e'],[4,'Naranja','C','#ff6900'],[5,'Real','L','#b02be8']]};
const FR=[[0,'Estándar','C','De serie'],[1,'Cadena del columpio','R','Llega a Parque de noche'],[2,'Neón','E','Llega a la Liga de Campeones'],[3,'Colmillos del jabalí','L',SHOP],[4,'Del King','L',SHOP]];
const BG=[[0,'Sin fondo','C','De serie'],[1,'Atardecer en el columpio','E','Llega a Parque de tarde'],[2,'Final de Campeones','L','Llega a la Liga de Campeones'],[3,'Oro del As','L','Con tu código']];
// lo del gorila (logo 6 y fondo 3) solo se ofrece a quien lo tiene desbloqueado
const apeMine=()=>typeof premium!=='undefined'&&premium;
/* títulos: [id, nombre, rareza, cómo se consigue, meta, contador]. El contador sale de lo jugado en este móvil */
const TI=[[0,'El de serie','C','De serie'],
  [5,'Primer saque','C','Gana tu primer partido',1,s=>s.w],
  [6,'Veterano del parque','R','Juega 50 partidos',50,s=>s.m],
  [1,'Rey del columpio','E','Gana 25 partidos',25,s=>s.w],
  [7,'Francotirador','R','25 puntos directos de saque',25,s=>s.ace],
  [8,'Martillo','E','40 ataques perfectos',40,s=>s.atk],
  [9,'Saque de acero','E','30 saques en potencia perfectos',30,s=>s.pow],
  [10,'Manos de seda','R','150 toques perfectos',150,s=>s.fine],
  [3,'El muro','E','30 puntos de bloqueo',30,s=>s.blk],
  [11,'Rey del block out','R','10 puntos por block out',10,s=>s.bo],
  [12,'Imparable','E','Racha de 5 victorias',5,s=>Math.max(s.streak|0,typeof rank!=='undefined'?rank.streak:0)],
  [13,'Noctámbulo','R','Llega a Parque de noche',700,()=>typeof rank!=='undefined'?rank.best:0],
  [2,'Leyenda del parque','L','Llega a la Liga de Campeones',1200,()=>typeof rank!=='undefined'?rank.best:0],
  [14,'Élite','L','Llega a 1500 copas',1500,()=>typeof rank!=='undefined'?rank.best:0],
  [15,'Inalcanzable','L','Llega a 2000 copas',2000,()=>typeof rank!=='undefined'?rank.best:0],
  [4,'Jabalí del vóley','L','Solo de regalo'],
  [16,'El King','L','Solo de regalo']];
// celebraciones: 1-6 de la tienda; 11-17 las del juego; 20 ninguna
const GEST=[[11,'Siuuu','C'],[12,'Dab','C'],[13,'Mortal','C'],[14,'Alegría','C'],[15,'Aplauso','C'],[16,'Breakdance','C'],[17,'Baile','C'],
  [1,'Columpiazo','L'],[2,'El avión','E'],[3,'Ronda de dúrum','E'],[6,'El pasito de Jamal','L'],[7,'Golpes de pecho','L'],[8,'La flauta','E'],[20,'Sin gesto','C']];
const gname=id=>(GEST.find(g=>g[0]===id)||[0,''])[1];
const TITLES=[];for(const[id,n]of TI)TITLES[id]=n;
const mine=()=>{const e=read(),o={};for(const k of['as','aa','fr','bg','ti','co','ch','kt','kn','ea'])if(e[k]>0)o[k]=e[k]|0;
  for(const k of['as','aa'])if(o[k]===2||o[k]===3)delete o[k]; // verde y turquesa quedan guardadas para más adelante
  if(e.rn||!(e.e1||e.e2)){o.rn=1;const gm=[1,2,3,6,8].reduce((m,g,n)=>has('gest'+g)?m|1<<n:m,0);if(gm)o.gm=gm}else for(const k of['e1','e2'])if(e[k]>0)o[k]=e[k]|0;return o};
const put_=(k,v)=>{const e=read();if(v)e[k]=v;else delete e[k];try{localStorage.setItem(KEY,JSON.stringify(e))}catch(x){}};

const stats=()=>read().st||{};
const done_=t=>!t[4]?t[0]===0||t[0]===16&&isKing():(t[5](stats())|0)>=t[4];
// se apunta lo que pasa en pantalla (vale igual de anfitrión o de invitado en una sala)
let last={};
function tally(mine){
  if(typeof S!=='object'||!S||S.tut||!mine.length)return;
  const sc=S.score[0]+S.score[1],fx=S.fx?S.fx.n:0,jd=S.judge?S.judge.n:0;
  if(last.S!==S.court+target||sc<last.sc||fx<last.fx||jd<last.jd){last={S:S.court+target,sc,fx,jd};return}
  if(sc===last.sc&&fx===last.fx&&jd===last.jd)return;
  const before=TI.filter(done_).map(t=>t[0]),st={...stats()},add=k=>st[k]=(st[k]|0)+1,me=i=>mine.includes(i);
  if(jd!==last.jd&&S.judge.g===2&&me(S.judge.i))add('fine');
  if(fx!==last.fx&&me(S.fx.i)&&S.fx.lv===2)add(S.fx.serve?'pow':'atk');
  if(sc===last.sc+1&&S.state==='point'){const t=S.ref?S.ref.w:S.serving,ours=mine.some(i=>(i>>1)===t);
    if(ours){if(S.ace&&me(t*2+S.server[t]))add('ace');if(S.blockout)add('bo');else if(S.blocked>=0&&S.blocked===S.last&&me(S.last))add('blk')}
    if(S.over){add('m');if(ours){add('w');st.run=(st.run|0)+1;st.streak=Math.max(st.streak|0,st.run)}else st.run=0}}
  const over=sc!==last.sc&&S.over;last={S:last.S,sc,fx,jd};put_('st',st);
  const fresh=TI.filter(t=>done_(t)&&!before.includes(t[0]));
  if(fresh.length)toast('🏅 Nuevo título: '+fresh.map(t=>t[1]).join(', '));
  if(over)synced();
}
function toast(text){
  const d=document.createElement('div');d.className='newtitle';d.textContent=text;document.body.append(d);setTimeout(()=>d.remove(),4200);
}

/* ---------- marcos, fondos y títulos (dibujados) ---------- */
const rnd=n=>{const v=Math.sin(n*91.7)*43758.5453;return v-Math.floor(v)};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const logoImgs={};
function logoImg(i,done){
  if(!window.LOGOS)return;let im=logoImgs[i];
  if(!im){im=logoImgs[i]=new Image();im.src=LOGOS.url(i)}
  if(im.complete&&im.naturalWidth)done(im);else im.addEventListener('load',()=>done(im),{once:true});
}
const ring=(g,cx,cy,r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()};
const FRAMES=[null,
  g=>{g.strokeStyle='#dfe4ee';g.lineWidth=7;for(let k=0;k<22;k++){const a=k/22*6.283;g.save();g.translate(Math.cos(a)*105,Math.sin(a)*105);g.rotate(a+(k%2?1.57:0));g.beginPath();g.ellipse(0,0,15,8,0,0,7);g.stroke();g.restore()}},
  g=>{ring(g,0,0,105,'#1a1a30',18);g.shadowBlur=18;for(const[r,c]of[[105,'#ff4fa8'],[120,'#4fd8ff']]){g.shadowColor=c;ring(g,0,0,r,c,6)}g.shadowBlur=0},
  g=>{const gr=g.createLinearGradient(-110,-110,110,110);gr.addColorStop(0,'#8a5a38');gr.addColorStop(1,'#3d2414');ring(g,0,0,103,gr,16);
    for(const d of[-1,1]){g.fillStyle='#fff4d6';g.strokeStyle='#5a3a1c';g.lineWidth=4;g.beginPath();g.moveTo(d*40,108);g.quadraticCurveTo(d*140,92,d*128,-5);g.quadraticCurveTo(d*108,70,d*34,84);g.fill();g.stroke()}},
  g=>{const gr=g.createLinearGradient(-110,-110,110,110);gr.addColorStop(0,'#fff6c2');gr.addColorStop(.5,'#ffc93c');gr.addColorStop(1,'#c47f00');ring(g,0,0,103,gr,16);
    g.save();g.translate(0,-106);const k=g.createLinearGradient(0,-40,0,22);k.addColorStop(0,'#fff3a0');k.addColorStop(1,'#e39a00');g.fillStyle=k;g.strokeStyle='#6b4300';g.lineWidth=3.5;g.lineJoin='round';
    g.beginPath();g.moveTo(-42,20);g.lineTo(-50,-22);g.lineTo(-22,-2);g.lineTo(0,-34);g.lineTo(22,-2);g.lineTo(50,-22);g.lineTo(42,20);g.closePath();g.fill();g.stroke();
    for(const[x,c]of[[-22,'#1f7ae0'],[0,'#e0153a'],[22,'#1f7ae0']]){g.fillStyle=c;g.beginPath();g.arc(x,8,7,0,7);g.fill()}g.restore()}];
const badges={};
// logo con su marco: se devuelve por función porque el logo puede tardar en cargar
function badge(logo,frame,done){
  const key=logo+'-'+frame;if(badges[key])return done(badges[key]);
  logoImg(logo,im=>{const c=canvas(300,300),g=c.getContext('2d');g.translate(150,154);const r=frame?95:140;g.drawImage(im,-r,-r,r*2,r*2);if(FRAMES[frame])FRAMES[frame](g);done(badges[key]=c.toDataURL('image/png'))});
}
const bgs={};
function bg(id){
  if(!id)return'';if(bgs[id])return bgs[id];
  const w=856,h=540,c=canvas(w,h),g=c.getContext('2d');
  const sky=(...cols)=>{const gr=g.createLinearGradient(0,0,w*.35,h);cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));g.fillStyle=gr;g.fillRect(0,0,w,h)};
  const glow=(x,y,r,col)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=gr;g.fillRect(0,0,w,h)};
  if(id===1){sky('#2c2150','#6d3358','#a2503f');glow(w*.82,h*.34,230,'#ffc27a66');
    g.globalAlpha=.3;g.strokeStyle='#160c22';g.lineCap='round';g.lineWidth=10;g.beginPath();g.moveTo(w*.6,h);g.lineTo(w*.66,h*.36);g.lineTo(w*.95,h*.36);g.lineTo(w*1.01,h);g.stroke();
    g.lineWidth=4;g.beginPath();for(const u of[.74,.86]){g.moveTo(w*u,h*.36);g.lineTo(w*u,h*.72)}g.stroke();g.fillStyle='#160c22';g.fillRect(w*.73,h*.72,w*.14,12);g.globalAlpha=1}
  else if(id===3){sky('#1b1a22','#07070b');glow(w*.8,h*.3,420,'#ffc83c38');
    const gold=g.createLinearGradient(0,0,w,h);gold.addColorStop(0,'#fff0a0');gold.addColorStop(.5,'#ffcf2e');gold.addColorStop(1,'#c98a08');
    g.save();g.translate(752,-40);g.rotate(.36);g.globalAlpha=.55;g.fillStyle=gold;g.fillRect(0,0,84,780);for(const[x,wd]of[[100,13],[124,9],[143,6],[159,4]])g.fillRect(x,0,wd,780);g.restore();
    for(let k=0;k<40;k++){g.fillStyle=k%3?'#ffcf2e73':'#ffffff38';g.beginPath();g.arc(rnd(k)*w,rnd(k+9)*h,1+rnd(k+3)*2.4,0,7);g.fill()}
    g.strokeStyle=gold;g.lineWidth=5;const r=32,x=13,y=13,W=w-26,H=h-26;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+W,y,x+W,y+H,r);g.arcTo(x+W,y+H,x,y+H,r);g.arcTo(x,y+H,x,y,r);g.arcTo(x,y,x+W,y,r);g.closePath();g.stroke()}
  else{sky('#14204a','#0d1433','#0a0e22');glow(w*.8,0,420,'#c9a2463d');g.save();g.translate(w*.8,-40);
    for(let k=0;k<9;k++){const a=.5+k*.27;g.fillStyle='#e8c46a0d';g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*1100,Math.sin(a)*1100);g.lineTo(Math.cos(a+.11)*1100,Math.sin(a+.11)*1100);g.fill()}g.restore();
    for(let k=0;k<46;k++){g.fillStyle=k%3?'#e8c46a55':'#ffffff33';g.beginPath();g.arc(rnd(k)*w,rnd(k+9)*h,1.4+rnd(k+3)*2.2,0,7);g.fill()}
    g.strokeStyle='#c9a24666';g.lineWidth=2;g.strokeRect(14,14,w-28,h-28)}
  g.fillStyle='#0000002e';g.fillRect(0,0,w,h);
  return bgs[id]=c.toDataURL('image/jpeg',.86);
}
const title=(id,fallback)=>id>0&&TITLES[id]||fallback;

/* ---------- corona del King ---------- */
const phong=(c,o={})=>new THREE.MeshPhongMaterial({color:c,shininess:30,...o});
const Sp=r=>new THREE.SphereGeometry(r,24,16),Cy=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,30),Box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),Tor=(R,t)=>new THREE.TorusGeometry(R,t,10,48);
function crown(model,bones){
  if(!bones.head)return;model.updateMatrixWorld(true);
  const b=new THREE.Box3();model.traverse(o=>{if(o.isMesh&&/Head/.test(o.name)){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});
  if(b.isEmpty()){const p=bones.head.getWorldPosition(new THREE.Vector3());b.set(p.clone().add(new THREE.Vector3(-.28,0,-.28)),p.clone().add(new THREE.Vector3(.28,.55,.28)))}
  const c=b.getCenter(new THREE.Vector3()),r=(b.max.x-b.min.x)/2*.86*.82,G=new THREE.Group();G.position.set(c.x,b.max.y-r*1.12,c.z);G.scale.setScalar(r);
  const gold=0xffc21f,m={shininess:120,specular:0xfff6c0,emissive:0x4a2c00,side:THREE.DoubleSide},N=6,y0=.92;
  const add=(geo,col,x,y,z,o={},sy)=>{const q=new THREE.Mesh(geo,phong(col,o));q.position.set(x,y,z);if(sy)q.scale.y=sy;G.add(q);return q};
  const geo=new THREE.CylinderGeometry(1.08,.86,1,96,1,true),P=geo.attributes.position;
  for(let i=0;i<P.count;i++){if(P.getY(i)>0){const a=Math.atan2(P.getX(i),P.getZ(i)),u=((a/6.283*N)%1+1)%1,h=.5+.78*Math.pow(1-Math.abs(((u+.5)%1)-.5)*2,1.7),R=1+h*.1,l=Math.hypot(P.getX(i),P.getZ(i));P.setXYZ(i,P.getX(i)/l*R,h,P.getZ(i)/l*R)}else P.setY(i,0)}
  geo.computeVertexNormals();add(geo,gold,0,y0,0,m);
  for(let k=0;k<N;k++){const a=k/N*6.283;add(Sp(.15),gold,Math.sin(a)*1.14,y0+1.38,Math.cos(a)*1.14,m);const d=a+6.283/N/2;add(Sp(.09),0xfff8e6,Math.sin(d)*1.06,y0+.6,Math.cos(d)*1.06,{shininess:140})}
  add(Tor(.9,.09),gold,0,y0+.02,0,m).rotation.x=Math.PI/2;add(Tor(.97,.06),gold,0,y0+.38,0,m).rotation.x=Math.PI/2;
  for(let k=0;k<12;k++){const a=k/12*6.283;add(Sp(k%2?.1:.14),k%2?0x1f7ae0:0xe0153a,Math.sin(a)*.95,y0+.2,Math.cos(a)*.95,{shininess:150,specular:0xffffff},k%2?1:1.25)}
  add(Sp(.84),0xa90f2a,0,y0+.35,0,{},.78);
  tuck(bones.head,c,b.max.y-r*.08,r*.9);
  G.updateMatrixWorld(true);bones.head.attach(G);
}
// el complemento manda: el pelo que asomaría por encima de la corona se recoge dentro de ella
function tuck(head,c,top,radius){
  const v=new THREE.Vector3();
  head.traverse(o=>{if(!o.isMesh||o.name!=='CaraPropia'&&o.name!=='Peinado')return;
    o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),geo=o.geometry.clone(),P=geo.attributes.position;let n=0;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.y<=top)continue;
      const dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),k=d>radius?radius/d:1;v.set(c.x+dx*k,top,c.z+dz*k).applyMatrix4(inv);P.setXYZ(i,v.x,v.y,v.z);n++}
    if(n){geo.computeBoundingSphere();o.geometry=geo}else geo.dispose()})
}

/* ---------- cabeza de mascota: jabalí ---------- */
function boar(model,bones){
  if(!bones.head)return;model.updateMatrixWorld(true);
  const b=new THREE.Box3();model.traverse(o=>{if(o.isMesh&&/Head/.test(o.name)){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});
  if(b.isEmpty()){const p=bones.head.getWorldPosition(new THREE.Vector3());b.set(p.clone().add(new THREE.Vector3(-.3,0,-.3)),p.clone().add(new THREE.Vector3(.3,.6,.3)))}
  const c=b.getCenter(new THREE.Vector3()),r=(b.max.x-b.min.x)/2;
  // fuera la cabeza de la persona: cara, pelo, barba, capucha y pendientes
  model.traverse(o=>{if(o.isMesh&&(/Head|CaraPropia|Peinado/.test(o.name)))o.visible=false});bones.head.traverse(o=>{if(o.isMesh)o.visible=false});
  // apoyada en el cuello: el hueso de la cabeza marca dónde empieza
  const G=window.JABALI(),k=r*.93,neck=bones.head.getWorldPosition(new THREE.Vector3()).y;G.scale.setScalar(k);G.position.set(c.x,neck+k*.72,c.z-k*.08);bones.head.attach(G);
}

/* ---------- celebraciones ---------- */
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const clamp01=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp01(v);return v*v*(3-2*v)},mixn=(a,b,u)=>a+(b-a)*u,mix=(a,b,u)=>a.map((v,i)=>mixn(v,b[i],u));
const P3=o=>o.getWorldPosition(new THREE.Vector3()),up=m=>m.root.updateMatrixWorld(true);
const restore=kk=>{for(const[o,p,q,s]of kk.snap){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)}};
// direcciones escritas mirando a +z: se giran con el cuerpo del jugador
function dir(m,v,sx){return new THREE.Vector3(v[0]*sx,v[1],v[2]).normalize().applyQuaternion(m.q)}
function limb(m,k,a,b,end,u,l){const B=m.kk.bones,sx=k==='l'?m.kk.sl:-m.kk.sl;point3(B[a+k],B[b+k],dir(m,u,sx));B[a+k].updateMatrixWorld(true);point3(B[b+k],B[end+k],dir(m,l,sx));B[b+k].updateMatrixWorld(true)}
const arm=(m,k,u,l)=>limb(m,k,'upperarm','lowerarm','wrist',u,l),leg=(m,k,u,l)=>limb(m,k,'upperleg','lowerleg','foot',u,l);
const run=(m,ph,k=1)=>{for(const[s,o]of[['l',0],['r',Math.PI]]){const a=Math.sin(ph+o)*.7*k;leg(m,s,[.1,-1,a],[.05,-1,a-.5*Math.max(0,-Math.cos(ph+o))*k])}};
const prop=(m,kind,build)=>{if(m.prop&&m.prop.kind!==kind)drop(m);if(!m.prop){const G=new THREE.Group();m.body.add(G);m.prop={kind,G,...build(G)}}return m.prop};
const drop=m=>{if(m.prop){m.body.remove(m.prop.G);m.prop=null}};
const local=(m,w)=>m.body.worldToLocal(w.clone());
const mesh=(G,geo,col,x,y,z,o)=>{const q=new THREE.Mesh(geo,phong(col,o));q.position.set(x,y,z);G.add(q);return q};

// lleva la muñeca a un punto del mundo (codo hacia donde diga «pole»)
function reach(m,k,target,pole){
  const B=m.kk.bones,U=B['upperarm'+k],L=B['lowerarm'+k],W=B['wrist'+k],S0=P3(U),a=S0.distanceTo(P3(L)),b=P3(L).distanceTo(P3(W));
  const v=target.clone().sub(S0),d=Math.max(Math.abs(a-b)+.001,Math.min(v.length(),a+b-.001)),u=v.normalize();
  const q=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),ca=(a*a+d*d-b*b)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
  point3(U,L,u.clone().multiplyScalar(ca).addScaledVector(q,sa).normalize());U.updateMatrixWorld(true);
  point3(L,W,target.clone().sub(P3(L)).normalize());L.updateMatrixWorld(true);
}
function columpiazo(m,t){
  t*=1.2;const M=m.kk.model,RUN=1.15,TURN=.4,SIT=.55,W=2.9,RX=.47,Z0=1.7,Z1=.5,ZS=.1,YS=.24;
  const o=prop(m,'col',G=>{for(const x of[-1.15,1.15])for(const z of[-.55,.55]){mesh(G,Cy(.045,.045,2.35),0xff8c14,x,1.08,z/2).rotation.x=-Math.atan(z/2/1.1)}mesh(G,Box(2.4,.11,.11),0xff8c14,0,2.18,0);
    const piv=new THREE.Group();piv.position.set(0,2.18,0);G.add(piv);mesh(piv,Box(1.02,.07,.34),0x222228,0,-1.72,0);for(const x of[-RX,RX])mesh(piv,Cy(.018,.018,1.72),0xc4c8d4,x,-.86,0);return{piv}});
  // llega de frente, se gira delante del asiento, se deja caer en él y se mece
  const q=clamp01(t/RUN),p=ease(q),turn=ease((t-RUN)/TURN),k=ease((t-RUN-TURN)/SIT),u=Math.max(0,t-RUN-TURN-SIT+.1),A=.62*ease(u/2.2),ang=-Math.sin(u*W)*A,kick=.5-.5*Math.cos(u*W),amp=ease(u/.8);
  o.piv.rotation.x=ang;
  const rot=new THREE.Quaternion().setFromAxisAngle(X,ang),loc=new THREE.Vector3(0,mixn(0,YS,k)+Math.sin(k*Math.PI)*.08-2.18,mixn(mixn(Z0,Z1,p),ZS,k));
  M.position.copy(loc.applyQuaternion(rot)).add(new THREE.Vector3(0,2.18,0));
  M.quaternion.copy(rot).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1*amp*(1-2*kick),Math.PI*(1-turn),0)));up(m);
  const stride=(1-ease((t-RUN+.2)/.3))*(1-k),step=turn*(1-turn)*4,ph=p*15;
  for(const[n,off]of[['l',0],['r',Math.PI]]){const a=Math.sin(ph+off)*.55*stride+Math.sin(turn*9+off)*.25*step,bend=.45*Math.max(0,-Math.cos(ph+off))*stride;
    leg(m,n,mix([.1,-1,a],[.14,-.06,1],k),mix([.05,-1,a-bend],[0,-1+.3*kick*amp,.12+.85*kick*amp],k));
    arm(m,n,[.4,-1,-a*.7],[.25,-1,-a*.5+.2])}
  if(k>.05){up(m); // cada mano agarra su cuerda, a la altura del hombro
    for(const n of['l','r']){const sx=n==='l'?m.kk.sl:-m.kk.sl,U=m.kk.bones['upperarm'+n],sh=o.piv.worldToLocal(P3(U));
      const grab=o.piv.localToWorld(new THREE.Vector3(sx*RX*Math.sign(Math.cos(m.body.rotation.y)||1),Math.min(-.55,sh.y+.1),.02)),rest=P3(m.kk.bones['wrist'+n]);
      reach(m,n,rest.lerp(grab,ease((k-.05)/.7)),dir(m,[.3,-.7,-.6],sx))}}
}
function avion(m,t){
  const a=t*2.3-1.2,M=m.kk.model,head=Math.atan2(Math.cos(a)*1.7,-Math.sin(a)*1.0),go=ease(t/.5);
  M.position.set(Math.sin(a)*1.4*go,Math.abs(Math.sin(t*9))*.05,Math.cos(a)*1.0*go);M.rotation.set(0,head,0);up(m);
  const q=m.q;m.q=q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y,head));run(m,t*14,.8);m.q=q;
  const bank=.3+Math.sin(t*3)*.12,B=m.kk.bones,wx=Math.cos(head),wz=-Math.sin(head);
  for(const[s,d]of[['l',1],['r',-1]]){const sx=s==='l'?m.kk.sl:-m.kk.sl;for(const[b1,b2]of[['upperarm','lowerarm'],['lowerarm','wrist']]){point3(B[b1+s],B[b2+s],new THREE.Vector3(wx*sx,.1+bank*d*.9,wz*sx).normalize().applyQuaternion(m.q));B[b1+s].updateMatrixWorld(true)}}
}
function durum(m,t){
  const o=prop(m,'durum',G=>{const add=(geo,col,y,op)=>mesh(G,geo,col,0,y,0,op);
    add(Cy(.115,.1,.24),0xd9dee8,-.06,{shininess:120,specular:0xffffff});add(Cy(.122,.122,.05),0xd81b3c,0);add(Cy(.112,.114,.24),0xe9c07c,.18);
    for(let k=0;k<5;k++)add(Tor(.113,.006),0xb98446,.09+k*.045).rotation.x=Math.PI/2;
    for(let k=0;k<9;k++){const q=add(Sp(.042),[0x5da832,0xd8402c,0x8a4a22][k%3],.31+(k%2)*.02);q.position.x=Math.cos(k*2.4)*.065;q.position.z=Math.sin(k*2.4)*.065}return{}});
  const u1=ease((t-.4)/.5),bite=ease((t-1.8)/.4)*(1-ease((t-2.8)/.4));m.kk.model.position.y=t>3.2?Math.abs(Math.sin((t-3.2)*6))*.14:0;up(m);
  let a=mix([.5,-1,.2],[1,.35,.45],u1),b=mix([.15,-1,.5],[.55,1,.55],u1);a=mix(a,[.55,-.5,.8],bite);b=mix(b,[-.75,.6,.55],bite);arm(m,'l',a,b);arm(m,'r',[.45,-1,0],[.2,-1,.2]);
  up(m);o.G.position.copy(local(m,P3(m.kk.bones.wristl))).add(new THREE.Vector3(0,.14,.14));o.G.rotation.set(-bite*.4,0,mixn(-.22,.5,bite));
}
function selfie(m,t){
  const o=prop(m,'selfie',G=>{mesh(G,Box(.19,.32,.03),0x14141c,0,0,0);mesh(G,Box(.15,.27,.01),0x6be4ff,0,0,.022,{emissive:0x226688});return{flash:false}});
  const lean=ease((t-1.3)/.4),r=ease((t-1)/.5);m.kk.model.rotation.set(0,.12,-lean*.05);up(m);
  arm(m,'r',mix([.3,-1,0],[.55,.15,1],r),mix([.2,-1,0],[.2,.55,1],r));
  up(m);o.G.position.copy(local(m,P3(m.kk.bones.wristr))).add(new THREE.Vector3(0,.15,.06));o.G.rotation.y=.2;o.G.visible=t>1;
  if(t>2.6&&!o.flash&&window.sparkle&&m.root.parent){o.flash=true;const w=P3(o.G);sparkle(w.x,w.y,w.z,0xffffff,22)}
  if(t<2)o.flash=false;
}
function selfieMate(m,t,off){ // el compañero corre a meterse en la foto
  const M=m.kk.model,u=ease(t/1.1);M.position.set(off.x*u,0,off.z*u);M.rotation.set(0,mixn(-.6,-.1,u),ease((t-1.3)/.4)*.06);up(m);
  if(t<1.1&&Math.hypot(off.x,off.z)>.3)run(m,t*14,1);
  if(t>1.4)arm(m,'l',[1,.7,.3],[.3+Math.sin(t*9)*.15,1,.3]);
}
/* El pasito de Jamal: A B A (marcados) · b a (dos pequeños enlazados) · B A B · a b */
const BT=.353,BIG=2*BT,MINI=.45,HALF=3*BIG+2*MINI,MK=.68;
const STEPS=[[0,1],[1,1],[0,1],[1,0],[0,0],[1,1],[0,1],[1,1],[0,0],[1,0]].map(([a,big])=>({arm:a,amp:big?1:MK,dur:big?BIG:MINI}));
const stepAt=t=>{let h=((t%(HALF*2))+HALF*2)%(HALF*2),i=0;while(i<9&&h>=STEPS[i].dur-1e-6){h-=STEPS[i].dur;i++}return{cur:STEPS[i],prev:STEPS[(i+9)%10],f:clamp01(h/STEPS[i].dur)}};
const bez=(a,w,b,q)=>a.map((v,i)=>mix(mix(a[i],w[i],q),mix(w[i],b[i],q),q));
const UPP=[[.42,0,1],[-1,.43,.52]],DWN=[[.42,-1,-.05],[.2,-1,.15]],FIST=[[.36,-.85,.5],[-.3,.12,1]],VIA=[[.6,-.55,.8],[-.55,-.1,1]],LOW=[[.4,-.95,.3],[-.35,-.5,.8]],LOW2=[[.45,-.95,.4],[.1,-.45,.85]];
const side=e=>(e.arm?-1:1)*(e.amp<1?.3:1);
const lean=t=>{const{cur,prev,f}=stepAt(t);return mixn(side(prev),side(cur),ease(f/.75))};
function sleeves(m){if(m.fill)return;const skin=(m.kk.model.userData&&m.kk.model.userData.skin)||0xf8d9bd;m.fill=[];
  for(const n of['l','r']){const B=m.kk.bones['lowerarm'+n],j=new THREE.Mesh(Sp(1),new THREE.MeshPhongMaterial({color:skin,emissive:0x2a2018,shininess:8}));j.scale.setScalar(.062/B.getWorldScale(new THREE.Vector3()).x*(m.root.scale.x||1));B.add(j);m.fill.push(j)}}
// postura de un instante: brazos, piernas y peso
function frame(t){
  const{cur,prev,f}=stepAt(t),dip=.5+.5*Math.cos(t/BT*6.2832),d0=lean(t);
  const small=cur.amp<1,was=prev.amp<1,go=ease(f/(small?.55:.65)),back=ease(f/.85),beat=Math.sin(Math.PI*clamp01((f-.12)/.82)),
    settle=small?0:Math.sin(clamp01((f-.45)/.55)*Math.PI)*.16;
  const end=(e,i)=>e.amp<1?FIST:i===e.arm?UPP:DWN,out=[dip,d0];
  for(let i=0;i<2;i++){const lead=i===cur.arm,up0=!was&&i===prev.arm?1:0,up1=!small&&lead?1:0,q=mixn(up0,up1,up1>up0?go:back);
    const from=end(prev,i),to=end(cur,i),via=to===UPP?VIA:to===FIST&&from===UPP?LOW2:to===DWN||from===UPP?LOW:FIST;
    let p=from===to?to:bez(from,via,to,to===DWN?back:go);
    if(small){const d=(lead?1:-1)*beat;p=[p[0],[p[1][0]-.08*d,p[1][1]+.3*d,p[1][2]]]}
    else if(lead)p=[[p[0][0],p[0][1]+settle*.5,p[0][2]],[p[1][0]+settle*.4,p[1][1]-settle,p[1][2]]];
    const l=q*(.82+.18*dip)+(small&&lead?.14*beat:0),bend=.16*dip*(1-l);
    out.push(...p[0],...p[1],q,.22-.3*l,-1+.35*l,.1+1.2*l+bend,.02-.18*l,-1,-.08-.55*l-bend)}
  return out;
}
// media de varios instantes muy juntos: quita los tirones entre pasos sin cambiar el ritmo
const smoothed=(t,shift)=>{const W=[1,2,3,2,1];let out;W.forEach((w,k)=>{const v=frame(t+shift+(k-2)*.018);out=out?out.map((x,i)=>x+v[i]*w):v.map(x=>x*w)});return out.map(x=>x/9)};
function jamal(m,t){
  sleeves(m);const B=m.kk.bones,M=m.kk.model,sl=m.kk.sl,a=smoothed(t,.008),fo=smoothed(t,-.028),lag=lean(t-.11); // el antebrazo llega un pelín después que el brazo
  const dip=a[0],d0=a[1];
  M.position.set(d0*.065*sl,-.05*dip,0);M.rotation.set(.04+.035*dip,d0*.2*sl,-d0*.065*sl);up(m);
  ['l','r'].forEach((n,i)=>{const o=2+i*13,v=k=>[a[o+k],a[o+k+1],a[o+k+2]],q=a[o+6];
    const ua=B['upperarm'+n],sh=P3(ua).add(new THREE.Vector3(0,0,.07*q*(m.root.scale.z||1)).applyQuaternion(m.q));ua.parent.worldToLocal(sh);ua.position.copy(sh);ua.updateMatrixWorld(true);
    arm(m,n,v(0),[fo[o+3],fo[o+4],fo[o+5]]);B['lowerarm'+n].scale.multiplyScalar(1+.08*q);
    leg(m,n,v(7),v(10))});
  if(B.head){B.head.rotation.z+=lag*.15*sl;B.head.rotation.y-=lag*.12*sl;B.head.rotation.x+=.09*smoothed(t,-.05)[0]}up(m);
}
/* Golpes de pecho (solo el gorila): se planta, tamborilea con los dos puños y acaba rugiendo con los brazos en alto */
function pecho(m,t){
  const M=m.kk.model,B=m.kk.bones,foot=()=>Math.min(P3(B.footl).y,P3(B.footr).y),floor=foot();
  const set=ease(t/.35),roar=ease((t-2.5)/.3),drum=set*(1-roar),beat=Math.max(0,t-.45)*5.5,side=Math.floor(beat)%2,hit=Math.pow(Math.sin((beat%1)*Math.PI),.7);
  M.rotation.set(-.12*set-.05*roar*set,0,0);up(m);
  // el torso acompaña: gira hacia el puño que golpea, con la cabeza casi quieta y sin mover los pies
  const sway=t>.45?Math.sin(beat*Math.PI)*drum:0,turn=(bone,y,z)=>{if(!bone)return;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y,z)).multiply(bone.getWorldQuaternion(new THREE.Quaternion()));setWorld(bone,q)};
  turn(B.spine,-m.kk.sl*sway*.34,m.kk.sl*sway*.2);turn(B.head,m.kk.sl*sway*.26,-m.kk.sl*sway*.15);
  for(const[n,i]of[['l',0],['r',1]]){
    leg(m,n,mix([.1,-1,0],[.45,-.85,.35],set),mix([.05,-1,0],[0,-1,-.3],set));
    const on=i===side&&t>.45?hit:0; // el puño que toca se pega al pecho; el otro se prepara
    let u=mix([.45,-1,.05],mix([1,-.15,.4],[.9,-.55,.14],on),set),l=mix([.45,-1,.05],mix([.3,.55,1],[-.72,.42,.7],on),set);
    u=mix(u,[1,.3,.1],roar);l=mix(l,[.3,1,.15],roar);arm(m,n,u,l)}
  if(B.head){B.head.rotation.x+=-.12*drum-.42*roar+roar*Math.sin(t*38)*.04}
  up(m);M.position.y-=(foot()-floor)/(m.root.scale.y||1);up(m);
}
/* La flauta: toca una flauta que no existe mientras va picando el suelo con los pies */
let noteTex;
function flauta(m,t){
  if(!noteTex)noteTex=['♪','♫'].map(ch=>{const c=canvas(64,64),g=c.getContext('2d');g.font='900 52px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#14213d';g.strokeText(ch,32,34);g.fillStyle='#ffd34d';g.fillText(ch,32,34);return new THREE.CanvasTexture(c)});
  const o=prop(m,'flauta',G=>({notes:Array.from({length:6},(_,i)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:noteTex[i%2],transparent:true,depthWrite:false}));G.add(q);return q})}));
  const M=m.kk.model,B=m.kk.bones,sl=m.kk.sl,set=ease(t/.45),beat=Math.max(0,t-.4)*3.4,n0=Math.floor(beat),f=beat-n0,odd=n0%2,
    kick=set*Math.sin(Math.min(1,f*1.25)*Math.PI),sway=set*Math.sin(beat*Math.PI),hop=set*Math.abs(Math.sin(beat*Math.PI))*.11,foot=()=>Math.min(P3(B.footl).y,P3(B.footr).y),floor=foot();
  M.rotation.set(.04*set,sway*.22-.12*set*sl,-sway*.07);up(m);
  for(const[n,i]of[['l',0],['r',1]]){const on=i===odd?kick:0,heel=n0%4>1; // dos puntas delante, dos talones atrás
    leg(m,n,mix([.12,-1,0],heel?[.8,-.6,-.15]:[.35,-.5,.85],on),mix([.09,-1,0],heel?[-.3,-.35,-.9]:[.12,-1,.55],on))}
  up(m);M.position.y-=(foot()-floor)/(m.root.scale.y||1);M.position.y+=hop;up(m);
  const ape=m.kk.wide; // el gorila la toca como siempre: hacia un lado
  if(B.head){B.head.rotation.z+=ape?sl*(.16*set+sway*.1):sl*sway*.07;B.head.rotation.x+=(ape?.1:.12)*set+.04*Math.sin(beat*Math.PI*2)*set;B.head.updateMatrixWorld(true)}
  // la flauta sale de la boca hacia el frente: una mano cerca y la otra más adelante y algo más baja, con los dedos moviéndose
  const mouth=P3(B.head),k=m.root.scale.y||1,at=(x,y,z)=>mouth.clone().add(new THREE.Vector3(-x*sl,y,z).multiplyScalar(k).applyQuaternion(M.quaternion).applyQuaternion(m.q));
  const tap=v=>Math.sin(t*19+v)*.014*set;
  for(const[n,x,y,z,ph]of ape?[['l',.08,.08,.4,0],['r',.3,.05,.34,2]]:[['l',-.045,.07,.38,0],['r',.045,-.03,.5,2]]){
    arm(m,n,[.45,-1,0],[.3,-1,.1]);up(m);const rest=P3(B['wrist'+n]);reach(m,n,rest.lerp(at(x,y+tap(ph),z),set),dir(m,ape?[.75,-.65,.05]:[.8,-.6,0],n==='l'?sl:-sl))}
  o.notes.forEach((q,i)=>{const age=((t-.7-i*.28)%1.68+1.68)%1.68/1.68,show=t>.7+i*.28;q.visible=show;if(!show)return;
    const w=ape?at(.42+age*.55,.12+age*.65,.2):at((i%2?1:-1)*age*.22,.02+age*.6,.6+age*.45);q.position.copy(local(m,w));q.position.x+=Math.sin(age*9+i)*.07;q.scale.setScalar(.17+.05*Math.sin(age*3.14));q.material.opacity=Math.min(1,age*6)*(1-age*age)});
}
const ANIM=[null,columpiazo,avion,durum,selfie,null,jamal,pecho,flauta];
// deja el personaje como estaba antes de celebrar
function stop(m){
  if(!m.celOn)return;m.celOn=false;drop(m);if(m.fill){for(const j of m.fill)j.parent&&j.parent.remove(j);m.fill=null}
  if(m.celKK){restore(m.celKK);m.celKK=null}
}
// prepara el muñeco (postura de reposo, brazos abajo) para animarlo en este fotograma
function begin(m){
  const kk=m.kk;if(m.celKK&&m.celKK!==kk){stop(m)}
  restore(kk);m.celOn=true;m.celKK=kk;kk.model.position.set(0,0,0);up(m);
  m.q=m.body.getWorldQuaternion(new THREE.Quaternion());
  if(!kk.sl){const v=P3(kk.bones.wristl);kk.sl=Math.sign(kk.model.worldToLocal(v).x)||1}
  for(const[k,s]of[['l',1],['r',-1]]){const x=s*(kk.wide?.55:.45)*(kk.sl),d=new THREE.Vector3(x,-1,.05).normalize().applyQuaternion(m.q),B=kk.bones;
    point3(B['upperarm'+k],B['lowerarm'+k],d);point3(B['lowerarm'+k],B['wrist'+k],d)}
}
function play(m,ce,t){if(!ANIM[ce]||!m.kk)return;begin(m);ANIM[ce](m,Math.max(0,t))}
/* En el partido no aparece ningún columpio: llega corriendo a uno de los del parque, se sienta y se mece */
function parque(m,i,t){
  const mate=(S.cel||[])[i^1]===1,z=S.p[i].z,n=mate?(z<S.p[i^1].z||z===S.p[i^1].z&&i<(i^1)?0:1):(z<0?0:1),side=(i>>1)?1:-1;
  begin(m);up(m);const M=m.kk.model,home=m.q.clone(),k=m.root.scale.y||1;
  const seat=(a,y)=>new THREE.Vector3((BAR-SEAT-y)*Math.sin(a),BAR-(BAR-SEAT-y)*Math.cos(a),SWZ[n]);
  const from=m.root.position.clone().setY(0),front=new THREE.Vector3(side*.5,0,SWZ[n]),dist=from.distanceTo(front);
  const RUN=Math.max(.6,Math.min(1.5,dist/3.2)),TURN=.3,SIT=.45,q=clamp01(t/RUN),sit=ease((t-RUN-TURN)/SIT),u=Math.max(0,t-RUN-TURN-SIT+.1),
    A=.5*ease(u/1.6),ang=Math.sin(u*2.9)*A*side,kick=.5-.5*Math.cos(u*2.9),amp=ease(u/.8);
  const d=front.clone().sub(from),run_=Math.atan2(d.x,d.z),face=Math.atan2(side,0);let turn=face-run_;turn=Math.atan2(Math.sin(turn),Math.cos(turn));
  const yaw=run_+turn*ease((t-RUN)/TURN);
  // sentado: el asiento está en el aire, así que el muñeco baja su propia cadera hasta él
  const sitPos=seat(ang,.035).add(new THREE.Vector3(Math.sin(ang)*.3*k,-Math.cos(ang)*.3*k,0));
  const pos=from.clone().lerp(front,ease(q)*.3+q*.7).lerp(sitPos,sit);pos.y+=Math.sin(sit*Math.PI)*.1;
  const world=new THREE.Quaternion().setFromAxisAngle(Z,ang*sit).multiply(new THREE.Quaternion().setFromAxisAngle(Y,yaw))
    .multiply(new THREE.Quaternion().setFromAxisAngle(X,-.1*amp*(1-2*kick)));
  M.position.copy(local(m,pos));M.quaternion.copy(home.clone().invert().multiply(world));up(m);
  m.q=new THREE.Quaternion().setFromAxisAngle(Y,yaw);
  const stride=1-ease((t-RUN+.15)/.25),ph=t*14;
  for(const[s,off]of[['l',0],['r',Math.PI]]){const a=Math.sin(ph+off)*.75*stride,bend=.5*Math.max(0,-Math.cos(ph+off))*stride;
    leg(m,s,mix([.1,-1,a],[.14,-.06,1],sit),mix([.05,-1,a-bend],[0,-1+.3*kick*amp,.12+.85*kick*amp],sit));
    arm(m,s,[.4,-1,-a*.8],[.25,-1,-a*.6+.25])}
  if(sit>.05){up(m);const ropes=['l','r'].map(s=>{const sh=P3(m.kk.bones['upperarm'+s]);return{s,z:sh.z}}).sort((a,b)=>a.z-b.z);
    ropes.forEach((o,j)=>{const sx=o.s==='l'?m.kk.sl:-m.kk.sl,L=BAR-SEAT-.45*k,grab=new THREE.Vector3(L*Math.sin(ang),BAR-L*Math.cos(ang),SWZ[n]+(j?.28:-.28)),rest=P3(m.kk.bones['wrist'+o.s]);
      reach(m,o.s,rest.lerp(grab,ease((sit-.05)/.7)),dir(m,[.3,-.7,-.6],sx))})}
  m.q=home;const at=m.root.worldToLocal(pos.clone());if(m.tag)m.tag.position.set(at.x,at.y*sit,at.z);
  if(seats[n])seats[n].rotation.z=sit>.5?ang:S.sw[n].a;
}
// en el partido: cada ganador con la suya; con el selfie, el compañero sin celebración posa a su lado
function game(m,i,ce,mateCe){
  if(ce===1)return seats.length?parque(m,i,Math.max(0,S.t-.3)):stop(m);
  if(ce)return play(m,ce,S.t-.3);
  if(mateCe===4){const a=S.p[i],b=S.p[i^1],c=camera.position,dx=c.x-b.x,dz=c.z-b.z,l=Math.hypot(dx,dz)||1,
      w=new THREE.Vector3(b.x+dz/l*.85,a.y,b.z-dx/l*.85);
    begin(m);up(m);const off=m.body.worldToLocal(w);off.y=0;selfieMate(m,Math.max(0,S.t-.3),off);return}
  stop(m);
}

/* ---------- tienda, «Tu jugador» y carnet ---------- */
const $=id=>document.getElementById(id);
const style=document.createElement('style');
style.textContent=`[data-name=shop] .shop,#gest,#comp,#chand,#equip{display:flex;flex-direction:column;gap:8px;width:100%;box-sizing:border-box}[data-name=shop] .shop{padding:0 10px}
#chartabs{grid-template-columns:repeat(3,1fr)!important}#chartabs button{font-size:12px!important;padding:8px 2px!important}#gest,#comp,#chand,#equip{display:none!important}
[data-name=char].showgest #gest,[data-name=char].showcomp #comp,[data-name=char].showchand #chand,[data-name=char].showequip #equip{display:flex!important}
[data-name=char].showgest .split>.panel:not(#me)>:not(#gest):not(.big),[data-name=char].showgest #me,[data-name=char].showcomp .split>.panel:not(#me)>:not(#comp):not(.big),[data-name=char].showcomp #me,[data-name=char].showchand .split>.panel:not(#me)>:not(#chand):not(.big),[data-name=char].showchand #me,[data-name=char].showequip .split>.panel:not(#me)>:not(#equip):not(.big),[data-name=char].showequip #me{display:none!important}
.tabs4{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.tabs4 button,.slots button{margin:0;padding:7px 2px;min-height:0;font:800 12px system-ui;border-radius:12px;background:#0b1538cc;color:#fff;box-shadow:none;border:2px solid #ffffff33}
.tabs4 button.on{background:#ffd21a;color:#14213d;border-color:#10131f}
.stagebox{position:relative;flex:none;border:3px solid #10131f;border-radius:18px;overflow:hidden;background:linear-gradient(#3d83d8,#8cc4f4 45%,#d6e9fb 75%);height:min(30vh,260px)}
.stagebox canvas{display:block;position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;z-index:0;transform:none!important}
.stagebox .carnetmini{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#101a3a}
.carnetmini img{width:150px;height:150px}
.items{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.items button{margin:0;padding:8px 6px;min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:14px;background:#0b1538e6;color:#fff;border:3px solid var(--c);box-shadow:none;font:800 13px/1.15 system-ui}
.items button small{color:var(--c);font:900 10px system-ui;text-transform:uppercase;letter-spacing:.5px}.items button i{font-style:normal;font:900 10px system-ui;color:#7dff9a}.items button em{font-style:normal;font:700 10px system-ui;color:#aab8e8}.items button.on{background:#1f4fae}
.items img{width:50px;height:50px;border-radius:8px;object-fit:cover}.items .dot{width:36px;height:36px;border-radius:50%}
.look{position:sticky;top:0;z-index:6;display:flex;flex-direction:column;gap:6px;padding:0 0 6px;background:#152a66;border-radius:18px;box-shadow:0 8px 10px -6px #000a}
.look .stagebox{height:min(27vh,230px)}.look .pinfo{padding:8px 10px}.look .pinfo p{margin:2px 0 6px}.look .pact button{padding:9px}.look .tabs4 button,.look .slots button{min-height:0}
.stagebox.flat{height:auto;border:0;background:none;overflow:visible}.stagebox .demo{position:relative;border:3px solid #10131f;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 60%,#33508f,#0b1538)}
.stagebox .demo canvas{display:block;position:static!important;width:100%!important;height:auto!important;aspect-ratio:32/15}.stagebox .demo b{position:absolute;left:10px;bottom:7px;font:900 12px system-ui;color:#fff;text-shadow:0 1px 3px #000}
.shop header{justify-content:space-between;margin:0}#wallet{background:#0b1538;border:3px solid #10131f;border-radius:20px;padding:5px 14px;color:#ffd34d;font:900 15px system-ui}
#demo{margin:0;padding:6px;min-height:0;border-radius:12px;border:2px dashed #ffffff55;background:#0003;box-shadow:none;color:#dfe7ff;font:800 11px system-ui}
#hot{display:flex;align-items:center;gap:10px;margin:0;padding:8px 12px 8px 8px;border-radius:18px;border:3px solid #10131f;background:linear-gradient(110deg,#ffd34d,#ff8a2a);color:#14213d;text-align:left;font:italic 900 19px system-ui;box-shadow:0 5px 0 #0006}
#hot[hidden]{display:none}#hot span+span{flex:1}#hot small{display:block;font:900 10px system-ui;font-style:normal;text-transform:uppercase}#hot em{font:900 12px system-ui}#hotart{width:56px;height:56px;flex:none;border-radius:14px;background:#14213d;overflow:hidden}#hotart img{width:100%;height:100%}
.cats{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.cats button{margin:0;padding:6px 0;min-height:0;border-radius:12px;border:2px solid #ffffff33;background:#0b1538cc;box-shadow:none;color:#fff;font:800 11px system-ui;display:flex;flex-direction:column;align-items:center}
.cats i{font-style:normal;font-size:18px;line-height:1.3}.cats button.on{background:#ffd21a;color:#14213d;border-color:#10131f}
.pinfo{background:#0b1538e6;border-radius:18px;padding:10px 12px;text-align:left}.pinfo>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:8px}.pinfo #pname{font:italic 900 19px system-ui;color:#fff}
#prar{padding:2px 8px;border-radius:9px;color:#14213d;font:900 10px system-ui;text-transform:uppercase;white-space:nowrap}.pinfo p{margin:4px 0 8px;font:700 12px system-ui;color:#c6d2ff}
.pact button{width:100%;margin:0;padding:12px;min-height:0;border-radius:14px;border:3px solid #10131f;background:linear-gradient(#5fe06a,#2bab46);color:#fff;font:900 16px system-ui;box-shadow:0 4px 0 #0006}.pact button.soft{background:#2b3a70}
.pact.slots3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pact.slots3 button{padding:8px 2px;font-size:12px}.pact.slots3 small{display:block;font:800 9px system-ui;opacity:.85;text-transform:uppercase}
.prods{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.prod{margin:0;padding:7px;min-height:0;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:16px;border:3px solid transparent;background:#0b1538e6;box-shadow:0 4px 0 #0006;color:#fff;font:800 13px/1.15 system-ui}
.prod.on{border-color:#fff}.prod>small{color:var(--c);font:900 10px system-ui;text-transform:uppercase;letter-spacing:.5px}
.art{display:flex;align-items:center;justify-content:center;width:100%;height:92px;border-radius:12px;border-bottom:4px solid var(--c);background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 45%,#1d2d66),#101a3a)}.art img{height:100%;max-width:100%;object-fit:contain}.art .dot{width:64px;height:64px}
.tag{padding:3px 10px;border-radius:10px;background:#ffd34d;color:#14213d;font:900 12px system-ui}.tag.own{background:#ffffff1f;color:#c6d2ff}.tag.eq{background:#2bab46;color:#fff}
#buy{position:fixed;inset:0;z-index:200;display:flex;align-items:flex-end;justify-content:center;background:#000a;font-family:system-ui;text-align:center}
#buy .paper{position:relative;overflow:hidden;width:min(100%,440px);padding:16px 18px calc(18px + env(safe-area-inset-bottom));border-radius:24px 24px 0 0;background:#14235c;color:#fff;animation:up .25s ease-out}@keyframes up{from{transform:translateY(100%)}}
#buy .art{width:150px;height:130px;margin:6px auto}#buy h3{margin:4px 0;font:italic 900 24px system-ui}#buy small{font:900 11px system-ui;text-transform:uppercase}
#buy dl{display:grid;grid-template-columns:1fr auto;gap:4px;margin:10px 0;padding:10px 14px;border-radius:14px;background:#0004;text-align:left;font:800 14px system-ui}#buy dd{margin:0;text-align:right;color:#ffd34d}
#buy .acts{display:flex;flex-direction:column;gap:8px;margin-top:10px}#buy button{margin:0;padding:13px;min-height:0;border-radius:14px;border:3px solid #10131f;background:linear-gradient(#5fe06a,#2bab46);color:#fff;font:900 16px system-ui}#buy button.soft{background:#2b3a70}#buy button.no{background:#667}
#buy.epic{align-items:center;background:radial-gradient(circle at 50% 38%,#24357a,#060a1c 72%);animation:velo .25s both;overflow:hidden}
#buy.epic .paper{background:none;overflow:visible;animation:none;border-radius:0}
#buy.epic .premio{position:relative;z-index:2;width:190px;height:190px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#fff6,var(--c) 45%,#0000 72%);animation:carga .75s ease-in both,sale .6s .75s cubic-bezier(.2,1.8,.4,1) forwards}
#buy.epic .premio .art{width:150px;height:140px;margin:0;display:grid;place-items:center;background:none;border:0}#buy.epic .premio img,#buy.epic .premio .dot{width:150px;height:140px;object-fit:contain}
@keyframes carga{0%{transform:scale(.2)}30%{transform:scale(.62) rotate(-7deg)}45%{transform:scale(.6) rotate(7deg)}60%{transform:scale(.66) rotate(-10deg)}75%{transform:scale(.64) rotate(10deg)}100%{transform:scale(.5) rotate(0)}}@keyframes sale{from{transform:scale(.5)}to{transform:scale(1.12)}}
#buy.epic .rayos{position:absolute;left:50%;top:95px;width:900px;height:900px;margin:-450px;background:repeating-conic-gradient(var(--c) 0 7deg,#0000 7deg 24deg);-webkit-mask:radial-gradient(circle,#000 8%,#0000 62%);mask:radial-gradient(circle,#000 8%,#0000 62%);opacity:0;animation:aparece .4s .75s forwards,gira 14s linear infinite}
@keyframes aparece{to{opacity:.6}}@keyframes gira{to{transform:rotate(360deg)}}
#buy.epic .onda{position:absolute;left:50%;top:111px;width:60px;height:60px;margin:-30px;border-radius:50%;border:8px solid #fff;opacity:0;animation:onda .7s .75s ease-out}@keyframes onda{0%{opacity:1;transform:scale(.6)}100%{opacity:0;transform:scale(11)}}
#buy.epic .estallido{position:absolute;left:50%;top:111px;z-index:3;pointer-events:none}#buy.epic .estallido i{position:absolute;width:9px;height:15px;border-radius:2px;opacity:0;animation:estalla 1.7s cubic-bezier(.15,.7,.4,1) forwards}
@keyframes estalla{0%{opacity:1;transform:none}70%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r))}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 160px)) rotate(var(--r))}}
#buy.epic h3{font-size:40px;color:#ffd34d;text-shadow:0 4px 0 #10131f;animation:sello .45s .95s cubic-bezier(.2,1.6,.4,1) both}@keyframes sello{from{opacity:0;transform:scale(3)}}
#buy.epic p{animation:sube .4s 1.15s both}#buy.epic .acts{animation:sube .4s 1.4s both}@keyframes sube{from{opacity:0;transform:translateY(20px)}}
.confetti i{position:absolute;top:-12px;width:8px;height:14px;animation:fall 1.6s ease-in forwards}@keyframes fall{to{transform:translateY(420px) rotate(540deg);opacity:0}}
.items img{width:64px!important;height:64px!important}
.shopnote{margin:0;color:#dfe7ff;font:700 12px system-ui;text-align:center}
.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.slots button{display:flex;flex-direction:column;gap:2px;align-items:center;min-height:52px;justify-content:center}.slots small{font:900 9px system-ui;text-transform:uppercase;color:#9fb0ee}.slots button.on{border-color:#ffd21a;background:#1f4fae}.slots button:disabled{opacity:.55}
#cedit{margin-top:10px}#cedit[hidden]{display:none}#ficha #cedit button{width:auto;margin:0;box-shadow:none}
#cedit .ctabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#ficha #cedit .ctabs button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 0;border:3px solid #10131f;border-radius:16px;background:linear-gradient(#2c418a,#1b2b63);color:#fff;font:900 12px system-ui;box-shadow:0 4px 0 #0007}
#cedit .ctabs i{font-style:normal;font-size:20px}#ficha #cedit .ctabs button.on{background:linear-gradient(#ffdc3d,#ffa71a);color:#14213d;transform:translateY(2px);box-shadow:0 2px 0 #0007}
#cedit .panelc{margin-top:8px;padding:10px;border-radius:18px;border:3px solid #10131f;background:linear-gradient(#1b2d6e,#101a42);max-height:38vh;overflow:auto;animation:sheet .25s ease-out}@keyframes sheet{from{transform:translateY(24px);opacity:0}}
#cedit h4{margin:4px 0 8px;color:#ffd21a;font:900 11px system-ui;text-transform:uppercase;letter-spacing:1px}
#cedit .round{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}#ficha #cedit .lg{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px;border:3px solid transparent;border-radius:16px;background:#0005;color:#fff;font:800 11px system-ui}
#cedit .lg img{width:58px;height:58px}#cedit .lg small{font:700 9px system-ui;color:var(--c)}#ficha #cedit .lg.on{border-color:#ffd21a;background:#2a47a0}
#cedit .cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}#ficha #cedit .bgt{display:flex;flex-direction:column;gap:3px;padding:6px;border:3px solid transparent;border-radius:16px;background:#0005;color:#fff;font:800 12px/1.2 system-ui}
#cedit .mini{display:block;width:100%;aspect-ratio:856/540;border-radius:10px;border-bottom:4px solid var(--c);background:linear-gradient(160deg,#fdf8ea,#e4edfb);background-size:cover;position:relative}
#cedit .mini u{position:absolute;left:10%;top:16%;width:52%;height:9%;border-radius:4px;background:#8894c088}#cedit .mini u+u{top:34%;width:34%}#cedit .bgt small{font:700 9px system-ui;color:var(--c)}#ficha #cedit .bgt.on{border-color:#ffd21a;background:#2a47a0}
#cedit .list{display:flex;flex-direction:column;gap:6px}#ficha #cedit .tit{display:grid;grid-template-columns:1fr auto;align-items:center;gap:3px 8px;padding:8px 10px;border:3px solid transparent;border-radius:14px;background:#0006;color:#fff;text-align:left;font:800 12px system-ui}
#cedit .pill{justify-self:start;padding:3px 10px;border-radius:20px;background:var(--c);color:#14213d;font:900 12px system-ui;text-transform:uppercase}#cedit .tit small{grid-column:1;color:#c6d2ff;font:700 11px system-ui}#cedit .tit em{grid-column:2;grid-row:1/3;font:900 11px system-ui;font-style:normal;color:#7dff9a}
#cedit .tit .bar{grid-column:1/-1;height:6px;border-radius:4px;background:#ffffff1f;overflow:hidden}#cedit .tit .bar i{display:block;height:100%;background:var(--c)}#cedit .tit.locked .pill{background:#59628a;color:#e6eaff}#cedit .tit.locked em{grid-row:1;color:#c6d2ff}#ficha #cedit .tit.on{border-color:#ffd21a;background:#2a47a0}
.newtitle{position:fixed;z-index:300;left:50%;top:calc(env(safe-area-inset-top) + 90px);transform:translateX(-50%);width:max-content;max-width:90vw;padding:10px 18px;border-radius:30px;border:3px solid #10131f;background:linear-gradient(#ffdc3d,#ffa71a);color:#14213d;font:900 14px system-ui;text-align:center;box-shadow:0 8px 20px #0008;animation:newt 4.2s both}
@keyframes newt{0%{opacity:0;transform:translate(-50%,-30px) scale(.8)}8%,88%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-20px)}}
.vslook{display:flex;justify-content:center;gap:8px;margin-top:6px}.vslook figure{margin:0;width:46%;padding:6px 2px;border-radius:12px;background:#0006 center/cover;text-align:center}.vslook img{width:44px;height:44px}.vslook figcaption{font:900 9px system-ui;color:#ffd34d;text-transform:uppercase;text-shadow:0 1px 2px #000}`;
document.head.append(style);
const logoNow=()=>{try{const n=+localStorage.getItem(LOGOKEY)||0;return n===6&&!apeMine()?0:n}catch(e){return 0}};
const synced=()=>{if(window.cuenta&&cuenta.refresh)cuenta.refresh()};
function equip(k,v){
  if(k==='lg'){try{localStorage.setItem(LOGOKEY,v)}catch(e){}}
  else{put_(k,v);if(k==='as'&&v)localStorage.removeItem('voley-aurasaque');if(k==='aa'&&v)localStorage.removeItem('voley-auraataque')}
  synced();
}
// una ficha elegible
function item(name,rar,on,click,extra,pic){
  const b=document.createElement('button');b.type='button';b.style.setProperty('--c',RAR[rar][1]);b.className=on?'on':'';b.setAttribute('aria-pressed',on);
  b.innerHTML=`<small>${RAR[rar][0]}</small><span>${name}</span>${extra?`<em>${extra}</em>`:''}${on?'<i>✓ PUESTO</i>':''}`;b.onclick=click;
  if(pic)b.prepend(pic);return b;
}
const pic=fill=>{const i=document.createElement('img');i.alt='';fill(i);return i};
const dot=(c,strong)=>{const d=document.createElement('span');d.className='dot';d.style.background=`radial-gradient(circle,#fff 0 18%,${c} ${strong?55:40}%,${c}00 72%)`;return d};

/* vista previa 3D (la misma en la tienda y en «Tu jugador»). Las auras usan la de «Tu jugador» (cuenta.js).
   Las celebraciones de siempre las hace un muñeco guía con su propia copia del personaje, y las de la tienda otra
   copia: así ninguna hereda la postura de la anterior */
let view=null,raf=0,want=null,shotTimer=0; // want: {box, mode:'gest'|'crown'|'aura'|'frame', id, kind}
const shots={};
function scenery(){
  const G=new THREE.Group(),flat=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});
  const tex=(size,draw)=>{const c=canvas(size,size);draw(c.getContext('2d'),size);return new THREE.CanvasTexture(c)};
  const at=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);G.add(m);return m};
  const ground=at(new THREE.CircleGeometry(40,64),flat(0x6fb45a),0,-.02,0);ground.rotation.x=-Math.PI/2;
  // la pista redonda: baldosa de caucho con aros y un foco de luz en el centro
  const court=at(new THREE.CircleGeometry(3.6,72),new THREE.MeshLambertMaterial({map:tex(512,(g,S)=>{const h=S/2,gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,'#e88a68');gr.addColorStop(.55,'#cf6d50');gr.addColorStop(1,'#a84f3a');g.fillStyle=gr;g.fillRect(0,0,S,S);
    g.strokeStyle='#ffffff14';g.lineWidth=2;for(let k=0;k<=S;k+=32){g.beginPath();g.moveTo(k,0);g.lineTo(k,S);g.moveTo(0,k);g.lineTo(S,k);g.stroke()}
    for(const[r,w,c]of[[.3,6,'#ffffffb0'],[.56,3,'#ffffff55'],[.965,16,'#fff4e0']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(h,h,h*r,0,7);g.stroke()}})}),0,-.01,0);court.rotation.x=-Math.PI/2;
  const shade=at(new THREE.PlaneGeometry(1.5,1.1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,(g,S)=>{const gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'#0008');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,S,S)})}),0,0,0);shade.rotation.x=-Math.PI/2;G.userData.shade=shade;
  // valla, arbustos, árboles y lomas
  const wood=flat(0xf2e3c2);for(let x=-9;x<=9;x+=.45)at(new THREE.BoxGeometry(.09,.55,.05),wood,x,.27,-4.6);for(const y of[.18,.42])at(new THREE.BoxGeometry(18,.06,.04),wood,0,y,-4.62);
  const ball=new THREE.SphereGeometry(1,14,10),greens=[0x4f9a45,0x3f8a4a,0x63ad4c].map(c=>flat(c)),trunk=flat(0x7a5236);
  for(let k=0;k<13;k++){const x=-9+k*1.5+rnd(k)*.7;at(ball,greens[k%3],x,.2,-5.1,.5+rnd(k+3)*.25,.35,.35)}
  [[-6,-7,1.15],[-3.4,-8.2,.9],[-1.2,-9.5,1],[2.2,-8.6,1.1],[4.3,-6.8,.95],[7,-8,1.2],[-8.6,-9,1],[9.5,-10,1]].forEach(([x,z,k],i)=>{at(new THREE.CylinderGeometry(.09,.13,1.1,8),trunk,x,.55*k,z,k,k,k);
    at(ball,greens[i%3],x,1.45*k,z,.75*k,.7*k,.7*k);at(ball,greens[(i+1)%3],x+.4*k,1.2*k,z+.1,.48*k,.45*k,.45*k);at(ball,greens[(i+2)%3],x-.38*k,1.25*k,z+.1,.5*k,.47*k,.47*k)});
  for(const[x,z,w,h]of[[-10,-17,9,2.6],[1,-19,11,3.2],[12,-16,8,2.3]])at(ball,flat(0x7fae8e),x,-.3,z,w,h,3);
  // farolas
  const post=flat(0x3a4a66),lamp=new THREE.MeshBasicMaterial({color:0xfff0b0});for(const x of[-3.7,3.7]){at(new THREE.CylinderGeometry(.04,.05,2.1,8),post,x,1.05,-3.6);at(ball,lamp,x,2.15,-3.6,.14,.14,.14)}
  // nubes
  const white=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,fog:false});
  for(const[x,y,k]of[[-6,5.6,1.1],[3.5,6.6,.8],[9,4.8,.9]])for(const[dx,dy,r]of[[0,0,.7],[.65,-.1,.5],[-.65,-.12,.45],[.2,.28,.48]])at(ball,white,x+dx*k,y+dy*k,-18,r*k,r*.62*k,r*.3*k);
  return G;
}
function stage(){
  if(view)return view;
  const c=canvas(10,10),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x667799,.95));const l=new THREE.DirectionalLight(0xffffff,.55);l.position.set(2,4,4);sc.add(l);
  // cielo (el fondo de la caja), pista y un parque a lo lejos que se va difuminando: da profundidad sin distraer
  const floor=scenery();sc.add(floor);sc.fog=new THREE.Fog(0xd6e9fb,8,24);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);sc.add(root);
  const doll=man(0,[0xe4483d,0xf1c29b,0x6b4226]);doll.arrow.visible=false;sc.add(doll.root);
  return view={c,r,sc,floor,m:{root,body,kk:null},doll,key:'',sel:'',ready:false,cam:new THREE.PerspectiveCamera(33,1,.1,40),t0:performance.now(),at:0};
}
function load(v){
  let l=cleanLook(myLook(),0);if(want.mode==='crown'){l.eq={...l.eq};if(want.id)l.eq.co=want.id;else delete l.eq.co}
  const wearing=want.mode==='suit'||want.mode==='kit'||want.mode==='knee';
  if(wearing){const k=want.mode==='suit'?'ch':want.mode==='knee'?'kn':'kt';l.eq={...l.eq};if(want.id)l.eq[k]=want.id;else delete l.eq[k];if(!KITS[l.c]||KITS[l.c].bone)l={c:0,eq:l.eq}} // en el gorila o una calavera no se vería
  const look={...l,casual:want.mode==='suit'||want.mode!=='kit'&&want.mode!=='knee'&&$('court').value!=='hall'},key=JSON.stringify({...look,eq:['co','ch','kt','kn'].map(k=>(look.eq||{})[k]||0)});if(v.key===key||!window.THREE||!ramp)return;
  v.key=key;v.ready=false;
  makeModel(look,kk=>{if(v.key!==key)return;makeModel(look,kk2=>{if(v.key!==key)return;
    const m=v.m;stop(m);if(m.kk)m.body.remove(m.kk.model);m.kk=kk;m.body.add(kk.model);putModel(v.doll,kk2);v.ready=true;v.sel=''})});
}
// postura del muñeco guía en el instante u (mismo reparto que «Ver bailes»)
function dollPose(v,e,u,dt){
  const m=v.doll,a=e===0?siuFrame(u,.9,-.7,0):emote(e,u),x0=e===0?-.45:0;
  const T=a.pose,c=m.pose,k=dt?1-Math.exp(-dt*20):1,ease_=(key,x)=>c[key]=c[key]===undefined?x:c[key]+(x-c[key])*k;
  const bend=ease_('k',T.k),ln=ease_('lean',T.lean),tw=ease_('tw',T.tw||0),drop=.4*(1-Math.cos(bend/2));
  const yaw=a.face!==undefined?a.face:a.yaw||0,rx=a.rx||0,rz=a.rz||0,ox=.72*Math.sin(rz)*Math.cos(rx)+(a.dx||0),oz=-.72*Math.sin(rx);
  m.root.position.set(x0,0,0);m.body.rotation.order='YXZ';m.body.rotation.set(rx,yaw,rz);
  m.body.position.set(ox*Math.cos(yaw)+oz*Math.sin(yaw)+(a.ox||0)*.5,.72*(1-Math.cos(rx)*Math.cos(rz))+(a.y||0),oz*Math.cos(yaw)-ox*Math.sin(yaw)+(a.oz||0));
  m.torso.position.y=HIP-drop;m.torso.rotation.order='YXZ';m.torso.rotation.set(ln,tw,0);m.head.rotation.set(-ln*.8+(T.nod||0),-tw*.8+(T.turn||0),T.tilt||0);
  m.legs.forEach((leg,n)=>{const lift=(T.lift||[0,0])[n],air=(a.y||0)>.15?(n?.45:.15):0;
    leg.hip.position.y=HIP-drop;leg.hip.rotation.x=-bend/2-air-lift*.7;leg.hip.rotation.z=(n?1:-1)*(.04+(T.spread||0));leg.knee.rotation.x=bend+air*2+lift*1.3});
  m.arms.forEach((arm,n)=>{const w=n?T.r:T.l;arm.sh.rotation.x=ease_('s'+n,w[0]);arm.sh.rotation.z=ease_('z'+n,w[1])*(n?1:-1);arm.el.rotation.x=ease_('e'+n,w[2])});
  const C=m.clip||(m.clip={k:'run',t:0,w:a.running?1:0,loop:true});C.k='run';C.t=Math.max(0,u);C.w+=((a.running?1:0)-C.w)*(dt?1-Math.exp(-dt*11):1);
  m.at3=T.at||null;m.reach=-1;m.root.updateMatrixWorld(true);retarget(m);
}
const fresh=v=>{v.doll.pose={};v.doll.clip=null;stop(v.m)};
// coloca el personaje haciendo la celebración g en el instante t
function pose(v,g,t,dt){
  const basicId=g>=11&&g<=17;v.doll.root.visible=basicId;v.m.root.visible=!basicId;
  if(basicId)return dollPose(v,g-11,t,dt);
  v.m.body.rotation.set(0,0,0);
  if(g>0&&g<9)return play(v.m,g,t);
  stop(v.m);restore(v.m.kk);v.m.kk.model.position.set(0,0,0);armsDown(v.m.kk);
}
function aim(v,g){ // encuadre de cada celebración
  const C={1:[3.6,1.4,4.4,.95],2:[0,2.2,5.6,.8],5:[0,1.3,4.9,.85],8:[1.8,1.25,3.7,.85],6:[0,1.15,3.9,.82],11:[0,1.6,7,1.3],13:[0,1.4,6,1.15],14:[0,1.3,5,.95],16:[0,1.25,5,.85],17:[0,1.25,5,.85]}[g]||[0,1.2,4.3,.85];
  v.cam.position.set(C[0],C[1],C[2]);v.cam.lookAt(0,C[3],0);
}
const fit=(v,w,h)=>{v.r.setSize(w,h,false);v.cam.aspect=w/h;v.cam.updateProjectionMatrix()};
// miniaturas: una foto fija de cada celebración (y de la corona) con tu personaje
const STILL={1:3.2,2:1.2,3:2.3,4:2.8,6:1.55,7:.9,8:1.5,11:2.4,12:.9,13:.66,14:.5,15:.75,16:1.3,17:.7};
function takeShots(){
  const v=view;if(!v||!v.ready)return false;
  if(shots.key===v.key)return true;
  fit(v,200,200);
  for(const g of[...Object.keys(STILL).map(Number),0]){
    fresh(v);
    v.floor.visible=false;
    if(g){pose(v,g,STILL[g],0);if(g===2){v.m.kk.model.position.x=0;v.m.kk.model.position.z=0}const k=g===1?[3.4,1.4,4,1]:g===2?[0,1.9,4.6,.8]:g===13?[0,1.3,4.4,1.3]:g===11?[0,1.2,3.8,.9]:[0,1.15,3.5,.85];
      v.cam.position.set(k[0],k[1],k[2]);v.cam.lookAt(0,k[3],0)}
    else{pose(v,0,0,0);v.cam.position.set(.5,1.35,2.2);v.cam.lookAt(0,1.12,0)}
    v.r.render(v.sc,v.cam);shots[g]=v.r.domElement.toDataURL('image/png');
  }
  shots.crown=crownShot(v);shots.none=noneShot();
  v.floor.visible=true;shots.key=v.key;v.sel='';v.c.width=1; // la siguiente imagen de la vista previa recupera su tamaño
  return true;
}
// las miniaturas llegan cuando el modelo está cargado
function needShots(done){
  clearInterval(shotTimer);let n=0;
  const tick=()=>{if(++n>40)return clearInterval(shotTimer);if(!view||!view.ready)return;if(shots.key===view.key)return clearInterval(shotTimer);takeShots();clearInterval(shotTimer);done()};
  shotTimer=setInterval(tick,200);tick();
}
function show(o){
  want=o;cancelAnimationFrame(raf);const box=o.box;
  for(const x of box.querySelectorAll('.carnetmini,.demo'))x.remove();
  box.classList.toggle('flat',o.mode==='aura');
  if(o.mode==='aura'){if(view)view.c.remove();if(window.cuenta&&cuenta.showAura)cuenta.showAura(box,o.kind,o.id);return}
  if(o.mode==='frame'){if(view)view.c.remove();const mini=document.createElement('div');mini.className='carnetmini';mini.innerHTML='<img alt="">';box.append(mini);badge(logoNow(),o.id,u=>mini.firstChild.src=u);return}
  if(!window.THREE)return;
  const v=stage();if(v.c.parentNode!==box)box.prepend(v.c);
  const frame=()=>{
    if(!box.offsetParent||$('menu').style.display==='none'){stop(v.m);v.sel='';return}
    raf=requestAnimationFrame(frame);if(typeof ramp==='undefined'||!ramp)return;load(v);
    const w=box.clientWidth,h=box.clientHeight;if(!w||!h||!v.ready){v.r.clear();return}
    if(v.c.width!==w*2||v.c.height!==h*2)fit(v,w*2,h*2);
    const now=performance.now(),g=want.mode==='gest'?want.id:0,sel=want.mode+g;
    if(sel!==v.sel){v.sel=sel;v.t0=v.at=now;fresh(v)}
    const t=(now-v.t0)/1000,dt=Math.min(.05,(now-v.at)/1000)||.016;v.at=now;
    if(want.mode==='suit'||want.mode==='kit'){pose(v,0,0,0);v.m.body.rotation.y=t*.9;v.cam.position.set(0,1.05,3.1);v.cam.lookAt(0,.68,0)}
    else if(want.mode==='knee'){pose(v,0,0,0);v.m.body.rotation.y=Math.sin(t*1.2)*.9;v.cam.position.set(0,.6,1.7);v.cam.lookAt(0,.3,0)}
    else if(want.mode==='crown'){pose(v,0,0,0);v.m.body.rotation.y=Math.sin(t*1.1)*.7;v.cam.position.set(0,1.4,3.4);v.cam.lookAt(0,1.14,0)}
    else{pose(v,g,g>=11&&g<=17?t%3.8-.3:t%((CEL_T[g]||3)+.6),dt);aim(v,g)}
    const who=v.doll.root.visible?v.doll.body:v.m.kk.model,sh=v.floor.userData.shade,q=who.getWorldPosition(new THREE.Vector3());sh.position.set(q.x,.005,q.z);sh.scale.setScalar(Math.max(.55,1-Math.max(0,q.y)*.5));
    v.r.render(v.sc,v.cam);
  };
  frame();
}
// la corona sola, para las fichas
function crownShot(v){
  const model=new THREE.Group(),head=new THREE.Object3D(),skull=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12));skull.name='Head';model.add(skull,head);
  crown(model,{head});const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x776655,.9));const l=new THREE.DirectionalLight(0xffffff,.7);l.position.set(2,3,4);sc.add(l,head);
  const box=new THREE.Box3().setFromObject(head),c=box.getCenter(new THREE.Vector3()),h=box.getSize(new THREE.Vector3()).x;
  const cam=new THREE.PerspectiveCamera(30,1,.05,20);cam.position.set(c.x,c.y+h*.55,c.z+h*2.15);cam.lookAt(c);v.r.render(sc,cam);return v.r.domElement.toDataURL('image/png');
}
// los chándales, en un muñeco de serie
let suitAsked=false;
function suitShots(done){
  if(shots.pro||suitAsked||!view||!window.THREE||!ramp)return;suitAsked=true;
  const out={};
  const list=[['serie',{},true],['pro',{ch:1},true],['kit',{},false],['shirt',{kt:1},false],['kn0',{},false,1],['kn1',{kn:1},false,1],['kn2',{kn:2},false,1],['traje',{ch:2},true],['boar',{co:2},true,2]];
  for(const[name,eq,casual,legs]of list)makeModel({c:0,t:0,casual,eq},kk=>{
    const v=view,sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x776655,.95));const l=new THREE.DirectionalLight(0xffffff,.6);l.position.set(2,3,4);sc.add(l,kk.model);armsDown(kk);
    const cam=new THREE.PerspectiveCamera(30,1,.05,20);
    if(legs===2){cam.position.set(1.1,1.5,2.5);cam.lookAt(0,1.12,0)}else if(legs){cam.position.set(.35,.35,1.15);cam.lookAt(0,.18,0)}else{cam.position.set(.8,1,3);cam.lookAt(0,.68,0)}
    v.r.setSize(200,200,false);v.r.render(sc,cam);out[name]=v.r.domElement.toDataURL('image/png');v.c.width=1;v.sel='';
    if(Object.keys(out).length===list.length){Object.assign(shots,out);done()}
  });
}
const noneShot=()=>{const c=canvas(200,200),g=c.getContext('2d');g.strokeStyle='#8fa0d8';g.lineWidth=12;g.beginPath();g.arc(100,100,52,0,7);g.moveTo(64,136);g.lineTo(136,64);g.stroke();return c.toDataURL('image/png')};
const shotPic=id=>shots.key&&shots[id]?pic(i=>i.src=shots[id]):null;

/* ---------- la tienda ----------
   Se compra con las estrellas ganadas en la carrera. Lo comprado queda en rank.own y viaja con la cuenta */
const SHOPTABS=[['gest','🎉','Gestos'],['as','🏐','Saque'],['aa','💥','Ataque'],['comp','👑','Extras'],['fr','🛡️','Marcos']];
const DESC={gest:{1:'Corres al columpio del parque, te sientas y te meces.',2:'Sales volando con los brazos abiertos.',3:'Un buen bocado para celebrarlo.',8:'Toca la flauta sin flauta, a ritmo de pies.',6:'El baile de los puños, con todo su ritmo.'},
  as:'Tu saque potente deja este rastro.',aa:'Tus remates fuertes salen con este color.',comp:'Brilla sobre cualquier peinado.',fr:'Rodea tu logo en el carnet y en la sala.'};
let tab='gest',look_=null,picking=false;
const stars=()=>typeof rank!=='undefined'?rank.stars:0;
const shopList=()=>tab==='as'||tab==='aa'?AURAS[tab].filter(a=>a[0]!==5||has(tab+5)).map(([id,n,r,c])=>({id,n,r,c}))
  :tab==='gest'?[6,8,1,2,3].map(id=>{const g=GEST.find(x=>x[0]===id);return{id,n:g[1],r:g[2]}})
  :tab==='comp'?[{id:2,n:'Chándal original Cabezo',r:'L'},{id:3,n:'Camiseta de entrenamiento KBZO',r:'E'},{id:1,n:'Corona del King',r:'L'},{id:6,n:'Traje de presidente',r:'L'},{id:4,n:'Rodilleras blancas',r:'R'},{id:5,n:'Sin rodilleras',r:'R'},...(window.COMPA&&COMPA.ok()?[{id:8,n:'Cambio de nombre',r:'R'}]:[])]:FR.filter(f=>f[3]===SHOP).map(([id,n,r])=>({id,n,r}));
const compKey=x=>x.id===2||x.id===6?'ch':x.id===3?'kt':x.id===4||x.id===5?'kn':'co',compVal=x=>x.id===5||x.id===6||x.id===7?2:1,key_=x=>tab+x.id,owned=x=>has(key_(x));
function goShop(k){const m=/^([a-z]+)(\d+)$/.exec(k);tab=m[1];look_=+m[2];picking=false;screen('shop')}
const equipped=x=>{const e=read();return tab==='gest'?[e.ea,e.e1,e.e2].includes(x.id):tab==='comp'?e[compKey(x)]===compVal(x):e[tab]===x.id};
const single=x=>tab==='comp'&&x.id===8; // de un solo uso: no se queda en el inventario
const thumb=x=>single(x)?Object.assign(document.createElement('span'),{textContent:'✏️',style:'font-size:44px;line-height:70px'}):tab==='gest'?shotPic(x.id):tab==='comp'?shotPic(x.id===6?'traje':x.id===7?'boar':x.id===2?'pro':x.id===3?'shirt':x.id===4?'kn1':x.id===5?'kn2':'crown'):x.c?dot(x.c,tab==='aa'):pic(i=>badge(logoNow(),x.id,u=>i.src=u));
const art=x=>{const d=document.createElement('span');d.className='art';d.style.setProperty('--c',RAR[x.r][1]);const p=thumb(x);if(p)d.append(p);return d};
function card(x){
  const b=document.createElement('button');b.type='button';b.className='prod'+(x.id===look_?' on':'');b.setAttribute('aria-pressed',x.id===look_);b.style.setProperty('--c',RAR[x.r][1]);
  b.innerHTML=`<small>${RAR[x.r][0]}</small><span>${x.n}</span><b class="tag ${equipped(x)&&owned(x)?'eq':owned(x)?'own':''}">${!owned(x)?'★ '+PRECIO[key_(x)]:equipped(x)?'✓ Puesto':'En tu inventario'}</b>`;
  b.querySelector('small').after(art(x));b.onclick=()=>{look_=x.id;picking=false;drawShopTab()};return b;
}
function wear(x,slot_){
  if(tab==='gest'){if(slot_!=='ea'){const e=read();if(e.rn||!(e.e1||e.e2)){put_('rn',0);put_(slot_==='e1'?'e2':'e1',11)}}equip(slot_,x.id)}
  else equip(tab==='comp'?compKey(x):tab,equipped(x)?0:tab==='comp'?compVal(x):x.id);
  picking=false;drawShopTab();
}
function sheet(html,buttons){
  const d=document.createElement('div');d.id='buy';d.innerHTML=`<div class="paper">${html}<div class="acts"></div></div>`;
  for(const[t,cls,fn]of buttons){const b=document.createElement('button');b.type='button';b.textContent=t;b.className=cls;b.disabled=!fn;b.onclick=()=>{d.remove();fn()};d.querySelector('.acts').append(b)}
  d.onclick=e=>{if(e.target===d)d.remove()};document.body.append(d);return d;
}
function buy(x){
  const price=PRECIO[key_(x)],wallet=stars(),ok=wallet>=price;
  const d=sheet(`<small style="color:${RAR[x.r][1]}">${RAR[x.r][0]}</small><h3>${x.n}</h3><dl><dt>Precio</dt><dd>⭐ ${price}</dd><dt>Tienes</dt><dd>⭐ ${wallet}</dd><dt>${ok?'Te quedarán':'Te faltan'}</dt><dd>⭐ ${Math.abs(wallet-price)}</dd></dl><p>${ok?'Se guarda para siempre.':'Las estrellas se consiguen jugando partidos de la carrera.'}</p>`,
    [[ok?'Comprar por ⭐ '+price:'No te llega',ok?'yes':'no',ok?()=>{if(owned(x)||rank.stars<price)return;rank.stars-=price;if(single(x))COMPA.ticket();else(rank.own||(rank.own=[])).push(key_(x));keep();$('cups').textContent=`🏆 ${rank.cups}  ⭐ ${rank.stars}`;synced();drawShopTab();if(single(x))sheet('<h3>¡Listo!</h3><p>Ya puedes cambiar el nombre de tu compañero.</p>',[['Cambiarlo ahora','yes',()=>creator.open({comp:true})],['Luego','soft',()=>{}]]);else done(x)}:null],['Cancelar','soft',()=>{}]]);
  d.querySelector('h3').before(art(x));
}
function done(x){
  const col=RAR[x.r][1],snd=n=>{if(typeof sfx==='function')try{sfx(n)}catch(e){}};
  const bits=Array.from({length:64},(_,i)=>{const a=rnd(i)*Math.PI*2,d=90+rnd(i+3)*230;return`<i style="--x:${Math.cos(a)*d|0}px;--y:${Math.sin(a)*d-60|0}px;--r:${rnd(i+5)*900-450|0}deg;background:${[col,'#ffffff','#ffd34d','#ff5fb4','#4fd8ff'][i%5]};animation-delay:${.75+rnd(i+7)*.12}s"></i>`}).join('');
  const d=sheet(`<div class="rayos"></div><div class="onda"></div><div class="estallido">${bits}</div><div class="premio"></div><h3>¡ES TUYO!</h3><p><b>${x.n}</b><br>${RAR[x.r][0]} · ya está en tu inventario</p>`,
    [['Equipar ahora','yes',()=>{if(tab==='gest'){picking=true;drawShopTab()}else{if(!equipped(x))wear(x)}}],['Seguir mirando','soft',()=>{}]]);
  d.className='epic';d.style.setProperty('--c',col);d.onclick=null;d.querySelector('.premio').append(art(x));
  snd('toss');setTimeout(()=>{if(!d.isConnected)return;snd('perfect');navigator.vibrate?.([40,50,120])},720);setTimeout(()=>{if(d.isConnected)snd('great')},1100);
}
function drawShopTab(){
  const tabs=$('shoptabs');if(!tabs)return;
  for(const b of tabs.children){const on=b.dataset.t===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  const list=shopList();if(!list.some(x=>x.id===look_))look_=list[0].id;
  const x=list.find(q=>q.id===look_),box=$('shopview');
  $('wallet').textContent='⭐ '+stars();
  $('hot').hidden=tab!=='gest';$('hotart').replaceChildren(shots.key&&shots[6]?pic(i=>i.src=shots[6]):'');
  $('shopitems').replaceChildren(...list.map(card));
  $('pname').textContent=x.n;$('prar').textContent=RAR[x.r][0];$('prar').style.background=RAR[x.r][1];
  $('pdesc').textContent=single(x)?`Un solo uso: cambia el nombre de tu compañero. Tienes ${COMPA.data().tk|0}.`:tab==='comp'&&x.id===6?'Americana azul noche, camisa y corbata verde. Vale de chándal y de equipación: parque y pabellón.':tab==='comp'&&x.id===7?'La cabeza entera de jabalí: sustituye a la tuya.':tab==='gest'?DESC.gest[x.id]:tab==='comp'&&x.id===2?'La chaqueta del club, con sus franjas, KBZO y el escudo de verdad.':tab==='comp'&&x.id===3?'La verde menta de los entrenos, con tu dorsal a la espalda. Se ve en el pabellón.':tab==='comp'&&x.id===4?'Las rodilleras en blanco, para el pabellón.':tab==='comp'&&x.id===5?'A pierna descubierta en el pabellón.':DESC[tab];
  const act=$('pact');
  if(picking&&tab==='gest'){act.className='pact slots3';act.replaceChildren(...[['ea','Saque directo'],['e1','Punto 1'],['e2','Punto 2']].map(([k,n])=>{const b=document.createElement('button');b.type='button';const now=read()[k];
    b.innerHTML=`<small>Ponerlo en</small>${n}${now===x.id?' ✓':''}`;b.onclick=()=>wear(x,k);return b}))}
  else{const b=document.createElement('button');b.type='button';act.className='pact';
    if(!owned(x)){b.textContent='Comprar · ⭐ '+PRECIO[key_(x)];b.className='yes';b.onclick=()=>buy(x)}
    else{b.className=equipped(x)&&tab!=='gest'?'soft':'yes';b.textContent=tab==='gest'?(equipped(x)?'✓ Puesto · cambiar hueco':'Equipar'):equipped(x)?'✓ Puesto · quitar':'Equipar';
      b.onclick=()=>{if(tab==='gest'){picking=true;drawShopTab()}else wear(x)}}
    act.replaceChildren(b)}
  show(single(x)?{box,mode:'crown',id:0}:x.c?{box,mode:'aura',kind:tab,id:x.id}:tab==='gest'?{box,mode:'gest',id:x.id}:tab==='comp'?x.id===2||x.id===6?{box,mode:'suit',id:compVal(x)}:x.id===7?{box,mode:'crown',id:2}:x.id===3?{box,mode:'kit',id:1}:x.id>3?{box,mode:'knee',id:compVal(x)}:{box,mode:'crown',id:1}:{box,mode:'frame',id:x.id});
  const again=()=>{if($('menu').dataset.screen==='shop')drawShopTab()};needShots(()=>{suitShots(again);again()});if(shots.key!==undefined)suitShots(again);
}
const sec=document.querySelector('[data-name=shop]');
sec.innerHTML=`<div class="shop"><header><h2>Tienda</h2><b id="wallet"></b></header>
  <button type="button" id="hot"><span id="hotart"></span><span><small>★ Destacado · Legendario</small>El pasito de Jamal</span><em>Ver ›</em></button>
  <div class="cats" id="shoptabs">${SHOPTABS.map(([id,ic,n])=>`<button type="button" data-t="${id}"><i>${ic}</i>${n}</button>`).join('')}</div>
  <div class="look"><div class="stagebox" id="shopview"></div>
  <div class="pinfo"><div><b id="pname"></b><span id="prar"></span></div><p id="pdesc"></p><div id="pact" class="pact"></div></div></div>
  <div class="prods" id="shopitems"></div></div>`;
for(const b of $('shoptabs').children)b.onclick=()=>{tab=b.dataset.t;look_=null;picking=false;drawShopTab()};
$('hot').onclick=()=>{tab='gest';look_=6;picking=false;drawShopTab();$('shopview').scrollIntoView({block:'start',behavior:'smooth'})};

/* «Tu jugador»: celebraciones y complementos */
const watchBtn=$('auras');
watchBtn.insertAdjacentHTML('beforebegin','<div id="gest"></div><div id="comp"></div><div id="chand"></div><div id="equip"></div>');
$('chartabs').insertAdjacentHTML('beforeend','<button type="button" data-t="gest" aria-pressed="false">🎉 Celebraciones</button><button type="button" data-t="comp" aria-pressed="false">👑 Complementos</button><button type="button" data-t="chand" aria-pressed="false">🧥 Chándal</button><button type="button" data-t="equip" aria-pressed="false">👕 Equipación</button>');
let slot='e1',peek=null;
const ape=()=>cleanLook(myLook(),0).c===GORILA;
const slotValue=k=>{const e=read(),g=k==='ea'?e.ea||11:e[k]||0;return g===4||g===5||g===7&&!ape()?11:g};
function drawGest(){
  const box=$('gest'),e=read(),rn=!!(e.rn||!(e.e1||e.e2));
  if(rn&&slot!=='ea')slot='ea';
  box.innerHTML=`<div class="look"><div class="stagebox"></div>
    <div class="tabs4" style="grid-template-columns:1fr 1fr"><button type="button" data-m="fav" class="${rn?'':'on'}" aria-pressed="${!rn}">⭐ Mis 2 favoritas</button><button type="button" data-m="rn" class="${rn?'on':''}" aria-pressed="${rn}">🎲 Aleatorio</button></div>
    <div class="slots">${[['ea','Saque directo'],['e1','Punto 1'],['e2','Punto 2']].map(([k,n])=>`<button type="button" data-s="${k}" class="${slot===k?'on':''}" ${rn&&k!=='ea'?'disabled':''}><small>${n}</small>${rn&&k!=='ea'?'Aleatorio':gname(slotValue(k))}</button>`).join('')}</div></div>
    <p class="shopnote">${rn?'En los puntos sale una al azar. Elige la del saque directo.':'Toca un hueco y luego la celebración que quieras ahí.'}</p><div class="items"></div>`;
  for(const b of box.querySelectorAll('[data-m]'))b.onclick=()=>{if(b.dataset.m==='rn')put_('rn',1);else{const e2=read();if(!e2.e1&&!e2.e2){put_('e1',12);put_('e2',14)}put_('rn',0);slot='e1'}synced();drawGest()};
  for(const b of box.querySelectorAll('[data-s]'))b.onclick=()=>{slot=b.dataset.s;peek=slotValue(slot);drawGest()};
  const now=slotValue(slot);
  box.querySelector('.items').replaceChildren(...GEST.filter(g=>has('gest'+g[0])&&(slot!=='ea'||g[0]!==20)&&(g[0]!==7||ape())).map(([id,n,r])=>item(n,r,id===now,()=>{if(!has('gest'+id))return goShop('gest'+id);peek=id;equip(slot,id);drawGest()},!has('gest'+id)?'🔒 ★ '+PRECIO['gest'+id]:id===7?'Solo tu gorila':PRECIO['gest'+id]?'Tuya':'',shotPic(id))));
  show({box:box.querySelector('.stagebox'),mode:'gest',id:peek||now||0});
  needShots(()=>{if($('chartabs').querySelector('[data-t=gest]').classList.contains('on'))drawGest()});
}
const showing=t=>$('chartabs').querySelector('[data-t='+t+']').classList.contains('on');
// una sección de «Tu jugador»: el muñeco arriba y debajo sus filas de fichas [título, [[nombre, rareza, puesto, al tocar, nota, imagen]]]
function section(t,rows,view_,draw){
  const box=$(t),again=()=>{if(showing(t))draw()};
  box.innerHTML='<div class="look"><div class="stagebox"></div></div>'+rows.map(r=>`<p class="shopnote">${r[0]}</p><div class="items"></div>`).join('');
  box.querySelectorAll('.items').forEach((el,i)=>el.append(...rows[i][1].filter(x=>!x[6]||has(x[6])).map(([n,r,on,go,note,img,k])=>k&&!has(k)?item(n,r,false,()=>goShop(k),'🔒 ★ '+PRECIO[k],shotPic(img)):item(n,r,on,()=>{go();draw()},note,shotPic(img)))));
  show({box:box.querySelector('.stagebox'),...view_});
  needShots(()=>{suitShots(again);again()});if(shots.key!==undefined)suitShots(again);
}
function drawComp(){
  const co=read().co|0;
  section('comp',[['En la cabeza',[['Sin complemento','C',!co,()=>equip('co',0),'','none'],['Corona del King','L',co===1,()=>equip('co',1),'Tuya','crown','comp1']]]],{mode:'crown',id:co},drawComp);
}
function drawChand(){
  const ch=read().ch|0;
  section('chand',[['Chándal, para la calle',[['De serie','C',!ch,()=>equip('ch',0),'','serie'],['Original Cabezo','L',ch===1,()=>equip('ch',1),'Tuyo','pro','comp2']]],['Traje, para el parque y el pabellón',[['Traje de presidente','L',ch===2,()=>equip('ch',2),'Tuyo','traje','comp6']]]],{mode:'suit',id:ch},drawChand);
}
function drawEquip(){
  const e=read(),kt=e.kt===1,kn=e.kn|0;
  section('equip',[['Camiseta, para el pabellón',[['De tu equipo','C',!kt,()=>equip('kt',0),'','kit'],['Camiseta de entrenamiento KBZO','E',kt,()=>equip('kt',1),'Tuya','shirt','comp3']]],
    ['Rodilleras',[['Negras','C',!kn,()=>equip('kn',0),'','kn0'],['Blancas','R',kn===1,()=>equip('kn',1),'Tuyas','kn1','comp4'],['Sin rodilleras','R',kn===2,()=>equip('kn',2),'Tuyo','kn2','comp5']]]],{mode:'kit',id:+kt},drawEquip);
}
function charPanel(t){if(t==='gest'){peek=null;drawGest()}else if(t==='comp')drawComp();else if(t==='chand')drawChand();else if(t==='equip')drawEquip()}
const enter=()=>{if($('menu').dataset.screen==='shop')drawShopTab()};
new MutationObserver(enter).observe($('menu'),{attributes:true,attributeFilter:['data-screen']});

/* carnet: al tocarlo se cambian el logo (con su marco), el fondo y el título */
function dressCard(d,friend){ // friend: el carnet de un amigo, con lo que él lleva puesto
  const e=friend||read(),card=d.querySelector('.carnet'),id=(e.bg|0)===3&&!friend&&!apeMine()?0:e.bg|0,u=bg(id),ti=card.querySelector('.titulo span'),mini=d.querySelector('#carnetlogo img');
  card.classList.toggle('dark',!!u);card.style.borderColor=id===3?'#ffcf2e':'';card.style.background=u?`url(${u}) center/cover`:'';
  if(ti){if(!ti.dataset.base)ti.dataset.base=ti.textContent;ti.textContent=title(e.ti|0,ti.dataset.base)}
  if(mini&&window.LOGOS)badge(friend?(window.LOGOS&&LOGOS.names[friend.logo|0]?friend.logo|0:0):logoNow(),e.fr|0,src=>mini.src=src);
}
function carnet(d,after){
  dressCard(d);const card=d.querySelector('.carnet'),ed=document.createElement('div');ed.id='cedit';
  ed.innerHTML='<div class="ctabs"><button type="button" data-c="lg"><i>🛡️</i>Logo</button><button type="button" data-c="bg"><i>🖼️</i>Fondo</button><button type="button" data-c="ti"><i>🏅</i>Título</button></div><div class="panelc" hidden></div>';
  ed.hidden=true;d.querySelector('.carnetbox').after(ed);
  const more=document.createElement('button');more.type='button';more.id='cmore';ed.before(more); // pista discreta: el carnet se puede tocar
  const label=()=>{more.textContent=ed.hidden?'👆 Toca el carnet para personalizar':'Toca el carnet para cerrar';more.setAttribute('aria-expanded',!ed.hidden)};label();
  more.style.cssText='display:block;width:auto;min-height:0;margin:8px auto 0;padding:4px 10px;border:0;background:none;box-shadow:none;color:#fff;opacity:.5;font:600 12px system-ui;text-shadow:none';
  const panel=ed.querySelector('.panelc');let open='';
  const grid=(cls,items)=>{const g=document.createElement('div');g.className=cls;g.append(...items);return g};
  const h4=t=>{const h=document.createElement('h4');h.textContent=t;return h};
  const choose=(k,v)=>{equip(k,v);dressCard(d);const c=d.querySelector('.carnet');c.classList.remove('pulse');void c.offsetWidth;c.classList.add('pulse');if(typeof sfx==='function')try{sfx('toss')}catch(e){}fill();after&&after()};
  const tile=(cls,html,on,rar,click)=>{const b=document.createElement('button');b.type='button';b.className=cls+(on?' on':'');b.setAttribute('aria-pressed',on);b.style.setProperty('--c',RAR[rar][1]);b.innerHTML=html;b.onclick=click;return b};
  function fill(){
    const e=read(),top=panel.scrollTop;panel.hidden=!open;
    for(const b of ed.querySelectorAll('[data-c]'))b.classList.toggle('on',b.dataset.c===open);
    if(open==='lg')panel.replaceChildren(h4('Logo'),grid('round',window.LOGOS?LOGOS.names.map((n,i)=>{const b=tile('lg',`<img alt=""><span>${n}</span>`,logoNow()===i,'C',()=>choose('lg',i));b.querySelector('img').src=LOGOS.url(i);return b}).filter((b,i)=>i!==6||apeMine()):[]),
      h4('Marco'),grid('round',FR.filter(f=>!PRECIO['fr'+f[0]]||has('fr'+f[0])).map(([id,n,r,how])=>{const ok=has('fr'+id),b=tile('lg',`<img alt=""><span>${ok?'':'🔒 '}${n}</span><small>${!ok&&PRECIO['fr'+id]?'Tienda · ★ '+PRECIO['fr'+id]:how}</small>`,(e.fr|0)===id,r,()=>{if(ok)choose('fr',id);else if(PRECIO['fr'+id]){d.remove();goShop('fr'+id)}});badge(logoNow(),id,u=>b.querySelector('img').src=u);return b})));
    else if(open==='bg')panel.replaceChildren(grid('cards',BG.filter(x=>x[0]!==3||apeMine()).map(([id,n,r,how])=>tile('bgt',`<span class="mini" style="${id?`background-image:url(${bg(id)})`:''}"><u></u><u></u></span><b>${has('bg'+id)?'':'🔒 '}${n}</b><small>${how}</small>`,(e.bg|0)===id,r,()=>{if(has('bg'+id))choose('bg',id)}))));
    else if(open==='ti'){const st=stats();panel.replaceChildren(grid('list',[...TI].sort((a,b)=>done_(b)-done_(a)).map(t=>{const[id,n,r,how,need,get]=t,ok=done_(t),on=(e.ti|0)===id,have=need?Math.min(need,get(st)|0):0;
      const b=tile('tit'+(ok?'':' locked'),`<span class="pill">${ok?'':'🔒 '}${n}</span><small>${how}</small>${need&&!ok?`<span class="bar"><i style="width:${have/need*100}%"></i></span><em>${have}/${need}</em>`:`<em>${on?'✓ Puesto':ok&&need?'Conseguido':''}</em>`}`,on,r,()=>{if(ok||on)choose('ti',id)});b.disabled=!ok&&!on;return b})))}
    panel.scrollTop=top;
  }
  for(const b of ed.querySelectorAll('[data-c]'))b.onclick=()=>{open=open===b.dataset.c?'':b.dataset.c;panel.scrollTop=0;fill();if(open)ed.scrollIntoView({block:'nearest',behavior:'smooth'})};
  card.style.cursor='pointer';card.onclick=x=>{if(x.target.closest('.code'))return;const show=ed.hidden;ed.hidden=!show;open=show?'lg':'';fill();label();if(show)ed.scrollIntoView({block:'nearest',behavior:'smooth'})};
  more.onclick=()=>card.onclick({target:card});
}

// fondos, marcos y título de cada jugador en su tarjeta de presentación
function vs(){
  for(const c of document.querySelectorAll('#vs .pc')){
    const i=+c.dataset.i;if(i<0||c.dataset.deco)continue;c.dataset.deco=1;
    const l=lookOf(i);if(!(l.eq||l.lg!==undefined))continue;
    const e=l.eq||{},u=bg(e.bg|0),n=title(e.ti|0,'');if(u)c.style.backgroundImage=`url(${u})`;if(n)c.querySelector('.pct').textContent=n;
    badge(l.lg|0,e.fr|0,src=>{const im=c.querySelector('.pclogo');im.src=src;im.hidden=false});
  }
}
new MutationObserver(vs).observe($('vs'),{childList:true});
// cada jugador de la sala con su logo, marco, fondo y título
function lobby(btn,lg,eq){
  const e=eq||{},u=bg(e.bg|0);
  if(u){btn.style.backgroundImage=`linear-gradient(90deg,#000a,#0003),url(${u})`;btn.style.backgroundSize='cover';btn.style.backgroundPosition='center';btn.style.color='#fff'}
  if(e.ti){const s=document.createElement('small');s.textContent=title(e.ti,'');s.style.cssText='display:inline-block;margin-left:7px;padding:2px 7px;border-radius:9px;background:#ffd34d;color:#14213d;font:900 9px system-ui;text-transform:uppercase;vertical-align:middle;text-shadow:none';btn.append(s)}
  if(e.fr){const im=btn.querySelector('img')||btn.insertBefore(new Image(),btn.firstChild);im.alt='';im.style.cssText='width:34px;height:34px;vertical-align:middle;margin-right:7px';badge(lg|0,e.fr,src=>im.src=src)}
}
window.TIENDA={boar,tally,mine,title,badge,bg,crown,play,game,stop,lobby,carnet,dressCard,charPanel,equip,AURAS,has,goShop,PRECIO,KING};
})();
