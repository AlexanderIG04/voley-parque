/* Capítulo 2 del modo historia, «Camino al club»: escuela, bases y senior. Todo lo de este archivo solo actúa en sus misiones. */
(()=>{
const KEY='voley-cap2';let done=[];try{done=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}

/* ---------- personajes ---------- */
// cu: [peinado, ojos, cejas, barba, piel, pelo, color cejas, dorsal, nariz, mano, color barba]
const K=(name,cu)=>({name,look:{c:CUSTOM,cu:[...cu,0],eq:{kt:1},est:{}}}); // mismo cuerpo que los seniors, con la camiseta de entrenamiento
const J=(id,extra)=>{const j=JEFES2.find(x=>x.id===id);return{name:j.name,look:{...j.look,...extra}}};
const nora=K('Nora',[19,1,2,0,1,1,1,4,1,0]),hugo=K('Hugo',[13,2,0,0,2,0,0,9,0,0]),vega=K('Vega',[20,2,2,0,0,2,2,6,1,0]),leo=K('Leo',[15,0,1,0,4,0,0,11,0,0]),
  martina=K('Martina',[9,1,3,0,1,5,2,7,1,0]),izan=K('Izan',[18,2,1,0,0,2,2,10,2,0]),lucia=K('Lucía',[8,3,2,0,3,1,1,5,1,0]),bruno=K('Bruno',[16,2,0,0,5,0,0,13,0,0]),
  olivia=K('Olivia',[19,3,2,0,0,6,5,3,1,0]),mateo=K('Mateo',[14,0,1,0,2,0,0,8,0,0]);
const chiqui=k=>({name:k.name,look:{...k.look,cu:k.look.cu.map((v,i)=>i===1?3:v),sc:[.8,.8,.8],chibi:1.14}}); // todos con los ojos grandes
const ALEVINES=[K('Pablo',[18,3,1,0,1,2,2,1,1,0]),K('Carla',[9,3,2,0,0,4,2,2,1,0]),K('Toni',[15,2,0,0,3,0,0,3,0,0]),K('Julia',[20,2,3,0,2,1,1,4,1,0])].map(chiqui);
const marcos=K('Marcos',[13,0,1,0,2,0,0,14,2,0]),irene=K('Irene',[19,4,3,0,1,0,0,1,1,0]),adrian=K('Adrián',[13,0,1,0,1,4,1,12,2,0]),noa=K('Noa',[20,4,2,0,3,1,1,7,1,0]),
  ruben=K('Rubén',[16,2,0,0,4,0,0,15,0,0]),paula=K('Paula',[10,4,3,0,0,6,5,2,1,0]),sergio=K('Sergio',[14,0,0,0,2,0,0,5,2,0]),alba=K('Alba',[8,3,2,0,5,0,0,9,1,0]),
  iker=K('Iker',[18,2,1,0,1,2,2,17,2,0]),claudia=K('Claudia',[19,2,2,0,2,3,2,6,1,0]);

/* ---------- dificultad: la escuela arranca donde acaba «Difícil» y el resto sube desde ahí ---------- */
const E1=ai(.48,.022,.07,1,.7,.72,.8,.065,.55),E2=ai(.4,.016,.055,1,.75,.78,.84,.055,.6),
  E3=ai(.25,.008,.03,1,.82,.86,.88,.032,.68), // la final contra los cuatro alevines: llegan a casi todo
  E4M=ai(.75,.14,.17,.85,.75,.78,.84,.055,.6), // «Más vale maña»: sin pegar fuerte, defienden peor; atacan como antes
  B1=ai(.3,.01,.04,1,.83,.85,.89,.04,.65),B2=ai(.22,.006,.028,1,.88,.9,.93,.03,.7),
  // def: cuánto les afecta un ataque fuerte al defender · iq: lo bien que buscan el hueco (y cuándo dejan la finta)
  // Los cuatro partidos senior, de menos a más: King y George · Santi y Pedrito · los gemelos · Odín y Medina
  A1=Object.assign(ai(.23,.009,.03,1,.78,.79,.82,.028,.68),{def:.7,iq:8,base:.06}),
  A2=Object.assign(ai(.28,.013,.04,1,.62,.59,.54,.035,.58),{def:.74,iq:7,base:.07}),   // buenos recibiendo, sin ser un muro
  A3=Object.assign(ai(.08,.001,.008,1.09,.94,.96,.97,.009,.89),{def:.4,iq:13,base:.02}),
  A4=Object.assign(ai(.12,.004,.016,1,.88,.88,.9,.016,.78),{def:.55,iq:9,base:.04});
// tu pareja también mejora de nivel: sin eso no habría partido
const M1=ai(.75,.045,.12,1,.4,.6,.65,.1,.45),M2=ai(.5,.025,.08,1,.55,.72,.78,.07,.5),M3=ai(.28,.01,.04,1,.7,.85,.88,.045,.62);

/* ---------- misiones ---------- */
const LV=[['escuela','🎒','Escuela'],['base','🏐','Bases'],['senior','🏆','Senior']];
const M=[
  {id:'e1',lv:'escuela',t:'Primer día de escuela',d:'Los de la escuela entrenan en serio. Nada que ver con el parque.',riv:[nora,hugo],ai:E1,mate:M1,pts:9},
  {id:'e2',lv:'escuela',t:'Uno contra dos',d:'Tu pareja no ha venido. Recibes, te la colocas y atacas tú solo: los tres toques son tuyos.',riv:[vega,leo],ai:E1,mate:M1,pts:7,solo:1,chip:'1️⃣ Tú contra dos'},
  {id:'e3',lv:'escuela',t:'Ojos cerrados',d:'El círculo de caída desaparece. Lee el balón tú solo.',riv:[martina,izan],ai:E1,mate:M1,pts:9,blind:1,chip:'🙈 Sin marcas en el suelo'},
  {id:'e4',lv:'escuela',t:'Más vale maña que fuerza',d:'Prohibido pegar fuerte: saque flotante y fintas. Ellos sí atacan.',riv:[lucia,bruno],ai:E4M,mate:M1,pts:9,soft:1,noPower:1,chip:'🪶 Solo fintas y flotantes'},
  {id:'e5',lv:'escuela',t:'Solo puntúa quien saca',d:'Reglas antiguas: si no sacas, ganar la jugada solo te devuelve el saque.',riv:[olivia,mateo],ai:E2,mate:M1,pts:7,sideout:1,chip:'☝️ Puntúa quien saca'},
  {id:'e6',lv:'escuela',t:'Tobillo torcido',d:'Tu pareja sigue en pista, pero casi no puede moverse. Y vais perdiendo.',riv:[nora,izan],ai:E2,mate:M1,pts:9,hurt:1,start:[0,3]},
  {id:'ef',lv:'escuela',t:'Final: los cuatro alevines',d:'Son pequeños, pero son cuatro. Apenas quedan huecos donde dejar caer el balón.',riv:[ALEVINES[0],ALEVINES[1]],bench:[ALEVINES[2],ALEVINES[3]],ai:E3,mate:M2,pts:11,final:1,name:'4 alevines',chip:'👦👧 Cuatro rivales'},
  {id:'b1',lv:'base',t:'Dos toques',d:'Tu equipo solo puede tocar dos veces: recibir y mandar. Nada de colocar con calma.',riv:[marcos,irene],ai:B1,mate:M2,pts:9,max:2,chip:'✌️ Máximo 2 toques'},
  {id:'b2',lv:'base',t:'La zona de oro',d:'Un cuadro dorado cambia de sitio en cada punto. Quien clave el balón dentro suma dos. Ellos también.',riv:[adrian,noa],ai:B1,mate:M2,pts:11,gold:1,chip:'🟨 Zona que vale doble'},
  {id:'b3',lv:'base',t:'Agujetas',d:'Vienes de doble entrenamiento: cuanto más largo el punto, más lento te mueves. Y empiezas por detrás.',riv:[ruben,paula],ai:B1,mate:M2,pts:11,tired:1,start:[3,6],chip:'🥵 Te cansas en los puntos largos'},
  {id:'b4',lv:'base',t:'Red alta',d:'La red sube y solo el ataque perfecto sale fuerte. Recibe bien, coloca de dedos y remata justo a tiempo.',riv:[sergio,alba],ai:B2,mate:M2,pts:9,perfecto:1,bar:3.05,chip:'🎯 Solo vale el ataque perfecto'},
  {id:'b5',lv:'base',t:'El entrenador mira',d:'No se perdona nada: cada fallo (fuera, red o falta) vale dos puntos para el otro, sea vuestro o suyo.',riv:[iker,claudia],ai:B2,mate:M2,pts:11,double:1,chip:'📋 Los fallos valen doble'},
  {id:'bf',lv:'base',t:'Final de bases',d:'La mejor pareja de la cantera, al mejor de 3 sets.',riv:[sergio,claudia],ai:B2,mate:M2,pts:11,best:1,final:1},
  {id:'s2',lv:'senior',t:'La corona',d:'George cierra la red como un muro y King ataca con su aura de rey.',riv:[J('george',{bloq:1,wall:1,au:27,sv:'float'}),J('king2',{jset:1,solid:1,sv:'king',nf:1,fm:1.7,eq:{as:5,aa:5}})],ai:A1,mate:M3,pts:11,best:1,chip:'🧱 Bloqueo casi total'},
  {id:'s3',lv:'senior',t:'Fuego y sombra',d:'Santi llega a todo y se levanta antes que nadie. Pedrito pega con pura furia.',riv:[J('santi',{nico:1,recibe:1,au:27,solid:1,sv:'float'}),J('jabali',{recibe:1,bloq:1,fire:1,au:28,sv:'power',nf:1,cv:1})],ai:A2,mate:M3,pts:11,best:1,chip:'🔥 Defensa imposible y ataque de fuego'},
  {id:'s1',lv:'senior',t:'Los gemelos',d:'Sumu y Samu se entienden sin mirarse: colocaciones bajas y ataques antes de que te coloques.',riv:[J('sumu',{veloz:.94,solid:1,bloq:.8,jset:1,quick:1,sv:'alt',au:25}),J('samu',{quick:1,solid:1,sv:'alt',au:26})],ai:A3,mate:M3,pts:11,best:1,chip:'⚡ Combinaciones rápidas'},
  {id:'s4',lv:'senior',t:'La final: Odín y Medina',d:'Odín saca flotando en salto y golpea como un gorila. A Medina no se le cae un balón.',riv:[J('odinfinal',{ape:1,mas:1,sv:'odin',nf:1,fm:3}),J('medina',{bloq:1,titan:1,solid:1,wall:1,sv:'alt',nf:1,fm:1.7,au:24})],ai:A4,mate:M3,pts:11,best:1,final:1,chip:'🦍 El jefe final'}];
// los cuatro senior: se mueven y reaccionan como en la liga de Campeones y no regalan lo fácil (firme).
// De menos a más contra un jugador de 2.500 copas. def: cuánto fallan al defender un remate; flojo: cuánto baja su ataque y bloqueo
for(const[id,def,flojo]of[['s2',1.34,.14],['s3',4.2,.88],['s1',.88,.06],['s4',1.1,.1]]){const m=M.find(m=>m.id===id),a={...m.ai,err:.34,miss:.01,react:.037,speed:1,sfail:0,firme:1,def};
  for(const f of['atk','perf','block','pow'])a[f]*=1-flojo;m.ai=a}
const get=id=>M.find(m=>m.id===id),title=m=>m.name||m.riv.map(r=>r.name).join(' y ');

/* ---------- partido ---------- */
const bench=[];
function play(id,sets){
  const m=get(id);leaveRoom();save();liga=null;config();
  story={c2:id,name:m.t,looks:[],riv:m.riv.map(r=>({...r})),bench0:m.bench,ai:m.ai,mate:m.mate,pts:m.pts,bar:m.bar||2.7,start:m.start||[0,0],hurt:!!m.hurt,rounds:1,court:'hall',
    noPower:m.noPower,solo:m.solo,soft:m.soft,blind:m.blind,wind:m.wind,sideout:m.sideout,max:m.max,gold:m.gold,tired:m.tired,double:m.double,perfecto:m.perfecto,sets:m.best?sets||[0,0]:null};
  if(story.sets)story.name=`${m.t} · Set ${story.sets[0]+story.sets[1]+1} (${story.sets[0]}–${story.sets[1]})`;
  if(story.gold)story.goldAt=spot();
  names=localNames();lvl=story.ai;target=story.pts;BAR=story.bar;two=false;both=$('whos').value==='2';
  newGame();S.court='hall';S.score=story.start.slice();S.windDir=1;
  if(m.bench){
    story.benchRiv=m.bench.map(r=>({...r}));
    while(bench.length<2)bench.push(man(2+bench.length));
    S.bench=[[2,1.4],[3.9,-1.4]].map(([x,z],k)=>({x,y:0,z,vx:0,vy:0,vz:0,dive:0,down:0,swing:0,cool:0,want:0,spike:0,fling:0,g:0,pose:'',face:0,nm:story.benchRiv[k].name}));
    bench.forEach((b,k)=>{const look={...story.benchRiv[k].look,t:1,casual:false},key=JSON.stringify(look);b.root.visible=true;if(b.key!==key){b.key=key;makeModel(look,kk=>{if(b.key===key){putModel(b,kk);b.listo=key}})}});
    form(true);
  }
  release();hide();paused=true;startCine('intro');
}
const spot=()=>({x:1.2+Math.random()*2.9,z:(Math.random()*2-1)*1.9});
function pts(t,why){
  S.noPoint=0;S.extra='';
  if(story.sideout&&t!==S.serving){S.noPoint=1;return 0}
  if(story.double&&team(S.last)!==t&&!(S.blocked>=0&&S.blocked===S.last)&&/Fuera|red|Dobles|toques|debajo/.test(why)){S.extra=' ¡Fallo doble!';return 2}
  const g=story.goldAt;
  if(g&&/Punt/.test(why)&&Math.abs(Math.abs(S.b.x)-g.x)<.75&&Math.abs(S.b.z-g.z)<.75){S.extra=' ¡ZONA DE ORO: 2 puntos!';return 2}
  return 1;
}
function after(t){
  if(S.noPoint)S.text='Sin punto: cambia el saque. Ahora saca '+names[t*2]+' o '+names[t*2+1]+'.';else if(S.extra)S.text+=S.extra;
  if(story.wind)S.windDir=Math.random()<.5?-1:1;
  if(story.gold)story.goldAt=spot();
}

// antes de cada paso de la física: rasgos de cada jefe, los alevines y la cámara lenta
function time(dt){
  for(let i=0;i<4;i++){const p=S.p[i],l=i>1?story.riv[i-2].look:null;
    p.spd=1;p.quick=l&&l.nico?2.7:1;p.far=l&&l.nico?1.35:1;
    if(story.tired&&i<2)p.spd=Math.max(.52,1-.075*Math.max(0,(S.rally||0)-1))}
  if(S.bench)kids(dt);
  if(S.state==='play')for(const i of[2,3]){const p=S.p[i];
    if(story.riv[i-2].look.nico&&p.dive>0&&p.slowAt!==S.rally&&S.b.x>0&&S.b.y<1.9&&dist(p)<1.9){p.slowAt=S.rally;S.slow=.75;S.slowWho=i;screech()}
    // con la habilidad activada la salva siempre: llega hasta el balón y lo levanta (si nadie lo ha tocado antes y va dentro)
    const b=S.b;if(story.riv[i-2].look.nico&&p.slowAt===S.rally&&b.x>0&&b.vy<0){const k=Math.min(1,dt*9);p.x+=(Math.max(.35,b.x)-p.x)*k;p.z+=(b.z-p.z)*k;
      if(b.y<.55&&b.x<=HX+R&&Math.abs(b.z)<=HZ+R){p.x=Math.max(.35,b.x);p.z=b.z;p.cool=0;hit(i,'pass')}}}
  if(S.slow>0){S.slow-=dt;return S.slow>.2?.28:.28+(.2-S.slow)*3.6}
  return 1;
}
/* los cuatro alevines: tres atrás recibiendo y uno delante para colocar */
function form(snap){
  if(!S.bench)return;
  const s=side(1),todos=[S.p[2],S.p[3],...S.bench],saca=S.state==='serve'&&S.serving===1?S.p[2+S.server[1]]:null;
  if(!todos.includes(story.setter))story.setter=S.p[3];
  const libres=todos.filter(p=>p!==saca),delante=libres.includes(story.setter)?story.setter:libres[0];
  delante.slot={x:s*1.05,z:.35};
  const atras=libres.filter(p=>p!==delante).sort((a,b)=>a.z-b.z),huecos=atras.length===3?[[3.6,-1.75],[4,0],[3.6,1.75]]:[[3.7,-1.25],[3.7,1.25]];
  atras.forEach((p,k)=>p.slot={x:s*huecos[k][0],z:huecos[k][1]});
  if(saca)saca.slot=null;
  if(snap)for(const p of libres)Object.assign(p,{x:p.slot.x,z:p.slot.z,y:0,vx:0,vz:0});
}
function cambio(k,j){ // el de fuera de los dos activos j entra por el k
  const a=S.p[k],c=S.bench[j];
  S.p[k]=c;S.bench[j]=a;[men[k],bench[j]]=[bench[j],men[k]];[story.riv[k-2],story.benchRiv[j]]=[story.benchRiv[j],story.riv[k-2]];
  a.nm=story.benchRiv[j].name;names[k]=story.riv[k-2].name;
}
function kids(dt){
  const b=S.b;
  if(S.state==='play'&&S.possess!==1&&b.vx>0){
    const land=predict(.9);
    if(land.x>0&&Math.abs(land.z)<HZ+.4){
      const d=p=>Math.hypot(p.x-land.x,p.z-land.z),j=d(S.bench[0])<=d(S.bench[1])?0:1,k=d(S.p[2])>=d(S.p[3])?2:3,c=S.bench[j],a=S.p[k];
      if(d(c)+.1<Math.min(d(S.p[2]),d(S.p[3]))&&a.y===0&&a.dive<=0&&a.down<=0&&S.plan.miss!==1)cambio(k,j); // entra el que está más cerca
    }
  }
  // muro: cuando ya os han colocado, bloquea siempre el de delante y muchas veces salta otro a su lado
  if(S.state==='play'&&S.possess===0&&S.touches>=2&&b.x<.3){
    if(!S.plan.muro){const todos=[S.p[2],S.p[3],...S.bench],cerca=p=>Math.hypot(p.x-side(1)*.6,p.z-b.z),
        uno=todos.includes(story.setter)?story.setter:todos.slice().sort((x,y)=>cerca(x)-cerca(y))[0];
      S.plan.muro=[uno];S.plan.err=(Math.random()-.5)*1.1;S.plan.salta=Math.random()<.45; // no siempre aciertan
      if(Math.random()<.5)S.plan.muro.push(todos.filter(p=>p!==uno).sort((x,y)=>cerca(x)-cerca(y))[0]);
    }
    for(const q of S.plan.muro){const j=S.bench.indexOf(q);if(j<0)continue; // el bloqueo solo cuenta para los dos que están en juego
      const k=S.plan.muro.includes(S.p[2])?3:2;if(!S.plan.muro.includes(S.p[k])&&S.p[k].y===0&&S.p[k].dive<=0)cambio(k,j)}
  }
  // tras recibir, el colocador entra a por el segundo toque
  if(S.state==='play'&&S.possess===1&&S.touches===1){const j=S.bench.indexOf(story.setter);if(j>=0){const k=S.last===2?3:2;if(S.p[k].y===0&&S.p[k].dive<=0)cambio(k,j)}}
  form();
  combina();
  for(const p of S.bench){
    if(p.y>0||p.vy>0){p.y=Math.max(0,p.y+p.vy*dt);p.vy=p.y>0?p.vy-G*dt:0} // los que amagan el remate
    const q=S.possess===1&&S.touches>=1&&S.touches<3&&p.ap&&p!==story.setter?p.ap:p.slot||{x:p.x,z:p.z},dx=q.x-p.x,dz=q.z+clamp(b.z-q.z,-.5,.5)*.3-p.z,l=Math.hypot(dx,dz),v=l>.12?Math.min(3.55,l*4.4):0;
    p.vx=v?dx/l*v:0;p.vz=v?dz/l*v:0;p.x+=p.vx*dt;p.z+=p.vz*dt;
  }
}

// ataque a tres: uno por 4, otro por el centro y otro por 2; el colocador elige y los demás amagan saltando
const CARRIL=[-2.15,0,2.15];
function combina(){
  const b=S.b,todos=[S.p[2],S.p[3],...S.bench];
  if(S.state!=='play'||S.possess!==1){for(const p of todos)p.ap=null;return}
  if(S.touches===1){
    const quien=todos.filter(p=>p!==story.setter).sort((x,y)=>x.z-y.z);
    quien.forEach((p,k)=>p.ap={x:side(1)*2.7,z:CARRIL[k]}); // esperan fuera para entrar en carreraif(story.setter)story.setter.ap=null;
  }else if(S.touches===2){
    if(!S.plan.combo&&S.first&&!S.dug&&b.y>1.6){
      const puso=S.p[S.last],opc=todos.filter(p=>p!==puso&&p.ap&&p.dive<=0&&p.down<=0);
      if(opc.length){const a=opc[Math.random()*opc.length|0],j=S.bench.indexOf(a),k=S.last===2?3:2;
        if(j>=0&&S.p[k].y===0)cambio(k,j);
        if(S.p[k]===a){const T=.9,tx=side(1)*.75,tz=Math.abs(a.z-a.ap.z)<.6?a.ap.z:a.z,ty=BAR+.5;
          Object.assign(b,{vx:(tx-b.x)/T,vz:(tz-b.z)/T,vy:(ty-b.y+G*T*T/2)/T,g:G,cv:0,fl:false,sw:null});
          S.plan.combo={a,salto:false};S.text=tz<-1?'¡Por 4!':tz>1?'¡Por 2!':'¡Por el centro!'}}
      if(!S.plan.combo)S.plan.combo={salto:true};
    }
    const o=S.plan.combo;
    if(o&&o.a)for(const p of todos)if(p.ap&&p!==o.a)p.ap.x=side(1)*.85; // los que amagan también entran corriendo
    if(o&&!o.salto&&b.vy<0&&b.y<BAR+1.6){o.salto=true;for(const p of S.bench)if(p.ap&&p!==o.a&&p.y===0)p.vy=4.3}
  }
}

/* ---------- final de partido ---------- */
function end(w,score){
  const m=get(story.c2),won=w===0;
  if(story.sets){const s=story.sets.slice();s[w]++;
    if(Math.max(...s)<2){endStory=['c2',m.id,s];return result(won?'✅ Set ganado':'Set perdido','',`${score} contra ${title(m)}. Sets: ${s[0]}–${s[1]}.`,'Siguiente set')}
    if(!won){endStory=['c2',m.id,null];return result('Casi…','',`${title(m)} se llevan el partido, ${s[1]}–${s[0]} en sets.`,'Reintentar')}
  }else if(!won){endStory=['c2',m.id,null];return result('Casi…','',`${score} contra ${title(m)}.`,'Reintentar')}
  const nuevo=!done.includes(m.id)&&PREMIOS[m.id];
  if(!done.includes(m.id)){done.push(m.id);try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}}
  const next=M[M.indexOf(m)+1];endStory=['c2',(next||m).id,null];if(next)level=next.lv,pick=next.id;
  result(m.final?`👑 ¡${m.id==='s4'?'Capítulo 2 completado':'Nivel superado'}!`:'🏆 ¡Misión superada!','',`${score} contra ${title(m)}.${nuevo?` 🎁 Desbloqueado: ${nuevo.txt}. Los tienes en «Personalizar».`:''}`,next?'Siguiente misión':'Repetir la final');
}
function again(){
  const[,id,s]=endStory;
  if(s)return play(id,s); // siguiente set, sin más pantallas
  $('binfo').innerHTML=card(id);screen('brief');
}
function chips(m){
  const c=[`🆚 ${title(m)}`,`🎯 A ${m.pts} puntos`];
  if(m.best)c.push('🏐 Al mejor de 3 sets');
  if(m.start&&m.start[1])c.push(`⚠️ Empiezas ${m.start[0]}–${m.start[1]}`);
  if(m.bar)c.push('📏 Red alta');
  if(m.hurt)c.push('🤕 Pareja tocada');
  if(m.chip)c.push(m.chip);
  if(PREMIOS[m.id])c.push('🎁 Premio: '+PREMIOS[m.id].txt);
  return c;
}
function card(id){
  const m=get(id||story.c2),l=LV.find(x=>x[0]===m.lv);
  return `<div class="mission"><small>Capítulo 2 · ${l[2]}</small><b>${m.t}</b><p>${m.d}</p><div class="chips">${chips(m).map(t=>`<span>${t}</span>`).join('')}</div></div>`;
}

/* ---------- pantalla de historia: dos capítulos ---------- */
const css=document.createElement('style');css.textContent=`
.modes [data-go=tour]{position:relative;overflow:hidden;background:linear-gradient(160deg,#5b21b6,#c026d3 50%,#f97316);border:2px solid #ffd34d;color:#fff;animation:c2pulse 1.8s infinite}
.modes [data-go=tour] small{color:#fff;opacity:.95}
.modes [data-go=tour]::before{content:'';position:absolute;top:0;bottom:0;width:38%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-18deg);animation:c2shine 3s infinite}
.modes [data-go=tour].nuevo::after{content:'¡NUEVO!';position:absolute;top:3px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:.5em;font-weight:900;background:#ffd34d;color:#2a1050;border-radius:6px;padding:2px 6px}
@keyframes c2shine{0%,55%{left:-60%}100%{left:130%}}
@keyframes c2pulse{0%{box-shadow:0 0 0 0 rgba(255,211,77,.75)}70%{box-shadow:0 0 0 12px rgba(255,211,77,0)}100%{box-shadow:0 0 0 0 rgba(255,211,77,0)}}
#chapters{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}
#chapters button{display:flex;flex-direction:column;gap:2px;text-align:left;padding:10px 12px;border-radius:14px;border:2px solid transparent;color:#fff;background:linear-gradient(135deg,#1f7a4a,#0f3d2a);opacity:.65}
#chapters button[data-ch="2"]{background:linear-gradient(135deg,#6d28d9,#2a1050)}
#chapters button.on{opacity:1;border-color:#ffd34d}#c2lock{text-align:center;padding:22px 14px;border-radius:14px;background:rgba(20,12,50,.8);color:#fff}#c2lock i{font-style:normal;font-size:34px;display:block}#c2lock b{display:block;margin:6px 0}
#chapters small{font-weight:800;letter-spacing:.06em;font-size:.68em;opacity:.85}#chapters b{font-size:.95em;line-height:1.15}
#c2box{display:flex;flex-direction:column;gap:8px}
#c2box .seg{display:flex}#c2box .seg button{flex:1}
#c2list{display:flex;flex-direction:column;gap:6px}
#c2list button{display:flex;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:12px;border:2px solid rgba(255,255,255,.14);background:rgba(20,12,50,.75);color:#fff}
#c2list button.on{border-color:#ffd34d;background:rgba(109,40,217,.55)}
#c2list button.final{background:linear-gradient(100deg,rgba(180,83,9,.75),rgba(109,40,217,.6))}
#c2list i{font-style:normal;font-weight:900;min-width:1.6em}#c2list span{flex:1;display:flex;flex-direction:column}#c2list small{opacity:.75;font-size:.75em}#c2list em{font-style:normal;color:#7ee081;font-weight:900}
#c2foot{position:sticky;bottom:0;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:14px;background:rgba(12,8,34,.96)}
#c2foot .mission{margin:0}
#talla{display:flex;flex-direction:column;gap:4px;margin:6px 0;color:#fff;font-weight:800;text-align:center}#talla .seg{display:flex}#talla .seg button{flex:1}
#c2dim{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(circle at 50% 55%,rgba(0,0,0,0) 20%,rgba(4,6,20,.66) 78%)}`;
document.head.append(css);
const tour=document.querySelector('[data-name=tour]'),chapters=document.createElement('div'),box=document.createElement('div'),dim=document.createElement('div');
chapters.id='chapters';chapters.innerHTML='<button type="button" data-ch="1"><small>CAPÍTULO 1</small><b>Inicios en el parque</b></button><button type="button" data-ch="2"><small>CAPÍTULO 2</small><b>Camino al club</b></button>';
box.id='c2box';dim.id='c2dim';document.body.append(dim);
$('cats').before(chapters);tour.append(box);
const ONE=['cats','prize','ladder','rival'];
let chap=0,level='escuela',pick='e1';
// en la web de pruebas todo está abierto; en la oficial, el capítulo 2 pide pasarse el 1 y sus partidos van en orden
const abierto=()=>!window.C2LOCK&&(location.protocol==='file:'||location.pathname.includes('pruebas'));
const pasado1=()=>CATS.every((c,i)=>cleared[i]>=STAGES.length),hay2=()=>abierto()||pasado1();
const libre=id=>{const n=M.findIndex(m=>m.id===id);return abierto()||!n||done.includes(id)||done.includes(M[n-1].id)};
for(const b of chapters.children)b.onclick=()=>{chap=+b.dataset.ch;sync()};
function sync(){
  if(!chap)chap=hay2()?2:1;
  chapters.children[1].querySelector('small').textContent=(hay2()?'':'🔒 ')+'CAPÍTULO 2';
  for(const b of chapters.children)b.classList.toggle('on',+b.dataset.ch===chap);
  for(const id of ONE)$(id).style.display='none';$('stars').hidden=false;box.style.display='';
  if(chap!==2)return uno();
  if(!hay2()){const d=document.createElement('div');d.id='c2lock';d.innerHTML='<i>🔒</i><b>Primero termina el capítulo 1</b><small>Supera las tres categorías de «Inicios en el parque» para abrir «Camino al club».</small>';$('stars').textContent='';box.replaceChildren(d);return}
  if(!libre(pick))pick=M[0].id;
  $('stars').textContent=done.length+'/'+M.length;
  const seg=document.createElement('div');seg.className='seg';
  for(const[id,ic,name]of LV){const b=document.createElement('button');b.type='button';b.textContent=ic+' '+name;b.className=level===id?'on':'';b.onclick=()=>{level=id;pick=(M.find(m=>m.lv===id&&libre(m.id))||{id:pick}).id;if(M.find(m=>m.id===pick).lv!==id)pick=M.find(m=>m.lv===id).id;sync()};seg.append(b)}
  const list=document.createElement('div');list.id='c2list';
  M.filter(m=>m.lv===level).forEach((m,n)=>{const b=document.createElement('button');b.type='button';b.dataset.m=m.id;b.disabled=!libre(m.id);b.className=(m.id===pick?'on':'')+(m.final?' final':'');
    b.innerHTML=`<i>${m.final?'👑':n+1}</i><span><b>${m.t}</b><small>${title(m)}</small></span><em>${done.includes(m.id)?'✔':libre(m.id)?'':'🔒'}</em>`;b.onclick=()=>{pick=m.id;sync()};list.append(b)});
  const foot=document.createElement('div');foot.id='c2foot';foot.innerHTML=card(pick);const ok=libre(pick);
  const go=document.createElement('button');go.type='button';go.className='big';go.id='c2go';go.textContent=ok?'¡A jugar!':'🔒 Gana el partido anterior';go.disabled=!ok;go.onclick=()=>play(pick);foot.append(go);
  box.replaceChildren(seg,list,foot);
}
// el capítulo 1, con la misma pinta que el 2: categorías arriba, lista de partidos y ficha abajo
function uno(){
  ladder(); // deja al día estrellas, rival elegido y premio (su lista vieja queda oculta)
  const won=cleared[cat]>=STAGES.length,prize=$('prize').textContent;
  const seg=document.createElement('div');seg.className='seg';
  CATS.forEach((c,i)=>{const b=document.createElement('button'),open=!i||cleared[i-1]>=STAGES.length;b.type='button';b.textContent=(open?'':'🔒 ')+c.name;b.disabled=!open;b.className=i===cat?'on':'';
    b.onclick=()=>{cat=i;chosen=Math.min(cleared[i],STAGES.length-1);sync()};seg.append(b)});
  const p=document.createElement('small');p.textContent=prize;p.style.cssText='text-align:center;color:#fff';
  const list=document.createElement('div');list.id='c2list';
  STAGES.forEach((l,n)=>{const b=document.createElement('button'),open=n<=cleared[cat];b.type='button';b.disabled=!open;b.className=(n===chosen?'on':'')+(l.boss?' final':'');
    b.innerHTML=`<i>${l.boss?'👑':n+1}</i><span><b>${open?(l.boss&&won?CHARS[CATS[cat].prize]:l.name):'???'}</b><small>${open?stage(cat,n).name:'Gana el partido anterior'}</small></span><em>${n<cleared[cat]?'✔':open?'':'🔒'}</em>`;
    b.onclick=()=>{chosen=n;sync()};list.append(b)});
  const foot=document.createElement('div');foot.id='c2foot';foot.innerHTML=missionCard(cat,chosen);
  const go=document.createElement('button');go.type='button';go.className='big';go.textContent='¡A jugar!';go.onclick=()=>$('fight').click();foot.append(go);
  box.replaceChildren(seg,p,list,foot);
}
const label=()=>hay2()?'Capítulo 2':'Capítulo 1';
const hint=()=>{const h=$('storyhint');if(!h)return;h.textContent=label();h.parentNode.classList.toggle('nuevo',hay2()&&!done.length)};
const screen0=screen;screen=name=>{screen0(name);if(name==='tour')sync();if(name==='home')hint()};
const story0=playStory;playStory=(c,n,r)=>c==='c2'?play(n,r):story0(c,n,r);
const streak0=hudStreak;hudStreak=()=>{if(!(story&&story.c2))return streak0();const h=$('hudstreak'),s=story.sets;h.style.display=s&&S&&!S.tut?'flex':'none';
  if(s)h.innerHTML=[0,1,2].map(i=>`<span class="${i<s[0]?'done':i===s[0]+s[1]?'cur':''}"></span>`).join('')};
hint();if($('storyhint'))new MutationObserver(()=>{if($('storyhint').textContent!==label())hint()}).observe($('storyhint'),{childList:true,characterData:true,subtree:true});

/* ---------- efectos ---------- */
let fx=null,last=0;
const tex=(stops)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,32);for(const[a,col]of stops)gr.addColorStop(a,col);g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
function build(){
  const sprite=map=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return s};
  const ring=()=>{const r=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}));r.visible=false;scene.add(r);return{m:r,t:9,dur:1,size:1,op:1}};
  const soft=tex([[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.72)'],[1,'rgba(255,255,255,0)']]);
  // la llama: núcleo claro, cuerpo naranja y borde rojo, cada vez más oscura al alejarse
  const flame=[tex([[0,'rgba(255,252,220,1)'],[.3,'rgba(255,212,80,.95)'],[.65,'rgba(255,110,10,.6)'],[1,'rgba(235,50,5,0)']]),
    tex([[0,'rgba(255,196,60,.95)'],[.4,'rgba(255,105,8,.85)'],[.75,'rgba(225,30,5,.45)'],[1,'rgba(170,10,0,0)']]),
    tex([[0,'rgba(225,50,8,.85)'],[.5,'rgba(160,14,4,.55)'],[1,'rgba(90,0,0,0)']])];
  const gold=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({color:0xffc531,transparent:true,opacity:.5,depthWrite:false}));gold.rotation.x=-Math.PI/2;gold.visible=false;
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(gold.geometry),new THREE.LineBasicMaterial({color:0xfff2b0}));gold.add(edge);scene.add(gold);
  const gold2=gold.clone();scene.add(gold2);
  fx={flame,path:[],fire:Array.from({length:180},()=>sprite(flame[0])),embers:Array.from({length:30},()=>({s:sprite(soft),life:0})),en:0,hit:sprite(flame[0]),rings:Array.from({length:6},ring),rn:0,
    dust:Array.from({length:26},()=>({s:sprite(soft),life:0})),dn:0,gold:[gold,gold2],seen:0,hitAt:-9,burning:false,ghosts:null,hist:[]};
}
function wave(x,y,z,flat,size,dur,color,op){const r=fx.rings[fx.rn=(fx.rn+1)%fx.rings.length];Object.assign(r,{t:0,dur,size,op,flat});r.m.position.set(x,y,z);r.m.material.color.setHex(color)}
function fire(now,dt){
  const b=S.b,f=S.fx,mine=!!f&&f.c===23;
  if(mine&&f.n!==fx.seen){fx.seen=f.n;fx.path.length=0;fx.hitAt=now;fx.hit.position.set(f.x,f.y,f.z);wave(f.x,f.y,f.z,false,.85,.34,0xffa21a,.75);wave(f.x,f.y,f.z,false,1.25,.48,0xe8260a,.45)}
  const flying=mine&&S.state==='play'&&S.hard;
  if(fx.burning&&!flying&&mine&&b.y<.4){wave(b.x,.05,b.z,true,1.5,.5,0xffb12a,.8);wave(b.x,.04,b.z,true,2,.68,0xd61f08,.5);
    for(let k=0;k<14;k++){const e=fx.embers[fx.en=(fx.en+1)%fx.embers.length],a=k/14*6.283;e.s.position.set(b.x,.1,b.z);Object.assign(e,{life:.55,max:.55,vx:Math.cos(a)*1.8,vy:.5+Math.random(),vz:Math.sin(a)*1.8,c:k%2?0xff8a14:0xffc85a})}}
  fx.burning=flying;
  if(flying){const q=fx.path[0];
    // puntos intermedios: la llama no se corta aunque el balón vaya muy rápido
    if(q){const d=Math.hypot(b.x-q.x,b.y-q.y,b.z-q.z),n=Math.min(18,Math.floor(d/.07));for(let k=1;k<=n;k++)fx.path.unshift({x:q.x+(b.x-q.x)*k/(n+1),y:q.y+(b.y-q.y)*k/(n+1),z:q.z+(b.z-q.z)*k/(n+1),age:dt*(1-k/(n+1))})}
    fx.path.unshift({x:b.x,y:b.y,z:b.z,age:0});
    if(Math.random()<dt*40){const e=fx.embers[fx.en=(fx.en+1)%fx.embers.length];e.s.position.set(b.x,b.y,b.z);Object.assign(e,{life:.4,max:.4,vx:(Math.random()-.5),vy:.4+Math.random()*.6,vz:(Math.random()-.5),c:Math.random()<.5?0xff7a10:0xffc85a})}
  }
  const LIFE=.46;for(const p of fx.path)p.age+=flying?dt:dt*2.6;while(fx.path.length&&(fx.path[fx.path.length-1].age>LIFE||fx.path.length>fx.fire.length))fx.path.pop();
  fx.fire.forEach((s,n)=>{const p=fx.path[n];s.visible=!!p;if(!p)return;const k=Math.min(1,p.age/LIFE),fl=Math.sin(now/38+n*1.7),wob=.05*k;
    s.material.map=fx.flame[k<.22?0:k<.6?1:2];s.position.set(p.x+Math.sin(now/60+n)*wob,p.y+p.age*.5+fl*wob,p.z+Math.cos(now/70+n*2)*wob);
    s.scale.setScalar((.74*Math.pow(1-k,.75)+.07)*(1+.1*fl));s.material.opacity=(flying?.92:.6)*(1-k*.75);s.material.rotation=now/300+n});
  const h=(now-fx.hitAt)/280;fx.hit.visible=mine&&h<1;if(fx.hit.visible){fx.hit.scale.setScalar(.9+h*.9);fx.hit.material.opacity=.9*(1-h)}
  for(const e of fx.embers){e.s.visible=e.life>0;if(!e.s.visible)continue;e.life-=dt;e.s.position.x+=e.vx*dt;e.s.position.y=Math.max(.05,e.s.position.y+e.vy*dt);e.s.position.z+=e.vz*dt;e.s.material.color.setHex(e.c);
    const q=Math.max(0,e.life/e.max);e.s.scale.setScalar(.11*q+.03);e.s.material.opacity=q}
}
/* Nico: en las defensas a la desesperada deja imágenes de sí mismo, polvo y el chirrido de la zapatilla */
function screech(){
  if(!ac||!AUDIO.fx)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
  o.type='sawtooth';o.frequency.setValueAtTime(1900,t);o.frequency.linearRampToValueAtTime(2500,t+.07);o.frequency.linearRampToValueAtTime(1600,t+.22);
  f.type='bandpass';f.frequency.value=2300;f.Q.value=7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.25);
  o.connect(f);f.connect(g);g.connect(fxBus);o.start(t);o.stop(t+.27);
}
const bonesOf=m=>{const out=[];m.traverse(o=>{if(o.isBone)out.push(o)});return out};
function ghostsFor(m){ // tres copias transparentes con sus propios colores
  const key=m.key,set={key,list:[]};
  for(let n=0;n<3;n++)makeModel(JSON.parse(key),kk=>{
    const hold=new THREE.Group();hold.matrixAutoUpdate=false;hold.add(kk.model);hold.visible=false;scene.add(hold);
    const mats=[];kk.model.traverse(o=>{if(o.isMesh){const src=Array.isArray(o.material)?o.material[0]:o.material;
      o.material=new THREE.MeshBasicMaterial({map:src.map||null,color:(src.color?src.color.clone():new THREE.Color(0xffffff)).multiply(new THREE.Color(0x8fd8ff)),vertexColors:src.vertexColors,skinning:!!o.isSkinnedMesh,transparent:true,depthWrite:false,opacity:.2});o.castShadow=false;mats.push(o.material)}});
    set.list.push({hold,model:kk.model,bones:bonesOf(kk.model),mats})});
  return set;
}
const dropGhosts=()=>{if(fx.ghosts){for(const g of fx.ghosts.list){scene.remove(g.hold);freeModel(g.model)}fx.ghosts=null}};
function nico(now,dt){
  const i=story&&story.riv?[2,3].find(i=>story.riv[i-2].look.nico):undefined;
  if(i===undefined){dim.style.opacity=0;if(fx)dropGhosts();return}
  const m=men[i],p=S.p[i];if(!m.kk)return;
  if(!fx.ghosts||fx.ghosts.key!==m.key){dropGhosts();fx.ghosts=ghostsFor(m);fx.hist.length=0}
  const act=p.dive>0||S.slow>0&&p.down>0;
  if(act){m.root.updateMatrixWorld(true);
    fx.hist.unshift({t:now,base:m.kk.model.parent.matrixWorld.clone(),pos:m.kk.model.position.clone(),q:m.kk.model.quaternion.clone(),s:m.kk.model.scale.clone(),bones:bonesOf(m.kk.model).map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone()])});
    if(Math.random()<dt*26){const d=fx.dust[fx.dn=(fx.dn+1)%fx.dust.length];d.s.position.set(p.x+(Math.random()-.5)*.3,.08,p.z+(Math.random()-.5)*.3);Object.assign(d,{life:.6,vx:-(p.dx||0)*.12,vz:-(p.dz||0)*.12})}
  }
  fx.hist=fx.hist.filter(h=>now-h.t<700);
  fx.ghosts.list.forEach((g,n)=>{const back=(n+1)*(S.slow>0?150:75),h=fx.hist.find(h=>now-h.t>=back);g.hold.visible=!!h&&act;if(!g.hold.visible)return;
    g.hold.matrix.copy(h.base);g.hold.matrixWorldNeedsUpdate=true;g.model.position.copy(h.pos);g.model.quaternion.copy(h.q);g.model.scale.copy(h.s);
    g.bones.forEach((o,k)=>{const v=h.bones[k];if(v){o.position.copy(v[0]);o.quaternion.copy(v[1]);o.scale.copy(v[2])}});
    for(const mat of g.mats)mat.opacity=.26-n*.07});
  dim.style.opacity=S.slow>0&&!cine?Math.min(1,S.slow*4):0;
}
let sinPareja=false;
function draw(){
  if(story&&story.solo){men[1].root.visible=false;sinPareja=true}else if(sinPareja){men[1].root.visible=true;sinPareja=false}
  if(!story||!story.c2||enPortada()){
    if(S.bench)delete S.bench;for(const b of bench)b.root.visible=false;dim.style.opacity=0;
    if(aw)for(const m of aw.list){m.life=0;m.s.visible=false}
    if(muro)for(const o of muro)o.visible=false;
    if(fx){dropGhosts();for(const s of[...fx.fire,fx.hit,...fx.gold])s.visible=false;for(const e of[...fx.embers,...fx.dust])e.s.visible=false;for(const r of fx.rings)r.m.visible=false;fx.path.length=0}
    return;
  }
  if(!fx)build();
  const now=performance.now(),dt=Math.min(.05,(now-(last||now))/1000);last=now;
  if(!S.bench)for(const b of bench)b.root.visible=false;
  const slow=S.slow>0?.3:1;
  fire(now,paused?0:dt*slow);nico(now,paused?0:dt);estela(now,paused?0:dt*slow);
  for(const r of fx.rings){r.t+=dt;const k=r.t/r.dur;r.m.visible=k<1;if(!r.m.visible)continue;
    if(r.flat)r.m.rotation.set(-Math.PI/2,0,0);else r.m.quaternion.copy(camera.quaternion);
    r.m.scale.setScalar(.15+r.size*(1-Math.pow(1-k,2.4)));r.m.material.opacity=r.op*(1-k)}
  for(const d of fx.dust){d.s.visible=d.life>0;if(!d.s.visible)continue;d.life-=dt*slow;d.s.position.x+=d.vx*dt*slow;d.s.position.z+=d.vz*dt*slow;d.s.position.y+=.12*dt*slow;
    d.s.material.color.setHex(0xd8c9ab);d.s.scale.setScalar(.22+(.6-d.life)*.6);d.s.material.opacity=Math.max(0,d.life)*.75}
  const g=story.goldAt;fx.gold.forEach((m,n)=>{m.visible=!!g&&!cine;if(g){m.position.set((n?-1:1)*g.x,.025,g.z);m.material.opacity=.36+.14*Math.sin(now/200)}});
}
/* auras de los jefes: viento de los gemelos, agua de Medina y las llamas de Pedrito.
   Se cargan desde que lanzan el saque de potencia y acompañan al balón en saques fuertes y remates. */
