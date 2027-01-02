/* Pabellón del capítulo 2. Escuela y bases: las pistas de entrenamiento, atravesadas, con postes blancos,
   sin carteles, marcador ni grada. Senior: el pabellón oficial con gente del club mirando.
   En los tres arbitra el peque. Fuera de estas misiones no cambia nada. */
(()=>{
const OTRA=7.4,GIRO=3.7; // la otra pista va al lado (en z); el pabellón entero se gira y se corre GIRO para que cada pista caiga en una mitad
const kind=()=>{if(!S||S.court!=='hall')return null;const m=story&&story.c2&&window.C2&&C2.M.find(m=>m.id===story.c2);return m?m.lv:'senior'}; // en partido libre y online, el pabellón de los seniors
// el árbitro alevín: el más pequeño del club y el que más en serio se lo toma
const PEQUE={c:CUSTOM,cu:[18,2,3,0,1,6,6,0,0,0,0],chandal:1,eq:{ch:1},est:{},sc:[.8,.8,.8],chibi:1.14}; // con el chándal del Cabezo

/* ---------- la red de entrenamiento: postes blancos de toda la vida, sin protectores ---------- */
let netTex=null;
function red(cz){
  const W=HZ+.45;
  for(const k of[-1,1]){rod([0,0,cz+k*W],[0,BAR+.12,cz+k*W],.065,0xf2f4f6);rod([0,0,cz+k*W],[0,.04,cz+k*W],.17,0xd8dbe0)}
  netTex=netTex||texture(1024,160,(g,w,h)=>{g.strokeStyle='#14141c';g.lineWidth=3;
    for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}
    for(let i=0;i<=h;i+=16){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
    g.fillStyle='#fff';g.fillRect(0,0,w,17);g.fillRect(0,h-9,w,9)});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(2*W,NETH,48,10),new THREE.MeshBasicMaterial({map:netTex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
  s.position.set(0,BAR+.04-NETH/2,cz);s.rotation.y=Math.PI/2;scene.add(s);if(!cz)redMalla=s;
  // varillas en las bandas: blancas y rojas, sobresaliendo por arriba
  for(const k of[-1,1]){for(let y=BAR+.04,n=0;y<BAR+.9;y+=.11,n++)rod([0,y,cz+k*HZ],[0,Math.min(BAR+.9,y+.11),cz+k*HZ],.028,n%2?0xf2f4f6:0xe02b36);
    mesh(box(.07,NETH,.11),0xffffff,0,BAR+.04-NETH/2,cz+k*HZ).material=new THREE.MeshBasicMaterial({color:0xf4f6f8})} // funda blanca que las sujeta a la red
}
const net0=buildNet;buildNet=()=>{const k=kind();if(k==='escuela'||k==='base'){red(0);return}net0()};

/* ---------- gente ---------- */
const CARAS=[[19,1,2,0,1,1,1,4,1,0],[13,2,0,0,2,0,0,9,0,0],[20,2,2,0,0,2,2,6,1,0],[15,0,1,0,4,0,0,11,0,0],[9,1,3,0,1,5,2,7,1,0],[18,2,1,0,0,2,2,10,2,0],[8,3,2,0,3,1,1,5,1,0],[16,2,0,0,5,0,0,13,0,0]];
const alza=new THREE.Vector3();
function brazos(kk,alto){for(const[s,k]of[['l',1],['r',-1]]){const B=kk.bones;
  point3(B['upperarm'+s],B['lowerarm'+s],alza.set(k*.18,alto?-.2:-.7,.9).normalize());
  point3(B['lowerarm'+s],B['wrist'+s],alza.set(-k*.12,alto?.15:-.55,1).normalize())}}
// n: cara; ropa: 'equipo' o 'chandal'; devuelve un hueco que se rellena al cargar el modelo
function persona(grupo,n,ropa,x,z,ry,pose,sc=.9){
  const h={g:new THREE.Group(),kk:null,x,z,poses:null,fase:n*1.7};h.g.position.set(x,0,z);h.g.rotation.y=ry;grupo.add(h.g);
  makeModel({c:CUSTOM,cu:[...CARAS[n%CARAS.length].map((v,i)=>i===7?7:v),0],t:0,low:true,chandal:ropa==='chandal',eq:ropa==='chandal'?{ch:1}:{kt:1},est:{},sc:[sc,sc,sc],chibi:sc<.85?1.14:0},kk=>{
    h.kk=kk;const B=kk.bones,huesos=['upperarml','lowerarml','upperarmr','lowerarmr'].map(n=>B[n]),foto=()=>huesos.map(b=>b.quaternion.clone());
    const pon=a=>{kk.model.updateMatrixWorld(true);brazos(kk,a);return foto()};
    if(pose==='juega'){const base=foto(),abajo=pon(false);huesos.forEach((b,i)=>b.quaternion.copy(base[i]));h.poses={huesos,abajo,arriba:pon(true)}}
    else if(pose==='saca'){kk.model.updateMatrixWorld(true);point3(B.upperarmr,B.lowerarmr,alza.set(-.25,.9,.2).normalize());point3(B.lowerarmr,B.wristr,alza.set(.05,1,.25).normalize());
      point3(B.upperarml,B.lowerarml,alza.set(.15,-.1,1).normalize())}
    else{kk.model.updateMatrixWorld(true);for(const[s,k]of[['l',1],['r',-1]]){point3(B['upperarm'+s],B['lowerarm'+s],alza.set(k*.4,-1,.05).normalize());point3(B['lowerarm'+s],B['wrist'+s],alza.set(k*(n%2?.1:-.5),-1,n%2?.15:.7).normalize())}}
    h.g.add(kk.model)});
  return h;
}
const mira=(x,z,tx=0,tz=0)=>Math.atan2(tx-x,tz-z);

/* ---------- las pistas de entrenamiento ---------- */
let nearBase=0,lado=null,train=null,base=null,oficial=null,activos=[],balones=[],mirones=[];
function buildTrain(){
  // el mismo pabellón de siempre, girado: la pista central queda atravesada respecto a las de entrenamiento
  const sala=new THREE.Group(),aqui=scene;scene=sala;buildHall(true);compactPark();scene=aqui;sala.rotation.y=-Math.PI/2;sala.position.z=GIRO;scene.add(sala);
  // las líneas verdes ya vienen pintadas en el suelo del pabellón
  const pista=scene;lado=new THREE.Group();pista.add(lado);scene=lado;red(OTRA);scene=pista; // aparte, para quitarla en la presentación
}
function balon(){const b=new THREE.Mesh(sph(.17),new THREE.MeshLambertMaterial({map:ballMaps.hall}));b.castShadow=true;return b}
function ponTrain(){
  train=new THREE.Group();const old=scene;scene=train;buildTrain();scene=old;scene.add(train);
  // dos parejas peloteando en la otra pista y uno practicando el saque
  [[-2.6,OTRA-1.4,2.6,OTRA-1.1],[-3,OTRA+.9,2.4,OTRA+1.1]].forEach(([ax,az,bx,bz],i)=>{
    const a=persona(train,i*2,'equipo',ax,az,mira(ax,az,bx,bz),'juega'),b=persona(train,i*2+1,'equipo',bx,bz,mira(bx,bz,ax,az),'juega'),ball=balon();train.add(ball);activos.push(a,b);balones.push({ball,a,b,off:i*.9,dur:1.35+i*.15})});
  const s=persona(train,6,'equipo',5.8,OTRA-.2,mira(5.8,OTRA-.2,0,OTRA),'saca'),sb=balon();train.add(sb);activos.push(s);balones.push({ball:sb,saque:s});
  folk.push(train);
}
function ponBase(){ // compañeros y peques mirando desde fuera de la pista
  base=new THREE.Group();scene.add(base);
  [[3.2,-4.1,'equipo',.9],[4.4,-4.35,'chandal',.9],[1.6,-4.2,'equipo',.8],[5.7,-2.6,'equipo',.8],[5.8,-1.3,'chandal',.8],[5.8,1.5,'equipo',.9],[5.7,2.9,'chandal',.9]]
    .forEach(([x,z,r,sc],i)=>mirones.push(persona(base,i+1,r,x,z,mira(x,z,0,0),'mira',sc)));
  folk.push(base);
}
function ponOficial(){
  oficial=new THREE.Group();scene.add(oficial);
  const vecinos=makeFans([[8,-5],[8.3,-2.2],[8.1,2.9],[8.4,5.2],[1.4,4.4]].map(([x,z])=>({x,y:0,z,ry:mira(x,z),stand:true})));
  oficial.add(vecinos.group);oficial.fans=vecinos;
  [[7.4,-3.3,'equipo'],[7.5,-1,'chandal'],[7.3,1.6,'equipo'],[3,-4.3,'chandal'],[4.2,4.4,'equipo'],[6.8,3.6,'chandal']].forEach(([x,z,r],i)=>mirones.push(persona(oficial,i+2,r,x,z,mira(x,z),'mira')));
  folk.push(oficial);
}

const _p=new THREE.Quaternion();
function animate(t){
  for(const o of balones){
    if(o.saque){const h=o.saque,u=t%3.2,x=h.g.position.x,z=h.g.position.z; // lanza, golpea y el balón cruza la red
      if(u<.9){o.ball.position.set(x-.4,1.15+Math.sin(u/.9*Math.PI*.5)*1.25,z)}
      else{const v=Math.min(1,(u-.9)/1.3);o.ball.position.set(x-.4-v*8.4,2.4*(1-v)+.17*v+Math.sin(v*Math.PI)*1.5,z-v*.9)}
      if(h.kk)h.g.position.y=u>.65&&u<1.1?Math.sin((u-.65)/.45*Math.PI)*.35:0;continue}
    const u=((t+o.off)/o.dur)%2,v=u%1,de=u<1?o.a:o.b,al=u<1?o.b:o.a;
    o.ball.position.set(de.x+(al.x-de.x)*v,1.15+Math.sin(v*Math.PI)*2.3,de.z+(al.z-de.z)*v);o.ball.rotation.x=t*5;
    for(const[h,k]of[[de,Math.max(0,1-v*4)],[al,Math.max(0,(v-.75)*4)]]){if(!h.poses)continue;
      h.poses.huesos.forEach((b,i)=>b.quaternion.copy(h.poses.abajo[i]).slerp(h.poses.arriba[i],k))}}
  for(const h of mirones)h.g.position.y=S.state==='point'&&h.fase%2<1?Math.abs(Math.sin(t*7+h.fase))*.14:0;
}
let last=null;
function frame(){
  const k=kind(),entreno=k==='escuela'||k==='base';
  if(k!==last){last=k;builtBar=0} // la red se monta distinta: se rehace en el siguiente fotograma
  if(S&&S.court==='hall'&&hallG){
    if(entreno&&!train)ponTrain();if(k==='base'&&!base)ponBase();if(k==='senior'&&!oficial)ponOficial();
    hallG.visible=!entreno}
  if(entreno&&window.hallSur)window.hallSur.visible=camera.position.x>-7; // en la pista de entreno ese muro queda detrás de la cámara
  if(train)train.visible=entreno;if(lado)lado.visible=!(cine&&camera.position.z>2.5); // en la presentación la cámara la atravesaba
  if(base)base.visible=k==='base';if(oficial){oficial.visible=k==='senior';if(k==='senior')oficial.fans.update(performance.now()/1000,S.state==='point'&&!paused)}
  // un tubo de la nave quedaba a un palmo de la cámara de presentación: ahí no se dibuja lo muy cercano
  nearBase=nearBase||camera.near;const near=entreno&&cine&&camera.position.z>12?4:nearBase;if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
  if(k)animate(performance.now()/1000);
}
window.PAB={frame,kind,peque:PEQUE,ref:()=>S&&S.court==='hall'?PEQUE:null, // en el pabellón arbitra siempre el alevín
  suelo:()=>{const k=kind();return k==='escuela'||k==='base'}};
})();
