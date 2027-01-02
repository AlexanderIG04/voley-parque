// GENERADO por build.js: no editar a mano
export const VALUES={"chr":"10","whos":"1","court":"night","lvl":"1","pts":"11","bar":"2.7","who":"1","mode":"1"};
export default function createGame(env){
const{window,document,localStorage,location,navigator,matchMedia,addEventListener,removeEventListener,setInterval,setTimeout,clearInterval,clearTimeout,requestAnimationFrame,fetch,WebSocket,Image,innerWidth,innerHeight,devicePixelRatio,history,getComputedStyle,THREE}=env;

const $=id=>document.getElementById(id);
const VERSION=172; // igual que en sw.js; subir SIEMPRE los dos a la vez
const vname=v=>v>=118?'2.0'+(v>118?'.'+(v-118):''):'1.'+v; // la 2.0 es la versión 118; los retoques, 2.0.1, 2.0.2…
const G=9.8,R=.16,HX=5,HZ=2.75,SPEED=4.45,BZ=HZ; // pista de 10 x 5,5; los postes van sobre las líneas laterales
// err: puntería, miss: fallos, react: reflejos, speed: velocidad, block: bloqueo,
// perf/atk: colocación y remate perfectos, sfail: saque fallado, pow: saque de potencia
const LV=[{err:1.8,miss:.15,react:.34,speed:.78,block:0,perf:.25,atk:.3,sfail:.2,pow:.1},
  {err:1.1,miss:.08,react:.2,speed:.88,block:.3,perf:.4,atk:.45,sfail:.15,pow:.35},
  {err:.7,miss:.04,react:.1,speed:1,block:.65,perf:.55,atk:.6,sfail:.1,pow:.5}];
// modo historia: tres categorías con las mismas seis pruebas, cada vez más duras, y un jefe en el pabellón
const ai=(err,miss,react,speed,block,perf,atk,sfail,pow)=>({err,miss,react,speed,block,perf,atk,sfail,pow});
const CATS=[
  {name:'Fácil',prize:0,from:ai(2.5,.2,.44,.7,0,.1,.1,.22,0),to:ai(1.4,.1,.25,.85,.25,.35,.4,.15,.3),boss:ai(1.1,.07,.19,.9,.35,.45,.55,.12,.4)},
  {name:'Media',prize:4,from:ai(1.3,.09,.23,.86,.25,.35,.4,.14,.3),to:ai(.8,.045,.13,.97,.55,.55,.65,.1,.5),boss:ai(.65,.03,.09,1,.65,.65,.75,.08,.55)},
  {name:'Difícil',prize:5,from:ai(.75,.04,.11,.98,.55,.55,.65,.09,.5),to:ai(.45,.018,.06,1,.75,.75,.82,.06,.6),boss:ai(.3,.008,.03,1,.85,.88,.92,.035,.65)}];
const STAGES=[
  {name:'Calentamiento',desc:'Un partido para coger el ritmo.',pts:[5,7,7]},
  {name:'Cuesta arriba',desc:'Empiezas perdiendo. Toca remontar.',pts:[7,7,9],start:[[0,2],[0,3],[0,4]]},
  {name:'Barra muy alta',desc:'El columpio más alto del parque: sin buena colocación no hay remate.',pts:[5,7,9],bar:3.1},
  {name:'Pareja tocada',desc:'Tu pareja se ha hecho daño y llega a muy pocos balones.',pts:[5,7,9],hurt:true},
  {name:'La racha',desc:'Tres partidos seguidos. Si pierdes uno, vuelta a empezar.',pts:[5,5,7],rounds:3},
  {name:'El jefe',desc:'Bajo los focos del parque: partido largo y sin regalos.',pts:[9,11,15],start:[[0,0],[0,1],[0,2]],boss:true}];
const RIVALS=[ // por categoría y prueba: a quién te enfrentas
  [[[1,3]],[[6,2]],[[3,6]],[[2,1]],[[6,3],[1,2],[7,8]],[[0,1]]],
  [[[2,6]],[[3,1]],[[7,8]],[[7,6]],[[2,3],[8,9],[6,1]],[[4,3]]],
  [[[8,2]],[[9,6]],[[9,7]],[[8,9]],[[8,6],[7,9],[3,2]],[[5,9]]]];
function stage(cat,n,round=0){
  const C=CATS[cat],T=STAGES[n],boss=!!T.boss,k=n/4,mix=Object.fromEntries(Object.keys(C.from).map(key=>[key,C.from[key]+(C.to[key]-C.from[key])*Math.min(1,k)]));
  const looks=RIVALS[cat][n][round];
  return{cat,n,round,boss,rounds:T.rounds||1,looks,ai:boss?C.boss:mix,pts:T.pts[cat],bar:T.bar||2.7,start:T.start?T.start[cat]:[0,0],hurt:!!T.hurt,
    court:'night',name:boss?(isOpen(looks[0])?CHARS[looks[0]]:'???'):looks.map(c=>CHARS[c]).join(' y ')};
}
const PARTNER={err:1,miss:.07,react:.18,speed:.92,block:.3,perf:.4,atk:.45,sfail:.14,pow:.3}; // tu pareja en la historia
const HURT={err:2,miss:.2,react:.42,speed:.66,block:0,perf:.15,atk:.2,sfail:.2,pow:0};
let story=null;
const lvlOf=t=>(story||liga)&&!t?(story?(story.hurt?HURT:story.mate||PARTNER):liga.ally):lvl;
let BAR=2.7,target=11,two=false,both=false,lvl=LV[1],names=['','','',''],S=null,paused=true,demo=false;
const newInput=()=>({x:0,y:0,wx:0,wz:0,held:{},tap:{},hold:0});
const input=[newInput(),newInput()];
const net={on:false,host:false,me:0,peer:null,conn:null,relays:[],links:new Map(),seats:[null,null,null,null],started:false,sent:0,got:0,stateAt:0,seq:0,last:0,rtt:0};
const touch=matchMedia('(pointer:coarse)').matches;
if(touch)document.body.classList.add('touch');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
const side=t=>t?1:-1,team=i=>i<2?0:1;
// mando que lleva al jugador i (null = lo lleva la máquina)
function padFor(i,active){
  if(demo)return null;
  if(net.on){const q=net.seats[i]; // si alguien deja de responder, juega la máquina hasta que vuelva
    return q&&!(q.conn&&q.at&&performance.now()-q.at>4000)?q.pad:null}
  if(two)return i===0?input[0]:i===2?input[1]:null;
  return(both?i===active&&i<2:i===0)?input[0]:null;
}

/* ---------- reglas y física ---------- */
function newGame(){
  S={score:[0,0],serving:0,server:[0,0],p:[],b:{},text:'',over:false,ctrl:[]};
  for(let i=0;i<4;i++)S.p.push({});
  S.court=$('court').value;
  setupServe();
}
const SERVE_TIME=8; // en las salas online, como en el reglamento
// al empezar el saque se ignora un momento el botón: las pulsaciones hechas durante la celebración no lanzan el balón
const SERVE_LOCK=.8;
function setupServe(){
  const t=S.serving,me=t*2+S.server[t];
  S.p.forEach((p,i)=>Object.assign(p,{x:side(team(i))*2.8,z:i%2?1.35:-1.35,y:0,vy:0,cool:0,swing:0,dive:0,down:0,want:0,spike:0,fling:0,err:null,stamp:-1,g:0,pose:'',face:0,vx:0,vz:0,ix:0,iz:0}));
  S.p[me].x=side(t)*(HX+(isOurs(S.court)?.28:.55));S.p[me].z=0;S.p[me^1].x=side(t)*1.5;S.p[me^1].z=1.7;
  S.sw=S.sw||[{a:0,w:0},{a:0,w:0}];S.hum=S.hum||[];S.act=[0,2];
  Object.assign(S,{state:'serve',t:0,clock:0,rally:0,touches:0,last:-1,possess:t,blocked:-1,plan:{},hard:false,toss:null,jserve:false,freeze:0,chain:0,dug:false,super:false,first:false,pserve:false,post:0,lock:SERVE_LOCK,smash:null,lift:null,refSeed:Math.random()});
  const mp=[0,1].find(k=>S.score[k]+1>=target&&S.score[k]+1-S.score[1-k]>=2);S.mp=mp===undefined?-1:mp;
  if(window.C2&&S.bench)C2.form(true);
  holdBall();sfx('serveWhistle');
}
function holdBall(){
  const t=S.serving,p=S.p[t*2+S.server[t]];
  S.b={x:p.x-side(t)*.3,y:1.3,z:p.z,vx:0,vy:0,vz:0};S.toss=null;S.jserve=false;S.kind='';S.sperf=false;S.jfloat=false;
}
// potencia: perfecta si se pulsa en su momento, con el balón en lo alto (un rival online llega con retraso: se le da más margen)
const SERVE_AT=.52,serveCue=()=>S.state==='serve'&&S.toss!==null&&!S.kind&&Math.abs(S.t-S.toss-SERVE_AT)<=.14;
// rasgos de saque de los jefes del capítulo 2 (en su look): sv = cómo sacan, nf = la potencia no la fallan,
// fm = cuánto flota, cv = el balón hace curva, au = color de su aura
const sv=i=>story&&i>=0?lookOf(i):{};
const serveKind=(i,t)=>{const v=sv(i).sv,half=()=>Math.random()<.5?'power':'float';
  return v==='power'||v==='king'?'power':v==='float'?'float':v==='alt'?half():v==='odin'?'float':Math.random()<lvlOf(t).pow?'power':'float'};
// salto flotante: lo hacen todos los seniors (los alevines y los de base todavía sacan desde el suelo)
const saltaFlot=i=>isApe(i)||i<2||!(story&&story.c2&&C2.junior());
function curva(v){ // efecto lateral: sale abierto y se cierra; cae en el mismo sitio
  const g=v.g||G,T=(v.vy+Math.sqrt(Math.max(0,v.vy*v.vy+2*g*(S.b.y-R))))/g,a=(Math.random()<.5?-1:1)*(18+Math.random()*12);
  v.vz-=a*T/2;v.cv=a}
function cambia(b){ // King: de potencia a flotante antes de cruzar la red
  const w=b.sw,tx=w.tx,tz=w.tz;let T=.8,vx,vy,vz,y;
  for(;;T+=.08){vx=(tx-b.x)/T;vz=(tz-b.z)/T;vy=(R-b.y+G*T*T/2)/T;const t=-b.x/vx;y=b.y+vy*t-G*t*t/2;if(y>BAR+R+.45||T>2.2)break}
  const ph=()=>Math.random()*6.28;
  Object.assign(b,{vx,vy,vz,g:G,cv:0,sw:null,age:0,swDone:true,fl:{w1:5,p1:ph(),a1:1.6,w2:10,p2:ph(),a2:1.2,w3:6,p3:ph(),a3:.5,w4:8,p4:ph(),k:.35}});
}
// 1º SALTO lanza; después REMATE saca en potencia y DEFENDER saca flotante
function serveTap(i,kind){
  const p=S.p[i];
  if(S.toss===null){S.toss=S.t;S.kind='';S.b.vy=6;S.text='';sfx('toss')}
  else if(!S.kind){S.kind=kind;if(kind==='power'){S.jserve=true;jump(p);
    const dt=S.t-S.toss,human=!!S.hum[i],late=net.on?.15:0; // online, un margen por el retraso de la conexión
    const off=dt-SERVE_AT,e=Math.abs(off>0?Math.max(0,off-late):off),g=e<=.14?2:e<=.28?1:0; // el mismo margen que al recibir
    S.sg=human?g:2;S.sperf=human?g===2:!!(sv(i).nf||sv(i).au)||Math.random()<lvlOf(team(i)).perf;
    if(human){const why=off<0?'pronto':'tarde';S.judge={n:((S.judge&&S.judge.n)||0)+1,i,g,text:g===2?'¡PERFECTO!':g===1?'Casi · '+why:why.charAt(0).toUpperCase()+why.slice(1)};if(g===2&&PREFS.vib&&(!net.on||i===net.me))navigator.vibrate?.(30)}}}
}
function launch(tx,ty,tz,apex){
  const b=S.b;apex=Math.max(apex,b.y+.1,ty+.1);
  const vy=Math.sqrt(2*G*(apex-b.y)),T=vy/G+Math.sqrt(2*(apex-ty)/G);
  return{vx:(tx-b.x)/T,vy,vz:(tz-b.z)/T};
}
const POW_MIN=2.6; // el saque de potencia no se puede dejar más corto que esto
const NETH=1; // alto de la red del pabellón
const netHalf=()=>S.court==='hall'?HZ+.45:BZ;
function netHeight(v){const t=-S.b.x/v.vx;return S.b.y+v.vy*t-(v.g||G)*t*t/2}
function fly(b,dt){ // devuelve true si toca el columpio
  const px=b.x;let hitNet=false;
  const g=b.g||G;
  if(story&&story.wind&&S.state!=='serve')b.vz+=story.wind*(S.windDir||1)*dt;
  if(b.fl){b.age+=dt;const f=b.fl,n=(w,p)=>Math.cos(b.age*w+p); // el flotante baila a su aire: cada saque es distinto
    b.vz+=(n(f.w1,f.p1)*f.a1+n(f.w2,f.p2)*f.a2)*dt;b.vx+=n(f.w3,f.p3)*f.a3*dt;b.vy+=n(f.w4,f.p4)*3.2*(f.k||1)*dt}
  if(b.cv)b.vz+=b.cv*dt;
  b.x+=b.vx*dt;b.y+=b.vy*dt-g*dt*dt/2;b.vy-=g*dt;b.z+=b.vz*dt;
  if(b.sw&&b.x*b.sw.s<b.sw.x)cambia(b);
  if(b.y<=R+.02)b.cv=0;
  const d=Math.hypot(b.x,b.y-BAR);
  if(Math.abs(b.z)<netHalf()){
    if(d<R+.08){const nx=d?b.x/d:0,ny=d?(b.y-BAR)/d:1,dot=b.vx*nx+b.vy*ny;
      if(dot<0){b.vx-=1.6*dot*nx;b.vy-=1.6*dot*ny;b.vx*=.82;b.vz*=.82;hitNet=true} // pierde fuerza al tocar
      b.x=nx*(R+.08);b.y=BAR+ny*(R+.08)}
    if(S.court==='hall'&&b.y<BAR-.06&&b.y>BAR-NETH){ // la malla: frena el balón y lo deja caer
      const side0=Math.sign(px)||1;
      if(px*b.x<0||Math.abs(b.x)<R&&b.vx*side0<0){b.x=side0*(R+.02);b.vx*=-.22;b.vz*=.5;b.vy*=.5;hitNet=2}
    }
  }
  if(S.court!=='hall'&&Math.abs(Math.abs(b.z)-BZ)<R+.1&&Math.abs(b.x)<.7+R+.1){ // las patas del columpio
    const z=Math.sign(b.z)*BZ;
    if(!(isOurs(S.court)&&z<0))
    for(const x0 of[-.7,.7]){
      const u=clamp(((b.x-x0)*-x0+b.y*BAR)/(x0*x0+BAR*BAR),0,1),dx=b.x-x0*(1-u),dy=b.y-BAR*u,dz=b.z-z,l=Math.hypot(dx,dy,dz);
      if(l>=R+.07||!l)continue;
      const nx=dx/l,ny=dy/l,nz=dz/l,dot=b.vx*nx+b.vy*ny+b.vz*nz,k=R+.07-l;
      if(dot<0){b.vx-=1.6*dot*nx;b.vy-=1.6*dot*ny;b.vz-=1.6*dot*nz;hitNet=true}
      b.x+=nx*k;b.y+=ny*k;b.z+=nz*k;
    }
  }
  return hitNet;
}
// el columpio lanzado por un saque bajo tumba y arrastra a quien pille
function smashStep(dt){
  const m=S.smash;
  if(m){m.t+=dt;const w=S.sw[m.n],L=BAR-SEAT,x=L*Math.sin(w.a),y=BAR-L*Math.cos(w.a);
    if(m.t<2.2&&Math.abs(w.w)>.7)S.p.forEach((p,i)=>{
      if(m.hit.includes(i)||Math.abs(p.x-x)>.65||Math.abs(p.z-SWZ[m.n])>.65||y>p.y+1.9)return;
      const dir=Math.sign(w.w);m.hit.push(i);
      Object.assign(p,{down:4,dive:0,mv:undefined,swing:0,vy:3.4,y:Math.max(p.y,.01),fling:dir*5,face:-dir*Math.PI/2,vx:0,vz:0});
      w.w*=.75;S.shake=.35;S.text='¡Columpiazo a '+names[i]+'!';sfx('block')});
  }
  S.p.forEach(p=>{if(p.fling){p.x=clamp(p.x+p.fling*dt,-edge(),edge());benchBlock(p);p.fling*=Math.exp(-2.6*dt);if(Math.abs(p.fling)<.1)p.fling=0}});
}
// «Nuestro parque» (de día o de noche): valla a metro y medio de cada fondo y dos bancos detrás de nuestra línea de saque
const isOurs=c=>c!=='hall'; // todos menos el pabellón son el parque, a distintas horas
const FENCE=6.55,BENCHZ=[0,1.85],BENCHX=-FENCE+.67;
const edge=()=>isOurs(S.court)?FENCE-.2:6.1;
function benchBlock(p){
  if(isOurs(S.court)&&p.x>-1.35&&p.z<-2.62){const dz=-2.62-p.z,dx=p.x+1.35;if(dx<dz)p.x=-1.35;else p.z=-2.62}
  if(!isOurs(S.court)||p.x>=BENCHX||p.y>.55)return; // saltando se libra
  for(const z of BENCHZ){const d=.82-Math.abs(p.z-z);if(d<=0)continue;
    if(BENCHX-p.x<=d)p.x=BENCHX;else p.z+=(p.z<z?-d:d)}
}
// cada columpio es un péndulo colgado de la barra; el balón lo empuja
const SWZ=[-1.45,1.45],SEAT=.65;
function swingStep(dt,live){
  const L=BAR-SEAT,b=S.b;
  S.sw.forEach((w,n)=>{
    w.w+=(-G/L*Math.sin(w.a)-.45*w.w)*dt;w.a+=w.w*dt;
    if(!live||b.safe||Math.abs(b.z-SWZ[n])>.36+R*.5)return;
    const ux=Math.sin(w.a),uy=-Math.cos(w.a);
    const r=clamp(b.x*ux+(b.y-BAR)*uy,.25,L); // punto más cercano de cadenas o asiento
    const dx=b.x-ux*r,dy=b.y-BAR-uy*r,d=Math.hypot(dx,dy),min=R+(r>L-.08?.1:.03);
    if(d>=min)return;
    const nx=d?dx/d:-Math.sign(b.vx)||1,ny=d?dy/d:0;
    const tx=Math.cos(w.a),ty=Math.sin(w.a),sv=w.w*r; // velocidad del columpio en ese punto
    const rel=(b.vx-tx*sv)*nx+(b.vy-ty*sv)*ny;
    b.x=ux*r+nx*min;b.y=BAR+uy*r+ny*min;
    if(rel<0){
      const j=-1.45*rel*.75; // parte del golpe se la queda el columpio
      b.vx+=nx*j;b.vy+=ny*j;
      w.w=clamp(w.w-(nx*tx+ny*ty)*j*.32/r,-2.6,2.6);
      S.hard=false;if(rel<-1){sfx('metal');S.text='¡Columpiazo!'}
    }
  });
}
function predict(h){ // dónde caerá el balón a la altura h
  const b={...S.b,fl:false,sw:null};
  for(let i=0;i<360&&(b.vy>0||b.y>h);i++)fly(b,1/90);
  return b;
}
const dist=(p,b=S.b)=>Math.hypot(b.x-p.x,b.z-p.z);
const reach=p=>p.dive>0?1.15:S.hard?.68:.9;
const inReach=p=>dist(p)<reach(p)&&S.b.y<p.y+2.6&&S.b.y>.1&&(p.dive<=0||S.b.y<1.5);
function quality(p){
  const h=S.b.y-p.y;
  const off=p.y>.1?Math.abs(h-2)*.35:Math.max(0,h-2.2,.6-h)*.4;
  return clamp(1.15-dist(p)*.6-off-(p.dive>0?.3:0),0,1);
}
// hueco sobre la barra contando la inclinación: un balón que cae muy vertical necesita pasar más alto
function clears(v){const g=v.g||G,t=-S.b.x/v.vx,m=(v.vy-g*t)/v.vx;return netHeight(v)>=BAR+(R+.11)*Math.sqrt(1+m*m)}
// balón rápido hacia abajo: se alarga el vuelo solo lo justo para pasar la barra
function drive(tx,tz,T,g=G,safe,need=BAR+R+.12){
  const b=S.b;let v;
  do{v={vx:(tx-b.x)/T,vz:(tz-b.z)/T,vy:(R-b.y+g*T*T/2)/T,g};v.T=T;T+=.03}while((safe?!clears(v):netHeight(v)<need)&&T<1.6);
  return v;
}
function feintShot(tx,tz,graze){
  if(graze)return drive(tx,tz,.5,22,false,BAR+.05+Math.random()*.08); // rasa: roza el palo
  const b=S.b,dir=Math.sign(tx);let v;
  // se prueba la trayectoria de verdad: el arco más bajo que no toca; desde lejos, cae un poco más atrás
  for(let x=Math.abs(tx);x<1.7;x+=.12)for(let apex=Math.max(b.y+.15,BAR+.45);apex<=Math.max(b.y,BAR)+1.45;apex+=.12){
    const up=Math.sqrt(2*(apex-b.y)),down=Math.sqrt(2*(apex-R)),T=.86,g=((up+down)/T)**2; // más gravedad = cae igual, pero rápida
    v={vx:(dir*x-b.x)/T,vz:(tz-b.z)/T,vy:g*up/(up+down)*T,g};
    const m={...b,...v,fl:false};let touched=false;
    for(let n=0;n<600&&!touched&&(m.vy>0||m.y>R);n++)touched=fly(m,1/120);
    if(!touched&&m.x*dir>0)return v;
  }
  return v;
}
// trayectoria de un balón que se escapa de las manos del bloqueo: por la banda o largo por detrás (se puede salvar)
function glance(b,s,p,fast){ // s: el lado de quien bloquea
  const wide=Math.random()<.6,T=fast?.72+Math.random()*.16:1.05+Math.random()*.25,
    tx=wide?s*(1.2+Math.random()*2.2):s*(HX+.5+Math.random()*.6),
    tz=wide?(Math.sign(b.z-p.z)||1)*(HZ+.55+Math.random()*.8):b.z+rnd();
  b.vx=(tx-b.x)/T;b.vz=(tz-b.z)/T;b.vy=(R-b.y+G*T*T/2)/T;
}
// type: pass (antebrazos/dedos), over (al otro campo), atk (remate), serve, jserve
function hit(i,type,ax=0,az=0){
  const p=S.p[i],t=team(i),s=side(t),b=S.b,serve=type==='serve'||type==='jserve',human=!!S.hum[i];
  if(!serve){
    if(S.last===i&&S.blocked!==i&&!solo(i))return point(1-t,'¡Dobles de '+names[i]+'!');
    if(S.possess!==t){S.possess=t;S.touches=0}
    if(++S.touches>maxT(t))return point(1-t,maxT(t)<3?'¡Más de dos toques! Cuatro no, tres tampoco.':'¡Cuatro toques!');
    S.rally++;
  }
  S.blocked=-1;S.feint=false;
  const defending=!serve&&S.hard&&S.touches===1;
  const g=human&&!serve?p.g:null;
  const q=serve&&type==='serve'?.9:g===null?quality(p):p.dive>0?.3:[.4,.68,.93][g];
  let e=(1-q)*1.2+.05;
  if(!human)e*=lvlOf(t).err*(trait(i,'solid')?.4:1);else if(!serve&&!defending&&S.touches===1)e*=.7;
  if(defending)e+=.55*(human?1:lvlOf(t).def??1); // defender un remate siempre es difícil
  else if(!serve&&S.b.fl)e+=.45; // el flotante engaña
  if(isMate(i)&&!serve&&!defending&&type!=='atk')e=Math.min(e,.15);
  if(!serve&&t===S.shield)S.shield=null; // el saque ya ha vuelto: se acabó la protección
  if(!serve&&S.shield===S.serving)e=Math.min(e,.05);
  if(!human&&lvlOf(t).firme&&!defending)e=Math.min(e,type==='atk'?.2:.12); // los jefes senior no regalan jugadas fáciles
  let v,word=q>.78?'¡PERFECTO!':q>.5?'Bien':'Regular…',hard=false;
  if(type==='pass'&&S.touches>=maxT(t))type='over';
  // ataque: colocación normal + remate = aura azul; colocación de dedos perfecta + remate perfecto = aura lila
  // una plancha en la jugada deja el ataque sin animación
  let perfect=false,tier=0;
  const dug=p.dive>0||p.down>0;
  let link='';
  if(!serve){
    if(S.touches===1){S.chain=0;S.dug=false;S.first=false;S.clean=false}
    S.dug=S.dug||dug;
    const L=lvlOf(t);
    if(S.touches===1&&type==='pass'){ // 1º: llegar de pie y bien colocado
      S.first=!S.dug&&(human?g>=1:Math.random()<.35+L.atk*.65);
      S.clean=S.first&&(human?g===2:Math.random()<L.perf); // perfecta: deja atacar fuerte al segundo toque
      if(S.first)link=defending?'¡Gran defensa! ★':'Buena recepción ★';
      if(S.clean)link=defending?'¡Gran defensa! ★★':'¡Recepción perfecta! ★★';
    }else if(type==='pass'&&S.touches===2){ // 2º: colocar (de dedos y justo debajo, perfecta)
      if(S.first&&!S.dug){
        const fine=human?g===2:Math.random()<(S.hum[i^1]?.6:L.perf);
        S.chain=fine?2:human?(g>=1?1:0):1;perfect=fine;
        if(S.chain===1)link='Buena colocación ★★';
      }
    }else{ // 3º: rematar en el momento justo
      if(type==='atk'&&S.touches===2&&S.clean&&!S.dug&&human&&g>=1)tier=1; // al segundo: fuerte, nunca perfecto
      if(type==='atk'&&S.touches===2&&maxT(t)<3&&S.first&&!S.dug) // a dos toques, una buena recepción ya permite atacar fuerte
        tier=human?(S.clean&&g>=2?2:g>=1?1:0):(Math.random()<L.atk?(S.clean?2:1):1);
      if(type==='atk'&&S.touches===3&&S.chain>0&&!S.dug)
        tier=human?(S.chain+g>=3?2:g>=1?1:0):(S.chain===2&&Math.random()<L.atk?2:1); // basta con fallar un poco en un toque
      // primer tiempo de los gemelos: sale con fuerza, no como un golpe suave
      if(type==='atk'&&S.touches===2&&!human&&!S.dug&&sv(i).quick)tier=Math.random()<.2?2:1;
      S.chain=0;
    }
  }
  if(story&&story.perfecto&&tier===1)tier=0; // «Red alta»: o el ataque es perfecto o sale blando
  const superHit=tier===2;
  const forced=!serve&&S.touches>1&&S.dug&&type==='atk';
  S.super=superHit;
  let fl=false,safe=false;
  const aimX=clamp(2.75+ax*1.65,.8,4.3),aimZ=clamp(az*2.4,-2.4,2.4);
  p.pose=(type==='atk'&&!forced)||serve?'spike':perfect||b.y-p.y>1.55?'set':'bump';
  if(type==='pass'){
    const mate=S.p[i^1],first=S.touches===1;
    const tx=s*(first?1.8:.8)-s*ax*.5,tz=clamp((first?mate.z*.5:-b.z*.3)+az*1.6,-2.35,2.35);
    // colocación al ala: quien coloca empuja el joystick hacia la banda; tu compañero te la manda al ala si te pones en ella
    const yo=solo(i),wing=first||yo?0:human?(Math.abs(az)>.6?Math.sign(az):0):!isMate(i)?alas(t):S.hum[i^1]&&Math.abs(mate.z)>1?Math.sign(mate.z):0;
    // el colocador busca al atacante donde está: si ya llegó a la zona que pidió, ahí; si no, donde le pille
    const pide=S.via&&S.via.i===(i^1)&&S.via.h===S.hits?S.via.z:null,
      via=first||yo||S.bench||human&&(Math.abs(az)>.6||!isMate(i^1))?null:pide!==null&&Math.abs(mate.z-pide)<.35?pide:clamp(mate.z,-2.35,2.35);
    if(!first&&trait(i,'quick'))word='¡Rápida!';
    // sin pareja, te la dejas a ti mismo: alta y cerca, para que te dé tiempo a llegar
    v=via!==null?launch(s*.8+rnd()*e*.5,1.9,clamp(via+rnd()*e*.3,-2.6,2.6),BAR+(Math.abs(via)>1?1.25:trait(i,'quick')?.5:.95)+rnd()*e*.4):yo?launch(first?s*2.2+rnd()*e*.5:s*1.05+rnd()*e*.3,1.9,clamp(p.z*(first?.75:.8)+az*1.2+rnd()*e*.6,-2.3,2.3),BAR+(first?1.35:1.5)):wing?launch(tx+rnd()*e*.6,1.9,clamp(wing*2.35+rnd()*e*.35,-2.6,2.6),BAR+1.25+rnd()*e*.4):launch(tx+rnd()*e,1.9,tz+rnd()*e,BAR+(first?.5:trait(i,'quick')?.42:.9)+rnd()*e*.5);
    if(defending&&q>.45)word='¡QUÉ DEFENSA!';
    else if(human&&q>.5)word=p.pose==='set'?'De dedos':'De antebrazos';
    if(via!==null?Math.abs(via)>1:wing)word='¡Al ala!';
  }else if(type==='over'){
    v=launch(-s*aimX+rnd()*e*1.2,R,aimZ+rnd()*e,Math.max(BAR+1.1,b.y+.4)+Math.max(0,1.4-Math.abs(b.x))*.9+rnd()*e*.5);
    if(q>.4){let a=BAR+1.1;while(netHeight(v)<BAR+R+.08&&a<BAR+3)v=launch(-s*aimX,R,aimZ,a+=.15)}
    word='Al otro lado';
  }else if(serve&&type==='serve'){ // flotante: va donde apuntas y entra
    const tx=-s*clamp(aimX,1.6,4.2),tz=clamp(aimZ,-2.35,2.35);let a=type==='jserve'?BAR+.7:sv(i).sv==='odin'?BAR+.72:BAR+1;
    v=launch(tx,R,tz,a);while(!clears(v)&&a<BAR+3.2)v=launch(tx,R,tz,a+=.12);
    safe=true;word='Saque flotante';
    // la diana marca hacia dónde sale; el baile posterior es al azar, sin salirse ni rozar el poste
    const sim=(v,f)=>{const m={...b,...v,g:G,fl:f,safe:true,age:0};let n=0,touched=false;
      while((m.vy>0||m.y>R)&&n<600){if(fly(m,1/120))touched=true;n++}return{m,touched,T:n/120}};
    let h=a+.12;
    for(;;h+=.18){v=launch(tx,R,tz,h);for(let k=0;k<3;k++){const o=sim(v,false);v.vx+=(tx-o.m.x)/o.T;v.vz+=(tz-o.m.z)/o.T}
      if(!sim(v,false).touched||h>a+1)break}
    const rand=(lo,hi)=>lo+Math.random()*(hi-lo),ph=()=>Math.random()*Math.PI*2,fuerza=sv(i).fm||(saltaFlot(i)?1.25:1);
    for(let tries=0;tries<36;tries++){const k=fuerza*Math.max(.4,1-tries*.018);
      const f={w1:rand(3,6),p1:ph(),a1:rand(2.5,5)*k,w2:rand(8,13),p2:ph(),a2:rand(2,5)*k,w3:rand(4,9),p3:ph(),a3:rand(1,2.6)*k,w4:rand(7,11),p4:ph(),k};
      const o=sim(v,f),x=o.m.x*-s;
      if(!o.touched&&x>.5&&x<HX-.15&&Math.abs(o.m.z)<HZ-.15){fl=f;break}
    }
  }else if(serve){ // potencia: muy agresivo, pero se falla bastante (red o fuera)
    const L=sv(i),king=L.sv==='king',fail=!L.nf&&!(!human&&lvlOf(t).firme)&&Math.random()<(human?(S.sperf?.1:.5):lvlOf(t).sfail+(lvlOf(t).base??.1))+(1-q)*(lvlOf(t).base===undefined?.12:.02),long=fail&&Math.random()<.5;
    const tx=-s*(long?5.75+Math.random()*.5:clamp(aimX+rnd()*(.5+e),POW_MIN,4.4)),tz=clamp(aimZ+rnd()*(.6+e),-2.5,2.5);
    const rz=()=>(Math.random()<.5?-1:1)*(1.6+Math.random()*.8);
    v=king?drive(-s*(3.6+Math.random()*.8),rz(),.42,28,true):drive(tx,tz,(S.sperf||!S.jserve?.42:.48)*(trait(i,'fire')?.87:1),28,true);hard=true; // sin clavarlo va algo más lento
    if(fail&&!long)v.vy-=2.4; // se queda en la barra
    if(L.cv&&!fail)curva(v);
    if(king&&Math.random()<.5)v.sw={s,x:2.3,tx:-s*(.8+Math.random()*.9),tz:rz()*.8};
    word='¡SAQUE DE POTENCIA!';
    if(fail&&!long&&S.court!=='hall'&&Math.random()<.35){ // fallo de verdad en el parque: se le va bajo, a por el columpio
      const z=SWZ[az<-.2?0:az>.2?1:b.z<0?0:1]+rnd()*.3,T=.45;
      v={vx:-b.x/T,vz:(z-b.z)/T,vy:(1-b.y+28*T*T/2)/T,g:28};word='¡Uy, se ha ido bajo!'}
  }else if(forced){ // toque flojo por encima de la barra, sin efectos
    const tx=-s*aimX+rnd()*e,tz=aimZ+rnd()*e*.8;
    v=drive(tx,tz,1.05);word='Balón forzado';
  }else{ // remate
    const tx=-s*aimX+rnd()*e*.7,tz=aimZ+rnd()*e*.6;
    // sin cadena sale blando; encadenado, fuerte; perfecto, casi imposible
    if(tier&&Math.abs(b.x)<2.2)b.y=Math.max(b.y,BAR+(superHit?.8:.45)); // encadenado, golpea en lo más alto
    if(blando(t))tier=0;
    const short=blando(t)||(human?!!p.feint:aimX<1.7); // finta: en el aire, DEFENDER en vez de rematar
    const need=undefined;
    // finta: casi siempre pasa por encima del bloqueo y cae a medio metro de la red; alguna vez se queda corta y toca el palo
    v=short?feintShot(-s*clamp(.66+rnd()*e*.25,.52,.95),tz,Math.random()<.12+(q<.55?.16:0)):superHit?drive(-s*Math.max(aimX,3.4),aimZ,trait(i,'fire')?.26:trait(i,'mas')?.25:.3,34,false,need):tier?drive(tx,tz,trait(i,'fire')||trait(i,'mas')?.36:trait(i,'quick')?.36:.43,20,false,need):drive(tx,tz,.74,G,false,need);
    S.feint=short;
    hard=tier>0;
    if(q<.35&&!short)v.vy-=1.2; // golpe malo: a la barra
    word=short?'¡Finta!':superHit?'¡¡ATAQUE PERFECTO!!':hard?'¡Remate!':'Golpe suave';
  }
  if(perfect)word='¡Colocación perfecta! ★★';else if(link)word=link;
  if(p.mv===4&&p.dive>0)word='¡Con el pie!';
  Object.assign(b,{vx:v.vx,vy:v.vy,vz:v.vz,g:v.g||G,fl,safe,age:0,cv:v.cv||0,sw:v.sw||null,swDone:false});
  const soft=serve&&type==='jserve'&&hard&&!S.sperf; // saque de potencia sin clavar el momento: rápido pero sin aura
  const big=tier>0||serve&&hard&&!soft,lv=superHit||serve&&hard&&!soft?2:1; // animación según la fuerza del golpe
  p.pow=big;p.swing=big?.5:.3;
  if(hard)S.fx={n:((S.fx&&S.fx.n)||0)+1,x:b.x,y:b.y,z:b.z,serve,i,big,lv,soft,c:fxColor(i,serve,tier)}; // cada bando, sus colores
  if(big){S.freeze=[0,.025,.05][lv];S.shake=[0,.2,.3][lv];if(isApe(i)){S.freeze=.09;S.shake=.34}}
  S.pserve=serve&&hard;

  if(type==='atk'||type==='over')(S.atk=S.atk||[])[t]=i;
  p.cool=.35;p.want=0;p.spike=0;S.top=b.y;S.post=0;S.last=i;S.t=0;S.plan={};S.hard=hard;
  S.hits=serve?0:(S.hits||0)+1; // toques desde el saque
  if(serve){S.state='play';S.touches=0;S.possess=t;S.toss=null;S.jserve=false}
  if(human||hard||serve||perfect||link)S.text=word;else S.text='';
  sfx(serve?(hard?'power':'float'):superHit?'perfect':type==='atk'?(hard?'spike':'hit'):type==='pass'?(p.pose==='set'?'set':'bump'):'hit');
  if(human&&!serve&&p.g===2)sfx('great');
  if(S.tut)S.tutHit={i,type,feint:S.feint};
}
function point(t,why){
  if(S.tut){S.state='tutwait';S.t=0;return} // en el tutorial nadie puntúa
  S.score[t]+=story&&story.c2?C2.pts(t,why):1;
  // punto directo: puntúa quien saca y el rival, como mucho, ha llegado a tocarla una vez
  S.ace=t===S.serving&&(!S.hits||S.hits===1&&team(S.last)!==t);
  // límite de saques directos solo para personas contra la máquina (ella sí puede encadenarlos):
  // tras uno, el siguiente se recibe casi siempre; tras dos seguidos, siempre
  {const hay=e=>!!(S.hum&&(S.hum[e*2]||S.hum[e*2+1])),cuenta=S.ace&&hay(t)&&!hay(1-t);
   S.racha=cuenta?(S.rachaT===t?S.racha:0)+1:0;S.rachaT=cuenta?t:null;
   S.shield=cuenta&&(S.racha>=2||Math.random()<.5)?t:null;S.p.forEach(q=>q.save=null)}
  if(t!==S.serving){S.serving=t;S.server[t]^=1}
  if(story&&story.solo)S.server[0]=0;
  // block out: el último toque fue del bloqueo rival y el balón acaba fuera
  S.blockout=S.blocked>=0&&S.blocked===S.last&&team(S.last)!==t&&/Fuera/.test(why);if(S.blockout)S.ace=false;
  S.state='point';S.t=0;S.p.forEach(p=>p.vx=p.vz=p.ix=p.iz=0);
  S.emo=S.emo||[]; // cada punto, un baile distinto para cada uno de los dos
  for(const k of[t*2,t*2+1]){let e;do e=1+(Math.random()*(EMOTES-1)|0);while(e===S.emo[k]||(k%2&&e===S.emo[k-1]));S.emo[k]=e}
  if(S.ace)S.emo[t*2+S.server[t]]=0; // siuuu para quien ha sacado
  S.six=S.score.slice().sort().join()==='6,7'; // 6-7 o 7-6: toca el six seven
  S.clash=!S.six&&!S.ace&&Math.random()<.35;S.clashT=0;S.clapped=false; // a veces lo celebran juntos
  S.cel=[0,0,0,0];
  if(!S.six){const both=[t*2,t*2+1],own=i=>{const e=lookOf(i).eq;return e&&!e.rn&&(e.e1||e.e2)},ace=i=>S.ace&&i===t*2+S.server[t];
    if(both.some(own)||both.some(i=>ace(i)&&(lookOf(i).eq||{}).ea))S.clash=false;
    if(!S.clash)for(const i of both)setGest(i,favGest(i,ace(i)))}
  if(story&&story.solo&&!t){S.clash=false;S.six=false;S.cel=[0,0,0,0];if(!S.emo[0])S.emo[0]=1+(Math.random()*(EMOTES-1)|0)} // jugando solo no hay celebraciones con pareja
  S.celT=Math.max(CEL_T[S.cel[t*2]]||0,CEL_T[S.cel[t*2+1]]||0); // da tiempo a verla entera
  S.ref={w:t,why:/Fuera/.test(why)?'out':/Dobles/.test(why)?'two':/Cuatro/.test(why)?'four':/red/.test(why)?'net':/debajo/.test(why)?'under':'in'};
  S.text=(S.ace?'¡Punto directo de saque!':S.blockout?'¡Block out!':why)+' Punto para '+names[t*2]+' y '+names[t*2+1];
  S.over=S.score[t]>=target&&S.score[t]-S.score[1-t]>=2;
  if(story&&story.c2)C2.after(t);
  sfx((S.over?'win':'point')+t);if(S.blockout)sfx('blockout');
}
// como en vóley playa: nadie toca dos veces seguidas, salvo quien acaba de bloquear
const maxT=t=>story&&story.max&&t===0?story.max:3;
const solo=i=>!!story&&!!story.solo&&i===0, // uno contra dos: juegas sin pareja y puedes tocar seguido
  blando=t=>!!story&&!!story.soft&&t===0;   // más vale maña que fuerza: tu equipo solo flota y finta
const canTouch=i=>solo(i)||(S.last!==i||S.blocked===i)&&!(S.possess===team(i)&&S.touches>=maxT(team(i)));
function who(t,land){
  if(story&&story.solo&&!t)return 0;
  const a=t*2,c=a+1;
  if(S.possess===t&&S.touches>0&&(S.last===a||S.last===c)&&S.blocked<0)return S.last^1;
  return dist(S.p[a],land)<=dist(S.p[c],land)?a:c;
}
function walk(p,t,dx,dz,dt,speed){ // solo marca la intención
  const l=Math.hypot(dx,dz);if(l<.05)return;
  const k=Math.min(1,l)/l*SPEED*speed*(p.spd||1);p.ix=dx*k;p.iz=dz*k;
}
function glide(p,t,dt){ // acelera y frena como una persona; en el aire conserva el impulso
  const s=side(t);
  if(p.dive>0||p.down>0){p.vx=p.vz=0}
  else if(p.y===0){
    if(p.save){p.ix=p.save.x;p.iz=p.save.z} // corre a por el saque protegido
    const a=1-Math.exp(-(p.ix||p.iz?19:23)*dt); // arranca y frena en curva, sin tirones
    p.vx=(p.vx||0)+((p.ix||0)-(p.vx||0))*a;p.vz=(p.vz||0)+((p.iz||0)-(p.vz||0))*a;
  }
  const sv=S.state==='serve'&&p===S.p[S.serving*2+S.server[S.serving]],hi=isOurs(S.court)?edge():sv?6.6:Math.max(6.1,Math.abs(p.x)),lo=sv?HX+.15:.35;
  p.x=clamp(p.x+(p.vx||0)*dt,s<0?-hi:lo,s<0?-lo:hi);if(sv)p.z=clamp(p.z,-HZ,HZ);p.z=clamp(p.z+(p.vz||0)*dt,-3.35,3.35);
  benchBlock(p);
  if(Math.abs(p.x)<.75&&Math.abs(Math.abs(p.z)-BZ)<.32)p.z=Math.sign(p.z)*(BZ+(Math.abs(p.z)<BZ?-.32:.32));
  p.ix=p.iz=0;
}
const jump=p=>{if(p.y===0&&p.dive<=0&&p.down<=0){p.vy=4.3;sfx('jump')}};
function dive(p,t,to){
  if(p.y>0||p.dive>0||p.down>0||p.cool>0)return;
  const dx=to.x-p.x,dz=to.z-p.z,l=Math.hypot(dx,dz)||1;
  Object.assign(p,DEF.choose(p,t,to));
  const d=Math.min(l,(p.mv===0||p.mv===4?2.15:1.8)*(p.far||1)*(trait(S.p.indexOf(p),'nico')?1.1:trait(S.p.indexOf(p),'mas')?1.15:1)); // el pancake estira un poco más; Santi y Odín, mucho
  p.dive=.34;p.dx=dx/l*d/.3;p.dz=dz/l*d/.3;p.face=Math.atan2(dx,dz);sfx('dive');
}
function fallTime(h){const b=S.b,g=b.g||G;return(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*g*(b.y-h))))/g}
// el compañero automático de una persona no regala las fáciles: solo puede fallar remates, saques de potencia y fintas
const isMate=i=>!S.hum[i]&&!!S.hum[i^1];
function cpu(i,active,land,dt){
  const p=S.p[i],t=team(i),s=side(t),coming=S.state==='play'&&Math.sign(land.x)===s,b=S.b;
  const L=lvlOf(t);
  const sure=isMate(i)&&!(S.hard&&(S.possess!==t||!S.touches))&&!S.feint, // balón fácil para tu compañero
    quick=sure&&!(story&&story.hurt); // en «Pareja tocada» sigue llegando a pocas
  let gx=s*(i%2?3.5:2),gz=i%2?1.25:-1.25,blocking=false;
  // sitio de espera: el bloqueador fijo delante; si no lo hay, nadie va siempre adelantado
  if(!(S.bench&&t===1)&&!isMate(i)&&!S.hum[i]){
    const mio=sv(i).bloq||0,suyo=sv(i^1).bloq||0;
    if(S.state==='play'&&!coming&&S.possess!==t)gx=s*(i===bloqueador(t)?1.2:3.2);
    else gx=s*(mio||suyo?(mio>suyo?1.7:3.3):2.75);
    if(S.rally===0&&S.touches===0&&t!==S.serving)gx=s*2.95; // para recibir el saque, los dos a la misma altura: ninguno es un blanco fácil
  }
  if(coming&&i===active){gx=land.x+s*.1;gz=land.z}
  else if(coming&&S.possess===t){gx=s*(S.touches===1?2.7:3.2);gz=clamp(-land.z,-1.4,1.4);
    if(S.touches===1&&!S.bench&&!isMate(i^1)){ // soy quien va a atacar: elijo zona y espero ahí, detrás del balón
      if(!S.via||S.via.h!==S.hits||S.via.i!==i)S.via={i,h:S.hits,z:zona(i,t)};
      gz=S.via.z}
  }
  else if(!coming&&S.state==='play'&&S.possess!==t&&i===bloqueador(t)&&!isMate(i)&&Math.abs(b.x)<1.8&&S.touches>=2){
    if(S.plan[i]===undefined)S.plan[i]=Math.random()<(sv(i).bloq?.85:L.block);
    if(S.plan[i]){gx=s*.45;gz=clamp(b.z,-2.4,2.4);blocking=true}
  }
  const muro=S.bench&&t===1&&!coming&&S.plan.muro?S.plan.muro.indexOf(p):-1;
  if(muro>=0){const cruza=b.vx>1.5?b.z+b.vz*Math.max(0,-b.x/b.vx):b.z; // se ponen por donde va a pasar
    gx=s*.4;gz=clamp(cruza+(S.plan.err||0)+(muro?(p.z<S.plan.muro[0].z?-.7:.7):0),-2.4,2.4);blocking=true}
  const carril=S.bench&&t===1&&S.possess===t&&S.touches===1&&p.ap&&p!==story.setter&&i!==active;
  if(carril){gx=p.ap.x;gz=p.ap.z}
  // en el 4 contra 4 cada alevín vuelve a su puesto
  if(p.slot&&S.bench&&t===1&&!blocking&&!(coming&&(i===active||S.possess===t))){gx=p.slot.x;gz=p.slot.z}
  // tu compañero no bloquea (eso lo decides tú): en cuanto el balón va al otro campo baja a defender contigo, por el lado libre
  if(isMate(i)&&!(coming&&(i===active||S.possess===t))){
    const me=S.p[i^1];
    if(!p.lane)p.lane=i%2?1:-1;
    if(Math.abs(me.z)>.35)p.lane=me.z>0?-1:1;
    gx=s*(Math.abs(me.x)<1.5?3:clamp(Math.abs(me.x),2.8,3.4));gz=p.lane*1.35;
  }
  // gemelos: cuando coloca Sebas, Juanjo entra de primer tiempo (por el centro o por las alas) y salta a la vez que él
  const R0=S.rap;
  if(R0&&(S.state!=='play'||R0.rally>S.rally||R0.cd===undefined&&(S.possess!==R0.t||S.touches!==1)))S.rap=null;
  if(!S.rap&&coming&&S.possess===t&&S.touches===1&&S.first&&!S.dug&&i===active&&sv(i).jset&&sv(i).quick&&sv(i^1).quick&&!S.hum[i^1]&&S.rapNo!==S.rally){
    if(Math.random()<(sv(i).veloz||.8))S.rap={t,k:i^1,rally:S.rally,z:[-2.15,0,2.15][Math.random()*3|0]};else S.rapNo=S.rally}
  if(S.rap&&S.rap.k===i){
    if(S.rap.cd===undefined){if(p.y===0)walk(p,t,(s*.75-p.x)*4,(S.rap.z-p.z)*4,dt,L.speed)}
    else{S.rap.cd-=dt;if(S.rap.cd<=0){const d=Math.hypot(S.b.x-p.x,S.b.z-p.z);S.rap=null;
        if(p.y>.15&&d<1.3){ // el primer tiempo busca la banda donde no hay nadie
          const o=(1-t)*2,z=S.p[o].z+S.p[o+1].z;return hit(i,'atk',.2+Math.random()*.7,(z>0?-1:1)*(.5+Math.random()*.45))}}}
    if(S.rap)return;
  }
  let dbl=false; // quien bloquea fijo no espera a reaccionar
  // Santi es el líbero: nunca salta al bloqueo. Con él, Pedrito es siempre quien bloquea
  if(!coming&&S.state==='play'&&S.possess!==t){
    if(trait(i,'nico')){blocking=false;gx=s*3.4;gz=clamp(-b.z*.4,-1.4,1.4)}
    else if(trait(i^1,'nico')&&S.touches>=1){blocking=true;dbl=true;gx=s*.4;gz=clamp(b.z,-2.4,2.4);
      if(S.touches>=2&&b.vy<0&&b.y<BAR+1.5&&Math.abs(p.x)<.8&&[S.p[(1-t)*2],S.p[(1-t)*2+1]].some(a=>a.y>.35&&Math.abs(a.x)<1.3&&Math.hypot(a.x-b.x,a.z-b.z)<1.4))jump(p)}
  }
  // el especialista del bloqueo sube en cuanto tienen el balón y salta a la vez que el rematador
  if(!coming&&S.state==='play'&&S.possess!==t&&S.touches>=1&&sv(i).bloq&&i===bloqueador(t)){
    if(S.plan.sube===undefined)S.plan.sube=Math.random()<(trait(i,'titan')?.92:sv(i).bloq>=1?.7:.6);
    if(S.plan.sube){gx=s*.4;gz=clamp(b.z,-2.4,2.4);blocking=true;dbl=true;
      if(p.y===0&&Math.abs(p.x)<.9&&b.vy<0&&b.y<BAR+1.6&&[S.p[(1-t)*2],S.p[(1-t)*2+1]].some(a=>a.y>.3&&Math.abs(a.x)<1.4&&Math.hypot(a.x-b.x,a.z-b.z)<1.5))jump(p)}
  }
  const smash=coming&&i===active&&S.possess===t&&S.touches===maxT(t)-1&&L.block>0;
  let carrera=false; // el atacante espera fuera y entra en carrera cuando baja la colocación
  if(smash){const at=predict(BAR+.45);if(Math.sign(at.x)===s){
    const d=Math.hypot(at.x+s*.05-p.x,at.z-p.z);carrera=p.y>0||fallTime(BAR+.45)<d/(SPEED*L.speed)+(L.iq?.5:.3);
    if(carrera){gx=at.x+s*.05;gz=at.z}else{gx=s*clamp(Math.abs(at.x)+1.9,2.2,3.2);gz=at.z}}}
  const saca=S.rally===0&&S.state==='play'&&trait(i,'recibe'); // Santi y Pedrito, atentos al saque
  if(S.t>(L.firme&&!S.hard?.3:saca?.4:1)*(muro>=0||dbl?0:quick?Math.min(L.react,.08):L.react*(S.hard?1.5:1)+(S.feint?(.24+L.react*.6)*(sv(i).lee?.3:1):0))&&Math.hypot(gx-p.x,gz-p.z)>.06)walk(p,t,(gx-p.x)*(carrera?8:3),(gz-p.z)*(carrera?8:3),dt,(S.plan.giveup===t?.4:1)*(quick||L.firme&&!S.hard?Math.max(L.speed,1):L.speed)*(saca?1.3:1)*(trait(i,'mas')?1.04:1));
  if(blocking&&muro<0&&b.vx*s>1.5&&Math.abs(b.x)<1&&b.y>BAR-.2)jump(p);
  // el muro salta con el rematador, como en la pista: esperar a ver el golpe es llegar tarde
  if(muro>=0&&S.plan.salta&&S.touches===2&&Math.abs(p.x)<.8&&b.vy<0&&b.y<BAR+1.5&&[S.p[0],S.p[1]].some(a=>a.y>.35&&Math.abs(a.x)<1.3&&Math.hypot(a.x-b.x,a.z-b.z)<1.4))
    for(const q of S.plan.muro)if(Math.abs(q.x)<1.1&&q.y===0&&S.p.includes(q))jump(q); // los dos del muro saltan a la vez
  if(i!==active||S.state!=='play'||Math.sign(b.x)!==s||S.plan.miss===t||S.plan.giveup===t||S.possess===t&&S.touches>=3)return;
  const touches=S.possess===t?S.touches:0;
  const soon=b.y+b.vy*.35-G*.06;
  if(smash&&p.y===0&&b.vy<1&&soon<BAR+.6&&soon>BAR&&dist(p,predict(BAR+.45))<(L.iq?.95:.6))jump(p);
  if(sv(i).jset&&touches===1&&S.first&&!S.dug){ // con buena recepción colocan siempre en salto
    if(p.y===0&&!(p.vy>0)&&p.dive<=0&&b.vy<2&&fallTime(2.5)<.42&&dist(p,predict(2.5))<.8){jump(p);p.cj=true;
      const a=S.rap&&S.rap.k===(i^1)?S.p[i^1]:null; // el del primer tiempo salta ya
      if(a){if(a.y===0&&a.dive<=0&&a.down<=0&&Math.hypot(a.x-s*.75,a.z-S.rap.z)<1.2){jump(a);S.rap.up=true}else S.rap=null}}
    if(p.cj){
      if(p.y===0&&!(p.vy>0))p.cj=false; // no llegó arriba: la toca desde el suelo
      else{if(p.cool<=0&&inReach(p)&&(b.vy<0&&b.y-p.y<=2||p.vy<0&&p.y<.35)){p.cj=false;hit(i,'pass');
          const a=S.rap&&S.rap.up&&S.p[S.rap.k];
          if(a&&a.y>.15&&S.state==='play'){const T=.27,tx=a.x-s*.22,tz=a.z;S.rap.cd=T; // colocación tensa y directa a su mano
            Object.assign(S.b,{vx:(tx-S.b.x)/T,vz:(tz-S.b.z)/T,vy:(BAR+.5-S.b.y+G*T*T/2)/T,g:G,cv:0,fl:false});S.text='¡Primer tiempo!'}
          else S.rap=null;
          return}return}
    }else if(b.y>2.3||fallTime(2.5)>0&&b.vy>-2)return; // espera a que baje para saltar
  }
  const up=p.y>.3&&b.y>BAR+.25;
  if(p.cool<=0&&inReach(p)&&b.vy<0&&(up?b.y<p.y+2.55:p.y===0&&b.y<2.15)){
    const over=touches>=maxT(t)-1||(touches===1&&!isMate(i)&&Math.random()<.1); // tu compañero siempre te la coloca
    // los remates se le escapan mucho más que las bolas fáciles
    const miss=!sure&&!(S.shield===S.serving&&t!==S.shield)&&!(lvlOf(t).firme&&!(S.hard&&touches===0))&&Math.random()<(S.rally===0&&trait(i,'recibe')?.35:1)*(S.hard&&touches===0?L.miss*2+(.2+(S.super?.3:0)+(S.pserve?.12:0))*(L.def??1):L.miss*.6*(1+S.rally*.04))+(S.feint&&!sv(i).lee?.14:0);
    if(miss){S.plan.miss=t;p.swing=.3;return}
    if(!over)return hit(i,'pass');
    const foes=[S.p[(1-t)*2],S.p[(1-t)*2+1]];
    let best,score=-1;
    for(let k=0;k<(L.iq||6);k++){const a=Math.random()*2-1,z=Math.random()*1.8-.9,x=-s*(2.75+a*1.65),zz=z*2.4;
      const d=Math.min(...foes.map(f=>Math.hypot(f.x-x,f.z-zz)));if(d>score){score=d;best=[a,z]}}
    // los buenos dejan la finta cuando les saltan al bloqueo o los ven muy atrás
    const finta=up&&L.iq&&Math.random()<(foes.some(f=>f.y>.25&&Math.abs(f.x)<1)?.22:foes.every(f=>Math.abs(f.x)>2.6)?.15:.03);
    hit(i,up?'atk':'over',finta?-1:best[0]*.8,best[1]);
  }else if(touches>0||S.rally>0){
    const at=predict(.6);
    if(b.vy<0&&fallTime(.6)<.4&&!canRun(p,at)&&dist(p,at)<2.6&&(quick||Math.random()<L.speed*.12))dive(p,t,at);
  }
}
// ¿llega corriendo? solo si no, merece la pena la plancha
const canRun=(p,at)=>{const d=dist(p,at),r=S.hard?.68:.9;return d<=r-.05||d-(r-.1)<=SPEED*Math.max(0,fallTime(.6)-.05)}; // cuenta el alcance real: antes a veces no se lanzaba y no llegaba
// altura ideal de contacto: recepción de antebrazos, colocación de dedos y remate en salto
const IDEAL=[1,1.9,2.95];
const touchNo=t=>S.possess===t?Math.min(S.touches,2):0;
const idealH=t=>{const b=S.b,g=b.g||G;return Math.min(IDEAL[touchNo(t)],(b.vy>0?b.y+b.vy*b.vy/2/g:Math.max(S.top||0,b.y))-.05)}; // ya bajando, cuenta lo alto que llegó
// segundos que faltan para el momento ideal (negativo: ya ha pasado)
function timeTo(h){const b=S.b;return b.vy<0&&b.y<h?-(h-b.y)/Math.max(-b.vy,1):fallTime(h)}
function spikeTime(p){ // lo mismo para el remate, contando que el jugador está en el aire
  const b=S.b,g=b.g||G;let by=b.y,bv=b.vy,py=p.y,pv=p.vy;
  if(by-py<=2.1&&bv<pv)return-(2.1-(by-py))/Math.max(pv-bv,1);
  for(let t=1/60;t<1.2;t+=1/60){bv-=g/60;by+=bv/60;pv-=G/60;py=Math.max(0,py+pv/60);if(by-py<=2.1&&bv<pv)return t}
  return 1.2;
}
// 2 perfecto, 1 bien, 0 regular: manda lo peor de la colocación y del momento de pulsar
function judge(i,err,smash){ // el remate perdona un poco más que la recepción y la colocación
  const p=S.p[i],d=dist(p),e=Math.abs(err),
    peq=sv(S.last).sv==='odin'&&team(S.last)!==team(i)?.78:1, // ante Odín el aro es más pequeño: hay que colocarse mejor
    pos=d<=(smash?.62:.45)*peq?2:d<=(smash?.88:.72)*peq?1:0,time=e<=(smash?.22:.14)?2:e<=(smash?.42:.28)?1:0;
  const g=p.dive>0?0:Math.min(pos,time),why=pos<time?'colócate mejor':err>0?'pronto':'tarde';
  S.judge={n:((S.judge&&S.judge.n)||0)+1,i,g,text:p.dive>0?'¡Salvada!':g===2?'¡PERFECTO!':g===1?'Bien · '+why:why.charAt(0).toUpperCase()+why.slice(1)};
  p.g=g;
  if(g===2&&PREFS.vib&&(!net.on||i===net.me))navigator.vibrate?.(30);
}
// dónde pide el balón quien va a atacar: si ya está en una banda suele quedarse, y busca el lado sin bloqueo
function zona(i,t){
  const p=S.p[i];
  if(Math.abs(p.z)>.9&&Math.random()<.7)return Math.sign(p.z)*2.15;
  return alas(t)*2.15;
}
// quién sube al bloqueo: el especialista si lo hay; si no, al que le pille mejor y, en la duda, el que acaba de atacar
function bloqueador(t){
  const a=t*2,c=a+1,fa=sv(a).bloq||0,fc=sv(c).bloq||0;
  if(fa||fc){ // los gemelos se turnan alguna vez: se decide una vez por punto
    const k=S.score[0]+S.score[1],q=(S.bq=S.bq||[])[t];
    if(q&&q.k===k)return q.i;
    const main=fa>=fc?a:c,i=Math.random()<Math.max(fa,fc)?main:main^1;S.bq[t]={k,i};return i}
  if(S.plan['bq'+t]===undefined){
    const z=clamp(S.b.z,-2.4,2.4),d=[a,c].map(i=>Math.hypot(Math.abs(S.p[i].x)-.45,S.p[i].z-z)),u=S.atk&&S.atk[t];
    S.plan['bq'+t]=Math.abs(d[0]-d[1])<1.2&&(u===a||u===c)?u:d[0]<=d[1]?a:c}
  return S.plan['bq'+t];
}
// los rivales mueven la red: casi siempre colocan por 4 o por 2, y más hacia el lado que deja libre quien bloquea
function alas(t){
  if(Math.random()<.2)return 0;
  const o=(1-t)*2,f=Math.abs(S.p[o].x)<Math.abs(S.p[o+1].x)?S.p[o]:S.p[o+1],lado=Math.abs(f.z)>.5?-Math.sign(f.z):0;
  return lado&&Math.random()<.4?lado:Math.random()<.5?-1:1;
}
// defensa de la persona: corre a por el balón y, si de verdad no llega, se lanza
function defend(i,t,inp,ax,az){
  const p=S.p[i],s=side(t),b=S.b;
  const at=predict(.6),coming=Math.sign(at.x)===s;
  if(p.stamp!==S.rally){p.stamp=S.rally;p.err=null}
  if(inp.tap.def&&coming){
    p.want=Math.max(p.want,1.1);p.over=false;
    const err=timeTo(idealH(t))+(inp.lag||0); // en online se descuenta el retardo
    if(p.err===null&&err<.9)p.err=err; // cuenta la primera pulsación: no vale aporrear
  }
  if(p.want<=0)return;
  p.want-=dt0;
  if(inp.held.def){p.want=Math.max(p.want,.15);if(inp.hold>.35&&!(S.touches===1&&maxT(t)>2))p.over=true} // en el segundo toque mantener no la pasa: se coloca
  const due=b.vy<0&&b.y<=IDEAL[touchNo(t)]+.02||b.y<.75;
  if(Math.sign(b.x)===s&&p.cool<=0&&inReach(p)&&due&&canTouch(i)){judge(i,p.err===null?.5:p.err);hit(i,p.over?'over':'pass',ax,az)}
  else if(coming){
    const d=dist(p,at);
    if(!canRun(p,at)&&fallTime(.6)<.42)dive(p,t,at);
    else if(d>.6&&d<2.6&&p.dive<=0&&p.down<=0&&!(S.feint&&S.t<.3)){const ix=p.ix,iz=p.iz;walk(p,t,(at.x-p.x)*4,(at.z-p.z)*4,dt0,1);if(ix||iz){p.ix=p.ix*.5+ix*.5;p.iz=p.iz*.5+iz*.5}} // te acerca; clavar el sitio es cosa tuya
  }
}
const dt0=1/120;
const LEAD=.38; // lo que tarda el salto en llegar arriba: el aro del remate se cierra antes por eso
const thirdBall=(i,t)=>S.state==='play'&&S.possess===t&&S.touches===maxT(t)-1&&Math.sign(S.b.x)===side(t)&&canTouch(i);
// segundo toque: se puede colocar en salto o atacar directamente
const secondBall=(i,t)=>S.state==='play'&&S.possess===t&&S.touches===1&&maxT(t)>2&&Math.sign(S.b.x)===side(t)&&canTouch(i);
function setTime(p){ // cuánto falta para que el balón caiga a las manos de quien está en el aire
  const b=S.b,g=b.g||G;let by=b.y,bv=b.vy,py=p.y,pv=p.vy;
  if(by-py<=1.95&&bv<pv)return-(1.95-(by-py))/Math.max(pv-bv,1);
  for(let t=1/60;t<1.2;t+=1/60){bv-=g/60;by+=bv/60;pv-=G/60;py=Math.max(0,py+pv/60);if(by-py<=1.95&&bv<pv)return t}
  return 1.2;
}
// el saque protegido: el que recibe lo devuelve sí o sí. Que se vea natural: sale corriendo desde el saque,
// se tira en plancha si va justo, y solo al final se le acaba de acercar al balón lo que falte
function saveServe(){
  if(!S)return;S.p.forEach(q=>q.save=null);
  if(S.state!=='play'||S.shield!==S.serving)return;
  const r=1-S.serving,b=S.b,at=predict(.6);
  if(Math.sign(at.x)!==side(r)&&Math.sign(b.x)!==side(r))return;
  if(!S.hits){if(Math.abs(at.x)>HX+R||Math.abs(at.z)>HZ+R)return} // si el saque va fuera, que caiga
  else if(team(S.last)!==r)return;
  let ids=[r*2,r*2+1].filter(i=>!(i===1&&story&&story.solo));
  if(S.hits&&ids.length>1)ids=ids.filter(i=>i!==S.last); // sin dobles
  const i=ids.sort((a,c)=>Math.hypot(S.p[a].x-at.x,S.p[a].z-at.z)-Math.hypot(S.p[c].x-at.x,S.p[c].z-at.z))[0],p=S.p[i];
  const dx=at.x-p.x,dz=at.z-p.z,d=Math.hypot(dx,dz),T=b.y>.6?fallTime(.6):0;
  if(d>.3){const v=Math.min(d/Math.max(T-.08,.08),9);p.save={x:dx/d*v,z:dz/d*v}}
  if(T<.3&&d>.8){p.cool=0;dive(p,r,at)}
  if(b.vy<0&&b.y<.7&&Math.sign(b.x)===side(r)){
    
    p.x=b.x;p.z=b.z;p.cool=0;p.down=0;p.save=null;hit(i,'pass')}
}
function step(dt){
  saveServe();
  if(story&&story.c2&&!S.tut)dt*=C2.time(dt);
  if(S.intro>0){S.intro-=dt;return} // presentación de las parejas
  if(S.freeze>0){S.freeze-=dt;return} // instante congelado en el impacto
  if(S.tut){if(tutHold(dt))return;if(S.tut.rep&&attackStep()&&!(S.tut.wait>0))dt*=.55}
  S.t+=dt;S.shake=Math.max(0,(S.shake||0)-dt);
  if(S.tut)tutStep(dt);
  if(net.on&&S.state==='serve'&&!S.tut&&(S.clock+=dt)>SERVE_TIME)return point(1-S.serving,'¡Más de '+SERVE_TIME+' segundos para sacar!');
  swingStep(dt,S.state!=='serve'&&S.court!=='hall'&&!(S.state==='play'&&S.rally===0&&S.touches===0)&&!S.smash);
  if(S.state==='point'||S.state==='tutwait'){
    bounce(dt);smashStep(dt);
    S.p.forEach(p=>{p.dive=Math.max(0,p.dive-dt);p.down=Math.max(0,p.down-dt);if(p.y>0||p.vy>0){p.vy-=G*dt;p.y+=p.vy*dt;if(p.y<0)p.y=p.vy=0}});
    const fallen=fallenOf();
    if(fallen>=0){ // levantar al compañero manda sobre cualquier otra celebración
      S.clash=false;const a=S.p[fallen],h=S.p[fallen^1];
      if(!S.lift&&S.t>.3&&h.dive<=0&&h.down<=0&&!a.fling&&a.y===0){S.lift={i:fallen,t:S.t};S.clapped=false}
      if(S.lift&&!S.clapped&&liftU()>=LIFT_CLAP){S.clapped=true;sfx('clap')}
    }else S.lift=null;
    if(S.state==='point'&&S.clash){
      const k=S.serving*2;
      if(!S.clashT&&S.t>.3&&[S.p[k],S.p[k+1]].every(p=>p.dive<=0&&p.down<=0))S.clashT=S.t;
      if(S.clashT&&!S.clapped&&S.t-S.clashT>=CLASH_AT){S.clapped=true;sfx('clap')}
    }
    if(S.state==='point'&&S.t>Math.max(S.smash&&S.smash.hit.length?4.4:S.ace?4:3.4,S.clash&&S.clashT?S.clashT+2.8:0,S.celT?S.celT+.4:0,S.lift?S.lift.t+LIFT_CLAP+1.6:0)){if(S.over)return end();S.text='';setupServe()}
    return;
  }
  S.lock=(S.lock||0)-dt;
  const land=predict(.9),serverI=S.serving*2+S.server[S.serving];
  const used=new Set();
  for(const inp of[input[0],input[1]]){const[x,z]=worldDir(inp);inp.wx=x;inp.wz=z}
  for(let t=0;t<2;t++){
    const active=S.state==='serve'&&t===S.serving?serverI:who(t,land);
    S.act[t]=active;
    for(const i of[t*2,t*2+1]){
      if(S.state==='point')return;
      const p=S.p[i];
      if(i===1&&story&&story.solo){Object.assign(p,{x:-40,z:0,y:0,vx:0,vy:0,vz:0,ix:0,iz:0});S.hum[1]=false;continue}
      const inp=padFor(i,active),you=!!inp;
      S.hum[i]=you;
      const wx=you?inp.wx:0,wz=you?inp.wz:0,ax=wx*-side(t);
      if(you&&!used.has(inp)){used.add(inp);if(inp.held.def)inp.hold+=dt}
      p.cool-=dt;p.swing-=dt;
      p.fresh=you&&(inp.tap.def||inp.tap.jump)?.8:(p.fresh||0)-dt;
      if(p.dive>0){const g=2*Math.max(0,p.dive)/.34*dt;p.x=clamp(p.x+p.dx*g,t?.35:-edge(),t?edge():-.35);p.z=clamp(p.z+p.dz*g,-3.35,3.35);benchBlock(p);p.dive-=dt; // la plancha frena deslizando
        if(p.dive<=0){p.dive=0;p.down=.55;p.want=0}} // tiene que levantarse
      else p.down=Math.max(0,p.down-dt*(p.quick||1));
      if(p.y>0||p.vy>0){p.vy-=G*dt;p.y+=p.vy*dt;if(p.y<0)p.y=p.vy=0;if(S.state==='play'&&S.possess!==t&&Math.abs(p.x)<.85)p.blk=true}
      else if(p.swing<=0)p.blk=false;
      if(S.state==='serve'&&i===serverI){
        if(S.toss===null){
          if(you)walk(p,t,wx,wz,dt,.8); // libre por toda la zona de saque
          holdBall();
          if(you?inp.tap.jump&&!(S.lock>0):S.t>1.1){serveTap(i);S.cpuKind=blando(t)?'float':serveKind(i,t)}
        }else if(!S.kind){
          if(you){if(inp.tap.jump)serveTap(i,story&&(story.noPower||blando(team(i)))?'float':'power');else if(inp.tap.def)serveTap(i,'float')}
          else if(S.t-S.toss>(S.cpuKind==='power'?.55:.15))serveTap(i,S.cpuKind)
        }
        const aimA=you?ax:rnd()*.6,aimB=you?wz:rnd()*.7;
        if(S.state==='serve'&&S.jserve&&p.vy<=.5)hit(i,'jserve',aimA,aimB);
        else if(S.state==='serve'&&S.kind==='float'){
          // salto flotante (si se pide muy tarde, golpea desde el suelo)
          if(saltaFlot(i)&&!S.jfloat&&S.t-S.toss>=SERVE_AT&&S.t-S.toss<.85&&p.y===0){jump(p);S.jfloat=p.vy>0}
          if(S.jfloat?p.vy<=.5||S.b.vy<0&&S.b.y<=1.9:S.b.vy<0&&S.b.y<=2.3&&!(saltaFlot(i)&&S.t-S.toss<SERVE_AT))hit(i,'serve',aimA,aimB)}
      }else if(you){
        walk(p,t,wx,wz,dt,1); // puedes colocarte también mientras sacan
        if(S.state==='serve')continue;
        const mine=Math.sign(S.b.x)===side(t);
        if(p.y===0&&!(p.vy>0))p.feint=false;
        else if(inp.tap.def){
          if(p.jset||secondBall(i,t)){if(!p.jset){p.jset=true;p.spike=0;p.serr=setTime(p)+(inp.lag||0)}} // en el segundo toque: colocación en salto
          else{p.feint=true; // mismo ataque, pero la deja corta
            if(p.spike<=0){p.serr=spikeTime(p)+(inp.lag||0);p.spike=clamp(p.serr,0,.6)+.25}}}
        if(inp.tap.jump){
          if(p.y===0){p.feint=false;p.spike=0;p.jset=false;p.help=(thirdBall(i,t)||secondBall(i,t))&&p.down<=0&&p.dive<=0;jump(p)} // 1º salta
          else if(p.spike<=0){p.jset=false;p.serr=spikeTime(p)+(inp.lag||0);p.spike=clamp(p.serr,0,.6)+.25} // 2º remata
        }
        if(p.help&&p.y>.1){ // en el aire se acomoda un poco hacia el balón
          const at=predict(Math.min(2.9,p.y+2.05)),dx=at.x-p.x,dz=at.z-p.z,d=Math.hypot(dx,dz);
          if(d>.05&&d<1.5&&Math.sign(at.x)===side(t)){const k=Math.min(d,2.6*dt)/d;p.x+=dx*k;p.z+=dz*k;if(p.x*side(t)<.35)p.x=side(t)*.35}
        }
        if(p.spike>0){p.spike-=dt;
          const due=S.b.y-p.y<=2.12||p.vy<0&&p.y<.35; // golpea en el punto ideal
          if(p.y>.15&&mine&&p.cool<=0&&inReach(p)&&due){judge(i,p.serr,true);p.spike=0;hit(i,'atk',ax,wz)}}
        if(p.jset){
          if(p.y===0&&!(p.vy>0))p.jset=false;
          else if(mine&&p.cool<=0&&inReach(p)&&secondBall(i,t)&&(S.b.y-p.y<=1.95||p.vy<0&&p.y<.35)){judge(i,p.serr,true);p.jset=false;hit(i,'pass',ax,wz)}}
        if(p.y===0&&!(p.vy>0)&&p.down<=0)defend(i,t,inp,ax,wz);
      }else if(!S.tut)cpu(i,active,land,dt);
    }
    for(const i of[t*2,t*2+1])if(!(i===1&&story&&story.solo))glide(S.p[i],t,dt);
  }
  used.forEach(inp=>inp.tap={});
  if(S.state==='serve'){
    if(S.toss!==null){S.b.vy-=G*dt;S.b.y+=S.b.vy*dt;if(S.b.vy<0&&S.b.y<1){holdBall();S.t=0}}
    return;
  }
  if(S.state!=='play')return;
  const b=S.b,px=b.x;
  if(b.vy>0)S.top=b.y+b.vy*b.vy/2/(b.g||G);
  const touched=fly(b,dt);
  if(b.swDone){b.swDone=false;S.hard=false} // se apaga la estela: la única pista
  if(touched){b.cv=0;b.sw=null}
  if(touched){sfx(touched===2?'net':'bar');S.hard=false;
    if(touched!==2){S.post=Math.sign(px)||1;S.text=S.court==='hall'?'¡Toca la cinta!':'¡Al poste!'}S.sw.forEach(w=>w.w+=(px<0?1:-1)*.5)
    if(touched===2&&S.touches===0&&S.rally===0)return point(1-team(S.last),'¡Saque a la red!')}
  // si cruza por debajo de la barra sin dar en un columpio, es falta
  if(px*b.x<0&&b.y<BAR&&Math.abs(b.z)<netHalf()){
    const n=S.rally===0&&S.touches===0&&S.court!=='hall'?SWZ.findIndex(z=>Math.abs(b.z-z)<.55):-1; // solo el saque mueve así el columpio
    if(n>=0){const dir=Math.sign(b.vx)||1;S.sw[n].w=dir*4.1;S.smash={n,t:0,hit:[]};b.x=-dir*.25;b.vx*=-.3;b.vy=2.2;S.shake=.25;sfx('metal')}
    return point(1-team(S.last),n>=0?'¡Columpiazo! Saque por debajo.':'¡Por debajo!');
  }
  if(S.post&&b.x*S.post<-.45){S.post=0;S.text=S.court==='hall'?'¡Pasa tocando la cinta!':'¡Pasa tocando el poste!'}
  const t=b.vx>0?1:0,s=side(t);
  // lo que sale de un bloqueo no se vuelve a bloquear solo: el rematador, aún en el aire, le daba sin querer y el block out se contaba al revés
  if(S.possess!==t&&!(S.blocked>=0&&S.blocked===S.last)&&px*s<.3&&b.x*s>-.3&&b.y>BAR-.1&&!(S.feint&&b.y>BAR+.3)){ // la finta alta pasa por encima de las manos
    const soft=S.super; // el ataque lila no se para: el bloqueo solo lo levanta
    const i=[t*2,t*2+1].find(i=>{const p=S.p[i];return p.y>.2&&Math.abs(p.x)<.8&&Math.abs(p.z-b.z)<(soft?.45:trait(i,'titan')?.85:trait(i,'wall')?.78:.55)&&b.y<p.y+2.75});
    if(i!==undefined){
      b.g=G;b.fl=false;b.safe=false;
      if(soft){b.x=s*.3;b.vx=s*1.2;b.vz=rnd()*.6;b.vy=5} // sube hacia atrás, para el compañero
      else{b.x=s*.25;b.vx*=-.6;b.vz=b.vz*.5+rnd();b.vy=Math.min(b.vy,.5);
        const T=(b.vy+Math.sqrt(b.vy*b.vy+2*G*(b.y-R)))/G; // cae siempre dentro: el block out va por el otro lado
        b.vz=(clamp(b.z+b.vz*T,-HZ+.3,HZ-.3)-b.z)/T;b.vx=(clamp(b.x+b.vx*T,-HX+.4,HX-.4)-b.x)/T}
      // el bloqueo cuenta como primer toque: quedan dos
      // a veces solo roza las manos y sale despedido fuera (sobre todo por el borde o con un remate fuerte): block out
      const borde=Math.abs(S.p[i].z-b.z)>.3,humano=S.hum[(1-t)*2]||S.hum[(1-t)*2+1],
        off=!soft&&!S.tut&&Math.random()<(trait(i,'wall')?(S.hard&&humano?(borde?.45:.08):0):(S.hard?.2:.08)+(borde?.25:0)); // contra un muro, buscando el borde de las manos
      // block out ganador: sale siempre por el campo de quien bloquea, y a veces tan rápido que nadie llega
      // (más si el bloqueo llega tarde, todavía subiendo, o si el remate viene muy fuerte)
      const lost=off&&Math.random()<Math.min(.75,.35+(S.hard?.25:0)+(S.p[i].vy>1.5?.2:0));
      if(off)glance(b,s,S.p[i],lost);
      Object.assign(S,{chain:0,dug:false,super:false,possess:t,touches:1,last:i,blocked:i,t:0,text:soft?'¡Toque de bloqueo! Quedan 2 toques':off?'¡Sale de las manos!':'¡BLOQUEO!',shake:.2,plan:lost?{giveup:t,miss:t}:{},hard:false});
      if(S.tut)S.tutHit={i,type:'block'};
      S.top=b.y;b.cv=0;b.sw=null;S.p[i].pose='block';S.p[i].blk=true;S.p[i].swing=.3;sfx('block');
    }
  }
  if(isOurs(S.court)&&b.z<-BZ-.2&&b.x>-1.3&&b.y<2){point(1-team(S.last),'¡Fuera! A la torre.');b.z=-BZ-.2;b.vz*=-.3;return}
  if(isOurs(S.court)&&Math.abs(b.x)>FENCE-R&&b.y<.85){point(1-team(S.last),'¡Fuera! A la valla.');b.x=Math.sign(b.x)*(FENCE-R);b.vx*=-.3;return}
  if(b.y<R){
    b.y=R;
    if(Math.abs(b.x)>HX+R||Math.abs(b.z)>HZ+R)point(1-team(S.last),'¡Fuera!');
    else point(b.x<0?1:0,S.hard?'¡Puntazo!':'¡Punto!');
  }
}
function bounce(dt){const b=S.b;fly(b,dt);if(b.y<R){if(b.vy<-1.6&&!(net.on&&!net.host))sfx('bounce');b.y=R;b.vy=Math.abs(b.vy)*.45;b.vx*=.7;b.vz*=.7}}

/* ---------- sonido: todo generado aquí (sin archivos ni derechos) ---------- */
let ac,out,musicBus,fxBus,noiseBuf,cityGain,sndN=0,heard=0;
const AUDIO={music:true,fx:true,mvol:80,fvol:80};
const PREFS={eco:false,vib:true};
try{Object.assign(PREFS,JSON.parse(localStorage.getItem('voley-ajustes')||'{}'))}catch(e){}
try{Object.assign(AUDIO,JSON.parse(localStorage.getItem('voley-audio')||'{}'))}catch(e){}
function audioStart(){
  if(ac){if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});return} // en iPhone puede quedarse «interrumpido»
  try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  out=ac.createDynamicsCompressor();out.threshold.value=-12;out.knee.value=8;out.ratio.value=8;out.attack.value=.003;out.release.value=.2;
  out.connect(ac.destination);
  musicBus=ac.createGain();fxBus=ac.createGain();musicBus.connect(out);fxBus.connect(out);audioLevels();
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  beds();loadClaps();
  seqTimer=setInterval(sequencer,90);ac.resume();
}
// al volver de segundo plano el móvil puede dejar el audio mudo aunque diga que funciona: se monta de nuevo
let seqTimer,away=false,wake=false,keepBeat=0;
function audioRebuild(){
  if(!ac||document.hidden)return;
  const old=ac;clearInterval(seqTimer);if(mode)keepBeat=beat;ac=null;soft=null;mode='';nextAt=0;
  try{old.close().catch(()=>{})}catch(e){}
  audioStart();
}
function audioAway(){away=true;if(ac)ac.suspend().catch(()=>{})}
function audioBack(){if(!away||document.hidden)return;away=false;if(ac){wake=true;audioRebuild()}}
function audioLevels(){ // con música suena aunque el iPhone esté en silencio
  try{if(navigator.audioSession)navigator.audioSession.type=AUDIO.music?'playback':'ambient'}catch(e){}
  if(!ac)return;musicBus.gain.value=AUDIO.music?1.9*AUDIO.mvol/80:0;fxBus.gain.value=AUDIO.fx?1.5*AUDIO.fvol/80:0}
function tone(f,len,{type='triangle',vol=.2,at=0,to,bus=fxBus,attack=.005}={}){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(bus);o.start(t);o.stop(t+len+.05);
  // el altavoz del móvil casi no da graves: se les suma un armónico que sí se oye
  if(type==='sine'&&f<260)tone(f*3,len*.7,{type:'triangle',vol:vol*.35,at,to:to&&to*3,bus,attack});
}
function hiss(len,{vol=.2,at=0,f=1000,to,q=1,kind='bandpass',bus=fxBus}={}){
  const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;
  b.type=kind;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+len);b.Q.value=q;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.connect(b).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+len+.05);
}
const notes=(list,step,o)=>list.forEach((f,n)=>tone(f,step*2.2,{...o,at:n*step}));
const SOUNDS={
  bump(){tone(190,.16,{type:'sine',vol:.55,to:75});hiss(.07,{vol:.35,f:700})},                 // antebrazos: golpe sordo
  set(){tone(520,.1,{type:'sine',vol:.25,to:390});hiss(.05,{vol:.16,f:2400})},                 // dedos: toque suave
  hit(){tone(230,.14,{type:'sine',vol:.45,to:90});hiss(.09,{vol:.4,f:1100})},
  spike(){hiss(.12,{vol:.8,f:2600,to:600});tone(160,.22,{type:'sine',vol:.7,to:45});hiss(.3,{vol:.25,f:500,to:2500,at:.03})},
  perfect(){SOUNDS.spike();notes([784,1047,1319,1568],.055,{type:'square',vol:.09})},
  power(){tone(120,.45,{type:'sawtooth',vol:.35,to:38});hiss(.35,{vol:.55,f:3200,to:300});tone(70,.35,{type:'sine',vol:.7,to:30})},
  float(){hiss(.45,{vol:.22,f:500,to:1800,q:3});tone(330,.2,{type:'sine',vol:.25,to:500})},
  block(){tone(130,.2,{type:'square',vol:.3,to:60});hiss(.12,{vol:.5,f:420})},
  dive(){hiss(.42,{vol:.35,f:900,to:250,kind:'lowpass'})},
  jump(){hiss(.14,{vol:.13,f:400,to:1400})},
  splash(){hiss(.16,{vol:.22,f:2600,to:900,q:.7});hiss(.1,{vol:.1,f:6000,kind:'highpass'})},
  thunder(){hiss(.18,{vol:.6,f:2200,to:300,q:.5});hiss(2.6,{vol:.9,f:420,to:60,kind:'lowpass',at:.05});hiss(1.6,{vol:.5,f:200,to:80,kind:'lowpass',at:.55});tone(55,1.8,{type:'sine',vol:.5,to:28,at:.05})},
  bounce(){tone(120,.13,{type:'sine',vol:.35,to:65});hiss(.08,{vol:.18,f:350,kind:'lowpass'})},
  metal(){tone(410,.5,{type:'square',vol:.07});tone(653,.45,{type:'sine',vol:.14});tone(1130,.3,{type:'sine',vol:.08})}, // columpio
  net(){hiss(.22,{vol:.3,f:900,to:300,q:.8});tone(95,.14,{type:'sine',vol:.2,to:60})},
  bar(){tone(290,.35,{type:'sine',vol:.35});tone(780,.25,{type:'square',vol:.06})},
  toss(){tone(300,.1,{type:'sine',vol:.14,to:520})},
  clap(){hiss(.09,{vol:.5,f:1700,q:.9});hiss(.05,{vol:.35,f:3200,at:.012});tone(190,.09,{type:'sine',vol:.3,to:80});notes([988,1319,1568],.06,{type:'triangle',vol:.14})},
  // punto ganado: silbato del árbitro y, detrás, las palmas
  pointWon(){SOUNDS.whistle();palmas(.85)},
  // punto perdido: un «uuuh» de la grada y tres notas que caen
  pointLost(){SOUNDS.whistle();hiss(1.3,{vol:.38,f:620,to:230,q:2.2,at:.15});[[392,.2],[330,.45],[262,.72]].forEach(([f,at],n)=>{tone(f,n<2?.25:.7,{type:'sawtooth',vol:.18,at,to:n<2?f*.97:f*.8});tone(f/2,n<2?.25:.7,{type:'sine',vol:.48,at})});
    tone(75,.4,{type:'sine',vol:.95,to:35,at:.72})},
  matchWon(){SOUNDS.whistle();palmas(.7,1.15,6.4,2.2);[[523,0,.14],[523,.16,.14],[523,.32,.14],[659,.48,.4],[587,.9,.14],[659,1.06,.14],[784,1.22,.2],[1047,1.5,1.3]].forEach(([f,at,len])=>{tone(f,len,{type:'square',vol:.21,at:at+.95});tone(f/2,len,{type:'sawtooth',vol:.18,at:at+.95});tone(f*1.5,len,{type:'triangle',vol:.08,at:at+.95})});
    for(const at of[.95,1.43,2.45,3.05])tone(95,.3,{type:'sine',vol:.95,to:40,at});hiss(1.6,{vol:.26,f:6000,at:2.45,kind:'highpass'})},
  matchLost(){SOUNDS.whistle();hiss(2,{vol:.32,f:560,to:180,q:2,at:.2});[[440,.2,.4],[415,.65,.4],[392,1.1,.4],[294,1.55,1.4]].forEach(([f,at,len])=>{tone(f,len,{type:'sawtooth',vol:.16,at,to:f*.94});tone(f/2,len,{type:'sine',vol:.48,at})})},
  unlock(){notes([523,659,784,1047,784,1047,1319],.11,{type:'triangle',vol:.22});hiss(.7,{vol:.18,f:3000,to:7000})},
  blockout(){tone(150,.3,{type:'sine',vol:.6,to:50});hiss(.25,{vol:.45,f:1800,to:300});notes([523,784,1047],.08,{type:'triangle',vol:.16})},
  great(){notes([988,1319],.07,{type:'sine',vol:.16})},
  whistle(){pito(0,.8)},        // final del punto: pitido largo del árbitro
  serveWhistle(){pito(0,.2)},  // permiso para sacar: pitido corto
  win(){SOUNDS.whistle();notes([523,659,784,1047,784,1047],.13,{type:'square',vol:.12})},
  cheer(){if(S&&S.court==='hall')return;const v=.07;hiss(1,{vol:v,f:700,to:1500,q:.8,at:.2}); // aplauso, solo en el parque
    for(let n=0;n<9;n++)hiss(.05,{vol:v*.7,f:1200+Math.random()*1200,at:.3+Math.random()*.8})},
  click(){tone(620,.07,{type:'square',vol:.08,to:880})},
};
const bell=(f,at,len,v)=>{tone(f,len,{type:'sine',vol:v,at});tone(f*2,len*.65,{type:'triangle',vol:v*.28,at});tone(f*3.01,len*.3,{type:'sine',vol:v*.12,at})};
function pito(at,len){ // silbato de árbitro: tres cámaras casi afinadas (su choque da el "rrr" áspero), soplido y arranque que sube
  const t=ac.currentTime+at,end=t+len,env=ac.createGain(),amp=ac.createGain(),trill=ac.createOscillator(),depth=ac.createGain(),wob=ac.createGain();
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.17,t+.012);env.gain.setValueAtTime(.17,end-.035);env.gain.linearRampToValueAtTime(0,end);
  trill.frequency.value=43;depth.gain.value=55;trill.connect(depth);wob.gain.value=.22;trill.connect(wob);amp.gain.value=.78;wob.connect(amp.gain);
  for(const[f,v]of[[3150,1],[3420,.8],[3710,.45],[6300,.18],[6840,.12]]){const o=ac.createOscillator(),g=ac.createGain();
    o.frequency.setValueAtTime(f*.9,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);o.frequency.setValueAtTime(f,end-.05);o.frequency.exponentialRampToValueAtTime(f*.95,end);
    g.gain.value=v;depth.connect(o.frequency);o.connect(g).connect(amp);o.start(t);o.stop(end+.05)}
  amp.connect(env).connect(fxBus);trill.start(t);trill.stop(end+.05);
  hiss(len,{vol:.07,f:3400,q:3,at});hiss(.05,{vol:.1,f:5000,q:.8,at});
}
// aplauso real (grabación CC0 de BigSoundBank n.º 0814, unas 25-50 personas al aire libre)
const CLAPS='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';
let clapBuf=null;
function loadClaps(){const ctx=ac,bin=atob(CLAPS),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return new Promise(ok=>ctx.decodeAudioData(u.buffer,b=>{clapBuf=b;ok()},()=>ok()))}
function palmas(at,vol=.85,dur=2.8,fade=1.1){if(!clapBuf)return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+at;s.buffer=clapBuf;
  g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur-fade);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(g).connect(fxBus);s.start(t);s.stop(t+dur)}
function roar(len,vol,claps){ // la grada gritando y aplaudiendo
  hiss(len,{vol,f:800,to:1500,q:.7,at:.1});hiss(len*.8,{vol:vol*.6,f:2300,to:1700,q:1.4,at:.18});
  for(let n=0;n<len*14;n++)hiss(.05,{vol:claps*(.4+Math.random()*.6),f:1200+Math.random()*1500,at:.2+Math.random()*len*.85})}
// «point0», «win1»…: quién se lo lleva; cada móvil lo oye como ganado o perdido según su equipo
function teamSound(name){
  const m=/^(point|win)([01])$/.exec(name);if(!m)return name;
  const mine=two&&!net.on||+m[2]===myTeam();
  return m[1]==='point'?mine?'pointWon':'pointLost':mine?'matchWon':'matchLost';
}
function play(name){if(!ac||!AUDIO.fx||ac.state!=='running')return;const n=teamSound(name);if(n!==name)duck(n.startsWith('match')?5.5:1.7);SOUNDS[n]?.()}
const MATCHVOL=.5;
let matchBus; // la música del partido se aparta un momento para que se oiga lo que ha pasado
const matchLevel=()=>MATCHVOL;
function matchOut(){if(!matchBus||matchBus.context!==ac){matchBus=ac.createGain();matchBus.gain.value=matchLevel();matchBus.connect(musicBus)}return matchBus}
function duck(hold=1.7){if(!matchBus||matchBus.context!==ac)return;const g=matchBus.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.08,t,.04);g.setTargetAtTime(matchLevel(),t+hold,.35)}
// los sonidos del partido viajan con el estado, así los oye también quien juega online
function sfx(name){if(demo||!S||(net.on&&!net.host))return;S.snd=(S.snd||[]).slice(-6);const last=S.snd[S.snd.length-1];sndN=Math.max(sndN,heard,last?last.n:0)+1;S.snd.push({n:sndN,name})}
// al dejar un partido se corta en seco lo que estuviera sonando (silbato, palmas) y lo pendiente
function hush(){if(S)S.snd=[];if(!ac)return;fxBus.disconnect();fxBus=ac.createGain();fxBus.connect(out);audioLevels()}
function playEvents(){
  const list=S.snd;if(!list||!list.length)return;
  if(list[list.length-1].n<heard)heard=0;
  for(const e of list)if(e.n>heard){heard=e.n;play(e.name)}
}
// música: tema animado en los menús; en el partido, ambiente de parque
const hz=n=>440*Math.pow(2,(n-69)/12);
// menú: himno original de anime deportivo (batería, bajo en corcheas, metales y una melodía heroica), 24 compases
const CH={D:[38,[62,66,69]],A:[33,[61,64,69]],Bm:[35,[62,66,71]],G:[31,[62,67,71]],Em:[40,[64,67,71]],Fm:[30,[61,66,69]],Bb:[34,[62,65,70]],C:[36,[64,67,72]]};
const SONG='D A Bm G D A G A Bm G Em A Bm G Bb C D A Bm Fm G D G A'.split(' ').map(n=>CH[n]);
// melodía por compases: nota y duración en corcheas (0 = silencio)
const TUNE=[];
'69 1,74 1,76 1,78 3,76 1,74 1|76 3,73 1,69 4|71 1,74 1,76 1,78 2,79 1,78 2|74 2,71 1,74 1,76 4|69 1,74 1,76 1,78 3,81 2|79 2,78 1,76 1,73 2,76 2|74 2,79 2,78 1,76 1,74 2|76 6,0 2|78 2,78 1,76 1,74 2,78 2|79 3,78 1,76 2,74 2|76 2,79 2,83 3,81 1|81 4,0 2,69 1,71 1|74 2,74 1,76 1,78 2,83 2|81 2,79 2,78 2,79 2|74 2,77 2,82 4|84 6,0 2|81 3,78 1,86 4|85 3,83 1,81 4|83 2,86 2,85 1,83 1,81 2|81 2,78 2,73 2,78 2|79 3,81 1,83 2,86 2|81 4,78 2,74 2|83 2,83 1,85 1,86 2,88 2|88 4,85 2,81 2'
  .split('|').forEach(bar=>bar.split(',').forEach(x=>{const[n,len]=x.split(' ').map(Number);TUNE.push(n?[n,len]:0,...Array(len-1).fill(0))}));
let beat=0,nextAt=0,mode='';
// en el partido cada escenario suena a lo suyo: noche de parque o pabellón con público
const rnd01=Math.random;
function pluck(f,at,vol,bus){tone(f,.55,{type:'triangle',vol,at,bus});tone(f*2,.22,{type:'sine',vol:vol*.45,at,bus})} // cuerda pulsada
function clap(at,vol,bus){for(let k=0;k<3;k++)hiss(.06,{vol:vol*(.6+rnd01()*.5),f:1100+rnd01()*900,q:1.2,at:at+rnd01()*.03,bus})}
let soft,waves; // sonido limpio: pocas voces, sin desafinar y con un eco muy corto de fondo
function softBus(){
  if(soft&&soft.context===ac)return soft;
  soft=ac.createGain();soft.gain.value=.8;soft.connect(musicBus);
  const d=ac.createDelay(1),f=ac.createBiquadFilter(),wetG=ac.createGain();d.delayTime.value=60/112*.75;f.type='lowpass';f.frequency.value=2200;wetG.gain.value=.12;
  soft.connect(f).connect(d);d.connect(wetG).connect(musicBus);
  const wave=h=>ac.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h]));
  waves={acc:wave([1,.75,.6,.45,.35,.25,.18,.12,.08]),lead:wave([1,.5,.28,.14,.07,.03]),horn:wave([1,.3,.1]),bass:wave([1,.45,.15,.05])};return soft;
}
function voice(kind,f,at,len,vol,bus,attack=.02,vib){ // una sola onda suave con entrada y salida sin chasquidos
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain(),end=t+len;o.setPeriodicWave(waves[kind]);o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.linearRampToValueAtTime(vol*.7,end-.05);g.gain.linearRampToValueAtTime(0,end);
  if(vib){const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=5.2;d.gain.setValueAtTime(0,t);d.gain.linearRampToValueAtTime(9,end);l.connect(d).connect(o.detune);l.start(t);l.stop(end+.05)}
  o.connect(g).connect(bus);o.start(t);o.stop(end+.05);
}
// menú: «Tarde de parque», 112 ppm con balanceo, 40 compases en cinco partes (casi minuto y medio antes de repetirse)
const PK={F:[41,[57,60,64,69]],Dm:[38,[57,60,62,65]],Gm:[43,[58,62,65,67]],C:[36,[58,60,64,67]],Bb:[34,[58,62,65,69]],Am:[33,[57,60,64,67]],F7:[41,[57,60,63,65]]};
const PSONG=['F Dm Gm C F Dm Gm C','F Dm Gm C F Dm Gm C','Bb C Am Dm Gm C F F7','Bb Am Gm F Bb Am Gm C','Bb C Am Dm Gm C F C'].join(' ').split(' ').map(n=>PK[n]);
const line=t=>t.split('|').map(b=>{const o={};for(const x of b.split(' ')){const[k,n,l]=x.split(':').map(Number);o[k]=[n,l]}return o});
const HOOK=line('0:72:2 3:76:2 6:77:2 8:81:4 14:79:2|0:77:3 6:74:2 8:72:6|0:70:2 3:74:2 6:77:2 8:79:4 14:77:2|0:76:3 4:72:2 8:79:6|0:72:2 3:76:2 6:77:2 8:81:3 11:84:3 14:81:2|0:77:3 6:81:2 8:74:6|0:79:2 3:77:2 6:74:2 8:70:4 12:74:4|0:72:8 10:76:2 12:79:4');
const SING=line('0:81:6 8:79:2 10:77:2 12:74:4|0:79:6 8:76:4 12:72:4|0:76:3 3:79:3 6:81:2 8:84:6|0:81:10 12:77:4|0:82:4 4:81:4 8:79:4 12:77:4|0:76:4 4:79:4 8:84:8|0:81:3 3:77:3 6:72:2 8:77:8|0:75:4 4:74:4 8:72:4 12:69:4');
function menuStep(beat,at,step){
  const bus=softBus(),k=beat%16,bar=(beat/16|0)%PSONG.length,part=bar/8|0,b=bar%8,[root,ch]=PSONG[bar],
    t=at+(k%2?step*.22:0),calm=part===3; // las semicorcheas pares llegan un pelín tarde: es lo que le da el vaivén
  const kick=v=>tone(115,.17,{type:'sine',vol:v,to:46,at:t,bus});
  if(!calm&&(k===0||k===8||k===10))kick(k===10?.16:.28);
  if(calm&&k===0)kick(.18);
  if(k===4||k===12){clap(t,calm?.035:.05,bus);if(!calm)tone(230,.07,{type:'triangle',vol:.06,to:170,at:t,bus})}
  if(k%2===0||part===2||part===4)hiss(.025,{vol:k%4===2?.022:.009,f:9000,at:t,bus,kind:'highpass'}); // maraca
  if(b===7&&k>=10&&k%2===0)tone(200-(k-10)*14,.12,{type:'sine',vol:.14,to:90,at:t,bus}); // redoble de tambores antes de cambiar
  const bn={0:0,3:0,6:12,8:7,11:0,14:10}[k];if(bn!==undefined&&(!calm||k===0||k===8))voice('bass',hz(root+bn),t,step*(calm?5:1.8),.12,bus,.008);
  if(k===2||k===6||k===10||k===14)for(const n of ch)voice('horn',hz(n),t,step*1.1,.013,bus,.008); // ukelele a contratiempo
  if(calm&&k===0)for(const n of ch)voice('horn',hz(n),t,step*15,.014,bus,.2);
  const hook=HOOK[b][k],sing=SING[b][k];
  if((part<2||calm)&&hook){const[n,l]=hook,f=hz(n);tone(f,.28,{type:'sine',vol:part===1?.075:.13,at:t,bus});tone(f*4,.06,{type:'sine',vol:.022,at:t,bus})} // marimba
  if(part===1&&hook){const[n,l]=hook;voice('lead',hz(n),t,step*l*.9,.055,bus,.03,l>=4)} // se le une el silbido
  if((part===2||part===4)&&sing){const[n,l]=sing;voice('lead',hz(n),t,step*l*.92,.07,bus,.025,l>=4);voice('horn',hz(n-12),t,step*l*.92,.04,bus,.03)} // estribillo
  if(part===4&&k%2===0)pluck(hz(ch[[0,1,2,3,2,1,2,3][k/2]]+12),t,.022,bus);
}
const PARK=[[48,[60,64,67,71]],[45,[57,60,64,67]],[41,[57,60,65,69]],[43,[59,62,67,69]]];
const PENTA=[72,74,76,79,81,84];
// base animada que crece con la jugada: con peloteo largo entra el arpegio y en bola de partido se acelera
const GROOVE=[[45,[57,60,64]],[41,[57,60,65]],[48,[60,64,67]],[43,[59,62,67]]];
const heat=()=>!S||S.tut?0:S.mp>=0?2:S.state==='play'&&(S.hits||0)>=4?1:0;
function parkStep(beat,at,bus,step){
  softBus();const out=matchOut(),k=beat%8,[root,ch]=GROOVE[(beat/8|0)%4],h=heat(),loop=beat/32|0;
  const kick=v=>tone(120,.16,{type:'sine',vol:v,to:45,at,bus:out});
  if(k===0||k===4||h===2&&(k===2||k===6))kick(.3);
  if(k===3&&h<2)kick(.16);
  if(k===2||k===6){hiss(.12,{vol:.09,f:1900,q:.8,at,bus:out});if(h)clap(at,.05,out)}
  hiss(.035,{vol:k%2?.028:.016,f:8000,at,bus:out,kind:'highpass'});
  if(h===2)hiss(.03,{vol:.02,f:9000,at:at+step/2,bus:out,kind:'highpass'});
  voice('bass',hz(root+(k%2?12:0)),at,step*.8,k%2?.07:.11,out,.006); // bajo que empuja
  if(k===3||k===6)for(const n of ch)voice('horn',hz(n+12),at,step*.7,.02,out,.008); // golpes de metal
  if(h===1)pluck(hz(ch[[0,1,2,1][k%4]]+12),at,.04,out);
  if(h===2){for(const u of[0,.5])voice('lead',hz(ch[(k*2+u*2)%3]+24),at+u*step,step*.4,.028,out,.004); // latido de tensión
    if(k===0||k===3)tone(62,.14,{type:'sine',vol:.3,to:40,at,bus:out})}
  else if(loop%2&&(k===0||k===3||k===6))voice('lead',hz(ch[k%3]+12),at,step*1.8,.035,out,.02,true);
  if(S&&S.court==='night'&&k===1&&beat%16===1){const f=4100+rnd01()*500;for(let n=0;n<5;n++)tone(f,.028,{type:'sine',vol:.01,at:at+n*.045,bus:out})} // algún grillo
}
// «Aguacero»: en re menor, para el mapa de la tormenta
const AGUA={prog:[[38,[62,65,69]],[34,[62,65,70]],[41,[60,65,69]],[36,[60,64,67]]],
  tune:'74 0 0 77 81 0 79 77 74 0 77 0 82 81 79 0 81 0 0 77 84 0 82 81 79 0 76 0 79 81 76 0 74 0 74 77 81 0 86 0 82 0 81 79 77 0 79 0 81 0 84 0 89 0 88 84 86 0 0 0 85 0 81 0'.split(' ').map(Number)};
let aguaBus;
function stormOut(){if(!aguaBus||aguaBus.to!==matchOut()){aguaBus=ac.createGain();aguaBus.gain.value=1.7;aguaBus.to=matchOut();aguaBus.connect(aguaBus.to)}return aguaBus}
function stormStep(beat,at,step){
  softBus();const out=stormOut(),k=beat%8,[root,ch]=AGUA.prog[(beat/16|0)%4],h=heat();
  const boom=v=>tone(92,.34,{type:'sine',vol:v,to:36,at,bus:out}); // tambor grave, como un trueno lejano
  if(k===0)boom(.42);if(k===3||k===6&&h)boom(.2);
  if(k===4){hiss(.16,{vol:.12,f:1500,q:.8,at,bus:out});tone(180,.12,{type:'triangle',vol:.1,to:110,at,bus:out})}
  hiss(.03,{vol:k%2?.014:.022,f:7500,at,bus:out,kind:'highpass'});
  voice('bass',hz(root+(k===3||k===7?12:0)),at,step*.85,k%2?.07:.11,out,.006);
  pluck(hz(ch[[0,1,2,1,0,2,1,2][k]]+12),at,.03,out);
  if(k===0)for(const n of ch)voice('horn',hz(n),at,step*7,.016,out,.18);
  const m=AGUA.tune[beat%64];if(m&&(h||(beat/64|0)%2))voice('lead',hz(m),at,step*1.7,.045,out,.02,true);
  else if(m)pluck(hz(m),at,.035,out);
  if(h===2){for(const u of[0,.5])voice('lead',hz(ch[(k*2+u*2)%3]+24),at+u*step,step*.4,.022,out,.004);if(k%2===0)tone(62,.12,{type:'sine',vol:.24,to:40,at,bus:out})}
}
// «Primera luz»: melodía pastoral en re mayor sobre ritmo de partido; a la vuelta entran las trompas
const ALBA={ch:[[50,57,62,66],[49,57,61,64],[47,54,59,62],[43,55,59,62],[50,57,62,66],[42,54,57,61],[43,55,59,62],[45,52,57,61],
    [47,54,59,62],[43,55,59,62],[50,57,62,66],[45,52,57,61],[43,55,59,62],[42,54,57,62],[45,52,57,61],[50,57,62,66]],
  tune:('69 0 0 0 74 0 78 0 76 0 0 0 0 0 73 0 74 0 78 0 83 0 0 0 81 0 0 0 79 0 0 0 78 0 0 0 81 0 86 0 85 0 0 0 81 0 0 0 83 0 79 0 74 0 79 0 76 0 0 0 0 0 0 0 '+
    '83 0 0 85 86 0 0 0 83 0 0 0 79 0 83 0 81 0 0 78 74 0 0 0 73 0 76 0 81 0 0 0 79 0 0 0 83 0 81 79 78 0 0 0 74 0 69 0 71 0 73 0 76 0 73 0 74 0 0 0 0 0 0 0').split(' ').map(Number)};
function dawnStep(beat,at,step){
  softBus();const out=matchOut(),k=beat%8,bar=(beat/8|0)%16,ch=ALBA.ch[bar],i=beat%128,full=(beat/128|0)%2,h=heat();
  // ritmo de partido: bombo, caja y platillo; la misma melodía, pero con nervio
  if(k===0||k===4||h===2&&(k===2||k===6))tone(120,.16,{type:'sine',vol:.3,to:45,at,bus:out});
  if(k===2||k===6){hiss(.11,{vol:.085,f:1900,q:.8,at,bus:out});if(h)clap(at,.05,out)}
  hiss(.032,{vol:k%2?.026:.015,f:8000,at,bus:out,kind:'highpass'});
  voice('bass',hz(ch[0]+(k%2?12:0)),at,step*.8,k%2?.06:.1,out,.006);
  if(k===0)for(const n of ch.slice(1)){const f=hz(n);voice('acc',f,at,step*8.2,.0075,out,.25);voice('acc',f*1.006,at,step*8.2,.006,out,.3)}
  if(k===3||k===6)for(const n of ch.slice(1))voice('horn',hz(n+12),at,step*.7,.016,out,.008);
  const m=ALBA.tune[i];
  if(m){let n=1;while(n<8&&i+n<128&&!ALBA.tune[i+n])n++;const len=step*n*1.02;
    voice('lead',hz(m),at,len,.045,out,.02,n>2);tone(hz(m),len,{type:'sine',vol:.045,at,bus:out,attack:.02});
    if(full)voice('horn',hz(m-12),at,len,.05,out,.04)}
  if(h===2)for(const u of[0,.5])voice('lead',hz(ch[(k*2+u*2)%3+1]+24),at+u*step,step*.4,.02,out,.004);
}
const TURBO={prog:[[40,[64,67,71]],[36,[64,67,72]],[43,[62,67,71]],[38,[62,66,69]]],
  tune:'76 0 79 76 83 0 79 0 76 0 79 76 84 0 83 79 74 0 79 74 83 0 81 79 78 0 74 78 81 79 78 74'.split(' ').map(Number)};
function hallStep(beat,at,step){ // electrónica de videojuego; también se acelera en bola de partido
  softBus();const out=matchOut(),k=beat%8,[root,ch]=TURBO.prog[(beat/8|0)%4],h=heat();
  if(k%2===0)tone(120,.16,{type:'sine',vol:.3,to:45,at,bus:out});else hiss(.05,{vol:.05,f:8500,at,bus:out,kind:'highpass'});
  if(k===2||k===6)clap(at,.06,out);
  voice('bass',hz(root+(k%2?12:0)),at,step*.7,k%2?.09:.07,out,.005);pluck(hz(ch[[0,1,2,1,0,2,1,2][k]]+12),at,.028,out);
  hiss(.03,{vol:k%2?.025:.014,f:8000,at,bus:out,kind:'highpass'});
  const m=TURBO.tune[beat%32];if(m)voice('lead',hz(m),at,step*.85,.055,out,.012);
  if(h===2){for(const u of[0,.5])voice('lead',hz(ch[(k*2+u*2)%3]+24),at+u*step,step*.4,.024,out,.004);if(k===0||k===3)tone(62,.14,{type:'sine',vol:.3,to:40,at,bus:out})}
  if(rnd01()<.06){const f=1700+rnd01()*700;tone(f,.07,{type:'sine',vol:.03,to:f*1.35,at:at+rnd01()*step,bus:out})} // zapatillas en el parqué
}
const FIESTA='81 0 0 81 0 0 79 0 81 0 0 84 0 0 83 0 81 0 0 81 0 0 79 0 77 0 79 0 81 0 0 0 79 0 0 79 0 0 76 0 79 0 0 84 0 0 83 0 83 0 0 83 0 0 81 0 79 0 81 0 83 0 86 0'.split(' ').map(Number);
function partyStep(beat,at,step){ // fiesta de verano: bombo a tierra, caja sincopada y acordeón (en semicorcheas)
  softBus();const out=matchOut(),k=beat%16,[root,ch]=GROOVE[(beat/16|0)%4],h=heat();
  const squeeze=(f,len,vol)=>{voice('acc',f,at,len,vol,out,.012);voice('acc',f*1.008,at,len,vol*.8,out,.012)}; // dos lengüetas algo desafinadas
  if(k%4===0){tone(130,.2,{type:'sine',vol:.45,to:46,at,bus:out});hiss(.015,{vol:.06,f:3000,at,bus:out})}
  if(k===3||k===6||k===11||k===14){hiss(.08,{vol:.13,f:2000,q:1,at,bus:out});tone(260,.06,{type:'triangle',vol:.08,to:170,at,bus:out})}
  if(k===4||k===12)clap(at,.075,out);
  hiss(.022,{vol:k%4===2?.04:.012,f:9500,at,bus:out,kind:'highpass'});
  if(k===0||k===3||k===6||k===8||k===11||k===14)voice('bass',hz(root+(k===6||k===14?12:0)),at,step*1.7,.12,out,.005);
  if(k%4===2)for(const n of ch)squeeze(hz(n),step*1.1,.011); // el acordeón marca a contratiempo
  const m=FIESTA[beat%64];if(m)squeeze(hz(m),step*1.9,.036);
  if(h===2){for(const u of[0,.5])voice('lead',hz(ch[(k*2+u*2)%3]+24),at+u*step,step*.4,.02,out,.004);if(k%4===2)tone(62,.1,{type:'sine',vol:.22,to:40,at,bus:out})}
}
// «La gran final»: tema de opening anime para los partidos contra los senior (re menor, 168 ppm). Arreglo limpio:
// una sola melodía y un acompañamiento atado a ella: mismo pulso y mismo acorde. Fanfarria, estrofa y estribillo
const GF={Dm:[38,[62,65,69]],Bb:[34,[62,65,70]],C:[36,[60,64,67]],Am:[33,[60,64,69]],Gm:[31,[62,67,70]],A:[33,[61,64,69]],F:[29,[60,65,69]]};
const EPICA={ch:'Dm Bb C A Dm Dm Bb C Dm Dm Gm A Bb C Am Dm Gm C F A'.split(' ').map(n=>GF[n]),tune:[]};
('74 3,74 3,74 2|77 3,74 3,70 2|76 3,79 3,84 2|81 6,0 2|'+ // fanfarria
 '69 1,69 1,69 2,74 2,72 2|69 3,65 1,69 4|70 1,70 1,70 2,74 2,72 1,70 1|72 6,0 2|69 1,69 1,69 2,77 2,76 2|74 3,69 1,74 4|74 2,77 2,79 2,82 2|81 4,73 2,76 2|'+ // estrofa
 '77 2,77 1,79 1,82 2,81 2|79 3,76 1,72 2,79 2|81 2,76 1,79 1,81 2,84 2|81 6,77 1,79 1|82 2,82 1,81 1,79 2,74 2|84 3,82 1,79 2,76 2|81 2,84 2,89 4|88 4,85 2,81 2') // estribillo
  .split('|').forEach(bar=>bar.split(',').forEach(x=>{const[n,len]=x.split(' ').map(Number);EPICA.tune.push(n?[n,len]:0,...Array(len-1).fill(0))}));
function epicStep(beat,at,step){ // en corcheas
  softBus();const out=matchOut(),k=beat%8,bar=(beat/8|0)%20,[root,ch]=EPICA.ch[bar],h=heat();
  const kick=()=>tone(130,.14,{type:'sine',vol:.38,to:45,at,bus:out}),
    snare=(t,v)=>{hiss(.1,{vol:v,f:2100,q:.8,at:at+t,bus:out});tone(210,.07,{type:'triangle',vol:v*.6,to:150,at:at+t,bus:out})};
  if(k===0||k===4)kick();
  if(k===2||k===6)snare(0,.12);
  if((bar===3||bar===11||bar===19)&&k>=4){snare(0,.06+(k-4)*.022);snare(step/2,.05+(k-4)*.022)} // redoble que lleva a la parte siguiente
  hiss(.028,{vol:k%2?.018:.01,f:8500,at,bus:out,kind:'highpass'});
  if(h===2)hiss(.022,{vol:.012,f:9500,at:at+step/2,bus:out,kind:'highpass'});
  if(k===0&&(bar===0||bar===4||bar===12))hiss(1.1,{vol:.045,f:6500,at,bus:out,kind:'highpass'}); // platillo al empezar cada parte
  if(!(k%2))voice('bass',hz(root),at,step*1.7,k%4?.07:.11,out,.008); // bajo: la fundamental del acorde, a pulso fijo
  if(k===0)for(const n of ch)voice('acc',hz(n),at,step*7.8,.0055,out,.05); // acorde suave que dura el compás
  const m=EPICA.tune[beat%160];
  if(m){const[n,len]=m,d=step*len*.92;
    voice('lead',hz(n),at,d,.075,out,.012,len>=4);voice('horn',hz(n),at,d,.06,out,.018,len>=4)}
}
const epica=()=>!!(S&&story&&story.c2&&/^s\d/.test(story.c2));
function sequencer(){
  if(!ac||ac.state!=='running')return;
  const menu=$('menu').style.display!=='none'&&$('menu').dataset.screen!=='pause';
  const hall=!!S&&S.court==='hall',rainy=!!S&&S.court==='storm',early=!!S&&S.court==='dawn',want=menu?'menu':epica()?'epic':hall?'hall':rainy?'storm':early?'dawn':'park',now=ac.currentTime;
  if(want!==mode){
    // lo que quedaba programado de la portada se apaga al salir de ella
    if(mode==='menu'&&soft&&soft.context===ac){const old=soft;old.gain.setTargetAtTime(0,now,.06);setTimeout(()=>{try{old.disconnect()}catch(e){}},1500);soft=null}
    mode=want;beat=keepBeat;keepBeat=0;nextAt=now+.1;
    cityGain.gain.setTargetAtTime(want==='park'&&AUDIO.music?.035:want==='dawn'&&AUDIO.music?.018:0,now,.6);
    rainGain.forEach((g,n)=>g.gain.setTargetAtTime(want==='storm'&&AUDIO.fx?(n?.055:.03)*AUDIO.fvol/80:0,now,.5));
    wet.gain.setTargetAtTime(want==='hall'?.3:want==='epic'?.1:0,now,.2);
    if(want!=='menu'){const g=matchOut().gain;g.cancelScheduledValues(now);g.value=matchLevel()}}
  if(!AUDIO.music){nextAt=now+.1;return}
  if(nextAt<now)nextAt=now+.05;
  const dj=mode==='park'&&S&&S.court==='party',step=mode==='menu'?60/112/4:mode==='epic'?60/(heat()===2?178:168)/2:mode==='hall'?60/(heat()===2?136:128)/2:mode==='storm'?60/(heat()===2?138:124)/2:mode==='dawn'?(heat()===2?.2:.23):dj?60/(heat()===2?140:128)/4:60/(heat()===2?132:112)/2,bus=musicBus;
  // la portada deja las notas preparadas con más de un segundo de margen: si el móvil se entretiene pintando, la canción no se corta
  const ahead=mode==='menu'?1.2:.25;
  while(nextAt<now+ahead){
    const at=nextAt-now;
    if(mode==='menu')menuStep(beat,at,step);
    else if(mode==='epic')epicStep(beat,at,step);
    else if(mode==='hall')hallStep(beat,at,step);
    else if(mode==='storm')stormStep(beat,at,step);
    else if(mode==='dawn')dawnStep(beat,at,step);
    else if(dj)partyStep(beat,at,step);
    else parkStep(beat,at,bus,step);
    beat++;nextAt+=step;
  }
}
// ambientes continuos: rumor de la calle y el eco del pabellón
let wet,rainGain;
function beds(){
  const loop=(type,f,q)=>{const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();src.buffer=noiseBuf;src.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
    g.gain.value=0;src.connect(fl).connect(g).connect(musicBus);src.start();return{g,fl}};
  cityGain=loop('lowpass',420,.7).g;
  rainGain=[loop('highpass',1800,.4).g,loop('lowpass',900,.5).g];for(const g of rainGain){g.disconnect();g.connect(out)}
  const len=ac.sampleRate*1.3|0,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  const verb=ac.createConvolver();verb.buffer=ir;wet=ac.createGain();wet.gain.value=0;fxBus.connect(verb);verb.connect(wet).connect(out);
}
// tras volver, el primer toque lo vuelve a montar (iPhone solo deja arrancar el sonido desde un toque)
function audioTouch(e){if(wake&&e.type!=='pointerdown'){wake=false;audioRebuild()}else audioStart()}
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,audioTouch,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>document.hidden?audioAway():audioBack());
addEventListener('pagehide',audioAway);addEventListener('pageshow',audioBack);addEventListener('focus',audioBack);
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.closest('#btns'))play('click')});
function audioButtons(){
  document.querySelectorAll('[data-audio]').forEach(b=>{const k=b.dataset.audio;b.textContent=(k==='music'?'🎵 Música':'🔊 Efectos')+(AUDIO[k]?': sí':': no');b.classList.toggle('off',!AUDIO[k])});
}
document.querySelectorAll('[data-audio]').forEach(b=>b.onclick=()=>{const k=b.dataset.audio;AUDIO[k]=!AUDIO[k];try{localStorage.setItem('voley-audio',JSON.stringify(AUDIO))}catch(e){}audioLevels();if(k==='music')mode='';audioButtons()});
audioButtons();
function applyPrefs(){
  $('eco').textContent=PREFS.eco?'🔋 Ahorro':'✨ Calidad';$('eco').classList.toggle('off',PREFS.eco);
  $('vib').textContent='📳 Vibrar: '+(PREFS.vib?'sí':'no');$('vib').classList.toggle('off',!PREFS.vib);$('vib').hidden=!navigator.vibrate;
}
for(const[id,key]of[['eco','eco'],['vib','vib']])$(id).onclick=()=>{PREFS[key]=!PREFS[key];try{localStorage.setItem('voley-ajustes',JSON.stringify(PREFS))}catch(e){}applyPrefs();if(key==='eco')applyQuality()};
applyPrefs();
for(const id of['mvol','fvol']){$(id).value=AUDIO[id];
  $(id).oninput=()=>{AUDIO[id]=+$(id).value;try{localStorage.setItem('voley-audio',JSON.stringify(AUDIO))}catch(e){}audioStart();audioLevels()};
  $(id).onchange=()=>play(id==='fvol'?'spike':'click')}
/* ---------- pantalla de carga ---------- */
function boot(){
  const el=$('boot');if(!el)return;
  const bar=$('bootbar'),tips=['Ponte dentro del círculo y pulsa cuando el aro se cierre','Al colocar, empuja el joystick hacia una banda para mandarla al ala','Para pedirle el balón a tu compañero en un ala, colócate en ella','Recibe, coloca y remata: la cadena hace el ataque fuerte','En pleno salto, pulsa FINTA para dejarla corta, pero cuidado con el poste','Para sacar: lanza con SALTO y elige REMATE (potencia) o DEFENDER (flotante)'];
  $('boottip').textContent=tips[Math.random()*tips.length|0];
  const t0=performance.now();let shown=0;
  const tick=()=>{
    const faces=[...document.querySelectorAll('#roster button:not([data-v="11"]):not([data-v="10"]) img')].filter(i=>i.src.startsWith('data:')),t=performance.now()-t0;
    if(!faces.length)thumbnails();
    const goal=faces.length===PLAY.length||t>6000?Math.min(1,t/1600):Math.min(.85,t/1800);
    shown+=(goal-shown)*.2;bar.style.width=Math.round(shown*100)+'%';$('bootpct').textContent=Math.round(shown*100)+'%';
    if(shown<.99){setTimeout(tick,50);return}
    bar.style.width='100%';$('bootpct').textContent='100%';
    el.classList.add('ready');el.onclick=()=>{audioStart();play('win');el.classList.add('gone');setTimeout(()=>el.remove(),400)};
  };
  tick();
}

/* ---------- escena 3D ---------- */
// el juego es en vertical: la cámara va siempre detrás de tu pareja
const myIdx=()=>net.on?net.me:both&&!two?S.act[0]:0;
const myTeam=()=>net.on?team(net.me):0;
function worldDir(inp){ // de la pantalla (x derecha, y arriba) al campo
  const d=myTeam()?-1:1;return[inp.y*d,inp.x*d];
}
let timer,judged=0,renderer,scene,camera,men=[],ball,ballShadow,ring,aim,beam,swings,focus=0;
const mat=c=>new THREE.MeshLambertMaterial({color:c});
let ramp;
function toon(c){ // sombreado de dibujo animado en tres tonos
  if(!ramp){ramp=new THREE.DataTexture(new Uint8Array([120,120,120,195,195,195,255,255,255]),3,1,THREE.RGBFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true}
  return new THREE.MeshToonMaterial({color:c,gradientMap:ramp});
}
function outline(m,k=1.06){const o=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({color:0x1b1420,side:THREE.BackSide}));o.scale.setScalar(k);m.add(o)}
function mesh(geo,color,x=0,y=0,z=0,parent=scene,cast=true){
  const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=cast;parent.add(m);return m;
}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,16),sph=r=>new THREE.SphereGeometry(r,24,18);
function rod(a,b,r,color){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=mesh(cyl(r,r,A.distanceTo(B)),color);
  m.position.copy(A).add(B).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return m;
}
function label(text,color){
  const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
  g.font='800 32px system-ui';g.textAlign='center';g.textBaseline='middle';const w=Math.min(250,g.measureText(text).width+32);
  g.fillStyle=color;g.beginPath();g.arc(128-w/2+24,32,24,Math.PI/2,Math.PI*1.5);g.arc(128+w/2-24,32,24,-Math.PI/2,Math.PI/2);g.fill();
  g.fillStyle='#fff';g.fillText(text,128,34,w-20);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,depthWrite:false}));
  s.scale.set(1.3,.32,1);return s;
}
// junta muchas piezas quietas en una sola malla (mucho más fluido en el móvil)
function merge(parent,list,material,colored){
  if(!list.length)return;
  const pos=[],nor=[],uv=[],col=[];let shadow=false,receive=false;
  for(const m of list){m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
    for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);
    if(material.map)for(const v of g.attributes.uv.array)uv.push(v);
    if(colored){const c=m.material.color;for(let n=0;n<g.attributes.position.count;n++)col.push(c.r,c.g,c.b)}
    shadow=shadow||m.castShadow;receive=receive||m.receiveShadow;parent.remove(m)}
  const g=new THREE.BufferGeometry(),set=(k,a,n)=>a.length&&g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  set('position',pos,3);set('normal',nor,3);set('uv',uv,2);set('color',col,3);
  const m=new THREE.Mesh(g,material);m.castShadow=shadow;m.receiveShadow=receive;parent.add(m);
}
function compactPark(parent=scene){ // lo que no se mueve: una malla por tipo de material
  const groups=new Map();
  for(const m of parent.children.slice()){const t=m.material;
    if(!m.isMesh||!t.isMeshLambertMaterial)continue;
    const key=t.map?t.map.uuid:'c'+t.flatShading+m.castShadow;
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m)}
  for(const list of groups.values()){const t=list[0].material,plain=!t.map;
    merge(parent,list,plain?new THREE.MeshLambertMaterial({vertexColors:true,flatShading:t.flatShading}):t,plain)}
}
function man(i,look){
  const[shirt,skin,hair]=look||[team(i)?0xe4483d:0x1f6fd6,i%2?0xc98e66:0xf1c29b,[0x6b4226,0x222222,0xe0b040,0x3a2418][i]];
  const root=new THREE.Group(),body=new THREE.Group(),torso=new THREE.Group();scene.add(root);root.add(body);body.add(torso);
  const joint=(parent,x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);parent.add(g);return g};
  const bone=(g,len,a,b,color)=>mesh(cyl(a,b,len),color,0,-len/2,0,g);
  const legs=[-.13,.13].map(x=>{
    const hip=joint(body,x,HIP);bone(hip,.2,.115,.1,0x22303c);
    const knee=joint(hip,0,-.2);mesh(sph(.1),skin,0,0,0,knee);bone(knee,.2,.095,.08,skin);
    const shoe=mesh(sph(.13),0xffffff,0,-.22,.05,knee);shoe.scale.set(1,.72,1.45);return{hip,knee}});
  torso.position.y=HIP;
  mesh(cyl(.23,.22,.16),0x22303c,0,.04,0,torso);mesh(cyl(.21,.25,.3),shirt,0,.26,0,torso);mesh(sph(.215),shirt,0,.4,0,torso);
  const head=joint(torso,0,.48);
  mesh(sph(.41),skin,0,.34,0,head);
  const h=mesh(sph(.43),hair,0,.45,-.08,head);h.scale.set(1.02,.84,1);
  if(i%4===2){const tail=mesh(sph(.17),hair,0,.36,-.47,head);tail.scale.set(1,1.3,1)}
  for(const x of[-.14,.14]){
    const eye=mesh(sph(.085),0xffffff,x,.33,.35,head,false);eye.scale.set(1,1.25,.6);
    mesh(sph(.052),0x14202c,x,.32,.4,head,false);mesh(sph(.018),0xffffff,x+.02,.35,.445,head,false);
    const cheek=mesh(sph(.06),0xf08a80,x*1.75,.22,.32,head,false);cheek.scale.set(1,.6,.4)}
  const mouth=mesh(sph(.05),0x8a3b34,0,.17,.39,head,false);mouth.scale.set(1.5,.6,.5);
  const arms=[-.29,.29].map(x=>{
    const sh=joint(torso,x,.36);mesh(sph(.11),shirt,0,0,0,sh);bone(sh,.3,.085,.072,skin);
    const el=joint(sh,0,-.3);mesh(sph(.072),skin,0,0,0,el);bone(el,.31,.07,.058,skin);
    const hand=mesh(sph(.11),skin,0,-.36,0,el);hand.scale.set(.85,1.05,.65);return{sh,el}});
  let lids=[];
  if(!look){ // detalles solo para los cuatro jugadores
    const white=0xf7f4ea,dark=0x22303c;
    for(const x of[-.4,.4]){const ear=mesh(sph(.085),skin,x,.3,0,head,false);ear.scale.set(.55,1,.8)}
    const nose=mesh(sph(.045),skin,0,.25,.42,head,false);nose.scale.set(1,.85,1);
    for(const x of[-.14,.14]){const brow=mesh(box(.13,.032,.035),hair,x,.47,.385,head,false);brow.rotation.z=x>0?-.12:.12;
      const lid=mesh(sph(.09),skin,x,.33,.35,head,false);lid.scale.set(1.08,1.3,.66);lid.visible=false;lids.push(lid)}
    if(i===0)for(let n=0;n<7;n++){const a=(n-3)*.32,t=mesh(new THREE.ConeGeometry(.11,.26,8),hair,Math.sin(a)*.3,.74+Math.cos(a)*.08,.08-Math.abs(n-3)*.04,head);t.rotation.set(.45,0,-a)}
    if(i===1){const band=mesh(new THREE.TorusGeometry(.405,.036,8,32),0xffd34d,0,.52,-.01,head,false);band.rotation.x=Math.PI/2-.18}
    if(i===2){const tail=mesh(sph(.19),hair,0,.34,-.48,head);tail.scale.set(.85,1.45,.85);mesh(sph(.09),0xe4483d,0,.52,-.43,head)}
    if(i===3){const cap=mesh(new THREE.SphereGeometry(.45,24,12,0,Math.PI*2,0,Math.PI/2.3),0x2e9e5b,0,.43,-.03,head);const peak=mesh(box(.34,.035,.24),0x2e9e5b,0,.56,.45,head);peak.rotation.x=.18}
    const collar=mesh(new THREE.TorusGeometry(.13,.028,8,24),white,0,.555,0,torso,false);collar.rotation.x=Math.PI/2;
    const number=new THREE.Mesh(new THREE.PlaneGeometry(.26,.26),new THREE.MeshBasicMaterial({transparent:true,map:texture(64,64,g=>{g.fillStyle='#fff';g.font='900 52px system-ui';g.textAlign='center';g.fillText([7,10,4,9][i],32,50)})}));
    number.position.set(0,.29,-.262);number.rotation.y=Math.PI;torso.add(number);
    mesh(cyl(.236,.236,.035),white,0,.105,0,torso,false);
    legs.forEach(l=>{mesh(cyl(.092,.085,.085),white,0,-.145,0,l.knee,false);mesh(box(.23,.045,.36),dark,0,-.3,.055,l.knee,false)});
    arms.forEach(a=>mesh(cyl(.094,.09,.1),shirt,0,-.06,0,a.sh,false));
    body.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial){const c=o.material.color.getHex();o.material=toon(c)}});
    head.children.slice(0,1).forEach(m=>outline(m,1.045));
    torso.children.filter(o=>o.isMesh&&o.geometry.type!=='PlaneGeometry').slice(1,3).forEach(m=>outline(m));
    for(const l of[...arms.map(a=>a.el),...legs.map(l=>l.knee)])if(l.children[1])outline(l.children[1],1.09);
  }
  const tag=new THREE.Group();root.add(tag);
  const arrow=mesh(new THREE.ConeGeometry(.17,.3,4),0xffd34d,0,2.3,0,root,false);arrow.rotation.x=Math.PI;
  return{root,body,torso,head,legs,arms,tag,arrow,lids,name:'',pose:{},vel:{},phase:0};
}
const HIP=.5;
/* Gestos. Ángulos en radianes: hombro/codo negativos = hacia delante y arriba.
   s = [hombro, apertura], e = codo; izq. primero. k = flexión de rodillas, lean = tronco */
const P={
  stand:{k:.25,lean:.08,l:[-.15,.12,-.3],r:[-.15,.12,-.3]},
  ready:{k:.85,lean:.35,l:[-.75,.18,-.75],r:[-.75,.18,-.75]},           // posición de espera
  bumpPrep:{k:1.15,lean:.42,l:[-1.1,-.52,0],r:[-1.1,-.52,0]},           // antebrazos: brazos rectos y manos juntas
  bumpHit:{k:.45,lean:.2,l:[-1.6,-.52,0],r:[-1.6,-.52,0]},            // empuja con piernas y hombros
  setPrep:{k:.75,lean:-.08,l:[-2.3,.55,-1.25],r:[-2.3,.55,-1.25]},        // dedos: manos sobre la frente, codos abiertos
  setHit:{k:.1,lean:-.12,l:[-2.85,.3,-.2],r:[-2.85,.3,-.2]},
  load:{k:1.1,lean:.45,l:[.95,.15,-.2],r:[.95,.15,-.2]},                // impulso: brazos atrás
  cock:{k:.7,lean:-.3,tw:.6,l:[-2.85,.15,-.1],r:[-2.9,.55,-2.0]},            // arco: un brazo apunta, otro armado
  smash:{k:.35,lean:.5,tw:-.35,l:[-.7,.25,-1.3],r:[-1.55,.1,-.1]},             // latigazo
  guardia:{k:.6,lean:.1,l:[-1.7,.45,-1.35],r:[-1.7,.45,-1.35]},           // en la red: rodillas flexionadas y manos arriba
  block:{k:.15,lean:.05,l:[-2.95,.3,-.05],r:[-2.95,.3,-.05]},
  hold:{k:.3,lean:.12,l:[-1.3,-.12,-.2],r:[-.3,.15,-.4]},              // balón en la mano
  toss:{k:.5,lean:-.1,tw:.45,l:[-2.6,.05,0],r:[-2.6,.55,-2.0]},
  dive:{k:.3,lean:0,tw:.25,l:[-2.8,.6,0],r:[-.7,.35,-1.9]},          // plancha a una mano; la otra frena la caída
  diveR:{k:.3,lean:0,tw:-.25,l:[-.7,.35,-1.9],r:[-2.8,.6,0]},
  cockPow:{k:1.0,lean:-.55,tw:.95,l:[-2.9,.2,-.05],r:[-3.0,.75,-2.3]},    // carga exagerada
  smashPow:{k:.8,lean:.85,tw:-.8,l:[.35,.6,-.9],r:[-1.25,.05,0]},         // descarga con todo el cuerpo
  cheer:{k:.1,lean:-.05,l:[-2.8,.7,-.3],r:[-2.8,.7,-.3]},
  blockHit:{k:.15,lean:.22,l:[-2.55,.2,-.02],r:[-2.55,.2,-.02]},        // bloqueo: empuja el balón hacia abajo con las dos manos
  siuAir:{k:1.1,lean:-.1,l:[-2.7,.9,-.2],r:[-2.7,.9,-.2]},
  siuLand:{k:1.25,lean:.15,spread:.3,l:[.3,.85,-.05],r:[.3,.85,-.05]},
  siu:{k:.3,lean:-.3,spread:.27,l:[.5,.75,-.05],r:[.5,.75,-.05]},                    // «¡Siuuu!»: brazos abajo y abiertos, pecho fuera
  sad:{k:.2,lean:.35,l:[-.1,.08,-.1],r:[-.1,.08,-.1]},
  headspin:{k:.15,lean:0,spread:.85,l:[-2.75,.75,0],r:[-2.75,.75,0]},     // breakdance: cabeza abajo, piernas en V
  bboy:{k:.5,lean:-.2,spread:.25,tw:.25,l:[-1.15,-.75,-1.9],r:[-1.25,-.75,-1.9]},    // brazos cruzados
  danceL:{k:.75,lean:.1,tw:.45,l:[-2.7,.55,-.5],r:[-.6,.3,-1.7]},
  danceR:{k:.75,lean:.1,tw:-.45,l:[-.6,.3,-1.7],r:[-2.7,.55,-.5]},
  tuck:{k:2.1,lean:.75,l:[-1.1,.25,-1.5],r:[-1.1,.25,-1.5]},                 // mortal: hecho una bola
  crouch:{k:1.7,lean:.6,l:[-1.3,.5,-.3],r:[-1.3,.5,-.3]},
};
/* Celebraciones: 0 Siuuu (solo punto directo de saque, la hace quien saca), 1 dab, 2 mortal atrás,
   3 salto de alegría, 4 aplauso, 5 breakdance, 6 baile y 7 six seven (solo con 6-7 o 7-6) */
const EMOTES=7;
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
// gesto a medida: dirección del brazo y del antebrazo, primero el derecho (lado -x) y luego el izquierdo
const gesture=(k,lean,right,left,extra)=>({k,lean,l:[-.15,.12,-.3],r:[-.15,.12,-.3],at:[right,left],...extra});
const DOWN_R=[[-.3,-.95,.05],[-.15,-.95,.25]],DOWN_L=[[.3,-.95,.05],[.15,-.95,.25]];
// el dab del principio: un brazo estirado en diagonal y el otro cruzado delante
const DAB={k:.45,lean:.35,tw:-.3,turn:-.6,nod:.2,tilt:.1,l:[-2.3,1.1,0],r:[-2.0,-.75,-2.1],
  at:[[[.15,.05,1],[1,.5,.55]],[[.85,.5,.25],[.85,.5,.25]]]};
const clapping=c=>gesture(.3,.08,[[-.2,-.93,.3],[.22+.5*c,.3,.85]],[[.2,-.93,.3],[-.22-.5*c,.3,.85]],{nod:-.05}); // codos pegados al cuerpo: las franjas caen rectas
// siuuu: brazos arriba en el salto; al caer, piernas muy abiertas, brazos lanzados abajo y atrás y pecho fuera
const SIUUP=gesture(.35,-.14,[[-.3,.95,.05],[-.18,.98,.05]],[[.3,.95,.05],[.18,.98,.05]],{nod:-.2});
const SIUHIT=gesture(.85,-.12,[[-.62,-.72,-.3],[-.62,-.72,-.3]],[[.62,-.72,-.3],[.62,-.72,-.3]],{spread:.44,nod:-.2});
const SIUEND=gesture(.3,-.3,[[-.6,-.74,-.3],[-.6,-.74,-.3]],[[.6,-.74,-.3],[.6,-.74,-.3]],{spread:.44,nod:-.32});
function emote(e,u){
  const hop=(a,b,h)=>u>a&&u<b?Math.sin((u-a)/(b-a)*Math.PI)*h:0;
  if(e===5){const spin=smooth((u-.35)/.3)-smooth((u-1.9)/.3); // breakdance
    return{pose:u<.35?P.crouch:u<2.1?P.headspin:P.bboy,rz:spin*Math.PI,yaw:smooth((u-.4)/1.7)*Math.PI*8,y:spin*.04+hop(.35,.65,.35)+hop(1.9,2.2,.35)}}
  if(e===6){const k=Math.sin(u*8.5),turn=smooth((u-1.1)/.6);
    if(u<2.3)return{pose:turn>0&&turn<1?P.cheer:k>0?P.danceL:P.danceR,dx:Math.sin(u*4.25)*.3,yaw:Math.sin(u*4.25)*.5+turn*Math.PI*2,y:Math.abs(k)*.18+hop(1.1,1.7,.35)};
    return{pose:u<2.48?P.crouch:P.cheer,y:hop(2.45,2.8,.34)+hop(2.85,3.2,.22)}}
  if(e===7){ // las manos suben y bajan en continuo, sin saltar de una postura a otra
    const k=Math.sin(u*9)*smooth(u/.35);
    return{pose:six(.25+.9*k,.25-.9*k),y:k*k*.04,dx:k*.045,rz:k*.045}}
  if(e===1)return{pose:DAB,y:0};
  if(e===2)return{pose:u<.3?P.crouch:u<1.05?P.tuck:u<1.35?P.crouch:P.cheer,rx:-smooth((u-.3)/.75)*Math.PI*2,y:hop(.28,1.08,1.35)};
  if(e===3)return{pose:u<.22||(u>.75&&u<.95)?P.crouch:P.cheer,y:hop(.22,.75,.6)+hop(.95,1.45,.45)};
  if(e===4){const c=Math.pow(Math.abs(Math.cos(u*8)),.6);return{pose:u<2.4?clapping(c):P.stand,yaw:Math.sin(u*1.8)*.55}} // aplaude a la grada
}
// choque: corren el uno hacia el otro, saltan y chocan las manos arriba; luego lo celebran juntos
const CLASH_AT=.98,GAP=.5;
const HIGH={k:.2,lean:-.05,l:[-2.5,.15,-.2],r:[-2.5,.15,-.2],at:[[[-.1,.55,.83],[.02,.6,.8]],[[.1,.55,.83],[-.02,.6,.8]]]};
// six seven: las dos palmas arriba, subiendo y bajando por turnos
const six=(a,b)=>({k:.3,lean:.04,l:[-.6,.2,-1.4],r:[-.6,.2,-1.4],at:[[[-.35,-.85,.3],[-.2,a,.9]],[[.35,-.85,.3],[.2,b,.9]]]});
// siuuu como Cristiano: carrera hacia la esquina, salto con media vuelta y aterrizaje abierto
let siuAim={};
function siuMove(i){
  const p=S.p[i],u=S.t-.3,key=[S.refSeed,S.score,i,!!(cine&&cine.type==='end')].join();
  if(siuAim.key!==key){ // si se recalculara en cada fotograma, los pies patinarían al moverse la cámara
    const sx=Math.sign(p.x)||side(team(i)),cx=sx*(HX-.55);
    // online, con la cámara detrás de cada pareja, manda la de quien ha hecho el punto
    const camX=net.on&&S.hum[i]&&team(i)!==myTeam()?-camera.position.x:camera.position.x,camZ=camera.position.z;
    const far2=z=>Math.hypot(camX-cx,camZ-z),cz=far2(BZ-.55)>far2(.55-BZ)?BZ-.55:.55-BZ; // la esquina más lejana: corre hacia ella de espaldas
    let dx=cx-p.x,dz=cz-p.z;const d=Math.hypot(dx,dz),far=cine&&cine.type==='end'?0:Math.min(d,2.6)/(d||1); // en la celebración final no se va corriendo: lo hace en el sitio
dx*=far;dz*=far;
    siuAim={key,dx,dz,cam:Math.atan2(camX-p.x-dx,camZ-p.z-dz)};
  }
  return siuFrame(u,siuAim.dx,siuAim.dz,siuAim.cam);
}
function siuFrame(u,dx,dz,cam){ // carrera de (0,0) a (dx,dz); cam es hacia dónde queda quien mira
  const d=Math.hypot(dx,dz),go=clamp(u,0,1),ox=dx*go,oz=dz*go;
  const jump=u>1.12&&u<1.96?Math.sin((u-1.12)/.84*Math.PI):0,turn=smooth((u-1.2)/.62);
  const from=d>.4?Math.atan2(dx,dz):cam,back=cam+Math.PI,off=Math.atan2(Math.sin(back-from),Math.cos(back-from));
  return{ox,oz,running:u<.95&&d>.4,y:jump*1.4,
    face:u<1.12?from+off*smooth((u-.86)/.26):back+(off<0?-1:1)*Math.PI*turn, // sigue girando hacia el mismo lado y cae de cara
    pose:u<.95?P.stand:u<1.12?P.crouch:u<1.78?SIUUP:u<2.14?SIUHIT:SIUEND};
}
function clashMove(i){
  const p=S.p[i],q=S.p[i^1];
  if(!S.clashT)return{pose:P.cheer,y:0}; // espera a que el compañero se levante
  // se colocan de lado a la cámara, para que se vea bien el choque
  const gap=GAP;
  const u=S.t-S.clashT,mx=(p.x+q.x)/2,mz=(p.z+q.z)/2,cx=camera.position.x-mx,cz=camera.position.z-mz,l=Math.hypot(cx,cz)||1;
  let rx=cz/l,rz=-cx/l;if((p.x-q.x)*rx+(p.z-q.z)*rz<0){rx=-rx;rz=-rz}
  const go=smooth(u/.68),ox=(mx+rx*gap-p.x)*go,oz=(mz+rz*gap-p.z)*go,far=Math.hypot(mx+rx*gap-p.x,mz+rz*gap-p.z);
  const out={ox,oz,face:u<.5&&far>.4?Math.atan2(mx+rx*gap-p.x,mz+rz*gap-p.z):Math.atan2(-rx,-rz),running:u<.6&&far>.5,
    pose:u<.62?P.stand:u<.74?P.crouch:u<1.32?HIGH:u<1.55?P.crouch:P.cheer,
    y:u>.72&&u<1.24?Math.sin((u-.72)/.52*Math.PI)*.75:0};
  if(u>1.55){out.face=undefined;const h=(u-1.6)%.5;out.y=u>1.6&&u<2.6&&h<.34?Math.sin(h/.34*Math.PI)*.3:0}
  return out;
}
const emoOf=i=>S.six?7:(S.emo||[])[i]||0;
/* si el columpio ha tumbado a uno de los que ganan el punto: el otro corre a su lado, le da la mano,
   lo levanta y entonces lo celebran (antes chocaban las manos con uno tirado en el suelo) */
const LIFT_UP=1.3,LIFT_DUR=.95,LIFT_CLAP=2.95,LIFT_DIST=.95;
const fallenOf=()=>{if(S.state!=='point'||!S.smash)return -1;const k=S.serving*2,f=[k,k+1].filter(i=>S.smash.hit.includes(i));return f.length===1?f[0]:-1};
const liftU=()=>S.lift?S.t-S.lift.t:-1;
const inLift=i=>{const f=fallenOf();return f>=0&&(i|1)===(f|1)&&S.t>.3};
const downed=i=>!!(S.smash&&S.smash.hit.includes(i))&&!(S.lift&&S.lift.i===i&&liftU()>LIFT_UP+LIFT_DUR);
function liftMove(i){
  const f=fallenOf(),mine=i===f,a=S.p[f],p=S.p[i],u=liftU(),face=a.face||0;
  if(u<0)return{pose:P.stand,y:0,face:mine?face:Math.atan2(a.x-p.x,a.z-p.z)}; // espera a que deje de rodar
  const tx=a.x+Math.sin(face)*LIFT_DIST,tz=a.z+Math.cos(face)*LIFT_DIST,back=face+Math.PI;
  const go=mine?0:smooth(u/.9),far=Math.hypot(tx-p.x,tz-p.z),ox=mine?0:(tx-p.x)*go,oz=mine?0:(tz-p.z)*go;
  const out={ox,oz,y:0,face:mine?face:u<.7&&far>.4?Math.atan2(tx-p.x,tz-p.z):back,running:!mine&&u<.8&&far>.5,pose:P.stand};
  const c=LIFT_CLAP-u;
  if(u<LIFT_UP+LIFT_DUR)out.pose=mine?P.stand:u<.85?P.stand:u<LIFT_UP+.35?P.crouch:P.stand;
  else if(c>-.4)out.pose=c>.3?P.stand:HIGH;
  else{out.pose=P.cheer;out.face=undefined;const h=(u-LIFT_CLAP-.45)%.5;if(!mine&&h>=0&&h<.34&&u<LIFT_CLAP+1.45)out.y=Math.sin(h/.34*Math.PI)*.3}
  return out;
}
// las manos derechas se agarran mientras le ayuda a levantarse
function linkArms(m,i){
  const f=fallenOf(),u=liftU();if(f<0||u<0||(i|1)!==(f|1))return;
  const w=smooth((u-.85)/.3)*(1-smooth((u-LIFT_UP-LIFT_DUR+.15)/.25));if(w<=0)return;
  const o=men[i^1];if(!o||!o.kk)return;
  m.root.updateMatrixWorld(true);o.root.updateMatrixWorld(true);
  const B=m.kk.bones,up=B.upperarmr,low=B.lowerarmr,wr=B.wristr,from=up.getWorldPosition(new THREE.Vector3());
  const tgt=o.kk.bones.upperarmr.getWorldPosition(new THREE.Vector3()).add(from).multiplyScalar(.5);
  up.scale.setScalar(1.25+.5*w);m.root.updateMatrixWorld(true);
  const dir=tgt.sub(from).normalize(),n1=low.getWorldPosition(new THREE.Vector3()).sub(from).normalize();
  point3(up,low,n1.lerp(dir,w).normalize());m.root.updateMatrixWorld(true);
  const n2=wr.getWorldPosition(new THREE.Vector3()).sub(low.getWorldPosition(new THREE.Vector3())).normalize();
  point3(low,wr,n2.lerp(dir,w).normalize());m.root.updateMatrixWorld(true);
}
const celOf=i=>{const g=S.six||inLift(i)?0:(S.cel||[])[i]|0;return g===1&&S.court==='hall'?0:g}; // celebración de la tienda (1-6) o «sin gesto» (20)
// lo que ha elegido cada jugador: 1-6 tienda, 11-17 las de siempre, 20 ninguna
function favGest(i,ace){
  const e=lookOf(i).eq;if(!e)return 0;const ape=isApe(i),mine=g=>g===4||g===5||g===7&&!ape?11:g; // los golpes de pecho son solo del gorila
  if(ace)return mine(e.ea||11);
  const list=e.rn?[11,12,13,14,15,16,17,...SHOPG.filter((g,n)=>e.gm>>n&1), // al azar, de la tienda solo las compradas
    ...(ape?[7]:[])]:[e.e1,e.e2].filter(x=>x);return list.length?mine(list[Math.random()*list.length|0]):0}
function setGest(i,g){if(g===1&&S.court==='hall')g=11;if(g>=11&&g<=17)S.emo[i]=g-11;else if(g)S.cel[i]=g}
const moveOf=i=>inLift(i)?liftMove(i):celOf(i)?{pose:P.stand,y:0}:S.clash?clashMove(i):emoOf(i)===0?siuMove(i):emote(emoOf(i),S.t-.3);
/* ---------- personajes KayKit: copian los gestos del muñeco oculto ---------- */
function dress(model){ // cada personaje con su ropa original, con el sombreado de dibujo
  toon(0);
  model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.frustumCulled=false;const map=o.material.map;
    if(map)map.encoding=THREE.LinearEncoding;
    o.material=new THREE.MeshToonMaterial({map,color:map?0xffffff:o.material.color,gradientMap:ramp,skinning:!!o.isSkinnedMesh});
  });
}
// aspecto de cada jugador: personaje, gorro y capa (se pueden mezclar entre todos) y colores
// 0-6 se pueden elegir; 7-9 son esqueletos que solo salen de rivales en el torneo o de árbitros
// se juega con 0-4 y 6; el 5 (Wuete) es siempre el árbitro; 7-9 son los esqueletos rivales del torneo
const CHARS=["Rafa","Mery","Odín","China","Peras","Wuete","George","Huesos","Calavera","Sombra","Jugador","Gorila"],PLAY=[0,1,2,3,4,5,6],REF=5,CUSTOM=10,GORILA=11;
const BASIC=[1,2,3,6],LOCKED={0:0,4:1,5:2}; // Rafa, Peras y Wuete se ganan en el modo historia (categoría 0, 1 y 2)
const HIST='voley-historia';let cleared=[0,0,0];
try{const a=JSON.parse(localStorage.getItem(HIST));if(Array.isArray(a))cleared=[0,1,2].map(i=>a[i]|0)}catch(e){}
// personaje premium: solo con código. Aquí no está el código, solo su huella (PBKDF2), y lo guardado se vuelve a comprobar al abrir
const PKEY='voley-premium',PHASH='0905099378bc97f50b5c335851ac6fd3e6d32945f34136e7f91c387cd7e324bf';let pcode='';try{pcode=localStorage.getItem(PKEY)||''}catch(e){}
let premium=!!pcode;
const pnorm=t=>String(t).toLowerCase().replace(/\s+/g,'');
async function codeHash(t){const E=new TextEncoder(),k=await crypto.subtle.importKey('raw',E.encode(pnorm(t)),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode('voley-parque-premium'),iterations:250000},k,256);
  return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const isOpen=c=>c===GORILA?premium:!(c in LOCKED)||cleared[LOCKED[c]]>=6;
const defaultLook=i=>({c:BASIC[i%4]});
// lo equipado en la tienda (números pequeños: aura de saque y de ataque, marco, fondo, título, celebración y corona)
const SHOPG=[1,2,3,6,8]; // celebraciones de pago; «gm» dice cuáles tiene cada uno (un bit por cada una)
function eqOf(e){const o={};if(e)for(const k of['as','aa','fr','bg','ti','co','ch','kt','kn','ea','e1','e2','rn','gm']){const v=e[k];if(Number.isInteger(v)&&v>0&&v<=(k==='gm'?31:20))o[k]=v}return Object.keys(o).length?{eq:o}:{}}
const CEL_T=[0,4.6,4.2,4.2,3.8,3.8,4.5,4,4.4]; // cuánto dura cada celebración de la tienda
// logo y aura de la cuenta: viajan con el aspecto (en el servidor solo se admiten con sesión)
const perks=l=>({...(l&&Number.isInteger(l.lg)&&l.lg>=0&&l.lg<7?{lg:l.lg}:{}),...(l&&l.ps?{ps:1}:{}),...(l&&l.pa?{pa:1}:{}),...eqOf(l&&l.eq)});
const myPerks=()=>{const eq=globalThis.TIENDA?TIENDA.mine():null;const m=window.cuenta&&window.cuenta.meta;if(!m||typeof m.token!=='string')return eqOf(eq);
  const mine=Array.isArray(m.gifts)&&(m.gifts.includes('rosa')||m.gifts.includes('todo'));let lg=null,ps=false,pa=false;
  try{lg=localStorage.getItem('voley-logo');ps=mine&&localStorage.getItem('voley-aurasaque')==='rosa';pa=mine&&localStorage.getItem('voley-auraataque')==='rosa'}catch(e){}
  return perks({lg:lg===null?0:+lg,ps,pa,eq})}; // sin elegir, el balón
const cleanLook=(l,i)=>({...baseLook(l,i),...perks(l),...(l&&l.mini?{mini:1}:{})});
const baseLook=(l,i)=>{if(!l)return defaultLook(i);const c=clamp(l.c|0,0,CHARS.length-1);return c===CUSTOM?l.s===undefined?{c,cu:cleanCu(l.cu)}:{c,cu:cleanCu(l.cu),s:clamp(l.s|0,0,SUITS.length-1)}:{c}};

const LOOK=['chr'];
const myLook=()=>{const c=+$('chr').value;return{...(c===CUSTOM?{c,cu:cleanCu(face)}:{c}),...myPerks(),...(c===CUSTOM&&window.C2&&C2.alevin()?{mini:1}:{})}};
// Odín lleva el pelo blanco y las cejas negras; en la grada esa cabeza va castaña
const HAIR={2:{rect:[.125,0,.125,.25],color:[92,52,30]}};
let mate=-1; // compañero elegido para la historia (-1: que lo elija el juego)
try{const m=localStorage.getItem('voley-pareja');if(m!==null)mate=m|0}catch(e){}
const mateOk=(c,rivals)=>(PLAY.includes(c)||c===GORILA)&&isOpen(c)&&c!==+$('chr').value&&!rivals.includes(c);
function matePicker(box,rivals){
  const chip=(c,label)=>{const b=document.createElement('button'),sel=c<0?!mateOk(mate,rivals)&&!(mate===-2&&window.COMPA&&COMPA.listo()):c===mate&&mateOk(mate,rivals);
    b.type='button';b.className=sel?'on':'';b.setAttribute('aria-pressed',sel);
    if(c<0)b.innerHTML='<i>🎲</i>';else{const im=document.createElement('img');im.alt='';im.dataset.thumb=c;const src=document.querySelector(`#roster [data-v="${c}"] img`)?.src;if(src)im.src=src;b.append(im)}
    const t=document.createElement('span');t.textContent=label;b.append(t);
    b.disabled=c>=0&&rivals.includes(c);if(b.disabled)t.textContent='Rival';
    b.onclick=()=>{mate=c;try{localStorage.setItem('voley-pareja',c)}catch(e){}box.dataset.open='';matePicker(box,rivals);if(box.id==='cmate')$('matename').textContent=c<0?'Compañero sorpresa':'Con '+CHARS[c]};return b};
  // desplegable: cerrado solo ocupa una línea con quién va contigo
  const own=window.COMPA,mio=!!own&&mate===-2&&own.listo(),cur=mateOk(mate,rivals)?mate:-1,open=box.dataset.open==='1';
  const pickOwn=()=>{mate=-2;try{localStorage.setItem('voley-pareja',-2)}catch(e){}box.dataset.open='';matePicker(box,rivals);if(box.id==='cmate')$('matename').textContent='Con '+own.data().name};
  const editOwn=()=>creator.open({comp:true,done:pickOwn});
  const cara=()=>{const im=document.createElement('img');im.alt='';im.className='caracomp';if(window.retrato)retrato(own.look(),src=>im.src=src);return im};
  const title=document.createElement('button');title.type='button';title.className='matesel';title.setAttribute('aria-expanded',open);
  const face0=chip(cur,cur<0?'Sorpresa':CHARS[cur]).firstChild,txt=document.createElement('span'),arrow=document.createElement('em');
  txt.innerHTML='<small>Tu compañero</small>';txt.append(mio?own.data().name:cur<0?'Sorpresa':CHARS[cur]);arrow.textContent=open?'Cerrar ▴':'Cambiar ▾';if(mio)title.append(cara(),txt,arrow);else title.append(face0,txt,arrow);
  title.onclick=()=>{box.dataset.open=open?'':'1';matePicker(box,rivals)};
  const row=document.createElement('div');row.append(chip(-1,'Sorpresa'),...[...PLAY,GORILA].filter(c=>isOpen(c)&&c!==+$('chr').value).map(c=>chip(c,CHARS[c])));
  row.hidden=!open;box.replaceChildren(title,row);
  if(own){ // su tarjeta, en lila, con la cara y el nombre guardado
    const b=document.createElement('button');b.type='button';const ok=own.ok(),hecho=own.listo(),t=document.createElement('span');
    b.className='matecomp'+(mio?' on':'');b.disabled=!ok;b.setAttribute('aria-pressed',mio);
    if(hecho)b.append(cara());else{const i=document.createElement('i');i.textContent=ok?'✨':'🔒';b.append(i)}
    t.textContent=hecho?own.data().name:ok?'Crear':'Jefes';b.append(t);
    if(mio){const e=document.createElement('u');e.textContent='✏️';b.append(e)}
    b.setAttribute('aria-label',!ok?'Compañero a tu gusto: gana a los jefes del capítulo 2':!hecho?'Crear mi propio compañero':mio?'Editar a '+own.data().name:'Jugar con '+own.data().name);
    b.onclick=()=>!hecho||mio?editOwn():pickOwn();row.append(b)}
}
// tu pareja, si la lleva la máquina, se pone la misma ropa que tú (online, cada persona lleva la suya)
const WEAR=['ch','kt','kn'],dressAs=(look,mine)=>{const o={};if(mine&&mine.eq)for(const k of WEAR)if(mine.eq[k])o[k]=mine.eq[k];return Object.keys(o).length?{...look,eq:{...look.eq,...o}}:look};
const lookOf=i=>!net.on&&i===1?dressAs(pickLook(i),cleanLook(myLook(),0)):pickLook(i);
// tu compañero a tu gusto juega en los partidos de un solo jugador en el móvil
const compOn=()=>mate===-2&&!!window.COMPA&&COMPA.listo()&&$(story||liga?'whos':'who').value!=='2';
const pickLook=i=>{
  if(net.on)return cleanLook(net.looks&&net.looks[i],i);
  if(i===0)return cleanLook(myLook(),0);
  if(i===1&&compOn())return COMPA.look();
  if(story&&story.c2&&i>1)return story.riv[i-2].look;
  if(story&&i>1)return cleanLook({c:story.looks[i-2]},i);
  if(story&&i===1&&mateOk(mate,story.looks))return{c:mate};
  if(liga&&i>1)return cleanLook(liga.riv[i-2].look,i);
  if(liga){const used=[+$('chr').value,...liga.riv.map(r=>r.look.c)];if(mateOk(mate,used))return{c:mate};return{c:BASIC.concat(0,4).find(c=>!used.includes(c)&&isOpen(c))}}
  const taken=[+$('chr').value,...(story?story.looks:[])],free=[...BASIC,0,4].filter(c=>isOpen(c)&&!taken.includes(c)); // nadie repite personaje
  return cleanLook({c:free[i-1]},i);
};
// si un archivo de personajes no llegó (mala cobertura, web a medio publicar), se vuelve a pedir:
// sin él no hay árbitro y las calaveras salen como personas
const pending={},tries={};
function again(file,cb){
  if(pending[file])return pending[file].push(cb);
  if((tries[file]||0)>=8)return;
  pending[file]=[cb];
  const go=()=>{const s=document.createElement('script');s.src=file+'?retry='+(tries[file]=(tries[file]||0)+1);
    s.onload=()=>{const q=pending[file];delete pending[file];q.forEach(f=>f())};
    s.onerror=()=>{s.remove();if(tries[file]<8)setTimeout(go,1500*tries[file]);else delete pending[file]};
    document.head.append(s)};
  go();
}
function loadGLB(c,done){
  if(c===CUSTOM)return headParts(()=>loadGLB(0,done)); // el personaje propio se monta sobre piezas
  const data=c<5?window.MODELOS&&MODELOS[c]:c===6?window.ARQUERO:window.ESQUELETOS&&ESQUELETOS[c===5?3:c-7]; // Wuete: el huesitos (esqueleto pelado)
  if(!THREE.GLTFLoader)return;
  if(!data)return again(c<5?'modelos.js':c===6?'arquero.js':'esqueletos.js',()=>loadGLB(c,done));
  const buf=Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer;
  new THREE.GLTFLoader().parse(buf,'',g=>done(g.scene),e=>console.warn('modelo',e));
}
const dyed=new Map();
function dyeHair(model,{rect,color}){ // repinta solo la zona de la textura que usa el pelo
  model.traverse(o=>{if(!o.isMesh||!/Head/.test(o.name))return;const map=o.material.map,img=map&&map.image;if(!img)return;
    let t=dyed.get(color.join());
    if(!t){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
      const[x,y,w,h]=rect.map((v,n)=>Math.round(v*(n%2?img.height:img.width))),d=g.getImageData(x,y,w,h),a=d.data;
      for(let n=0;n<a.length;n+=4){const k=(a[n]*.3+a[n+1]*.59+a[n+2]*.11)/180;for(let j=0;j<3;j++)a[n+j]=Math.min(255,color[j]*k)}
      g.putImageData(d,x,y);t=new THREE.CanvasTexture(c);t.flipY=map.flipY;t.encoding=map.encoding;dyed.set(color.join(),t)}
    o.material.map=t});
}
// peinados hechos a medida (ya calculados en pelos.js): «odin», solo suyo, y «tormenta», premio del editor
const hairGeo={};
function wear(bones,kind,hex){
  let geo=hairGeo[kind];
  if(!geo){const bytes=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0)).buffer,[P,N,I]=window.PELOS[kind];
    geo=hairGeo[kind]=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(P)),v=>v/10000),3));
    geo.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(bytes(N)),v=>v/127),3));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(I)),1))}
  const c=new THREE.Color(hex),mat=new THREE.MeshLambertMaterial({color:c.clone().multiplyScalar(.5),emissive:c.clone().multiplyScalar(.47),side:THREE.DoubleSide});
  if(kind==='odin'){roots(mat);const cara=bones.head.getObjectByName('CaraPropia');if(cara)patilla(cara.material)}
  const o=new THREE.Mesh(geo,mat);o.name='Peinado';o.castShadow=true;o.frustumCulled=false;o.updateMatrixWorld(true);bones.head.attach(o);
}
// contorno suave de la patilla de Odín, visto de lado [z,y]: el pelo se recorta por él y la piel de debajo va pintada
const PATILLA=(()=>{const P=[[-.13,1.40],[.19,1.40],[.188,1.27],[.165,1.14],[.138,1.045],[.10,1.012],[.07,1.04],[.055,1.115],[.015,1.150],[-.05,1.152],[-.095,1.12],[-.13,1.06]],o=[],n=P.length;
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const t=j/4,[a,b,c,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]);
    o.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)))}return o})();
const PATILLA_GL=`uniform vec2 uPat[${PATILLA.length}];
  float patilla(vec2 p){ // distancia al contorno: negativa por dentro
    float d=9.,s=1.;vec2 a=uPat[${PATILLA.length-1}];
    for(int i=0;i<${PATILLA.length};i++){vec2 b=uPat[i],e=a-b,w=p-b,q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(q,q));
      bvec3 c=bvec3(p.y>=b.y,p.y<a.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;a=b;}
    return s*sqrt(d);}
  bool lado(vec3 p){return abs(p.x)>.11&&p.z>-.125&&p.y<1.36;}\n`;
const patUni=()=>({value:PATILLA.map(p=>new THREE.Vector2(p[0],p[1]))});
function patilla(mat){
  mat.onBeforeCompile=sh=>{sh.uniforms.uPat=patUni();sh.vertexShader='varying vec3 vQ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
    sh.fragmentShader='varying vec3 vQ;\n'+PATILLA_GL+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
    if(lado(vQ))gl_FragColor.rgb=mix(vec3(.160,.156,.170),gl_FragColor.rgb,smoothstep(-.0025,.0025,patilla(vQ.zy)));`)};
  mat.customProgramCacheKey=()=>'patilla';
}
// Odín lleva los laterales en negro, como raíces bajo el tinte: se pinta sobre el propio pelo
function roots(mat){
  const glsl=`varying vec3 vP;
  float corte(vec3 p){
    float a=abs(atan(p.x,p.z))*57.29578;
    float d1=1.385-.17*pow(abs(a-96.)/52.,2.6)-p.y; if(a>96.) d1=1.385-.05*smoothstep(96.,150.,a)-p.y;
    float hw=mix(.078,.30,pow(clamp((p.y-.885)/.50,0.,1.),.9));
    float d2=mix(.3,abs(p.x)-hw,smoothstep(.08,-.10,p.z));
    float d3=(a-52.)*.0055;
    float k=.11, h=max(k-abs(d1-d2),0.)/k, m=min(d1,d2)-h*h*k*.25;
    h=max(k-abs(m-d3),0.)/k; m=min(m,d3)-h*h*k*.25;
    return min(m,max(.188-p.z,1.14-p.y)); // los mechones del flequillo, siempre blancos
  }\n`;
  mat.onBeforeCompile=sh=>{sh.uniforms.uPat=patUni();sh.vertexShader='varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    sh.fragmentShader=PATILLA_GL+glsl+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
    float m=corte(vP);
    if(lado(vP)&&(m>0.||vP.y<1.16&&vP.z<.09)&&patilla(vP.zy)>0.)discard;
    gl_FragColor.rgb*=mix(vec3(1.),vec3(.205,.20,.21),smoothstep(-.003,.003,m));`)};
}
// de los dos aros que lleva Mery en una oreja se toma uno, y se repite en la otra
function oneRing(list){
  const ids=[...new Set(list.map(t=>t.id))],low=id=>Math.min(...list.filter(t=>t.id===id).flatMap(t=>[t.p[1],t.p[4],t.p[7]]));
  const first=ids.sort((a,b)=>low(a)-low(b))[0],one=list.filter(t=>t.id===first),k=Math.sign(one[0].p[0]); // el de más abajo, en el lóbulo
  const mirror=one.map(t=>{const m=a=>a.map((v,i)=>i%3?v:-v),sw=a=>[...a.slice(0,3),...a.slice(6,9),...a.slice(3,6)];return{p:sw(m(t.p)),n:sw(m(t.n)),c:[t.c[0],t.c[2],t.c[1]]}});
  return k?[...one,...mirror]:one;
}
// Odín se monta por piezas: su nariz y sus cejas, el peinado nuevo en plata y los aros
const ODIN={cu:[0,0,1,0,1,0,0,4,2],hair:'#c6ccd8'};
let meryTex;
function dyeCloth(model){ // Mery viste de morado: se cambia solo el verde de la textura
  model.traverse(o=>{if(!o.isMesh)return;const map=o.material.map,img=map&&map.image;if(!img)return;
    if(!meryTex){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
      const d=g.getImageData(0,0,c.width,c.height),a=d.data,col=new THREE.Color(),hsl={};
      for(let n=0;n<a.length;n+=4){col.setRGB(a[n]/255,a[n+1]/255,a[n+2]/255).getHSL(hsl);
        if(hsl.h>.17&&hsl.h<.52&&hsl.s>.12){col.setHSL(.83,Math.min(1,hsl.s*1.25),Math.min(.8,hsl.l*1.08));a[n]=col.r*255;a[n+1]=col.g*255;a[n+2]=col.b*255}}
      g.putImageData(d,0,0);meryTex=new THREE.CanvasTexture(c);meryTex.flipY=map.flipY;meryTex.encoding=map.encoding}
    o.material.map=meryTex});
}
/* ---------- editor: una cabeza propia montada con piezas de las cabezas de KayKit ---------- */
const OPT={h:['Calvo','Caballero','George','Mery','China','Tormenta','Melena larga','Melena corta','Coleta alta','Dos coletas','Trenza','Moño alto','Dos moños','Buzz cut','Rapado','Afro corto','Afro grande','Cresta','Liso','Liso largo','Ondulado'],e:['Redondos','Con pestañas','Grandes','Muy grandes','Grandes con ceja'],n:['Ancha','Pequeña','Recta','Afilada'],b:['Anchas','Rectas','Finas','Arqueadas'],f:['Sin barba','Barba','Bigote y perilla','Bigote','Perilla','Barba afeitada','Perilla de chivo','Perilla redonda']};
// lo nuevo no está en las piezas de serie: se modela aparte (gemelos.js)
const NEWH={13:'buzz2',14:'buzz2', /* el rapado se ha quitado: quien lo tuviera queda con buzz cut */15:'afroS2',16:'afroB2',17:'buzz2', /* la cresta se ha quitado, como el rapado */18:'liso3',19:'aitana',20:'ondulado'},NEWE={2:'grandesA',3:'grandesB',4:'grandesC'},NEWF={5:{stubble:1},6:{goatee:1},7:{goatee:2}};
function newStyle(cu){const h=NEWH[cu[0]],e=NEWE[cu[1]],f=NEWF[cu[3]];if(!h&&!e&&!f)return null;
  const color=HAIRS[cu[5]],beard=HAIRS[cu[10]?cu[10]-1:cu[5]];return{color,skin:cu[4],hair:h,eyes:e,goatee:f&&f.goatee,stubble:f&&f.stubble?beard:undefined}}
const SKINS=['#f8cba8','#ee9a6c','#d98a5c','#b56f47','#8d5434','#5e3a28'];
const HAIRS=['#1b1719','#44291a','#74401f','#9a3318','#d06a28','#cc9a4a','#f2d680','#b9bbc4','#f6f6f6','#2f6bd0','#d4252f','#8243b8','#2f9c63'];
const CUMAX=[OPT.h.length,OPT.e.length,OPT.b.length,OPT.f.length,SKINS.length,HAIRS.length,HAIRS.length,0,OPT.n.length,2,HAIRS.length+1]; // el 7 es el dorsal; el 9, la mano (0 diestro, 1 zurdo); el 10, el color de la barba (0: como el pelo)
const cleanCu=a=>{const d=[1,0,1,0,1,1,1,12,0,0,0],v=Array.isArray(a)?a:d;return d.map((x,i)=>{const n=Number.isFinite(+v[i])?+v[i]|0:x;return i===1&&(n===2||n===4)?3:i===7?clamp(n,0,99):clamp(n,0,CUMAX[i]-1)})}; // ojos retirados: pasan a «Muy grandes»
let face=cleanCu();
try{face=cleanCu(JSON.parse(localStorage.getItem('voley-cara')))}catch(e){}
function cutHead(model){ // separa una cabeza en sus piezas
  let head;model.traverse(o=>{if(!head&&o.isMesh&&/Head/.test(o.name))head=o});
  const g=head.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index.array,map=head.material.map,img=map.image;
  const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d');x.drawImage(img,0,0);
  const px=x.getImageData(0,0,cv.width,cv.height).data;
  const colour=i=>{const u=clamp(U.getX(i),0,.999),v=clamp(map.flipY?1-U.getY(i):U.getY(i),0,.999),k=((v*cv.height|0)*cv.width+(u*cv.width|0))*4;return[px[k]/255,px[k+1]/255,px[k+2]/255]};
  const par=[],key=new Map(),id=[],find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
  for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(3)).join();if(!key.has(k)){key.set(k,par.length);par.push(par.length)}id[i]=key.get(k)}
  for(let t=0;t<I.length;t+=3){const a=find(id[I[t]]);par[find(id[I[t+1]])]=a;par[find(id[I[t+2]])]=a}
  const comps=new Map();
  for(let i=0;i<P.count;i++){const r=find(id[i]);let q=comps.get(r);if(!q)comps.set(r,q={n:0,min:[9,9,9],max:[-9,-9,-9]});q.n++;
    [P.getX(i),P.getY(i),P.getZ(i)].forEach((v,j)=>{q.min[j]=Math.min(q.min[j],v);q.max[j]=Math.max(q.max[j],v)})}
  const part=q=>{const cx=Math.abs(q.min[0]+q.max[0])/2;
    if(q.n>300)return'big';
    if(cx>.36)return q.n>=50?'ears':'rings';
    if(cx>.05)return q.min[1]>=1.655?'brows':q.max[1]<1.55?'mustache':cx>.12&&q.max[1]<1.73?'eyes':null;
    return q.max[1]<1.45?'goatee':q.max[2]>.5&&q.n<60?'nose':'fringe'};
  const out={};
  for(let t=0;t<I.length;t+=3){
    const v=[I[t],I[t+1],I[t+2]];let k=part(comps.get(find(id[v[0]])));if(!k)continue;
    if(k==='big'){const u=(U.getX(v[0])+U.getX(v[1])+U.getX(v[2]))/3,w=(U.getY(v[0])+U.getY(v[1])+U.getY(v[2]))/3;
      k=u<.125&&w<.25?'skin':w<.25?'hair':'deco'} // la paleta de la textura: piel, pelo y adornos
    (out[k]||(out[k]=[])).push({id:find(id[v[0]]),p:v.flatMap(i=>[P.getX(i),P.getY(i),P.getZ(i)]),n:v.flatMap(i=>[N.getX(i),N.getY(i),N.getZ(i)]),c:v.map(colour)});
  }
  return out;
}
// altura a la que se unen cráneo y mandíbula: algo más alta por delante
const jawLine=z=>1.5+clamp(z/.3,0,1)*.075;
// recorta triángulos y se queda con la parte donde f>=0 (si no, las dos piezas se cruzan en los mofletes)
function clip(list,f){
  const out=[],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  for(const t of list){
    const V=[0,1,2].map(i=>({p:t.p.slice(i*3,i*3+3),n:t.n.slice(i*3,i*3+3),c:t.c[i]})),P=[];
    for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3],fa=f(a.p),fb=f(b.p);
      if(fa>=0)P.push(a);
      if((fa>=0)!==(fb>=0)){const k=fa/(fa-fb);P.push({p:mix(a.p,b.p,k),n:mix(a.n,b.n,k),c:mix(a.c,b.c,k)})}}
    for(let i=1;i+1<P.length;i++){const q=[P[0],P[i],P[i+1]];out.push({p:q.flatMap(v=>v.p),n:q.flatMap(v=>v.n),c:q.map(v=>v.c)})}
  }
  return out;
}
// la mandíbula toma la luz y el tono del cráneo cerca de la unión, para que no se note el corte
function blendSeam(jaw,skull,side){
  const edge=[];
  for(const t of side?skull.concat(side):skull)for(let i=0;i<9;i+=3){const p=t.p.slice(i,i+3);if(Math.abs(p[1]-jawLine(p[2]))<.002||side&&Math.abs(p[2])<.002&&p[1]<jawLine(0))edge.push([p,t.n.slice(i,i+3),t.c[i/3]])}
  return jaw.map(t=>{const n=t.n.slice(),c=t.c.slice();
    for(let i=0;i<9;i+=3){let best=1e9,bn,bc;
      for(const [q,m,o] of edge){const d=Math.hypot(q[0]-t.p[i],q[1]-t.p[i+1],q[2]-t.p[i+2]);if(d<best){best=d;bn=m;bc=o}}
      const k=clamp(1-best/.3,0,1),v=[0,1,2].map(j=>n[i+j]*(1-k)+bn[j]*k),l=Math.hypot(...v)||1;
      for(let j=0;j<3;j++)n[i+j]=v[j]/l;
      c[i/3]=c[i/3].map((a,j)=>a*(1-k)+bc[j]*k)}
    return {p:t.p,n,c};});
}
const luma=c=>c[0]*.3+c[1]*.59+c[2]*.11;
// peinados hechos con las mismas piezas de Mery y de China, para que no desentonen (índices 6 a 12)
function girlHair(p){
  // la coronilla del pelo de Mery se sube un poco: si no, el cuero cabelludo lo atraviesa y parece una calva
  p.h[3]=p.h[3].map(t=>({...t,p:t.p.map((v,i)=>i%3===1&&v>1.9?v+(v-1.9)*.09:v)}));
  const mery=p.h[3],china=p.h[4],goma=p.tie,key=(a,i)=>[0,1,2].map(k=>a[i+k].toFixed(3)).join(),par=new Map;
  const find=k=>{while(par.get(k)!==k){par.set(k,par.get(par.get(k)));k=par.get(k)}return k};
  for(const t of china){const ks=[0,3,6].map(i=>key(t.p,i));ks.forEach(k=>par.has(k)||par.set(k,k));par.set(find(ks[1]),find(ks[0]));par.set(find(ks[2]),find(ks[0]))}
  const comp=new Map;for(const t of china){const k=find(key(t.p,0));(comp.get(k)||comp.set(k,[]).get(k)).push(t)}
  const back=l=>Math.min(...l.map(t=>Math.min(t.p[2],t.p[5],t.p[8]))),[bun,...rest]=[...comp.values()].sort((a,b)=>back(a)-back(b)),cap=rest.flat();
  const mid=l=>{const a=[9,9,9],b=[-9,-9,-9];for(const t of l)t.p.forEach((v,i)=>{a[i%3]=Math.min(a[i%3],v);b[i%3]=Math.max(b[i%3],v)});return a.map((v,i)=>(v+b[i])/2)},c=mid(bun),g=mid(goma);
  const put=(l,from,[x,y,z,sx,sy=sx,sz=sx,rx=0])=>{const co=Math.cos(rx),si=Math.sin(rx),rot=(a,b,d)=>[a,b*co-d*si,b*si+d*co];
    return l.map(t=>{const P=[],N=[];for(let i=0;i<9;i+=3){const q=rot((t.p[i]-from[0])*sx,(t.p[i+1]-from[1])*sy,(t.p[i+2]-from[2])*sz);P.push(q[0]+x,q[1]+y,q[2]+z);N.push(...rot(t.n[i],t.n[i+1],t.n[i+2]))}return{...t,p:P,n:N}})};
  const warp=f=>mery.map(t=>{const P=[];for(let i=0;i<9;i+=3)P.push(...f(t.p[i],t.p[i+1],t.p[i+2]));return{...t,p:P}});
  const buns=(...at)=>[...cap,...at.flatMap(a=>put(bun,c,a))],ties=(...at)=>at.flatMap(a=>put(goma,g,a)),both=f=>[f(-1),f(1)];
  const styles=[
    [warp((x,y,z)=>{if(y>=1.6)return[x,y,z];const d=1.6-y,k=1.6-.35*clamp(z/.3,0,1);return[x*(1+d*.12),1.6-d*k,z<0?z-d*.22:z]})], // melena larga (los mechones de delante, más cortos)
    [warp((x,y,z)=>{if(y>=1.55)return[x,y,z];const d=1.55-y;return[x*(1+d*.25),1.55-d*.4,z*(1+d*.2)]})], // melena corta
    [buns([0,1.93,-.66,.95,1.15,1,.5],[0,1.68,-.76,.85,1.3,.85],[0,1.42,-.74,.6,1.1,.6]),ties([0,2.04,-.53,1.1,1.1,1.1,.9])], // coleta alta
    [buns(...both(s=>[s*.5,1.42,-.26,.85]),...both(s=>[s*.57,1.21,-.22,.75]),...both(s=>[s*.61,1.03,-.18,.55])),ties(...both(s=>[s*.45,1.54,-.29,.85]))], // dos coletas
    [buns([0,1.3,-.62,.75],[0,1.14,-.66,.68],[0,.99,-.68,.6],[0,.86,-.69,.52],[0,.75,-.69,.36]),ties([0,1.4,-.53,1])], // trenza
    [buns([0,2.24,-.2,1.35,1.15,1.25]),ties([0,2.14,-.18,1.5,1,1.5,1.57])], // moño alto
    [buns(...both(s=>[s*.4,2.1,-.08,1]))]]; // dos moños
  styles.forEach(([hair,tie],i)=>{p.h[6+i]=hair;p.ties[6+i]=tie});
  return p;
}
function assemble(raw){
  const get=(c,...names)=>names.flatMap(n=>raw[c][n]||[]),mean=list=>{const a=[0,0,0];let n=0;for(const t of list)for(const c of t.c){for(let j=0;j<3;j++)a[j]+=c[j];n++}return a.map(v=>v/(n||1))};
  return girlHair({ties:[],skinRef:mean(get(0,'ears')),
    nose:[get(0,'nose'),get(1,'nose'),get(2,'nose'),get(6,'nose')],
    base:[...clip(get(0,'skin'),v=>v[1]-jawLine(v[2])),...clip(clip(get(0,'skin'),v=>jawLine(v[2])-v[1]),v=>-v[2]), // detrás, el cráneo entero
      ...blendSeam(fit(clip(clip(get(2,'skin'),v=>jawLine(v[2])+.012-v[1]),v=>v[2]+.012),.996),clip(get(0,'skin'),v=>v[1]-jawLine(v[2])),clip(clip(get(0,'skin'),v=>jawLine(v[2])-v[1]),v=>-v[2])),...get(0,'ears')], // cráneo de Rafa y mandíbula de Odín, cortados por la misma línea
    h:[[],get(2,'hair'),get(6,'hair','fringe'),fit(get(1,'hair'),1.055),fit(get(3,'hair'),1.055),[]],tie:fit(get(3,'deco'),1.055), // la goma de la coleta
    e:[get(0,'eyes'),get(1,'eyes')],
    b:[get(0,'brows'),get(2,'brows'),get(1,'brows'),get(6,'brows')],
    f:[[],get(0,'hair'),get(6,'mustache','goatee'),get(6,'mustache'),get(6,'goatee')],ring:oneRing(get(1,'rings'))});
}
let parts=null,waiting=null;
function headParts(done){
  if(parts)return done(parts);
  if(waiting)return waiting.push(done);
  waiting=[done];const raw={};let left=5;
  for(const c of[0,1,2,3,6])loadGLB(c,m=>{raw[c]=cutHead(m);if(!--left){parts=assemble(raw);waiting.forEach(f=>f(parts));waiting=null}});
}
// agranda o encoge una pieza alrededor del centro de la cabeza
const fit=(list,k)=>list.map(t=>({...t,p:t.p.map((v,i)=>i%3===1?1.62+(v-1.62)*k:v*k)}));
const hexRgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
function buildHead(model,bones,cu,hair,rings,brow){
  const pos=[],nor=[],col=[],ref=parts.skinRef,skin=hexRgb(SKINS[cu[4]]);
  const add=(list,paint)=>{for(const t of list){pos.push(...t.p);nor.push(...t.n);for(const c of t.c)col.push(...paint(c))}};
  const asSkin=c=>c.map((v,j)=>Math.min(1,v*skin[j]/ref[j]));
  const dyed=(list,hex)=>{const to=hexRgb(hex);let m=0,n=0;for(const t of list)for(const c of t.c){m+=luma(c);n++}m/=n||1;
    add(list,c=>{const k=clamp(luma(c)/(m||1),.65,1.35);return to.map(v=>Math.min(1,v*k))})};
  add(parts.base,asSkin);if(rings)add(parts.ring,c=>c);add(parts.nose[cu[8]],asSkin);add(parts.e[cu[1]]||[],c=>luma(c)<.5?[.075,.045,.035]:c); // tinta bien negra: con el color de serie se veían lavados
  dyed(parts.h[cu[0]]||[],hair||HAIRS[cu[5]]);const tie=cu[0]===4?parts.tie:parts.ties[cu[0]];if(tie)add(tie,c=>c);
  dyed(parts.b[cu[2]],brow||HAIRS[cu[6]]);dyed(parts.f[cu[3]]||[],HAIRS[cu[10]?cu[10]-1:cu[5]]);
  const geo=new THREE.BufferGeometry();
  for(const[n,a]of[['position',pos],['normal',nor],['color',col]])geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3));
  geo.scale(.68,.68,.68);
  const o=new THREE.Mesh(geo,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:THREE.DoubleSide}));
  o.name='CaraPropia';o.castShadow=true;o.frustumCulled=false;o.updateMatrixWorld(true);bones.head.attach(o);
}
/* ---------- equipaciones: cada jugador lleva un cuerpo deportivo propio y conserva su cabeza ---------- */
const KITS={ // quién lleva cuerpo propio y con qué dorsal (los 7-9 son los esqueletos rivales)
  0:{num:7},1:{num:10},2:{num:4},3:{num:8},4:{num:11},6:{num:14},10:{num:12},7:{num:1,bone:1},8:{num:2,bone:1},9:{num:3,bone:1}
};
// en la calle todos llevan el mismo chándal: gris carbón con líneas rojas
const TRACKSUIT={top:'#17181d',trim:'#060608',accent:'#d4252f',bottom:'#141519',shoe:'#f6f7f9',sole:'#cfd4dc',cut:'jacket'};
// «Original Cabezo», el de la tienda
const TRACKPRO={...TRACKSUIT,accent:'#c4222e',pro:true};
// las calaveras van con uno básico y liso, gris oscuro
const APELEGS={short:'#17181e',pad:'#0f1015',shoe:'#f6f6f4',sole:'#cfd2da',a:'#17181e',skin:'#c6ccd8'}; // el de abajo de la equipación, en negro

const PLAIN={top:'#4a505a',trim:'#2c3037',accent:'#cfd4dc',bottom:'#383d45',shoe:'#e8e8e8',sole:'#2c3037',cut:'jacket'};
let trackTex,proTex;
const CREST=new Image();CREST.src='data:image/webp;base64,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'; // escudo del C.A.V. Cabezo de Torres
// chándales de los clubes de fuera: los rivales al azar de las ligas altas nunca visten el de casa
const SUITS=[
  {name:'HALCONES',design:0,top:'#14663f',trim:'#d7f23c',accent:'#d7f23c',bottom:'#0f3b28',shoe:'#f4f4f4',sole:'#d7f23c',cut:'jacket'},
  {name:'MAREA',design:1,top:'#12a3b4',trim:'#f4f7f8',accent:'#f4f7f8',bottom:'#153b52',shoe:'#ffffff',sole:'#12a3b4',cut:'jacket'},
  {name:'TITANES',design:2,top:'#4b2a8a',trim:'#f4c430',accent:'#f4c430',bottom:'#24163f',shoe:'#f4c430',sole:'#ffffff',cut:'jacket'},
  {name:'LOBOS',design:3,top:'#e9ebee',trim:'#1d2f6f',accent:'#1d2f6f',bottom:'#1d2f6f',shoe:'#1d2f6f',sole:'#ffffff',cut:'jacket'},
  {name:'RAYOS',design:0,top:'#f07a13',trim:'#15224a',accent:'#ffffff',bottom:'#15224a',shoe:'#ffffff',sole:'#f07a13',cut:'hoodie'},
  {name:'COBRAS',design:2,top:'#2f7de1',trim:'#ff5fa2',accent:'#ffffff',bottom:'#1a2148',shoe:'#ff5fa2',sole:'#ffffff',cut:'jacket'},
  {name:'DUNAS',design:1,top:'#d9b77a',trim:'#5a3b22',accent:'#5a3b22',bottom:'#4a3524',shoe:'#f4efe2',sole:'#5a3b22',cut:'hoodie'}];
const suitTex={};
function suitTop(n){const u=SUITS[n];return suitTex[n]||(suitTex[n]=texture(1024,512,(g,W,H)=>{
  g.fillStyle=u.top;g.fillRect(0,0,W,H);const chest=W*.75;
  const poly=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  for(const x of[W*.25,chest]){const a=x-W/4,b=x+W/4;
    if(u.design===0){poly(u.trim,[[a,H*.42],[x,H*.66],[b,H*.42],[b,H*.52],[x,H*.76],[a,H*.52]])} // galón
    else if(u.design===1){poly(u.trim,[[a,H*.6],[b,H*.6],[b,H*.66],[a,H*.66]]);poly(u.bottom,[[a,H*.66],[b,H*.66],[b,H],[a,H]])} // dos bloques
    else if(u.design===2){poly(u.trim,[[a,H*.75],[b,H*.3],[b,H*.42],[a,H*.87]]);poly(u.bottom,[[a,H*.87],[b,H*.42],[b,H],[a,H]])} // diagonal
    else{poly(u.trim,[[a,0],[b,0],[b,H*.2],[a,H*.2]])}} // hombros
  for(const x of[0,W/2,W]){g.fillStyle=u.design===3?u.trim:u.bottom;g.fillRect(x-22,H*.16,44,H)}
  g.fillStyle=u.bottom;g.fillRect(0,H*.93,W,H*.07);
  g.fillStyle=u.accent;g.fillRect(chest-4,0,8,H*.93); // cremallera
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.fillStyle=u.accent;g.beginPath();g.arc(chest+62,H*.34,34,0,7);g.fill();g.fillStyle=u.top;g.font='italic 900 42px system-ui,Arial';g.fillText(u.name[0],chest+62,H*.345);
  g.font='italic 900 60px system-ui,Arial';g.lineWidth=9;g.strokeStyle=u.bottom;g.strokeText(u.name,W*.25,H*.4,W*.4);g.fillStyle='#ffffff';g.fillText(u.name,W*.25,H*.4,W*.4)}))}
function trackTop(){ // chaqueta del club: negra, con franjas rojas, cremallera, escudo y KBZO a la espalda
  return trackTex||(trackTex=texture(1024,512,(g)=>{const W=1024,H=512;
    g.fillStyle='#17181d';g.fillRect(0,0,W,H);
    for(const x of[0,W/2,W]){g.fillStyle='#d4252f';g.fillRect(x-34,H*.16,68,H);g.fillStyle='#060608';g.fillRect(x-13,H*.16,26,H)}
    g.fillStyle='#d4252f';g.fillRect(0,H*.89,W,H*.11); // cintura roja
    const chest=W*.75;g.fillStyle='#8b8f99';g.fillRect(chest-4,0,8,H*.89);g.fillStyle='#e8e8ea';g.fillRect(chest-7,H*.12,14,H*.05); // cremallera
    g.save();g.translate(chest+62,H*.34);g.beginPath();g.moveTo(-32,-38);g.lineTo(32,-38);g.lineTo(32,8);g.quadraticCurveTo(24,40,0,50);g.quadraticCurveTo(-24,40,-32,8);g.closePath();
    g.fillStyle='#d4252f';g.fill();g.lineWidth=6;g.strokeStyle='#ffffff';g.stroke();g.fillStyle='#ffffff';g.font='italic 900 34px system-ui,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('K',0,0);g.restore();
    g.font='italic 900 92px system-ui,Arial';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='#d4252f';g.strokeText('KBZO',W*.25,H*.4);g.fillStyle='#ffffff';g.fillText('KBZO',W*.25,H*.4);
  }))}
// dibujo de líneas quebradas que lleva la tela, muy discreto sobre el negro
function weave(g,W,H){
  g.save();g.strokeStyle='#2b2e38';g.lineWidth=7;g.lineJoin='miter';
  for(let y=-40,r=0;y<H+40;y+=30,r++){g.beginPath();for(let x=-60,n=0;x<W+60;x+=44,n++)g.lineTo(x+(r%4<2?22:0),y+((n+(r>>1))%2?26:0));g.stroke()}
  g.restore();
}
function proTop(){ // «Original Cabezo»: la del club: negra con dibujo, cintura roja, escudo delante y el nombre a la espalda
  return proTex||(proTex=texture(1024,512,(g)=>{const W=1024,H=512;
    g.fillStyle='#14151a';g.fillRect(0,0,W,H);
    g.save();g.beginPath();g.rect(0,H*.34,W,H);g.clip();weave(g,W,H);g.restore();
    const fade=g.createLinearGradient(0,H*.3,0,H*.62);fade.addColorStop(0,'#14151a');fade.addColorStop(1,'#14151a00');g.fillStyle=fade;g.fillRect(0,H*.3,W,H*.32);
    for(const x of[0,W/2,W]){ // costados: rayas rojas que se deshacen hacia arriba
      for(let k=0;k<13;k++){g.fillStyle='#c4222e';g.fillRect(x-62+k*.6,H*.86-k*13,124-k*1.2,Math.max(1.5,8-k*.55))}}
    g.fillStyle='#c4222e';g.fillRect(0,H*.885,W,H*.115);g.fillStyle='#0004';g.fillRect(0,H*.885,W,4); // cintura de goma roja
    const chest=W*.75;g.fillStyle='#07080b';g.fillRect(chest-4,0,8,H);g.fillStyle='#8b8f99';g.fillRect(chest-6,H*.1,12,H*.06); // cremallera
    // escudo del club, el de verdad (se pinta en cuanto carga)
    const badge=()=>{g.drawImage(CREST,chest+22,H*.29,92,92*CREST.height/CREST.width);if(proTex)proTex.needsUpdate=true};
    if(CREST.complete&&CREST.naturalWidth)badge();else CREST.addEventListener('load',badge,{once:true});
    // espalda
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    const X=W*.25,bar=g.createLinearGradient(0,H*.26,0,H*.82);bar.addColorStop(0,'#8e182200');bar.addColorStop(.55,'#8e1822cc');bar.addColorStop(1,'#a81d29');g.fillStyle=bar;g.fillRect(X-44,H*.26,88,H*.56);
    g.fillStyle='#c4222e';for(let n=0;n<7;n++)g.fillRect(X-44,H*.825+n*7,88,Math.max(1.5,4.5-n*.5)); // se deshace en rayitas
    g.font='900 90px "Courier New",Rockwell,Georgia,serif';
    [...'KBZO'].forEach((t,n)=>{const y=H*(.31+n*.15);g.lineWidth=17;g.strokeStyle='#ffffff';g.strokeText(t,X,y);g.lineWidth=8;g.strokeStyle='#14151a';g.strokeText(t,X,y);g.fillStyle='#ffffff';g.fillText(t,X,y)});
  }))}
let formalTex;
const SUIT={top:'#232c47',bottom:'#1d253c',trim:'#232c47',shoe:'#121318',cut:'suit'};
function suitTop(){ // traje: americana azul noche, camisa blanca y corbata verde
  return formalTex||(formalTex=texture(1024,512,(g)=>{const W=1024,H=512,c=W*.75,y=v=>v*H/7;
    const poly=(col,pts,line)=>{g.beginPath();pts.forEach(([x,v],i)=>i?g.lineTo(c+x,y(v)):g.moveTo(c+x,y(v)));g.closePath();g.fillStyle=col;g.fill();if(line){g.strokeStyle=line;g.lineWidth=4;g.stroke()}};
    g.fillStyle=SUIT.top;g.fillRect(0,0,W,H);
    g.strokeStyle='#ffffff0c';g.lineWidth=2;for(let x=0;x<W;x+=14){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()} // raya diplomática muy suave
    g.strokeStyle='#141a2c';g.lineWidth=4;g.beginPath();g.moveTo(W*.25,y(.6));g.lineTo(W*.25,H);g.stroke(); // costura de la espalda
    poly('#f4f5f8',[[-74,0],[74,0],[6,4.7],[-6,4.7]]); // camisa
    for(const k of[-1,1]){poly('#2d3858',[[k*74,0],[k*112,0],[k*104,1.9],[k*84,2.05],[k*96,2.35],[k*6,4.8]],'#11172a'); // solapas con muesca
      poly('#ffffff',[[k*6,0],[k*56,0],[k*40,1],[k*12,.55]],'#c3c9d6')} // cuello de la camisa
    poly('#17723f',[[-19,.45],[19,.45],[13,1.15],[-13,1.15]],'#0d4a28'); // nudo
    poly('#1f8a4c',[[-13,1.15],[13,1.15],[30,4.3],[0,5],[-30,4.3]],'#0d4a28'); // pala
    g.save();g.beginPath();g.moveTo(c-13,y(1.15));g.lineTo(c+13,y(1.15));g.lineTo(c+30,y(4.3));g.lineTo(c,y(5));g.lineTo(c-30,y(4.3));g.closePath();g.clip();
    g.strokeStyle='#ffffff55';g.lineWidth=5;for(let k=0;k<9;k++){g.beginPath();g.moveTo(c-60,y(1.4+k*.5));g.lineTo(c+60,y(.8+k*.5));g.stroke()}g.restore();
    g.strokeStyle='#11172a';g.lineWidth=4;g.beginPath();g.moveTo(c,y(4.8));g.lineTo(c,H);g.stroke(); // cierre
    g.fillStyle='#0b0f1c';for(const v of[5.35,6.15]){g.beginPath();g.arc(c+13,y(v),9,0,7);g.fill()}
    g.strokeStyle='#11172a';g.strokeRect(c+88,y(3.05),62,3);poly('#1f8a4c',[[96,3.05],[108,2.55],[118,2.9],[130,2.5],[140,3.05]]); // pañuelo
    for(const k of[-1,1]){g.beginPath();g.moveTo(c+k*70,y(6.1));g.lineTo(c+k*160,y(6.1));g.stroke()} // bolsillos
  }))}
// la raya roja de la manga del «Original»: del mismo ancho desde el cuello hasta la muñeca
const bandTex={};
function sleeveBand(part,k){
  const id=part==='up'?'up'+k:part;if(bandTex[id])return bandTex[id];
  return bandTex[id]=new THREE.MeshToonMaterial({gradientMap:ramp,side:THREE.DoubleSide,map:texture(128,256,(g,W,H)=>{
    g.fillStyle='#c4222e';g.fillRect(0,0,W,H);
    if(part==='up'||part==='leg'){g.save();g.translate(W/2,H/2);if(part==='leg'||k<0)g.scale(-1,1);g.rotate(part==='leg'||k<0?Math.PI/2:-Math.PI/2);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 76px "Courier New",Rockwell,Georgia,serif';g.lineWidth=5;g.strokeStyle='#fff';g.strokeText('KBZO',0,4,H*.86);g.fillText('KBZO',0,4,H*.86);g.restore()}
  })});
}
// franjas del «Original»: tiras pegadas a la manga (por arriba) o a la pierna (por fuera)
function stripGeo(rows,wide){ // rows: [punto del eje, radio, inclinación]; k: lado; leg: tira de pierna
  const{k,leg,list}=rows,P=[],N=[],U=[],I=[],C=6;
  list.forEach(([[x,y,z],r,g=0],i)=>{const half=Math.min(1.2,wide/2/r),R=r+.005;
    for(let c=0;c<=C;c++){const a=(c/C*2-1)*half,n=leg?[k*Math.cos(a),0,Math.sin(a)]:[k*Math.sin(g)*Math.cos(a),Math.cos(g)*Math.cos(a),Math.sin(a)];
      P.push(k*x+n[0]*R,y+n[1]*R,z+n[2]*R);N.push(...n);U.push(leg&&k<0?1-c/C:c/C,leg?1-i/(list.length-1):i/(list.length-1))}
    if(i)for(let c=0;c<C;c++){const q=(i-1)*(C+1)+c,w=i*(C+1)+c;I.push(q,w,q+1,q+1,w,w+1)}});
  // las caras siempre mirando hacia fuera: en el lado espejado salían del revés y la tira quedaba oscura
  const v=n=>new THREE.Vector3(P[n*3],P[n*3+1],P[n*3+2]),face=v(I[1]).sub(v(I[0])).cross(v(I[2]).sub(v(I[0])));
  if(face.dot(new THREE.Vector3(N[I[0]*3],N[I[0]*3+1],N[I[0]*3+2]))<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;
}
const mixN=(a,b,t)=>a+(b-a)*t;
// dónde está el eje del brazo y de la pierna (y su grosor) en cada punto
const armAt=x=>{const up=x<.35,t=up?(x-.168)/.182:(x-.35)/.2;return[[x,.753,up?mixN(0,-.012,t):mixN(-.012,0,t)],up?mixN(.09,.072,t):mixN(.072,.062,t)]};
const legAt=y=>{const up=y>=.2,t=up?(.345-y)/.145:(.2-y)/.115;return[[up?mixN(.09,.116,t):.116,y,up?mixN(0,.003,t):mixN(.004,-.01,t)],up?mixN(.094,.076,t):mixN(.075,.062,t)]};
// franjas del chándal de serie: finas y pegadas, desde el cuello hasta la muñeca y del muslo al tobillo
function trackStripes(keep,s,k,m){
  const W=.024,put=(bone,leg,list,w)=>keep(bone,new THREE.Mesh(stripGeo({k,leg,list},w),m));
  const neck=[[.07,.869],[.093,.864],[.116,.857],[.138,.85],[.158,.843]].map(([x,top])=>[[x,top-.055,0],.05]);
  neck.push([[.158,.723,0],.118,9*Math.PI/180]); // solo hasta el hombro: de ahí en adelante la tira va con el brazo, para que no quede al aire al moverlo
  put('chest',false,neck,W);
  put('upperarm'+s,false,[-72,-58,-45,-34,-23,-12,0].map(g=>[[.17,.753,0],.09,g*Math.PI/180]),W/1.25);
  put('upperarm'+s,false,[.168,.2,.232,.262,.292,.322,.35,.362].map(armAt),W/1.25);
  put('lowerarm'+s,false,[.338,.35,.4,.45,.515].map(armAt),W);
  put('upperleg'+s,true,[.34,.3,.262,.224,.196].map(legAt),W);
  put('lowerleg'+s,true,[[.204,.0755,.003],[.17,.0722,-.006],[.135,.0698,-.009],[.112,.0702,-.009]].map(([y,r,z])=>[[.116,y,z],r]),W); // por fuera del pantalón hasta el puño
}
function proStripes(keep,s,k){
  // el brazo se agranda un 25 % después de vestirlo: las tiras que van en él se hacen estrechas para que todo quede igual de ancho
  const W=.075,put=(bone,leg,mat,xs,w)=>keep(bone,new THREE.Mesh(stripGeo({k,leg,list:xs.map(leg?legAt:armAt)},w),mat));
  const plain=sleeveBand('plain',k);
  // una sola pieza desde el cuello, por encima del hombro, hasta la manga
  const neck=[[.07,.869],[.093,.864],[.116,.857],[.138,.85],[.158,.843]].map(([x,top])=>[[x,top-.055,0],.05]);
  neck.push([[.158,.723,0],.118,9*Math.PI/180]); // solo hasta el hombro: de ahí en adelante la tira va con el brazo, para que no quede al aire al moverlo
  keep('chest',new THREE.Mesh(stripGeo({k,leg:false,list:neck},W),plain));
  // y por encima de la bola del hombro, para que siga llegando al cuello con los brazos en alto
  keep('upperarm'+s,new THREE.Mesh(stripGeo({k,leg:false,list:[-72,-58,-45,-34,-23,-12,0].map(g=>[[.17,.753,0],.09,g*Math.PI/180])},W/1.25),plain));
  put('upperarm'+s,false,sleeveBand('up',k),[.168,.2,.232,.262],W/1.25);
  for(let n=0;n<5;n++){const x=.267+n*.0095,h=.0068*(1-n/7);put('upperarm'+s,false,plain,[x,x+h],W/1.25)} // rayitas hasta el codo
  proLeg(keep,s,k);
}
function proLeg(keep,s,k){ // lo del pantalón, igual en el chándal Original Cabezo y en el gorila
  const plain=sleeveBand('plain',k),put=(bone,leg,mat,ys,w)=>keep(bone,new THREE.Mesh(stripGeo({k,leg,list:ys.map(legAt)},w),mat));
  put('upperleg'+s,true,sleeveBand('leg',k),[.345,.3,.262,.228],.07);
  for(let n=0;n<5;n++){const y=.224-n*.0085,h=.0062*(1-n/8);put((y-h>=.2?'upperleg':'lowerleg')+s,true,plain,[y,y-h],.07)} // hasta la rodilla
}
const TEAMKIT=[{a:'#1a5fd0',b:'#ffffff',short:'#0f2f6e',shoe:'#ffffff',pad:'#0f2f6e',hue:.6},
  {a:'#d4252f',b:'#ffffff',short:'#76121a',shoe:'#ffffff',pad:'#76121a',hue:.985}];
const kitTex={};
// camiseta especial: verde menta, con el zorro KBZO y el escudo a una tinta, y pantalón corto negro
const MINT='#93c9bc',SHIRTKIT={a:MINT,b:'#101114',short:'#15161b',shoe:'#f6f7f9',pad:'#15161b'};
const printImg=b=>{const i=new Image();i.src='data:image/webp;base64,'+b;return i};
const FOX=printImg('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');
const CRESTK=printImg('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');
const shirtTex={};
function shirtTop(num){
  return shirtTex[num]||(shirtTex[num]=texture(1024,512,(g)=>{const W=1024,H=512,chest=W*.75;g.fillStyle=MINT;g.fillRect(0,0,W,H);
    g.strokeStyle='#7fb3a7';g.lineWidth=4;for(const s of[-1,1])for(const x of[W*.25,chest,W*1.25]){g.beginPath();g.moveTo(x+s*60,0);g.quadraticCurveTo(x+s*92,H*.2,x+s*128,H*.34);g.stroke()} // costuras de la manga
    const stamp=(img,x,y,w)=>{const put=()=>{g.drawImage(img,x-w/2,y,w,w*img.height/img.width);if(shirtTex[num])shirtTex[num].needsUpdate=true};
      if(img.complete&&img.naturalWidth)put();else img.addEventListener('load',put,{once:true})};
    stamp(FOX,chest-68,H*.385,72);stamp(CRESTK,chest+68,H*.375,50);
    // dorsal en negro, solo a la espalda
    g.fillStyle='#101114';g.textAlign='center';g.textBaseline='middle';
    g.font='italic 900 200px system-ui,Arial';g.fillText(num,W*.25,H*.46,190);
  }))}
function jersey(c,t,n){ // camiseta de vóley: la misma para todo el equipo, solo cambia el dorsal
  const K={...KITS[c],...TEAMKIT[t]};if(n!==undefined)K.num=n;
  const id=K.num+'_'+t;if(kitTex[id])return kitTex[id];
  return kitTex[id]=texture(1024,512,(g,W,H)=>{ // el pecho en 3/4 del ancho y la espalda en 1/4
    g.fillStyle=K.a;g.fillRect(0,0,W,H);
    for(const x of[0,W/2,W]){g.fillStyle='#ffffff';g.fillRect(x-30,H*.2,60,H*.8);g.fillStyle=K.short;g.fillRect(x-12,H*.2,24,H*.8)} // paneles de los costados
    g.fillStyle='#ffffff';g.fillRect(0,H*.93,W,H*.035);
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    const num=(x,y,size)=>{g.font=`italic 900 ${size}px system-ui,Arial`;g.lineWidth=size*.12;g.strokeStyle='#10131c';g.strokeText(K.num,x,y);g.fillStyle='#ffffff';g.fillText(K.num,x,y)};
    num(W*.25,H*.45,230);num(W*.75,H*.45,135);
  });
}
const hoodTex={};
function dyeHood(model,t){ // la capucha de Peras va a juego (0 azul, 1 rojo, 2 chándal): se repinta solo el verde
  model.traverse(o=>{if(!o.isMesh||!o.material.map)return;const map=o.material.map,img=map.image;if(!img)return;
    if(!hoodTex[t]){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
      const d=g.getImageData(0,0,c.width,c.height),a=d.data,col=new THREE.Color(),hsl={};
      for(let n=0;n<a.length;n+=4){col.setRGB(a[n]/255,a[n+1]/255,a[n+2]/255).getHSL(hsl);
        if(hsl.h>.17&&hsl.h<.52&&hsl.s>.12){if(t===2)col.setHSL(.62,.14,hsl.l*.62);else col.setHSL(TEAMKIT[t].hue,Math.min(1,hsl.s*1.2),hsl.l*(t?1.05:1.12));a[n]=col.r*255;a[n+1]=col.g*255;a[n+2]=col.b*255}}
      g.putImageData(d,0,0);hoodTex[t]=new THREE.CanvasTexture(c);hoodTex[t].flipY=map.flipY;hoodTex[t].encoding=map.encoding}
    o.material=o.material.clone();o.material.map=hoodTex[t]});
}
const SKINOF=new Map();
function skinColor(model){ // el tono de piel de su propia cara
  let col=null;
  model.traverse(o=>{if(col||!o.isMesh||!/Head/.test(o.name)||!o.material.map)return;
    const img=o.material.map.image,key=o.geometry.uuid;if(SKINOF.has(key)){col=SKINOF.get(key);return}
    const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);
    const d=g.getImageData(0,0,cv.width,cv.height).data,uv=o.geometry.attributes.uv,found=[];
    for(let i=0;i<uv.count;i++){const x=Math.min(cv.width-1,uv.getX(i)*cv.width|0),y=Math.min(cv.height-1,(o.material.map.flipY?1-uv.getY(i):uv.getY(i))*cv.height|0),k=(y*cv.width+x)*4,
        r=d[k],gg=d[k+1],b=d[k+2];if(r>205&&gg>135&&gg<205&&b>95&&b<175&&r-gg>35&&gg-b>15)found.push([r,gg,b])}
    if(found.length){found.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);const[r,gg,b]=found[found.length*.6|0];col=(r<<16)|(gg<<8)|b}
    SKINOF.set(key,col);cv.width=cv.height=0; // el iPhone cuenta cada lienzo: se suelta ya
  });
  return col||0xeeb08a;
}
function sportBody(model,bones,c,t,low,casual,marks,ref,legs,suit,eq={}){ // legs: solo de cintura para abajo (el gorila); eq: ch chándal «Original», kt camiseta especial, kn rodilleras (1 blancas, 2 sin)
  if(legs)casual=false; // low: versión ligera para el público; marks: colores marca que luego se cambian
  const shirt=eq.kt===1&&!casual&&!legs&&!ref&&!marks&&!KITS[c].bone; // la equipación se ve en el pabellón; el chándal, en la calle
  const K=legs||{...KITS[c],...(shirt?SHIRTKIT:TEAMKIT[t])},skin=legs?legs.skin:K.bone?'#d9d3c3':model.userData.skin||skinColor(model);
  const wear=ref?{top:'#6e1426',trim:'#f1ede6',bottom:'#16244a',shoe:'#15171d',cut:'jacket'}:marks?{top:'#ff0000',bottom:'#00ff00',trim:'#0000ff',shoe:'#ffff00',cut:c%2?'hoodie':'jacket'}:K.bone?PLAIN:eq.ch===2&&!legs?SUIT:SUITS[suit]||(eq.ch===1?TRACKPRO:TRACKSUIT),track=wear===TRACKSUIT||wear===TRACKPRO;
  if(wear===SUIT)casual=true; // el traje se lleva igual en el parque que en el pabellón
  model.traverse(o=>{if(o.isMesh&&/Arm|Body|Leg|Cape|Quiver/.test(o.name))o.visible=false});
  model.updateMatrixWorld(true);
  const mats={},mat=v=>mats[v]||(mats[v]=new THREE.MeshToonMaterial({color:new THREE.Color(v),gradientMap:ramp}));
  // las piezas de un mismo hueso y color se juntan en una sola malla: muchas menos llamadas de dibujo
  const bins=new Map(),plain=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),keep=(bone,o)=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
    let m=o.material;
    if(!m.map){const c=m.color,n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));m=plain}
    const key=bone+m.uuid;if(!bins.has(key))bins.set(key,{bone,m,list:[]});bins.get(key).list.push(g)};
  const put=(bone,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.scale.set(sx,sy,sz);keep(bone,o)};
  const ball=(bone,m,x,y,z,r,sx=1,sy=1,sz=1)=>put(bone,new THREE.SphereGeometry(r,low?7:16,low?5:12),m,x,y,z,sx,sy,sz);
  const tube=(bone,m,a,b,ra,rb)=>{ // tubo de a hasta b
    const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(rb,ra,d.length(),low?7:16,1,true),mat(m));
    o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());keep(bone,o)};
  const lathe=(pts,seg=low?16:40)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg,Math.PI/2,Math.PI*2);
  const ring=(bone,m,x,y,z,r,w,along,sz=1)=>{const g=new THREE.TorusGeometry(r,w,low?4:8,low?10:24);if(along==='x')g.rotateY(Math.PI/2);else g.rotateX(Math.PI/2);put(bone,g,m,x,y,z,1,1,sz)};
  if(!legs)tube('chest',skin,[0,.8,0],[0,.9,0],.068,.064);
  const hands=()=>{for(const[s,k]of[['l',1],['r',-1]]){ball('wrist'+s,skin,k*.622,.753,0,.072,1.12,.78,.95);ball('wrist'+s,skin,k*.617,.735,.055,.03)}};
  // zapatillas: cada pieza es un «molde» de secciones redondeadas a lo largo del pie [z, medio ancho, base, alto], suavizadas entre sí
  const smooth=(secs,sub=low?1:3)=>{const out=[],at=i=>secs[Math.max(0,Math.min(secs.length-1,i))];
    for(let i=0;i<secs.length-1;i++)for(let j=0;j<sub;j++){const t=j/sub,A=at(i-1),B=at(i),C=at(i+1),D=at(i+2);
      out.push(B.map((v,n)=>.5*(2*v+(C[n]-A[n])*t+(2*A[n]-5*v+4*C[n]-D[n])*t*t+(3*v-A[n]-3*C[n]+D[n])*t*t*t)))}
    out.push(secs[secs.length-1]);return out};
  const loft=(secs,p=.7,done)=>{const n=low?8:24,S=(done?secs:smooth(secs)).slice(),v=[],ix=[],tip=([z,,y0,y1])=>[z,1e-4,(y0+y1)/2,(y0+y1)/2]; // cerrado por delante y por detrás
    S.unshift(tip(S[0]));S.push(tip(S[S.length-1]));
    for(const[z,w,y0,y1]of S)for(let j=0;j<n;j++){const a=j/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);
      v.push(Math.sign(c)*Math.pow(Math.abs(c),p)*w,(y0+y1)/2+Math.sign(q)*Math.pow(Math.abs(q),p)*(y1-y0)/2,z)}
    for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
  // perfil bajo y fino, de zapatilla clásica de sala
  const SOLE=[[-.078,.01,.006,.018],[-.068,.046,0,.024],[-.028,.053,.001,.022],[.04,.06,0,.021],[.095,.056,0,.022],[.125,.04,.003,.027],[.137,.01,.012,.026]],
    UPPER=[[-.071,.012,.03,.064],[-.06,.043,.016,.086],[-.028,.053,.016,.09],[.008,.055,.016,.088],[.046,.056,.016,.072],[.082,.054,.016,.056],[.112,.043,.016,.047],[.13,.012,.018,.034]],
    grow=(secs,w,h)=>secs.map(([z,a,y0,y1])=>[z,a*w,y0,y0+(y1-y0)*h]);
  const FINE=smooth(UPPER,8),cut=z=>FINE.reduce((a,b)=>Math.abs(b[0]-z)<Math.abs(a[0]-z)?b:a);
  const flank=(z,y)=>{const[,w,y0,y1]=cut(z),q=Math.min(1,Math.abs((y-(y0+y1)/2)/((y1-y0)/2)));return w*Math.pow(Math.sqrt(Math.max(0,1-Math.pow(q,2/.7))),.7)}; // hasta dónde llega el empeine
  const shoes=(col,sole='#f4f4f4',acc='#2a2d36',gum,under/* con pantalón largo encima */)=>{const c=String(col).toLowerCase(),light=c==='#ffffff'||c.startsWith('#f'),
      trim=String(acc).toLowerCase()===c?(c==='#ffffff'?'#2a2d36':'#ffffff'):acc,mid=String(sole).toLowerCase()===c?'#dfe2e8':sole,
      seam=light?'#b4bbc7':trim,lace=light?'#9ba2b0':'#ffffff';
    for(const[s,k]of[['l',1],['r',-1]]){const x=k*.116,f='foot'+s;
      const W=legs?1.44:1.18,H=legs?1:1.12,L=legs?1.29:1.11; // un punto más de volumen, sin llegar a zapatones
      const mold=(secs,m,pw,done)=>put(f,loft(secs,pw,done),m,x,0,0,W,H,L),
        panel=(z0,z1,w,h,m,far=1)=>mold(grow(FINE.filter(q=>q[0]>=z0&&q[0]<=z1),w,h).map(([z,...r])=>[z*far,...r]),m,.7,true), // calcado del empeine: bordes limpios
        line=(a,b,m,ra,rb=ra)=>{const P=[x+a[0]*W,a[1]*H,a[2]*L],Q=[x+b[0]*W,b[1]*H,b[2]*L];tube(f,m,P,Q,ra,rb);if(!low)ball(f,m,...Q,rb)}; // cordón o costura, con la punta redonda
      mold(SOLE,gum||trim,.5); // suela fina
      mold(grow(SOLE.slice(1,-1),.97,.6).map(([z,w,y0,y1])=>[z,w,y0+.0155,y1+.0155]),gum?'#f7f7f5':mid,.55); // entresuela
      mold(UPPER,col);
      if(wear===SUIT)continue; // zapato de vestir: liso, sin rayas ni cordones blancos
      panel(-.08,-.034,1.055,.68,trim,1.06); // contrafuerte del talón
      panel(.082,.14,1.05,.62,seam,1.025); // puntera reforzada
      if(!under){mold([[-.012,.008,.068,.084],[0,.03,.07,.1],[.022,.03,.07,.093],[.06,.026,.05,.071],[.078,.008,.052,.062]],col,.8); // lengüeta
      ring(f,light?'#e1e5eb':trim,x,.089*H,-.024*L,.043*W,.006,'y',1.04);} // cuello
      for(const q of[-1,1]){
        const way=new THREE.CatmullRomCurve3([[-.042,.034],[-.012,.038],[.014,.045],[.038,.054],[.062,.063]].map(([z,y])=>new THREE.Vector3(0,y,z)));
        const stripe=new THREE.CatmullRomCurve3(way.getPoints(14).map(v=>new THREE.Vector3(x+q*(flank(v.z,v.y)+.0012)*W,v.y*H,v.z*L)));
        put(f,new THREE.TubeGeometry(stripe,low?8:28,.0056,low?4:8),trim,0,0,0); // raya lateral propia, lisa y pegada
        for(const v of[stripe.points[0],stripe.points[14]])ball(f,trim,v.x,v.y,v.z,.0056);
        const eye=[[.008,.0875],[.03,.0815],[.052,.0725],[.072,.063]].map(([z,y])=>[q*.028,y,z]);
        for(let i=0;i<eye.length-1;i++)line(eye[i],eye[i+1],seam,.0036); // tira de los ojales
      }
      for(const[z0,y0,z1,y1]of[[.022,.0915,.042,.0825],[.042,.0825,.062,.073]])for(const q of[-1,1])line([-q*.026,y0,z0],[q*.026,y1,z1],lace,.0034); // cordones cruzados
      if(!under)line([-.024,.0945,.018],[.024,.0945,.018],lace,.0037);
    }};
  if(casual){ // chándal
    put('spine',lathe([wear.pro||wear===SUIT?[.174,.362]:[.163,.362],wear.pro||wear===SUIT?[.175,.42]:[.168,.42],[wear.pro?.18:.17,.52],[.19,.61],[.206,.69],[.198,.755],[.158,.805],[.078,.838]]),track||wear===SUIT||SUITS.includes(wear)?new THREE.MeshToonMaterial({map:wear===SUIT?suitTop():track?(wear.pro?proTop():trackTop()):suitTop(suit),gradientMap:ramp,side:THREE.DoubleSide}):wear.top,0,0,0,1,1,.83);
    if(!wear.pro)ring('spine',wear===SUIT?'#0f1424':wear.trim,0,wear===SUIT?.366:.375,0,wear===SUIT?.173:.163,wear===SUIT?.007:.014,'y',.83);
    if(wear===SUIT)ring('chest','#f4f5f8',0,.838,0,.074,.012,'y');else ring('chest',wear.cut==='hoodie'?wear.top:wear.trim,0,.828,0,.092,.024,'y');
    if(wear.cut==='hoodie'){ball('chest',wear.top,0,.765,-.125,.115,1.15,.85,.6);ball('spine',wear.top,0,.47,.108,.085,1.35,.72,.5);
      for(const k of[-.04,.04])tube('chest',wear.trim,[k,.79,.15],[k*1.2,.67,.175],.008,.008)}
    else if(!track&&wear!==SUIT&&!SUITS.includes(wear))for(const[y0,z0,y1,z1]of[[.39,.14,.52,.146],[.52,.146,.66,.171],[.66,.171,.755,.164],[.755,.164,.815,.11]])tube('spine',wear.trim,[0,y0,z0],[0,y1,z1],.01,.01);
    put('hips',lathe([[.02,.262],[.11,.278],[.156,.32],[.16,.39],[.15,.4]]),wear.bottom,0,0,0,1,1,.83);
    for(const[s,k]of[['l',1],['r',-1]]){
      ball('upperarm'+s,wear.top,k*.17,.752,0,.09);
      tube('upperarm'+s,wear.top,[k*.16,.753,0],[k*.35,.753,-.012],.09,.072);
      ball('lowerarm'+s,wear.top,k*.35,.753,-.012,.072);
      if(wear.pro){ // puño de elástico: plano y más ceñido que la manga
        tube('lowerarm'+s,wear.top,[k*.35,.753,-.012],[k*.47,.753,-.005],.072,.067);tube('lowerarm'+s,wear.top,[k*.47,.753,-.005],[k*.515,.753,-.002],.067,.053);ball('lowerarm'+s,wear.top,k*.47,.753,-.005,.0668);
        tube('lowerarm'+s,wear.accent,[k*.512,.753,-.002],[k*.566,.753,0],.0535,.0525);
      }else{tube('lowerarm'+s,wear.top,[k*.35,.753,-.012],[k*.55,.753,0],.072,.062);
        if(wear===SUIT)ring('lowerarm'+s,'#f4f5f8',k*.553,.753,0,.052,.014,'x');else if(!wear.accent)ring('lowerarm'+s,wear.trim,k*.55,.753,0,.058,.011,'x')}
      tube('upperleg'+s,wear.bottom,[k*.09,.345,0],[k*.116,.2,.003],wear===SUIT?.074:.094,.076);
      ball('lowerleg'+s,wear.bottom,k*.116,.198,.004,.076);
      put('lowerleg'+s,lathe([[.063,.094],[.0685,.095],[.0695,.112],[.069,.135],[.075,.2]]),wear.bottom,k*.116,0,-.009); // de una pieza, y el puño cae sobre la zapatilla: la boca queda tapada
      if(!wear.accent&&wear!==SUIT){tube('upperleg'+s,wear.trim,[k*.182,.34,0],[k*.19,.2,.003],.009,.009);
        tube('lowerleg'+s,wear.trim,[k*.19,.2,.003],[k*.177,.095,-.01],.009,.009)}
    }
    if(wear.accent){ // líneas rojas en mangas y pantalón, puños y cuello alto (el del club lleva en la manga una banda ancha)
      ring('chest',wear.top,0,.845,0,.078,.022,'y');ring('chest',track?'#2b2d36':wear.accent,0,.866,0,.074,.007,'y');
      for(const[s,k]of[['l',1],['r',-1]]){
        if(!track)ring('lowerleg'+s,wear.accent,k*.116,.102,-.011,.067,.007,'y');
        if(wear.pro)proStripes(keep,s,k);
        else{trackStripes(keep,s,k,mat(wear.accent));tube('lowerarm'+s,wear.accent,[k*.512,.753,-.002],[k*.566,.753,0],.0665,.0645)}}} // puño plano
    if(wear.pro){ // elástico de la cintura: ancho y plano, a la medida del pantalón
      const band=new THREE.Mesh(new THREE.CylinderGeometry(.179,.183,.055,low?16:40,1,true),mat(wear.accent));band.position.set(0,.383,0);band.scale.set(1,1,.85);keep('spine',band)}
    else if(track){ // goma roja en las muñecas y en la cintura
      ring('spine',wear.accent,0,.378,0,.164,.021,'y',.83);
    }
    hands();if(wear===SUIT)shoes(wear.shoe,'#1c1d24',wear.shoe,'#0c0c10',true);else if(ref||marks)shoes(wear.shoe,wear.sole,wear.accent||wear.trim,0,true);else shoes('#f6f7f9','#aeb5c2','#98a0af',0,true); // con chándal: blancas enteras, suela y detalles en gris claro
    for(const[s,k]of[['l',1],['r',-1]])tube('foot'+s,wear.bottom,[k*.116,.06,-.018],[k*.116,.118,-.01],.046,.05); // que al mover el pie no se abra hueco bajo el puño
   
  }else{ // equipación de pabellón
    if(!legs){
    put('spine',lathe([[.165,.36],[.162,.42],[.163,.52],[.184,.61],[.201,.69],[.193,.755],[.153,.805],[.077,.836]]),new THREE.MeshToonMaterial({map:shirt?shirtTop(model.userData.num===undefined?K.num:model.userData.num):jersey(c,t,model.userData.num),gradientMap:ramp,side:THREE.DoubleSide}),0,0,0,1,1,.82);
    ring('chest',shirt?'#80b6aa':'#ffffff',0,.832,0,.082,.015,'y');
    }
    put('hips',lathe(legs?[[.02,.262],[.11,.278],[.16,.32],[.168,.39],[.166,.45]]:[[.02,.262],[.11,.278],[.155,.32],[.158,.39],[.148,.4]]),legs?TRACKPRO.bottom:K.short,0,0,0,1,1,legs?.87:.83);
    for(const[s,k]of[['l',1],['r',-1]]){
      if(!legs){
      ball('upperarm'+s,K.a,k*.17,.752,0,.089);
      tube('upperarm'+s,K.a,[k*.16,.753,0],[k*.285,.753,-.008],.089,.082);
      ring('upperarm'+s,shirt?'#80b6aa':'#ffffff',k*.282,.753,-.008,.076,.009,'x');
      tube('upperarm'+s,skin,[k*.27,.753,-.007],[k*.35,.753,-.012],.062,.059);
      ball('lowerarm'+s,skin,k*.35,.753,-.012,.059);
      tube('lowerarm'+s,skin,[k*.35,.753,-.012],[k*.57,.753,0],.059,.048);
      }
      if(legs){ // el gorila: chándal largo suyo, negro liso; el oro solo en la cintura
        const P_='#141419';
        tube('upperleg'+s,P_,[k*.09,.35,0],[k*.116,.2,.003],.096,.08);ball('upperleg'+s,P_,k*.092,.345,0,.095,1,.8,1);
        ball('lowerleg'+s,P_,k*.116,.2,.003,.08);put('lowerleg'+s,lathe([[.07,.096],[.079,.097],[.081,.11],[.079,.13],[.076,.15],[.08,.2]]),P_,k*.116,0,-.006);
        continue}
      // pantalón corto que acaba bien por encima de la rodilla, con las perneras separadas; debajo se ve la pierna
      tube('upperleg'+s,K.short,[k*.09,.345,0],[k*.113,.262,.002],.092,.081);
      if(!shirt)tube('upperleg'+s,'#ffffff',[k*.1108,.27,.0019],[k*.1132,.2614,.002],.0846,.0838);
      tube('upperleg'+s,skin,[k*.108,.29,.001],[k*.116,.19,.005],.065,.054);
      ball('lowerleg'+s,skin,k*.116,.19,.004,.055); // rodilla
      if(eq.kn!==2){ // rodilleras pequeñas y redondeadas; de serie, siempre negras
        const pad=eq.kn===1?'#f4f5f7':'#15161b';
        // las mismas de los senior: finas, con el acolchado curvado que envuelve la rodilla
        put('lowerleg'+s,lathe([[.053,.155],[.0575,.158],[.0592,.17],[.06,.19],[.0602,.208],[.0578,.215],[.054,.216]]),pad,k*.116,0,.003);
        {const W=low?10:40,H=low?8:28,P=[],ix=[];
        for(let a=0;a<=H;a++)for(let b=0;b<=W;b++){const v=a/H*2-1,u=b/W*2-1,f=u*.77,bulto=Math.pow(Math.max(0,1-Math.pow(u,10)),.22)*Math.pow(Math.max(0,1-Math.pow(v,10)),.22),r=.0592+bulto*.0165;
          P.push(k*.116+Math.sin(f)*r,.187+v*.022,.003+Math.cos(f)*r)}
        for(let a=0;a<H;a++)for(let b=0;b<W;b++){const p=a*(W+1)+b,q=p+1,t=p+W+1,z=t+1;ix.push(p,q,t,q,z,t)}
        const g=new THREE.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();put('lowerleg'+s,g,pad,0,0,0);}
      }
      put('lowerleg'+s,lathe([[.043,.1],[.051,.124],[.056,.146],[.055,.168],[.052,.192]]),skin,k*.116,0,-.005); // gemelo
      put('lowerleg'+s,lathe([[.049,.068],[.047,.096],[.0555,.12],[.0585,.133],[.055,.136]]),'#f8f8f6',k*.116,0,-.008); // calcetín
    }
    if(legs){shoes('#f6f7f9','#aeb5c2','#98a0af',0,true);for(const[q,k]of[['l',1],['r',-1]])tube('foot'+q,'#17181e',[k*.117,.06,-.016],[k*.116,.125,-.008],.05,.054);
      put('hips',new THREE.CylinderGeometry(.164,.166,.04,40,1,true),'#e0ae35',0,.43,0,1.05,1,.93); // cintura dorada con sus cordones
      for(const q of[-1,1]){tube('hips','#f4f5f7',[q*.012,.425,.15],[q*.026,.37,.158],.0055,.0055);ball('hips','#e0ae35',q*.026,.368,.158,.008)}}
    else{hands();shoes(K.shoe,undefined,K.a,'#c99255')} // suela de caramelo en el pabellón
  }
  for(const{bone,m,list}of bins.values()){
    const geo=new THREE.BufferGeometry();
    for(const name of m.map?['position','normal','uv']:['position','normal','color']){const size=list[0].attributes[name].itemSize,all=new Float32Array(list.reduce((n,g)=>n+g.attributes[name].array.length,0));
      let at=0;for(const g of list){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}geo.setAttribute(name,new THREE.BufferAttribute(all,size))}
    const o=new THREE.Mesh(geo,m);o.castShadow=!low;o.frustumCulled=false;o.updateMatrixWorld(true);bones[bone].attach(o);
  }
}
// el chándal del gorila: tira dorada con las letras, y su tatuaje en la espalda
let apeBandMat,apeTatMat;
function apeBand(){
  if(!apeBandMat){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.fillStyle='#e0ae35';g.fillRect(0,0,128,256);
    g.translate(64,128);g.scale(-1,1);g.rotate(Math.PI/2);g.fillStyle='#141419';g.textAlign='center';g.textBaseline='middle';g.font='900 72px Arial,sans-serif';g.fillText('KBZO',0,4,220);
    apeBandMat=new THREE.MeshToonMaterial({gradientMap:ramp,side:THREE.DoubleSide,map:new THREE.CanvasTexture(c)})}
  return apeBandMat;
}
const APETAT='data:image/png;base64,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';
function sculptGorila(){ // una sola vez, sobre las mallas ya cargadas
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const F=x=>x<.16?.93-.15*sm(.1,.16,x):x<.27?.78:x<.40?.78+.12*sm(.27,.40,x):.9+.1*sm(.40,.52,x);
  apeTatMat=new THREE.MeshBasicMaterial({map:new THREE.TextureLoader().load(APETAT),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  gorilaKit.forEach((q,n)=>{const P=q.geo.attributes.position,N=q.geo.attributes.normal;
    if(/arm|wrist/.test(q.bone))for(let i=0;i<P.count;i++){const f=F(Math.abs(P.getX(i)));P.setY(i,.755+(P.getY(i)-.755)*f);P.setZ(i,P.getZ(i)*f)}
    else if(q.bone==='chest'){for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),y=P.getY(i),z=P.getZ(i);
        const sh=sm(.13,.2,x);if(sh>0&&y>.72){P.setY(i,y-(y-.72)*.22*sh);P.setZ(i,z*(1-.12*sh))}
        if(N.getZ(i)>.2)P.setZ(i,P.getZ(i)+.017*Math.exp(-(((x-.064)/.05)**6+((y-.722)/.042)**6)))}}
    else return;
    q.geo.computeVertexNormals();
    if(q.out){const o=q.out.attributes.position;for(let i=0;i<o.count;i++)o.setXYZ(i,P.getX(i)+N.getX(i)*.0065,P.getY(i)+N.getY(i)*.0065,P.getZ(i)+N.getZ(i)*.0065);o.needsUpdate=true}
    if(n===0){const I=q.geo.index.array,pos=[],uv=[];
      for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];
        if(!v.every(i=>N.getZ(i)<-.15&&P.getY(i)>.47&&P.getY(i)<.86&&Math.abs(P.getX(i))<.19))continue;
        for(const i of v){const x=P.getX(i)+N.getX(i)*.003,y=P.getY(i)+N.getY(i)*.003;pos.push(x,y,P.getZ(i)+N.getZ(i)*.003);uv.push((.125-x)/.25,(y-.515)/.27)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.decal=g}
  });
  const P=gorilaKit[0].geo.attributes.position,P1=gorilaKit[1].geo.attributes.position; // borde inferior del pectoral
  const zAt=(x,y)=>{let z=0;for(const A of[P,P1])for(let i=0;i<A.count;i++)if(Math.abs(A.getX(i)-x)<.011&&Math.abs(A.getY(i)-y)<.011)z=Math.max(z,A.getZ(i));return z};
  const line=(pts,n,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,zAt(x,y)+.002))),n,r,6);
  gorilaKit.pecs=[-1,1].map(k=>line([[.004,.692],[.028,.679],[.07,.676],[.102,.686],[.124,.716]].map(([x,y])=>[k*x,y]),24,.0042));
  gorilaKit.pecs.push(line([.684,.705,.73,.755].map(y=>[0,y]),16,.0036));
}
// el gorila premium: las mallas vienen calculadas en gorila.js y se cuelgan del esqueleto de un jugador
let gorilaKit;
function buildGorila(model,bones){ // de cintura para abajo lleva la equipación (sportBody)
  if(!gorilaKit){
    const grad=new THREE.DataTexture(new Uint8Array([120,150,190,222,245,255].flatMap(v=>[v,v,v,255])),6,1,THREE.RGBAFormat);grad.minFilter=grad.magFilter=THREE.LinearFilter;grad.needsUpdate=true;
    const bytes=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0)).buffer,
      lines=['#3a3f52','#2a2d38'].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide}));
    gorilaKit=window.GORILA.map(([bone,c,d,l,P,N,I])=>{
      const pos=Float32Array.from(new Int16Array(bytes(P)),v=>v/10000),nor=Float32Array.from(new Int8Array(bytes(N)),v=>v/127),geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(I)),1));
      let out;if(l){out=geo.clone();const p=out.attributes.position.array;for(let i=0;i<p.length;i++)p[i]+=nor[i]*.0065}
      const white=c==='#e4e7ef'; // el pelaje, del color y con el sombreado del pelo de Odín
      return{bone,geo,out,m:new THREE.MeshToonMaterial({color:white?ODIN.hair:c,gradientMap:white?ramp:grad,side:d?THREE.DoubleSide:THREE.FrontSide}),line:l&&lines[l-1]}});
    sculptGorila();
  }
  model.traverse(o=>{if(o.isMesh)o.visible=false});
  const arms=[bones.upperarml,bones.upperarmr],size=arms.map(b=>b.scale.x);arms.forEach(b=>b.scale.setScalar(1));model.updateMatrixWorld(true);
  for(const q of gorilaKit){const o=new THREE.Mesh(q.geo,q.m);if(q.line)o.add(new THREE.Mesh(q.out,q.line));
   if(q.decal)o.add(new THREE.Mesh(q.decal,apeTatMat));
   if(q===gorilaKit[0])for(const g of gorilaKit.pecs)o.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#3a3f52'})));
   o.updateMatrixWorld(true);bones[q.bone].attach(o)}
  arms.forEach((b,i)=>b.scale.setScalar(size[i]));model.updateMatrixWorld(true);
}
// George lleva la barba de Rafa, teñida del color de su propio pelo
function beard(bones){
  const mean=list=>{const a=[0,0,0];let n=0;for(const t of list)for(const c of t.c){for(let j=0;j<3;j++)a[j]+=c[j];n++}return a.map(v=>v/(n||1))};
  const to=mean(parts.h[2]),m=luma(mean(parts.f[1])),pos=[],nor=[],col=[];
  for(const t of parts.f[1]){pos.push(...t.p);nor.push(...t.n);for(const c of t.c){const k=clamp(luma(c)/(m||1),.65,1.35);col.push(...to.map(v=>Math.min(1,v*k)))}}
  const geo=new THREE.BufferGeometry();
  for(const[n,a]of[['position',pos],['normal',nor],['color',col]])geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3));
  geo.scale(.68,.68,.68);
  const o=new THREE.Mesh(geo,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:THREE.DoubleSide}));
  o.name='Barba';o.castShadow=true;o.frustumCulled=false;o.updateMatrixWorld(true);bones.head.attach(o);
}
// jefes del capítulo 2 (aún sin usar): gemelos rápidos, de primer tiempo y sin rodilleras. cu: [calvo,ojos,cejas,sin barba,piel,color,color de cejas,dorsal,nariz,mano,barba]
const TWINS=[{id:'sumu',name:'Sumu',role:'colocador',look:{c:CUSTOM,cu:[0,0,3,0,1,1,1,15,2,0,0],gm:1,brow:'#76582c'}},
  {id:'samu',name:'Samu',role:'receptor',look:{c:CUSTOM,cu:[0,0,1,0,1,1,1,25,2,0,0],gm:2,brow:'#76582c'}}];
/* capítulo 2: los ocho personajes, guardados y aún sin usar en la partida.
   Parejas: George+King, Santi+Jabalí, Sumu+Samu y Odín+Medina. Son únicos: el editor no los ofrece. */
const kitZ=(c,m,a,g,l)=>[c,m,a,g,l],kitDos=z=>[z,z],KIT_W='#f6f7f9';
// equipación del club de cada uno: z = zapatillas [izq,der], kn = rodilleras [izq,der], lib = líbero
const KITCLUB={sumu:{z:kitDos(kitZ('#e6107a','#e20f77','#d40c6d','#c90a66','#ff6db0'))},
  samu:{z:kitDos(kitZ(KIT_W,'#e9efec','#12503a','#12503a'))},
  king2:{z:kitDos(kitZ('#5a1fa8','#561ca0','#4b1692','#451486','#8a55d0')),kn:['negra','negra']},
  jabali:{z:[kitZ(KIT_W,'#dfe2e8','#17171c','#17171c'),kitZ('#1b1b21','#f4f4f4','#ffffff','#f4f4f4')],kn:['roja','roja']},
  santi:{lib:1,z:[kitZ(KIT_W,'#bfe6fb','#6cc4f0','#8ed3f5'),kitZ('#d81f2a','#b81620','#a3101a','#8f0c15','#ff6a72')],kn:['negra','negra']},
  medina:{z:kitDos(kitZ('#eec014','#fff3b8','#fff0a0','#d9a900')),kn:['negra','roja']},
  george:{z:kitDos(kitZ('#163a78','#cfe8fb','#86c4f2','#86c4f2'))},
  odinfinal:{z:kitDos(kitZ('#e84400','#e24000','#d63a00','#c83400','#ff8a3d')),kn:['negra','roja']}};
const JEFES2=[...TWINS,{id:'king2',name:'King',aura:'king',look:{c:CUSTOM,cu:[0,0,1,1,2,1,1,9,2,0,0],gm:3}},
  {id:'jabali',name:'Jabalí',look:{c:CUSTOM,cu:[0,0,1,0,2,0,0,3,2,0,0],gm:4}},
  {id:'santi',name:'Santi',role:'libero',look:{c:CUSTOM,cu:[0,0,1,0,3,0,0,8,2,0,0],gm:5}},
  {id:'medina',name:'Medina',role:'companero',look:{c:CUSTOM,cu:[0,0,3,0,1,1,1,11,3,0,0],gm:6,brow:'#5a3a1f'}},
  {id:'george',name:'George',look:{c:6}},
  // Odín como jefe final: el mismo físico, con las mecánicas y auras del gorila (saque flotante y ataque). Aparte del Odín de siempre
  {id:'odinfinal',name:'Odín',role:'final',aura:'gorila',look:{c:2}}].map(j=>({...j,look:{...j.look,est:KITCLUB[j.id]}}));
function makeModel(look,done){
  if(look.mini){ // tu personaje en tamaño alevín: solo cambia el aspecto (más bajo, ojos grandes y sin barba)
    const{mini,...l}=look;look={...l,sc:[.8,.8,.8],chibi:1.14,...(l.cu?{cu:l.cu.map((v,i)=>i===1?3:i===3?0:v)}:{})}}
  const ape=look.c===GORILA;
  if(ape&&!window.GORILA)return again('gorila.js',()=>makeModel(look,done));

  const odin=look.c===2&&!look.low; // el de la grada se queda como estaba, castaño
  const barba=look.c===6&&!look.low;
  if((odin||look.c===CUSTOM&&cleanCu(look.cu)[0]===5)&&!window.PELOS)return again('pelos.js',()=>makeModel(look,done));
  if((odin||barba)&&!parts)return headParts(()=>makeModel(look,done));
  if(look.est&&!window.clubBody)return again('equipacion.js',()=>makeModel(look,done));
  if(look.gm&&!window.GEMELOS)return again('gemelos.js',()=>makeModel(look,done));
  if(look.gm&&!parts)return headParts(()=>makeModel(look,done));
  const sty=look.c===CUSTOM&&newStyle(cleanCu(look.cu));
  if(sty&&!window.ESTILO)return again('gemelos.js',()=>makeModel(look,done));
  if(sty&&!parts)return headParts(()=>makeModel(look,done));
  loadGLB(ape?0:look.c,model=>{
    const bones={};model.scale.setScalar(.68);
    const own=look.c===CUSTOM,base=own?0:look.c;
    model.traverse(o=>{if((look.c<7||own||look.ref)&&(/Hat|Helmet|Cape|Cloak/.test(o.name)||o.name==='Skeleton_Rogue_Hood')||(own||odin)&&o.isMesh&&/Head/.test(o.name))o.visible=false}); // los rivales conservan cascos y capas
    dress(model);
    if(HAIR[look.c]&&!odin)dyeHair(model,HAIR[look.c]);
    if(own){const cu=cleanCu(look.cu);model.userData={skin:SKINS[cu[4]],num:cu[7]}}
    if(odin)model.userData={skin:SKINS[ODIN.cu[4]]};
    model.updateMatrixWorld(true);
    model.traverse(o=>{if(o.isBone)bones[o.name.replace(/\./g,'')]=o});
    if(ape){buildGorila(model,bones);sportBody(model,bones,look.c,0,look.low,false,false,false,APELEGS)}
    if(look.c===4)dyeHood(model,look.casual||look.eq&&look.eq.kt===1?2:look.t||0);
    if(own){const cu=cleanCu(look.cu);buildHead(model,bones,cu,null,false,look.brow);if(cu[0]===5)wear(bones,'tormenta',HAIRS[cu[5]])}
    if(odin){buildHead(model,bones,ODIN.cu,ODIN.hair,true);wear(bones,'odin',ODIN.hair)}
    if(barba)beard(bones);
    if(KITS[look.c]||look.ref){bones.upperarml.scale.setScalar(1);bones.upperarmr.scale.setScalar(1);if(look.est){model.userData.est=look.est;clubBody(model,bones,look.c,look.t||0,look.low,!!look.chandal,false,false,undefined,look.s,look.eq||{})}else sportBody(model,bones,look.c,look.t||0,look.low,look.casual||look.ref,look.marks,look.ref,undefined,look.s,look.eq||{});model.updateMatrixWorld(true)}
    if(look.chibi)bones.head.scale.setScalar(look.chibi); // los alevines: más bajitos y cabezones
    const rest={};for(const k in bones)rest[k]={q:bones[k].quaternion.clone(),w:bones[k].getWorldQuaternion(new THREE.Quaternion())};
    const foot=Math.min(bones.footl.getWorldPosition(new THREE.Vector3()).y,bones.footr.getWorldPosition(new THREE.Vector3()).y);
    bones.upperarml.scale.setScalar(1.25);bones.upperarmr.scale.setScalar(1.25); // brazos algo más largos para que asomen sobre la cabeza
    const hips=bones.hips.getWorldPosition(new THREE.Vector3()).y;
    if(look.eq&&look.eq.co&&!(ape&&look.eq.co===2)&&globalThis.TIENDA)TIENDA[look.eq.co===2&&window.JABALI?'boar':'crown'](model,bones);
    if(look.gm&&own)GEMELOS(model,bones,look.gm);
    if(sty)styled(model,bones,sty);
    // la altura se cambia al final, con el cuerpo ya montado: así encoge entero y no solo la cabeza
    const alto=look.sc?look.sc[1]:1;if(look.sc){model.scale.multiply(new THREE.Vector3(look.sc[0],look.sc[1],look.sc[2]));model.updateMatrixWorld(true)}
    const snap=[];model.traverse(o=>snap.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()])); // para volver al reposo tras celebrar
    done({model,bones,rest,foot:foot*alto,hips:hips*alto,wide:ape,snap,hipP:bones.hips.position.clone()});
  });
}
// cada estilo se modela una sola vez y luego se copia
const STYLED=new Map();
function styled(model,bones,o){const k=JSON.stringify(o),G=STYLED.get(k);if(G){bones.head.add(G.clone());return}STYLED.set(k,ESTILO(model,bones,o).clone())}
function freeModel(root){if(root)root.traverse(o=>{if(!o.isMesh&&!o.isSprite)return;if(o.isMesh&&o.geometry)o.geometry.dispose();
  for(const mt of[].concat(o.material||[])){if(mt.map)mt.map.dispose();mt.dispose()}
  if(o.isSkinnedMesh&&o.skeleton&&o.skeleton.boneTexture){o.skeleton.boneTexture.dispose();o.skeleton.boneTexture=null}})}
function putModel(m,kk){
  if(m.kk){if(globalThis.TIENDA)TIENDA.stop(m);m.body.remove(m.kk.model);freeModel(m.kk.model)}
  m.body.children.forEach(c=>c.visible=false);m.body.add(kk.model);m.kk=kk;
}
function syncLooks(){ // los cuatro jugadores se visten con lo que haya elegido cada uno
  men.forEach((m,i)=>{const look={...lookOf(i),t:team(i),casual:S.court!=='hall'},key=JSON.stringify(look);if(m.key===key)return;m.key=key;
    makeModel(look,kk=>{if(m.key===key){putModel(m,kk);m.listo=key}})});
}
// escaparate del menú
let shots=false;
function thumbnails(){
  if(shots||!ramp||!THREE.GLTFLoader)return;shots=true;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setSize(120,110);
  const cam=new THREE.PerspectiveCamera(30,120/110,.1,20);cam.position.set(0,1.14,2.05);cam.lookAt(0,1.1,0);
  let left=PLAY.length;
  PLAY.forEach((c,n)=>makeModel({c},kk=>{
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x887766,1.05));armsDown(kk);sc.add(kk.model);
    r.render(sc,cam);const url=r.domElement.toDataURL();$('roster').children[n].firstChild.src=url;document.querySelectorAll(`img[data-thumb="${c}"]`).forEach(im=>im.src=url);
    if(!--left){r.dispose();r.forceContextLoss()}}));
  if(premium)gorilaThumb();
}
function gorilaThumb(){
  if(!ramp||!THREE.GLTFLoader)return;
  makeModel({c:GORILA},kk=>{
    const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setSize(120,110);
    const cam=new THREE.PerspectiveCamera(30,120/110,.1,20),sc=new THREE.Scene();cam.position.set(0,1.14,2.05);cam.lookAt(0,1.1,0);
    sc.add(new THREE.HemisphereLight(0xffffff,0x887766,1.05));armsDown(kk);sc.add(kk.model);r.render(sc,cam);const url=r.domElement.toDataURL();
    document.querySelectorAll(`#roster [data-v="${GORILA}"] img,img[data-thumb="${GORILA}"]`).forEach(im=>im.src=url);r.dispose();r.forceContextLoss()});
}
function armsDown(kk){const B=kk.bones;for(const[k,x]of[['l',1],['r',-1]].map(([k,x])=>[k,x*(kk.wide?.55:.45)])){const d=new THREE.Vector3(x,-1,.05).normalize();
  point3(B['upperarm'+k],B['lowerarm'+k],d);point3(B['lowerarm'+k],B['wrist'+k],d)}}
let show;
const DANCES=['Siuuu','Dab','Mortal','Alegría','Aplauso','Breakdance','Baile','Six seven'];
let watching=false,dance=0,danceAt=0;
function watch(on,n=dance){
  watching=on;dance=n;danceAt=performance.now();if(on)editing=false;editorSync();
  $('dances').hidden=!on;$('watch').textContent=on?'▲ Cerrar bailes':'🕺 Ver bailes';$('watch').setAttribute('aria-expanded',on);
  [...$('dances').children].forEach((b,k)=>{b.classList.toggle('on',k===dance);b.setAttribute('aria-pressed',k===dance)});
}
DANCES.forEach((name,n)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>watch(true,n);$('dances').append(b)});
$('watch').onclick=()=>watch(!watching);
function danceFrame(dt){ // el personaje elegido, bailando en el escaparate
  let m=show.doll;
  if(!m){m=show.doll=man(0,[0xe4483d,0xf1c29b,0x6b4226]);show.sc.add(m.root);m.arrow.visible=false}
  if(m.src!==show.key&&show.model&&show.modelKey===show.key){m.src=show.key;makeModel(show.look,kk=>{if(m.src===show.key)putModel(m,kk)})}
  if(!m.kk)return false;
  const u=(performance.now()-danceAt)/1000%3.8-.3;
  const a=dance===0?siuFrame(u,1.1,0,0):emote(dance,u),x0=dance===0?-1.1:0;
  const T=a.pose,c=m.pose,k=1-Math.exp(-dt*20),ease=(key,v)=>c[key]=c[key]===undefined?v:c[key]+(v-c[key])*k;
  const bend=ease('k',T.k),lean=ease('lean',T.lean),tw=ease('tw',T.tw||0),drop=.4*(1-Math.cos(bend/2));
  const yaw=a.face!==undefined?a.face:a.yaw||0,rx=a.rx||0,rz=a.rz||0,ox=.72*Math.sin(rz)*Math.cos(rx)+(a.dx||0),oz=-.72*Math.sin(rx);
  m.root.position.x=x0;
  m.body.rotation.order='YXZ';m.body.rotation.set(rx,yaw,rz);
  m.body.position.set(ox*Math.cos(yaw)+oz*Math.sin(yaw)+(a.ox||0),.72*(1-Math.cos(rx)*Math.cos(rz))+(a.y||0),oz*Math.cos(yaw)-ox*Math.sin(yaw)+(a.oz||0));
  m.torso.position.y=HIP-drop;m.torso.rotation.order='YXZ';m.torso.rotation.set(lean,tw,0);m.head.rotation.set(-lean*.8+(T.nod||0),-tw*.8+(T.turn||0),T.tilt||0);
  m.legs.forEach((leg,n)=>{const lift=(T.lift||[0,0])[n],air=(a.y||0)>.15?(n?.45:.15):0;
    leg.hip.position.y=HIP-drop;leg.hip.rotation.x=-bend/2-air-lift*.7;leg.hip.rotation.z=(n?1:-1)*(.04+(T.spread||0));leg.knee.rotation.x=bend+air*2+lift*1.3});
  m.arms.forEach((arm,n)=>{const v=n?T.r:T.l;arm.sh.rotation.x=ease('s'+n,v[0]);arm.sh.rotation.z=ease('z'+n,v[1])*(n?1:-1);arm.el.rotation.x=ease('e'+n,v[2])});
  const C=m.clip||(m.clip={k:'run',t:0,w:0,loop:true});C.k='run';C.t=u;C.w+=((a.running?1:0)-C.w)*(1-Math.exp(-dt*11));
  m.at3=T.at||null;m.reach=-1;retarget(m);return true;
}
function preview(){
  requestAnimationFrame(preview);
  const c=$('preview');if($('menu').style.display==='none'||!c.offsetParent||!ramp)return;
  if($('menu').dataset.screen==='char')thumbnails();
  if(!show){const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,13/15,.1,20),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});
    r.setSize(260,300,false);cam.position.set(0,1.05,4.1);cam.lookAt(0,.82,0);
    sc.add(new THREE.HemisphereLight(0xffffff,0x887766,.95));const d=new THREE.DirectionalLight(0xffffff,.5);d.position.set(2,4,5);sc.add(d);show={sc,cam,r}}
  const look={...cleanLook(myLook(),0),casual:$('court').value!=='hall'},key=JSON.stringify(look);
  if(show.key!==key){show.key=key;makeModel(look,kk=>{if(show.key!==key)return;
    if(show.model)show.sc.remove(show.model);show.model=kk.model;
    armsDown(kk);show.sc.add(kk.model);show.modelKey=key;show.look=look})}
  // de cuerpo entero como los demás; solo se acerca mientras personalizas
  const close=$('menu').dataset.screen==='char'&&editing;
  const now=performance.now(),dt=Math.min(.05,(now-(show.at||now))/1000);show.at=now;
  show.near=(show.near||0)+((close?1:0)-(show.near||0))*(1-Math.exp(-dt*9));const n=show.near,mix=(a,b)=>a+(b-a)*n;
  show.cam.position.set(0,mix(1.05,1.22),mix(4.1,2.35));show.cam.lookAt(0,mix(.82,1.07),0);
  if(show.model)show.model.rotation.y=Math.sin(now/1400)*mix(.9,.55);
  const dancing=watching&&$('menu').dataset.screen==='char'&&danceFrame(dt);
  if(dancing){show.cam.position.set(0,1.35,7);show.cam.lookAt(0,1.25,0)}
  if(show.model)show.model.visible=!dancing;if(show.doll)show.doll.root.visible=dancing;
  show.r.render(show.sc,show.cam);
}
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),qc=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3();
function setWorld(bone,q){bone.parent.getWorldQuaternion(qc).invert();bone.quaternion.copy(qc).multiply(q);bone.updateMatrixWorld(true)}
function aim3(bone,child,from,out=0){ // apunta el hueso como el segmento equivalente del muñeco
  from.getWorldQuaternion(qa);const up=Math.max(0,vb.set(0,-1,0).applyQuaternion(qa).y); // brazo en alto: se abre para no tapar la cabeza
  const dir=vb.set(out*(1+up*3),-1,0).normalize().applyQuaternion(qa).clone();
  const cur=child.getWorldPosition(va).sub(bone.getWorldPosition(new THREE.Vector3())).normalize();
  bone.getWorldQuaternion(qb);setWorld(bone,new THREE.Quaternion().setFromUnitVectors(cur,dir).multiply(qb));
}
function point3(bone,child,dir){ // apunta el hueso en una dirección del mundo
  const cur=child.getWorldPosition(va).sub(bone.getWorldPosition(vb)).normalize();
  bone.getWorldQuaternion(qb);setWorld(bone,new THREE.Quaternion().setFromUnitVectors(cur,dir).multiply(qb));
}
// cada fotograma guarda cuánto gira cada hueso respecto a la postura base; vale para cualquier personaje
const clipData={};
function clipFrames(k){
  if(!clipData[k]){const c=window.ANIMS.clips[k],b=Uint8Array.from(atob(c.d),x=>x.charCodeAt(0));clipData[k]={n:c.n,a:new Int16Array(b.buffer)}}
  return clipData[k];
}
const qd=new THREE.Quaternion(),qe=new THREE.Quaternion();
function playClip(m,bodyQ){
  const C=m.clip;if(!C||C.w<.01||!window.ANIMS)return;
  const{bones:B,rest,hipP,hips}=m.kk,names=ANIMS.bones,stride=names.length*4+3,f=clipFrames(C.k),
    x=C.loop?(C.t*ANIMS.fps)%(f.n-1):Math.min(C.t*ANIMS.fps,f.n-1.001),i=Math.floor(x),u=x-i;
  const now=names.map(n=>B[n].getWorldQuaternion(new THREE.Quaternion())); // postura de vóley, de la que se parte
  names.forEach((n,b)=>{
    const o=i*stride+b*4,q=o+stride;
    qd.set(f.a[o],f.a[o+1],f.a[o+2],f.a[o+3]).normalize();qe.set(f.a[q],f.a[q+1],f.a[q+2],f.a[q+3]).normalize();qd.slerp(qe,u);
    const target=bodyQ.clone().multiply(qd).multiply(rest[n].w);
    setWorld(B[n],now[b].slerp(target,C.w));
  });
  const o=i*stride+names.length*4,v=k=>(f.a[o+k]+(f.a[o+k+stride]-f.a[o+k])*u)/8000*hipP.y*C.w;
  B.hips.position.set(hipP.x+v(0),hipP.y+v(1),hipP.z+v(2));B.hips.updateMatrixWorld(true);
}
// qué animación le toca a cada uno; las jugadas de vóley siguen con sus gestos propios
function pickClip(m,p,i,moving,v,target,dt){
  const knocked=downed(i);
  let k=null,loop=true,t=null,w=1;
  if(knocked){k='death';loop=false;
    if(S.lift&&S.lift.i===i&&liftU()>LIFT_UP){const c=window.ANIMS.clips.death;t=(c.n-1)/ANIMS.fps*(1-smooth((liftU()-LIFT_UP)/LIFT_DUR))}} // se levanta: la caída al revés
  else if(party(i)||inLift(i)){if(moveOf(i).running)k='run'}
  else if(p.y===0&&p.dive<=0&&p.down<=0&&p.swing<=0&&(target===P.stand||target===P.ready)){
    // solo si va de frente: los pasos de lado y hacia atrás los hace el gesto propio
    const ry=m.body.rotation.y,ahead=((p.vx||0)*Math.sin(ry)+(p.vz||0)*Math.cos(ry))/(v||1);
    if(moving&&ahead>.75){k=v>2.2?'run':'walk';t=m.phase/(Math.PI*2)*(k==='run'?.8:1.07)}
    else if(!moving&&target===P.stand&&S.state!=='play')k='idle';
  }
  const C=m.clip||(m.clip={k:'idle',t:0,w:0});
  if(k){if(C.k!==k){C.k=k;C.t=0;C.w=Math.min(C.w,.35)}C.loop=loop;C.t=t===null?C.t+dt:t}
  else if(C.loop)C.t+=dt;
  C.w+=((k?w:0)-C.w)*(1-Math.exp(-dt*(knocked?18:11)));
  return k;
}
/* remate y bloqueo: solo se ve (la física no cambia). El muñeco es cabezón y de brazos cortos, así que al atacar
   o bloquear estira el brazo y sube lo que haga falta para que la mano llegue de verdad al balón, por encima de la red */
const lastB={x:0,y:0,z:0};
// ---------- brazos de voley: plataforma de antebrazos y toque de dedos, apuntando las manos a un sitio concreto ----------
function volleyArms(m,p,target,off,dt){
  const kind=off?null:target===P.bumpPrep?'bumpPrep':target===P.bumpHit?'bumpHit':target===P.setPrep?'setPrep':target===P.setHit?'setHit':null;
  if(kind){if(m.vk!==kind&&!m.vw)m.vw=0;m.vk=kind}
  m.vw=clamp((m.vw||0)+(kind?dt/.09:-dt/.12),0,1);
  if(!m.vw||!m.vk||off){if(off)m.vw=0;return}
  const B=m.kk.bones,k=m.vk,set=k[0]==='s',w=m.vw;
  B.upperarml.scale.setScalar(set?1.7:1.5);B.upperarmr.scale.setScalar(set?1.7:1.5);
  m.root.updateMatrixWorld(true);
  const q=m.body.getWorldQuaternion(new THREE.Quaternion()),fwd=new THREE.Vector3(0,0,1).applyQuaternion(q),up=new THREE.Vector3(0,1,0).applyQuaternion(q),V=()=>new THREE.Vector3();
  const sh={l:B.upperarml.getWorldPosition(V()),r:B.upperarmr.getWorldPosition(V())},mid=sh.l.clone().add(sh.r).multiplyScalar(.5),head=B.head.getWorldPosition(V());
  for(const n of['l','r']){
    const S0=sh[n],out=S0.clone().sub(mid).normalize(),low=B['lowerarm'+n],wr=B['wrist'+n],end=B['hand'+n]||wr;
    const a=low.getWorldPosition(V()).distanceTo(S0),b=end.getWorldPosition(V()).distanceTo(low.getWorldPosition(V()))||a;
    let e1,e2;
    if(!set){ // las dos manos juntas delante, brazos rectos
      const ang=k==='bumpPrep'?-.72:-.22,half=S0.distanceTo(mid),len=a+b,reach=Math.sqrt(Math.max(.01,len*len-half*half));
      const T=mid.clone().addScaledVector(fwd,Math.cos(ang)*reach).addScaledVector(up,Math.sin(ang)*reach).addScaledVector(out,.035);
      e1=T.clone().sub(S0).normalize();e2=e1.clone();
    }else{ // codos abiertos y antebrazos que suben hacia dentro: las manos hacen un triángulo sobre la frente; al golpear se estira
      const hit=k==='setHit',dir=(o,u,f)=>out.clone().multiplyScalar(o).addScaledVector(up,u).addScaledVector(fwd,f).normalize();
      e1=hit?dir(.55,.72,.5):dir(.9,.3,.42);e2=hit?dir(-.2,.88,.45):dir(-.25,.95,.32);
    }
    const n1=low.getWorldPosition(V()).sub(S0).normalize();point3(B['upperarm'+n],low,n1.lerp(e1,w).normalize());m.root.updateMatrixWorld(true);
    const n2=wr.getWorldPosition(V()).sub(low.getWorldPosition(V())).normalize();point3(low,wr,n2.lerp(e2,w).normalize());m.root.updateMatrixWorld(true);
  }
}
function reachUp(m,p,i,dt){
  const B=m.kk.bones,b=S.b,t=team(i),s=side(t),off=m.off||(m.off=new THREE.Vector3());
  const air=p.y>.05&&p.dive<=0&&!(p.down>0);
  const hit=air&&p.swing>(m.sw||0)+.01&&(p.pose==='spike'||p.pose==='block');m.sw=p.swing;
  if(hit){m.both=!!p.blk;m.hitPos=new THREE.Vector3((b.x+lastB.x)/2,(b.y+lastB.y)/2,(b.z+lastB.z)/2)}
  if(!air)m.hitPos=null;
  // remate y saque de potencia: la mano no se para en el balón, sigue de largo hacia delante, abajo y cruzando el cuerpo
  const main=isLefty(i)?'l':'r';
  if(hit&&!p.blk){const at=B['upperarm'+main].getWorldPosition(new THREE.Vector3()),d=m.hitPos.clone().sub(at).normalize();d.y=Math.max(d.y,.55);
    const mid=B.chest.getWorldPosition(new THREE.Vector3()),out=new THREE.Vector3(0,0,at.z-mid.z).normalize(),fwd=new THREE.Vector3(-s,0,0);
    m.ft={t:0,a:d.normalize(),b:fwd.clone().add(new THREE.Vector3(0,.15,0)).normalize().multiplyScalar(1.25),c:fwd.clone().multiplyScalar(.35).addScaledVector(out,-.55).add(new THREE.Vector3(0,-.85,0)).normalize()}}
  if(p.dive>0||p.down>0||p.blk||S.state==='serve')m.ft=null;
  const swung=m.ft;
  let w=0,two=false,tgt=null;
  if(air&&!swung){
    if(m.hitPos&&p.swing>.08){tgt=m.hitPos;two=m.both;w=clamp((p.swing-.08)/.14,0,1)} // en el golpe y un instante después
    else if(p.swing<=0){
      const up=clamp((p.y-.08)/.5,0,1),serving=S.state==='serve'&&i===S.serving*2+S.server[S.serving];
      if(S.state==='play'&&(p.blk||S.possess!==t&&Math.abs(p.x)<.85)){ // bloqueo: las manos asoman sobre la red
        two=true;w=up;
        tgt=Math.abs(b.x)<1&&Math.abs(b.z-p.z)<.7&&b.y>BAR-.2&&b.y<BAR+1.2?new THREE.Vector3(b.x,b.y,b.z):new THREE.Vector3(s*.12,BAR+.42,p.z);
      }else if(serving||S.state==='play'&&S.possess===t&&S.touches===2&&S.last!==i){
        if(Math.hypot(b.x-p.x,b.z-p.z)<1.8){tgt=new THREE.Vector3(b.x,b.y,b.z);w=up*clamp(3.3-(b.y-p.y),0,1)}
      }
    }
  }
  const stretch=swung?1.25+.7*Math.max(0,1-swung.t/.24):1.25+.7*w;
  B['upperarm'+main].scale.setScalar(stretch);B['upperarm'+(main==='l'?'r':'l')].scale.setScalar(two?stretch:1.25);
  const want=new THREE.Vector3();
  if(tgt&&w>0){
    m.root.updateMatrixWorld(true);
    const hand=new THREE.Vector3(),sides=two?['l','r']:[isLefty(i)?'l':'r'];
    for(const k of sides){
      const up=B['upperarm'+k],low=B['lowerarm'+k],wr=B['wrist'+k],from=up.getWorldPosition(new THREE.Vector3());
      const dir=tgt.clone().sub(from);if(two)dir.z*=.3;dir.normalize();dir.y=Math.max(dir.y,.55);dir.normalize();
      const now=low.getWorldPosition(new THREE.Vector3()).sub(from).normalize(),d=now.lerp(dir,w).normalize();
      point3(up,low,d);point3(low,wr,d);m.root.updateMatrixWorld(true);
      hand.add((B['hand'+k]||wr).getWorldPosition(new THREE.Vector3()));
    }
    hand.divideScalar(sides.length);
    want.copy(tgt).sub(hand);want.y=clamp(want.y-.08,0,1.25);
    const h=Math.hypot(want.x,want.z),max=.6;if(h>max){want.x*=max/h;want.z*=max/h}
    want.multiplyScalar(w);
  }
  if(swung){
    const f=m.ft,T=.27,k=Math.min(1,f.t/T),u=1-(1-k)*(1-k),keep=clamp(1-(f.t-.34)/.2,0,1); // sale rápido del balón y va frenando abajo
    const path=q=>f.a.clone().multiplyScalar((1-q)*(1-q)).addScaledVector(f.b,2*q*(1-q)).addScaledVector(f.c,q*q).normalize();
    m.root.updateMatrixWorld(true);
    const up=B['upperarm'+main],low=B['lowerarm'+main],wr=B['wrist'+main],from=up.getWorldPosition(new THREE.Vector3());
    const now=low.getWorldPosition(new THREE.Vector3()).sub(from).normalize();
    point3(up,low,now.clone().lerp(path(u),keep).normalize());
    const elbow=wr.getWorldPosition(new THREE.Vector3()).sub(low.getWorldPosition(new THREE.Vector3())).normalize();
    point3(low,wr,elbow.lerp(path(Math.max(0,u-.2*Math.sin(Math.PI*k))),keep).normalize()); // el codo va un pelo por detrás, como un látigo
    m.root.updateMatrixWorld(true);
    if(f.t===0){const h=(B['hand'+main]||wr).getWorldPosition(new THREE.Vector3());want.copy(m.hitPos||h).sub(h);want.y=clamp(want.y-.08,0,1.25);
      const l=Math.hypot(want.x,want.z);if(l>.6){want.x*=.6/l;want.z*=.6/l}off.copy(want);want.set(0,0,0)}
    f.t+=dt||1e-4;if(f.t>.54)m.ft=null;
  }
  if(hit&&!swung)off.copy(want);
  else if(!(swung&&swung.t<=(dt||1e-4)))off.lerp(want,1-Math.exp(-dt*(tgt?18:swung?6:10)));
  off.multiplyScalar(clamp(p.y/.2+(air?.25:0),0,1));
  if((p.x+off.x)*s<.2&&Math.abs(p.x)>=.2)off.x=s*.2-p.x; // sin atravesar la red
  m.root.position.add(off);
}
function retarget(m){
  const{model,bones:B,rest,foot,hips}=m.kk;
  for(const k in B)B[k].quaternion.copy(rest[k].q);
  model.position.y=0;m.root.updateMatrixWorld(true);
  const bodyQ=m.body.getWorldQuaternion(new THREE.Quaternion()),inv=bodyQ.clone().invert();
  const turn=(name,local)=>{const rel=bodyQ.clone().multiply(local).multiply(inv);B[name].getWorldQuaternion(qb);setWorld(B[name],rel.multiply(qb))};
  turn('spine',m.torso.quaternion);turn('head',m.head.quaternion);
  ['l','r'].forEach((s,n)=>{ // en el muñeco el 0 es el lado -x; en el modelo ese lado es el derecho
    const side=n?'l':'r',arm=m.arms[n],leg=m.legs[n],out=(n?1:-1)*.12;
    B['upperarm'+side].scale.setScalar(m.at3?1.45:1.25);
    aim3(B['upperarm'+side],B['lowerarm'+side],arm.sh,out);aim3(B['lowerarm'+side],B['wrist'+side],arm.el);
    if(m.at3){const[u,f]=m.at3[n].map(v=>new THREE.Vector3(...v).normalize().applyQuaternion(bodyQ));
      point3(B['upperarm'+side],B['lowerarm'+side],u);point3(B['lowerarm'+side],B['wrist'+side],f)}
    if(m.reach===n){const a=m.body.rotation.y,k=n?.75:-.75; // en plancha: estirado por fuera de la cabeza, a ras de suelo
      const d=new THREE.Vector3(Math.sin(a)+Math.cos(a)*k,-.08,Math.cos(a)-Math.sin(a)*k).normalize();
      point3(B['upperarm'+side],B['lowerarm'+side],d);point3(B['lowerarm'+side],B['wrist'+side],d)}
    aim3(B['upperleg'+side],B['lowerleg'+side],leg.hip);aim3(B['lowerleg'+side],B['foot'+side],leg.knee);
  });
  playClip(m,bodyQ);
  // los pies siempre apoyados en el suelo (salvo tumbado)
  if(m.clip&&m.clip.k==='death'&&m.clip.w>.5){model.position.y=foot*.3;return}
  if(m.sit)model.position.y=HIP-hips; // sentado: la cadera a la altura del banco
  else if(Math.abs(m.body.rotation.x)<.1&&Math.abs(m.body.rotation.z)<.1){const y=Math.min(B.footl.getWorldPosition(va).y,B.footr.getWorldPosition(vb).y),k=m.root.scale.y;model.position.y=foot-(y-m.root.position.y)/k+m.body.position.y}
}
// ¿está preparando un golpe fuerte? (saque de potencia o ataque en salto con el balón arriba)
function charging(i){
  const p=S.p[i],b=S.b;
  if(S.state==='serve')return S.jserve&&S.kind==='power'&&S.sperf&&i===S.serving*2+S.server[S.serving];
  return S.state==='play'&&p.y>.2&&S.possess===team(i)&&S.touches>0&&S.chain>0&&S.last!==i&&Math.sign(b.x)===side(team(i))&&b.y>BAR&&dist(p)<1.3;
}
// color de golpe de cada jugador: fuego, rayo verde, hielo y violeta
const AURA=[[255,140,20],[90,235,60],[40,200,255],[190,80,255],[45,130,255],[195,110,255],[255,125,15],[255,35,35],[20,12,30],[255,201,70],[255,242,180],[255,95,180],[255,30,150],[20,12,30],[20,215,60],[0,175,255],[195,110,255],[235,10,30],[20,215,60],[0,175,255],[255,105,0],[150,60,220],[176,44,232],[255,128,10],[25,85,205],[255,40,165],[40,205,90],[40,80,190],[45,20,80]];Object.assign(AURA,{24:[15,95,255],25:[255,30,150],26:[25,195,75],27:[90,190,255],28:[255,80,15]});
// 24 a 28: auras básicas de los jefes (como la del regalo, sin estrellas y sin carga)
const isBasic=n=>n>=24&&n<=28,basicAt=i=>i>=0&&!!sv(i).au; // 27 George, 28 sombra de Santi · 24 agua, 25 viento rosa, 26 viento verde · 23: fuego de furia (Pedrito); 21-22: saque y remate reales del King; 13-16: saques de la tienda; 17-20: ataques (más intensos) // 4: azul, 5: lila; esqueletos: 6 naranja, 7 rojo, 8 negro; gorila: 9 dorado celestial (saque y ataque perfecto), 10 luz amarilla translúcida (ataque cargado)
const isApe=i=>i>=0&&(l=>l.c===GORILA||!!l.ape)(lookOf(i));
const trait=(i,k)=>!!story&&i>=0&&!!lookOf(i)[k];
const rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,pale=c=>c.map(v=>v+(255-v)*.7|0),hex=c=>c[0]<<16|c[1]<<8|c[2];
let glow,burst,trail=[],auras=[],fxSeen=0,fxAt=-1e4;
// el ataque se anima como el saque de potencia (en azul o lila); además, aura suave del atacante mientras se prepara
let pillar,ground,motes=[],moteN=0,moteAcc=0,chargeAt=0,wasCharged=false,lastFx=0;
const BLUE=new THREE.Color(0x2f8cff);
function buildFx(){
  auras=AURA.map((col,n)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);
    if(n===21||n===22){for(const[at,k]of[[0,'#fff'],[.2,'#ffe9a0'],[.4,'rgba(255,196,40,.96)'],[.6,'rgba(150,60,220,.92)'],[1,'rgba(110,30,190,0)']])gr.addColorStop(at,k);g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)} // morado real con corazón de oro
    gr.addColorStop(0,n>16||n>8&&n<13?'#fff':rgb(col[0]<30&&n!==15&&!isBasic(n)?col:pale(col)));if(n>16&&!isBasic(n)){gr.addColorStop(.22,rgb(pale(col)));gr.addColorStop(.7,rgb(col,.55))} // el negro, sin centro claro; el gorila, con corazón de luz blanca
    gr.addColorStop(n===9?.34:n>16&&!isBasic(n)?.44:.4,rgb(col,n===10?.55:n===9?.9:n>16&&!isBasic(n)?1:.85));gr.addColorStop(1,rgb(col,0));g.fillStyle=gr;g.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c)});
  const spr=()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:auras[0],transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return m};
  glow=spr();trail=Array.from({length:9},spr);
  const light=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,side:THREE.DoubleSide});
  burst=new THREE.Mesh(new THREE.RingGeometry(.44,.52,32),light);burst.visible=false;scene.add(burst);
  const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c)})();
  const soft=()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return m};
  const flat=(geo,o)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,side:THREE.DoubleSide},o)));m.visible=false;scene.add(m);return m};
  const fade=(()=>{const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.85)');g.fillStyle=gr;g.fillRect(0,0,4,64);return new THREE.CanvasTexture(c)})();
  pillar=flat(new THREE.CylinderGeometry(.42,.55,2.1,24,1,true),{map:fade});
  ground=flat(new THREE.RingGeometry(.42,.6,36));
  motes=Array.from({length:24},()=>Object.assign(soft(),{userData:{life:0}}));
}
// aura rosa (regalo de fundadores): se elige aparte para el saque potente y para el ataque fuerte; el golpe normal no cambia
const pinkOf=(i,serve,tier)=>i>=0&&(serve?!!lookOf(i).ps:tier>0&&!!lookOf(i).pa);
// héroes: saque naranja, ataque azul y lila; esqueletos: saque negro, ataque naranja y rojo
const bony=i=>{const c=lookOf(i).c;return c===5||c>=7&&c<CUSTOM}; // el jugador personalizado no es un esqueleto
const shopAura=(i,serve,tier)=>{const e=i>=0&&lookOf(i).eq;return!e?0:serve?(e.as===5?21:e.as?12+e.as:0):tier>0&&e.aa?(e.aa===5?22:16+e.aa):0};
// el ataque normal de cualquiera es azul; el aura propia sale al cargar el ataque perfecto
const fxColor=(i,serve,tier)=>!serve&&tier<2&&!isApe(i)?(tier===1?(bony(i)?6:4):0):sv(i).au?sv(i).au:trait(i,'fire')?23:(isApe(i)?0:shopAura(i,serve,tier))||(!isApe(i)&&pinkOf(i,serve,tier)?(!serve&&tier===2?12:11):isApe(i)?(!serve&&tier===1?10:9):serve?(bony(i)?8:0):tier===2?(bony(i)?7:5):tier===1?(bony(i)?6:4):0);
const tint=new THREE.Color();
let auraLv=0,auraAt=-1e4,evo=[];
// el aura de ataque del King se ve igual, pero más recogida: tapaba media pista
const calm=c=>c===22?.55:1,mild=c=>isBasic(c)||c===22;
function drawEvolve(now){ // sin aura → azul → lila, con un estallido en cada paso
  const b=S.b,want=S.state==='play'&&S.touches===2?S.chain|0:0;
  if(!evo.length)evo=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.4,.52,40),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return m});
  if(want<auraLv)auraLv=want;
  else if(want>auraLv&&(!auraLv||now-auraAt>330)){auraLv++;auraAt=now}
  const k=(now-auraAt)/420,owner=Math.max(0,S.last)^1,col=fxColor(owner,false,auraLv>1?2:1);
  evo.forEach((m,n)=>{const q=k*1.25-n*.25;m.visible=!!auraLv&&!isApe(owner)&&q>0&&q<1;if(!m.visible)return;
    m.position.set(b.x,b.y,b.z);m.quaternion.copy(camera.quaternion);m.scale.setScalar((.5+q*(auraLv>1?3.4:2.2))*calm(col));m.material.opacity=1-q;m.material.color.setHex(hex(AURA[col]))});
  return{col,size:((auraLv>1?1.6:1.1)+Math.max(0,1-k)*1.5)*calm(col)};
}
function drawAura(now,dt){
  const b=S.b,charged=S.state==='play'&&S.chain===2;
  if(charged&&!wasCharged)chargeAt=now;wasCharged=charged;
  const grow=clamp((now-chargeAt)/900,0,1),p=charged&&S.last>=0&&!isApe(S.last^1)?S.p[S.last^1]:null; // el gorila no lleva aura en los pies
  pillar.visible=ground.visible=!!p;
  if(p){tint.setHex(hex(AURA[fxColor(S.last^1,false,2)]));pillar.position.set(p.x,p.y+1.02,p.z);pillar.material.color.copy(tint);const q=calm(fxColor(S.last^1,false,2));pillar.material.opacity=.4*grow*q;pillar.scale.set(q,.5+.5*grow+Math.sin(now/80)*.04,1);
    ground.position.set(p.x,.04,p.z);ground.rotation.x=-Math.PI/2;ground.material.color.copy(tint);ground.material.opacity=.75*grow*q;ground.scale.setScalar((1+Math.sin(now/100)*.12)*(q<1?.75:1));
    moteAcc+=dt*14*grow*q;
    while(moteAcc>=1){moteAcc--;const a=Math.random()*Math.PI*2,m=motes[moteN=(moteN+1)%motes.length];
      m.position.set(p.x+Math.cos(a)*.45,p.y+Math.random()*.5,p.z+Math.sin(a)*.45);m.material.color.copy(tint);m.userData={life:.6,vy:.9+Math.random()*.6,size:.1+Math.random()*.08}}}
  for(const m of motes){const d=m.userData;m.visible=!!p&&d.life>0;if(!m.visible)continue;
    d.life-=dt;m.position.y+=d.vy*dt;m.scale.setScalar(d.size);m.material.opacity=Math.max(0,d.life/.6)}
}
function drawFx(){
  const now=performance.now(),b=S.b,ape=!!(window.APEFX&&APEFX.draw(now)); // el gorila lleva sus propios efectos
  if(enPortada()){ // en la portada no queda ningún efecto de la última jugada
    for(const o of[glow,burst,pillar,ground,...trail,...motes,...evo])o.visible=false;
    if(pk)for(const o of pk.bits){o.life=0;o.m.visible=false}$('flash').style.opacity=0;return}
  const paint=(spr,i)=>{spr.material.map=auras[i]};
  if(S.fx&&S.fx.n!==fxSeen){fxSeen=S.fx.n;fxAt=now;burst.position.set(S.fx.x,S.fx.y,S.fx.z);burst.material.color.setHex(hex(AURA[S.fx.c]));
    trail.forEach(t=>{t.position.set(S.fx.x,S.fx.y,S.fx.z);paint(t,S.fx.c)})}
  const lv=(S.fx&&S.fx.lv)||1,k=(now-fxAt)/(lv>1?520:300);burst.visible=k<1&&!!S.fx&&S.fx.big&&S.fx.c!==23&&!isApe(S.fx.i);
  if(burst.visible){burst.quaternion.copy(camera.quaternion);const q=calm(S.fx.c);burst.scale.setScalar((.7+k*[0,1.1,3,5][lv])*q*q);burst.material.opacity=.8*(1-k)*q}
  const fk=(now-fxAt)/450,fe=$('flash');fe.style.opacity=S.fx&&lv>1&&fk<1?(1-fk)*(lv===3?.85:.55)*(calm(S.fx.c)<1?.2:1):0; // fogonazo del golpe perfecto y de la ulti
  if(fe.dataset.lv!=lv){fe.dataset.lv=lv;fe.style.background=lv===3?'radial-gradient(circle,#fff 0%,#ffd34d 35%,#ff3b1a 100%)':'radial-gradient(circle,#fff0 35%,#fff 100%)'}
  const who=S.p.findIndex((p,i)=>charging(i)),aura=drawEvolve(now);glow.visible=!ape&&(who>=0||auraLv>0)&&!(S.fx&&S.fx.c===23&&S.state==='play'&&S.hard); // la buena colocación ya carga el balón
  if(glow.visible){paint(glow,auraLv?aura.col:fxColor(who,S.state==='serve',1));glow.position.set(b.x,b.y,b.z);glow.scale.setScalar(((auraLv?aura.size:1.1)+Math.sin(now/45)*.16)*(glow.material.map===auras[0]||auras.indexOf(glow.material.map)<17||mild(auras.indexOf(glow.material.map))?1:1.35))}
  const fire=S.state==='play'&&S.hard&&!!S.fx;
  for(let n=trail.length-1;n>=0;n--){const t=trail[n];
    if(n)t.position.copy(trail[n-1].position);else t.position.set(b.x,b.y,b.z);
    const big=fire&&S.fx.big;const loud=!!S.fx&&S.fx.c>16&&!mild(S.fx.c);t.visible=!ape&&fire&&!S.fx.soft&&S.fx.c!==23&&(big||n<(loud?7:4));t.scale.setScalar(calm(S.fx&&S.fx.c)*(big?(.56-n*.048)*[0,1,1.5,2.2][lv]:.4-n*.05)*(loud?1.35:1));t.material.opacity=((big?.75:.4)-n*.075)*(calm(S.fx&&S.fx.c)<1?.75:1)}
  drawPink(now);
  drawAura(now,Math.min(.05,(now-(lastFx||now))/1000));lastFx=now;
}
/* regalo por entrar con Google: el efecto de siempre pero en rosa, con estrellitas pequeñas */
let pk=null,pkSeen=0,pkLast=0;
/* partículas de las auras: puntitos del color de cada una, estrellas en la rosa y alguna calavera en las de los esqueletos */
const BITS={};
function bitMap(k){
  if(BITS[k])return BITS[k];
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  if(k==='star'||k==='gold'){g.shadowColor=k==='gold'?'#ff9d00':'#ff2f9e';g.shadowBlur=10;g.fillStyle=k==='gold'?'#ffd34d':'#fff';g.beginPath();
    for(let n=0;n<10;n++){const a=-Math.PI/2+n*Math.PI/5,r=n%2?11:26;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.fill();g.fill()}
  else if(k==='skull'){g.fillStyle='#fff';g.strokeStyle='#140c1c';g.lineWidth=4;g.lineJoin='round';
    g.beginPath();g.moveTo(20,45);g.bezierCurveTo(2,36,6,6,32,6);g.bezierCurveTo(58,6,62,36,44,45);g.lineTo(43,56);g.lineTo(21,56);g.closePath();g.stroke();g.fill();
    g.fillStyle='#140c1c';for(const x of[22,42]){g.beginPath();g.ellipse(x,29,7.5,8.5,0,0,7);g.fill()}
    g.beginPath();g.moveTo(32,37);g.lineTo(27,45);g.lineTo(37,45);g.fill();g.fillRect(28,49,2.5,8);g.fillRect(35,49,2.5,8)}
  else{const gr=g.createRadialGradient(32,32,1,32,32,30);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#fff');gr.addColorStop(.55,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
  return BITS[k]=new THREE.CanvasTexture(c);
}
// qué suelta el aura i: n es el número de partícula (en las de calaveras, una de cada cuatro es una calavera)
function bitStyle(i,n){
  if(i===11||i===12)return{k:'star',col:0xffffff,size:1};
  if(i===21||i===22)return n%3?{k:'dot',col:n%2?0x9b3fe0:0xc77dff,size:.75}:{k:'gold',col:0xffffff,size:1.15}; // estrellas de oro entre chispas moradas
  const c=AURA[i];
  if(i===23)return{k:'dot',col:[0xffc85a,0xff6414,0xeb1405][n%3],size:.8};
  if(isBasic(i))return{k:'dot',col:{24:[0x1b5cff,0x3fd0ff,0xffffff],25:[0xff2fa8,0xff86cc,0xffffff],26:[0x2fd65a,0x0d6b34,0xbfffd0],27:[0x7fd6ff,0xbfeaff,0xffffff],28:[0xff6a00,0xe0140a,0xffb02a]}[i][n%3],size:n%3===2?.65:.9};
  if(i>=6&&i<=8){const t=i===8?[150,125,190]:c.map(v=>v+(255-v)*.35|0);return n%4?{k:'dot',col:hex(i===8?[55,35,80]:c),size:.7}:{k:'skull',col:hex(t),size:1.45}}
  return{k:'dot',col:hex(c.map(v=>v+(255-v)*(n%3?.15:.6)|0)),size:n%3?.75:.55};
}
function pinkSetup(){
  pk={n:0,acc:0,bits:Array.from({length:48},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:bitMap('dot'),transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return{m,life:0}})};
}
function pinkBit(x,y,z,v,i){
  const n=pk.n=(pk.n+1)%pk.bits.length,o=pk.bits[n],r=()=>(Math.random()-.5)*v,life=.35+Math.random()*.3,q=bitStyle(i,n),skull=q.k==='skull';
  o.m.material.map=bitMap(q.k);o.m.material.color.setHex(q.col);
  Object.assign(o,{life:skull?life+.2:life,max:skull?life+.2:life,vx:r()*(skull?.4:1),vy:r()*(skull?.4:1)+(skull?.35:0),vz:r()*(skull?.4:1),size:(.13+Math.random()*.1)*q.size,spin:skull?0:1});
  o.m.position.set(x+r()*.12,y+r()*.12,z+r()*.12);
}
function drawPink(now){
  const b=S.b,dt=Math.min(.05,(now-(pkLast||now))/1000);pkLast=now;
  const hit=!!S.fx&&!!S.fx.big&&!isApe(S.fx.i),flying=hit&&S.state==='play'&&S.hard,charged=S.state==='play'&&auraLv>0&&!isApe(Math.max(0,S.last)^1);
  if(!pk){if(!hit&&!charged)return;pinkSetup()}
  if(hit&&S.fx.n!==pkSeen){pkSeen=S.fx.n;for(let k=0;k<12*calm(S.fx.c);k++)pinkBit(S.fx.x,S.fx.y,S.fx.z,3*calm(S.fx.c),S.fx.c)}
  if(flying||charged){const c=flying?S.fx.c:fxColor(Math.max(0,S.last)^1,false,auraLv>1?2:1);pk.acc+=dt*(flying?34:13)*calm(c);while(pk.acc>=1){pk.acc--;pinkBit(b.x,b.y,b.z,.9,c)}}
  for(const o of pk.bits){o.m.visible=o.life>0;if(!o.m.visible)continue;
    o.life-=dt;o.m.position.x+=o.vx*dt;o.m.position.y+=o.vy*dt;o.m.position.z+=o.vz*dt;
    const q=Math.max(0,o.life/o.max);o.m.scale.setScalar(o.size*(.5+.5*q));o.m.material.opacity=Math.min(1,q*1.8);o.m.material.rotation=o.spin?o.size*60+now/400:0}
}

// celebración del equipo que gana el punto, elegida al azar en cada punto
const party=i=>S.state==='point'&&S.t>.3&&team(i)===S.serving&&S.p[i].dive<=0&&S.p[i].down<=0;
/* Los gestos de saque y remate están escritos para zurdo (en el muñeco, «l» es la mano derecha): para diestro se reflejan */
const isLefty=i=>{const l=lookOf(i);return l.c===CUSTOM&&!!l.cu&&l.cu[9]===1};
const righty={};for(const k of['hold','toss','cock','smash','cockPow','smashPow'])righty[k]={...P[k],l:P[k].r,r:P[k].l,tw:-(P[k].tw||0)};
const hitPose=(k,i)=>isLefty(i)?P[k]:righty[k];
function choosePose(p,i,moving){
  const t=team(i),b=S.b,serverI=S.serving*2+S.server[S.serving];
  if(S.state==='point'){
    if(party(i))return moveOf(i).pose;
    return S.t>.35?P.sad:P.stand;
  }
  if(p.dive>0||p.down>.3)return p.arm?P.diveR:P.dive;
  if(S.state==='serve'&&i===serverI&&p.y===0)return S.toss===null?(isLefty(i)?righty.hold:P.hold):hitPose('toss',i); // el balón se sujeta con la mano buena: el diestro con la derecha
  if(p.blk&&p.swing>0)return P.blockHit; // manos firmes por encima de la red, sin gesto de remate
  if(p.swing>0){
    if(p.pose==='bump')return P.bumpHit;
    if(p.pose==='set')return P.setHit;
    return p.swing>.06?hitPose(p.pow?'smashPow':'smash',i):P.stand;
  }
  if(p.y>0||p.vy>0){
    const blocking=p.blk||S.state==='play'&&S.possess!==t&&Math.abs(p.x)<.85;
    return blocking?P.block:p.jset?P.setPrep:p.vy>2.8?P.load:hitPose(charging(i)?'cockPow':'cock',i);
  }
  const mine=S.state==='play'&&Math.sign(b.x)===side(t),d=dist(p);
  if(mine&&!(S.last===i&&S.possess===t)&&(p.want>0||d<1.5&&b.y<3.4&&!moving)){ // quien acaba de tocarla no prepara otro golpe
    if(S.possess===t&&S.touches===2&&b.y>2.6)return P.load;
    return !S.hard&&S.possess===t&&S.touches===1?P.setPrep:P.bumpPrep;
  }
  return S.state==='play'&&!moving?P.ready:P.stand;
}
// estrellitas que saltan y se apagan
const sparks=[];let sparkMap;
function sparkle(x,y,z,color,n){
  sparkMap=sparkMap||texture(64,64,g=>{g.fillStyle='#fff';g.beginPath();for(let k=0;k<10;k++){const r=k%2?11:30,a=k*Math.PI/5-Math.PI/2;g.lineTo(32+r*Math.cos(a),32+r*Math.sin(a))}g.fill()});
  for(let k=0;k<n;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkMap,color,transparent:true,depthWrite:false})),a=k/n*Math.PI*2,v=1.1+Math.random()*1.4;
    s.position.set(x,y,z);scene.add(s);sparks.push({s,t:0,vx:Math.cos(a)*v,vy:Math.sin(a*2+k)*.8+1.2,vz:Math.sin(a)*v})}
}
function sparkStep(dt){
  for(let k=sparks.length-1;k>=0;k--){const o=sparks[k];o.t+=dt;o.vy-=4*dt;o.s.position.x+=o.vx*dt;o.s.position.y+=o.vy*dt;o.s.position.z+=o.vz*dt;
    o.s.scale.setScalar(.24*Math.max(0,1-o.t/.8));o.s.material.opacity=Math.max(0,1-o.t/.8);
    if(o.t>.8){scene.remove(o.s);o.s.material.dispose();sparks.splice(k,1)}}
}
function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;
}
// balón blanco genérico para el parque: los mismos paneles, con las costuras grises
function whiteBall(g,w,h){
  volleyball(g,w,h);const im=g.getImageData(0,0,w,h),a=im.data;
  for(let o=0;o<a.length;o+=4){const seam=a[o]===40&&a[o+2]===60,shade=a[o+2]>100?a[o+2]/156:a[o]/255,dim=shade<.97?.95:1;
    const c=seam?[150,152,158]:[244*dim,243*dim,238*dim];a[o]=c[0];a[o+1]=c[1];a[o+2]=c[2]}
  g.putImageData(im,0,0);
}
let ballMaps;
// balones de 18 paneles (dibujados aquí, sin logotipos de marca)
function triBall(g,w,h){ // muestra: blanco con franjas verdes y rojas, dibujo propio y sin marca
  const im=g.createImageData(w,h);
  for(let j=0;j<h;j++){const th=(j+.5)/h*Math.PI;
    for(let i=0;i<w;i++){const ph=(i+.5)/w*Math.PI*2;
      const v=[-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th)];
      const a=v.map(Math.abs),f=a[0]>a[1]&&a[0]>a[2]?0:a[1]>a[2]?1:2;
      let u=Math.atan(v[(f+1)%3]/a[f])/(Math.PI/4),t=Math.atan(v[(f+2)%3]/a[f])/(Math.PI/4);
      if(v[f]<0)u=-u;
      const q=f===1?t:u,p=f===1?u:t,x=q+.2*Math.sin(p*1.9),band=(Math.max(-1,Math.min(.999,x))+1)*1.5,n=Math.floor(band),fr=band-n;
      const edge=1-Math.max(a[(f+1)%3],a[(f+2)%3])/a[f];
      const seam=edge<.026||(fr<.045&&n>0)||(fr>.955&&n<2);
      let c=[244,245,240];
      if(n===0)c=[0,140,78];if(n===2)c=[214,38,48]; // cada panel pintado entero: franjas de color, no rayas
      if(seam)c=[92,96,104];else if((i*7+j*13)%11<2)c=c.map(y=>y*.93);
      const o=(j*w+i)*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}}
  g.putImageData(im,0,0);
  g.fillStyle='#14213d';g.textAlign='center';g.textBaseline='middle';
  for(const x of[.25,.75]){g.fillStyle='#ffffffee';g.beginPath();g.ellipse(x*w,h*.5+3,92,40,0,0,7);g.fill();g.fillStyle='#14213d';g.font='italic 900 34px system-ui';g.fillText('EL CABEZO',x*w,h*.5-8,150);g.font='800 15px system-ui';g.fillText('BALÓN DE PARTIDO',x*w,h*.5+18,130)}
}
function volleyball(g,w,h){
  const im=g.createImageData(w,h);
  for(let j=0;j<h;j++){const th=(j+.5)/h*Math.PI;
    for(let i=0;i<w;i++){const ph=(i+.5)/w*Math.PI*2;
      const v=[-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th)];
      const a=v.map(Math.abs),f=a[0]>a[1]&&a[0]>a[2]?0:a[1]>a[2]?1:2; // cara del cubo
      let u=Math.atan(v[(f+1)%3]/a[f])/(Math.PI/4),t=Math.atan(v[(f+2)%3]/a[f])/(Math.PI/4);
      if(v[f]<0)u=-u;
      const tw=.42*Math.cos(Math.min(1,Math.hypot(u,t))*Math.PI/2),cu=u*Math.cos(tw)-t*Math.sin(tw),ct=u*Math.sin(tw)+t*Math.cos(tw); // remolino
      const q=(f===0?cu:f===1?ct:cu),band=(Math.max(-1,Math.min(.999,q))+1)*1.5,n=Math.floor(band),fr=band-n;
      const edge=1-Math.max(a[(f+1)%3],a[(f+2)%3])/a[f];
      const seam=edge<.035||(fr<.055&&n>0)||(fr>.945&&n<2);
      let c=n===1?[23,62,156]:[255,209,26];if(seam)c=[40,44,60];
      else if((i*7+j*13)%11<2)c=c.map(x=>x*.93); // textura de hoyuelos
      const o=(j*w+i)*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}}
  g.putImageData(im,0,0);
}
// suelo de caucho en losetas, con las líneas pintadas a tiza
function kidChalk(g,X,Z){ // «KBZO» torcido y repasado, con sus garabatos
  const stroke=(pts,color)=>{g.strokeStyle=color;g.lineCap=g.lineJoin='round';
    for(let k=0;k<5;k++){g.globalAlpha=.45;g.lineWidth=5+Math.random()*7;g.beginPath();
      pts.forEach(([x,z],n)=>{const px=X(x)+(Math.random()-.5)*7,pz=Z(z)+(Math.random()-.5)*7;n?g.lineTo(px,pz):g.moveTo(px,pz)});g.stroke()}
    g.globalAlpha=1};
  const x=-6.3,z=-4.75,H=1.05;
  const at=(x0,dz,list)=>list.map(([u,v])=>[x+x0+u,z+dz+v*H]);
  stroke(at(0,0,[[0,0],[.04,1]]),'#fff27a');stroke(at(0,0,[[.55,.02],[.05,.55],[.62,1]]),'#fff27a');              // K
  stroke(at(.85,.14,[[0,0],[.02,1]]),'#8fe3ff');stroke(at(.85,.14,[[0,0],[.45,.08],[.5,.3],[.05,.48],[.55,.62],[.55,.9],[.02,1]]),'#8fe3ff'); // B
  stroke(at(1.65,-.04,[[0,.06],[.66,0],[.04,.98],[.72,.95]]),'#ffb3d1');                                         // Z
  stroke(at(2.55,.12,Array.from({length:15},(_,i)=>{const a=i/13*Math.PI*2-1.4;return[.36+Math.cos(a)*.36,.5+Math.sin(a)*.5]})),'#c6ff9a'); // O
  stroke([[-6.2,-3.45],[-5.3,-3.3],[-4.4,-3.48],[-3.4,-3.32]],'#ffffff'); // subrayado de mano temblona
  const star=(cx,cz,r,c)=>stroke([0,2,4,1,3,0].map(n=>[cx+Math.sin(n*Math.PI*.4)*r,cz-Math.cos(n*Math.PI*.4)*r]),c);
  star(-6.75,-4.6,.26,'#ffffff');star(-2.6,-3.65,.2,'#fff27a');
  stroke(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return[-2.55+Math.cos(a)*.28,-4.5+Math.sin(a)*.28]}),'#ffffff'); // carita
  for(const d of[-.1,.1])stroke([[-2.55+d,-4.6],[-2.55+d,-4.54]],'#ffffff');
  stroke([[-2.7,-4.42],[-2.62,-4.36],[-2.48,-4.36],[-2.4,-4.42]],'#ffffff');
}
function rubber(g,w,h,real){
  const M=100,X=x=>(x+7.5)*M,Z=z=>(z+5.5)*M;
  g.fillStyle=real?'#a85a4c':'#3f7f6a';g.fillRect(0,0,w,h);
  g.fillStyle=real?'#a85a4c':'#b4553f';g.fillRect(X(-HX-1),Z(-HZ-.8),(2*HX+2)*M,(2*HZ+1.6)*M);
  if(real){g.clearRect(0,0,w,h);g.save();g.beginPath();g.rect(X(-FENCE),Z(-5.5),FENCE*2*M,935);g.clip(); // solo hay caucho dentro de la valla
    g.fillStyle='#a85a4c';g.fillRect(0,0,w,h);g.fillStyle='#a85a4c';g.fillRect(X(-HX-1),Z(-HZ-.8),(2*HX+2)*M,(2*HZ+1.6)*M)}
  for(let i=0;i<33000;i++){g.fillStyle=['#0003','#fff2','#f4a26133','#1d354533'][i%4];g.fillRect(Math.random()*w,Math.random()*h,3,3)}
  g.strokeStyle='#0002';g.lineWidth=2;
  for(let x=0;x<=w;x+=50){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
  for(let y=0;y<=h;y+=50){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  const chalk=(pts,color='#fff')=>{ // trazo irregular, a varias pasadas
    g.strokeStyle=color;g.lineCap='round';
    for(let k=0;k<4;k++)for(let n=1;n<pts.length;n++){
      const[a,b]=pts[n-1],[c,d]=pts[n],steps=Math.ceil(Math.hypot(c-a,d-b)*9);
      for(let i=0;i<steps;i++){if(Math.random()<.08)continue;
        const j=()=>(Math.random()-.5)*4;g.globalAlpha=.25+Math.random()*.45;g.lineWidth=2+Math.random()*4;
        g.beginPath();g.moveTo(X(a+(c-a)*i/steps)+j(),Z(b+(d-b)*i/steps)+j());g.lineTo(X(a+(c-a)*(i+1.2)/steps)+j(),Z(b+(d-b)*(i+1.2)/steps)+j());g.stroke()}
    }
    g.globalAlpha=1;
  };
  chalk([[-HX,-HZ],[HX,-HZ],[HX,HZ],[-HX,HZ],[-HX,-HZ]]);chalk([[0,-HZ],[0,HZ]]);
  if(real){g.save();g.translate(X(-4.1),Z(-4.05));g.scale(.48,.48);g.translate(-X(-4.45),-Z(-4.15));kidChalk(g,X,Z);g.restore();return} // pintadas pequeñas, en un rincón
  // rayuela pintada al lado
  const col=['#ffe27a','#9fe0ff','#ffb3c8'];
  for(let n=0;n<6;n++){const x=-3+n*.55,z=HZ+1.6;chalk([[x,z],[x+.55,z],[x+.55,z+.55],[x,z+.55],[x,z]],col[n%3]);
    g.fillStyle=col[n%3];g.font='700 30px cursive';g.fillText(n+1,X(x+.18),Z(z+.4))}
}
// ciudad alrededor del parque: KayKit City Builder Bits (CC0)
function cityKit(){
  const tex=new THREE.TextureLoader().load(FONDO.tex);tex.flipY=false;tex.anisotropy=4;
  const skin=new THREE.MeshLambertMaterial({map:tex}),geo={};
  const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
  const put=(name,x,z,sc,ry=0,y=0)=>{
    if(!geo[name]){const[pos,uv,ix]=FONDO.m[name],g=geo[name]=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes(pos)),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(bytes(uv)),2));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(ix)),1));g.computeVertexNormals()}
    const m=new THREE.Mesh(geo[name],skin);m.position.set(x,y,z);m.scale.setScalar(sc);m.rotation.y=ry;scene.add(m)};
  return put;
}
function city(){
  if(!window.FONDO)return;
  const put=cityKit();
  const H=Math.PI/2,B=['building_A','building_C','building_E','building_B','building_G','building_D','building_H','building_F'];
  // calles que rodean el parque, con semáforos y farolas
  for(let n=-6;n<=6;n++){put(n?'road_straight':'road_straight_crossing',n*4,-16,2,H,-.17);put(n?'road_straight':'road_straight_crossing',n*4,20,2,H,-.17)}
  for(const s of[-1,1])for(let n=-3;n<=4;n++)put(n?'road_straight':'road_straight_crossing',s*22,n*4,2,0,-.17);
  for(const x of[-15,-5,5,17.5])put('streetlight',x,-13.7,3.6,-H);
  for(const s of[-1,1]){put('trafficlight_A',s*3,-13.7,3.6,-H);for(const z of[-6,6])put('streetlight',s*19.7,z,3.6,s<0?0:Math.PI)}
  // primera fila de edificios y, detrás, otra más alta
  for(let n=0;n<8;n++){if(n!==5)put(B[n],-28+n*8,-22.5,4);put(B[(n+3)%8],-31+n*9,-31,6.2)}
  for(const s of[-1,1])for(let n=0;n<5;n++){put(B[(n*3+(s>0?1:5))%8],s*28.5,-13+n*8,4,-s*H);if(n<4)put(B[(n*2+3)%8],s*37,-18+n*11,6,-s*H)}
  put('watertower',-18,-22.5,3.2,0,11.8);put('watertower',27,4,3.2,0,11.8);
  // mobiliario del parque
  put('bench',-6,-8.6,3.6);
  put('trash_A',-8.8,-8.7,3);
  put('firehydrant',10.5,-13.4,3);put('dumpster',-18,-13,2.6);
}
// el guiño del grupo: King Kebab, un local más de las casas del fondo
const spits=[];
function kingKebab(x,z,ry){
  const house=new THREE.Group(),old=scene;scene=house; // la fachada mira hacia +z
  const part=(w,h,d,c,px,py,pz)=>mesh(box(w,h,d),c,px,py,pz,house,false);
  part(7.6,6.6,5,0xe9d3a8,0,3.3,-2.5);part(7.9,.35,5.3,0x8c3b2a,0,6.75,-2.5);
  for(const y of[4.3,5.8])for(const k of[-2.5,0,2.5]){part(1.25,1.05,.08,0xfbf7ee,k,y,.02);part(1.05,.85,.1,0x36607e,k,y,.03)}
  // bajo comercial: escaparate iluminado, puerta, toldo y rótulo pequeño
  part(7.6,3.3,.12,0x8c1d18,0,1.65,.04);
  part(4.4,1.75,.1,0xffe3a3,-1.2,1.15,.1);for(const k of[-3.4,-1.2,1])part(.09,1.8,.14,0x3b2620,k,1.15,.13);
  part(4.5,.14,.4,0x8a5a32,-1.2,.3,.25);
  part(1.5,2.15,.1,0x3b2620,2.4,1.08,.1);part(1.2,1.3,.12,0xffe3a3,2.4,1.35,.11);
  for(let i=0;i<15;i++){const a=part(.5,.08,.9,i%2?0xffffff:0xd9262c,-3.5+i*.5,2.12,.5);a.rotation.x=.4}
  const name=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.6),new THREE.MeshBasicMaterial({map:texture(736,96,(g,w,h)=>{
    g.fillStyle='#8c1d18';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd34d';g.font='italic 900 70px system-ui';g.fillText('KING KEBAB',w/2,h/2+4,w-20)})}));
  name.position.set(0,2.68,.14);house.add(name);
  // el döner girando detrás del cristal
  mesh(cyl(.03,.03,1.5),0x55606a,-2.3,1.15,.28,house,false);
  const spit=new THREE.Group();spit.position.set(-2.3,.55,.3);house.add(spit);spits.push(spit);
  [[.19,.13],[.25,.19],[.29,.24],[.3,.28],[.26,.22]].reduce((y,[t,b],i)=>{mesh(cyl(t,b,.22,9),i%2?0x9a4f24:0xb5652d,(i%2)*.02,y+.11,0,spit,false);return y+.22},0);
  scene=old;compactPark(house);house.position.set(x,0,z);house.rotation.y=ry;scene.add(house);
}
function build(){
  renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  scene=new THREE.Scene();scene.background=new THREE.Color(0x8fd0f5);scene.fog=new THREE.Fog(0x8fd0f5,38,90);
  camera=new THREE.PerspectiveCamera(42,1,.1,160);
  hemi=new THREE.HemisphereLight(0xdff2ff,0x70804a,.65);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff1d0,.55);sun.position.set(-4,10,6);sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,far:40});scene.add(sun);
  shownCourt='';
  men=[0,1,2,3].map(i=>man(i));
  buildRef();buildFx();preview();
  ball=new THREE.Group();scene.add(ball);
  const skin=new THREE.Mesh(new THREE.SphereGeometry(R*1.06,40,28),new THREE.MeshPhongMaterial({map:(ballMaps={hall:texture(1024,512,triBall),night:texture(1024,512,whiteBall)}).hall,specular:0x333333,shininess:28}));
  skin.castShadow=true;ball.add(skin);
  const flat=(geo,color,o=1)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;scene.add(m);return m};
  ballShadow=flat(new THREE.CircleGeometry(.2,20),0x000000,.35);
  ring=flat(new THREE.RingGeometry(.28,.38,32),0xffffff,.95);
  timer=flat(new THREE.RingGeometry(.34,.385,48),0xffd34d,.8);timer.visible=false;
  aim=flat(new THREE.RingGeometry(.2,.34,4),0xff3b30,.95);aim.material.depthTest=false;aim.renderOrder=5; // la diana se ve aunque haya alguien delante
  resize();if(PREFS.eco)applyQuality();
}
/* ---------- árbitro: gestos oficiales del vóley ---------- */
let ref,refStand;
function buildRef(){
  const m=c=>new THREE.MeshLambertMaterial({color:c}),skin=m(0xf0c09a);
  const add=(geo,mat,x,y,z,to)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;to.add(o);return o};
  const g=new THREE.Group();scene.add(g);
  const fingers=[0,1,2,3].map(()=>{const f=add(cyl(.02,.02,.13),skin,0,0,0,g);f.visible=false;return f});
  // camiseta de árbitro y silbato
  const shirt=add(new THREE.CylinderGeometry(.23,.29,.4,20,1,true),new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:texture(256,64,c=>{
    for(let i=0;i<16;i++){c.fillStyle=i%2?'#15171c':'#f4f4f4';c.fillRect(i*16,0,16,64)}})}),0,0,0,g);
  const whistle=new THREE.Group();g.add(whistle);
  add(sph(.045),m(0x22252b),0,0,0,whistle);add(box(.05,.04,.09),m(0xd8dade),0,0,.05,whistle);
  ref={g,fingers,shirt,whistle,yaw:0,at:0,c:-1,kk:null,dir:{l:[new THREE.Vector3(.45,-1,.05),new THREE.Vector3(.45,-1,.05)],r:[new THREE.Vector3(-.45,-1,.05),new THREE.Vector3(-.45,-1,.05)]}};
  refStand=new THREE.Group();scene.add(refStand); // tarima
  const wood=m(0x8a5a32);add(box(.85,.1,.7),wood,0,.55,0,refStand);
  for(const x of[-.33,.33])for(const z of[-.25,.25])add(box(.09,.5,.09),m(0x26503c),x,.25,z,refStand);
}
// qué hace con los brazos: para cada lado, dirección del brazo y del antebrazo (y dedos que enseña)
function refPose(){
  const rest=k=>[[k*.45,-1,.05],[k*.45,-1,.05]],pose={'-1':rest(-1),'1':rest(1)};
  const set=(k,u,f=u,n=0)=>pose[k]=[u,f,n],both=f=>{f(-1);f(1)};
  if(!S||paused)return pose;
  if(S.state==='serve'&&S.toss===null&&S.t<1.3){ // autoriza el saque: brazo al que saca y barre hacia el otro campo
    const k=side(S.serving);S.t<.55?set(k,[k,0,.1]):set(k,[k*.2,-.1,1],[-k*.6,0,1]);
  }else if(S.state==='point'&&S.ref){
    const{w,why}=S.ref,win=side(w),lose=-win;
    if(S.over&&S.t>2.2)both(k=>set(k,[k*.15,-.5,.8],[-k*.8,.45,.45])); // fin del partido: brazos cruzados
    else if(S.t<.35)set(-1,[-.3,-.55,.75],[.55,.8,.25]); // primero, silbato a la boca
    else if(S.t<1.5)set(win,[win,.05,.1]); // punto y saque para este lado
    else if(why==='out')both(k=>set(k,[k,0,.2],[0,1,.15])); // fuera: antebrazos en vertical
    else if(why==='two'||why==='four')set(lose,[lose,-.15,.3],[0,1,.25],why==='two'?2:4);
    else if(why==='net')set(lose,[lose*.25,-.05,1]);
    else if(why==='under')set(lose,[0,-.6,1]);
    else set(lose,[lose*.55,-.6,.5]); // dentro: señala el suelo
  }
  return pose;
}
function drawRef(){
  const c=[0,1,2,3].some(i=>lookOf(i).c===REF)?7:REF; // si alguien juega con Wuete, pita Huesos; si no, Wuete arbitra todos los partidos, vestido de árbitro (este cuerpo es solo para arbitrar)
  const peque=window.PAB&&PAB.ref(),quien=peque?'peque':c; // en el capítulo 2 arbitra un alevín
  if(quien!==ref.c){ref.c=quien;makeModel(peque||{c,ref:true},kk=>{if(ref.c!==quien)return;if(ref.kk){ref.g.remove(ref.kk.model);freeModel(ref.kk.model)}ref.kk=kk;ref.kkDe=quien;ref.g.add(kk.model)})}
  if(ref.kk)ref.kk.model.visible=ref.kkDe===quien; // mientras carga el que toca, no se ve al anterior
  const ours=isOurs(S.court),[x,y,z]=ours?REFPOS:[0,BAR-.66,-(HZ+.75)],now=performance.now(),dtr=Math.min(.05,(now-ref.at)/1000),k=1-Math.exp(-dtr*14);ref.at=now;
  ref.g.position.set(x,y,z);ref.g.scale.setScalar(peque?1:1.15);refStand.visible=false;if(peque&&PAB.suelo())ref.g.position.set(0,0,-(HZ+.85)); // en los entrenamientos, de pie detrás del poste

  ref.fingers.forEach(f=>f.visible=false);
  ref.shirt.visible=false;ref.whistle.visible=false; // sin silbato flotando // la chaqueta sustituye a la camiseta de rayas
  if(!ref.kk)return;
  const{bones:B,rest}=ref.kk,pose=refPose();
  for(const n in B)B[n].quaternion.copy(rest[n].q);
  ref.g.updateMatrixWorld(true);
  // no pierde de vista el balón: gira la cabeza hacia donde va
  const look=S.state==='point'?0:clamp(Math.atan2(S.b.x-x,S.b.z-z),-1,1);ref.yaw+=(look-ref.yaw)*(1-Math.exp(-dtr*7));
  if(B.head){const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ref.yaw);setWorld(B.head,q.multiply(B.head.getWorldQuaternion(new THREE.Quaternion())))}
  const mouth=ref.kk.hips+.5,blow=S.state==='point'&&S.t<.9||S.state==='serve'&&S.toss===null&&S.t<.6;
  ref.shirt.position.y=ref.kk.hips+.17;
  ref.whistle.position.set(Math.sin(ref.yaw)*.4,blow?mouth:ref.kk.hips+.24,blow?Math.cos(ref.yaw)*.4:.3);ref.whistle.rotation.y=blow?ref.yaw:0;
  for(const[n,a]of[[1,'l'],[-1,'r']]){
    const[u,f,count=0]=pose[n],d=ref.dir[a];
    d[0].lerp(va.set(...u).normalize(),k).normalize();d[1].lerp(va.set(...f).normalize(),k).normalize();
    point3(B['upperarm'+a],B['lowerarm'+a],d[0].clone());point3(B['lowerarm'+a],B['wrist'+a],d[1].clone());
    if(count){const w=ref.g.worldToLocal(B['wrist'+a].getWorldPosition(new THREE.Vector3()));
      ref.fingers.slice(0,count).forEach((o,i)=>{o.visible=true;o.position.set(w.x+(i-(count-1)/2)*.055,w.y+.19,w.z+.05)})}
  }
}
// «Nuestro parque», reconstruido a partir de las vistas de calle: valla de lamas, toldos tensados, torre de juegos, pérgola y bloques
let oursG,benchG,nightG;
const houses=[];
function buildOurs(){
  // Orientación real: la cámara mira al norte, así que +x es el este (colegio) y -x el oeste (Tr.ª Alto Atalayas)
  const flat=(w,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o)};
  const lam=(c,extra)=>new THREE.MeshLambertMaterial({color:c,...extra});
  const part=(w,h,d,c,x,y,z,cast=true)=>mesh(box(w,h,d),c,x,y,z,scene,cast);
  const tiled=(w,d,x,y,z,base,joint,n=4,size=2)=>{const t=texture(256,256,g=>{g.fillStyle=joint;g.fillRect(0,0,256,256);const q=256/n;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){g.fillStyle=base[(i*2+j*3)%base.length];g.fillRect(i*q+1,j*q+1,q-2,q-2)}});
    t.wrapS=t.wrapT=THREE.RepeatWrapping;const geo=new THREE.PlaneGeometry(w,d),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/size,uv.getY(i)*d/size);
    const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:t}));o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o)};
  const PAVE=['#bdb8ae','#c7c2b8','#b4afa5'],PINK=['#cf8f80','#c48678'],SALMON=['#d8a08e','#d29887','#dca795'];
  // suelo: adoquín gris, la plazoleta salmón, carril, calles y solares
  flat(140,140,lam(0xa89d86),0,-.06,0);
  tiled(27,34,-1,-.032,-2,PAVE,'#9c968b',5,1.6);
  tiled(15,6.5,-1,-.024,7,SALMON,'#c08978',6,2);
  for(const x of[-8.2,7.4])tiled(.5,24,x,-.02,-2,PINK,'#a9695c',1,.5);
  flat(2.1,60,lam(0x8f9589),-10.4,-.022,-2);for(let n=-9;n<=9;n++)flat(.1,1.2,lam(0xf2f2ee),-10.4,-.018,n*3);
  for(const x of[-11.6,-9.2])tiled(.3,60,x,-.019,-2,PINK,'#a9695c',1,.3);
  const road=(x,z,w,d)=>flat(w,d,lam(0x6f7276),x,-.027,z);
  road(-15.6,-2,4.6,70);road(14,-2,4.4,70);road(0,-17.5,70,4.6);
  for(const x of[-15.6,14])for(let n=-9;n<=9;n++)flat(.12,1.6,lam(0xe8e8e2),x,-.02,n*3.4);
  for(let n=0;n<7;n++)flat(3.4,.45,lam(0xeeeeea),-15.6,-.018,-12+n*.8);
  // caucho granate en todo el recinto, con las líneas a tiza
  flat(FENCE*2,10.5,lam(0xa85a4c),0,-.012,-1.4);
  flat(15,11,new THREE.MeshLambertMaterial({map:texture(1500,1100,(g,w,h)=>rubber(g,w,h,true)),transparent:true,alphaTest:.5}),0,0,0);
  // el margen que se ganó junto al tobogán: el mismo caucho, con las losetas casadas
  flat(FENCE*2,1.15,new THREE.MeshLambertMaterial({map:texture(1310,115,(g,w,h)=>{g.fillStyle='#a85a4c';g.fillRect(0,0,w,h);
    for(let i=0;i<3000;i++){g.fillStyle=['#0003','#fff2','#f4a26133','#1d354533'][i%4];g.fillRect(Math.random()*w,Math.random()*h,3,3)}
    g.strokeStyle='#0002';g.lineWidth=2;for(let x=5;x<=w;x+=50){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    for(let y=15;y<=h;y+=50){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}})}),0,0,-6.075);
  // valla de lamas pastel de punta redonda, con postes verdes
  const slats=[0x3f86c9,0xf1e3bd,0xe7919f,0x4bae86,0x2d5fae,0x8fd0dc],X=FENCE,Zb=-6.65,Zf=3.85,GZ=-1.7;
  const run=(ax,az,bx,bz,k=1)=>{const len=Math.hypot(bx-ax,bz-az),n=Math.round(len/.2),along=ax===bx;
    for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n,c=slats[i%6],from=scene.children.length;
      part(along?.035:.11,.82,along?.11:.035,c,x,.5,z,false);
      const cap=mesh(cyl(.055,.055,.035),c,x,.91,z,scene,false);cap.rotation.x=Math.PI/2;if(along)cap.rotation.z=Math.PI/2;
      if(i%9===0)part(.09,1.04,.09,0x2c5b45,x,.52,z,false);
      if(k<1)for(const m of scene.children.slice(from)){m.scale.y*=k;m.position.y*=k}}
    for(const y of[.24,.74])part(along?.03:len,.06,along?len:.03,0x2c5b45,(ax+bx)/2,y*k,(az+bz)/2,false)};
  run(-X,Zb,X,Zb);run(-X,Zf,X,Zf);
  run(-X,Zb,-X,GZ-.55);run(-X,GZ+.55,-X,Zf);run(X,Zb,X,Zf); // el fondo de los rivales no tiene salida
  for(const k of[-.55,.55])part(.12,1.2,.12,0x2c5b45,-X,.6,GZ+k);
  part(.03,.5,.62,0xf4f4f0,-X-.07,.56,.7,false); // el cartel blanco de las normas
  // toldos color teja sobre postes grises inclinados en V
  const sailM=new THREE.MeshPhongMaterial({color:0xc97a42,emissive:0x35190a,shininess:4,side:THREE.DoubleSide});
  const sail=c=>{const n=12,pos=[],idx=[],mid=[0,1,2].map(k=>(c[0][k]+c[1][k]+c[2][k]+c[3][k])/4);
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,pull=.2*(Math.sin(Math.PI*u)*Math.abs(2*v-1)**3+Math.sin(Math.PI*v)*Math.abs(2*u-1)**3);
      for(let k=0;k<3;k++){const a=c[0][k]*(1-u)+c[1][k]*u,b=c[3][k]*(1-u)+c[2][k]*u,q=a*(1-v)+b*v;pos.push(q+(mid[k]-q)*(k===1?0:pull))}}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    const o=new THREE.Mesh(geo,sailM);o.castShadow=true;scene.add(o);
    for(const[x,y,z]of c){const out=x<mid[0]?-1:1;rod([x+out*.15,0,z],[x+out*.6,y+.45,z],.085,0x777d84);rod([x+out*.6,y+.45,z],[x,y,z],.012,0x55595f)}};
  {const park=scene;djSail=new THREE.Group();scene=djSail; // aparte: en Campeones se quita porque tapa al dj
    sail([[-6.6,2.3,-9],[-.9,3.1,-9.2],[-1.1,2.4,-6.4],[-6.2,2.9,-6.4]]);compactPark();scene=park;park.add(djSail)}
  sail([[1.4,3.1,-6.3],[7.2,2.4,-6.5],[7,3,-9],[1.7,2.3,-8.8]]);
  // pérgola de techo curvo oscuro, con las bases de los postes en mosaico y bancos debajo
  for(const x of[-10.4,-6.9]){for(const z of[-11.6,-9.6]){rod([x,0,z],[x,2.35,z],.07,0x3b3f46);mesh(cyl(.13,.15,.8),0x5566a8,x,.4,z)}}
  for(let i=0;i<14;i++){const u=i/13;part(.31,.08,2.7,i%2?0x4a4d52:0x595c61,-10.8+i*.33,2.34+Math.sin(u*Math.PI)*.42,-10.6)}
  // bancos de listones rojizos con reposabrazos grises
  const bench=(x,z,ry,w=1)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.x=w;scene.add(g);const main=scene;
    for(let i=0;i<3;i++){mesh(box(1.8,.06,.13),0x8d3f2c,0,.46,-.14+i*.15,g);mesh(box(1.8,.11,.05),0x8d3f2c,0,.62+i*.14,-.26,g)}
    for(const d of[-.86,.86]){mesh(box(.07,.46,.46),0x8b9096,d,.23,0,g);mesh(box(.07,.06,.52),0x8b9096,d,.68,.02,g);mesh(box(.07,.22,.06),0x8b9096,d,.57,.22,g)}
    for(const o of g.children.slice()){o.updateMatrix();g.updateMatrix();o.applyMatrix4(g.matrix);main.add(o)}main.remove(g)};
  const stone=(x,z,ry,w=1)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const main=scene;
    mesh(box(1.8*w,.13,.52),0xc9c7c0,0,.41,0,g);mesh(box(1.8*w,.025,.54),0x8f8d88,0,.34,0,g);
    for(const d of[-.62,.62])mesh(box(.26,.34,.42),0x77756f,d*w,.17,0,g);
    for(const o of g.children.slice()){o.updateMatrix();g.updateMatrix();o.applyMatrix4(g.matrix);main.add(o)}main.remove(g)};
  for(const z of BENCHZ)bench(-FENCE+.36,z,Math.PI/2,.8); // los dos de detrás de la línea de saque
  stone(-9.6,-10.6,0,.8);stone(-7.8,-10.6,0,.8);stone(-4.6,6.2,Math.PI);stone(1.2,6.4,Math.PI);stone(-7.4,2.4,Math.PI/2);stone(7.45,3.2,-Math.PI/2);stone(2.6,-7.2,0);
  // árboles
  const leaves=[0x3d7337,0x4f8a3a,0x68a043].map(c=>new THREE.MeshLambertMaterial({color:c,flatShading:true})),
    lime=[0x8fae3c,0xa6c048,0xbfd05a].map(c=>new THREE.MeshLambertMaterial({color:c,flatShading:true})),blob=new THREE.IcosahedronGeometry(1,1);
  const tree=(x,z,k,pal=leaves)=>{mesh(cyl(.09*k,.15*k,2.1*k),0x8a7158,x,1.05*k,z);
    [[0,3,0,1.2,1],[-.85,2.65,.3,.8,0],[.85,2.7,-.2,.85,2],[.1,2.6,.8,.7,0],[-.4,3.55,-.4,.85,2],[.45,3.65,.3,.75,1],[0,4.15,0,.6,2]].forEach(([dx,dy,dz,r,c],n)=>{
      const o=new THREE.Mesh(blob,pal[c]);o.position.set(x+dx*k,dy*k,z+dz*k);o.scale.set(r*k,r*k*.85,r*k);o.rotation.y=n+x;o.castShadow=true;scene.add(o)})};
  // jardineras cuadradas de mosaico azul verdoso, con su árbol frondoso
  const mosaic=texture(128,128,g=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){g.fillStyle=['#5f7fae','#4f8f8a','#8fb3c4','#6d72a8','#a9c4bd'][(i*7+j*3+(i*j)%5)%5];g.fillRect(i*8,j*8,7,7)}});
  const planter=(x,z,w,k)=>{const o=new THREE.Mesh(box(w,.75,w),new THREE.MeshLambertMaterial({map:mosaic}));o.position.set(x,.37,z);o.castShadow=true;scene.add(o);part(w-.2,.06,w-.2,0x6b5236,x,.77,z,false);tree(x,z,k)};
  planter(-8,-7.2,2.1,.8);planter(8.6,-9.2,2.2,.95);planter(-4.2,-12.2,1.8,.7);
  tree(-1.2,-11,1.75);                                   // el árbol grande del lado norte
  for(let z=-13.5;z<=12;z+=3.6)tree(-12.4,z,.66,lime);   // hilera de naranjos junto al carril
  for(const[x,z]of[[-9.2,-14],[4.5,-13.4],[10.6,-13],[11,-5],[11.2,4],[-6,12],[3,12.5]])tree(x,z,.66,lime);
  // jardín de grava con matas al este
  flat(3.4,8,lam(0x9b8a6c),9.4,-.018,-2.6);
  const shrubs=[0x3f7f3c,0x6f9a48,0x8aa35a].map(c=>new THREE.MeshLambertMaterial({color:c,flatShading:true}));
  const bush=(x,z,r,n)=>{const o=new THREE.Mesh(blob,shrubs[n%3]);o.position.set(x,r*.55,z);o.scale.set(r*1.2,r,r);o.rotation.y=n;o.castShadow=true;scene.add(o)};
  for(let i=0;i<14;i++)bush(8.4+(i*7%5)*.45,-6+i*.55,.18+(i%3)*.08,i);
  // farolas altas grises, pegadas al recinto y en las calles
  for(const[x,z]of LAMPS){mesh(cyl(.05,.08,4.6),0x80858c,x,2.3,z);part(.5,.09,.16,0x80858c,x+.22,4.6,z);part(.22,.06,.2,0xfff0b8,x+.38,4.53,z,false)}
  // vallas metálicas de los solares
  for(const x of[-19.2,17.4]){for(let z=-14;z<=14;z+=1.6)mesh(cyl(.03,.03,1.5),0x9aa0a6,x,.75,z);for(const y of[.45,.95,1.45])part(.025,.025,28,0x9aa0a6,x,y,0,false)}
  // edificios
  const house=(x,z,w,h,d,ry,o)=>{houses.push({x,z,w,h,d,ry,o});const front=texture(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=o.wall;g.fillRect(0,0,W,H);
      if(o.panel){g.fillStyle=o.panel;g.fillRect(W*.62,0,W*.26,H)}
      const fh=H/o.floors;for(let f=0;f<o.floors;f++)for(let c=0;c<o.cols;c++){const cw=W/o.cols,wx=c*cw+cw*.22,wy=f*fh+fh*.2;
        g.fillStyle=o.frame;g.fillRect(wx-3,wy-3,cw*.56+6,fh*.58+6);g.fillStyle=o.glass;g.fillRect(wx,wy,cw*.56,fh*.58);
        g.fillStyle='#ffffff55';g.fillRect(wx+cw*.08,wy,cw*.07,fh*.58);
        if(o.balcony&&f<o.floors-1&&c%2===0){g.fillStyle=o.balcony;g.fillRect(c*cw+4,f*fh+fh*.62,cw*1.2,fh*.3);g.fillStyle='#4a5058';g.fillRect(c*cw+4,f*fh+fh*.6,cw*1.2,4)}}
      g.fillStyle='#0002';g.fillRect(0,H-fh*.12,W,fh*.12)});
    const body=mesh(box(w,h,d),o.side,x,h/2,z,scene,false);body.rotation.y=ry;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:front}));
    m.position.set(x+Math.sin(ry)*(d/2+.02),h/2,z+Math.cos(ry)*(d/2+.02));m.rotation.y=ry;scene.add(m);
    if(o.tile){const r=new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2,1.6,4),lam(0xb4553a,{flatShading:true}));r.geometry.rotateY(Math.PI/4);r.scale.set(w+.5,1,d+.5);r.rotation.y=ry;r.position.set(x,h+.8,z);scene.add(r)}
    else{part(w*.3,.7,d*.5,0x8d9096,x-w*.18,h+.3,z,false);part(w*.18,.5,d*.4,0xd8d6d0,x+w*.25,h+.2,z,false)}};
  const school={wall:'#e8ddc4',frame:'#f4f1e8',glass:'#7d8f99',side:0xded1b4,roof:0xb4553a,floors:3,cols:11,tile:true},
    flats={wall:'#e7dcc2',panel:'#c9b58f',frame:'#f2efe6',glass:'#4d5f6e',balcony:'#9fb4bc',side:0xdccfae,floors:5,cols:6},
    pale={...flats,wall:'#f1efe9',panel:'#6d737c',side:0xe6e3da,floors:4},orange={wall:'#d8743a',panel:'#f0ebe0',frame:'#f2efe6',glass:'#4f6573',side:0xc4652f,floors:3,cols:7};
  house(24,-9,18,7.4,6,-Math.PI/2,school);house(17,-25,17,7,6,0,school);house(26,9,14,6.4,6,-Math.PI/2,orange);   // el colegio, al este
  house(-27,-12,13,11,6,Math.PI/2,flats);house(-27,4,14,9.5,6,Math.PI/2,pale);house(-28,18,11,10,6,Math.PI/2,flats); // pisos al otro lado de la calle
  house(-17,-27,11,10,6,0,flats);house(-3,-29,13,8,6,0,pale);house(-31,-25,10,9,6,0,orange);house(31,-27,10,8,6,-.5,flats);
  for(const[x,z,ry,o]of[[38,-14,-1,pale],[39,9,-1,flats],[-40,-2,1,pale],[-40,26,1,flats],[36,27,-1,pale]])house(x,z,12,9,6,ry*Math.PI/2,o);
  for(let n=0;n<7;n++)house(-33+n*11,31,9,5+n%3*1.6,6,Math.PI,[flats,pale,orange,school][n%4]);
  // palmeras sueltas
  const palm=(x,z,h)=>{for(let i=0;i<7;i++)mesh(cyl(.17-i*.008,.2-i*.008,h/7+.05),i%2?0x9a7a52:0x876946,x+i*i*.008,h/14+i*h/7,z);
    for(let i=0;i<9;i++){const a=i*.7,leaf=mesh(box(1.7,.05,.34),i%2?0x4f8a3a:0x63a044,x+.35+Math.cos(a)*.75,h+.05,z-Math.sin(a)*.75);leaf.rotation.order='YZX';leaf.rotation.y=a;leaf.rotation.z=-.38}
    mesh(sph(.28),0x8a6a3a,x+.35,h,z)};
  palm(-13,-19.8,4.2);palm(12,-12.5,2.6);
  // contenedores verdes, coches aparcados
  for(const z of[5,6.3,7.6]){part(.9,1,1.1,0x3c7a45,-13.9,.55,z);part(.95,.12,1.15,0x2b5a32,-13.9,1.1,z,false)}
}
// farolas: las dos primeras están pegadas al recinto y son las que alumbran la pista
const LAMPS=[[-7.1,-6.3],[7.15,-2.6],[-13.4,-9],[-13.4,5],[11.4,-11],[11.4,8],[-5,11]];
// lo que solo se ve de noche: ventanas encendidas, halos de farola, charcos de luz, luna y estrellas
function glowMap(rgb){return texture(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.35,`rgba(${rgb},.45)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,128,128)})}
function buildNight(){
  const warm=glowMap('255,214,140'),white=glowMap('235,242,255');
  const sprite=(map,x,y,z,s,o=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.set(s,s,1);scene.add(m)};
  for(const[x,z]of LAMPS){sprite(warm,x+.38,4.5,z,2.6);sprite(white,x+.38,4.5,z,.6)}
  const pool=(x,z,r,o,map=warm)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.025,z);scene.add(m)};
  const orange=glowMap('255,140,40');
  for(const[x,z,r,o]of[[-5,-3,5.5,.34],[5,-3,5.5,.34],[-5.5,3,4.5,.24],[5.5,3,4.5,.24],[0,0,6,.12]])pool(x,z,r,o,orange);
  for(const[x,z]of LAMPS)pool(x,z,3.6,.3);
  // ventanas encendidas delante de cada fachada
  let seed=7;const rnd01=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(const{x,z,w,h,d,ry,o}of houses){
    const H=Math.round(256*h/w),t=texture(256,H,g=>{const fh=H/o.floors,cw=256/o.cols;
      for(let f=0;f<o.floors;f++)for(let c=0;c<o.cols;c++)if(rnd01()<.38){g.fillStyle=['#ffd98a','#ffc266','#fff0c4','#a9d4ff'][rnd01()*4|0];g.fillRect(c*cw+cw*.22,f*fh+fh*.2,cw*.56,fh*.58)}});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
    m.position.set(x+Math.sin(ry)*(d/2+.05),h/2,z+Math.cos(ry)*(d/2+.05));m.rotation.y=ry;scene.add(m)}
  sprite(white,-22,17,-44,7,.9);sprite(white,-22,17,-44,2.6);
  for(let i=0;i<130;i++)sprite(white,-60+rnd01()*120,8+rnd01()*26,-55-rnd01()*10,.25+rnd01()*.35,.5+rnd01()*.5);
}
// la torre de juegos pegada a la pista: el columpio está anclado a ella; arriba se sube el árbitro
const DECK=1.45,PSHIFT=.8,PZ=.8,REFPOS=[1.35-PSHIFT,DECK,-3.95+PZ]; // la torre hace de línea lateral
function buildPlayground(){
  const post=0x6d2f22,wood=0x9a6a3c,roof=0xb9c2a4,yellow=0xf0b323,blue=0x2457a8,swingRed=0x8e2f22;
  const part=(w,h,d,c,x,y,z)=>mesh(box(w,h,d),c,x,y,z);
  const deck=(x,z,h,w=1.3)=>{for(const a of[-w/2,w/2])for(const b of[-.55,.55])rod([x+a,0,z+b],[x+a,h+.05,z+b],.065,post);
    for(let i=0;i<6;i++)part(w/6-.02,.09,1.2,i%2?wood:0x875a32,x-w/2+w/12+i*w/6,h-.05,z)};
  const gable=(x,z,y)=>{for(const a of[-.62,.62])for(const b of[-.52,.52])rod([x+a,DECK,z+b],[x+a,y,z+b],.05,post);
    for(const k of[-1,1]){const r=part(.86,.08,1.3,roof,x+k*.36,y+.22,z);r.rotation.z=-k*.55}
    part(.1,.1,1.34,post,x,y+.47,z)};
  // torre del árbitro (sin tejado para que se le vea) con barandilla trasera
  deck(1.35,-4.1,DECK);
  for(const a of[.72,1.98])rod([a,DECK,-4.65],[a,DECK+.75,-4.65],.045,post);
  rod([.72,DECK+.72,-4.65],[1.98,DECK+.72,-4.65],.04,blue);
  // segunda torre con dos tejadillos y puente curvo entre las dos
  deck(4.3,-4.1,DECK);gable(4.3,-4.1,2.75);
  for(let i=0;i<10;i++){const u=i/9;part(.2,.07,.85,wood,2.15+u*1.35,DECK-.05+Math.sin(u*Math.PI)*.34,-4.1)}
  for(const k of[-.45,.45]){let q=null;for(let i=0;i<=6;i++){const u=i/6,pt=[2.05+u*1.55,DECK+.62+Math.sin(u*Math.PI)*.34,-4.1+k];if(q)rod(q,pt,.035,blue);q=pt;rod([pt[0],pt[1]-.62,pt[2]],pt,.018,blue)}}
  // tobogán amarillo: baja hacia atrás desde la segunda torre y termina dentro de la valla
  const slide=new THREE.Group();slide.position.set(4.3,.82,-5.525);slide.rotation.x=-Math.atan2(1.2,1.75);scene.add(slide);
  const main=scene;scene=slide;const len=Math.hypot(1.75,1.2);part(.66,.07,len,yellow,0,0,0);for(const k of[-.34,.34])part(.06,.2,len,yellow,k,.1,0);scene=main;
  part(.66,.07,.32,yellow,4.3,.2,-6.53);
  // escalera inclinada y red de trepar por el lado izquierdo
  for(const k of[-.45,.45])rod([-.45,0,-4.1+k],[.7,DECK,-4.1+k],.05,post);
  for(let i=1;i<6;i++){const u=i/6;rod([-.45+1.15*u,DECK*u,-4.55],[-.45+1.15*u,DECK*u,-3.65],.035,yellow)}
  // el brazo del columpio que llega hasta la torre
  const X0=PSHIFT; // el brazo sale de la barra y se ancla a la torre
  const pz=-BZ-PZ,collar=0x4a241c;
  rod([X0,0,pz],[X0,BAR+.17,pz],.095,swingRed); // el poste, sobre la línea y atado a la torre
  rod([X0,BAR-.15,pz],[X0,BAR+.13,pz],.128,collar); // manguito: la barra entra en él y no asoma por detrás
  rod([X0,BAR+.17,pz],[X0,BAR+.21,pz],.115,collar); // tapa
  rod([X0,BAR-.11,pz],[.72,DECK+.7,-4.65],.06,swingRed);
}
let dawnG,stormG,playG,hallEnds,builtBar=0,seats=[],sun,hallG,hallDeco,shownCourt='',hemi;
function showCourt(){
  const hall=S.court==='hall',storm=S.court==='storm',lit=storm||S.court==='night'||S.court==='party';shownCourt=S.court;builtBar=0;
  ball.children[0].material.map=ballMaps[hall?'hall':'night'];
  if(hall&&!hallG){hallG=new THREE.Group();const old=scene;scene=hallG;buildHall();compactPark();scene=old;scene.add(hallG);
    crowds.hall=makeFans(hallSpots());hallG.add(crowds.hall.group);folk.push(crowds.hall.group)}
  if(hallG)hallG.visible=hall;
  if(!hall&&!oursG){oursG=new THREE.Group();const old=scene;scene=oursG;buildOurs();window.ENTORNO&&ENTORNO();compactPark();scene=old;scene.add(oursG);
    crowds.night=makeFans(parkSpots());oursG.add(crowds.night.group);folk.push(crowds.night.group)}
  if(oursG)oursG.visible=!hall;
  if(djSail)djSail.visible=S.court!=='party';
  if(lit&&!nightG){nightG=new THREE.Group();const old=scene;scene=nightG;buildNight();scene=old;scene.add(nightG)}
  if(nightG){nightG.visible=lit}
  if(S.court==='party'&&!partyG){partyG=new THREE.Group();const old=scene;scene=partyG;buildParty();scene=old;scene.add(partyG)}
  if(partyG)partyG.visible=S.court==='party';
  const H=HOURS[hall?'hall':S.court]||HOURS.night;
  hemi.color.setHex(H.hemi);hemi.groundColor.setHex(H.ground);hemi.intensity=H.hi;sun.color.setHex(H.sun);sun.intensity=H.si;sun.position.set(...H.from);
  if(storm){if(!stormG){stormG=TORMENTA.build();scene.add(stormG);crowds.storm=makeFans(TORMENTA.spots(parkSpots()),true);stormG.add(crowds.storm.group);folk.push(crowds.storm.group)}TORMENTA.reset()}
  if(stormG)stormG.visible=storm;const dawn=S.court==='dawn';if(dawn&&!dawnG){dawnG=AMANECER.build();scene.add(dawnG)}if(dawnG)dawnG.visible=dawn;
  scene.fog.near=storm||dawn?20:hall?38:55;scene.fog.far=storm?62:dawn?52:hall?90:160;
  if(playG){scene.remove(playG);freeModel(playG);playG=null} // se rehace con la altura de la barra
  if(!hall){playG=new THREE.Group();const old=scene;scene=playG;buildPlayground();compactPark();scene=old;scene.add(playG);playG.position.set(-PSHIFT,0,PZ)}
  scene.background.set(H.sky);scene.fog.color.set(H.sky);
}
let crowds={},scoreboard,partyG,partyFx,djSail,folk=[]; // folk: la gente, que en la portada no sale
// hora del día en el parque: cielo, luz de relleno y sol
const HOURS={dawn:{sky:0xf7b9a0,hemi:0xffd9c4,ground:0x6d6680,hi:.72,sun:0xffa15c,si:.85,from:[9,3.2,5]},
  storm:{sky:0x070b1c,hemi:0x8198d8,ground:0x3a3430,hi:.43,sun:0xffa54a,si:.5,from:[-4,10,6]},
  hall:{sky:0x2a2119,hemi:0xfff1dc,ground:0x8a7a66,hi:.72,sun:0xfff0d6,si:.45,from:[-4,10,6]},
  day:{sky:0x8fd0f5,hemi:0xe4f4ff,ground:0x70804a,hi:.7,sun:0xfff4dc,si:.6,from:[-4,10,6]},
  dusk:{sky:0xf2955c,hemi:0xffc2a0,ground:0x55414a,hi:.6,sun:0xff8a3c,si:.7,from:[-10,4.5,5]},
  night:{sky:0x111a3a,hemi:0x93a6e8,ground:0x4a3c2c,hi:.5,sun:0xffa54a,si:.55,from:[-4,10,6]},
  party:{sky:0x0a0f2a,hemi:0x93a6e8,ground:0x4a3c2c,hi:.47,sun:0xffa54a,si:.5,from:[-4,10,6]}};
// Campeones: pista pintada estilo callejero, carteles en las vallas, focos, dj y mucho público
const posterBall=(g,x,y,r,a,b)=>{g.save();g.translate(x,y);g.fillStyle=a;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle=b;g.lineWidth=r*.13;g.lineCap='round';
      for(let k=0;k<3;k++){g.rotate(Math.PI*2/3);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.7,-r*.1,r*.55,r*.8);g.stroke();g.beginPath();g.moveTo(r*.25,-r*.05);g.quadraticCurveTo(r*.65,-r*.55,r*.95,-r*.3);g.stroke()}g.restore()};
function buildParty(){
  const lit=[],hazes=[];
  const glow=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,blending:o<1?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:o>=1,side:THREE.DoubleSide});
  const led=(o=1)=>{const m=glow(0x22e6ff,o);(o<1?hazes:lit).push(m);return m}; // todo lo que sea led comparte color
  const put=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);scene.add(o);return o};
  const dark=c=>new THREE.MeshLambertMaterial({color:c});
  const beams=[],bars=[],rings=[];
  const main=led(),halo=led(.18);
  // pista pintada, a lo fútbol callejero: asfalto azul noche, líneas a brocha y el escudo en el centro
  {const W=2*HX+.5,H=2*HZ+.5,px=1024,py=Math.round(px*H/W),m=px/W;
    const t=texture(px,py,(g,w,h)=>{const rnd=((n)=>()=>(n=(n*16807)%2147483647)/2147483647)(7),cx=w/2,cy=h/2,L=.25*m,T=.25*m,cw=2*HX*m,ch=2*HZ*m,u=cw/(2*HX);
      g.fillStyle='#ffd21a';g.fillRect(0,0,w,h);g.fillStyle='#1c2a52';g.fillRect(L,T,cw,ch);
      g.fillStyle='#22336a';for(const k of[0,1])g.fillRect(k?cx+1.5*u:L,T,cw/2-1.5*u,ch); // fondos un tono más claro
      for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'#ffffff0d':'#00000018';g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,2+rnd()*3)}
      for(const k of[-1,1]){g.save();g.translate(cx+k*HX*.62*u,cy);g.rotate(k*-Math.PI/2);g.textAlign='center';g.textBaseline='middle';g.font=`900 italic ${.62*u}px system-ui,sans-serif`;g.fillStyle='#ffffff30';g.fillText(k<0?'VOLLEY':'PARK',0,0,ch*.8);g.restore()}
      g.strokeStyle='#f4f1e6';g.lineWidth=.08*u;g.strokeRect(L,T,cw,ch);g.strokeStyle='#ffd21a';g.beginPath();g.moveTo(cx,T);g.lineTo(cx,T+ch);g.stroke();
      posterBall(g,cx,cy,1.25*u,'#ffd21a','#1c2a52'); // encima de la línea central, entero como en los carteles
      for(let i=0;i<1500;i++){const e=rnd()<.5;g.fillStyle='#1c2a5266';g.fillRect(e?L-5+rnd()*cw:(rnd()<.5?L:L+cw)-5+rnd()*9,e?(rnd()<.5?T:T+ch)-5+rnd()*9:T+rnd()*ch,3,2)}}); // pintura gastada
    const court=put(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:t,emissive:0x333333,emissiveMap:t}),0,.016,0);court.rotation.x=-Math.PI/2;court.receiveShadow=true}
  // tarima y mesa de dj: dos platos, mesa de mezclas, portátil, auriculares y equipo de sonido
  const stage=new THREE.Group(),park=scene;stage.position.set(-4.1,0,-7.95);scene.add(stage);scene=stage; // el escenario del dj
  const X=0,Z=0,ST=.9,TOP=ST+.66,black=dark(0x101016),metal=dark(0x3a3f4d),deck=new THREE.MeshBasicMaterial({color:0xdfe6ff});
  put(box(4.6,ST,2),dark(0x14131f),X,ST/2,Z);
  for(const k of[-1.02,1.02])put(box(.08,TOP-ST-.08,.6),metal,X+k,(ST+TOP-.08)/2,Z+.45);
  put(box(2.3,.09,.8),black,X,TOP-.045,Z+.45);
  const front=texture(512,128,()=>{}),sign=name=>{const g=front.image.getContext('2d'),w=512,h=128;g.fillStyle='#07070d';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 italic 64px system-ui,sans-serif';g.fillText(('DJ '+name).toUpperCase(),w/2,h/2+3,w-50);front.needsUpdate=true};
  const frontMat=led();frontMat.map=front;put(new THREE.PlaneGeometry(2.3,.6),frontMat,X,TOP-.39,Z+.86);
  for(const k of[-.66,.66]){ // platos con su rueda y su pantallita
    put(box(.62,.08,.66),metal,X+k,TOP+.04,Z+.45);
    put(new THREE.CylinderGeometry(.2,.2,.04,28),black,X+k,TOP+.1,Z+.55);const ring=put(new THREE.TorusGeometry(.2,.016,8,32),main,X+k,TOP+.12,Z+.55);ring.rotation.x=Math.PI/2;
    put(new THREE.CylinderGeometry(.06,.06,.02,16),deck,X+k,TOP+.13,Z+.55);put(box(.04,.01,.13),deck,X+k,TOP+.13,Z+.66);
    put(box(.34,.03,.17),main,X+k,TOP+.095,Z+.23);
    for(let i=0;i<4;i++)put(box(.08,.025,.05),i%2?main:deck,X+k-.18+i*.12,TOP+.09,Z+.74)}
  put(box(.56,.1,.7),black,X,TOP+.05,Z+.45); // mesa de mezclas
  for(let c=0;c<4;c++){const x=X-.18+c*.12;for(let r=0;r<3;r++)put(new THREE.CylinderGeometry(.027,.027,.05,10),deck,x,TOP+.12,Z+.2+r*.11);
    put(box(.015,.01,.2),metal,x,TOP+.106,Z+.65);put(box(.06,.04,.035),deck,x,TOP+.125,Z+.6+(c%3)*.04);
    bars.push(put(box(.04,.09,.03),main,x,TOP+.14,Z+.52))}
  // portátil a un lado, sobre su soporte
  {const lx=X-1.4;put(new THREE.CylinderGeometry(.025,.025,TOP-ST,6),metal,lx,(TOP+ST)/2,Z+.5);put(box(.48,.025,.34),black,lx,TOP+.02,Z+.5);const lid=put(box(.48,.32,.02),metal,lx,TOP+.18,Z+.68);lid.rotation.x=.18;put(new THREE.CircleGeometry(.05,16),black,lx,TOP+.18,Z+.71)}
  // altavoces: subgrave abajo y caja sobre trípode, más monitores
  const woofer=(x,y,z,r)=>{put(new THREE.CircleGeometry(r,24),black,x,y,z);rings.push(put(new THREE.TorusGeometry(r,.018,8,28),metal,x,y,z+.005));put(new THREE.CircleGeometry(r*.34,16),metal,x,y,z+.012)};
  for(const k of[-1,1]){const sx=X+k*2.02;
    put(box(.82,.78,.7),dark(0x1d1d27),sx,ST+.39,Z+.35);woofer(sx,ST+.39,Z+.71,.27);
    put(new THREE.CylinderGeometry(.035,.035,.5,8),metal,sx,ST+1.0,Z+.35);
    put(box(.56,.9,.46),dark(0x1d1d27),sx,ST+1.68,Z+.35);woofer(sx,ST+1.5,Z+.59,.19);woofer(sx,ST+1.93,Z+.59,.09);
    const mon=put(box(.55,.26,.38),dark(0x1d1d27),X+k*1.5,ST+.13,Z+.78);mon.rotation.x=-.4}
  {const still=new Map(); // lo que no se mueve del escenario, en una malla por material
    for(const m of stage.children)if(m.isMesh&&!bars.includes(m)&&!rings.includes(m)){if(!still.has(m.material))still.set(m.material,[]);still.get(m.material).push(m)}
    for(const[mm,list]of still)if(list.length>1)merge(stage,list,mm)}
  scene=park;
  // carteles promocionales pegados a las vallas de siempre (se leen por las dos caras: la cámara no ve el lado de la calle)
  {const NAVY='#101a3a',GOLD='#ffd21a',WHITE='#f6f3e8';
    const poster=(bg,ink,accent,big,small)=>{const t=texture(1024,240,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);
        g.fillStyle=accent;for(const[x0,dir]of[[0,1],[w,-1]])for(let k=0;k<3;k++){const x=x0+dir*(k*34);g.globalAlpha=1-k*.3;g.beginPath();g.moveTo(x,0);g.lineTo(x+dir*20,0);g.lineTo(x+dir*20-48,h);g.lineTo(x-48,h);g.fill()}g.globalAlpha=1;
        posterBall(g,150,h/2,54,accent,bg);g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;g.font=`900 italic ${small?104:112}px "Arial Narrow",system-ui,sans-serif`;g.fillText(big,w/2+62,h*(small?.42:.53),w-330);
        if(small){g.fillStyle=accent;g.font='800 36px system-ui,sans-serif';g.fillText(small,w/2+62,h*.8,w-330)}
        g.fillStyle=accent;g.fillRect(0,h-9,w,9)});
      return new THREE.MeshLambertMaterial({map:t,emissive:0x6a6a6a,emissiveMap:t})};
    const ADS=[poster(NAVY,WHITE,GOLD,'VOLLEY PARK','TORNEO CALLEJERO · 2 CONTRA 2'),poster(GOLD,NAVY,NAVY,'LIGA DE CAMPEONES'),poster(NAVY,GOLD,WHITE,'DJ PERAS'),poster(WHITE,NAVY,'#e8a800','KBZO VÓLEY')];
    const flat=new THREE.PlaneGeometry(3.16,.74),FX=FENCE,Zb=-6.65,Zf=3.85;
    const hang=(x,z,ry,n)=>{const out=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry));
      for(const k of[1,-1]){const m=put(flat,ADS[n%4],x+out.x*.085*k,.49,z+out.z*.085*k);m.rotation.y=ry+(k<0?Math.PI:0)}};
    [-4.8,-1.6,1.6,4.8].forEach((x,n)=>hang(x,Zf,0,[0,1,3,2][n]));   // delante
    [-4.25,-1.03,2.19].forEach((z,n)=>hang(FX,z,Math.PI/2,[3,0,1][n])); // lado derecho entero
    hang(-FX,-4.1,-Math.PI/2,1);                                       // izquierda, antes de la entrada
    [-4.9,-1.7].forEach((x,n)=>hang(x,Zb,Math.PI,[1,3][n]));}           // fondo
  // cuatro torres de focos, una en cada esquina, apuntando al centro de la pista
  {const glare=texture(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,235,170,1)');r.addColorStop(1,'rgba(255,235,170,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
    const pole=dark(0x8a93a8),head=dark(0x2b3142),bulb=new THREE.MeshBasicMaterial({color:0xfff3c4}),ray=new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const halo_=new THREE.SpriteMaterial({map:glare,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending});
    for(const[x,z]of TOWERS){const yaw=Math.atan2(z-MID,x),dx=Math.cos(yaw),dz=Math.sin(yaw);put(new THREE.CylinderGeometry(.08,.11,5,12),pole,x,2.5,z);put(box(.3,.45,1),head,x,5,z).rotation.y=-yaw;
      for(let i=-1;i<2;i++){put(new THREE.SphereGeometry(.13,10,8),bulb,x-dx*.18+dz*i*.3,5,z-dz*.18-dx*i*.3);const sp=new THREE.Sprite(halo_);sp.position.set(x-dx*.3+dz*i*.3,5,z-dz*.3-dx*i*.3);sp.scale.set(1.3,1.3,1);scene.add(sp)}
      const to=new THREE.Vector3(x*.12,0,MID+(z-MID)*.15),from=new THREE.Vector3(x-dx*.3,5,z-dz*.3),dir=from.clone().sub(to),len=dir.length();
      put(new THREE.ConeGeometry(1.5,len,24,1,true),ray,(from.x+to.x)/2,2.5,(from.z+to.z)/2).quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize())}}
  {const still=new Map(); // lo que no se mueve, en una malla por material
    for(const m of scene.children)if(m.isMesh&&!bars.includes(m)&&!rings.includes(m)){if(!still.has(m.material))still.set(m.material,[]);still.get(m.material).push(m)}
    for(const[mm,list]of still)if(list.length>1)merge(scene,list,mm)}
  const crowd=makeFans(partySpots());scene.add(crowd.group);folk.push(crowd.group);
  // el dj es Peras; si Peras está jugando, pincha un esqueleto
  const dj=new THREE.Group();dj.position.set(X,ST,Z-.12);dj.scale.setScalar(1.2);stage.add(dj);folk.push(dj);let who=-1;
  const PAL=[0xffd21a].map(c=>new THREE.Color(c)),now=new THREE.Color();
  partyFx={dj:()=>who,update(t){const beat=t*2.1; // 126 pulsos por minuto
    const step=beat/8,n=Math.floor(step),mix=clamp((step-n-.75)*4,0,1); // cada color aguanta unos compases y funde al siguiente
    now.copy(PAL[n%PAL.length]).lerp(PAL[(n+1)%PAL.length],mix);
    for(const m of lit.concat(hazes))m.color.copy(now);
    const want=[0,1,2,3].some(i=>lookOf(i).c===4)?7:4;
    if(want!==who){who=want;sign(CHARS[want]);while(dj.children.length)dj.remove(dj.children[0]);
      makeModel({c:want,casual:true},kk=>{if(who!==want)return;kk.model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.skinning=!!o.isSkinnedMesh;o.material.emissive.setHex(0x777777);o.material.emissiveMap=o.material.map}});{const B=kk.bones,aim=(a,b,x,y,z)=>point3(B[a],B[b],new THREE.Vector3(x,y,z).normalize());kk.model.updateMatrixWorld(true); // manos sobre los platos
          for(const[h,k]of[['l',1],['r',-1]]){aim('upperarm'+h,'lowerarm'+h,k*.42,-.75,.5);aim('lowerarm'+h,'wrist'+h,-k*.05,-.28,1)}}
        dj.add(kk.model);if(kk.bones.head){dj.updateMatrixWorld(true);const h=dj.worldToLocal(kk.bones.head.getWorldPosition(new THREE.Vector3())),hp=new THREE.Group();hp.position.set(h.x,h.y+.27,h.z);
          const band=new THREE.Mesh(new THREE.TorusGeometry(.4,.035,8,24,Math.PI),new THREE.MeshBasicMaterial({color:0x14141c}));hp.add(band);
          for(const k of[-1,1]){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.1,18),band.material);cup.rotation.z=Math.PI/2;cup.position.x=k*.4;hp.add(cup)}
          dj.add(hp)}
        const tag=label('DJ '+CHARS[want],'#7a2fd0');tag.position.y=1.75;dj.add(tag)})}

    const pulse=Math.max(0,Math.sin(beat*Math.PI*2));halo.opacity=.16+pulse*.05;
    beams.forEach((b,i)=>b.aim(b.c,S.b.x+Math.sin(t*1.3+i*2)*.5,0,S.b.z+Math.cos(t*1.1+i)*.5));
    bars.forEach((m,i)=>m.scale.y=.3+Math.abs(Math.sin(beat*Math.PI+i*1.3))*.8);rings.forEach(m=>m.scale.setScalar(1+.13*pulse));
    dj.position.y=ST+Math.abs(Math.sin(beat*Math.PI))*.07;dj.rotation.y=Math.sin(beat*Math.PI/2)*.25;
    const fiesta=S.state==='point'&&!paused||!!cine&&cine.type==='end';
    crowd.crews.forEach((c,i)=>{const b=Math.sin(beat*Math.PI+i*.9)**2,up=fiesta||(i+Math.floor(beat/8))%3===0;c.idle.visible=!up;c.cheer.visible=up; // los brazos arriba aguantan una frase entera, sin parpadear
      c.idle.position.y=b*.045;if(fiesta)fanHop(c,t,.18,1);else{c.cheer.position.y=b*.09;c.cheer.scale.y=1}})}};
}
const TOWERS=[[10.8,-8.6],[10.8,7.3],[-9.8,-8.6],[-9.8,7.3]],MID=-1.4; // focos de Campeones: las cuatro esquinas, por detrás del público
const TAPADO=[[-5.5,-3.7,5.9,6.5],[.3,2.1,6.1,6.7],[1.7,3.5,-7.5,-6.9],[-7.7,-7.1,1.5,3.3],[7.2,7.25,-2.7,-2.5],[7.3,7.9,-6.5,-6.4],[7.2,7.7,2.3,4.1],[8.1,8.5,-3.6,-2.9]];
function partySpots(){ // mucha más gente, de pie, en el fondo y por los laterales; siempre por fuera de la valla
  let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,out=[],st=(x,z,ry)=>out.push({x:x+(rnd()-.5)*.25,y:0,z:z+(rnd()-.5)*.25,ry:ry+(rnd()-.5)*.5,stand:true});
  for(const[x,z0]of[[7.45,-6.2],[8.1,-5.62]])for(let i=0;i<9;i++)st(x,z0+i*1.16,-Math.PI/2);        // fondo
  for(const[z,x0,n]of[[4.45,-3.6,10],[5.4,-3,9],[6.35,-5.6,11]])for(let i=0;i<n;i++)st(x0+i*1.15,z,Math.PI); // lado derecho
  for(const[z,x0,n]of[[-7.4,-1.4,8],[-8.35,-.9,7]])for(let i=0;i<n;i++)st(x0+i*1.15,z,0);            // lado izquierdo, al lado del dj
  for(let i=0;i<4;i++)st(-7.3-(i%2)*.4,-1.6+i*1.4,Math.PI/2);                                        // detrás del saque
  // donde hay un banco o una farola no se pone a nadie
  const libre=out.filter(q=>!TAPADO.some(([x0,x1,z0,z1])=>q.x>x0-.22&&q.x<x1+.22&&q.z>z0-.22&&q.z<z1+.22));
  return PREFS.eco?libre.filter((_,i)=>i%2===0):libre; // en modo ahorro, la mitad
}
function syncCrowd(){
  const key=S.court==='hall'?'hall':S.court==='storm'?'storm':'night',c=crowds[key];if(crowds.night)crowds.night.group.visible=S.court!=='storm'&&S.court!=='party'&&!(document.body.classList.contains('inmenu')&&$('menu').dataset.screen==='home'); // en la gran noche hay otro público; en la portada, nadie
  if(c&&!(S.court==='party'))c.update(performance.now()/1000,S.state==='point'&&!paused||!!cine&&cine.type==='end');
  if(S.court==='party'&&partyFx)partyFx.update(performance.now()/1000);
  if(hallDeco){hallDeco.visible=!!(story&&story.c2&&window.C2&&C2.junior());if(window.hallAros)hallAros.visible=!hallDeco.visible} // pabellón senior: paredes limpias y canastas
  if(S.court==='hall'&&scoreboard){const key=scoreboard.state();if(scoreboard.key!==key){scoreboard.key=key;scoreboard.draw()}}
}
/* ---------- pabellón ---------- */
/* canasta de pared plegable, sacada, con tablero de madera. dz: hacia dónde mira (+1 o -1 en z) */
function canasta(x,zw,dz){
  const P=(w,h,d,c,px,py,f)=>mesh(box(w,h,d),c,x+px,py,zw+dz*f,scene,false),R=(a,b,r,c)=>rod([x+a[0],a[1],zw+dz*a[2]],[x+b[0],b[1],zw+dz*b[2]],r,c),M=0x6b737e;
  for(const u of[-.45,.45]){P(.09,1.1,.05,M,u,3.15,.04);R([u,3.55,.05],[u,3.4,.6],.028,M);R([u,2.75,.05],[u,2.95,.6],.028,M);R([u,2.75,.05],[u*.6,3.4,.6],.022,M)}
  P(1.3,.86,.05,0xf7f8fa,0,3.18,.64).material=new THREE.MeshBasicMaterial({color:0xf1f3f6}); // sin sombreado, para que se vea blanco de verdad
 for(const[w,h,px,py]of[[1.3,.04,0,3.59],[1.3,.04,0,2.77],[.04,.86,-.63,3.18],[.04,.86,.63,3.18],[.46,.03,0,3.22],[.03,.34,-.22,3.05],[.03,.34,.22,3.05]])P(w,h,.012,0x2f3947,px,py,.672); // tablero blanco con las líneas oscuras
  aroCanasta(x,2.88,zw+dz*.67,dz,.19);
}
function aroCanasta(x,y,zb,dz,r){
  const aro=mesh(new THREE.TorusGeometry(r,.02,8,24),0xee6a1c,x,y,zb+dz*(r+.07),scene,false);aro.rotation.x=Math.PI/2;
  rod([x,y,zb],[x,y,zb+dz*.08],.03,0xee6a1c);
  const t=texture(128,64,g=>{g.strokeStyle='#ffffff';g.lineWidth=2.5;for(let i=-64;i<192;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}});
  const red=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.62,.32,16,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false}));red.position.set(x,y-.17,zb+dz*(r+.07));scene.add(red);
}
/* canasta portátil grande, con ruedas y tablero de cristal, mirando a la pista */
function canastaMovil(x,zw){
  const P=(w,h,d,c,px,py,f)=>mesh(box(w,h,d),c,x+px,py,zw+f,scene,false),R=(a,b,r,c)=>rod([x+a[0],a[1],zw+a[2]],[x+b[0],b[1],zw+b[2]],r,c),AZ=0x1d4e9e,NE=0x1c222c,BL=0xf6f8fa;
  P(1.15,.42,1.5,AZ,0,.4,.95);P(1.2,.62,.28,0x163d7d,0,.5,1.72);P(.9,.28,.5,NE,0,.72,.5); // base con contrapesos y protector
  for(const u of[-.6,.6])for(const f of[.45,1.5]){const w=mesh(new THREE.CylinderGeometry(.17,.17,.14,16),NE,x+u,.17,zw+f,scene,false);w.rotation.z=Math.PI/2}
  for(const u of[-.24,.24]){R([u,.6,.55],[u,2.55,1.25],.075,NE);R([u,2.55,1.25],[u,3.35,2.05],.055,NE);R([u,.6,1.35],[u,2.2,1.12],.04,0x8d96a3)}
  P(.42,1.2,.2,AZ,0,1.75,1.0);
  const cristal=new THREE.Mesh(new THREE.BoxGeometry(2.1,1.25,.04),new THREE.MeshBasicMaterial({color:0xcfeeff,transparent:true,opacity:.3,depthWrite:false}));cristal.position.set(x,3.45,zw+2.12);scene.add(cristal);
  for(const[w,h,px,py]of[[2.14,.07,0,4.08],[2.14,.1,0,2.82],[.07,1.3,-1.06,3.45],[.07,1.3,1.06,3.45],[.66,.045,0,3.6],[.045,.48,-.31,3.39],[.045,.48,.31,3.39]])P(w,h,.06,BL,px,py,2.14);
  aroCanasta(x,3.17,zw+2.17,1,.24);
}
function buildHall(bare){
  const flat=(w,d,m,y)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.y=y;o.receiveShadow=true;scene.add(o)};
  const lam=map=>new THREE.MeshLambertMaterial({map});
  flat(24.4,26,new THREE.MeshLambertMaterial({color:0x3f87a3}),-.012);{const o=scene.children[scene.children.length-1];o.position.z=2} // el mismo suelo en todo el pabellón
  { const m=80,GL=9.35,SL=5.55,PW=1.55,AR=3.6; // líneas de fútbol sala: van por debajo de la pista de vóley, que las tapa
    const lines=texture(21*m,19*m,g=>{const X=x=>(x+10.5)*m,Z=z=>(z+9.5)*m,seg=(a,b,c,d)=>{g.beginPath();g.moveTo(X(a),Z(b));g.lineTo(X(c),Z(d));g.stroke()},
        arc=(x,z,r,a,b)=>{g.beginPath();g.arc(X(x),Z(z),r*m,a,b);g.stroke()},dot=(x,z)=>{g.beginPath();g.arc(X(x),Z(z),.09*m,0,7);g.fill()},Q=Math.PI/2;
      g.strokeStyle=g.fillStyle='#f4f6f8';g.lineWidth=.08*m;
      g.strokeRect(X(-GL),Z(-SL),2*GL*m,2*SL*m);seg(0,-SL,0,SL);arc(0,0,1.8,0,7);
      for(const k of[-1,1]){const x=k*GL,face=k<0?0:2*Q; // área: un cuarto de círculo desde cada poste y una recta
        arc(x,-PW,AR,k<0?-Q:2*Q,k<0?0:3*Q);arc(x,PW,AR,k<0?0:Q,k<0?Q:2*Q);seg(x-k*AR,-PW,x-k*AR,PW);
        dot(x-k*AR,0);dot(k*(GL-5.6),0);
        for(const j of[-1,1])arc(x,j*SL,.3,Math.atan2(-j,0)+(k*j>0?-Q:0),Math.atan2(-j,0)+(k*j>0?0:Q))}});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(21,19),new THREE.MeshLambertMaterial({map:lines,transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=-.006;o.receiveShadow=true;scene.add(o) }
  const M=100,X=x=>(x+5.1)*M,Z=z=>(z+4)*M;
  flat(10.2,8,lam(texture(1020,800,(g,w,h)=>{ // la pista, marcada sobre ese suelo
    g.fillStyle='#3f87a3';g.fillRect(0,0,w,h);
    if(!bare){g.fillStyle='#e8803a';g.fillRect(X(-HX),Z(-HZ),2*HX*M,2*HZ*M)}
    g.fillStyle=bare?'#3f87a3':'#f09448';for(const k of[-1,1])g.fillRect(X(k<0?-1.67:0),Z(-HZ),1.67*M,2*HZ*M);
    g.strokeStyle='#f4f6f8';g.lineWidth=8;for(const k of[-1,1]){g.beginPath();g.moveTo(X(0),Z(k*HZ));g.lineTo(X(0),Z(k*4));g.stroke()} // la línea central de fútbol sala llega hasta la banda, a la altura de la de vóley
    g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(X(-HX),Z(-HZ),2*HX*M,2*HZ*M);
    for(const x of[-1.67,0,1.67]){g.beginPath();g.moveTo(X(x),Z(-HZ));g.lineTo(X(x),Z(HZ));g.stroke()}
    g.setLineDash([20,16]);for(const x of[-1.67,1.67])for(const k of[-1,1]){g.beginPath();g.moveTo(X(x),Z(k*HZ));g.lineTo(X(x),Z(k*(HZ+1.1)));g.stroke()}
  })),0);
  // es un pabellón multideporte: encima de todo van las dos pistas de entrenamiento, atravesadas, en verde oscuro
  { const W=13.2,L=10.2,o=new THREE.Mesh(new THREE.PlaneGeometry(W,L),new THREE.MeshLambertMaterial({alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:texture(W*M,L*M,(g,w,h)=>{
      const x=v=>(v+W/2)*M,z=v=>(v+L/2)*M;g.strokeStyle='#0b4526';g.lineWidth=7;
      for(const c of[-3.7,3.7]){g.strokeRect(x(c-HZ),z(-HX),2*HZ*M,2*HX*M);for(const d of[-1.67,0,1.67]){g.beginPath();g.moveTo(x(c-HZ),z(d));g.lineTo(x(c+HZ),z(d));g.stroke()}}
      if(!bare)g.clearRect(x(-HX-.04),z(-HZ-.04),(2*HX+.08)*M,(2*HZ+.08)*M); // la pista naranja va puesta encima y tapa esas marcas
    })}));
    o.rotation.x=-Math.PI/2;o.position.y=.004;o.receiveShadow=true;scene.add(o); }
  // paredes cercanas (solo se ven por dentro, así que no tapan la cámara)
  const sheet=(w,h,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o};
  const wall=lam(texture(2048,760,(g,w,h)=>{ // 100 puntos por metro
    const Y=m=>h-m*100;g.fillStyle='#e2cca2';g.fillRect(0,0,w,h); // el mortero
    for(let r=0,y=h-12;y>Y(4.75)-12;r++,y-=12){const band=r%8===7;
      for(let x=-(r%2)*15;x<w;x+=30){const n=Math.abs((x*13+r*47+((x*r)>>3))%5);
        g.fillStyle=band?['#bd8a52','#b5824c','#c2905a'][n%3]:['#d9ae74','#d3a66c','#dfb67e','#cfa268','#d7aa70'][n];g.fillRect(x+1,y+1,28,10)}}
    g.fillStyle='#9a9fa8';g.fillRect(0,Y(4.85),w,10);
    g.fillStyle='#eef7ff';g.fillRect(0,Y(5.45),w,Y(4.85)-Y(5.45)); // ventanal corrido
    for(let x=0;x<w;x+=58){g.fillStyle='#8d949e';g.fillRect(x,Y(5.45),5,60)}
    g.fillStyle='#8f969f';g.fillRect(0,0,w,Y(5.45)); // la cubierta
    g.strokeStyle='#3d424b';g.lineWidth=9;g.beginPath();g.moveTo(0,Y(5.5));g.lineTo(w,Y(5.5));g.moveTo(0,Y(6.6));g.lineTo(w,Y(6.6));
    for(let x=0;x<w;x+=170){g.moveTo(x,Y(5.5));g.lineTo(x+85,Y(6.6));g.lineTo(x+170,Y(5.5));g.moveTo(x,Y(5.5));g.lineTo(x,0)}g.stroke();
    g.fillStyle='#fffdf0';for(let x=85;x<w;x+=340){g.beginPath();g.arc(x,Y(6.05),13,0,7);g.fill()}
  }));
  wall.emissive.setHex(0x2b2924); // el ladrillo de verdad es claro y la luz de lado lo apagaba
  const H=Math.PI/2,W=12,N=-10.6,S0=8.2,DZ=N+8.52; // DZ: la grada va pegada a la pared // pabellón más largo y con la pista centrada entre la grada y la otra pared
  sheet(2*W,7.6,wall,0,3.8,N);sheet(2*W,7.6,wall,0,3.8,S0,Math.PI);
  sheet(S0-N,7.6,wall,-W,3.8,(N+S0)/2,H);sheet(S0-N,7.6,wall,W,3.8,(N+S0)/2,-H);
  const panel=(W,H,paint)=>new THREE.MeshBasicMaterial({transparent:true,map:texture(W,H,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';paint(g,w,h)})});
  const frame=(g,w,h,top,bottom,edge)=>{const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,top);f.addColorStop(1,bottom);g.fillStyle=f;g.fillRect(0,0,w,h);
    g.strokeStyle=edge;g.lineWidth=12;g.strokeRect(10,10,w-20,h-20);g.strokeStyle='#ffffff55';g.lineWidth=3;g.strokeRect(24,24,w-48,h-48)};
  const word=(g,t,x,y,size,fill,edge='#0b1020',max)=>{g.font=`italic 900 ${size}px system-ui,Arial`;g.lineWidth=size*.16;g.strokeStyle=edge;g.strokeText(t,x,y,max);g.fillStyle=fill;g.fillText(t,x,y,max)};
  const ball=(g,x,y,r)=>{g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#ffd21a';g.fill();g.clip();g.strokeStyle='#17439c';g.lineWidth=r*.3;
    for(const[dx,dy]of[[-1.1,-.5],[1.1,-.1],[-.2,1.3]]){g.beginPath();g.arc(x+dx*r,y+dy*r,r*1.05,0,7);g.stroke()}g.restore();
    g.beginPath();g.arc(x,y,r,0,7);g.strokeStyle='#0b1020';g.lineWidth=r*.1;g.stroke()};
  const stars=(g,x,y,n,c)=>{g.fillStyle=c;g.font='34px system-ui';g.fillText('★'.repeat(n),x,y)};
  const club=panel(640,320,(g,w,h)=>{frame(g,w,h,'#22222a','#0a0a0d','#d4252f'); // escudo del club
    g.beginPath();g.moveTo(60,60);g.lineTo(220,60);g.lineTo(220,170);g.quadraticCurveTo(210,245,140,275);g.quadraticCurveTo(70,245,60,170);g.closePath();
    g.fillStyle='#d4252f';g.fill();g.save();g.clip();g.fillStyle='#101014';g.fillRect(140,50,90,240);g.restore();g.strokeStyle='#fff';g.lineWidth=8;g.stroke();ball(g,140,150,54);stars(g,140,88,3,'#ffffff');
    word(g,'KBZO',430,115,120,'#ffffff','#0b1020',340);word(g,'CLUB VÓLEY',430,205,52,'#ff3b46','#0b1020',340);word(g,'CABEZO DE TORRES',430,265,34,'#ffffff','#0b1020',340)});
  const logo=panel(640,320,(g,w,h)=>{frame(g,w,h,'#2a63b8','#10213f','#ffffff');
    g.fillStyle='#ffc933';for(let i=0;i<3;i++)g.fillRect(40,88+i*34,90-i*22,14);
    ball(g,175,120,72);word(g,'VOLLEY',430,90,104,'#ffffff','#0b1020',350);word(g,'PARK',430,185,118,'#ffc933','#0b1020',350);
    g.fillStyle='#d4252f';g.fillRect(40,245,560,44);word(g,'TORNEO DEL PARQUE · 2 CONTRA 2',320,268,30,'#ffffff','#0b1020',540)});
  const kebab=panel(640,320,(g,w,h)=>{frame(g,w,h,'#a3241c','#5e100c','#ffd34d');
    g.fillStyle='#c9ccd1';g.fillRect(122,40,10,240);g.fillRect(84,262,86,16); // el asador
    for(const[y,r]of[[70,34],[100,48],[134,58],[170,56],[204,46],[232,32]]){g.beginPath();g.ellipse(127,y,r,22,0,0,7);g.fillStyle=y%3?'#b5652d':'#9a4f24';g.fill();g.strokeStyle='#6b3214';g.lineWidth=4;g.stroke()}
    word(g,'KING',420,85,92,'#ffd34d','#3a0806',350);word(g,'KEBAB',420,178,104,'#ffffff','#3a0806',350);
    g.fillStyle='#ffd34d';g.fillRect(240,238,360,48);word(g,'EL TERCER TIEMPO',420,263,34,'#5e100c','#ffd34d',340)});
  const sala=scene;if(!bare){hallDeco=new THREE.Group();sala.add(hallDeco);scene=hallDeco}
  if(!bare){sheet(2.7,1.35,club,-7.65,3.85,N+.05);sheet(3.1,1.55,logo,-4.5,3.82,N+.05);sheet(2.7,1.35,kebab,8.6,3.85,N+.05);
  const flags=panel(2048,128,(g,w)=>{g.strokeStyle='#f4efe2';g.lineWidth=5;g.beginPath();g.moveTo(0,12);g.lineTo(w,12);g.stroke(); // banderines
    for(let i=0;i<32;i++){g.fillStyle=['#2a63b8','#ffc933','#d4252f','#f4efe2'][i%4];g.beginPath();g.moveTo(i*64+6,14);g.lineTo(i*64+58,14);g.lineTo(i*64+32,108);g.fill()}});
  sheet(S0-N,.55,flags,-W+.08,5.15,(N+S0)/2,H);sheet(S0-N,.55,flags,W-.08,5.15,(N+S0)/2,-H);
  }
  scene=sala;
  const netting=new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,map:texture(256,256,(g,w,h)=>{g.strokeStyle='#ffffffb0';g.lineWidth=2;g.beginPath();for(let i=8;i<w;i+=20){g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i)}g.stroke()})});
  const fondos={};if(!bare)hallEnds=fondos;
  for(const k of[-1,1]){const room=scene,end=fondos[k]=new THREE.Group();scene=end; // cada fondo aparte, para poder ocultarlo
    const front=k*(W-2.65),back=k*(W-1.8),mid=(front+back)/2,D=Math.abs(back-front),GW=1.55,GH=2.05;
    // portería de fútbol sala, casi pegada a la pared, con palos a franjas
    for(const z of[-GW,GW]){for(let i=0;i<6;i++)rod([front,i*GH/6,z],[front,(i+1)*GH/6,z],.055,i%2?0xf4f6f8:0xd4252f);
      rod([back,0,z],[back,GH*.75,z],.03,0xc9ced6);rod([front,GH,z],[back,GH*.75,z],.03,0xc9ced6);rod([front,.03,z],[back,.03,z],.03,0xc9ced6)}
    for(let i=0;i<10;i++)rod([front,GH,-GW+i*GW/5],[front,GH,-GW+(i+1)*GW/5],.055,i%2?0xf4f6f8:0xd4252f);
    rod([back,GH*.75,-GW],[back,GH*.75,GW],.03,0xc9ced6);rod([back,.03,-GW],[back,.03,GW],.03,0xc9ced6);
    sheet(2*GW,GH*.75,netting,back,GH*.375,0,-k*H);
    sheet(2*GW,Math.hypot(D,GH*.25),netting,mid,GH*.875,0,0).rotation.set(-Math.PI/2,-k*Math.atan2(GH*.25,D),H,'YXZ');
    for(const z of[-GW,GW])sheet(D,GH*.75,netting,mid,GH*.375,z);
    // puerta doble de metal, en el fondo, junto a la grada (se queda siempre: no se oculta con la portería)
    scene=room;const x=k*(W-.04),Z=-6.9,part=(w,h,d,c,y,z,dx=0)=>mesh(box(w,h,d),c,x-k*dx,y,Z+z,scene,false);
    part(.06,2.42,2.06,0x4a515c,1.21,0);
    for(const u of[-1,1]){part(.05,2.26,.9,0x8d96a3,1.13,u*.47,.04);part(.02,.5,.34,0x2b313b,1.7,u*.47,.07);
      part(.05,.07,.18,0xd9dee5,1.05,u*.25,.09);part(.02,.26,.74,0x767f8c,.2,u*.47,.07)}
    scene=end; // la red alta de detrás de la portería, del techo al suelo
    const red=texture(64,64,g=>{g.strokeStyle='#ffffff';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke()});red.wrapS=red.wrapT=THREE.RepeatWrapping;red.anisotropy=8;
    const RZ=-4.85,RS=S0-1,LG=RS-RZ;red.repeat.set(LG/.14,7.3/.22); // rombos pequeños y alargados; a 1 m de las puertas de emergencia y de la pared de la garita
    const caida=sheet(LG,7.3,new THREE.MeshBasicMaterial({map:red,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),k*(W-1),3.65,(RZ+RS)/2,H),tela=new THREE.PlaneGeometry(LG,7.3,80,12),tp=tela.attributes.position;
    for(let n=0;n<tp.count;n++)tp.setZ(n,Math.sin(tp.getX(n)*5.2)*.07*(1-(tp.getY(n)/7.3+.5)*.7));caida.geometry=tela; // cuelga suelta, con un poco de vuelo abajo
    rod([k*(W-1),7.3,RZ],[k*(W-1),7.3,RS],.03,0x8d96a3); // el cable del que cuelga
    if(k>0)for(let n=0;n<4;n++){const zc=2.5+n*1.05,px=W-.1; // espalderas, a la derecha de la portería rival
      for(const u of[-.45,.45])mesh(box(.12,2.3,.09),0xb07c42,px,1.17,zc+u,scene,false);
      for(let r=0;r<11;r++)rod([px-.07,.28+r*.19,zc-.45],[px-.07,.28+r*.19,zc+.45],.027,0xd9a865)}
    compactPark(end);scene=room;scene.add(end) }
  // una sola grada, en medio lateral (pasa un poco de la línea central): estructura metálica abierta con asientos rojos, como la del pabellón
  { const M=0xb4bbc4,D=0x6b737e,part=(w,h,d,c,x,y,z)=>mesh(box(w,h,d),c,x,y,z+DZ,scene,false),bar=(a,b,r,c)=>rod([a[0],a[1],a[2]+DZ],[b[0],b[1],b[2]+DZ],r,c),XS=[-6.5,-4.6,-2.7,-.8,1.1];
    for(let n=0;n<3;n++){const h=.42*(n+1),z=-6.1-n*.95;
      for(const d of[.42,.24,.06])part(7.7,.04,.14,M,-2.7,h-.02,z+d); // la pasarela, de lamas
      part(7.7,.07,.05,D,-2.7,h-.05,z+.5);part(7.7,.07,.05,D,-2.7,h-.05,z-.32); // travesaños
      for(const x of XS){part(.07,h,.07,D,x,h/2,z+.46);part(.07,h,.07,D,x,h/2,z-.32);part(.3,.03,.16,D,x,.015,z+.46)}
      for(let x=-6;x<=.75;x+=.75){part(.1,.1,.12,D,x,h+.03,z-.14);
        part(.6,.07,.44,0xd22a30,x,h+.085,z-.12);part(.6,.36,.07,0xb71f27,x,h+.3,z-.37);part(.5,.05,.075,0xe0474c,x,h+.47,z-.37)}}
    for(let i=0;i<XS.length-1;i++){const u=i%2?1:0;bar([XS[i+u],.02,-8.32],[XS[i+1-u],1.2,-8.32],.025,D)} // arriostrado de atrás
    for(const x of XS)bar([x,1.26,-8.42],[x,2.15,-8.42],.03,M);
    for(const y of[1.75,2.15])bar([-6.5,y,-8.42],[1.1,y,-8.42],.03,M); // barandilla de atrás
    for(const x of[-6.58,1.18]){for(let n=0;n<3;n++)bar([x,0,-5.64-n*.95],[x,.42*(n+1)+.72,-5.64-n*.95],.035,M);
      bar([x,1.14,-5.64],[x,1.98,-7.54],.035,M);bar([x,.02,-5.64],[x,1.2,-8.32],.025,D);bar([x,1.98,-7.54],[x,2.15,-8.42],.035,M)} }
  if(!bare){ scene=hallDeco; // marcador
  const board=texture(768,400,()=>{}),cv=board.image;
  scoreboard={key:'',state:()=>[S.score,S.serving,S.server,names,target].join(),draw(){const g=cv.getContext('2d'),over=Math.max(...S.score)>=target-1&&S.score[0]!==S.score[1];
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3a3f4c';g.fillRect(0,0,768,400);g.fillStyle='#0b0e16';g.fillRect(14,14,740,372);
    g.fillStyle='#d4252f';g.fillRect(14,14,740,52);g.fillStyle='#0b0b0e';g.fillRect(14,58,740,8);g.fillStyle='#fff';g.font='900 32px system-ui';g.fillText('PABELLÓN CABEZO DE TORRES · KBZO',384,38,720);
    [0,1].forEach(t=>{const x=t?392:22;
      g.fillStyle=t?'#c3202c':'#1a5fd0';g.fillRect(x,76,354,58);g.fillStyle='#fff';g.font='900 30px system-ui';g.fillText(names[t*2]+' · '+names[t*2+1],x+177,106,330);
      g.fillStyle='#161b28';g.fillRect(x+57,146,240,160);g.font='900 150px ui-monospace,Menlo,monospace';
      g.fillStyle='#ffffff10';g.fillText('88',x+177,232);g.fillStyle=t?'#ff5a63':'#5b9bff';g.fillText(String(S.score[t]).padStart(2,'0'),x+177,232);
      if(S.serving===t){const bx=t?x+326:x+28;g.beginPath();g.arc(bx,226,20,0,7);g.fillStyle='#ffd21a';g.fill();g.strokeStyle='#17439c';g.lineWidth=5;g.stroke();
        g.fillStyle='#ffd21a';g.font='900 20px system-ui';g.fillText('SAQUE',bx,264)}});
    g.fillStyle=over?'#d4252f':'#161b28';g.fillRect(22,320,724,56);g.fillStyle='#fff';g.font='900 30px system-ui';
    g.fillText(over?'¡PUNTO DE PARTIDO!':'A '+target+' PUNTOS · SACA '+names[S.serving*2+S.server[S.serving]].toUpperCase(),384,350,700);
    board.needsUpdate=true}};
  sheet(3.6,1.88,new THREE.MeshBasicMaterial({map:board}),4.95,3.82,N+.06);scene=sala}
  // la otra mitad de la grada queda libre, con dos banquillos largos de madera (cuatro tablones, patas blancas) pegados a la pared
  for(const x of[4.75,6.85]){const z=N+.5; // cortos: cada uno la mitad de un tramo
    for(let i=0;i<4;i++)mesh(box(1.9,.06,.13),i%2?0xb98a52:0xc6975e,x,.47,z-.22+i*.15,scene,false);
    for(const dx of[-.84,.84]){for(const dz of[-.22,.22])mesh(box(.08,.44,.08),0xf4f5f7,x+dx,.22,z+dz,scene,false);mesh(box(.08,.05,.52),0xf4f5f7,x+dx,.42,z,scene,false)}}
  // cortina divisoria recogida: una sola tela con pliegues, del techo al suelo, entre la grada y los banquillos
  { const AN=1.35,AL=7.62,g=new THREE.PlaneGeometry(AN,AL,64,24),p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){const u=p.getX(i)/AN+.5,v=p.getY(i)/AL+.5,ola=Math.sin(u*Math.PI*11);
      p.setZ(i,ola*(.15+.04*Math.sin(v*7+u*9))+.08*Math.sin(u*Math.PI));
      p.setX(i,(u-.5)*AN*(1-.1*Math.sin(v*Math.PI)));const k=.78+.22*ola;col.push(.1*k,.34*k,.68*k)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const o=new THREE.Mesh(g,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x06162e,shininess:6,specular:0x111a2a}));o.position.set(2.05,AL/2+.02,N+.4);scene.add(o) }
  { const sur=new THREE.Group(),room=scene;scene=sur;const z=S0,part=(w,h,d,c,x,y,dz)=>mesh(box(w,h,d),c,x,y,z-dz,scene,false);
    // dos accesos de metal con ojo de buey, uno a la altura de cada campo lateral
    const ojo=new THREE.MeshBasicMaterial({color:0x22384a}),aro=new THREE.MeshBasicMaterial({color:0xd9dee5});
    for(const x of[-6.8,6.8]){part(.26,2.18,.06,0x4a515c,x,1.09,.04); // dos puertas independientes, con un pilar a ras y a su misma altura
      for(const u of[-1,1]){const c=x+u*.57;part(.9,2.18,.06,0x4a515c,c,1.09,.04);part(.8,2.04,.05,0x8d96a3,c,1.02,.09);
        sheet(.01,.01,ojo,c,1.42,z-.125,Math.PI).geometry=new THREE.CircleGeometry(.19,24);
        sheet(.01,.01,aro,c,1.42,z-.128,Math.PI).geometry=new THREE.RingGeometry(.18,.24,24);
        part(.06,.06,.05,0xd9dee5,c-u*.26,.92,.13);part(.64,.2,.02,0x767f8c,c,.18,.125)}}
    // portón del material de vóley (se levanta a mano, con el agarrador abajo)
    part(2.6,2.75,.06,0x5b626d,-9.6,1.375,.04);for(let i=0;i<11;i++)part(2.4,.225,.06,i%2?0xaab2bc:0x98a1ac,-9.6,.13+i*.235,.09);
    part(.36,.09,.08,0x2b313b,-9.6,.36,.15);
    // garita del conserje, a ras de pared: cristalera con lo de dentro detrás y puerta doble de cristal
    const AN=3.3,M=0x59616d;
    const dentro=texture(660,520,(g,w,h)=>{const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#fff1c9');f.addColorStop(1,'#b59a6c');g.fillStyle=f;g.fillRect(0,0,w,h);
      g.fillStyle='#8a6a44';g.fillRect(30,330,270,26);g.fillRect(45,356,16,130);g.fillRect(270,356,16,130);g.fillStyle='#1c222c';g.fillRect(80,245,110,75);g.fillRect(126,320,18,12);
      g.fillStyle='#2b313b';g.fillRect(430,250,90,130);g.fillRect(420,370,120,30);g.fillRect(470,400,12,80);g.fillStyle='#c94b3c';g.fillRect(560,120,60,80);g.fillStyle='#f4f6f8';g.fillRect(60,90,120,90);g.fillStyle='#57606e';for(let i=0;i<4;i++)g.fillRect(72,106+i*18,96,6)});
    sheet(AN,2.6,new THREE.MeshBasicMaterial({map:dentro}),0,1.3,z-.03,Math.PI);
    const cristal=new THREE.MeshBasicMaterial({color:0x9fd4ee,transparent:true,opacity:.22,depthWrite:false});sheet(AN,1.75,cristal,0,1.74,z-.05,Math.PI);
    for(const x of[-AN/2,-.8,0,.8,AN/2])part(.08,2.6,.06,M,x,1.3,.08);
    for(const u of[-1,1]){part(.8,.85,.05,0xcfc9bb,u*.4,.43,.07);part(.8,.07,.07,M,u*.4,.88,.09); // cristaleras en medio
      part(.8,.09,.06,M,u*1.23,.06,.09);part(.04,.36,.05,0xe9edf2,u*.93,1.15,.12)} // y una puerta de cristal en cada extremo
    part(AN+.1,.12,.12,0xe8e4d8,0,2.64,.07);part(AN,.1,.07,M,0,2.52,.09);
    // el marcador oficial del Cabezo: grande, negro y apagado (solo de adorno)
    const mk=texture(1024,440,(g,w,h)=>{g.fillStyle='#07080b';g.fillRect(0,0,w,h);g.strokeStyle='#2c313c';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);
      g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e9edf2';g.font='800 52px system-ui,Arial';g.fillText('LOCAL',220,80);g.fillText('VISITANTE',804,80);g.fillText('SET',512,250);
      g.font='900 170px ui-monospace,Menlo,monospace';g.fillStyle='#5c1a1e';g.fillText('00',220,230);g.fillText('00',804,230);g.font='900 80px ui-monospace,Menlo,monospace';g.fillStyle='#5a4a14';g.fillText('00:00',512,110);g.fillText('1',512,335);
      g.fillStyle='#1c222c';for(let i=0;i<3;i++){g.beginPath();g.arc(150+i*70,370,18,0,7);g.arc(734+i*70,370,18,0,7);g.fill()}});
    sheet(3.8,1.63,new THREE.MeshBasicMaterial({map:mk}),0,3.95,z-.06,Math.PI);
    for(const x of[-4,4])canasta(x,z,-1); // dos canastas de pared, una a cada lado de la garita
    compactPark(sur);scene=room;scene.add(sur);if(bare)window.hallSur=sur;else window.salaSur=sur }
  // las canastas del fondo: una de pared sobre los banquillos y las dos portátiles en las esquinas
  { const g=new THREE.Group(),room=scene;scene=g;canasta(5.8,N,1);compactPark(g);for(const x of[-9.15,9.15]){const h=new THREE.Group();scene=h;canastaMovil(0,0);compactPark(h);h.position.set(x,0,N);h.scale.setScalar(1.18);scene=g;g.add(h)}scene=room;scene.add(g);if(!bare)window.hallAros=g }
  // lámparas cálidas
  const glow=new THREE.MeshBasicMaterial({color:0xffdf9e});
  for(const x of[-8.2,-3.4,3.4,8.2])sheet(1.3,.3,glow,x,5.6,N+.06);
  for(const z of[-5,3]){sheet(1.3,.3,glow,-W+.06,5.4,z,H);sheet(1.3,.3,glow,W-.06,5.4,z,-H)}
}
/* ---------- público del pabellón: los mismos personajes, con la camiseta de su equipo ---------- */
function bake(kk){ // congela al personaje en su postura: una geometría por material
  kk.model.updateMatrixWorld(true);
  const bins=new Map(),v=new THREE.Vector3();
  const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
  kk.model.traverse(o=>{if(!o.isMesh||!seen(o))return;
    let g=o.geometry.clone();const pos=g.attributes.position,out=new Float32Array(pos.count*3);
    if(o.isSkinnedMesh)o.skeleton.update();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);if(o.isSkinnedMesh)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);out.set([v.x,v.y,v.z],i*3)}
    g.setAttribute('position',new THREE.BufferAttribute(out,3));g.computeVertexNormals();if(g.index)g=g.toNonIndexed();
    if(!bins.has(o.material))bins.set(o.material,[]);bins.get(o.material).push(g)});
  return[...bins].map(([m,list])=>{const geo=new THREE.BufferGeometry();
    for(const name of m.map?['position','normal','uv']:['position','normal','color']){const size=list[0].attributes[name].itemSize,all=new Float32Array(list.reduce((n,g)=>n+g.attributes[name].count*size,0));
      let at=0;for(const g of list){const a=g.attributes[name];for(let i=0;i<a.count;i++){all[at++]=a.getX(i);all[at++]=a.getY(i);if(size>2)all[at++]=a.getZ(i)}}
      geo.setAttribute(name,new THREE.BufferAttribute(all,size))}
    const mm=m.clone();mm.skinning=false;return{geo,m:mm}});
}
function fanPose(kk,sit,up,hold){
  const B=kk.bones,aim=(a,b,x,y,z)=>point3(B[a],B[b],new THREE.Vector3(x,y,z).normalize());
  for(const[s,k]of[['l',1],['r',-1]]){
    if(sit&&!up){aim('upperleg'+s,'lowerleg'+s,k*.12,-.12,1);aim('lowerleg'+s,'foot'+s,0,-1,.05)}
    if(up){aim('upperarm'+s,'lowerarm'+s,k*.55,.8,0);aim('lowerarm'+s,'wrist'+s,k*.2,1,.1)}
    else if(sit){aim('upperarm'+s,'lowerarm'+s,k*.4,-.9,.2);aim('lowerarm'+s,'wrist'+s,-k*.15,-.35,.9)}
    else{aim('upperarm'+s,'lowerarm'+s,k*.45,-1,.05);aim('lowerarm'+s,'wrist'+s,k*.3,-1,.15)}
    if(hold&&s==='r'){aim('upperarm'+s,'lowerarm'+s,k*.95,-.55,.35);aim('lowerarm'+s,'wrist'+s,k*.35,.75,.55)} // sujeta el paraguas
  }
}
// ropa del público: nunca roja ni azul, para que no se confunda con los equipos; sin Peras, que canta demasiado
const FANWEAR=[['#3f8f55','#2b2f36','#e8e8e2','#f0f0ec'],['#d2a02a','#3b3a33','#2b2b28','#e8e4d8'],['#e9e6de','#4a4e57','#6a6f78','#3a3d44'],
  ['#8d929b','#23262d','#f0f0ec','#f0f0ec'],['#2d3038','#57534c','#c9c9c4','#d8d8d2'],['#8b5fb8','#2a2833','#eee8f4','#eee8f4'],
  ['#e07d33','#33363d','#fff2e0','#e8e4d8'],['#2f9089','#2c2f35','#e4f2ef','#f0f0ec'],['#c9789a','#3a3640','#fbeef3','#f4f4f0'],['#7c5a43','#2f3138','#e9dccb','#d9d3c5']];
const FANCAST=[1,2,3,6];
function flatten(parts){ // todo a color por vértice (también la cara): una sola malla y un solo material
  const list=parts.map(({geo,m})=>{if(!m.map)return geo;
    const img=m.map.image,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);
    const d=g.getImageData(0,0,cv.width,cv.height).data,uv=geo.attributes.uv,col=new Float32Array(uv.count*3),wrap=v=>v-Math.floor(v);
    for(let i=0;i<uv.count;i+=3){ // un color por triángulo, tomado de su centro
      let u=(uv.getX(i)+uv.getX(i+1)+uv.getX(i+2))/3,v=(uv.getY(i)+uv.getY(i+1)+uv.getY(i+2))/3;if(m.map.flipY)v=1-v;
      const k=(Math.min(cv.height-1,wrap(v)*cv.height|0)*cv.width+Math.min(cv.width-1,wrap(u)*cv.width|0))*4;
      for(let j=0;j<3;j++)col.set([d[k]/255,d[k+1]/255,d[k+2]/255],(i+j)*3)}
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));return geo});
  return joinGeo(list);
}
function joinGeo(list){
  const geo=new THREE.BufferGeometry();
  for(const name of['position','normal','color']){const all=new Float32Array(list.reduce((n,g)=>n+g.attributes[name].count*3,0));
    let at=0;for(const g of list){all.set(g.attributes[name].array,at);at+=g.attributes[name].count*3}geo.setAttribute(name,new THREE.BufferAttribute(all,3))}
  return geo;
}
const FANGROUPS=7; // grupitos por equipo: en cada punto se levantan unos u otros
function fanHop(c,t,h,k){ // k: entra suave (0..1)
  const u=(t*(1.15+(c.phase%1)*.35)+c.phase)%1,high=h*(.75+(c.phase*1.7%1)*.5)*k;let y=0,sy=1;
  if(u<.22)sy=1-.035*Math.sin(u/.22*Math.PI/2)*k;
  else if(u<.84){const a=(u-.22)/.62;y=4*a*(1-a)*high;sy=1+(.025*Math.sin(a*Math.PI)-.035*Math.max(0,1-a*5))*k}
  else sy=1-.035*Math.sin((1-u)/.16*Math.PI/2)*k;
  c.cheer.position.y=y;c.cheer.scale.y=sy;
}
function makeFans(spots,wet){
  const group=new THREE.Group(),crews=[],models={};let left=FANCAST.length,was=false,began=0;
  const who=spots.map((s,i)=>FANCAST[(i*3+(i>>2))%FANCAST.length]);
  const marks=['#ff0000','#00ff00','#0000ff','#ffff00'].map(h=>new THREE.Color(h));
  const build=()=>{
    const mat=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),o=new THREE.Object3D(),bins=new Map(),count=[0,0];
    const order=spots.map((s,i)=>i).sort(()=>Math.random()-.5);
    for(const i of order){
      const sp=spots[i],F=models[who[i]],wear=FANWEAR[(i*7+(i>>3))%FANWEAR.length].map(h=>new THREE.Color(h)),
        team=sp.x<0?0:1,key=team+':'+(count[team]++%FANGROUPS); // anima al equipo de su lado
      if(!bins.has(key))bins.set(key,{team,idle:[],cheer:[]});
      for(const cheer of[false,true]){
        const g=F[(cheer?'up':'idle')+(sp.stand?'S':'')].clone();
        o.position.set(sp.x,sp.y+(sp.stand||cheer?0:.13-F.hips),sp.z);o.rotation.set(0,sp.ry+(sp.turn||0),0);o.updateMatrix();g.applyMatrix4(o.matrix);
        const a=g.attributes.color;for(let v=0;v<a.count;v++){const x=a.getX(v),y=a.getY(v),z=a.getZ(v),
          n=marks.findIndex(k=>Math.abs(k.r-x)+Math.abs(k.g-y)+Math.abs(k.b-z)<.01);if(n>=0)a.setXYZ(v,wear[n].r,wear[n].g,wear[n].b)}
        bins.get(key)[cheer?'cheer':'idle'].push(g);
        if(wet)for(const u of TORMENTA.umbrella(F.hand[(cheer?'up':'idle')+(sp.stand?'S':'')],i)){u.applyMatrix4(o.matrix);bins.get(key)[cheer?'cheer':'idle'].push(u)}}
    }
    for(const b of bins.values()){
      const idle=new THREE.Mesh(joinGeo(b.idle),mat),cheer=new THREE.Mesh(joinGeo(b.cheer),mat);cheer.visible=false;group.add(idle,cheer);
      crews.push({team:b.team,idle,cheer,on:false,delay:0,phase:Math.random()*6})}
  };
  FANCAST.forEach(c=>makeModel({c,casual:true,low:true,marks:true},kk=>{
    const F=models[c]={hips:kk.hips,hand:{}},rest=Object.values(kk.bones).map(b=>[b,b.quaternion.clone()]);
    for(const[name,sit,cheer]of[['idle',true,false],['up',true,true],['idleS',false,false],['upS',false,true]]){
      for(const[b,q]of rest)b.quaternion.copy(q);kk.model.updateMatrixWorld(true);
      fanPose(kk,sit,cheer,wet);kk.model.updateMatrixWorld(true);if(wet)F.hand[name]=kk.bones.wristr.getWorldPosition(new THREE.Vector3());F[name]=flatten(bake(kk))}
    if(!--left)build()}));
  return{group,crews,update(t,on){
    if(on&&!was){began=t; // solo celebran los del equipo que puntúa, y no todos a la vez
      for(const c of crews){c.on=false;c.delay=Math.random()*.45}
      const mine=crews.filter(c=>c.team===S.serving).sort(()=>Math.random()-.5);
      mine.slice(0,2+(Math.random()*(mine.length-1)|0)).forEach(c=>c.on=true)}
    was=on;const final=cine&&cine.type==='end'; // al acabar, se levanta todo el mundo
    for(const c of crews){const since=t-began-c.delay,up=on&&(final||c.on)&&since>=0;c.idle.visible=!up;c.cheer.visible=up;
      if(up)fanHop(c,since,.17,Math.min(1,since*3))}}};
}
function hallSpots(){ // una grada acogedora en el lateral; en los fondos no hay nadie
  const out=[];
  for(let n=0;n<3;n++)for(let i=0,x=-5.85+(n%2)*.3;x<=.8;x+=.75,i++)if((i*7+n*4)%9<5)out.push({x,y:.42*(n+1)+.12,z:-6.2-2.08-n*.95,ry:0,turn:((i*3+n)%5-2)*.08});
  return out;
}
function parkSpots(){ // vecinos mirando el partido: de pie tras la valla y sentados en los bancos
  const out=[],st=(x,z,ry)=>out.push({x,y:0,z,ry,stand:true}),sit=(x,z,ry)=>out.push({x,y:.49,z,ry});
  for(const[x,z]of[[-5.3,-6.4],[-4.7,-6.55],[-3.6,-6.35],[4.6,-6.4],[5.2,-6.6],[5.9,-6.3],[-1.2,-6.7]])st(x,z-.75,(x<0?.25:-.25));
  for(const[x,z]of[[7.1,.4],[7.2,1.15],[7.05,-.6]])st(x,z,-Math.PI/2);
  for(const[x,z]of[[-4.95,6.2],[-4.25,6.2],[1.2,6.4]])sit(x,z,Math.PI);
  sit(-7.4,2.1,Math.PI/2);sit(-7.4,2.7,Math.PI/2);sit(7.45,3,-Math.PI/2);sit(2.3,-7.2,0);sit(2.95,-7.2,0);
  return out;
}
// la red cede donde le pega el balón y vuelve rebotando (solo se ve: la física del balón no cambia)
var redMalla=null,redGolpe=null,redVx=0;
function drawRed(){
  const m=redMalla,b=S.b;if(!m)return;const now=performance.now();
  if(S.court==='hall'&&redVx*b.vx<0&&Math.abs(redVx)>1&&Math.abs(b.x)<R+.4&&b.y<BAR+R&&b.y>BAR-NETH&&Math.abs(b.z)<netHalf())
    redGolpe={m,t:now,z:b.z,y:b.y,a:clamp(redVx*.06,-.45,.45)};
  redVx=b.vx;
  const g=redGolpe;if(!g)return;
  const t=(now-g.t)/1000,fin=t>1.3||g.m!==m,pos=m.geometry.attributes.position,W=HZ+.45,k=fin?0:g.a*Math.exp(-3.2*t)*Math.cos(13*t);
  for(let i=0;i<pos.count;i++){const lx=pos.getX(i),y=pos.getY(i)+m.position.y,dz=(-lx-g.z)/.65,dy=(y-g.y)/.45;
    pos.setZ(i,k*Math.exp(-dz*dz-dy*dy)*(1-(lx/W)**2)*(y>BAR-.1?.45:1))} // la cinta de arriba va tensa: cede menos
  pos.needsUpdate=true;if(fin)redGolpe=null;
}
function buildNet(){
  const W=HZ+.45;
  for(const k of[-1,1]){rod([0,0,k*W],[0,BAR+.08,k*W],.06,0x8a93a8);rod([0,0,k*W],[0,Math.min(1.8,BAR-.6),k*W],.15,0x1f66e5);
    for(let i=0;i<8;i++)rod([0,BAR+.04+i*.1,k*HZ],[0,BAR+.14+i*.1,k*HZ],.022,i%2?0xffffff:0xe4343f); // antenas
    mesh(box(.06,NETH,.11),0xffffff,0,BAR+.04-NETH/2,k*HZ).material=new THREE.MeshBasicMaterial({color:0xf4f6f8})} // funda blanca que las sujeta a la red
  const mesh0=texture(1024,160,(g,w,h)=>{
    g.strokeStyle='#14141c';g.lineWidth=3;
    for(let x=0;x<=w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    for(let y=0;y<=h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    g.fillStyle='#fff';g.fillRect(0,0,w,17);g.fillRect(0,h-9,w,9);
  });
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(2*W,NETH,48,10),new THREE.MeshBasicMaterial({map:mesh0,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
  sheet.position.y=BAR+.04-NETH/2;sheet.rotation.y=Math.PI/2;scene.add(sheet);redMalla=sheet;
  // silla del árbitro
  const z=-(HZ+.75);for(const x of[-.3,.3])for(const d of[-.22,.22])rod([x*1.4,0,z+d*1.6],[x,BAR-.7,z+d],.035,0xe8e8ee);
  mesh(box(.75,.08,.6),0x1f66e5,0,BAR-.7,z);
}
function buildSwing(){
  builtBar=BAR;scene.remove(beam);freeModel(beam);beam=new THREE.Group();const old=scene;scene=beam;
  if(S&&S.court==='hall'){buildNet();seats=[];scene=old;scene.add(beam);return}
  for(const z of S&&isOurs(S.court)?[BZ]:[-BZ,BZ]){rod([-.7,0,z],[0,BAR,z],.07,0xc0392b);rod([.7,0,z],[0,BAR,z],.07,0xc0392b)} // en el nuestro, el otro extremo va anclado a la torre
  rod([0,BAR,S&&isOurs(S.court)?-BZ:-BZ-.2],[0,BAR,BZ+.2],.08,0xf1c40f); // en el nuestro termina dentro del poste
  seats=SWZ.map(z=>{const g=new THREE.Group();g.position.set(0,BAR,z);beam.add(g);scene=g;
    for(const d of[-.28,.28])rod([0,0,d],[0,SEAT-BAR,d],.018,0x666666);
    mesh(box(.28,.07,.66),0x1d1d1d,0,SEAT-BAR,0,g);return g});
  scene=old;scene.add(beam);
}
function resize(){if(!net.on&&matchMedia('(orientation:landscape) and (max-height:560px) and (pointer:coarse)').matches&&!paused&&!demo)$('pausebtn').click();renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function placeCamera(){
  const a=camera.aspect,shake=(S.shake||0)*.25*Math.sin(performance.now()/18);
  focus+=(S.b.z*.18-focus)*.05;
  const d=myTeam()?-1:1,k=Math.max(1,.95/a)**.8; // dron detrás de tu pareja
  camera.position.set(d*(-4.9-8.4*k),8*k+shake,focus);camera.lookAt(.3*d,.55,focus);
}
let dizzy=[];
function starTexture(){return texture(64,64,g=>{g.translate(32,33);g.beginPath();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?12:29;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
  g.closePath();g.fillStyle='#ffe23a';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#10131f';g.stroke()})}
function drawDizzy(){
  if(!dizzy.length){const map=starTexture();
    dizzy=[0,1,2,3].map(()=>[0,1,2,3,4].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false,transparent:true}));s.renderOrder=6;scene.add(s);return s}))}
  const t=performance.now()/1000;
  dizzy.forEach((set,i)=>{const on=downed(i),m=men[i],head=on&&(m.kk?m.kk.bones.head:m.head);
    if(on){head.updateWorldMatrix(true,false);head.getWorldPosition(va)}
    set.forEach((s,n)=>{s.visible=on;if(!on)return;const a=t*4.2+n*Math.PI*.4;
      s.position.set(va.x+Math.cos(a)*.55,va.y+.62+Math.sin(a*2)*.07,va.z+Math.sin(a)*.34);
      s.scale.setScalar(.3+Math.sin(a)*.05);s.material.rotation=0})})
}
function serveClock(){
  const el=$('serveclock'),on=net.on&&S.state==='serve'&&!S.tut;el.hidden=!on;if(!on)return;
  const left=Math.max(0,Math.ceil(SERVE_TIME-S.clock)),text='⏱ '+left;
  if(el.textContent!==text){el.textContent=text;el.classList.toggle('hurry',left<=3)}
}
// cartel grande del block out; el punto de partido se ve en el marcador
function shout(){$('blockout').hidden=!(S.state==='point'&&S.blockout&&!demo&&!S.tut&&$('menu').style.display==='none')}
function matchPoint(){ // se enciende el número de quien lo tiene
  const on=!demo&&!S.tut&&S.state!=='point'&&S.mp>=0;
  [...$('score').children].forEach((el,k)=>el.classList.toggle('mp',on&&k===S.mp));
}
const enPortada=()=>document.body.classList.contains('inmenu')&&$('menu').dataset.screen==='home'&&!net.on;
function menuView(){ // en los menús solo se ve tu arena vacía: sin partido parado de fondo (salvo en la pausa y el final)
  const on=document.body.classList.contains('inmenu')&&!['pause','end'].includes($('menu').dataset.screen)&&!net.on&&!cine;
  for(const m of men){if(m.tag)m.tag.visible=!on&&(!cine||cine.type==='end'||!!(S.bench&&(m===men[2]||m===men[3])));  // en la celebración final, cada campeón con su nombre
    m.root.visible=!on}
  for(const g of folk)g.visible=!on;ball.visible=ballShadow.visible=!on;ref.g.visible=!on;
  if(!on)return;ring.visible=aim.visible=false;
  droneView(performance.now()/1000);
}
// la portada se ve desde un dron: una vuelta lenta y seguida por ocho puntos de vista, sin cortes
let drone;
function droneView(t){
  if(!drone){const path=l=>new THREE.CatmullRomCurve3(l.map(p=>new THREE.Vector3(...p)),true,'centripetal');
    drone={pos:path([[-18,12,0],[-12,6,9],[-1,8,15],[10,5,9],[15,9,0],[10,11,-10],[0,11,-12],[-11,9,-9]]),
      at:path([[.2,0,0],[-1,.6,0],[0,.5,-1],[1,.8,0],[0,0,0],[0,0,0],[0,.8,1],[0,.3,0]])}}
  const u=t/56%1,v=new THREE.Vector3();drone.pos.getPoint(u,camera.position);drone.at.getPoint(u,v);camera.lookAt(v);
}
// ---------- defensas lanzándose: 0 pancake, 1 plancha a una mano, 2 plancha de antebrazos, 3 caída lateral rodando ----------
const DEF=(()=>{
const mir=a=>a.map(v=>[-v[0],v[1],v[2]]);
const READY_R=[[-.35,-.75,.55],[.05,-.45,.9]];
const P0={w:[0,.6,0],r:[0,0],lean:.35,hl:-.55,nl:.95,hr:-.4,nr:.85,sp:.14,R:READY_R,L:mir(READY_R),g:1,look:0};
const k=(t,o,base=P0)=>({...base,...o,t});
const MOVES=[
 { // pancake: balón muy bajo y cerca
  name:'Pancake',tc:.78,hands:['r'],yaw:0,cam:[-4.2,2.5,2.4],z0:-1.8,
  keys:[k(0,{}),
   k(.3,{w:[0,.5,.25],lean:.55,hl:-1.2,nl:1.5,hr:.35,nr:.6}),
   k(.55,{w:[0,.34,.65],r:[1.0,0],lean:.15,hl:-.3,nl:.9,hr:.25,nr:.3,R:[[-.25,.9,.35],[-.1,1,.1]],L:[[.6,.3,.7],[.1,.7,.7]],g:0}),
   k(.78,{w:[0,.2,.95],r:[1.5,0],lean:0,hl:.1,nl:.25,hr:.15,nr:.5,sp:.2,R:[[-.12,1,.06],[-.05,1,.02]],L:[[.85,.35,.25],[-.2,.55,.75]],look:-.75,g:1}),
   k(1.15,{w:[0,.2,1.2],r:[1.5,0],lean:0,hl:.1,nl:.55,hr:.15,nr:.9,sp:.2,R:[[-.12,1,.06],[-.05,1,.02]],L:[[.85,.35,.25],[-.2,.55,.75]],look:-.8}),
   k(1.65,{w:[0,.34,1.1],r:[.85,0],lean:.2,hl:-1.1,nl:1.9,hr:.1,nr:1.4,R:[[-.4,.1,.9],[0,-.3,.95]],L:[[.4,.1,.9],[0,-.3,.95]],g:0}),
   k(2.2,{w:[0,.6,1.0]}),k(2.6,{w:[0,.6,1.0]})]},
 { // plancha a una mano: balón lejos
  name:'Plancha a una mano',tc:.72,hands:['r'],yaw:0,cam:[-4.3,2.6,2.7],z0:-2.4,
  keys:[k(0,{}),
   k(.25,{w:[0,.46,.15],r:[.35,0],lean:.5,hl:-1.3,nl:1.7,hr:.3,nr:.9,R:[[-.4,-.6,-.6],[-.3,-.8,-.2]],L:[[.4,-.6,-.6],[.3,-.8,-.2]]}),
   k(.48,{w:[0,.72,.75],r:[1.15,.15],lean:-.1,hl:.3,nl:.5,hr:.55,nr:.9,R:[[-.3,.95,.1],[-.15,1,0]],L:[[.8,.3,.4],[.3,.7,.6]],look:-.5,g:0}),
   k(.72,{w:[0,.55,1.45],r:[1.45,.25],lean:-.2,hl:.35,nl:.9,hr:.5,nr:1.3,R:[[-.18,1,.02],[-.1,1,-.1]],L:[[.9,.1,.4],[.2,.5,.85]],look:-.7,g:0}),
   k(1.02,{w:[0,.2,2.0],r:[1.55,0],lean:-.15,hl:.25,nl:1.2,hr:.35,nr:1.6,R:[[-.3,.95,-.05],[-.2,1,0]],L:[[.8,.25,.45],[-.15,.6,.75]],look:-.8}),
   k(1.5,{w:[0,.2,2.3],r:[1.5,0],lean:-.05,hl:.15,nl:.6,hr:.2,nr:.9,R:[[-.5,.8,.2],[0,.8,.6]],L:[[.5,.8,.2],[0,.8,.6]],look:-.6}),
   k(2.0,{w:[0,.38,2.2],r:[.8,0],lean:.25,hl:-1.4,nl:2.0,hr:.2,nr:1.5,R:[[-.4,.1,.9],[0,-.5,.85]],L:[[.4,.1,.9],[0,-.5,.85]],g:0}),
   k(2.55,{w:[0,.6,2.1]}),k(2.9,{w:[0,.6,2.1]})]},
 { // plancha de antebrazos, deslizando
  name:'Plancha de antebrazos',tc:.7,hands:['r','l'],yaw:0,cam:[-4.3,2.6,2.7],z0:-2.4,
  keys:[k(0,{}),
   k(.28,{w:[0,.42,.2],r:[.45,0],lean:.45,hl:-1.25,nl:1.75,hr:.25,nr:.9,R:[[.25,-.5,.8],[.3,-.35,.9]],L:[[-.25,-.5,.8],[-.3,-.35,.9]]}),
   k(.5,{w:[0,.5,.7],r:[1.15,0],lean:-.1,hl:.25,nl:.7,hr:.45,nr:1.0,R:[[.22,.85,.45],[.24,.92,.2]],L:[[-.22,.85,.45],[-.24,.92,.2]],look:-.6,g:0}),
   k(.7,{w:[0,.34,1.15],r:[1.4,0],lean:-.3,hl:.3,nl:1.0,hr:.4,nr:1.3,R:[[.24,.96,-.05],[.26,.9,-.3]],L:[[-.24,.96,-.05],[-.26,.9,-.3]],look:-.8,g:0}),
   k(1.05,{w:[0,.2,1.75],r:[1.55,0],lean:-.28,hl:.3,nl:1.7,hr:.3,nr:1.7,R:[[.22,.95,-.2],[.25,.85,-.45]],L:[[-.22,.95,-.2],[-.25,.85,-.45]],look:-.85}),
   k(1.5,{w:[0,.2,2.15],r:[1.5,0],lean:-.1,hl:.2,nl:1.0,hr:.2,nr:1.1,R:[[-.55,.75,.25],[0,.75,.65]],L:[[.55,.75,.25],[0,.75,.65]],look:-.6}),
   k(2.0,{w:[0,.38,2.05],r:[.8,0],lean:.25,hl:.2,nl:1.5,hr:-1.4,nr:2.0,R:[[-.4,.1,.9],[0,-.5,.85]],L:[[.4,.1,.9],[0,-.5,.85]],g:0}),
   k(2.55,{w:[0,.6,1.95]}),k(2.9,{w:[0,.6,1.95]})]},
 { // caída lateral rodando: balón a un lado. Se mueve hacia su derecha (-x del cuerpo) y rueda
  name:'Caída lateral y rodada',tc:.62,hands:['r'],yaw:-Math.PI/2,side:true,cam:[-5.3,2.3,.3],
  keys:[k(0,{}),
   k(.3,{w:[-.45,.42,0],r:[0,.35],lean:.35,hr:-1.0,nr:1.7,hl:.1,nl:.15,sp:.45,R:[[-.85,-.45,.3],[-.9,-.25,.35]],L:[[-.05,-.6,.8],[-.3,-.4,.85]]}),
   k(.62,{w:[-.88,.33,0],r:[.08,.9],lean:0,hr:-1.3,nr:1.9,hl:0,nl:.1,sp:.55,R:[[-.9,.27,.35],[-.92,.2,.34]],L:[[.35,-.5,.8],[-.2,-.1,.97]],g:0}),
   k(.82,{w:[-1.2,.26,0],r:[-.5,1.75],lean:.6,hr:-1.5,nr:2.0,hl:-1.0,nl:1.6,sp:.1,R:[[-.6,.2,.75],[-.2,.3,.9]],L:[[.6,.1,.75],[.2,.2,.95]],g:0}),
   k(1.05,{w:[-1.5,.34,0],r:[-.9,3.3],lean:.85,hr:-1.9,nr:2.2,hl:-1.8,nl:2.2,R:[[-.35,-.2,.9],[.2,.2,.95]],L:[[.35,-.2,.9],[-.2,.2,.95]],g:0}),
   k(1.3,{w:[-1.78,.34,0],r:[-.4,4.9],lean:.75,hr:-1.7,nr:2.1,hl:-1.5,nl:2.0,R:[[-.5,-.1,.85],[0,0,1]],L:[[.5,-.1,.85],[0,0,1]],g:0}),
   k(1.6,{w:[-2.0,.46,0],r:[.1,2*Math.PI],lean:.55,hr:-1.4,nr:2.2,hl:-.2,nl:1.6,sp:.2,g:0}),
   k(2.0,{w:[-2.05,.6,0],r:[0,2*Math.PI]}),k(2.5,{w:[-2.05,.6,0],r:[0,2*Math.PI]})]},
 { name:'Barrida con el pie',tc:.72,hands:[],yaw:0,
  keys:[k(0,{}),
   k(.25,{w:[0,.46,.1],r:[.25,0],lean:.4,hl:-1.1,nl:1.5,hr:.35,nr:.9,R:[[-.7,-.4,.5],[-.6,-.5,.6]],L:[[.7,-.4,.5],[.6,-.5,.6]]}),
   k(.48,{w:[0,.34,.5],r:[-.3,.12],lean:.05,hl:-.2,nl:2.0,hr:-1.35,nr:.3,sp:.25,R:[[-.85,-.2,-.45],[-.6,-.75,-.25]],L:[[.85,.25,.3],[.7,.5,.4]],look:.35,g:.6}),
   k(.72,{w:[0,.22,.8],r:[-.55,.25],lean:.2,hl:.15,nl:2.2,hr:-1.4,nr:0,sp:.4,R:[[-.75,-.2,-.65],[-.4,-.85,-.35]],L:[[.9,.35,.2],[.7,.7,.2]],look:.75,g:1}),
   k(1.0,{w:[0,.22,.9],r:[-.75,.2],lean:.15,hl:-.1,nl:2.1,hr:-1.75,nr:.1,sp:.35,R:[[-.75,-.1,-.65],[-.4,-.8,-.4]],L:[[.9,.2,.2],[.8,.5,.2]],look:.8}),
   k(1.5,{w:[0,.24,.9],r:[-1.15,0],lean:.25,hl:-.9,nl:1.9,hr:-.6,nr:1.2,R:[[-.6,-.3,-.7],[-.3,-.9,-.3]],L:[[.6,-.3,-.7],[.3,-.9,-.3]],look:.6}),
   k(2.0,{w:[0,.38,.8],r:[-.35,0],lean:.4,hl:-1.4,nl:2.0,hr:-.6,nr:1.5,R:[[-.4,.1,.9],[0,-.5,.85]],L:[[.4,.1,.9],[0,-.5,.85]],g:0}),
   k(2.6,{w:[0,.6,.8]}),k(2.9,{w:[0,.6,.8]})]},
];
const flat=o=>[...o.w,...o.r,o.lean,o.hl,o.nl,o.hr,o.nr,o.sp,...o.R.flat(),...o.L.flat(),o.g,o.look];
const unflat=a=>({w:a.slice(0,3),r:a.slice(3,5),lean:a[5],hl:a[6],nl:a[7],hr:a[8],nr:a[9],sp:a[10],R:[a.slice(11,14),a.slice(14,17)],L:[a.slice(17,20),a.slice(20,23)],g:a[23],look:a[24]});
function sample(keys,t){
  let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;
  const A=keys[i],B=keys[i+1],Z=keys[i-1]||A,C=keys[i+2]||B,h=B.t-A.t,u=Math.min(1,Math.max(0,(t-A.t)/h)),u2=u*u,u3=u2*u;
  const a=flat(A),b=flat(B),z=flat(Z),c=flat(C);
  return unflat(a.map((v,n)=>{const m1=(b[n]-z[n])/(B.t-Z.t||h)*h*.8,m2=(c[n]-v)/(C.t-A.t||h)*h*.8;
    return (2*u3-3*u2+1)*v+(u3-2*u2+u)*m1+(-2*u3+3*u2)*b[n]+(u3-u2)*m2}));
}
// momento de cada animación: al lanzarse, al caer y ya de pie
const PHASE=[[.3,.95,2.2],[.25,1.02,2.55],[.28,1.05,2.55],[.2,.95,2.0],[.35,1.0,2.7]];
const flip=o=>({...o,r:[o.r[0],-o.r[1]],hl:o.hr,hr:o.hl,nl:o.nr,nr:o.nl,R:mir(o.L),L:mir(o.R)});
function pose(m,p,i){
  const n=p.mv,[a,b,c]=PHASE[n],t=p.dive>0?a+(1-p.dive/.34)*(b-a):b+(1-p.down/.55)*(c-b);
  let o=sample(MOVES[n].keys,t);if(p.arm&&n!==2)o=flip(o);
  const yaw=n===3?-side(team(i))*Math.PI/2:p.face; // la caída lateral se hace mirando a la red
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.r[0],yaw,o.r[1],'YXZ'));
  m.root.position.set(p.x,p.y,p.z);m.body.rotation.order='YXZ';m.body.rotation.set(o.r[0],yaw,o.r[1]);
  m.body.position.set(0,o.w[1],0).sub(new THREE.Vector3(0,.62,0).applyQuaternion(q)); // el desplazamiento lo pone la física
  m.torso.position.y=HIP;m.torso.rotation.order='YXZ';m.torso.rotation.set(o.lean,0,0);
  const lat=n===3?(p.arm?.45:-.45)*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.2)/.7))):0;
  m.head.rotation.set(-o.lean*.6+o.look,0,lat);
  m.legs.forEach((leg,k)=>{const left=k===1;leg.hip.position.y=HIP;leg.hip.rotation.x=left?o.hl:o.hr;leg.hip.rotation.z=(left?1:-1)*o.sp;leg.knee.rotation.x=left?o.nl:o.nr});
  m.at3=[o.R,o.L];m.reach=-1;m.clip={k:'idle',t:0,w:0};
  retarget(m);
  m.kk.model.position.y=0;m.root.updateMatrixWorld(true);
  const B=m.kk.bones,v=new THREE.Vector3();let low=9;
  for(const[name,r]of[['hips',.17],['chest',.2],['head',.24],['footl',.07],['footr',.07],['handl',.06],['handr',.06],['wristl',.06],['wristr',.06],['lowerlegl',.09],['lowerlegr',.09],['lowerarml',.07],['lowerarmr',.07]])if(B[name])low=Math.min(low,B[name].getWorldPosition(v).y-r);
  const g=Math.min(1,Math.max(0,o.g));m.root.position.y+=low<0?-low:-low*g;
}
// qué defensa toca según dónde cae el balón respecto a quien la hace
function choose(p,t,to){
  const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz),ahead=-dx*side(t),right=-dz*side(t);
  const hand=(S.b.x-p.x)*dz-(S.b.z-p.z)*dx>0?1:0;
  if(d>=1.55||S.feint&&d>=1.1){const pie=!S.pie&&Math.random()<.08;if(pie)S.pie=true;return{mv:pie?4:0,arm:hand}} // pancake, el último recurso; con el pie, solo de sorpresa y una vez por partido
  if(d>.7&&Math.abs(right)>Math.abs(ahead)*1.2)return{mv:3,arm:right>0?0:1};
  return{mv:d<1.15?2:1,arm:hand};
}
return{pose,choose};
})();
function draw(){
  serveClock();drawRed();
  for(const q of spits)q.rotation.y=performance.now()/600;
  if(shownCourt!==S.court||isOurs(S.court)&&builtBar!==BAR)showCourt();
  if(builtBar!==BAR)buildSwing();
  syncLooks();
  const my=myIdx(),mine=two&&!net.on?[0,2]:[my];
  seats.forEach((g,n)=>g.rotation.z=S.sw[n].a);if(S.court==='storm')TORMENTA.frame();else if(S.court==='dawn')AMANECER.frame();
  const extra=S.bench||[];
  [...S.p,...extra].forEach((p,n)=>{
    const i=n<4?n:n-2,m=n<4?men[n]:C2.bench[n-4],t=team(i),nm=n<4?names[i]:p.nm;
    if(m.name!==nm){m.name=nm;m.tag.clear();const s=label(nm,t?'#d62f45':'#1f66e5');s.position.y=1.95;m.tag.add(s)}
    const et=m.tag.children[0];if(et){et.renderOrder=20;et.position.y=S.bench&&t?1.6:1.95} // el nombre va siempre por delante y sin dejar un rectángulo que tape lo de detrás
    m.root.position.set(p.x,p.y,p.z);
    const now=performance.now(),dtv=Math.min(.05,(now-(m.at||now))/1000);m.at=now;
    const v=p.dive>0||S.state==='point'?0:Math.hypot(p.vx||0,p.vz||0),moving=v>.35;
    m.phase+=v*dtv*5.2;
    if(m.air&&p.y===0)m.land=.22;m.air=p.y>0;m.land=Math.max(0,(m.land||0)-dtv);
    const knocked=downed(i); // el columpiazo usa su propia caída animada
    const flat=knocked&&m.kk&&window.ANIMS?0:p.dive>0?1:clamp((p.down||0)/.35,0,1); // tumbado y levantándose
    // corriendo mira adonde va; en desplazamientos cortos no pierde de vista la red y hace pasos laterales
    const toNet=-side(t)*Math.PI/2,sprint=v>3&&S.state==='play'&&p.swing<=0;
    // pegado a la red y sin el balón: pasos de bloqueo de lado, siempre de cara a la red
    const enRed=!flat&&!knocked&&p.y===0&&p.swing<=0&&S.state==='play'&&S.possess!==t&&Math.abs(p.x)<1.35&&Math.abs(p.vz||0)>=Math.abs(p.vx||0)*.8;
    const face=flat?p.face:enRed||p.y>0||p.swing>0||S.state==='serve'?toNet:sprint?Math.atan2(p.vx,p.vz):Math.atan2(S.b.x-p.x,S.b.z-p.z);
    m.body.rotation.order='YXZ';
    m.body.rotation.y+=Math.atan2(Math.sin(face-m.body.rotation.y),Math.cos(face-m.body.rotation.y))*(1-Math.exp(-dtv*15));
    m.body.rotation.x=flat*1.4;m.body.position.y=flat*.2;
    m.body.rotation.z=0;m.body.position.x=m.body.position.z=0;
    m.tag.position.set(0,0,0);
    if(party(i)||inLift(i)){const a=moveOf(i),yaw=a.face!==undefined?a.face:Math.atan2(camera.position.x-p.x-(a.ox||0),camera.position.z-p.z-(a.oz||0))+(a.yaw||0); // celebran mirando a la cámara (o al compañero)
      const rx=a.rx||0,rz=a.rz||0,c=.72,ox=c*Math.sin(rz)*Math.cos(rx)+(a.dx||0),oz=-c*Math.sin(rx); // giran por la cintura, no por los pies
      m.body.rotation.set(rx,yaw,rz);
      m.body.position.set(ox*Math.cos(yaw)+oz*Math.sin(yaw)+(a.ox||0),c*(1-Math.cos(rx)*Math.cos(rz))+(a.y||0),oz*Math.cos(yaw)-ox*Math.sin(yaw)+(a.oz||0));
      m.tag.position.set(a.ox||0,a.y||0,a.oz||0); // el nombre y la flecha van con quien celebra
      // destellos al chocar las manos y en lo más alto de cada número
      const u=inLift(i)?liftU():S.clash?S.clashT&&S.t-S.clashT:S.t-.3,at=inLift(i)?LIFT_CLAP:S.clash?CLASH_AT:[1.95,.55,1.1,.5,.5,1.95,1.4,.3][emoOf(i)];
      if(u>=at&&u<at+.25&&m.spark!==S.score[0]+'-'+S.score[1]){m.spark=S.score[0]+'-'+S.score[1];
        if(inLift(i)){if(!(i%2))sparkle(p.x+(a.ox||0)+Math.sin(a.face||0)*LIFT_DIST/2,1.75,p.z+(a.oz||0)+Math.cos(a.face||0)*LIFT_DIST/2,0xffe27a,26)}
        else if(!S.clash)sparkle(p.x+(a.ox||0),1.5,p.z+(a.oz||0),t?0xff8a65:0xffd34d,10);else if(!(i%2))sparkle(p.x+a.ox+Math.sin(a.face)*GAP,1.75,p.z+a.oz+Math.cos(a.face)*GAP,0xffe27a,26)}
    }
    // velocidad vista desde el propio cuerpo: hacia delante y hacia un lado
    const ry=m.body.rotation.y,fwd=((p.vx||0)*Math.sin(ry)+(p.vz||0)*Math.cos(ry))/SPEED,lat=((p.vx||0)*Math.cos(ry)-(p.vz||0)*Math.sin(ry))/SPEED;
    m.red=(m.red||0)+((enRed?1:0)-(m.red||0))*(1-Math.exp(-dtv*14));
    if(enRed&&moving)m.paso=((m.paso||0)+v*dtv/.75)%1; // cada paso completo avanza unos 75 cm
    const abre=moving?m.red*Math.sin(Math.PI*(m.paso||0)):0,alza=moving?m.red*Math.sin(Math.PI*2*(m.paso||0)):0;
    const target=enRed?P.guardia:choosePose(p,i,moving),c=m.pose,strike=[P.smash,P.smashPow,righty.smash,righty.smashPow].includes(target),stiff=strike?700:230,damp=strike?36:21;
    const ease=(key,v)=>{ // cada articulación es un muelle: arranca suave, se pasa un poco y asienta
      if(c[key]===undefined){c[key]=v;m.vel[key]=0}
      for(let left=dtv;left>0;left-=1/120){const h=Math.min(left,1/120);m.vel[key]+=((v-c[key])*stiff-m.vel[key]*damp)*h;c[key]+=m.vel[key]*h}
      return c[key]};
    const onFoot=moving&&!enRed&&p.y===0&&!flat&&p.swing<=0,sw=Math.sin(m.phase);
    m.gait=(m.gait||0)+((onFoot?1:0)-(m.gait||0))*(1-Math.exp(-dtv*12));const gait=m.gait,run=sw*fwd*gait; // entra y sale de la carrera poco a poco
    const k=ease('k',target.k)+(m.land>0?Math.sin(m.land/.22*Math.PI)*.8:0),lean=ease('lean',target.lean)+fwd*.17*gait,tw=ease('tw',target.tw||0);
    const bob=onFoot?Math.abs(Math.cos(m.phase))*.06*gait:target===P.ready?Math.sin(now/170+i*2)*.018+.018:0;
    const drop=.4*(1-Math.cos(k/2))-bob-Math.abs(alza)*.05,air=p.y>.15&&!flat?1:0;
    m.torso.position.y=HIP-drop;m.torso.rotation.order='YXZ';
    const hips=sw*.13*Math.abs(fwd)*gait;
    m.torso.rotation.set(lean,tw+hips,-lat*.16*gait);
    // la cabeza sigue al balón con la mirada
    const look=clamp((S.b.y-1.6)*.22,-.2,.55);m.head.rotation.set(-lean*.8-(flat||party(i)||target===DAB?0:look)+(target.nod||0),-tw*.8-hips+(target.turn||0),target.tilt||0);
    const blink=(now+i*900)%3700<120;m.lids.forEach(l=>l.visible=blink);
    m.legs.forEach((leg,n)=>{
      const d=n?-1:1,stride=run*d*.95,side2=Math.max(0,sw*d)*Math.abs(lat)*gait;
      const tuck=air*(n?.45:.15);
      leg.hip.position.y=HIP-drop;
      let lift=(target.lift||[0,0])[n]; // pie levantado al bailar
      const guia=(lat>0)===(n===1); // la pierna del lado al que va abre primero; la otra la sigue
      lift+=Math.max(0,guia?alza:-alza)*.75;
      leg.hip.rotation.x=-k/2+stride*1.1-side2*.22-tuck-lift*.7;
      leg.hip.rotation.z=(n?1:-1)*(.04+side2*.55+(target===P.bumpPrep||target===P.ready?.16:0)+(target.spread||0)+m.red*.1+abre*.34);
      leg.knee.rotation.x=k+Math.max(0,-stride)*1.6+side2*.95+tuck*2+lift*1.3;
    });
    const armsFree=target===P.stand||target===P.ready;
    m.arms.forEach((a,n)=>{
      const v2=n?target.r:target.l,dir=n?1:-1;
      a.sh.rotation.x=ease('s'+n,v2[0])+(armsFree?run*(n?1.2:-1.2):0);
      a.sh.rotation.z=ease('z'+n,v2[1])*dir;
      a.el.rotation.x=ease('e'+n,v2[2])-(armsFree?.7*gait:0);
    });
    const clip=m.kk&&window.ANIMS?pickClip(m,p,i,moving,v,target,dtv):null;
        if(knocked)m.body.rotation.set(0,p.face,0);
    m.at3=target.at||null;
    m.reach=target===P.dive?0:target===P.diveR?1:-1;
    if(m.kk){retarget(m);if(!knocked){reachUp(m,p,i,dtv);volleyArms(m,p,target,p.dive>0||p.down>0||party(i),dtv)}linkArms(m,i)}
    if(m.kk&&(p.dive>0||p.down>0)&&p.mv!==undefined&&!knocked&&!party(i))DEF.pose(m,p,i);
    if(m.kk&&globalThis.TIENDA){if(party(i)&&!inLift(i)&&!S.six)TIENDA.game(m,i,celOf(i),celOf(i^1));else TIENDA.stop(m)}
    m.arrow.visible=!cine&&n<4&&mine.includes(i);m.arrow.position.set(m.tag.position.x,2.3+m.tag.position.y+Math.sin(performance.now()/160)*.06,m.tag.position.z);
    m.arrow.material.color.set(t?0xff8a65:0xffd34d);
  });
  const tick=performance.now();sparkStep(Math.min(.05,(tick-(sparkStep.at||tick))/1000));sparkStep.at=tick;
  const b=S.b;lastB.x=b.x;lastB.y=b.y;lastB.z=b.z;
  ball.position.set(b.x,b.y,b.z);
  if(S.state==='serve'){ // en el saque el balón sale de la mano
    const k=S.toss===null?0:clamp((S.t-S.toss)/.35,0,1);
    if(k<1){const who=S.serving*2+S.server[S.serving],m=men[who],h=isLefty(who)?'l':'r';m.root.updateMatrixWorld(true);
      const bone=m.kk&&(m.kk.bones['hand'+h]||m.kk.bones['wrist'+h]);
      const hand=bone?bone.getWorldPosition(new THREE.Vector3()):m.arms[0].el.localToWorld(new THREE.Vector3(0,-.36,0));
      hand.x-=side(S.serving)*.07;hand.y+=R*.9;
      ball.position.lerpVectors(hand,ball.position,k*k)}
  }ball.rotation.x+=.02+Math.abs(b.vz)*.02;ball.rotation.z-=b.vx*.02;
  ballShadow.position.set(ball.position.x,.02,ball.position.z);ballShadow.scale.setScalar(clamp(1.3-b.y*.18,.4,1.2));
  ring.visible=S.state==='play';timer.visible=false;
  if(ring.visible){
    const p=S.p[my],t=team(my),mineBall=!(two&&!net.on)&&S.act[t]===my&&canTouch(my)&&Math.sign(predict(.9).x)===side(t);
    if(mineBall){ // círculo: dónde ponerte; aro que se cierra: cuándo pulsar
      const h=idealH(t),l=predict(Math.max(h,R+.02)),third=touchNo(t)===2,left=third?(p.y>.1?spikeTime(p):timeTo(h)-LEAD):timeTo(h),peq=sv(S.last).sv==='odin'&&team(S.last)!==t?.78:1,there=dist(p,l)<=(third?.62:.45)*(peq<1?.85:1),now=Math.abs(left)<=(third?.2:.14);
      ring.position.set(l.x,.035,l.z);ring.material.color.set(there?0x22ff66:0xffffff);ring.scale.setScalar(1.15*peq);
      timer.visible=left<1.4&&left>-.2;timer.position.set(l.x,.04,l.z);timer.scale.setScalar(1.15*peq*(1+Math.max(0,left)*2.4));
      timer.material.color.set(now?0x22ff66:0xffd34d);timer.material.opacity=now?1:.8;
    }else{const l=predict(R+.02);ring.position.set(l.x,.03,l.z);ring.material.color.set(0xffffff);ring.scale.setScalar(1+Math.max(0,b.y-1.5)*.2)}
  }
  if(story&&story.blind&&S.state==='play')ring.visible=timer.visible=false;
  { // saque en potencia: el mismo aro que se cierra, alrededor de quien saca
    const si=S.serving*2+S.server[S.serving];
    if(S.state==='serve'&&S.toss!==null&&!S.kind&&mine.includes(si)){
      const p=S.p[si],left=SERVE_AT-(S.t-S.toss),now=Math.abs(left)<=.14;
      if(left>-.3){ring.visible=true;ring.position.set(p.x,.035,p.z);ring.material.color.set(0x22ff66);ring.scale.setScalar(1.15);
        timer.visible=true;timer.position.set(p.x,.04,p.z);timer.scale.setScalar(1.15*(1+Math.max(0,left)*3.2));
        timer.material.color.set(now?0x22ff66:0xffd34d);timer.material.opacity=now?1:.85}
    }
  }
  const J=S.judge,je=$('judge');
  if(J&&J.n!==judged){judged=J.n;if(mine.includes(J.i)||both&&!net.on&&J.i<2){je.textContent=J.text;je.className='g'+J.g;void je.offsetWidth;je.classList.add('show')}}
  aim.visible=false;
  const serverI=S.serving*2+S.server[S.serving];
  mine.forEach((i,n)=>{
    const p=S.p[i];
    if(aim.visible||!(p.y>.1||S.state==='serve'&&S.toss!==null&&i===serverI))return;
    const[wx,wz]=worldDir(input[n]),s=side(team(i));aim.visible=true;
    let ax=clamp(2.75+wx*-s*1.65,.8,4.3);if(S.state==='serve'&&S.kind==='power')ax=Math.max(ax,POW_MIN); // la diana no baja de la distancia mínima
    aim.position.set(-s*ax,.04,clamp(wz*2.4,-2.4,2.4));
  });
  const myServe=S.state==='serve'&&S.toss===null&&serverI===my,myToss=S.state==='serve'&&S.toss!==null&&!S.kind&&serverI===my;
  const mt=team(my),second=!paused&&!(two&&!net.on)&&!S.tut&&secondBall(my,mt),airSet=second&&S.p[my].y>.05;
  const defText=myToss?'FLOTANTE':second?(airSet?'COLOCA<br>EN SALTO':'COLOCAR'):S.state==='play'&&S.p[my].y>.05&&S.possess===mt&&canTouch(my)?'FINTA':'DEFENDER<br>PASE',db=document.querySelector('[data-k=def]');
  const cue=S.tut&&!paused&&attackStep()&&!(S.tut.wait>0)?S.tut.cue:null,cf=cue&&TUT[S.tut.n].kind==='feint';
  const dt2=cue?cue==='hit'&&cf?'FINTA':'DEFENDER<br>PASE':defText;
  if(db.dataset.text!==dt2){db.dataset.text=dt2;db.innerHTML=dt2}
  const smashNow=!paused&&!(two&&!net.on)&&S.p[my].y<.05&&thirdBall(my,mt),jb=document.querySelector('[data-k=jump]');
  const airSmash=!paused&&!(two&&!net.on)&&S.p[my].y>.05&&thirdBall(my,mt);
  const jumpText=cue?cue==='jump'?'¡SALTA!':cue==='hit'?'¡REMATA!':'ESPERA…':airSmash&&blando(mt)?'¡FINTA!':airSmash||airSet?'¡REMATA!':second&&dist(S.p[my])<1.6?'SALTAR':smashNow?'¡SALTA!':myToss?'POTENCIA':myServe?'LANZAR':'SALTO<br>REMATE';
  if(jb.dataset.text!==jumpText){jb.dataset.text=jumpText;jb.innerHTML=jumpText}
  const goServe=S.serving*2+S.server[S.serving]===my&&serveCue();
  {const jg=cue?cue==='jump'||cue==='hit'&&!cf:smashNow||airSmash||goServe,dg=!!cue&&cue==='hit'&&cf,el=$('cue');
    jb.classList.toggle('go',jg);db.classList.toggle('go',dg);jb.classList.toggle('wait',!!cue&&!jg);db.classList.toggle('wait',!!cue&&!dg);
    const late=cue&&performance.now()-S.tut.nag<900;
    const txt=!cue||cue==='done'?'':jg?(cue==='jump'?(TUT[S.tut.n].kind==='block'?'🧱 ¡Toca SALTA!':'① ¡Toca SALTA!'):'② ¡Toca REMATA!'):dg?'② ¡Toca FINTA!':late?'¡Aún no! Espera…':'Espera… ⏳';
    el.hidden=!txt;if(el.textContent!==txt)el.textContent=txt;el.classList.toggle('now',jg||dg);el.classList.toggle('blue',dg)}
  aim.scale.setScalar(S.state==='serve'&&S.kind==='power'?2.2:1);
  const sc=S.score[0]+','+S.score[1];if($('score').dataset.v!==sc){$('score').dataset.v=sc;$('score').innerHTML=`<b class="b">${S.score[0]|0}</b><b class="r">${S.score[1]|0}</b>`}
  shout();matchPoint();if(window.TIENDA&&!cine)TIENDA.tally(mine);
  $('say').textContent=S.text;$('say').classList.toggle('big',/PERFECTO!!/.test(S.text));
  const yours=S.state==='play'&&!(two&&!net.on)&&S.act[team(my)]===my&&Math.sign(predict(.9).x)===side(team(my));
  $('score').style.visibility=S.tut?'hidden':'';
  $('sub').textContent=paused||S.tut?'':smashNow?'¡Salta cuando el aro se cierre!':airSmash?'¡Toca otra vez: REMATA o FINTA!':airSet?'Azul: coloca en salto · Rojo: remata':S.state==='serve'?(!mine.includes(serverI)?'Saca '+names[serverI]+'…':S.toss===null?'Muévete por la zona de saque · SALTO para lanzar':!S.kind?'POTENCIA cuando el aro se cierre':''):'';
  playEvents();drawRef();placeCamera();menuView();if(cine)cineStep();
  if(window.salaSur)salaSur.visible=!(cine&&cine.type==='intro'&&camera.position.z>8); // en la vista de lado no se cruza ese muro
  if(hallEnds)for(const n of[-1,1])hallEnds[n].visible=camera.position.x*n<7.5; /* fuera la portería del fondo desde el que se mira */
  drawDizzy();syncCrowd();drawFx();if(window.C2)C2.draw();if(window.PAB)PAB.frame();renderer.render(scene,camera);
}

/* ---------- controles ---------- */
function press(t,k,on){
  const i=input[t];
  if(on&&!i.held[k]){i.held[k]=true;i.tap[k]=true;if(k==='def')i.hold=0}
  else if(!on)i.held[k]=false;
}
const KEYS=[{KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',KeyF:'def',KeyG:'jump',Space:'jump'},{ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyK:'def',KeyL:'jump'}];
function onKey(e,on){
  if(paused)return;
  let t=0,k=KEYS[0][e.code];
  if(!k){k=KEYS[1][e.code];t=two?1:0}
  if(!k)return;
  e.preventDefault();
  if(k==='def'||k==='jump')return press(t,k,on);
  const i=input[t];i.held[k]=on;
  i.x=!!i.held.right-!!i.held.left;i.y=!!i.held.up-!!i.held.down;
}
addEventListener('keydown',e=>onKey(e,true));
addEventListener('keyup',e=>onKey(e,false));
function release(){input.forEach(i=>Object.assign(i,{x:0,y:0,held:{},tap:{}}));sid=null;moveStick();buttons.forEach(b=>{b.tid=null;b.classList.remove('on')})}
addEventListener('blur',release);
const zone=$('zone'),stick=$('stick'),knob=$('knob'),buttons=[...document.querySelectorAll('#btns button')];
let sid=null,origin;
function moveStick(dx=0,dy=0){
  stick.classList.toggle('on',sid!==null);
  knob.style.transform=`translate(${dx*48}px,${dy*48}px)`;
  input[0].x=dx;input[0].y=-dy;
  if(!dx&&!dy&&sid===null){stick.style.left=stick.style.top=''}
}
function placeStick(){const r=zone.getBoundingClientRect();stick.style.left=origin[0]-r.left+'px';stick.style.top=origin[1]-r.top+'px'}
function startStick(id,x,y){sid=id;origin=[x,y];placeStick();moveStick()}
function dragStick(x,y){
  let dx=(x-origin[0])/48,dy=(y-origin[1])/48;const l=Math.hypot(dx,dy);
  if(l>1){dx/=l;dy/=l;origin=[x-dx*48,y-dy*48];placeStick()} // la base sigue al dedo
  moveStick(dx,dy);
}
function endStick(){if(sid===null)return;sid=null;moveStick()}
function setButton(b,on,id){b.tid=on?id:null;b.classList.toggle('on',on);press(0,b.dataset.k,on)}
// en cada evento se comprueba qué dedos siguen de verdad en la pantalla
function sync(e){
  const ids=new Set([...e.touches].map(t=>t.identifier));
  if(sid!==null&&!ids.has(sid))endStick();
  buttons.forEach(b=>{if(b.tid!=null&&!ids.has(b.tid))setButton(b,false)});
}
for(const n of['touchstart','touchmove','touchend','touchcancel'])addEventListener(n,sync,{capture:true,passive:true});
zone.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];startStick(t.identifier,t.clientX,t.clientY)},{passive:false});
addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===sid)dragStick(t.clientX,t.clientY)},{passive:true});
buttons.forEach(b=>{
  b.addEventListener('touchstart',e=>{e.preventDefault();setButton(b,true,e.changedTouches[0].identifier)},{passive:false});
  b.addEventListener('mousedown',()=>setButton(b,true,null));
  addEventListener('mouseup',()=>{if(b.classList.contains('on'))setButton(b,false)});
  b.addEventListener('contextmenu',e=>e.preventDefault());
});
for(const el of[zone,$('btns')])el.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',release);

/* ---------- menú y bucle ---------- */
let chosen=0,cat=0,endStory=null;
/* novedades de la versión: se abren solas una vez a quien ya jugaba */
const NEWS='2.2',NEWSKEY='voley-novedades';
const newsSeen=()=>{try{return localStorage.getItem(NEWSKEY)===NEWS}catch(e){return true}};
function showNews(){$('news').hidden=false;try{localStorage.setItem(NEWSKEY,NEWS)}catch(e){}$('newsbtn').classList.remove('fresh')}
function screen(name){stopCine();promo(name==='code');unlockClose();$('tut').hidden=true;$('cue').hidden=true;
  if(name==='home'&&!net.on&&S){story=null;liga=null;S.tut=null;$('court').value='night';S.court=LEAGUES[leagueOf(rank.cups)].court} // el fondo es la arena de tu liga
  if(name==='home')$('roadbox').hidden=true;document.body.classList.add('inmenu');
  $('menu').dataset.screen=name;$('menu').style.display='flex';$('menu').scrollTop=0;
  for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.go===name);
  if(name==='home'){leagues();club()}
  if(name==='friends'){clubView();club()}
  if(name==='char'){$('cmate').dataset.open='';matePicker($('cmate'),[])}
  if(name==='home')$('hudstreak').style.display='none';
  const box=name==='char'?$('stage'):$('hero');if($('preview').parentNode!==box)box.prepend($('preview'))}
function hide(){$('cue').hidden=true;document.body.classList.remove('inmenu');unlockClose();$('menu').style.display='none';$('tut').hidden=!(S&&S.tut);document.activeElement?.blur();hudStreak()}
function ladder(){
  $('stars').textContent=cleared.reduce((a,b)=>a+b,0)+'/'+CATS.length*STAGES.length;
  $('cats').replaceChildren(...CATS.map((c,i)=>{const b=document.createElement('button');b.type='button';
    const open=!i||cleared[i-1]>=STAGES.length;b.textContent=(open?'':'🔒 ')+c.name;b.disabled=!open;b.className=i===cat?'on':'';
    b.onclick=()=>{cat=i;chosen=Math.min(cleared[i],STAGES.length-1);ladder()};return b}));
  const won=cleared[cat]>=STAGES.length,prize=won?CHARS[CATS[cat].prize]:'???';$('prize').textContent=won?`✅ ${prize} ya es tuyo`:'🎁 Gana al jefe y desbloquea un personaje secreto';
  $('ladder').replaceChildren(...STAGES.map((l,n)=>{const b=document.createElement('button');b.type='button',open=n<=cleared[cat];
    b.className='lvl'+(n<cleared[cat]?' done':'')+(n===chosen?' on':'');b.disabled=!open;
    b.innerHTML=`<small>${l.boss?'👑 Jefe':'Prueba '+(n+1)}</small><b>${open?(l.boss?prize:l.name):'🔒'}</b><i>${n<cleared[cat]?'✔':''}</i>`;
    b.onclick=()=>{chosen=n;ladder()};return b}));
  const l=STAGES[chosen],st=stage(cat,chosen);
  $('rivalname').textContent=l.boss?`${l.name}: ${st.name}`:l.name;
  $('rivaldesc').textContent=`${l.desc} Contra ${st.name}. A ${st.pts} puntos${st.start[1]?`, empiezas ${st.start[0]}–${st.start[1]}`:''}.`;
  if(st.rounds>1)$('rivaldesc').innerHTML+=streakBar(st.rounds,0);
}
// barra de la racha: ganados en dorado, el que toca parpadea, el perdido en rojo
function streakBar(total,done,lost){
  const cells=Array.from({length:total},(_,i)=>`<span class="${i<done?'done':i===done?(lost?'lost':'cur'):''}">${i<done?'✔':i===done&&lost?'✖':i===total-1?'🏁':i+1}</span>`).join('');
  const label=lost?'Racha perdida: vuelta a empezar':done>=total?'¡Racha completada!':`Racha: ${done} de ${total} partidos ganados`;
  return `<div class="streak"><i>${label}</i><div>${cells}</div></div>`;
}
function missionCard(c,n,round=0){
  const l=STAGES[n],st=stage(c,n,round),won=cleared[c]>=STAGES.length;
  const chips=[`🆚 ${st.name}`,`🎯 A ${st.pts} puntos`];
  if(st.start[1])chips.push(`⚠️ Empiezas ${st.start[0]}–${st.start[1]}`);
  if(st.bar>2.7)chips.push('📏 Barra muy alta');
  if(st.hurt)chips.push('🤕 Pareja tocada');
  if(st.court==='hall')chips.push('🏟️ Pabellón');
  return `<div class="mission"><small>${CATS[c].name} · ${l.boss?'👑 Jefe':`Prueba ${n+1} de ${STAGES.length}`}</small><b>${l.boss&&won?`El jefe: ${st.name}`:l.name}</b><p>${l.desc}</p><div class="chips">${chips.map(t=>`<span>${t}</span>`).join('')}</div>${st.rounds>1?streakBar(st.rounds,round):''}</div>`;
}
function hudStreak(){
  const h=$('hudstreak'),on=story&&story.rounds>1&&S&&!S.tut;h.style.display=on?'flex':'none';
  if(on)h.innerHTML=Array.from({length:story.rounds},(_,i)=>`<span class="${i<story.round?'done':i===story.round?'cur':''}"></span>`).join('');
}
/* ---------- camino de copas: cuatro arenas, barreras, cofres, rachas y cinemáticas ---------- */
const LEAGUES=[
  {name:'Parque de día',title:'Vecino',icon:'☀️',court:'day',cups:0,pts:7,loss:14,c:'linear-gradient(#3aa6ff,#1d6fd0)',desc:'Los de siempre',ai:CATS[0].to},
  {name:'Parque de tarde',title:'Cazahuesos',icon:'🌇',court:'dusk',cups:300,pts:9,loss:22,c:'linear-gradient(#ff8a3d,#c9451f)',desc:'Los esqueletos salen al parque',ai:CATS[1].from},
  {name:'Parque de noche',title:'Noctámbulo',icon:'🌙',court:'night',cups:700,pts:11,loss:28,c:'linear-gradient(#3a52b8,#18234f)',desc:'Parejas nuevas en cada partido',ai:CATS[1].boss},
  {name:'Campeones',title:'Leyenda',icon:'🏆',court:'party',cups:1200,pts:11,loss:32,c:'linear-gradient(#2b4a9e,#101a3a)',desc:'DJ, público y solo los mejores',ai:CATS[2].from}];
const GIFTS=[[300,30],[700,50],[1200,80],[1350,30],[1500,50],[1700,60],[2000,100]]; // [copas, estrellas]: uno al entrar en cada arena y varios dentro de Campeones, donde más cuesta subir
const ALIAS=[['Nico','Vera','Teo','Lola','Bruno','Alma','Iker','Noa','Hugo','Cloe','Dani','Inés'],
  ['Flecha','La Roca','Trueno','Chispa','El Muro','Pantera','Cometa','La Jefa','Turbo','Kraken','Rayo','Avispa']];
const LIGA='voley-liga';let rank={cups:0,best:0,stars:0,streak:0,got:[]},liga=null,cine=null;
try{const o=JSON.parse(localStorage.getItem(LIGA));if(o){for(const k of['cups','best','stars','streak'])rank[k]=Math.max(0,o[k]|0);if(Array.isArray(o.got))rank.got=o.got;if(o.pend>=0)rank.pend=o.pend|0;if(Array.isArray(o.own))rank.own=o.own;if(o.day)rank.day=String(o.day);if(o.bono)rank.bono=1}}catch(e){}
const keep=()=>{try{localStorage.setItem(LIGA,JSON.stringify(rank))}catch(e){}};
const leagueOf=c=>LEAGUES.reduce((n,l,i)=>c>=l.cups?i:n,0);
// abandonar un partido de carrera (salirse o cerrar el juego) cuenta como derrota
function forfeit(){
  if(rank.pend===undefined)return 0;
  const before=rank.cups,cups=Math.max(0,before-rank.pend); // se puede bajar de liga
  delete rank.pend;rank.cups=cups;rank.streak=0;keep();return before-cups;
}
const pick=a=>a.splice(Math.random()*a.length|0,1)[0];
function rivalsFor(n){
  const any=k=>Math.random()*k|0;
  const stranger=()=>({c:CUSTOM,cu:cleanCu([any(13),any(2),any(CUMAX[2]),any(5),any(CUMAX[4]),any(CUMAX[5]),any(CUMAX[6]),any(100),any(CUMAX[8]),0])});
  if(n===0){const free=BASIC.concat(0,4).filter(c=>c!==+$('chr').value&&c!==mate);return[0,1].map(()=>{const c=pick(free);return{look:{c},name:CHARS[c]}})}
  if(n===1){const free=[7,8,9];return[0,1].map(()=>{const c=pick(free);return{look:{c},name:CHARS[c]}})}
  const names=ALIAS[n-2].slice(),club=any(SUITS.length);return[0,1].map(()=>({look:{...stranger(),s:club},name:pick(names)})); // cada pareja de fuera, con el chándal de su club
}
// como en los juegos de trofeos: ganar a una pareja con más copas da más y perder con ella quita menos
// la máquina mejora copa a copa, no a saltos: de muy fácil a casi perfecta
const blend=(a,b,u)=>Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*u]));
// en Campeones (1200) hay un salto y cada tramo aprieta más: se pidió que costara subir
const TOPAI=ai(.22,.004,.02,1,.92,.92,.95,.025,.72);
const CURVE=[[0,CATS[0].from],[300,CATS[0].to],[700,CATS[1].to],[1199,CATS[2].to],[1200,blend(CATS[2].to,CATS[2].boss,.45)],[1350,blend(CATS[2].to,CATS[2].boss,.75)],[1500,CATS[2].boss],[1750,blend(CATS[2].boss,TOPAI,.55)],[2000,blend(CATS[2].boss,TOPAI,.85)],[2300,TOPAI]];
function rivalAI(c){const i=CURVE.findIndex(([x])=>x>c);if(i<0)return CURVE[CURVE.length-1][1];const[x0,a]=CURVE[i-1],[x1,b]=CURVE[i];return blend(a,b,(c-x0)/(x1-x0))}
const allyAI=c=>blend(PARTNER,CATS[1].to,clamp(c/1800,0,1)); // tu pareja también mejora, pero menos que los rivales
function matchFor(){
  const n=leagueOf(rank.cups),L=LEAGUES[n],cups=Math.max(0,Math.round(rank.cups-40+Math.random()*100)),diff=cups-rank.cups;
  const bonus=rank.streak>=2?5:0,climb=clamp((rank.cups-1350)/650,0,1),win=Math.round(clamp([30,29,27,26][n]+diff/10-climb*9,14,36))+bonus,loss=Math.min(rank.cups,Math.round(Math.max(8,L.loss+climb*7+diff/10))); // arriba se gana menos y se pierde más
  return{n,riv:rivalsFor(n),cups,win,loss,bonus};
}
function playLeague(){
  leaveRoom();save();story=null;config();
  liga=matchFor();const L=LEAGUES[liga.n];
  names=localNames();lvl=rivalAI(rank.cups);liga.ally=allyAI(rank.cups);target=L.pts;two=false;both=$('whos').value==='2';
  newGame();S.court=L.court;release();hide();paused=true;
  rank.pend=liga.loss;keep(); // queda apuntado por si no lo termina
  startCine('intro');
}
const INTRO=8.6;
function startCine(type,done,at=0){
  cine={type,done,online:net.on,t0:performance.now()-at*1000,last:performance.now()};document.body.classList.add('cine');
  const v=$('vs'),won=S.score[myTeam()]>S.score[1-myTeam()];v.hidden=false;
  if(type==='intro'&&!net.on){cine.carga={desde:performance.now(),n:0};v.hidden=true;$('carga').hidden=false}
  const court=$('court').querySelector(`option[value="${S.court}"]`)?.textContent||'Partido';
  const title=liga?`${LEAGUES[liga.n].icon} ${LEAGUES[liga.n].name}`:story?story.name:net.on?'🌐 Partida online':'⚡ '+court;
  if(cine&&cine.carga){const[t1,...t2]=String(title).split(' · ');$('cargat').textContent=t1;$('cargas').textContent=t2.join(' · ')||'Preparando el partido…';const tips=['El saque flotante puede ir corto; el de potencia, no.','Toca cuando el aro se cierre: el golpe sale perfecto.','Buena recepción y buena colocación: remate mucho más fuerte.','En el aire, DEFENDER en vez de rematar hace una finta.'];
    $('cargaf').textContent='💡 '+tips[Math.random()*tips.length|0]}
  const goal=`A ${target} puntos`,skip=net.on?'':' · toca para empezar';
  const cup=n=>liga?`<small>🏆 ${n}</small>`:'';
  v.dataset.shot=type==='intro'?0:'';v.innerHTML=type==='intro'?`<div class="vstop">${title}<small>${goal}${skip}</small></div>
    <div class="vsrow">${teamCards(0,cup(rank.cups))}<div class="vsmid">VS</div>${teamCards(1,cup(liga&&liga.cups))}</div>`
    :`<div class="vstop">${won||two&&!net.on?'🏆 ¡VICTORIA!':'Derrota…'}<small>${S.score[0]} – ${S.score[1]} · toca para continuar</small></div><div></div>`;
  
}
// tarjetas de presentación: solo la placa con el nombre (al jugador ya se le ve detrás)
// los seniors no llevan nada debajo
function cardSub(t,i){
  const m=story&&story.c2&&window.C2&&C2.M.find(m=>m.id===story.c2);
  if(t!==myTeam())return!m?'RIVAL':m.lv==='senior'?'':m.bench?'ALEVÍN':m.lv==='base'?'CATEGORÍA BASE':'ESCUELA';
  return i===t*2?'CAPITÁN':'COMPAÑERO';
}
function cardList(t){
  const out=[];for(const i of[t*2,t*2+1]){if(i===1&&story&&story.solo)continue;out.push({i,name:names[i],look:lookOf(i),sub:cardSub(t,i)})}
  if(t&&S.bench&&story&&story.benchRiv)story.benchRiv.forEach(r=>out.push({i:-1,name:r.name,look:r.look,sub:'ALEVÍN'}));
  return out}
const COLOR_JEFE={George:'#3aa8ff',King:'#e11d2e',Santi:'#ffd21a','Jabalí':'#ff6a14',Sumu:'#ff2f9a',Samu:'#22c955','Odín':'#a678ff',Medina:'#1f6bff'};
const ICONO_JEFE={George:'🔥',King:'👑',Santi:'🥷','Jabalí':'🐗',Sumu:'🌪️',Samu:'🍃','Odín':'⚡',Medina:'🌊'};
const jefe=t=>{const m=t!==myTeam()&&story&&story.c2&&window.C2&&C2.M.find(m=>m.id===story.c2);return!!m&&m.lv==='senior'};
function teamCards(t,extra){
  const list=cardList(t),head=t===myTeam()?'TU EQUIPO':'RIVALES';
  return`<div class="vsteam ${t?'red':'blue'} n${list.length}${jefe(t)?' duelo':''}"><div class="vshead">${head}${extra||''}</div><div class="vscards">${list.map((p,k)=>
    `<div class="pc${jefe(t)?' epica':''}" data-i="${p.i}" style="--k:${k};--a:${COLOR_JEFE[p.name]||'#ffc93c'}">${jefe(t)?`<span class="pcstar">JEFE</span><i class="pcicon">${ICONO_JEFE[p.name]||'★'}</i>`:''}<img class="pclogo" alt="" hidden><div class="pcname${p.name.length>8?' largo':''}"><b>${p.name.replace(/[&<>"]/g,'')}</b></div><div class="pct">${p.sub}</div></div>`).join('')}</div></div>`}
// pantalla de carga: la cinemática no arranca hasta que los personajes están vestidos y la pista pintada
function listos(){
  const ok=m=>m.key&&m.listo===m.key;
  return men.every(ok)&&(!S.bench||C2.bench.every(ok))&&(!ref.c&&ref.c!==0||ref.kkDe===ref.c);
}
function cargando(now){
  const c=cine.carga,tarde=now-c.desde>9000;cine.t0=now;
  if(!listos()&&!tarde){c.n=0;return}
  if(!c.n++)renderer.compile(scene,camera); // los materiales, antes de que se vean
  if((c.n>12&&now-c.desde>1600)||tarde){cine.carga=null;$('carga').hidden=true;$('vs').hidden=false}
}
function stopCine(){ // quita la cinemática sin seguir con lo que venía detrás
  $('carga').hidden=true;if(!cine)return;cine=null;if(beam)beam.visible=true;for(const m of men)m.root.visible=true;$('vs').hidden=true;document.body.classList.remove('cine');
}
function endCine(skipped){
  if(!cine||performance.now()-cine.t0<600)return;
  if(skipped&&cine.online&&cine.type==='intro')return; // online empieza a la vez para todos
  const{type,done,online}=cine;stopCine();
  if(type==='intro'){if(!online)paused=false;return}
  done&&done();
}
$('vs').onclick=()=>endCine(true);
// cámara de las cinemáticas: vuelo de entrada y primer plano de los ganadores
function cineStep(){
  const now=performance.now(),t=(now-cine.t0)/1000,dt=Math.min(.05,(now-cine.last)/1000);cine.last=now;
  const ease=u=>u*u*(3-2*u);
  if(cine.carga)cargando(now);
  if(beam)beam.visible=true;
  for(const m of men)m.root.visible=true;
  if(cine.type==='intro'){
    const shot=t<3?0:t<5?1:t<7?2:3,u=ease(clamp((t-[0,3,5,7][shot])/[3,2,2,1.6][shot],0,1));$('vs').dataset.shot=shot;
    const d=myTeam()?-1:1; // todo se mira desde los fondos, que es lo que cabe en vertical
    if(shot===0){const x=-4.5+8*u;camera.position.set(x,8.2-.8*u,15);camera.lookAt(x*.55,.6,-2.4)} // de lado, recorriendo la pista
    else if(shot===2&&S.bench){ // los cuatro, ya colocados para recibir
      const todos=[S.p[2],S.p[3],...S.bench],s=side(1),cara=[men[2],men[3],C2.bench[0],C2.bench[1]],
        dist=(4.6)/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect)+1.2-.6*u;
      camera.position.set(s*2.3-s*dist,2.2+dist*.34,0);camera.lookAt(s*2.5,.7,0);
      if(beam)beam.visible=false;
      men[0].root.visible=men[1].root.visible=false;
      cara.forEach((m,n)=>{m.root.visible=true;m.body.rotation.y=Math.atan2(camera.position.x-todos[n].x,camera.position.z-todos[n].z)})}
    else if(shot<3){const k=shot===1?0:2,a=S.p[k],b=S.p[k+1],side=shot===1?1:-1,x=(a.x+b.x)/2,z=(a.z+b.z)/2,
        dist=(Math.abs(a.z-b.z)+1.5)/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect)+Math.abs(a.x-b.x)/2-.6*u; // que quepan los dos a lo ancho
      camera.position.set(x+side*dist,1.3+dist*.2,z);camera.lookAt(x,.9,z);
      if(beam)beam.visible=false;
      for(let n=0;n<4;n++)men[n].root.visible=n===k||n===k+1; // solo la pareja que se presenta
      for(const n of[k,k+1])men[n].body.rotation.y=Math.atan2(camera.position.x-S.p[n].x,camera.position.z-S.p[n].z)} // posan mirando a la cámara
    else{const play=camera.position.clone(); // placeCamera ya la ha dejado en su sitio de juego
      camera.position.set(-d*7,6,13).lerp(play,u);camera.lookAt(.3*d*u,1-.45*u,focus*u)}}
  else{S.t+=dt;const u=ease(Math.min(1,t/5)),d=myTeam()?-1:1,w=S.serving*2,
      a=-.34+.46*u,dist=7.4-1.3*u,cx=-d*2.4; // la cámara gira despacio alrededor de la pareja, con la red detrás
    camera.position.set(cx-d*Math.cos(a)*dist,3.45-.4*u,Math.sin(a)*dist);camera.lookAt(cx+d*.7,1.1,0);
    for(let n=0;n<4;n++)men[n].root.visible=n===w||n===w+1; // solo salen los campeones
    for(const n of[w,w+1])men[n].body.rotation.y=Math.atan2(camera.position.x-S.p[n].x,camera.position.z-S.p[n].z)}
  if(t>(cine.type==='intro'?INTRO:5.5))endCine();
}
// dos gestos distintos al azar para los campeones (todos menos el siuuu, que se va corriendo al córner).
// La semilla sale de los bailes del último punto, que ya van al azar y llegan igual a todos los móviles online
function winEmotes(w){
  const seed=[0,1,2,3].reduce((h,k)=>h*8+((S.emo||[])[k]|0),0)+S.score[0]*5+S.score[1]*11,a=seed%EMOTES,emo=[];
  emo[w*2]=1+a;emo[w*2+1]=1+(a+1+Math.floor(seed/EMOTES)%(EMOTES-1))%EMOTES;return emo}
function poseEnd(w){
  const d=myTeam()?-1:1,pos=[[-2.4,-.62],[-2.4,.62],[1.5,-1.75],[1.5,1.75]];
  // los ganadores celebran delante de la red; los perdedores no salen en la cinemática
  const order=w?[2,3,0,1]:[0,1,2,3];
  order.forEach((i,k)=>Object.assign(S.p[i],{x:d*pos[k][0],y:0,z:pos[k][1],vx:0,vz:0,swing:0,spike:0,dive:0,down:0,blk:false}));
  if(story&&story.solo&&!w)S.p[0].z=0; // sin pareja, el campeón en el centro del plano
  S.state='point';S.serving=w;S.t=.4;S.over=true;S.smash=null;S.lift=null;S.clash=false;S.six=false;S.emo=winEmotes(w);S.cel=[0,0,0,0];for(const i of[w*2,w*2+1])setGest(i,favGest(i,false));if(story&&story.solo&&!w)S.cel=[0,0,0,0];
  Object.assign(S.b,{x:0,y:R,z:4,vx:0,vy:0,vz:0});movers().forEach((o,i)=>{const q=was[i];q.x=o.x;q.y=o.y;q.z=o.z});paused=true;release();
}
function endLeague(){
  const won=S.score[0]>S.score[1];poseEnd(won?0:1);
  // las copas se apuntan ya, aunque se cierre la app durante la cinemática
  const before=rank.cups,cups=Math.max(0,before+(won?liga.win:-liga.loss));
  liga.res={won,before,cups,up:leagueOf(cups)>leagueOf(before),down:leagueOf(cups)<leagueOf(before)};delete rank.pend;
  rank.cups=cups;rank.best=Math.max(rank.best,cups);rank.streak=won?rank.streak+1:0;
  // estrellas de la tienda: más cuanto más alta la arena, y un extra en la primera victoria del día
  const hoy=new Date().toLocaleDateString('sv'),st=won?[4,5,6,8][liga.n]:1,extra=won&&rank.day!==hoy?15:0;
  if(extra)rank.day=hoy;rank.stars+=st+extra;liga.res.st=st+extra;liga.res.extra=extra;keep();club();
  startCine('end',showLeagueResult);
}
function showLeagueResult(){
  const{won,before,cups,up,down}=liga.res,n=leagueOf(cups),L=LEAGUES[n],next=LEAGUES[n+1],d=cups-before;
  const pct=c=>next?clamp((c-L.cups)/(next.cups-L.cups)*100,0,100):100,ready=GIFTS.filter(([c])=>c<=cups&&!rank.got.includes(c)).length;
  endStory=null;
  result(up?`🎉 ¡Nueva arena: ${L.name}!`:down?`⬇️ Bajas a ${L.name}`:won?'¡Victoria!':'Derrota','',(next?`${L.icon} ${cups} / ${next.cups} para ${next.name}`:`👑 ${cups} copas`)+(rank.streak>1?` · 🔥 Racha de ${rank.streak}`:''),'Otra batalla');
  const el=$('endstars');el.classList.add('cupcount');el.textContent=`🏆 ${before}`;
  $('endstreak').innerHTML=`<div class="pbar"><i style="width:${pct(up?L.cups:down?next.cups:before)}%"></i></div>`+`<p>⭐ +${liga.res.st}${liga.res.extra?' (incluye +15 por la primera victoria del día)':''}</p>`+(ready?`<p>🎁 Tienes ${ready} cofre${ready>1?'s':''} en el camino</p>`:'');
  const t0=performance.now(),tick=()=>{const u=Math.min(1,(performance.now()-t0)/1300);el.textContent=`🏆 ${Math.round(before+d*u)}  (${d>=0?'+':''}${d})`;if(u<1)requestAnimationFrame(tick)};
  setTimeout(()=>{const bar=$('endstreak').querySelector('.pbar i');if(bar)bar.style.width=pct(cups)+'%';tick()},250);
}
/* amigos: el servidor guarda solo nombre, copas y aspecto de cada uno */
const YO='voley-yo',CLUB=(window.GAME_SERVER||'wss://voley-parque.volleypark-ag.workers.dev').replace(/^ws/,'http')+'/club';
const hexId=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
let yo=null;try{yo=JSON.parse(localStorage.getItem(YO))}catch(e){}
if(!yo||!yo.id||!yo.key)yo={id:hexId(8),key:hexId(16),code:'',friends:[]};
yo.friends||=[];
const keepYo=()=>{try{localStorage.setItem(YO,JSON.stringify(yo))}catch(e){}};keepYo();
const ligaNick=()=>$('n0').value.trim()||CHARS[myLook().c];
const myIcon=()=>({logo:+(localStorage.getItem('voley-logo')??0)||0,fr:window.TIENDA?TIENDA.mine().fr|0:0});
const myCard=()=>{const e=window.TIENDA?TIENDA.mine():{};return{ti:e.ti|0,bg:e.bg|0,st:rank.stars,sk:rank.streak,fo:window.isFounder&&isFounder()?1:0}};
function iconImg(f){const img=new Image();img.alt='';if(window.LOGOS){const n=LOGOS.names[f.logo|0]?f.logo|0:0;img.src=LOGOS.url(n);
  if(f.fr&&window.TIENDA)TIENDA.badge(n,f.fr,src=>{img.src=src;img.className='framed'})}return img}
let clubBusy=false;
async function club(add,act){ // act: {yes:código} o {nope:código}
  if(clubBusy&&!add&&!act)return;clubBusy=true;
  const msg=t=>{$('clubmsg').textContent=t};
  let res=null;
  try{const r=await fetch(CLUB,{method:'POST',body:JSON.stringify({id:yo.id,key:yo.key,name:ligaNick(),cups:rank.cups,look:myLook(),...myIcon(),card:myCard(),add,...act})}),d=await r.json();
    if(!r.ok)throw d.error||'';
    yo.code=d.code;yo.friends=d.friends;yo.asks=d.asks||[];yo.out=d.out||[];yo.may=d.may||[];keepYo();asksDot();
    msg(add?(d.added?'¡Ya sois amigos!':d.sent?'Solicitud enviada.':'No existe ese código.'):act?.yes&&d.added?'¡Ya sois amigos!':'');if(add&&(d.added||d.sent))$('fcode').value='';
    res=d;
  }catch(e){msg(typeof e==='string'&&e?e:'Sin conexión: se muestran los últimos datos.')}
  clubBusy=false;const at=$('menu').dataset.screen;if(at==='home')leagues(true);else if(at==='friends')clubView();
  return res;
}
// al borrar la cuenta se sale de las listas de todos y este móvil empieza de cero en amigos
// el carnet de alguien del Top (lleva también mis datos: un servidor sin actualizar solo haría la sincronización normal)
window.clubCard=async code=>{try{const r=await fetch(CLUB,{method:'POST',body:JSON.stringify({op:'card',see:code,id:yo.id,key:yo.key,name:ligaNick(),cups:rank.cups,look:myLook(),...myIcon(),card:myCard()})});return r.ok&&(await r.json()).card||null}catch(e){return null}};
window.clubBye=async()=>{const old={id:yo.id,key:yo.key};yo={id:hexId(8),key:hexId(16),code:'',friends:[]};keepYo();
  try{await fetch(CLUB,{method:'POST',body:JSON.stringify({op:'bye',...old}),keepalive:true})}catch(e){}};
// al pasar a una cuenta que ya existía, los amigos de invitado se van con ella
window.clubMerge=async saved=>{let to=null;try{to=JSON.parse(saved)}catch(e){}if(!to||!to.id||to.id===yo.id)return;
  try{await fetch(CLUB,{method:'POST',body:JSON.stringify({op:'merge',id:to.id,key:to.key,old:{id:yo.id,key:yo.key}}),keepalive:true})}catch(e){}};
// con la pantalla de Amigos abierta, la lista se refresca sola
setInterval(()=>{if($('menu').dataset.screen==='friends'&&$('menu').style.display!=='none'&&!document.hidden&&!net.on)club()},15000);
// avisito en la pestaña Partidas cuando alguien quiere ser tu amigo
function asksDot(){document.querySelector('#tabs [data-go=friends]')?.classList.toggle('asks',!!yo.asks?.length)}
asksDot();
function askRows(){
  let box=$('asks');if(!box){box=document.createElement('div');box.id='asks';$('ranking').before(box)}
  const row=(f,buttons)=>{const d=document.createElement('div');d.className='fr';const n=document.createElement('span'),c=document.createElement('em');n.textContent=f.name;c.textContent='🏆 '+f.cups;d.append(iconImg(f),n,c);
    for(const[t,cls,fn]of buttons){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=t;b.onclick=()=>{b.disabled=true;fn()};d.append(b)}return d};
  const head=t=>{const b=document.createElement('b');b.textContent=t;return b},a=yo.asks||[],may=yo.may||[];
  box.replaceChildren(...(a.length?[head(`📨 Solicitudes (${a.length})`),...a.map(f=>row(f,[['✓ Aceptar','si',()=>club(undefined,{yes:f.code})],['✕','no',()=>club(undefined,{nope:f.code})]]))]:[]),
    ...(may.length?[head('👋 Quizá conozcas'),...may.map(f=>row(f,[['＋ Añadir','si',()=>club(f.code)]]))]:[]),
    ...(yo.out?.length?[Object.assign(document.createElement('small'),{textContent:`Esperando respuesta: ${yo.out.length}`})]:[]));
}
function clubView(){
  $('mycode').textContent=yo.code||'······';askRows();
  const all=[{name:ligaNick(),cups:rank.cups,me:true,...myIcon()},...yo.friends].sort((a,b)=>b.cups-a.cups);
  $('ranking').replaceChildren(...all.map((f,i)=>{const d=document.createElement('div');d.className='fr'+(f.me?' me_':'');
    const gap=f.cups-rank.cups,parts=[['i',i<3?['🥇','🥈','🥉'][i]:i+1],['span',f.name+(f.me?' (tú)':'')],['em','🏆 '+f.cups],['small',f.me?'':gap>0?`te saca ${gap}`:gap<0?`le sacas ${-gap}`:'empate']];
    for(const[t,v]of parts){const e=document.createElement(t);e.textContent=v;d.append(e)}d.insertBefore(iconImg(f),d.children[1]);
    d.tabIndex=0;d.setAttribute('role','button');d.onclick=()=>{if(window.openCard)openCard(f.me?null:f)};return d}));
  if(!yo.friends.length){const p=document.createElement('small');p.textContent='Pásale tu código a un amigo, o envíale una solicitud con el suyo.';$('ranking').append(p)}
}
$('fadd').onclick=()=>{const c=$('fcode').value.trim().toUpperCase();if(c.length!==6)return $('clubmsg').textContent='El código tiene 6 letras o números.';
  if(c===yo.code)return $('clubmsg').textContent='Ese es tu propio código.';$('clubmsg').textContent='Buscando…';club(c)};
$('newsbtn').onclick=showNews;$('newsok').onclick=()=>$('news').hidden=true;
$('newstut').onclick=()=>{$('news').hidden=true;startTutorial('home')};
$('copycode').onclick=async()=>{try{await navigator.clipboard.writeText(yo.code);$('clubmsg').textContent='Código copiado.'}catch(e){$('clubmsg').textContent='Apunta el código: '+yo.code}};
function openGift(c,stars){
  rank.got.push(c);rank.stars+=stars;keep();
  const box=$('chest');box.hidden=false;box.innerHTML=`<i>🎁</i><b>+${stars} ⭐</b><small>Toca para seguir</small>`;sfx('win');
  const t0=performance.now();box.onclick=()=>{if(performance.now()-t0>900){box.hidden=true;leagues()}};

}
function leagues(quiet){
  const won=CATS.filter((c,i)=>cleared[i]>=STAGES.length).length;
  $('storyhint').textContent=won<CATS.length?`🎁 Desbloquea personajes · ${won}/${CATS.length}`:'✅ Personajes desbloqueados';
  $('matename').textContent=mate===-2&&window.COMPA&&COMPA.listo()?'Con '+COMPA.data().name:mateOk(mate,[])?'Con '+CHARS[mate]:'Compañero sorpresa';
  const here=leagueOf(rank.cups),L=LEAGUES[here],next=LEAGUES[here+1];
  $('cups').textContent=`🏆 ${rank.cups}  ⭐ ${rank.stars}`;
  const rows=[...LEAGUES.map((l,n)=>({c:l.cups,l,n})),...GIFTS.map(([c,st])=>({c:c+.5,gift:c,st})),{c:rank.cups+.7,me:true},...yo.friends.map(f=>({c:f.cups+.6,friend:f}))].sort((a,b)=>b.c-a.c);
  let mine;
  $('road').replaceChildren(...rows.map(r=>{const d=document.createElement('div');
    if(r.l){const open=r.n<=here;d.className='rd gate'+(open?'':' lock');d.style.setProperty('--c',r.l.c);d.innerHTML=`<i>${open?r.l.icon:'🔒'}</i><b>${r.l.name}</b><small>${r.c} 🏆 · ${r.l.desc}</small>`}
    else if(r.friend){d.className='rd pal'+(rank.cups>=r.friend.cups?' got':'');const b=document.createElement('b');b.textContent=`👤 ${r.friend.name} · ${r.friend.cups} 🏆`;d.append(b)}
    else if(r.me){d.className='rd me got';d.innerHTML=`<b>📍 Tú · ${rank.cups} 🏆</b>`;mine=d}
    else{const reached=rank.cups>=r.gift,done=rank.got.includes(r.gift);d.className='rd'+(reached?' got':'');
      d.innerHTML=`<span>${r.gift} 🏆</span><button type="button" class="gift${done?' done':reached?' ready':''}" aria-label="Cofre de ${r.gift} copas">${done?'✔':'🎁'}</button><em>${r.st} ⭐</em>`;
      const b=d.querySelector('button');b.disabled=done||!reached;b.onclick=()=>openGift(r.gift,r.st)}
    return d}));
  const a=$('larena');a.style.setProperty('--c',L.c);
  const span=next?(rank.cups-L.cups)/(next.cups-L.cups)*100:100;
  a.innerHTML=`<span class="ahead"><i class="aico">${L.icon}</i><span><small class="akick">ARENA ${here+1} DE ${LEAGUES.length}</small><b>${L.name}</b></span></span>
    <span class="achips"><small>🎖️ ${L.title}</small><small>🏐 A ${L.pts} puntos</small>${rank.streak>1?`<small class="hot">🔥 ${rank.streak}</small>`:''}</span>
    <span class="agoal"><span class="pbar"><i style="width:${span}%"></i></span><i class="anext">${next?next.icon:'👑'}</i></span>
    <span class="afoot"><small>${next?`Te faltan <strong>${next.cups-rank.cups} 🏆</strong>`:'Arena máxima'}</small><small class="see">Ver el camino ›</small></span>`;
  if(!quiet)requestAnimationFrame(()=>{const box=$('road');if(mine)box.scrollTop=mine.offsetTop-box.clientHeight*.62});
}
function playSolo(){
  leaveRoom();save();story=null;liga=null;config();names=localNames();
  newGame();release();hide();paused=true;startCine('intro');
}
function playStory(c,n,round=0){
  leaveRoom();save();liga=null;config();story=stage(c,n,round);
  names=localNames();lvl=story.ai;target=story.pts;BAR=story.bar;two=false;both=$('whos').value==='2';
  newGame();S.court=story.court;S.score=story.start.slice();release();hide();paused=true;startCine('intro');
}
function end(){
  const w=S.score[0]>S.score[1]?0:1,score=`${S.score[0]} – ${S.score[1]}`,text=`Ganan ${names[w*2]} y ${names[w*2+1]}: ${score}`;
  if(net.on){broadcast({t:'end',text});return showEnd(text,w)}
  if(liga)return endLeague();
  poseEnd(w);startCine('end',()=>endResult(w,score,text));
}
function endResult(w,score,text){
  if(story&&story.c2)return C2.end(w,score);
  if(!story){endStory=null;return result(two?'🏆 Fin del partido':w?'Has perdido':'🏆 ¡Victoria!','',text,'Revancha')}
  const{cat:c,n,round,rounds}=story,won=w===0,line=`${score} contra ${story.name}`;
  if(won&&round<rounds-1){endStory=[c,n,round+1];return result('✅ Partido ganado','',line+'.','Siguiente partido'),$('endstreak').innerHTML=streakBar(rounds,round+1)}
  if(!won){endStory=[c,n,0];result('Casi…','',line+'.','Reintentar');if(rounds>1)$('endstreak').innerHTML=streakBar(rounds,round,true);return}
  const first=n>=cleared[c],last=n===STAGES.length-1,prize=CHARS[CATS[c].prize];
  cleared[c]=Math.max(cleared[c],n+1);try{localStorage.setItem(HIST,JSON.stringify(cleared))}catch(e){}
  endStory=!last?[c,n+1,0]:c<CATS.length-1?[c+1,0,0]:[c,n,0];cat=endStory[0];chosen=endStory[1];syncUI();
  result(last?(first?`🔓 ¡${prize} desbloqueado!`:'👑 ¡Jefe superado!'):'🏆 ¡Prueba superada!','',
    last&&first?`${line}. Ya puedes elegirlo en «Cambiar personaje»${CATS[c].prize===0?', y tienes la opción «Calvo» en el editor':''}.`:line,last?(c<CATS.length-1?'Siguiente categoría':'Repetir la final'):'Siguiente prueba');
  if(rounds>1)$('endstreak').innerHTML=streakBar(rounds,rounds);
  if(last&&first)unlockShow(c);
}
/* premio: el personaje aparece en sombra, se ilumina y gira entre confeti */
let unlocking=null;
function unlockShow(c){
  const who=c<0?GORILA:CATS[c].prize,box=$('unlock'),stageEl=$('ustage'),cv=document.createElement('canvas');
  unlockClose();stageEl.replaceChildren(cv);$('uname').textContent=CHARS[who];
  const extras=[];if(who===0)extras.push('💈 Peinado «Calvo»','✨ Peinado «Tormenta»','🎀 Peinados «Coleta alta» y «Dos coletas»');if(who===4)extras.push('🎀 Peinados «Trenza», «Moño alto» y «Dos moños»');if(c>=0&&c<CATS.length-1)extras.push('🗺️ Categoría '+CATS[c+1].name);
  $('uextra').replaceChildren(...extras.map(t=>{const e=document.createElement('span');e.textContent=t;return e}));
  $('uconfetti').replaceChildren(...Array.from({length:70},(_,i)=>{const e=document.createElement('i');
    e.style.cssText=`left:${Math.random()*100}%;background:${['#ffd34d','#ff5a5f','#3fb0ff','#7ee081','#c77dff'][i%5]};animation-delay:${1+Math.random()*2.5}s;animation-duration:${2.2+Math.random()*1.8}s`;return e}));
  box.hidden=false;box.classList.remove('shown');
  const job=unlocking={raf:0,timers:[]};
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(260,300,false);job.r=r;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,13/15,.1,20),d=new THREE.DirectionalLight(0xffffff,.55);
  cam.position.set(0,1.1,4.6);cam.lookAt(0,.92,0);d.position.set(2,4,5);sc.add(new THREE.HemisphereLight(0xffffff,0x887766,.95),d);
  makeModel({c:who},kk=>{if(unlocking!==job)return;
    const B=kk.bones,arms=['upperarml','lowerarml','upperarmr','lowerarmr'].map(n=>B[n]),shot=()=>arms.map(a=>a.quaternion.clone());
    for(const[k,x]of[['l',1],['r',-1]]){const v=new THREE.Vector3(x*.6,.8,.05).normalize();point3(B['upperarm'+k],B['lowerarm'+k],v);point3(B['lowerarm'+k],B['wrist'+k],v)}
    const up=shot();armsDown(kk);const down=shot();
    // silueta: el mismo muñeco pintado de oscuro hasta el destello (sin filtros, que en algunos móviles no se quitan)
    const real=[];kk.model.traverse(o=>{if(o.isMesh){real.push([o,o.material]);o.material=new THREE.MeshBasicMaterial({color:0x07080f,skinning:!!o.isSkinnedMesh})}});
    sc.add(kk.model);const size=kk.model.scale.x,t0=performance.now(),REVEAL=1.6;let shown=false;
    const frame=()=>{if(unlocking!==job)return;const t=(performance.now()-t0)/1000,m=kk.model;let y=0,turn=0,grow=1,lift=0,sway=0;
      if(t<REVEAL){ // tiembla cada vez más y se encoge antes de estallar
        const k=t/REVEAL;sway=Math.sin(t*38)*.11*k*k;grow=1+Math.sin(t*14)*.035*k-(k>.85?(k-.85)*1.2:0);turn=Math.sin(t*5)*.25*k}
      else{
        if(!shown){shown=true;real.forEach(([o,mat])=>{o.material.dispose();o.material=mat});box.classList.add('shown');play('unlock')}
        const u=t-REVEAL,spin=clamp(u/.85,0,1);
        if(u<.85){turn=smooth(spin)*Math.PI*4;y=Math.sin(spin*Math.PI)*.34;grow=1+Math.sin(clamp(u/.45,0,1)*Math.PI)*.22;lift=smooth(u/.25)}
        else{const h=(u-.85)%2.4; // lo celebra: dos saltitos con los brazos arriba y se queda posando
          const hop=h<.8?Math.abs(Math.sin(h/.4*Math.PI)):0;y=hop*.2;lift=h<1.1?1:1-smooth((h-1.1)/.35);if(h>2.1)lift=smooth((h-2.1)/.3);turn=Math.sin(u*1.3)*.45}
      }
      arms.forEach((a,n)=>a.quaternion.copy(down[n]).slerp(up[n],clamp(lift,0,1)));
      m.rotation.set(0,turn,sway);m.position.y=y;m.scale.setScalar(size*grow);
      r.render(sc,cam);job.raf=requestAnimationFrame(frame)};frame()});
  play('great');
}
function unlockClose(){
  $('unlock').hidden=true;const job=unlocking;unlocking=null;if(!job)return;
  cancelAnimationFrame(job.raf);job.timers.forEach(clearTimeout);if(job.r){job.r.dispose();job.r.forceContextLoss()}
}
const TUT=[
  {kind:'move',title:'Muévete',text:'Arrastra el dedo en el <u>joystick</u> (izquierda) y camina por tu campo.'},
  {kind:'float',title:'Saque flotante',text:'Pulsa <u>LANZAR</u> y después <u>FLOTANTE</u>. Es seguro y el balón baila en el aire. Apunta con el joystick.'},
  {kind:'power',title:'Saque de potencia',text:'Pulsa <u>LANZAR</u> y después <u>POTENCIA</u>. Es mucho más fuerte, pero puede fallar. Púlsalo cuando el aro se cierre: sale con aura y falla mucho menos.'},
  {kind:'recv',title:'1er toque: recibir',text:'Ponte dentro del círculo y pulsa <u>DEFENDER</u> cuando el aro se cierre.'},
  {kind:'set',title:'2º toque: colocar',text:'Justo debajo del balón, pulsa <u>DEFENDER</u> a tiempo. Una buena colocación enciende el balón.'},
  {kind:'spike',title:'3er toque: rematar',text:'Son <b>dos toques</b> y van por turnos. No pulses todavía: el juego se parará y te dirá cuándo. <u>① ¡SALTA!</u> y, ya arriba, <u>② ¡REMATA!</u>',
    solo:'Ahora tú, a cámara lenta: espera a que se encienda <u>¡SALTA!</u> y después toca <u>¡REMATA!</u>'},
  {kind:'feint',title:'Finta',text:'Empieza igual: <u>① ¡SALTA!</u> y, ya arriba, en vez de rematar, <u>② FINTA</u> (el botón azul). El balón cae corto, pegado a la red.',
    solo:'Ahora tú, a cámara lenta: <u>¡SALTA!</u> cuando se encienda y después el azul, <u>FINTA</u>.'},
  {kind:'block',title:'Bloqueo',text:'Cuando el rival remate, salta pegado a la barra. El juego se parará: toca <u>¡SALTA!</u> y tus manos tapan el balón.',
    solo:'Ahora tú, a cámara lenta: toca <u>¡SALTA!</u> justo cuando se encienda.'},
  {kind:'end'}];
function startTutorial(back){
  leaveRoom();save();liga=null;config();story=null;two=false;both=false;lvl=LV[0];target=99;BAR=2.7;
  names=localNames();newGame();S.court='night';S.tut={n:0,back,ok:0,wait:0,walked:0,rep:0,fail:0};release();hide();paused=false;tutSetup();
}
function tutCard(msg){
  const el=$('tut'),step=TUT[S.tut.n],end=step.kind==='end';
  el.innerHTML=end?`<b>¡Ya sabes lo básico!</b><ul>
    <li>Máximo 3 toques y nadie toca dos veces seguidas.</li><li>Buenos toques = aura azul; todo perfecto = aura lila.</li>
    <li>Mantén DEFENDER para mandarla al otro campo (en el segundo toque no: se coloca).</li><li>Si no llegas, te lanzas en plancha.</li><li>SALTO junto a la barra es un bloqueo.</li>
    <li>El saque de potencia siempre va largo. Para dejarla corta, usa el flotante.</li></ul>`
    :`<button type="button">Saltar tutorial</button><b>${S.tut.n+1}/${TUT.length-1} · ${step.title}</b><p>${S.tut.rep&&step.solo||step.text}</p>${msg?`<p class="msg">${msg}</p>`:''}`;
  if(end){const b=document.createElement('button');b.type='button';b.className='go';b.textContent='¡A jugar!';el.append(b);b.onclick=tutEnd}
  else el.querySelector('button').onclick=tutEnd;
}
function tutSetup(){
  const T=S.tut,kind=TUT[T.n].kind;S.tutHit=null;T.wait=0;T.ok=0;T.cue=null;T.nag=0;
  S.serving=kind==='move'?1:0;S.server=[0,0];setupServe();release();
  Object.assign(S,{text:'',chain:0,dug:false,first:false,super:false,hard:false,feint:false,blocked:-1,post:0,plan:{},smash:null,lift:null,over:false,freeze:0});
  if(kind==='end'){paused=true;tutCard();return}
  if(['recv','set','spike','feint','block'].includes(kind)){
    const put=(i,x,z)=>Object.assign(S.p[i],{x,z}),ball=(x,y,z,tx,ty,tz,apex)=>{Object.assign(S.b,{x,y,z,g:G,fl:false,safe:false,age:0});Object.assign(S.b,launch(tx,ty,tz,apex));S.top=apex};
    put(1,-4.8,2.3);S.state='play';S.toss=null;S.rally=1;
    if(kind==='recv'){put(0,-3.8,-1.6);Object.assign(S,{possess:1,touches:1,last:2});ball(2.6,2.2,.6,-2.8,1,-.6,BAR+1.6)}
    else if(kind==='set'){put(0,-1.8,.6);Object.assign(S,{possess:0,touches:1,last:1,first:true});ball(-3.6,1.4,1.6,-.95,1.9,-.2,3.9)}
    else if(kind==='block'){put(0,-.45,0);put(2,1.5,0);Object.assign(S,{possess:1,touches:3,last:2});ball(2.3,4.1,0,-2.6,R,0,4.25)} // remate del rival por encima de la barra
    else{put(0,-1.7,0);Object.assign(S,{possess:0,touches:2,last:1,first:true,chain:1});ball(-1.4,1.9,1.5,-.9,2.4,-.1,BAR+1.7)}
    S.freeze=1.6; // un momento para leer antes de que vuele
  }
  tutCard();
}
// remate y finta, paso a paso: la primera vez el juego se para en cada toque; la segunda va a cámara lenta
const attackStep=()=>S.tut&&['spike','feint','block'].includes(TUT[S.tut.n].kind); // pasos con parón y cámara lenta
function jumpSpot(){ // si saltara ahora, ¿cuándo y dónde le llegaría el balón a la mano?
  const b={...S.b,fl:false,sw:null};let y=0,v=4.3;
  for(let t=1/60;t<1.5;t+=1/60){fly(b,1/60);v-=G/60;y=Math.max(0,y+v/60);if(b.vy<0&&b.y-y<=2.1)return{t,x:b.x,z:b.z}}
  return null;
}
function tutHold(dt){
  const T=S.tut;if(!attackStep()||T.wait>0||S.state!=='play'){T.cue=null;return false}
  const p=S.p[0],inp=input[0],tap=inp.tap,air=p.y>0||p.vy>0,feint=TUT[T.n].kind==='feint',early=()=>{if(tap.jump||tap.def)T.nag=performance.now();inp.tap={}};
  if(T.cue==='done'){inp.tap={};return false}
  if(TUT[T.n].kind==='block'){ // un solo toque: saltar justo antes de que el balón llegue a la barra
    const t=S.b.vx<0?-S.b.x/S.b.vx:9;T.cue=t<=(T.rep?.45:.36)?'jump':'wait';
    if(T.cue==='jump'&&tap.jump){inp.tap={jump:true};T.cue='done';return false}
    early();return!T.rep&&T.cue==='jump';
  }
  if(!air){
    if(T.cue!=='jump'){const c=jumpSpot();T.cue=c&&c.t<=(T.rep?.5:.42)?'jump':'wait';
      if(c){const k=Math.min(1,dt*5);p.x+=(Math.min(c.x-.15,-.35)-p.x)*k;p.z+=(c.z-p.z)*k}} // te coloca debajo: aquí solo se aprenden los toques
    if(T.cue==='wait'){early();return false}
    if(tap.jump){inp.tap={jump:true};T.cue='air';return false}
    early();return!T.rep;
  }
  if(T.cue!=='hit'&&(p.vy<=.5||S.b.vy<0&&S.b.y-p.y<=2.4))T.cue='hit';
  if(T.rep?feint?tap.def:tap.jump:T.cue==='hit'&&(feint?tap.def:tap.jump)){inp.tap=feint?{def:true}:{jump:true};T.cue='done';return false}
  early();return!T.rep&&T.cue==='hit';
}
function tutStep(dt){
  const T=S.tut,kind=TUT[T.n].kind,say=(ok,msg,wait=2)=>{T.ok=ok;T.wait=wait;tutCard(msg)};
  if(T.wait>0){T.wait-=dt;if(T.wait<=0){
    if(T.ok){if(attackStep()&&!T.rep)T.rep=1;else{T.n++;T.walked=0;T.rep=0}T.fail=0}
    else if(T.rep&&++T.fail>=3){T.rep=0;T.fail=0} // si se atasca, vuelve la ayuda paso a paso
    tutSetup()}return}
  if(kind==='move'){S.t=0;const p=S.p[0];T.walked+=Math.hypot(p.vx||0,p.vz||0)*dt;if(T.walked>4)say(1,'¡Perfecto!',1.2);return}
  const h=S.tutHit;S.tutHit=null;
  if(h&&h.i===0){
    if(kind==='block')return h.type==='block'?say(1,T.rep?'¡Vaya muro!':'¡Bloqueado! Ahora tú solo.'):say(0,'Salta con las manos arriba, sin apartarte de la barra.');
    if(kind==='float')return h.type==='serve'?say(1,'¡Bien sacado!'):say(0,'Ese ha sido de potencia. Prueba con FLOTANTE.');
    if(kind==='power')return h.type==='jserve'?say(1,'¡Eso es potencia!'):say(0,'Ese ha sido flotante. Prueba con POTENCIA.');
    if(kind==='recv'||kind==='set')return say(1,S.judge&&S.judge.g===2?'¡PERFECTO!':'¡Bien!');
    if(kind==='spike')return h.type==='atk'?say(1,T.rep?'¡Remate!':'¡Eso es! Ahora tú solo.'):say(0,'Primero salta y, en el aire, toca ¡REMATA!');
    if(kind==='feint')return h.type==='atk'&&h.feint?say(1,T.rep?'¡Vaya finta!':'¡Eso es! Ahora tú solo.'):say(0,'En pleno salto, pulsa FINTA antes de golpear.');
  }
  if(S.state==='tutwait')say(0,kind==='spike'||kind==='feint'?'Casi. Salta y vuelve a tocar en el aire.':kind==='block'?'Casi. Salta justo cuando se encienda el botón.':'Casi. Vamos otra vez.',1.6);
}
function seenTutorial(){try{return!!localStorage.getItem('voley-tutorial')}catch(e){return true}}
function tutEnd(){
  const back=S.tut.back;try{localStorage.setItem('voley-tutorial','1')}catch(e){}
  S.tut=null;paused=true;release();screen('home');
  if(back==='tour'){cat=[0,1,2].find(i=>cleared[i]<STAGES.length)??2;chosen=Math.min(cleared[cat],STAGES.length-1);ladder()}
  if(back==='quick')$('play').parentNode.prepend($('courtrow'));
  screen(back);
}
function result(title,stars,text,again){paused=true;release();$('endstreak').innerHTML='';$('endstars').classList.remove('cupcount');$('endtitle').textContent=title;$('endstars').textContent=stars;$('msg').textContent=text;$('again').textContent=again;screen('end')}
function showEnd(text,w){ // online: celebración y vuelta a la sala
  const back=()=>{netMsg('🏆 '+text);screen('friends')};paused=true;release();
  if(net.me<0||!S)return back(); // el servidor no tiene pantalla
  if(w!==0&&w!==1)w=S.score[0]>S.score[1]?0:1;
  poseEnd(w);hide();startCine('end',back);
}
const FIELDS=['n0','who','whos','lvl','pts','bar','chr','court'];
const localNames=()=>[0,1,2,3].map(i=>{const c=lookOf(i).c;if(i===1&&!net.on&&compOn())return COMPA.data().name;if(liga&&i>1)return liga.riv[i-2].name;if(story&&story.c2&&i>1)return story.riv[i-2].name;return $('n'+i).value.trim()||(story&&i===2&&!isOpen(c)?'Jefe':CHARS[c])});
function config(){
  names=localNames();
  two=$('mode').value==='2';both=$('who').value==='2';lvl=LV[$('lvl').value];target=+$('pts').value;BAR=+$('bar').value;
}
const change=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('change'));syncUI()};
const button=(box,cls,text,click)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=click;box.appendChild(b);return b};
for(const id of['lvl','pts','bar','who','whos','court']){const box=document.createElement('div');box.className='seg';box.dataset.for=id;$(id).after(box);
  for(const o of $(id).options)button(box,'',o.text,()=>change(id,o.value)).dataset.v=o.value}
const save=()=>{try{localStorage.setItem('voley',JSON.stringify({v:40,...Object.fromEntries(FIELDS.map(f=>[f,$(f).value]))}))}catch(e){}};
document.querySelectorAll('.dots').forEach(box=>{for(const o of $(box.dataset.for).options){
  const b=button(box,'','',()=>change(box.dataset.for,o.value));b.dataset.v=o.value;b.style.background='#'+o.value;b.setAttribute('aria-label',o.text)}});
for(const o of $('chr').options){const b=button($('roster'),'','',()=>change('chr',o.value));b.dataset.v=o.value;
  if(+o.value===CUSTOM){b.className='own';b.innerHTML='<img alt=""><u>✏️</u>Mi personaje'}else{b.append(new Image(),o.text);b.firstChild.alt=''}}
// la tarjeta de «Mi personaje» enseña cómo está guardado ahora mismo
let snapT=0;
function mySnapshot(n=0){
  clearTimeout(snapT);
  const im=document.querySelector(`#roster [data-v="${CUSTOM}"] img`);if(!im)return;
  // al entrar puede que los modelos aún no hayan cargado: se reintenta hasta que salga
  if(!im.getAttribute('src')&&n<120)snapT=setTimeout(()=>mySnapshot(n+1),500);
  if(window.retrato)retrato({c:CUSTOM,cu:cleanCu(face),...myPerks(),...(window.C2&&C2.alevin()?{mini:1}:{}),casual:$('court').value!=='hall'},src=>im.src=src);
}
function setFace(i,v){
  face[i]=v;face=cleanCu(face);try{localStorage.setItem('voley-cara',JSON.stringify(face))}catch(e){}
  $('chr').dispatchEvent(new Event('change'));syncUI();
}
const faceSync=[];
// peinados que se ganan en la historia: índice → categoría cuyo jefe hay que vencer (0 Rafa, 1 Peras)
const HAIR_LOCK={0:0,5:0,8:0,9:0,10:1,11:1,12:1},lockedHair=h=>h in HAIR_LOCK&&!(cleared[HAIR_LOCK[h]]>=6)||!!window.C2&&!C2.tengo('h',h),lockedEye=e=>!!window.C2&&!C2.tengo('e',e);
{const box=$('editor'),row=label=>{const r=document.createElement('div');r.className='opt';const t=document.createElement('span');t.textContent=label;r.append(t);box.append(r);return r};
  for(const[i,label,list]of[[0,'Pelo',OPT.h],[1,'Ojos',OPT.e],[8,'Nariz',OPT.n],[2,'Cejas',OPT.b],[3,'Barba',OPT.f.slice(0,5)],[9,'Mano',['Diestro','Zurdo']]]){const r=row(label),n=list.length;
    const step=d=>{let v=(face[i]+d+n)%n;while(i===0&&(v===14||v===17||lockedHair(v))||i===1&&(v===2||v===4||lockedEye(v)))v=(v+d+n)%n;setFace(i,v)};
    button(r,'','‹',()=>step(-1));const v=document.createElement('b');r.append(v);button(r,'','›',()=>step(1));
    faceSync.push(()=>v.textContent=list[face[i]])}
  for(const[i,label,list]of[[4,'Piel',SKINS],[5,'Pelo y barba',HAIRS],[6,'Color cejas',HAIRS]]){const r=row(label),sw=document.createElement('div');sw.className='sw';r.append(sw);
    list.forEach((c,n)=>{const b=button(sw,'','',()=>setFace(i,n));b.style.background=c;b.setAttribute('aria-label',label+' '+(n+1))});
    faceSync.push(()=>[...sw.children].forEach((b,n)=>b.classList.toggle('on',n===face[i])))}
  const num=document.createElement('input');num.type='number';num.min=0;num.max=99;num.inputMode='numeric';num.setAttribute('aria-label','Dorsal');row('Dorsal').append(num);
  num.addEventListener('change',()=>setFace(7,num.value===''?12:+num.value));faceSync.push(()=>{if(document.activeElement!==num)num.value=face[7]});}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{
  const to=b.dataset.go;
  if(['tour','quick','friends'].includes(to)&&!seenTutorial())return startTutorial(to); // la primera vez, a aprender
  if(to==='tour'){cat=[0,1,2].find(i=>cleared[i]<STAGES.length)??2;chosen=Math.min(cleared[cat],STAGES.length-1);ladder()}
  if(to==='home'){save();if(net.on)leaveRoom(),lobbyOff();change('court','night')} // se vuelve siempre al parque
  
  if(to==='quick'){$('play').parentNode.prepend(...MATCHROWS.map($));MATCHROWS.forEach(r=>$(r).hidden=false)}
  if(to==='char'){editing=false;watch(false)}
  screen(to)}));
let editing=false; // el editor solo se despliega al pedirlo
function editorSync(){
  const mine=+$('chr').value===CUSTOM;if(!mine)editing=false;
  $('custom').hidden=!mine;$('editor').hidden=!editing;
  
}
$('custom').onclick=()=>{if(watching)watch(false);creator.open()};
function syncUI(){
  // en partida libre y online solo hay parque de noche y pabellón; día, tarde y Campeones se juegan en el modo carrera
  const courts=document.querySelector('.seg[data-for=court]');
  if(courts&&courts.children&&courts.children.length)for(const b of Array.from(courts.children))if(b.dataset.v==='night')b.textContent='Noche';
  for(const b of $('roster').children){const c=+b.dataset.v,open=isOpen(c);b.disabled=!open;b.hidden=c===GORILA&&!open;b.classList.toggle('secret',!open&&c!==GORILA);
    b.title=open?'':'Personaje secreto: se desbloquea en el modo historia';
    if(c!==CUSTOM){b.lastChild.textContent=open?CHARS[c]:'???';b.firstChild.alt=''}}
  if(lockedHair(face[0]))face[0]=1;if(lockedEye(face[1]))face[1]=0; // hay peinados que son premio de la historia
  editorSync();faceSync.forEach(f=>f());
  document.querySelectorAll('.seg,.dots,#roster').forEach(box=>{const v=$(box.dataset.for||'chr').value;[...box.children].forEach(b=>b.classList.toggle('on',b.dataset.v===v))});
  $('heroname').textContent=$('n0').value.trim()||CHARS[+$('chr').value];
  mySnapshot();

}

$('n0').addEventListener('input',syncUI);
$('court').addEventListener('change',()=>{if(S&&!net.on)S.court=$('court').value}); // el fondo del menú enseña el campo elegido
try{const o=JSON.parse(localStorage.getItem('voley')||'{}');delete o.court;FIELDS.forEach(f=>{if(o[f]!==undefined&&o[f]!==''&&!['Yo','Colega','Rival 1','Rival 2'].includes(o[f]))$(f).value=o[f]})}catch(e){}
if(!$('court').value)$('court').value='night';
if(!$('chr').value||!isOpen(+$('chr').value))$('chr').value='10'; // personaje guardado que ya no existe o que aún hay que ganar
syncUI();
if(pcode&&window.crypto&&crypto.subtle)codeHash(pcode).then(h=>{if(h===PHASH)return;premium=false;if(+$('chr').value===GORILA)$('chr').value='10';syncUI()});
// la casilla del código está plegada hasta que se pide
const promo=open=>{$('pbox').hidden=!open;$('pbox').style.display=open?'flex':'none';$('popen').setAttribute('aria-expanded',open);if(!open){$('pcode').value='';$('pmsg').hidden=true}};
$('popen').onclick=()=>{const open=$('pbox').hidden;promo(open);if(open)$('pcode').focus()};
$('pcode').onkeydown=e=>{if(e.key==='Enter')$('pok').click()};
$('pok').onclick=async()=>{
  const t=$('pcode').value,say=m=>{$('pmsg').hidden=false;$('pmsg').textContent=m};if(!pnorm(t))return;
  if(!(window.crypto&&crypto.subtle))return say('Este navegador no puede comprobar el código');
  $('pok').disabled=true;say('Comprobando…');const ok=await codeHash(t)===PHASH;$('pok').disabled=false;
  if(!ok)return say('Ese código no vale');
  premium=true;pcode=pnorm(t);try{localStorage.setItem(PKEY,pcode)}catch(e){}
  $('pcode').value='';say('⭐ Gorila desbloqueado: elígelo en Personaje');syncUI();gorilaThumb();unlockShow(-1);
};
/* ---------- salas online: el que crea la sala calcula la partida ---------- */
const PREFIX='voleyparque-',ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const myName=()=>$('n0').value.trim().slice(0,14)||CHARS[+$('chr').value];
const netMsg=t=>$('netmsg').textContent=t;
// la sesión solo se manda a nuestro servidor (para que ponga tu nombre de verdad), nunca al móvil de otro jugador
const helloMsg=()=>({t:'hello',v:VERSION,id:net.id,have:net.started,name:myName(),look:myLook(),...(net.conn&&net.conn.server&&window.cuenta&&cuenta.meta?{tk:cuenta.meta.token}:{})});
const peers=()=>net.seats.filter(q=>q&&q.conn);
// los mensajes viajan como texto, con los decimales recortados para que ocupen poco
const pack=m=>JSON.stringify(m,(k,v)=>typeof v==='number'&&v%1?Math.round(v*1000)/1000:v);
// lo que llega por la red no es de fiar: fuera los signos con los que se podría colar código
const unpack=x=>JSON.parse(x,(k,v)=>typeof v==='string'?v.replace(/[<>]/g,''):v);
const goodState=m=>{const t=m.S,at=o=>!!o&&[o.x,o.y,o.z].every(Number.isFinite);
  return!!t&&Array.isArray(t.p)&&t.p.length===4&&t.p.every(at)&&at(t.b)&&Array.isArray(t.score)&&Array.isArray(m.names)};
// lo que en un jugador está a cero no se envía (el invitado lo rellena): así cada estado cabe en un solo paquete
const PDEF={y:0,vy:0,cool:0,swing:0,dive:0,down:0,want:0,spike:0,fling:0,err:null,stamp:-1,g:0,pose:'',vx:0,vz:0,ix:0,iz:0,fresh:0,blk:false,jset:false};
const TIMERS={cool:1,swing:1,fresh:1};
const slim=S=>({...S,p:S.p.map(q=>Object.fromEntries(Object.entries(q).filter(([k,v])=>v!==PDEF[k]&&!(TIMERS[k]&&v<=0))))});
const sendTo=(conn,m)=>{if(conn&&conn.open)conn.send(pack(m))};
const toHost=m=>sendTo(net.conn,m);
const broadcast=m=>peers().forEach(q=>sendTo(q.conn,m));
function lobbyNames(){return net.seats.map(q=>q?q.name:null)}
const MATCHROWS=['courtrow','lvlrow','ptsrow','barrow']; // las opciones de partida libre, también en la sala
function showLobby(list,logos,eqs){
  $('online').hidden=true;$('lobby').hidden=false;const boss=net.host||net.owner; // quien creó la sala elige campo y empieza
  $('start').hidden=!boss;
  for(const r of MATCHROWS){$('start').before($(r));$(r).hidden=!boss}
  $('slots').replaceChildren(...[0,1,2,3].map(i=>{
    const b=document.createElement('button');b.className=(i<2?'blue':'red')+(i===net.me?' me':'');
    b.textContent=(i<2?'Azul':'Rojo')+' '+(i%2+1)+': '+(list[i]||'libre (máquina)');
    const lg=list[i]&&logos&&logos[i];if(Number.isInteger(lg)&&lg>=0&&lg<7&&window.LOGOS){const im=new Image();im.src=window.LOGOS.url(lg);im.alt='';im.style.cssText='width:26px;height:26px;vertical-align:middle;margin-right:7px';b.prepend(im)}
    if(list[i]&&eqs&&eqs[i]&&globalThis.TIENDA)TIENDA.lobby(b,lg,eqs[i]);
    b.onclick=()=>{if(list[i])return;if(net.host)moveSeat(net.me,i);else toHost({t:'slot',i})};return b}));
}
function refreshLobby(){
  const list=lobbyNames(),logos=net.seats.map(q=>q&&q.look&&q.look.lg!==undefined?q.look.lg:null),eqs=net.seats.map(q=>q&&q.look&&q.look.eq||null);showLobby(list,logos,eqs);
  peers().forEach(q=>sendTo(q.conn,{t:'lobby',list,logos,eqs,you:net.seats.indexOf(q),host:q===net.owner,code:net.code,started:net.started}));
}
function moveSeat(from,to){
  if(![0,1,2,3].includes(to)||net.seats[to]||!net.seats[from])return;
  net.seats[to]=net.seats[from];net.seats[from]=null;if(net.me===from)net.me=to;
  if(net.started)setNames();refreshLobby();
}
function setNames(){names=net.seats.map((q,i)=>q?q.name:CHARS[defaultLook(i).c]);net.looks=net.seats.map((q,i)=>{const mate=net.seats[i^1];return q?cleanLook(q.look,i):dressAs(cleanLook(null,i),mate&&mate.look)})}
const PEER_OPTS=window.PEER_OPTS||{};
// servidor de partidas propio (vacío = como siempre: calcula el móvil de quien crea la sala)
const SERVER=window.GAME_SERVER||'wss://voley-parque.volleypark-ag.workers.dev';
const newCode=()=>Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');
// con servidor, todos entran igual (también quien crea la sala); si no responde, se usa el sistema de siempre
function joinServer(code,create,fallback){
  leaveRoom();two=both=false;netMsg(create?'Creando sala…':'Conectando…');
  const tries=net.tries={dead:false,timer:0,hello:0,peer:null,relay:null,server:true};
  net.id=Math.random().toString(36).slice(2,10);net.jc=net.dc=0;
  let drops=0;
  const open=again=>{
    let ws;try{ws=new WebSocket(SERVER+'/sala/'+code+(create&&!again?'?crear':''))}catch(e){return fallback()}
    const link={get open(){return ws.readyState===1},send:t=>ws.send(t),close:()=>ws.close(),backlog:()=>ws.bufferedAmount,relay:false,server:true};
    const give=()=>{clearTimeout(tries.timer);ws.onclose=ws.onmessage=ws.onopen=null;try{ws.close()}catch(e){}fallback()};
    if(!again)tries.timer=setTimeout(give,6000);
    ws.onopen=()=>{if(net.tries!==tries)return ws.close();net.conn=link;toHost(helloMsg())};
    ws.onmessage=e=>{let m;try{m=unpack(e.data)}catch(x){return}
      if(net.tries!==tries||!m||typeof m!=='object')return;
      if(m.t==='nosala'){if(again){leaveRoom();return showMenu('Se ha cerrado la sala.')}return give()}
      if(m.t==='ocupada'){clearTimeout(tries.timer);return joinServer(newCode(),true,fallback)}
      clearTimeout(tries.timer);drops=0;net.on=true;net.host=false;net.got=performance.now();onHostData(m)};
    ws.onclose=()=>{if(net.tries!==tries)return;
      if(!net.on){if(!again)give();return}
      if(++drops>8){leaveRoom();return showMenu('Se ha perdido la conexión con la sala.')}
      setTimeout(()=>net.tries===tries&&open(true),1000)}; // corte: se vuelve a entrar y se recupera el sitio
  };
  tries.rescue=()=>{};
  open(false);
}
const RELAYS=window.RELAYS||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
const topic=code=>'volleypark/'+code;
// cliente MQTT mínimo (solo publicar y suscribirse), con reconexión automática
function relay(url,subs,onmsg,onopen){
  const enc=new TextEncoder(),dec=new TextDecoder();let ws,buf=[],ping,dead=false,retry;
  const str=t=>{const b=enc.encode(t);return[b.length>>8,b.length&255,...b]};
  const packet=(head,body)=>{const h=[head];let n=body.length;do{let d=n%128;n=n/128|0;h.push(n?d|128:d)}while(n);const out=new Uint8Array(h.length+body.length);out.set(h);out.set(body,h.length);return out};
  const c={ok:false,
    pub(t,text){if(!c.ok)return;const a=str(t),b=enc.encode(text),body=new Uint8Array(a.length+b.length);body.set(a);body.set(b,a.length);ws.send(packet(0x30,body))},
    backlog:()=>ws?ws.bufferedAmount:0,
    end(){dead=true;c.ok=false;clearInterval(ping);clearTimeout(retry);try{ws.close()}catch(e){}}};
  const open=()=>{
    try{ws=new WebSocket(url,'mqtt')}catch(e){return}
    ws.binaryType='arraybuffer';buf=[];
    ws.onopen=()=>ws.send(packet(0x10,new Uint8Array([...str('MQTT'),4,2,0,30,...str('vp'+Math.random().toString(36).slice(2,12))])));
    ws.onmessage=e=>{
      for(const x of new Uint8Array(e.data))buf.push(x);
      for(;;){let n=0,m=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128);
        if(buf.length<i+n)return;const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(type===2){subs.forEach((t,k)=>ws.send(packet(0x82,new Uint8Array([0,k+1,...str(t),0]))));ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xc0,0])),10000)}
        else if(type===9){if(body[1]===subs.length&&!c.ok){c.ok=true;onopen&&onopen()}}
        else if(type===3){const l=body[0]<<8|body[1];onmsg(dec.decode(new Uint8Array(body.slice(2,2+l))),dec.decode(new Uint8Array(body.slice(2+l))))}
      }
    };
    ws.onclose=()=>{c.ok=false;clearInterval(ping);if(!dead)retry=setTimeout(open,1500)};
  };
  open();return c;
}
// una conexión (directa o por servidor) vista siempre igual
function direct(conn){
  return{get open(){return conn.open},send:t=>conn.send(t),close:()=>conn.close(),backlog:()=>conn.dataChannel?conn.dataChannel.bufferedAmount:0,relay:false};
}
function createRoom(){
  if(SERVER)return joinServer(newCode(),true,peerCreate);
  peerCreate();
}
function peerCreate(){
  leaveRoom();
  net.code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');
  netMsg('Creando sala…');
  const code=net.code;
  const ready=()=>{if(net.on)return;net.on=net.host=true;net.me=0;net.seats=[{name:myName(),look:myLook(),pad:input[0]},null,null,null];net.looks=null;$('roomcode').textContent=code;netMsg('Pasa el código o el enlace a tus amigos.');refreshLobby()};
  net.relays=RELAYS.map(url=>{
    const r=relay(url,[topic(code)+'/up'],(t,text)=>{
      let d;try{d=unpack(text)}catch(e){return}
      if(!d||typeof d!=='object')return;
      const id=String(d.g).slice(0,12),key=url+id;let link=net.links.get(key);
      if(!link){
        if(!d.m||d.m.t!=='hello')return;
        link={relay:true,via:r,open:true,send:x=>r.pub(topic(code)+'/d/'+id,x),backlog:()=>r.backlog(),
          close(){link.open=false;net.links.delete(key)}};
        net.links.set(key,link);link.feed=accept(link);
      }
      link.feed.data(d.m);
    },ready);return r});
  if(window.Peer){
    const peer=net.peer=new Peer(PREFIX+code,PEER_OPTS);
    peer.on('open',ready);
    peer.on('error',()=>{}); // si falla, queda el servidor
    peer.on('disconnected',()=>setTimeout(()=>{if(net.peer===peer&&!peer.destroyed)peer.reconnect()},2000));
    peer.on('connection',conn=>{
      const link=direct(conn),feed=accept(link);link.feed=feed;
      conn.on('data',x=>{try{feed.data(unpack(x))}catch(e){console.warn(e)}});
      conn.on('close',feed.gone);conn.on('error',feed.gone);
    });
  }
  setTimeout(()=>{if(net.code===code&&!net.on)netMsg('No consigo crear la sala. Revisa la conexión a internet.')},10000);
}
// anfitrión: atiende a un invitado
function accept(conn){
  let seat=null;
  function gone(){const i=net.seats.indexOf(seat);if(i<0||!seat||seat.conn!==conn)return;/* si ya volvió por otra conexión, se queda */net.seats[i]=null;if(net.owner===seat)net.owner=net.seats.find(q=>q)||null;if(net.started)setNames();refreshLobby();netMsg(seat.name+' ha salido')}
  function data(m){
    if(!m||typeof m!=='object')return;
    if(seat)seat.seen=performance.now();
    if(m.t==='hello'){
      if(m.v!==VERSION){sendTo(conn,{t:'end',text:'Versiones distintas. Actualizad todos el juego (Ajustes → Actualizar) y volved a entrar.'});if(!seat)netMsg('Alguien intenta entrar con otra versión: que actualice el juego.');return}
      if(seat){if(seat.conn===conn)refreshLobby();return}
      const id=String(m.id||'').slice(0,12),old=id&&net.seats.find(q=>q&&q.id===id);
      if(old){ // el mismo móvil que vuelve tras un corte: recupera su sitio
        const prev=old.conn;seat=old;Object.assign(seat,{conn,seen:performance.now(),at:0});
        if(prev!==conn)try{prev.close()}catch(e){}
        refreshLobby();if(net.started&&!m.have)sendTo(conn,{t:'start'});return}
      const i=[0,2,1,3].find(n=>!net.seats[n]);
      if(i===undefined){sendTo(conn,{t:'full'});if(conn.relay)conn.close();return}
      seat=net.seats[i]={id,jc:0,dc:0,name:String(m.name).slice(0,14)||'Amigo',look:cleanLook(m.look,i),conn,pad:newInput(),seen:performance.now(),n:0};
      if(!net.owner)net.owner=seat;
      refreshLobby();if(net.started){setNames();sendTo(conn,{t:'start'})}
      return;
    }
    if(!seat||net.seats.indexOf(seat)<0){sendTo(conn,{t:'gone'});return}
    if(seat.conn!==conn)return; // restos de la conexión anterior
    if(m.t==='ping')sendTo(conn,{t:'pong',ts:m.ts});
    else if(m.t==='start'){if(seat===net.owner&&(!net.started||paused)){for(const[k,ok]of[['court',['night','hall']],['lvl',['0','1','2']],['pts',['7','11','21']],['bar',['2.3','2.7','3.1']]])if(ok.includes(m[k]))$(k).value=m[k];startOnline()}}
    else if(m.t==='bye'){gone();conn.close()}
    else if(m.t==='look'){seat.look=cleanLook(m.look,net.seats.indexOf(seat));if(net.started)setNames()}
    else if(m.t==='slot')moveSeat(net.seats.indexOf(seat),m.i|0);
    else if(m.t==='in'){
      const pad=seat.pad,late=m.n<=seat.n;seat.at=performance.now();
      if(!late){seat.n=m.n;pad.wx=clamp(+m.x||0,-1,1);pad.wz=clamp(+m.z||0,-1,1);if(m.def&&!pad.held.def)pad.hold=0;pad.held.def=!!m.def}
      pad.lag=clamp((+m.lag||0)/1000,0,.35);seat.ack=m.a|0;
      // los toques llegan contados: si un mensaje se pierde, el siguiente lo trae igual
      const jc=m.jc|0,dc=m.dc|0;
      if(jc>seat.jc){seat.jc=jc;pad.tap.jump=true}else if(m.jc===undefined&&m.tj)pad.tap.jump=true;
      if(dc>seat.dc){seat.dc=dc;pad.tap.def=true;pad.hold=0}else if(m.dc===undefined&&m.td){pad.tap.def=true;pad.hold=0}
    }
  }
  return{data,gone};
}
function joinRoom(){
  const code=$('code').value.trim().toUpperCase();
  if(code.length!==4)return netMsg('Escribe el código de 4 letras.');
  if(SERVER)return joinServer(code,false,()=>peerJoin(code));
  peerJoin(code);
}
function peerJoin(code){
  leaveRoom();two=both=false;netMsg('Conectando…');
  const tries=net.tries={dead:false,timer:0,hello:0,peer:null,relay:null};
  net.id=Math.random().toString(36).slice(2,10);net.jc=net.dc=0;
  const hello=()=>toHost(helloMsg());
  const drop=()=>{clearTimeout(tries.timer);clearInterval(tries.hello);if(tries.peer){tries.peer.destroy();tries.peer=null}if(tries.relay){tries.relay.end();tries.relay=null}net.conn=null};
  const receive=x=>{let m;try{m=unpack(x)}catch(e){return}
    if(!m||typeof m!=='object')return;
    if(net.tries!==tries)return;
    if(!net.on||tries.back){clearTimeout(tries.timer);clearInterval(tries.hello);tries.back=false;net.on=true;net.host=false;net.peer=tries.peer;net.relays=tries.relay?[tries.relay]:[]}
    net.got=performance.now();onHostData(m)};
  const viaRelay=k=>{
    if(net.tries!==tries)return;drop();
    if(k>=RELAYS.length){netMsg('No encuentro la sala '+code+'. Revisa el código y que quien la creó siga en la pantalla del juego.');return}
    netMsg('Conectando por servidor…');
    const g=Math.random().toString(36).slice(2,10),T=topic(code);
    const r=tries.relay=relay(RELAYS[k],[T+'/d/'+g,T+'/s'],(t,x)=>receive(x),()=>{
      net.conn={relay:true,get open(){return r.ok},send:x=>r.pub(T+'/up','{"g":"'+g+'","m":'+x+'}'),backlog:()=>r.backlog(),close(){}};
      hello();clearInterval(tries.hello);if(!net.on||tries.back)tries.hello=setInterval(hello,1200)});
    tries.timer=setTimeout(()=>viaRelay(k+1),6000);setTimeout(()=>tries.upgrade&&tries.upgrade(),9000);
  };
  // si la conexión se queda muda en mitad del partido, se sigue por el servidor sin perder el sitio
  tries.rescue=()=>{if(tries.back||net.tries!==tries)return;tries.back=true;net.got=performance.now();viaRelay(0)};
  // quien ha tenido que entrar por el servidor prueba después, sin cortar, a pasar a conexión directa
  tries.upgrade=()=>{
    if(tries.upped||net.tries!==tries||!net.on||!net.conn||!net.conn.relay||!window.Peer||window.FORCE_RELAY)return;tries.upped=true;
    const peer=new Peer(PEER_OPTS),give=setTimeout(()=>peer.destroy(),12000);
    peer.on('error',()=>{});
    peer.on('open',()=>{const conn=peer.connect(PREFIX+code,{reliable:false,serialization:'raw'});let link;
      conn.on('open',()=>{clearTimeout(give);if(net.tries!==tries||!net.on)return peer.destroy();
        tries.peer=net.peer=peer;net.conn=link=direct(conn);net.rtt=0;hello()});
      conn.on('data',receive);
      conn.on('close',()=>{if(net.on&&link&&net.conn===link)tries.rescue()})});
  };
  if(!window.Peer||window.FORCE_RELAY||/[?&]relay=1/.test(location.search))return viaRelay(0);
  const peer=tries.peer=new Peer(PEER_OPTS);
  tries.timer=setTimeout(()=>viaRelay(0),7000); // en redes distintas la conexión directa no siempre es posible
  peer.on('error',()=>{if(!net.on&&tries.peer===peer)viaRelay(0)});
  peer.on('open',()=>{
    const conn=peer.connect(PREFIX+code,{reliable:false,serialization:'raw'});
    let link;conn.on('open',()=>{if(tries.peer!==peer)return;net.conn=link=direct(conn);hello()});
    conn.on('data',receive);
    conn.on('close',()=>{if(net.on&&link&&net.conn===link)tries.rescue()}); // si la sala se cerró de verdad, llega antes el aviso
  });
}
function onHostData(m){
  if(m.t==='lobby'){net.me=m.you;net.owner=!!m.host;net.code=m.code;net.started=net.started||m.started;$('roomcode').textContent=m.code;if(!net.started){showLobby(m.list,m.logos,m.eqs);netMsg(net.owner?'':'Esperando a que el anfitrión empiece…')}else showLobby(m.list,m.logos,m.eqs)}
  else if(m.t==='full'){leaveRoom();netMsg('La sala está llena.')}
  else if(m.t==='gone'){leaveRoom();showMenu('Se ha cerrado la sala.')}
  else if(m.t==='pong')net.rtt=net.rtt?net.rtt*.7+(performance.now()-m.ts)*.3:performance.now()-m.ts;
  else if(m.t==='start'){stopCine();story=null;liga=null;net.started=true;release();applyQuality();awake();paused=false;hide()}
  else if(m.t==='s'){
    if(m.S&&Array.isArray(m.S.p))m.S.p=m.S.p.map(q=>({...PDEF,...q})); // se rellena lo que no viaja, antes de comprobarlo
    if(m.names)net.info={names:m.names,looks:m.looks,bar:m.bar,target:m.target};else Object.assign(m,net.info);
    if(!S||m.q<=net.last||!goodState(m))return; // un estado que llega tarde ya no sirve
    if(cine&&cine.type==='end'){if(!(m.S.intro>0))return;stopCine()} // no pisar la celebración
    if(!net.started){story=null;liga=null;net.started=true;release();paused=false;hide()} // por si se perdió el aviso de empezar
    net.last=m.q;
    if(!paused&&net.stateAt&&performance.now()-net.stateAt>150)stats.cuts++; // un corte: más de 0,15 s sin noticias
    m.S.score=[m.S.score[0]|0,m.S.score[1]|0];
    const old=S;S=m.S;
    // si el paquete llega con retraso, se adelanta lo que se ha perdido por el camino: así los tirones de la red no se ven
    const late=lateness(m.h);if(S.state==='play'&&!(S.freeze>0))for(let left=late;left>1e-3;left-=1/120)coast(Math.min(left,1/120));
    smoothFrom(old,S);names=[0,1,2,3].map(i=>String(m.names[i]||'').slice(0,14));net.looks=m.looks;BAR=m.bar;target=m.target||target;net.stateAt=performance.now();
    if(S.intro>1&&!cine)startCine('intro',null,clamp(INTRO-S.intro,0,INTRO));
  }
  else if(m.t==='end')showEnd(m.text);
}
// retraso de cada paquete respecto al más rápido que ha llegado (los relojes de cada móvil no coinciden, solo importa la diferencia)
let fastest=null;
const stats={cuts:0,frames:0,at:0};
function lateness(sent){
  if(!Number.isFinite(sent))return 0;
  const off=performance.now()-sent;
  fastest=fastest===null||Math.abs(off-fastest)>5000?off:Math.min(off,fastest+.3); // sube despacio por si cambia la red
  return clamp((off-fastest)/1000,0,.2);
}
// el invitado corrige poco a poco las diferencias en vez de dar saltos
let myJump=0; // momento en que el invitado ha pulsado saltar
const sm={p:[0,1,2,3].map(()=>({x:0,y:0,z:0})),b:{x:0,y:0,z:0},lx:0,lz:0};
function smoothFrom(a,b){
  const fix=(o,old,now,max)=>{if(!old||!now)return;const x=old.x+o.x-now.x,y=old.y+o.y-now.y,z=old.z+o.z-now.z,far=Math.hypot(x,y,z)>max;Object.assign(o,far?{x:0,y:0,z:0}:{x,y,z})};
  sm.p.forEach((o,i)=>fix(o,a.p[i],b.p[i],1.2));fix(sm.b,a.b,b.b,2);
}
function drawGuest(dt){
  const k=Math.exp(-dt/.07);[...sm.p,sm.b].forEach(o=>{o.x*=k;o.y*=k;o.z*=k});
  const me=S.p[net.me],[wx,wz]=worldDir(input[0]),free=S.state==='play'&&!paused&&me.dive<=0&&!(me.down>0),T=Math.min(.15,net.rtt/1200);
  const f=Math.min(1,dt*14);
  const ja=myJump?(performance.now()-myJump)/1000:9,jumping=ja<.9+net.rtt/1000&&!paused;if(!jumping)myJump=0;
  const gap=clamp((performance.now()-net.stateAt)/1000-.08,0,.3); // microcorte: sigue a tu joystick aunque no lleguen noticias
  sm.lx+=((free?wx*SPEED*T+(wx*SPEED-(me.vx||0))*gap:0)-sm.lx)*f;sm.lz+=((free?wz*SPEED*T+(wz*SPEED-(me.vz||0))*gap:0)-sm.lz)*f; // tu jugador responde sin esperar al anfitrión
  const all=[...S.p,S.b],keep=all.map(o=>[o.x,o.y,o.z]);
  all.forEach((o,i)=>{const d=i<4?sm.p[i]:sm.b;o.x+=d.x;o.y=Math.max(0,o.y+d.y);o.z+=d.z});me.x+=sm.lx;me.z+=sm.lz;if(jumping)me.y=Math.max(0,4.3*ja-G*ja*ja/2);
  draw();
  all.forEach((o,i)=>{[o.x,o.y,o.z]=keep[i]});
}
function leaveRoom(){
  const{peer,relays,tries,conn,host,on}=net;
  if(on){if(host)broadcast({t:'gone'});else sendTo(conn,{t:'bye'})}
  if(tries){clearTimeout(tries.timer);clearInterval(tries.hello)}
  Object.assign(net,{on:false,owner:false,host:false,me:0,peer:null,conn:null,relays:[],tries:null,links:new Map(),seats:[null,null,null,null],started:false,seq:0,last:0,rtt:0});
  Object.assign(sm,{lx:0,lz:0});fastest=null;stats.cuts=0;net.info=net.meta=undefined;[...sm.p,sm.b].forEach(o=>Object.assign(o,{x:0,y:0,z:0}));
  setTimeout(()=>{[...relays,tries&&tries.relay].forEach(r=>r&&r.end());for(const p of new Set([peer,tries&&tries.peer]))p&&p.destroy()},150);
}
function lobbyOff(){$('courtrow').hidden=false;$('lobby').hidden=true;$('online').hidden=false;netMsg('')}
function showMenu(msg){hush();lobbyOff();paused=true;release();netMsg(msg||'');screen('friends')}
// envía el estado (anfitrión) o los mandos (invitado)
function netTick(now){
  if(!net.on||!net.started)return;
  if(net.host){
    for(const q of peers())if(now-(q.at||0)>1500){q.pad.wx=q.pad.wz=0;q.pad.held={}}
    if(now-net.sent>=30){
      net.sent=now;const q=++net.seq,meta=pack([names,net.looks,BAR,target]),full=meta!==net.meta||q%16===1; // nombres y aspectos, solo al cambiar y cada medio segundo
      net.meta=meta;
      const text=pack({t:'s',q,h:Math.round(now),S:slim(S),...(full?{names,looks:net.looks,bar:BAR,target}:{})}),via=new Set();
      for(const{conn,ack}of peers()){
        if(ack>0&&q-ack>24&&q%5)continue; // conexión atascada: menos mensajes hasta que se ponga al día, sin cola
        if(!conn.relay){if(conn.open&&conn.backlog()<5000)conn.send(text)} // si la red va atascada, mejor saltarse uno
        else via.add(conn.via);
      }
      if(q%3)for(const r of via)if(r.backlog()<3500)r.pub(topic(net.code)+'/s',text); // por servidor, 20 veces por segundo
    }
  }else if(net.conn&&net.conn.open){
    const i=input[0],tj=!!i.tap.jump,td=!!i.tap.def,[x,z]=worldDir(i),key=x.toFixed(2)+z.toFixed(2)+!!i.held.def;
    if(tj)net.jc++;if(td)net.dc++;
    const me=S.p[net.me];
    if(tj&&!myJump&&me&&!(me.y>0)&&!(me.down>0)&&!(me.dive>0)&&(S.state==='play'||S.state==='serve'&&net.me!==S.serving*2+S.server[S.serving]))myJump=now;
    if(tj||td||key!==net.key&&now-net.sent>33||now-net.sent>66){
      net.sent=now;net.key=key;toHost({t:'in',n:++net.seq,x,z,def:!!i.held.def,tj,td,jc:net.jc,dc:net.dc,lag:net.rtt|0,a:net.last});i.tap={};
    }
  }
}
// el invitado mueve las cosas entre un estado recibido y el siguiente
function coast(dt){
  S.t+=dt;swingStep(dt,false);
  if(S.state==='serve'){if(S.toss!==null){S.b.vy-=G*dt;S.b.y+=S.b.vy*dt}}else bounce(dt);
  S.p.forEach(p=>{p.swing-=dt;p.dive=Math.max(0,p.dive-dt);p.x+=(p.vx||0)*dt;p.z+=(p.vz||0)*dt;if(p.y>0||p.vy>0){p.vy-=G*dt;p.y=Math.max(0,p.y+p.vy*dt)}});
}
function startOnline(){
  if(!net.host){if(net.owner)toHost({t:'start',court:$('court').value,lvl:$('lvl').value,pts:$('pts').value,bar:$('bar').value});return}
  story=null;liga=null;stopCine();config();newGame();setNames();S.intro=INTRO+.2;net.started=true;release();applyQuality();
  broadcast({t:'start'});hide();paused=false;if(net.me>=0)startCine('intro');
  awake();
}
// pantalla siempre encendida durante la partida: si el móvil se apaga, se corta
function awake(){if(net.on&&net.started&&!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})}
document.addEventListener('visibilitychange',awake);
addEventListener('pagehide',()=>{if(!net.host)toHost({t:'bye'})});
// latido: mide el retardo y detecta a quien se ha quedado sin conexión
setInterval(()=>{
  const now=performance.now(),el=$('ping');
  if(net.on&&!net.host){
    toHost({t:'ping',ts:now});
    if(now-net.got>20000){leaveRoom();showMenu('Se ha perdido la conexión con la sala.')}
    else if(net.started&&now-net.got>4000&&!document.hidden&&net.conn&&!net.conn.relay)net.tries&&net.tries.rescue();
  }else if(net.on){
    for(const q of peers())if(now-q.seen>30000){const c=q.conn;c.feed.gone();c.close()}
  }
  el.hidden=!(net.on&&!net.host&&net.started&&net.rtt);
  const mute=now-net.stateAt>1500;
  if(!el.hidden)el.textContent=mute?'⏳ Esperando al anfitrión…':(net.conn&&net.conn.server?window.GAME_LABEL||'Cloudflare':net.conn&&net.conn.relay?'Servidor':'Directo')+' · '+Math.round(net.rtt)+' ms · '+Math.round(stats.frames*1000/Math.max(1,now-stats.at))+' fps · '+stats.cuts+' cortes';
  stats.frames=0;stats.at=now;
},1000);
LOOK.forEach(f=>$(f).addEventListener('change',()=>{
  try{const o=JSON.parse(localStorage.getItem('voley')||'{}');LOOK.forEach(k=>o[k]=$(k).value);localStorage.setItem('voley',JSON.stringify(o))}catch(e){}
  if(!net.on)return;
  if(net.host){net.seats[net.me].look=myLook();if(net.started)setNames()}else toHost({t:'look',look:myLook()})}));
$('create').onclick=createRoom;$('join').onclick=()=>seenTutorial()?joinRoom():startTutorial('friends'); // quien entra por una invitación también aprende antes
$('start').onclick=startOnline;
$('leave').onclick=()=>{leaveRoom();showMenu()};
$('share').onclick=()=>{const url=location.origin+location.pathname+'#sala='+net.code;navigator.clipboard?.writeText(url).then(()=>netMsg('Enlace copiado'),()=>netMsg(url))};
function readHash(){const m=location.hash.match(/sala=([A-Za-z0-9]{4})/);if(m){$('code').value=m[1].toUpperCase();screen('friends');netMsg('Pulsa Unirse. Tu nombre se cambia en «Tu jugador».')}}
addEventListener('hashchange',readHash);readHash();

$('play').onclick=()=>playSolo();
$('fight').onclick=()=>playStory(cat,chosen);
$('replay').onclick=()=>startTutorial('settings');
/* ---------- instalar como app ---------- */
const installed=()=>matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches||navigator.standalone===true;
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const PHONE=IOS||/Android/.test(navigator.userAgent);
let askInstall=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e;$('install').hidden=installed()});
addEventListener('appinstalled',()=>{askInstall=null;$('install').hidden=true});
$('install').hidden=!PHONE||installed();
const ICON={ // dibujos de los botones que hay que tocar
  web:'<circle cx="32" cy="32" r="22"/><path d="M32 16 38 34 26 30ZM32 48 26 30"/>',
  dots:'<rect x="6" y="20" width="52" height="24" rx="12"/><path d="M20 32h.1M32 32h.1M44 32h.1" stroke-width="7"/>',
  menu:'<rect x="20" y="6" width="24" height="52" rx="12"/><path d="M32 18v.1M32 32v.1M32 46v.1" stroke-width="7"/>',
  share:'<path d="M22 24h-6v34h32V24h-6M32 40V6M22 16 32 6l10 10"/>',
  add:'<rect x="10" y="10" width="44" height="44" rx="11"/><path d="M32 21v22M21 32h22"/>',
  ok:'<circle cx="32" cy="32" r="24"/><path d="m21 33 8 8 15-17"/>',
  copy:'<rect x="22" y="22" width="32" height="34" rx="6"/><path d="M42 14a6 6 0 0 0-6-6H16a6 6 0 0 0-6 6v24a6 6 0 0 0 6 6"/>'};
function installSteps(){
  const ua=navigator.userAgent,inside=/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua),other=/CriOS|FxiOS|EdgiOS/.test(ua),list=IOS
    ?[other?['share','Toca <b>Compartir</b>, arriba junto a la dirección.']:['web','Abre el juego en <b>Safari</b>.'],
      ...(other?[]:[['dots','Toca los <b>tres puntos</b> de abajo.'],['share','Toca <b>Compartir</b>.']]),
      ['add','Baja y elige <b>Añadir a pantalla de inicio</b>.'],['ok','Pulsa <b>Añadir</b>. ¡Ya tienes el icono!']]
    :[['web','Abre el juego en <b>Chrome</b>.'],['menu','Toca los <b>tres puntos</b> de arriba.'],['add','Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.'],['ok','Confirma. ¡Ya tienes el icono!']];
  if(inside)list.unshift(['copy','Estás dentro de otra app: <b>copia el enlace</b> y ábrelo en el navegador.']);
  $('stepshead').textContent=IOS?'En tu iPhone, una sola vez:':'En tu móvil, una sola vez:';
  $('steps').innerHTML=list.map(([k,t],n)=>`<li><i>${n+1}</i><span>${t}</span><svg viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg></li>`).join('');$('copied').textContent='';
}
$('install').onclick=async()=>{
  if(askInstall){const e=askInstall;askInstall=null;e.prompt();return}
  installSteps();screen('install')};
$('copylink').onclick=()=>{const url=location.origin+location.pathname;
  Promise.resolve(navigator.clipboard?.writeText(url)??Promise.reject()).then(()=>$('copied').textContent='Enlace copiado',()=>$('copied').textContent=url)};
/* ---------- sugerencias por correo (Web3Forms: la clave es pública, la dirección no se ve) ---------- */
let FEEDBACK_KEY='a2317d60-7711-4ad2-a77f-c874063c604c';
let sentAt=0;
function ideaButton(){$('suggest').hidden=!FEEDBACK_KEY}
ideaButton();
$('suggest').onclick=()=>{$('ideamsg').textContent='';screen('idea')};
$('ideasend').onclick=async()=>{
  const text=$('ideatext').value.trim(),say=t=>$('ideamsg').textContent=t;
  if(text.length<4)return say('Escribe tu sugerencia primero.');
  if(Date.now()-sentAt<30000)return say('Espera unos segundos antes de enviar otra.');
  $('ideasend').disabled=true;say('Enviando…');
  try{
    const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:FEEDBACK_KEY,subject:'Sugerencia de Volley Park',from_name:'Volley Park',jugador:$('n0').value.trim()||'Sin nombre',
        message:text,version:vname(VERSION),movil:IOS?'iPhone o iPad':PHONE?'Android':'Ordenador'})});
    const d=await r.json();if(!d.success)throw 0;
    sentAt=Date.now();$('ideatext').value='';say('¡Enviada! Gracias 🙌');
  }catch(e){say('No se ha podido enviar. Revisa la conexión y prueba otra vez.')}
  $('ideasend').disabled=false;
};
$('larena').onclick=()=>{$('roadbox').hidden=false;leagues()};
$('roadclose').onclick=()=>{$('roadbox').hidden=true};
$('lplay').onclick=()=>{if(!seenTutorial())return startTutorial('home');playLeague()};
$('chr').addEventListener('change',()=>{if($('menu').dataset.screen==='char')matePicker($('cmate'),[])});
$('again').onclick=()=>{
  if(liga)return playLeague();
  if(!endStory)return playSolo();
  const[c,n]=endStory;if(c==='c2')return C2.again();
  if(story&&story.cat===c&&story.n===n)return playStory(...endStory); // mismo reto: directo
  $('binfo').innerHTML=missionCard(...endStory);screen('brief'); // reto nuevo: primero se explica
};
$('go').onclick=()=>playStory(...endStory);
$('uok').onclick=unlockClose;
$('uuse').onclick=()=>{const c=CHARS.indexOf($('uname').textContent);if(c>=0){$('chr').value=c;$('chr').dispatchEvent(new Event('change'));syncUI()}unlockClose()};
$('bmenu').onclick=()=>{hush();screen('home')};
$('tomenu').onclick=()=>{hush();screen('home')};
$('pausebtn').onclick=()=>{if(!net.on)paused=true;release();const risk=liga&&!liga.res&&!net.on;$('quit').textContent=net.on?'Salir de la sala':risk&&liga.loss?`Abandonar (−${liga.loss} 🏆)`:'Salir al menú';$('pinfo').innerHTML=story&&!net.on?story.c2?C2.card():missionCard(story.cat,story.n,story.round):risk?'<p>⚠️ Si sales o cierras el juego, cuenta como derrota.</p>':'';$('restart').hidden=!story||net.on;screen('pause')};
$('resume').onclick=()=>{release();hide();paused=false};
// en el modo historia la misión se puede empezar de cero (primer partido, primer set) sin salir al menú
$('restart').onclick=()=>{if(!story||net.on)return;hush();if(story.c2)C2.play(story.c2);else playStory(story.cat,story.n,0)};
$('quit').onclick=()=>{paused=true;hush();if(net.on){leaveRoom();lobbyOff()}else if(liga&&!liga.res&&forfeit())club();screen('home')};
{const lost=forfeit();if(lost){const d=document.createElement('div');d.id='gone';d.innerHTML=`<div><h3>Partido abandonado</h3><p>Saliste sin terminar el último partido de carrera y has perdido <b>${lost} 🏆</b>.</p><button type="button" class="big">Entendido</button></div>`;d.querySelector('button').onclick=()=>d.remove();document.body.append(d);club()}}
let prev=0,acc=0;
let ema=16,slow=0,gfxLevel=0;
function applyQuality(){ // ahorro: menos resolución y sin sombras, para gastar menos batería
  if(!renderer)return;gfxLevel=PREFS.eco?3:0;sun.castShadow=!PREFS.eco;renderer.setPixelRatio(Math.min(devicePixelRatio,PREFS.eco?1.25:2));resize();
}
function adapt(ms){ // si el móvil va a tirones se baja un poco la nitidez (nunca de 1,5); las sombras no se tocan: se notaba como un fallo
  if(document.hidden||ms>100||gfxLevel>1||!S||S.state!=='play'||paused)return;
  ema+=(ms-ema)*.05;slow=ema>24?slow+1:0;
  if(slow<150)return;slow=0;ema=16;gfxLevel++;
  renderer.setPixelRatio(Math.min(devicePixelRatio,gfxLevel===1?1.75:1.5));resize();
}
const was=[0,1,2,3,4].map(()=>({x:0,y:0,z:0}));
const movers=()=>[...S.p,S.b];
function drawSmooth(k){
  const all=movers(),keep=all.map(o=>[o.x,o.y,o.z]);
  all.forEach((o,i)=>{const q=was[i];if(paused||Math.hypot(o.x-q.x,o.y-q.y,o.z-q.z)>.6)return;o.x=q.x+(o.x-q.x)*k;o.y=q.y+(o.y-q.y)*k;o.z=q.z+(o.z-q.z)*k});
  draw();
  all.forEach((o,i)=>{[o.x,o.y,o.z]=keep[i]});
}
function loop(now){stats.frames++;
  requestAnimationFrame(loop); // primero: así un fallo al dibujar no congela la partida
  const dt=Math.min(.05,(now-prev)/1000||0);adapt(now-prev);
  acc+=Math.min(.05,(now-prev)/1000||0);prev=now;
  while(acc>=1/120){if(!paused){if(net.on&&!net.host){if(now-net.stateAt<500)coast(1/120)}else{movers().forEach((o,i)=>{const q=was[i];q.x=o.x;q.y=o.y;q.z=o.z});step(1/120)}}acc-=1/120}
  netTick(performance.now());
  if(net.on&&!net.host&&net.started)drawGuest(dt);else drawSmooth(acc*120);
}
function start(d){
  if(!window.THREE){result('Sin conexión','','No se ha podido cargar el 3D. Conéctate a internet y recarga.','Recargar');$('again').onclick=()=>location.reload();return}
  config();newGame();build();addEventListener('resize',resize);
  if(d&&d.S){FIELDS.forEach(f=>$(f).value=d.v[f]);syncUI();config();S=d.S;paused=d.paused;if(!paused)hide()}
  requestAnimationFrame(loop);
  boot();
  if($('menu').dataset.screen==='home'&&$('menu').style.display!=='none'){for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.go==='home');document.body.classList.add('inmenu');S.court=LEAGUES[leagueOf(rank.cups)].court;leagues();club()}
  $('newsbtn').classList.toggle('fresh',!newsSeen());
  if(!newsSeen()&&seenTutorial()&&paused)showNews();
}
window.claude?.hot?.snapshot(()=>({S,paused,v:Object.fromEntries(FIELDS.map(f=>[f,$(f).value]))}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
const online=location.hostname.endsWith('github.io');
if('serviceWorker'in navigator&&online)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
// versión publicada: se pregunta saltándose cualquier copia guardada
async function latest(){
  const r=await fetch('sw.js?check='+Date.now(),{cache:'no-store'});
  if(!r.ok)throw 0;return+(await r.text()).match(/voley-v(\d+)/)[1];
}
async function update(v){
  save();
  try{await(await navigator.serviceWorker?.getRegistration())?.update()}catch(e){}
  location.replace(location.pathname+'?v='+v);
}
$('ver').textContent='Versión instalada: '+vname(VERSION);
$('update').onclick=async()=>{
  const out=$('ver');out.textContent='Buscando…';
  try{const v=await latest();
    if(v>VERSION){out.textContent='Actualizando a la versión '+vname(v)+'…';update(v)}
    else out.textContent='Ya tienes la última versión ('+vname(VERSION)+').'}
  catch(e){out.textContent='No se ha podido comprobar. Revisa la conexión.'}
};
// si hay versión nueva, aviso en mitad de la pantalla que obliga a actualizar; nunca corta un partido a medias
let newVersion=0;
function nag(){$('newver').hidden=!(newVersion>VERSION&&paused&&!(liga&&!liga.res))} // nunca en mitad de un partido de carrera: recargar lo daría por abandonado
async function lookForNew(){
  if(!online||document.hidden)return;
  try{newVersion=await latest();if(newVersion>VERSION){$('newtext').textContent='Actualiza a la '+vname(newVersion)+' para seguir jugando. No perderás tu progreso.';nag()}}catch(e){}
}
$('newgo').onclick=()=>{$('newgo').disabled=true;$('newgo').textContent='Actualizando…';update(newVersion)};
setInterval(nag,1000);setInterval(lookForNew,60000);
document.addEventListener('visibilitychange',lookForNew);lookForNew();

return{net,accept,netTick,step,get paused(){return paused},get S(){return S},VERSION};
}