let aw=null;
const AW={humo:1};
function estelaBuild(){
  const pic=draw=>{const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)};
  const arc=(g,r,a,b,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(32,32,r,a,b);g.stroke()};
  const blob=pic(g=>{for(const[x,y,r]of[[32,32,26],[20,26,14],[44,40,15],[40,20,12]]){const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.6,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}});
  const map={humo:blob,sombra:blob,
    viento:pic(g=>{arc(g,24,3.5,5.6,5,'rgba(255,255,255,.95)');arc(g,17,3.9,5.9,3,'rgba(255,255,255,.7)');arc(g,29,3.9,5,2,'rgba(255,255,255,.55)')}),
    agua:pic(g=>{arc(g,20,.4,4.3,13,'rgba(255,255,255,.75)');arc(g,25,.6,4,3,'#fff');for(const[x,y,r]of[[47,14,4],[55,26,2.5],[38,7,2.5]]){g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill()}}),
    fuego:pic(g=>{const gr=g.createRadialGradient(32,42,2,32,34,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;
      g.beginPath();g.moveTo(32,2);g.bezierCurveTo(40,20,56,28,54,44);g.bezierCurveTo(52,66,12,66,10,44);g.bezierCurveTo(8,28,26,20,32,2);g.fill()})};
  aw={map,n:0,acc:0,list:Array.from({length:110},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return{s,life:0}})};
}
function mota(st,o){
  const m=aw.list[aw.n=(aw.n+1)%aw.list.length];Object.assign(m,{w:0,a:Math.random()*6.283,r:0,vr:0,vy:0,spin:0,ball:false},o,{max:o.life});
  m.s.material.map=aw.map[st.k];m.s.material.color.setHex(st.c[Math.random()<.4?1:Math.random()<.6?0:2]);
  m.s.material.rotation=st.k==='fuego'?(Math.random()-.5)*.5:Math.random()*6.283;
}
/* George se va calentando con cada toque (piel roja y humo por la cabeza) y Medina levanta un muro azul
   eléctrico al bloquear. */
const ROJO={k:'fuego',c:[0xff2a12,0xff5a1f,0xffa070]},HUMO={k:'humo',c:[0xd9d9de,0xb9b9c2,0xf2f2f4]};
const CALOR=6; // toques de George en un mismo punto para ponerse rojo del todo
const calor={toques:0,ultimo:-1,v:0,u:{value:0},key:null};
let muro=null,cubierto=-1;
function calienta(m,look){ // solo la piel: lo que tiene su color se va poniendo rojo
  if(calor.key===m.kk)return;calor.key=m.kk;
  const piel=new THREE.Color(SKINS[look.cu?look.cu[4]:0]||SKINS[0]);
  m.kk.model.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const mat=o.material.clone();mat.skinning=!!o.isSkinnedMesh;
    mat.onBeforeCompile=sh=>{sh.uniforms.uCalor=calor.u;sh.uniforms.uPiel={value:piel};
      sh.fragmentShader='uniform float uCalor;uniform vec3 uPiel;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(distance(diffuseColor.rgb,uPiel)<.2)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.13,.07),uCalor*.85);')};
    mat.customProgramCacheKey=()=>'calor';o.material=mat});
}
const pos=new THREE.Vector3();
function estela(now,dt){
  if(!aw)estelaBuild();
  const rnd=Math.random;
  const g=[2,3].find(i=>story.riv[i-2].look.au===27&&!story.riv[i-2].look.nico),med=[2,3].find(i=>story.riv[i-2].look.au===24);
  aw.acc+=dt*60;let pasos=0;while(aw.acc>=1){aw.acc--;pasos++}
  if(g!==undefined){const m=men[g],p=S.p[g];
    if(S.state==='serve')calor.toques=0; // en cada punto se enfría
    if(S.state!=='play')calor.ultimo=-1;
    else if(S.last!==calor.ultimo){calor.ultimo=S.last;if(S.last===g)calor.toques=Math.min(CALOR,calor.toques+1)}
    calor.v+=(calor.toques/CALOR-calor.v)*Math.min(1,dt*2.5);calor.u.value=calor.v;
    p.spd=1+.14*calor.v; // rojo del todo, un 14 % más rápido
    if(m.kk){calienta(m,story.riv[g-2].look);
      if(calor.v>.15&&m.kk.bones.head){m.kk.bones.head.getWorldPosition(pos);
        for(let n=0;n<pasos;n++){if(rnd()<calor.v*.55){mota(HUMO,{life:.6,x:pos.x+(rnd()-.5)*.28,y:pos.y+.85,z:pos.z+(rnd()-.5)*.28,vy:.9+rnd()*.6,size:.16+.16*calor.v})}
          if(rnd()<(calor.v-.4)*.8)mota(ROJO,{life:.45,x:p.x,y:p.y+rnd()*1.2,z:p.z,r:.3+rnd()*.2,vy:1.2,size:.2+.15*calor.v})}}}}
  if(med!==undefined){const p=S.p[med],s=side(med>>1),bloquea=p.y>.15&&(p.blk||S.state==='play'&&S.possess!==(med>>1)&&Math.abs(p.x)<.85);
    if(!muro)muro=[.5,.72,.94].map(r=>{const o=new THREE.Mesh(new THREE.RingGeometry(r-.05,r,6),new THREE.MeshBasicMaterial({color:0x2f9dff,transparent:true,depthWrite:false,side:THREE.DoubleSide}));o.rotation.y=Math.PI/2;scene.add(o);return o});
    muro.forEach((o,k)=>{o.visible=bloquea;if(!bloquea)return;o.position.set(p.x-s*.4,p.y+1.75,p.z);o.scale.setScalar(1+.08*Math.sin(now/60+k*2));o.rotation.x=(k%2?1:-1)*now/500;o.material.opacity=.85-k*.22});
    if(S.blocked===med&&cubierto!==med){const b=S.b;wave(b.x,b.y,b.z,false,1.3,.4,0x2fa8ff,.9);wave(b.x,b.y,b.z,false,1.9,.55,0xbfeaff,.6)}
    cubierto=S.blocked}
  else if(muro)for(const o of muro)o.visible=false;
  for(const m of aw.list){m.s.visible=m.life>0;if(!m.s.visible)continue;
    m.life-=dt;m.a+=m.w*dt;m.r+=m.vr*dt;m.y+=m.vy*dt;
    const q=Math.max(0,m.life/m.max);
    m.s.position.set(m.x+Math.cos(m.a)*m.r,Math.max(.06,m.y),m.z+Math.sin(m.a)*m.r);m.s.material.rotation+=m.spin*dt;
    m.s.scale.setScalar(m.size*(.45+.55*q));m.s.material.opacity=Math.min(1,q*1.6)*.9}
}
/* premios de la historia: solo aspectos (nunca estrellas), y se dan al ganar la final de cada nivel.
   h: peinados, e: ojos (índices de OPT). En pruebas está todo abierto */
const PREMIOS={ef:{h:[20,13,15],e:[3],txt:'peinados «Ondulado», «Buzz cut» y «Afro corto», y ojos «Muy grandes»'},bf:{h:[19,16,18],txt:'peinados «Liso largo», «Afro grande» y «Liso»'},
  s4:{txt:'tu personaje en talla alevín y un compañero a tu gusto'}};
const tengo=(tipo,v)=>{const id=Object.keys(PREMIOS).find(k=>(PREMIOS[k][tipo]||[]).includes(v));return!id||abierto()||done.includes(id)};
/* premio final del capítulo 2: tu personaje en tamaño alevín (en pruebas, abierto para verlo) */
const MINIKEY='voley-alevin';
const ganado=()=>abierto()||M.every(m=>done.includes(m.id));
const alevin=()=>{try{return localStorage.getItem(MINIKEY)==='1'&&ganado()}catch(e){return false}};
// el tamaño se elige dentro de «Personalizar» (creador.js)
const talla={ok:()=>ganado(),on:alevin,set:v=>{try{localStorage.setItem(MINIKEY,v?'1':'0')}catch(e){}}};
const junior=()=>!!story&&!!story.c2&&get(story.c2).lv!=='senior';
/* compañero a tu gusto: premio por ganar a los jefes. Solo cambia la cara y el nombre; viste igual que tú.
   El primer nombre es gratis; cambiarlo gasta un cambio comprado en la tienda (tk) */
const CKEY='voley-comp';let comp={cu:null,name:'',tk:0};
try{Object.assign(comp,JSON.parse(localStorage.getItem(CKEY))||{})}catch(e){}
const csave=()=>{try{localStorage.setItem(CKEY,JSON.stringify(comp))}catch(e){}};
window.COMPA={ok:ganado,data:()=>comp,listo:()=>ganado()&&!!comp.name&&!!comp.cu,
  look:()=>({c:CUSTOM,cu:cleanCu(comp.cu),...(myLook().mini?{mini:1}:{})}),
  ticket:()=>{comp.tk=(comp.tk|0)+1;csave()},
  save:(cu,name)=>{if(name&&name!==comp.name){if(comp.name)comp.tk=Math.max(0,(comp.tk|0)-1);comp.name=name}comp.cu=cu;csave()}};
window.C2={tengo,PREMIOS,form,alevin,talla,junior,play,pts,after,time,end,again,card,draw,bench,M};
})();
