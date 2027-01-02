// Cuentas: entrar con Google y guardar el progreso en el servidor. Sin cuenta, todo sigue igual (invitado).
(()=>{
const P='voley',CLIENT_ID='137589867512-p17oa478iebu6o7fmcpuu32lbjb2o3dm.apps.googleusercontent.com';
const URL_=CLUB.replace(/club$/,'cuenta'),META=P+'-cuenta',GAMES=P+'-partidas';
const KEYS=['','-cara','-historia','-liga','-pareja','-premium','-tutorial','-yo','-logo','-aurasaque','-auraataque','-equipo','-cap2','-comp','-alevin']; // sonido y gráficos son de cada móvil
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
let meta=null;try{meta=JSON.parse(get(META))}catch(e){}
const keepMeta=()=>set(META,meta?JSON.stringify(meta):null);
// el nombre ya no se escribe: es el de tu cuenta; sin cuenta, uno de invitado fijo en este móvil
let guest=get(P+'-invitado');if(!guest){guest='Invitado'+(1000+Math.random()*9000|0);set(P+'-invitado',guest)}
const before=$('n0').value.trim();if(before&&!/^Invitado\d{4}$/.test(before)&&!get(P+'-antes'))set(P+'-antes',before); // se propone al crear el nombre
const slim=v=>{try{const{id,key,code}=JSON.parse(v);return JSON.stringify({id,key,code})}catch(e){return v}}; // la lista de amigos la guarda el servidor: aquí llenaría el guardado
const collect=()=>{const d={};for(const k of KEYS){const v=get(P+k);if(v!==null)d[k]=k==='-yo'?slim(v):v}return d};
const sig=d=>JSON.stringify(KEYS.map(k=>d[k]??null));
const info=d=>{const o=(k,def)=>{try{return JSON.parse(d[k])||def}catch(e){return def}},l=o('-liga',{}),h=o('-historia',[]),s=o('',{});
  return{name:s.n0||'',cups:l.cups|0,stars:l.stars|0,story:(Array.isArray(h)?h:[]).reduce((a,b)=>a+(b|0),0)}};
const progress=d=>{const i=info(d);return!!(i.cups||i.stars||i.story||d['-cara'])}; // el nombre de invitado no cuenta como progreso
const call=async(body,keepalive)=>{const r=await fetch(URL_,{method:'POST',body:JSON.stringify(body),keepalive}),j=await r.json();j.status=r.status;return j};
const inMenu=()=>['home','settings','account'].includes($('menu').dataset.screen)&&$('menu').style.display!=='none'&&!net.on;
const apply=async(data,rev)=>{if(window.clubMerge)await clubMerge(data['-yo']);for(const k of KEYS)set(P+k,data[k]??null);meta.rev=rev;meta.hash=sig(data);keepMeta();location.reload()};

const css=document.createElement('style');css.textContent=`
#acc{display:flex;flex-direction:column;gap:8px;background:#0006;border:2px solid #6cc6ff;border-radius:14px;padding:12px;text-align:left;font-size:13px}
#acc b{font-size:15px}#acc .nick{font:italic 900 24px system-ui;color:#ffd34d}#acc .hint{font-size:12px;opacity:.75}
#accnick{width:100%!important;margin:0!important;padding:11px;border:3px solid #ffd34d;border-radius:12px;background:#fff;color:#14213d;font:900 17px system-ui;text-align:center}
#acc #accnickok{width:100%;margin:0;padding:11px;border:0;border-radius:12px;background:#ffd34d;color:#14213d;font:900 14px system-ui}
.nickbig{display:block;font:italic 900 28px system-ui;color:#ffd34d;margin-bottom:6px}
#n0{display:none}#nametag{display:block;width:100%;margin:0;padding:8px;border:0;background:none;box-shadow:none;color:#fff;font:700 18px system-ui;text-align:center}
#nametag small{display:block;font:800 12px system-ui;color:#ffd34d;margin-top:2px}#nametag:disabled{opacity:1;cursor:default}#acc p{margin:0}#acc label{display:flex;gap:8px;align-items:flex-start;margin:0;font-size:12px}#acc input{width:auto;flex:none;margin-top:2px}
#acc a{color:#9fd8ff}#acc .alt{margin:0}#gbtn{min-height:40px;display:flex;justify-content:center}#gbtn.off{opacity:.35;pointer-events:none}
#accask{position:fixed;inset:0;z-index:195;display:flex;align-items:center;justify-content:center;background:#050b22e6;padding:16px;color:#fff;text-align:center}
#accask>div{background:#1b2d6b;border:3px solid var(--ink);border-radius:20px;padding:18px;max-width:340px;width:100%}
#accask button{display:block;width:100%;margin:10px 0 0;border:0;border-radius:14px;padding:12px;font:800 14px system-ui;background:#ffd34d;color:#14324a;text-align:left}
#accask button small{display:block;font-weight:600}
#accask button.soft{background:none;border:2px solid #ffffff55;color:#fff;text-align:center;margin-top:18px}
#accask button.red{background:#c62f3b;color:#fff;text-align:center;margin-top:18px}#accask button.red:disabled{opacity:.35}
#accask input{width:100%;margin:4px 0 0;padding:11px;border:0;border-radius:12px;font:900 18px system-ui;text-align:center;text-transform:uppercase;letter-spacing:2px}
#acc .acclink{align-self:center;width:auto;margin:6px 0 0;padding:4px 8px;border:0;background:none;box-shadow:none;color:#aab8e8;font:700 12px system-ui;text-decoration:underline}
#accopts{display:flex;flex-direction:column;align-items:center;gap:10px;border-top:1px solid #ffffff33;padding-top:10px}#accopts[hidden]{display:none}
#accopts #accout{width:100%;margin:0;padding:9px;border:2px solid #ffffff55;border-radius:12px;background:none;box-shadow:none;color:#fff;font:800 13px system-ui}
#accopts .danger{margin-top:18px;color:#ff9aa2}`;
css.textContent+=`
#logos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 18px 0;padding:8px;border-radius:18px;background:#fdf8ea}#logos[hidden]{display:none}#ficha #logos button{margin:0;padding:4px;border:3px solid transparent;border-radius:50%;background:none;box-shadow:none;aspect-ratio:1}
#ficha #logos img{display:block;width:100%;height:auto}#ficha #logos button.on{border-color:#2a63d6;background:#6cc6ff55}
.unlock{display:flex;justify-content:center;gap:18px;margin:4px 0 14px}.unlock i{width:58px;height:58px;border-radius:50%;background:radial-gradient(circle,#fff 0 22%,#ff5fb4 40%,#ff1e9666 62%,#0000 72%);animation:unlock 1.1s ease-in-out infinite alternate}.unlock i+i{animation-delay:.55s}@keyframes unlock{to{transform:scale(1.22)}}
.love{display:block;margin-top:12px;padding:10px;border:2px solid #ff77c4;border-radius:14px;background:#0006}#accask button small:empty{display:none}#accask button:has(small:empty){text-align:center}
#auras{display:none;flex-direction:column;gap:8px;margin:6px 0}
#auras .autiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#auras .demo{margin:0}
#auras .autiles button{display:flex;flex-direction:column;align-items:center;gap:4px;margin:0;min-height:0;border:3px solid var(--ink);border-radius:16px;background:#0b1538cc;padding:8px 3px;color:#fff;font:800 12px/1.15 system-ui}#auras .autiles span{min-height:28px;display:flex;align-items:center}
#auras .autiles button.on{border-color:#ffd34d;background:#1f4fae}#auras .autiles button.locked{opacity:.75}#auras small{font:800 10px system-ui;color:#ffd34d}
#auras i{width:46px;height:46px;border-radius:50%}
#auras i.saque{background:radial-gradient(circle,#fff 0 22%,#ff8c14 40%,#ff8c1466 62%,#0000 72%)}
#auras i.ataque{background:radial-gradient(circle,#fff 0 22%,#c36eff 40%,#c36eff66 62%,#0000 72%)}
#auras i.rosa{background:radial-gradient(circle,#fff 0 22%,#ff5fb4 40%,#ff1e9666 62%,#0000 72%);position:relative}
#auras .autiles button.seen{box-shadow:0 0 0 3px #6cc6ff}
#auras .demo{position:relative;border:3px solid var(--ink);border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 60%,#33508f,#0b1538)}
#auras .demo canvas{display:block;position:static;width:100%!important;height:auto!important;aspect-ratio:32/15}#auras .demo b{position:absolute;left:10px;bottom:7px;font:900 12px system-ui;color:#fff;text-shadow:0 1px 3px #000}
#auras i.rosa::after{content:'✦ ✦';position:absolute;inset:-4px -8px;color:#ffd0ea;font:normal 15px system-ui;text-align:left;letter-spacing:34px;white-space:nowrap}`;
css.textContent+=`
#chartabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;flex:none;margin:0 0 8px}
#chartabs button{margin:0;padding:10px;border:3px solid var(--ink);border-radius:14px;background:#0b1538cc;color:#fff;font:900 14px system-ui}
#chartabs button.on{background:#ffd34d;color:#14213d}
[data-name=char].showauras #auras{display:flex}
[data-name=char].showauras .split>.panel:not(#me)>:not(#auras):not(.big),[data-name=char].showauras #me{display:none!important}
[data-name=home] .top #logo{width:118px;flex:none}
#accchip{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;width:80px;margin:0 0 0 4px;padding:0;border:0;background:none;box-shadow:none}
#accchip i{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;background:#1b2d6b;border:3px solid #ffd34d;box-shadow:0 3px 0 var(--ink);font:normal 26px system-ui;overflow:hidden}
#accchip img{width:100%;height:100%}
#accchip.framed i{border-color:transparent;background:none;box-shadow:none;overflow:visible}#accchip.framed img{flex:none;width:136%;height:136%}
#accchip b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#14213d;color:#fff;border-radius:10px;padding:2px 5px;font:900 10px system-ui}
@media(max-width:370px){[data-name=home] .top #logo{width:88px}[data-name=home] #cups{font-size:12px;padding:3px 7px}#accchip{width:66px}#accchip i{width:46px;height:46px}#accchip b{font-size:9px}}
#ficha{position:fixed;inset:0;z-index:190;display:flex;background:#0b1538ee;padding:14px 12px;overflow:auto;font-family:system-ui}
#ficha>div{width:100%;max-width:360px;margin:auto}
#ficha #fichax{display:block;width:40px;height:40px;margin:0 0 4px auto;padding:0;border:0;background:none;box-shadow:none;color:#fff;font:900 24px system-ui}
.carnetbox{container-type:inline-size;width:100%}
.carnet{position:relative;aspect-ratio:856/540;display:flex;flex-direction:column;padding:3.6cqw 4cqw 2.6cqw;border:3px solid #14213d;border-radius:5cqw;overflow:hidden;color:#14213d;text-align:left;box-shadow:0 10px 30px #000a;
  background:repeating-radial-gradient(circle at 110% 60%,#0000 0 7px,#2a63d614 7px 8px),repeating-radial-gradient(circle at -15% 110%,#0000 0 9px,#ff4fa814 9px 10px),linear-gradient(160deg,#fdf8ea,#e4edfb)}
#ficha .carnet header{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0;padding:0 0 2cqw;background:none;border-bottom:1cqw solid #ffd34d}
.carnet header span{display:flex;align-items:center;gap:1.6cqw}#ficha .carnet #carnetlogo{width:7cqw;height:7cqw;min-height:0;flex:none;margin:-1cqw 0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;cursor:pointer}#carnetlogo img{display:block;width:100%;height:100%}.carnet header strong,.carnet header small{white-space:nowrap}#ficha .carnet header{align-items:center}
.carnet header strong{font:italic 900 6.2cqw/1.1 system-ui;color:#1f4fae}.carnet header small{font:900 2.6cqw system-ui;letter-spacing:.25cqw;color:#5a6488}
.carnet.dark,.carnet.dark dd,.carnet.dark li b,#ficha .carnet.dark .code,#ficha .carnet.dark header strong{color:#fff;text-shadow:0 1px 3px #000c}.carnet.dark dt,.carnet.dark li small,.carnet.dark header small{color:#ffe28a;text-shadow:0 1px 3px #000c}.carnet.dark dd.titulo span{color:#14213d;text-shadow:none}
.carnet .datos{flex:1;display:flex;gap:4cqw;align-items:center;min-height:0;margin:0;padding:0}
.carnet .foto{flex:none;width:26cqw;height:33cqw;border:2px solid #14213d;border-radius:2cqw;overflow:hidden;background:linear-gradient(#cfe0ff,#8fb0ee)}.carnet .foto img{display:block;width:100%;height:100%}.carnet .foto img:not([src]){visibility:hidden}
.carnet dl{flex:1;min-width:0;margin:0}.carnet dt{font:800 2.5cqw system-ui;letter-spacing:.35cqw;color:#5a6488}.carnet dd{margin:0 0 2cqw;font:900 4.2cqw/1.2 system-ui}
.carnet dd.nombre{font-size:6.4cqw;font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.carnet dd.titulo span{display:inline-block;margin-top:.4cqw;padding:.6cqw 2.4cqw;border-radius:5cqw;background:#ffd34d;font-size:3.4cqw;text-transform:uppercase}
.carnet dd:last-child{margin:0}
#ficha .carnet .code{width:auto;margin:0;padding:0;border:0;background:none;box-shadow:none;color:#14213d;font:900 4.4cqw ui-monospace,monospace;letter-spacing:.6cqw}
.carnet ul{display:grid;grid-template-columns:repeat(4,1fr);list-style:none;margin:0;padding:2cqw 0 0;border-top:1px solid #14213d44}
.carnet li small{display:block;font:800 2.4cqw system-ui;letter-spacing:.25cqw;color:#5a6488}.carnet li b{display:block;font:900 4.6cqw system-ui;color:#14213d;white-space:nowrap}
#seal{position:absolute;right:2cqw;top:28.5cqw;width:23cqw;height:23cqw;transform:rotate(-14deg);filter:drop-shadow(0 .9cqw 1cqw #0009);border-radius:50%;pointer-events:none;animation:estampa .45s .25s cubic-bezier(.3,1.5,.6,1) backwards}
@keyframes estampa{from{transform:rotate(-30deg) scale(2.4);opacity:0}}
#ficha .logolink{display:block;margin:10px auto 0;padding:6px 12px;border:0;background:none;box-shadow:none;color:#c9d6ff;font:700 13px system-ui;text-decoration:underline}
#ficha .in{display:block;width:100%;margin:10px 0 0;padding:11px;border:0;border-radius:14px;background:#ffd34d;color:#14213d;font:900 13px system-ui}`;
css.textContent+=`
.carnetbox{perspective:1100px}.flip{position:relative;transform-style:preserve-3d}.flip .carnet{-webkit-backface-visibility:hidden;backface-visibility:hidden}
.dorso{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqw;border:3px solid #ffd34d;border-radius:5cqw;background:repeating-linear-gradient(120deg,#ffffff0a 0 3cqw,#0000 3cqw 6cqw),linear-gradient(150deg,#24408f,#0d1436);color:#fff;transform:rotateY(180deg);-webkit-backface-visibility:hidden;backface-visibility:hidden}
.dorso b{font:italic 900 9cqw system-ui;color:#ffd34d}.dorso i{font-style:normal;font-size:16cqw}.dorso small{font:900 3cqw system-ui;letter-spacing:1cqw}
.brillo{position:absolute;inset:0;border-radius:5cqw;pointer-events:none;background:linear-gradient(105deg,#0000 38%,#ffffffcc 50%,#0000 62%) 160% 0/300% 100% no-repeat;opacity:0;transform:translateZ(1px)}
#ficha.intro{animation:velo .35s both}@keyframes velo{from{opacity:0}}
#ficha.intro .flip{animation:carnetin 1.5s cubic-bezier(.25,.8,.3,1) both}
@keyframes carnetin{0%{transform:translateY(70vh) rotateY(180deg) rotate(-14deg) scale(.55)}42%{transform:translateY(-3vh) rotateY(180deg) rotate(2deg) scale(1.02)}58%{transform:translateY(0) rotateY(180deg)}86%{transform:rotateY(-10deg) scale(1.05)}100%{transform:none}}
#ficha.intro .brillo{animation:brillo .8s 1.2s ease-out both}@keyframes brillo{0%{opacity:1;background-position:160% 0}100%{opacity:1;background-position:-60% 0}}
#ficha.intro .in,#ficha.intro #cedit{animation:sheet .35s 1.35s both}
.carnet.pulse{animation:pulso .45s ease-out}@keyframes pulso{40%{transform:scale(1.04)}}
@media(prefers-reduced-motion:reduce){#ficha.intro .flip,#ficha.intro .brillo{animation:none}}`;
document.head.append(css);
const perk=()=>{if(typeof net==='object'&&!net.on&&$('heroname'))$('n0').dispatchEvent(new Event('input'))};
// escaparate: el balón con el aura elegida, con las mismas luces que en el partido
let pick=['-aurasaque',''],demo=null;
function demoSetup(){
  const c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(320,150,false);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,320/150,.1,20);cam.position.set(0,0,4.1);
  sc.add(new THREE.HemisphereLight(0xffffff,0x556699,.9));const d=new THREE.DirectionalLight(0xffffff,.55);d.position.set(2,3,4);sc.add(d);
  const skin=new THREE.Mesh(new THREE.SphereGeometry(R*1.06,32,22),new THREE.MeshPhongMaterial({map:ball.children[0].material.map,specular:0x333333,shininess:28}));sc.add(skin);
  const spr=map=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false}));sc.add(m);return m};
  const glow=spr(auras[0]),trail=Array.from({length:9},()=>spr(auras[0]));
  const ring=new THREE.Mesh(new THREE.RingGeometry(.44,.52,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false}));sc.add(ring);
  const stars=Array.from({length:40},()=>spr(bitMap('dot')));
  // chispas calculadas a partir del tiempo: nacen en el golpe y van soltándose por el camino
  const rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
  demo={c,r,sc,cam,skin,glow,trail,ring,stars,rnd,t0:performance.now(),on:false};
}
function demoColor(){
  const [slot,aura]=pick,serve=slot==='-aurasaque',c=myLook().c;
  if(aura==='rosa')return serve?11:12;
  if(aura==='s5')return serve?21:22;
  if(aura)return(serve?12:16)+ +aura.slice(1);
  if(c===GORILA)return 9;
  const bone=c===5||c>=7&&c<CUSTOM;return serve?(bone?8:0):(bone?7:5);
}
function demoFrame(t){ // t: segundos dentro del ciclo de 1,7
  const serve=pick[0]==='-aurasaque',i=demoColor(),lv=serve?1:1.4,hit=.35,fly=.85;
  const a=serve?[-1.55,-.35]:[-1.45,.75],b=serve?[1.55,-.15]:[1.45,-.6],arc=serve?.75:0;
  const at=x=>{const u=Math.max(0,Math.min(1,(x-hit)/fly));return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*arc,0]};
  const p=at(t),flying=t>hit&&t<hit+fly;
  demo.skin.position.set(...p);demo.skin.rotation.set(t*7,t*3,0);
  demo.glow.material.map=auras[i];demo.glow.position.set(...p);demo.glow.scale.setScalar(1.1+Math.sin(t*22)*.16);
  demo.trail.forEach((m,n)=>{m.material.map=auras[i];m.position.set(...at(t-n/34));m.scale.setScalar((.56-n*.048)*lv);m.material.opacity=.75-n*.075;m.visible=flying&&n>0});
  const k=(t-hit)/(serve?.3:.45);demo.ring.visible=k>=0&&k<1;demo.ring.position.set(a[0],a[1],0);demo.ring.material.color.setHex(hex(AURA[i]));demo.ring.scale.setScalar(.7+k*(serve?1.1:2));demo.ring.material.opacity=.8*(1-k);
  demo.stars.forEach((m,n)=>{
    const burst=n<10,born=burst?hit:hit+(n-10)/34,age=t-born,life=.35+demo.rnd(n+1)*.3,q=1-age/life,v=burst?3:.9;
    m.visible=age>=0&&q>0&&born<=hit+fly;if(!m.visible)return;const o=at(born),d=j=>(demo.rnd(n*3+j+9)-.5)*v,st=bitStyle(i,n),skull=st.k==='skull';
    m.material.map=bitMap(st.k);m.material.color.setHex(st.col);
    m.position.set(o[0]+d(0)*(age+.08)*(skull?.5:1),o[1]+d(1)*(age+.08)*(skull?.5:1)+(skull?age*.45:0),.1);m.scale.setScalar((.15+demo.rnd(n+60)*.12)*st.size*(.5+.5*q));m.material.opacity=Math.min(1,q*1.8);m.material.rotation=skull?0:n+t*2.5});
  demo.r.render(demo.sc,demo.cam);
}
function demoLoop(now){
  if(!demo.c.offsetParent||$('menu').style.display==='none'){demo.on=false;return}
  requestAnimationFrame(demoLoop);demoFrame(demo.hold!==undefined?demo.hold:(now-demo.t0)/1000%1.7);
}
function demoShow(box){
  if(!ball||!auras.length)return;
  if(!demo)demoSetup();
  const d=document.createElement('div');d.className='demo';d.innerHTML=`<b>${pick[0]==='-aurasaque'?'Saque potente':'Ataque fuerte'} · ${pick[1]==='rosa'?'Rosa':pick[1]&&window.TIENDA?(TIENDA.AURAS[pick[0]==='-aurasaque'?'as':'aa'].find(a=>a[0]===+pick[1].slice(1))||[0,'Clásica'])[1]:'Clásica'}</b>`;d.prepend(demo.c);box.prepend(d);
  if(!demo.on){demo.on=true;requestAnimationFrame(demoLoop)}
}
// la tienda enseña las auras con este mismo escaparate
function showAura(box,kind,n){
  pick=[kind==='as'?'-aurasaque':'-auraataque','s'+n];if(demo)demo.t0=performance.now();
  for(const d of box.querySelectorAll('.demo'))d.remove();
  if(!ball||!auras.length){setTimeout(()=>{if(box.offsetParent&&!box.querySelector('.demo'))showAura(box,kind,n)},300);return}
  demoShow(box);
}
// tienda: las auras se ven siempre; la rosa se desbloquea al entrar con Google
const owns=()=>!!meta&&Array.isArray(meta.gifts)&&(meta.gifts.includes('rosa')||meta.gifts.includes('todo'));
let founders=true,asked=false,auraTab='-aurasaque'; // ¿sigue abierto el plazo del regalo?
function drawShop(){
  const box=$('auras'),mine=owns(),open=meta&&meta.founders!==undefined?meta.founders:founders;
  if(!meta&&!asked&&$('menu').dataset.screen==='char'){asked=true;call({op:'founders'}).then(r=>{if(r.status===200){founders=!!r.open;drawShop()}}).catch(()=>asked=false)}
  const eq=window.TIENDA?TIENDA.mine():{},key=slot=>slot==='-aurasaque'?'as':'aa';
  const slot=auraTab,k=key(slot),cur=mine&&get(P+slot)==='rosa'?'rosa':eq[k]?'s'+eq[k]:'';
  if(pick[0]!==slot)pick=[slot,cur];
  const orb=c=>`<i style="background:radial-gradient(circle,#fff 0 20%,${c} 46%,${c}00 72%)"></i>`,i=classic(slot);
  const tile=(aura,name,color,note,locked)=>`<button type="button" class="${cur===aura?'on':''}${pick[1]===aura?' seen':''}${locked?' locked':''}" data-slot="${slot}" data-aura="${aura}">${orb(color)}<span>${name}</span><small>${locked?note:cur===aura?'Puesta ✓':'Usar'}</small></button>`;
  if(!box.querySelector('.autiles')){box.innerHTML='<div class="look"><div class="demohost"></div><div class="tabs4" style="grid-template-columns:1fr 1fr"><button type="button" data-t="-aurasaque">🏐 Saque potente</button><button type="button" data-t="-auraataque">💥 Ataque fuerte</button></div></div><div class="autiles"></div><p class="shopnote"></p>';
    for(const b of box.querySelectorAll('[data-t]'))b.onclick=()=>{auraTab=b.dataset.t;pick=[auraTab,'?'];drawShop()}}
  for(const b of box.querySelectorAll('[data-t]')){b.classList.toggle('on',b.dataset.t===slot);b.setAttribute('aria-pressed',b.dataset.t===slot)}
  if(pick[1]==='?')pick=[slot,cur];
  box.querySelector('.autiles').innerHTML=tile('','Clásica',rgb(AURA[i]))+(window.TIENDA?TIENDA.AURAS[k].filter(a=>TIENDA.has(k+a[0])).map(([n,name,r,col])=>tile('s'+n,name,col,'🔒 ★ '+TIENDA.PRECIO[k+n],!TIENDA.has(k+n))).join(''):'')+(mine?tile('rosa','Rosa','#ff5fb4'):'');
  box.querySelector('.shopnote').textContent=slot==='-aurasaque'?'Se ve al clavar el saque en potencia.':'Se ve en los remates tras una buena jugada.';
  for(const b of box.querySelectorAll('button[data-aura]'))b.onclick=()=>{const{slot,aura}=b.dataset;
    const again=pick[0]===slot&&pick[1]===aura;pick=[slot,aura];if(demo)demo.t0=performance.now();
    if(aura==='rosa'&&!owns()){if(again&&!meta&&open)screen('account');else drawShop();return} // bloqueada: el primer toque la enseña; el segundo lleva a entrar
    if(aura[0]==='s'&&!TIENDA.has(k+aura.slice(1))){if(again)TIENDA.goShop(k+aura.slice(1));else drawShop();return}
    set(P+slot,aura==='rosa'?aura:null);if(window.TIENDA)TIENDA.equip(k,aura[0]==='s'?+aura.slice(1):0);drawShop();perk();send()};
  if(document.querySelector('[data-name=char]').classList.contains('showauras')){const h=box.querySelector('.demohost');for(const d of h.querySelectorAll('.demo'))d.remove();demoShow(h)}
}
// el color de serie del personaje que llevas puesto
function classic(slot){const c=myLook().c,serve=slot==='-aurasaque';if(c===GORILA)return 9;const bone=c===5||c>=7&&c<CUSTOM;return serve?(bone?8:0):(bone?7:5)}
// pestañas de «Tu jugador»: personaje o auras
function charTab(t){const s=document.querySelector('[data-name=char]');s.classList.toggle('showauras',t==='auras');s.classList.toggle('showgest',t==='gest');s.classList.toggle('showcomp',t==='comp');s.classList.toggle('showchand',t==='chand');s.classList.toggle('showequip',t==='equip');
  for(const b of $('chartabs').children){b.classList.toggle('on',b.dataset.t===t);b.setAttribute('aria-pressed',b.dataset.t===t)}
  if(t!=='me'){watch(false);editing=false;editorSync()}
  if(t==='auras')drawShop();else if(window.TIENDA)TIENDA.charPanel(t)}
$('chartabs').onclick=e=>{const b=e.target.closest('button');if(b)charTab(b.dataset.t)};
// sello de fundador: un tampón de tinta estampado sobre el carnet
function seal(){
  const ball='M100 100C93 86 96 76 107 70M100 100C116 98 125 105 128 116M100 100C91 112 81 115 70 108';
  return`<svg id="seal" viewBox="0 0 200 200" role="img" aria-label="Sello de fundador: desde el principio">
  <defs><filter id="tinta" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="3" result="m"/>
    <feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 2.6" result="a"/><feComposite in="d" in2="a" operator="in"/></filter>
    <path id="arr" d="M25 100A75 75 0 0 1 175 100"/><path id="aba" d="M14 100A86 86 0 0 0 186 100"/></defs>
  <circle cx="100" cy="100" r="99" fill="#fffaf0"/><g filter="url(#tinta)" fill="none" stroke="#b8125f" color="#b8125f">
    <circle cx="100" cy="100" r="94" stroke-width="5"/><circle cx="100" cy="100" r="68" stroke-width="2.5"/><circle cx="100" cy="100" r="30" stroke-width="3"/><path d="${ball}" stroke-width="2.5"/>
    <g fill="#b8125f" stroke="none" font-family="system-ui,sans-serif" font-weight="900">
      <text font-size="17" letter-spacing="2"><textPath href="#arr" startOffset="50%" text-anchor="middle">VOLLEY PARK</textPath></text>
      <text font-size="13.5" letter-spacing="1.5"><textPath href="#aba" startOffset="50%" text-anchor="middle">DESDE EL PRINCIPIO</textPath></text>
      <text x="17" y="107" font-size="18">★</text><text x="166" y="107" font-size="18">★</text></g>
    <rect x="12" y="84" width="176" height="33" rx="5" fill="#fff" stroke-width="4"/>
    <text x="100" y="109" text-anchor="middle" textLength="156" lengthAdjust="spacingAndGlyphs" fill="#b8125f" stroke="none" font-family="system-ui,sans-serif" font-weight="900" font-size="26">FUNDADOR</text></g></svg>`;
}
// la foto del carnet: un primer plano de tu personaje, tal como lo lleves puesto
let studio=null;const photos={};
function photo(done,of,raw){
  const look=raw||{...cleanLook(of||myLook(),0),casual:$('court').value!=='hall'},key=JSON.stringify(look);
  if(photos[key])return done(photos[key]);
  if(!window.THREE||!ramp)return;
  makeModel(look,kk=>{
    if(!studio){const c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(240,300,false);
      const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x887766,.95));const l=new THREE.DirectionalLight(0xffffff,.5);l.position.set(2,4,5);sc.add(l);studio={c,r,sc}}
    armsDown(kk);studio.sc.add(kk.model);kk.model.updateMatrixWorld(true);
    const box=new THREE.Box3();kk.model.traverse(o=>{if(o.isMesh&&o.visible&&/Head/.test(o.name)){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});
    const p=new THREE.Vector3();if(box.isEmpty()){kk.bones.head.getWorldPosition(p);box.set(p.clone().add(new THREE.Vector3(-.3,0,-.3)),p.clone().add(new THREE.Vector3(.3,.55,.3)))}
    const mid=box.getCenter(new THREE.Vector3()),h=Math.max(.35,box.getSize(new THREE.Vector3()).y),cam=new THREE.PerspectiveCamera(30,4/5,.05,20),y=mid.y-h*.08;
    cam.position.set(mid.x,y,mid.z+h*3.95);cam.lookAt(mid.x,y,mid.z);studio.r.render(studio.sc,cam);studio.sc.remove(kk.model);
    done(photos[key]=studio.c.toDataURL('image/png'));
  });
}
// retrato de cualquier jugador, tal como sale en la pista (para las tarjetas de presentación)
window.retrato=(look,done)=>photo(done,null,look);
// ficha de jugador
window.isFounder=()=>owns();window.openCard=f=>openFicha(f);
const myLogo=()=>get(P+'-logo')??'0'; // mientras no se elija otro (o sin cuenta), el balón
const face=()=>window.LOGOS?`<img src="${LOGOS.url(+myLogo())}" alt="">`:'🏐';
// con un marco puesto, el logo se cambia por el logo ya enmarcado (tarda un momento en dibujarse)
function framed(el){const fr=window.TIENDA?TIENDA.mine().fr|0:0,img=el.querySelector('img');if(!img||!fr)return;
  TIENDA.badge(+myLogo(),fr,src=>{img.src=src;el.classList.add('framed')})}
function closeFicha(){const d=$('ficha');if(d)d.remove()}
function openFicha(who){
  const fr=who&&typeof who.cups==='number'?who:null; // null: la tuya
  closeFicha();d=document.createElement('div');d.id='ficha';d.setAttribute('role','dialog');d.setAttribute('aria-label','Carnet de jugador');
  const stat=(v,k)=>`<li><small>${k}</small><b>${v}</b></li>`,name=esc(fr?fr.name:meta&&meta.nick||guest);
  const v=fr?{cups:fr.cups|0,st:fr.st,sk:fr.sk,nf:fr.nf,code:fr.code,fo:!!fr.fo,logo:window.LOGOS&&LOGOS.names[fr.logo|0]?fr.logo|0:0}
    :{cups:rank.cups,st:rank.stars,sk:rank.streak,nf:(yo.friends||[]).length,code:yo.code,fo:owns(),logo:+myLogo()},num=x=>x===undefined?'—':x|0;
  const mrz=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,'<').padEnd(30,'<').slice(0,30);
  d.innerHTML=`<div><button type="button" id="fichax" aria-label="Cerrar">✕</button><div class="carnetbox"><div class="carnet">
    <header><strong>VOLLEY PARK</strong><span><small>CARNET DE JUGADOR</small>${window.LOGOS?`<button type="button" id="carnetlogo" aria-label="${fr?'Logo':'Cambiar logo'}"><img src="${LOGOS.url(v.logo)}" alt=""></button>`:''}</span></header>
    <div class="datos"><div class="foto"><img id="fichafoto" alt="Foto de tu personaje"></div>
      <dl><dt>NOMBRE</dt><dd class="nombre">${name}</dd><dt>TÍTULO</dt><dd class="titulo"><span>${v.fo?'Desde el principio':'Recién llegado'}</span></dd><dt>Nº DE JUGADOR</dt><dd>${v.code?`<button type="button" class="code">${esc(v.code)}</button>`:'——'}</dd></dl></div>
    <ul>${stat('🏆 '+v.cups,'COPAS')}${stat('⭐ '+num(v.st),'ESTRELLAS')}${stat('🔥 '+num(v.sk),'RACHA')}${stat(num(v.nf),'AMIGOS')}</ul>
    ${v.fo?seal():''}
  </div></div>${meta||fr?'':'<button type="button" class="in">Entra con Google para tener tu nombre y logo ›</button>'}</div>`;
  const box_=d.querySelector('.carnetbox'),card=box_.querySelector('.carnet'),flip=document.createElement('div');flip.className='flip';box_.append(flip);flip.append(card);
  flip.insertAdjacentHTML('beforeend','<div class="dorso"><b>VOLLEY PARK</b><i>🏐</i><small>CARNET DE JUGADOR</small></div><div class="brillo"></div>');
  d.classList.add('intro');setTimeout(()=>d.classList.remove('intro'),1900);
  if(typeof sfx==='function'){try{sfx('toss')}catch(e){}setTimeout(()=>{if(d.isConnected)try{sfx('great')}catch(e){}},950)}
  document.body.append(d);
  photo(src=>{const i=$('fichafoto');if(i&&d.isConnected)i.src=src},fr&&(fr.look||{}));
  $('fichax').onclick=closeFicha;d.onclick=e=>{if(e.target===d)closeFicha()};
  if(window.TIENDA){if(fr)TIENDA.dressCard(d,fr);else TIENDA.carnet(d,()=>{draw();perk();send()})}
  const c=d.querySelector('.code');if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(v.code);c.textContent='Copiado ✓'}catch(e){c.textContent=v.code}};
  const g=d.querySelector('.in');if(g)g.onclick=()=>{closeFicha();screen('account')};
  // desde el Top: pedirle amistad sin salir de su carnet
  if(fr&&fr.top&&fr.code&&fr.code!==yo.code){
    const b=document.createElement('button');b.type='button';b.className='askf';
    b.style.cssText='display:block;width:100%;margin:10px 0 0;padding:12px;border:0;border-radius:14px;background:#ffd34d;color:#14213d;font:900 14px system-ui';
    const state=(friend,waiting)=>{b.textContent=friend?'✓ Ya sois amigos':waiting?'⏳ Solicitud enviada':'＋ Enviar solicitud de amistad';b.disabled=!!(friend||waiting);b.style.opacity=b.disabled?.65:1};
    state(yo.friends.some(f=>f.code===fr.code),yo.out?.includes(fr.code));
    b.onclick=async()=>{b.disabled=true;b.textContent='Enviando…';const r=await club(fr.code);
      if(!r||!(r.added||r.sent)){b.disabled=false;b.textContent='No se ha podido. Toca para reintentar';return}
      state(r.added,r.sent);const mini=fr.row&&fr.row.querySelector('button');if(mini){mini.textContent=r.added?'✓':'⏳';mini.disabled=true}};
    d.querySelector('.carnetbox').after(b);
  }
}
const box=document.createElement('div');box.id='acc';// «Mi cuenta» y «Canjear un código» tienen cada uno su pantalla: Ajustes se queda con sonido y gráficos
const hoja=(name,title)=>{const s=document.createElement('section');s.className='screen';s.dataset.name=name;s.innerHTML=`<header><button type="button" class="back">‹ Volver</button><h2>${title}</h2></header><div class="panel narrow"></div>`;
  document.querySelector('[data-name=settings]').before(s);s.querySelector('.back').onclick=()=>screen('home');return s.querySelector('.panel')};
hoja('account','Mi cuenta').append(box);hoja('code','Canjear').append($('pbox'));
document.querySelector('[data-name=settings] .back').addEventListener('click',()=>screen('home'));
const chip=document.createElement('button');chip.id='accchip';chip.type='button';chip.onclick=()=>openFicha();$('cups').after(chip);
let msg='',manage=false; // cerrar sesión y borrar van plegados, para no tocarlos sin querer
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tag=document.createElement('button');tag.type='button';tag.id='nametag';tag.onclick=()=>screen('account');$('n0').after(tag);
let typed='',renaming=false;
async function pickNick(n){
  const say=t=>{msg=t;draw()};
  if(!/^[A-Za-z0-9_ÁÉÍÓÚÜÑáéíóúüñ]{3,14}$/.test(n))return say('Usa de 3 a 14 letras, números o _ (sin espacios).');
  const why=e=>e==='ocupado'?'Ese nombre ya está cogido. Prueba con otro.':e==='novale'?'Ese nombre no está permitido. Prueba con otro.':'No se ha podido guardar.';
  // primero se pregunta al servidor, para avisar antes de confirmar
  try{const r=await call({op:'nick',token:meta.token,nick:n,dry:true});if(!r.ok)return say(why(r.error))}catch(e){return say('Sin conexión. Inténtalo luego.')}
  msg='';
  ask(meta.nick?'¿Cambiar tu nombre?':'¿Te llamarás así?',`<b class="nickbig">${esc(n)}</b>${meta.nick?'Es tu único cambio: después no habrá más.':'Solo podrás cambiarlo una vez más.'}`,[['Sí, quedármelo','',async()=>{
    try{const r=await call({op:'nick',token:meta.token,nick:n});
      if(r.ok){meta.nick=r.nick;meta.left=r.left;renaming=false;typed='';keepMeta();say('');save()}
      else say(why(r.error))}
    catch(e){say('Sin conexión. Inténtalo luego.')}}],['No, pensarlo mejor','',()=>{},'soft']]);
}
// aviso de regalo: una sola vez, al desbloquear el aura con la cuenta
function thanks(){
  if(!owns()||get(P+'-gracias')===String(meta.id)||$('accask')||!inMenu())return;
  if($('boot')){setTimeout(thanks,600);return}
  set(P+'-gracias',String(meta.id));
  ask('✨ ¡Nuevo aspecto desbloqueado!','<span class="unlock"><i></i><i></i></span>Tu <b>saque potente</b> y tu <b>ataque fuerte</b> ya pueden ser <b>rosas</b>. Cámbialos en <b>Jugador › Auras</b>.<span class="love">💛 ¡Gracias por estar desde el primer momento! Es un regalo por tiempo limitado, solo para quienes estáis desde el principio.</span>',
    [['Ver mis auras','',()=>{screen('char');charTab('auras');setTimeout(bono,900)}],['Más tarde','',()=>setTimeout(bono,500),'soft']]);
}
// el regalo del King: aviso una sola vez
function reyes(){
  if(!meta||!meta.gifts||!meta.gifts.includes('king')||get(P+'-rey')===String(meta.id)||$('accask')||$('boot')||!inMenu())return;
  set(P+'-rey',String(meta.id));
  ask('👑 ¡El regalo del King!','Llegaste a las 2000 copas y esto es solo tuyo:<br><b>título «El King»</b>, <b>saque y remate reales</b> en morado y oro, y gratis la <b>corona</b> y el <b>marco «Del King»</b>.<br>Póntelos en <b>Jugador</b> y en tu <b>carnet</b>.',
    [['Ver mis auras','',()=>{screen('char');charTab('auras')}],['Más tarde','',()=>{},'soft']]);
}
function draw(){
  queueMicrotask(thanks);queueMicrotask(joinCard);
  drawShop();
  const who=meta&&meta.nick||guest;chip.innerHTML=`<i>${face()}</i><b>${esc(who)}</b>`;chip.setAttribute('aria-label','Tu ficha de jugador: '+who);chip.classList.remove('framed');framed(chip);
  const name=meta&&meta.nick||guest;if($('n0').value!==name){$('n0').value=name;$('n0').dispatchEvent(new Event('input'));if(window.club)club()}
  tag.innerHTML=meta&&meta.nick?`<b>${esc(meta.nick)}</b>`:`<b>${esc(guest)}</b><small>${meta?'Elige tu nombre de usuario ›':'Entra para tener tu nombre ›'}</small>`;
  if(window.LOGOS)tag.insertAdjacentHTML('afterbegin',`<img src="${LOGOS.url(+myLogo())}" alt="" style="width:34px;height:34px;vertical-align:middle;margin-right:6px">`);
  if(window.LOGOS&&window.TIENDA&&TIENDA.mine().fr){tag.querySelector('img').style.width=tag.querySelector('img').style.height='46px';framed(tag)}
  tag.disabled=!!(meta&&meta.nick);
  if(meta){box.innerHTML=`<b>☁️ Tu cuenta</b>${meta.nick&&!renaming?`<p class="nick">${esc(meta.nick)}</p><p class="hint">${meta.left?'Tu nombre de usuario. Puedes cambiarlo una vez más.':'Tu nombre de usuario ya es definitivo.'}</p>`
        :`<p><strong>${meta.nick?'Tu nuevo nombre':'Elige tu nombre de usuario'}</strong></p><p class="hint">De 3 a 14 letras, números o _. ${meta.nick?'Es tu único cambio.':'Después solo podrás cambiarlo una vez.'}</p>
        <input id="accnick" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nombre de usuario" placeholder="Nombre de usuario"><button type="button" id="accnickok">${meta.nick?'Cambiar a este nombre':'Quedarme este nombre'}</button>${meta.nick?'<button type="button" class="acclink" id="accnickno">Dejarlo como está</button>':''}<p id="accmsg">${esc(msg)}</p>`}<p>${esc(meta.email)}</p><p>ID de jugador: <strong>${esc(meta.id)}</strong></p><p>Tu progreso se guarda solo.</p>
      <button type="button" class="acclink" id="accmore" aria-expanded="${manage}">Gestionar cuenta ${manage?'▴':'▾'}</button>
      <div id="accopts"${manage?'':' hidden'}>${meta.nick&&meta.left&&!renaming?'<button type="button" class="acclink" id="accren">Cambiar nombre de usuario (1 vez)</button>':''}<button type="button" id="accout">Cerrar sesión</button><a href="privacidad.html" target="_blank">Privacidad</a>
      <button type="button" class="acclink danger" id="accdel">Borrar mi cuenta</button></div>`;
    if($('accren'))$('accren').onclick=()=>{renaming=true;manage=false;msg='';typed='';draw()};
    if($('accnickno'))$('accnickno').onclick=()=>{renaming=false;msg='';draw()};
    if($('accnick')){const i=$('accnick');i.value=typed||(meta.nick?'':get(P+'-antes')||'').replace(/[^A-Za-z0-9_ÁÉÍÓÚÜÑáéíóúüñ]/g,'');i.oninput=()=>typed=i.value;$('accnickok').onclick=()=>pickNick(i.value.trim())}
    $('accmore').onclick=()=>{manage=!manage;draw()};
    $('accout').onclick=()=>ask('¿Cerrar sesión?','Tu progreso sigue en este móvil y en tu cuenta. Lo que juegues sin sesión no se guarda en la nube.',[['No, seguir con mi cuenta','',()=>{}],['Cerrar sesión','',async()=>{
      try{await send();await call({op:'logout',token:meta.token})}catch(e){}meta=null;manage=false;keepMeta();msg='Sesión cerrada. El progreso sigue en este móvil.';draw()},'soft']]);
    $('accdel').onclick=()=>ask('¿Borrar tu cuenta?','Se borran del servidor tu correo, tu ID y el progreso guardado. Lo que hay en este móvil no se toca. No se puede deshacer.',[['No, volver','',()=>{}],['Continuar','',confirmDelete,'soft']]);
  }else{box.innerHTML=`<b>☁️ Guarda tu progreso</b><p>Entra con Google y no lo pierdas al cambiar de móvil.</p><p>🎁 Elige tu logo y, por tiempo limitado, llévate el <strong>aura rosa</strong> para siempre.</p>
      <label><input type="checkbox" id="accage"><span>Tengo 14 años o más y acepto la <a href="privacidad.html" target="_blank">privacidad</a>.</span></label>
      <div id="gbtn" class="off"></div><p id="accmsg">${esc(msg)}</p>`;
    $('accage').onchange=()=>$('gbtn').classList.toggle('off',!$('accage').checked);google_();}
}
let gis=0;
function gpaint(id,again){ // pinta el botón oficial de Google donde haga falta (carga su script la primera vez)
  if(window.google&&google.accounts){if(gis<2){gis=2;google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>login(r.credential)})}
    google.accounts.id.renderButton($(id),{theme:'filled_blue',size:'large',text:'signin_with',shape:'pill',locale:'es',width:240});return}
  if(gis)return;gis=1;const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=again;
  s.onerror=()=>{gis=0;const p=$('accgomsg')||$('accmsg');if(p)p.textContent='Sin conexión con Google. Inténtalo luego.'};document.head.append(s);
}
function google_(){
  if($('accgo'))return gpaint('gbtn2',google_);
  if($('menu').dataset.screen!=='account'||meta)return;
  gpaint('gbtn',google_);
}
/* ---------- invitar a entrar: tarjeta en el menú principal y nombre justo al entrar ---------- */
const promo=()=>Date.now()<=Date.parse('2027-01-06T23:59:59+01:00');
const joinCss=document.createElement('style');
joinCss.textContent=`#joincard{margin-top:auto;display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:16px;background:#fff;color:#14204a;border:3px solid #0a0e22;box-shadow:0 4px 0 #0a0e22;text-align:left;font-family:inherit;cursor:pointer;flex:none}
#joincard[hidden]{display:none}#joincard i{flex:none;width:38px;height:38px;border-radius:50%;border:2px solid #dadce0;display:flex;align-items:center;justify-content:center;font:900 22px system-ui;color:#4285f4;font-style:normal}
#joincard span{flex:1;min-width:0}#joincard b{display:block;font-size:15px;font-weight:900}#joincard small{display:block;font-size:11px;font-weight:700;opacity:.75}#joincard em{display:block;font-style:normal;font-size:11px;font-weight:900;color:#d6246e}
#joincard u{flex:none;text-decoration:none;background:#2f5fe0;color:#fff;border-radius:20px;padding:8px 14px;font-weight:900;font-size:13px}#joincard:not([hidden]){margin-top:auto}#joincard:not([hidden])+.modes{margin-top:0}
@media(max-height:620px){#joincard small{display:none}#joincard{padding:6px 10px}}
#accask .gwrap{display:flex;justify-content:center;min-height:44px;margin:8px 0}#accask .gwrap.off{opacity:.35;pointer-events:none}#accask label{display:flex;gap:8px;align-items:center;text-align:left;font-size:13px;margin:8px 0}#accask label input{width:22px;height:22px;flex:none}
#accask .nickin{width:100%;box-sizing:border-box;height:46px;border-radius:12px;border:0;text-align:center;font:800 18px system-ui;margin:6px 0}#accask #nickok{text-align:center}#accask .say{min-height:18px;font-size:13px;font-weight:800;color:#ffb3b3}`;
document.head.append(joinCss);
const joinBtn=document.createElement("button");joinBtn.id="joincard";joinBtn.type="button";joinBtn.hidden=true;$("lplay").parentNode.before(joinBtn);
function joinCard(){
  joinBtn.hidden=!!meta;if(meta)return;
  const h=`<i>G</i><span><b>Reserva tu nombre</b><small>Entra con Google y guarda tu progreso</small>${promo()?'<em>🎁 Hasta el 6 de enero: aura rosa + 100 ⭐</em>':''}</span><u>Entrar</u>`;
  if(joinBtn.dataset.h!==h){joinBtn.dataset.h=h;joinBtn.innerHTML=h}
}
function joinAsk(){
  if(meta||$('accask'))return;
  const d=document.createElement('div');d.id='accask';
  d.innerHTML=`<div id="accgo"><h3>Entra con Google</h3><p>Reserva tu nombre y guarda tus copas, estrellas y compras en la nube.</p>
    <label><input type="checkbox" id="accage2"><span>Tengo 14 años o más y acepto la <a href="privacidad.html" target="_blank" style="color:#ffd34d">privacidad</a>.</span></label>
    <div class="gwrap off" id="gbtn2"></div><div class="say" id="accgomsg"></div><button type="button" class="soft">Ahora no</button></div>`;
  d.querySelector('button.soft').onclick=()=>d.remove();document.body.append(d);
  $('accage2').onchange=()=>$('gbtn2').classList.toggle('off',!$('accage2').checked);google_();
}
joinBtn.onclick=joinAsk;
let nameAsked=false;
function nameAsk(){ // una vez por apertura, si ya ha entrado y aún no tiene nombre
  if(nameAsked||!meta||meta.nick||$('accask')||$('boot')||!inMenu()||!$('chest').hidden)return;
  nameAsked=true;
  const d=document.createElement('div');d.id='accask';
  d.innerHTML=`<div><h3>¡Ya estás dentro! 🎉</h3><p>Elige tu nombre. Así te verán en las salas y en tu carnet.</p>
    <input class="nickin" id="nickin" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tu nombre" aria-label="Tu nombre de usuario">
    <div class="say" id="nicksay"></div><button type="button" id="nickok">Quedármelo</button><button type="button" class="soft" id="nickno">Más tarde</button></div>`;
  document.body.append(d);$('nickno').onclick=()=>d.remove();
  const tell=t=>{const p=$('nicksay');if(p)p.textContent=t};
  $('nickok').onclick=async()=>{
    const n=$('nickin').value.trim();
    if(!/^[A-Za-z0-9_ÁÉÍÓÚÜÑáéíóúüñ]{3,14}$/.test(n))return tell('Usa de 3 a 14 letras, números o _ (sin espacios).');
    $('nickok').disabled=true;tell('');
    try{const r=await call({op:'nick',token:meta.token,nick:n});
      if(r.ok){meta.nick=r.nick;meta.left=r.left;keepMeta();d.remove();draw();save()}
      else tell(r.error==='ocupado'?'Ese nombre ya está cogido. Prueba con otro.':r.error==='novale'?'Ese nombre no está permitido.':'No se ha podido guardar.')}
    catch(e){tell('Sin conexión. Inténtalo luego.')}
    if($('nickok'))$('nickok').disabled=false;
  };
}
setInterval(()=>{joinCard();nameAsk()},1500);
joinCard();
// segundo paso para borrar: hay que escribir la palabra
function confirmDelete(){
  ask('Último paso','Escribe BORRAR para eliminar tu cuenta para siempre.',[['No, volver','',()=>{}],['Borrar mi cuenta para siempre','',async()=>{
    try{const r=await call({op:'delete',token:meta.token});if(!r.ok)throw 0;if(window.clubBye)await clubBye();meta=null;manage=false;keepMeta();msg='Cuenta borrada.'}catch(e){msg='No se ha podido borrar. Prueba con conexión.'}draw()},'red']]);
  const d=$('accask'),go=d.querySelector('button.red'),i=document.createElement('input');i.id='accword';i.setAttribute('aria-label','Escribe BORRAR');i.autocomplete='off';i.autocapitalize='characters';i.placeholder='BORRAR';
  go.disabled=true;i.oninput=()=>go.disabled=i.value.trim().toUpperCase()!=='BORRAR';d.querySelector('p').after(i);
}
function ask(title,text,options){
  const d=document.createElement('div');d.id='accask';d.innerHTML=`<div><h3>${title}</h3><p>${text}</p></div>`;
  for(const[a,b,f,cls]of options){const btn=document.createElement('button');btn.type='button';btn.className=cls||'';btn.innerHTML=`${esc(a)}<small>${esc(b)}</small>`;btn.onclick=()=>{d.remove();f()};d.firstChild.append(btn)}
  document.body.append(d);
}
const line=d=>{const i=info(d);return`🏆 ${i.cups} · ⭐ ${i.stars} · historia ${i.story}`};
function choose(data,rev){ // dos progresos distintos: elige la persona, nunca se pisa solo
  if($('accask'))return;
  ask('¿Qué progreso quieres?','Hay uno guardado en tu cuenta y otro distinto en este móvil. El que no elijas se perderá.',[
    ['El de mi cuenta',line(data),()=>apply(data,rev)],
    ['El de este móvil',line(collect()),async()=>{meta.rev=rev;meta.hash='';keepMeta();await send();draw()}]]);
}
async function login(credential){
  const go=$('accgo');if(go)go.parentNode.remove();nameAsked=false;
  try{
    const r=await call({op:'login',credential,age:true});
    if(!r.token){msg=r.error==='edad'?'Para crear la cuenta hay que tener 14 años o más.':r.error||'No se ha podido entrar.';draw();return}
    meta={token:r.token,id:r.id,email:r.email,nick:r.nick||'',left:r.left,rev:r.rev,hash:'',gifts:r.gifts||[],founders:r.founders};keepMeta();msg='';
    const local=collect();
    if(!r.data){await send()}
    else if(sig(r.data)===sig(local)){meta.hash=sig(local);keepMeta()}
    else if(!progress(local))apply(r.data,r.rev);
    else choose(r.data,r.rev);
    draw();
  }catch(e){msg='No se ha podido entrar. Revisa la conexión.';draw()}
}
let busy=false;
async function send(force,keepalive){
  if(!meta||busy||$('accask')||(liga&&!liga.res))return; // en mitad de un partido de carrera no se guarda nada
  const data=collect(),h=sig(data),dirty=h!==meta.hash,games=+get(GAMES)||0;
  if(!dirty&&!games&&!force)return;
  busy=true;
  try{
    const r=await call({op:'sync',token:meta.token,rev:meta.rev,data:dirty?data:undefined,games},keepalive);
    if(r.status===401){meta=null;keepMeta();draw();return}
    if(r.status!==200)return;
    if((r.nick||'')!==(meta.nick||'')||r.left!==meta.left){meta.nick=r.nick||'';meta.left=r.left;renaming=false;keepMeta();draw()}
    if(r.gifts&&(String(r.gifts)!==String(meta.gifts)||r.founders!==meta.founders)){meta.gifts=r.gifts;meta.founders=r.founders;keepMeta();draw();perk()}
    set(GAMES,String(Math.max(0,(+get(GAMES)||0)-games)));
    if(r.conflict){if(inMenu())choose(r.data,r.rev)}
    else if(dirty){meta.rev=r.rev;meta.hash=h;keepMeta()}
    else if(r.rev>meta.rev&&r.data&&inMenu()&&sig(collect())===h)apply(r.data,r.rev); // se jugó en otro móvil
  }catch(e){}finally{busy=false}
}
{const cine_=startCine;startCine=function(type,...rest){if(type==='end'&&meta)set(GAMES,String((+get(GAMES)||0)+1));return cine_(type,...rest)}}
// regalo de fundadores: 100 estrellas una sola vez, en el mismo plazo que el aura rosa (con la nube ya al día)
function bono(){
  if(!owns()||rank.bono||!meta.hash||$('accask')||$('boot')||net.on||!['home','settings','account','char'].includes($('menu').dataset.screen)||$('menu').style.display==='none'||!$('chest').hidden)return;
  rank.bono=1;rank.stars+=100;keep();
  const box=$('chest');box.hidden=false;box.innerHTML='<i>🎁</i><b>+100 ⭐</b><small>Regalo de fundador · toca para seguir</small>';
  box.onclick=()=>{box.hidden=true;leagues()};send();
}
setTimeout(bono,3000);
setInterval(()=>{reyes();bono();send()},10000);
setTimeout(reyes,4000);
document.addEventListener('visibilitychange',()=>document.hidden?send(false,true):send(true));
new MutationObserver(()=>{const at=$('menu').dataset.screen;if(at!=='home')closeFicha();if(at==='char')drawShop();else charTab('me');if($('menu').dataset.screen==='account')google_();else{if(manage||renaming){manage=renaming=false;msg='';draw()}send()}}).observe($('menu'),{attributes:true,attributeFilter:['data-screen']});
/* ---------- top global: pestaña propia; Ajustes pasa a un botón flotante en la portada ---------- */
{const css=document.createElement('style');css.textContent=`
#burger{flex:none;width:52px;height:48px;min-height:0;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border-radius:14px;border:3px solid #10131f;background:linear-gradient(#4a97f0,#2459bd);box-shadow:0 4px 0 #10131f;position:relative}
#burger i{display:block;width:24px;height:4px;border-radius:3px;background:#fff}#burger:active{transform:translateY(3px);box-shadow:0 1px 0 #10131f}
#burger.fresh::after{content:'';position:absolute;top:-6px;right:-6px;width:14px;height:14px;border-radius:50%;background:#ffd21a;border:2px solid #fff}
#newsbtn,#menu[data-screen=home] #install,[data-name=home] .top #logo{display:none!important}
#menu[data-screen=home] [data-name=home]:has(#install){padding-bottom:0}
#drawer{position:fixed;inset:0;z-index:60;background:#0008;font-family:system-ui,sans-serif}#drawer[hidden]{display:none}
#drawer .dp{width:min(82vw,320px);height:100%;display:flex;flex-direction:column;gap:12px;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px calc(env(safe-area-inset-bottom,0px) + 12px);background:linear-gradient(#1c3478,#0d1740);border-right:3px solid #10131f;color:#fff;animation:dwin .22s ease-out}
@keyframes dwin{from{transform:translateX(-100%)}to{transform:none}}
#drawer header{display:flex;justify-content:space-between;align-items:center;margin:0}#drawer header b{font:italic 900 22px system-ui}#drawer header em{color:#ffd34d}
#drawer button{margin:0;min-height:0;border:0;color:#fff;font-family:system-ui,sans-serif;text-shadow:none;box-shadow:none}
#drawer .dx{width:38px;height:38px;border-radius:12px;background:#ffffff1f;font-size:17px;padding:0}
#drawer .dq{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}#drawer .dq button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 2px;border-radius:14px;background:#ffffff14;font:800 11px system-ui;opacity:.6}
#drawer .dq button.on{opacity:1;background:#2f7de1}#drawer .dq i{font-style:normal;font-size:22px}#drawer .dq small{font-size:10px;opacity:.8}
#drawer .dl{display:flex;flex-direction:column;gap:6px}#drawer .dl button{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border-radius:14px;background:#ffffff14;font:800 14px system-ui;text-align:left}
#drawer .dl i{font-style:normal;font-size:20px;width:26px;text-align:center}#drawer .dl span{flex:1}#drawer .dl em{font-style:normal;opacity:.5}#drawer .dl u{width:12px;height:12px;border-radius:50%;background:#ffd21a}
#drawer p{margin:auto 0 0;text-align:center;font-size:11px;opacity:.6}
#toplist{display:flex;flex-direction:column;gap:5px}#toplist div{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:rgba(12,20,55,.75);color:#fff}
#toplist div.me{border:2px solid #ffd34d}#toplist i{font-style:normal;font-weight:900;min-width:2.2em}#toplist img{width:28px;height:28px}#toplist span{flex:1;font-weight:800}#toplist em{font-style:normal;font-weight:900;color:#ffd34d}#topmsg{text-align:center;color:#fff}
#menu[data-screen=account] [data-name=account],#menu[data-screen=code] [data-name=code]{display:block}
#menu[data-screen=account],#menu[data-screen=code]{display:block;padding-bottom:0}#menu[data-screen=account] #tabs,#menu[data-screen=code] #tabs{display:grid}
#menu[data-screen=account] #card,#menu[data-screen=code] #card{height:max-content;padding-bottom:calc(84px + env(safe-area-inset-bottom))}
[data-name=account] .panel,[data-name=code] .panel{display:flex;flex-direction:column;gap:10px}[data-name=account] .alt,[data-name=code] .alt{width:100%;margin:0;padding:13px}
#menu #card [data-name=settings] .back{display:block}#menu #card [data-name=settings] :is(#popen,#update,#replay,#suggest){display:none}
#menu[data-screen=top] [data-name=top]{display:block}#menu[data-screen=top] #tabs{display:grid}
#menu[data-screen=top]{display:block;padding-bottom:0}#menu[data-screen=top] #card{height:max-content;padding-bottom:calc(84px + env(safe-area-inset-bottom))}
#season{display:flex;flex-direction:column;align-items:center;gap:2px;margin-bottom:8px;padding:10px;border-radius:14px;border:3px solid #10131f;background:linear-gradient(135deg,#b45309,#6d28d9);color:#fff;text-align:center}
#season b{font:900 12px system-ui;letter-spacing:2px;text-transform:uppercase;color:#ffe37a}#season strong{font:italic 900 20px system-ui}#season small{font-size:12px;opacity:.85}
#toplist button{width:36px;min-height:0;margin:0;padding:6px 0;border:0;border-radius:10px;background:#1fa657;color:#fff;font:900 16px system-ui;text-shadow:none}#toplist button:disabled{background:#ffffff26}`;
document.head.append(css);
const $id=i=>document.getElementById(i),burger=document.createElement('button');burger.type='button';burger.id='burger';burger.innerHTML='<i></i><i></i><i></i>';burger.setAttribute('aria-label','Menú');
// menú de tres rayas: lo que no hace falta tener a la vista en la portada
const drawer=document.createElement('div');drawer.id='drawer';drawer.hidden=true;
drawer.innerHTML='<div class="dp" role="dialog" aria-label="Menú"><header><b>VOLLEY <em>PARK</em></b><button type="button" class="dx" aria-label="Cerrar">✕</button></header><div class="dq"></div><div class="dl"></div><p></p></div>';
document.querySelector('[data-name=home] header.top').prepend(burger);document.body.append(drawer);
const shut=()=>drawer.hidden=true,go=f=>()=>{shut();f()},tap=id=>{const e=$id(id);if(e)e.click()};
const ITEMS=[['👤','Mi cuenta',()=>screen('account')],
  ['⚙️','Ajustes',()=>screen('settings')],
  ['📣','Novedades',()=>showNews(),()=>$id('newsbtn').classList.contains('fresh')],
  ['🎓','Cómo se juega',()=>startTutorial('home')],
  ['💬','Enviar sugerencia',()=>tap('suggest'),null,()=>!$id('suggest').hidden],
  ['🎁','Canjear un código',()=>screen('code')],
  ['📲','Instalar la app',()=>tap('install'),null,()=>!$id('install').hidden],
  ['🔄','Buscar actualización',()=>tap('update'),null,null,true]]; // el último: el menú se queda abierto y el resultado sale abajo
const QUICK=[['🎵','Música','[data-audio=music]'],['🔊','Efectos','[data-audio=fx]'],['📳','Vibración','#vib']];
const isOn=sel=>{const e=document.querySelector(sel);if(!e)return true;const p=e.getAttribute('aria-pressed');return p!==null?p==='true':!/\b(no|off)\b|✕|🔇/i.test(e.textContent)&&!e.classList.contains('off')};
function fill(){
  const q=drawer.querySelector('.dq');q.replaceChildren(...QUICK.filter(x=>!document.querySelector(x[2])?.hidden).map(([ic,name,sel])=>{const b=document.createElement('button');b.type='button';const on=isOn(sel);b.className=on?'on':'';
    b.innerHTML=`<i>${ic}</i>${name}<small>${on?'Sí':'No'}</small>`;b.onclick=()=>{document.querySelector(sel)?.click();fill()};return b}));
  drawer.querySelector('.dl').replaceChildren(...ITEMS.filter(x=>!x[4]||x[4]()).map(x=>{const[ic,name,fn,dot]=x;const b=document.createElement('button');b.type='button';b.innerHTML=`<i>${ic}</i><span>${name}</span>${dot&&dot()?'<u></u>':'<em>›</em>'}`;b.onclick=x[5]?fn:go(fn);return b}));
  drawer.querySelector('p').textContent=$id('ver').textContent;
}
new MutationObserver(()=>drawer.querySelector('p').textContent=$id('ver').textContent).observe($id('ver'),{childList:true,characterData:true,subtree:true});
burger.onclick=()=>{fill();drawer.hidden=false};drawer.onclick=e=>{if(e.target===drawer||e.target.closest('.dx'))shut()};
const dot=()=>burger.classList.toggle('fresh',$id('newsbtn').classList.contains('fresh'));
new MutationObserver(dot).observe($id('newsbtn'),{attributes:true,attributeFilter:['class']});setTimeout(dot,0);
const sec=document.createElement('section');sec.className='screen';sec.dataset.name='top';sec.innerHTML='<header><button type="button" class="back">‹ Volver</button><h2>Top global</h2></header><div id="season"></div><p id="topmsg"></p><div id="toplist"></div>';
document.querySelector('[data-name=settings]').before(sec);sec.querySelector('.back').onclick=()=>screen('home');
const tab=document.querySelector('#tabs [data-go=settings]'),mine=tab.cloneNode();mine.dataset.go='top';mine.innerHTML='<i>🌍</i>Top';tab.replaceWith(mine);
const row=x=>{const d=document.createElement('div');if(x.me)d.className='me';const add=(t,v)=>{const e=document.createElement(t);e.textContent=v;d.append(e);return e};
  d.tabIndex=0;d.setAttribute('role','button');d.style.cursor='pointer';d.setAttribute('aria-label','Ver el carnet de '+x.nick);
  d.onclick=async e=>{if(e.target.closest('button')||d.dataset.busy)return;if(x.me)return openFicha();
    d.dataset.busy=1;d.style.opacity=.6;const c=x.code&&window.clubCard?await clubCard(x.code):null;delete d.dataset.busy;d.style.opacity='';
    if(d.isConnected&&$id('menu').dataset.screen==='top')openFicha({...c,name:x.nick,cups:x.cups,logo:x.logo|0,code:x.code,top:1,row:d})};
  d.onkeydown=e=>{if(e.key==='Enter'&&e.target===d)d.click()};
  add('i',x.pos<4?['🥇','🥈','🥉'][x.pos-1]:x.pos+'.');if(x.logo!=null&&window.LOGOS)add('img','').src=LOGOS.url(x.logo);add('span',x.nick);add('em','🏆 '+x.cups);
  if(x.code&&!x.me&&x.code!==yo.code){const friend=yo.friends.some(f=>f.code===x.code),waiting=yo.out?.includes(x.code),b=add('button',friend?'✓':waiting?'⏳':'＋');b.type='button';b.disabled=friend||waiting;
    b.setAttribute('aria-label',friend?'Ya sois amigos':waiting?'Solicitud enviada':'Enviar solicitud a '+x.nick);
    b.onclick=async()=>{b.disabled=true;b.textContent='…';const r=await club(x.code);b.textContent=r?.added?'✓':r?.sent?'⏳':'＋';b.disabled=!!(r?.added||r?.sent)}}
  return d};
// cuenta atrás de la temporada 0
const SEASON_END=Date.parse('2027-01-07T00:00:00+01:00');
function season(){const ms=SEASON_END-Date.now(),h=Math.floor(ms/36e5),days=Math.floor(h/24);
  $id('season').innerHTML=ms>0?`<b>🏁 Temporada 0</b><strong>Termina en ${days?`${days} ${days===1?'día':'días'} y ${h%24} h`:`${Math.max(1,h)} h`}</strong>`:'<b>🏁 Temporada 0 terminada</b><strong>La temporada 1 llega muy pronto</strong>'}
const load=async()=>{const msg=$id('topmsg'),list=$id('toplist');msg.textContent='Cargando…';list.textContent='';
  try{const r=await call({op:'top',token:meta?meta.token:''});if(!r.top)throw 0;
    msg.textContent=!r.top.length?'Todavía no hay nadie en el top.':meta?'':'Entra con Google y elige nombre para salir en la lista.';
    list.replaceChildren(...r.top.map(row),...(r.me&&r.me.pos>50?[row(r.me)]:[]));
  }catch(e){msg.textContent='No se ha podido cargar el top. Revisa la conexión.'}};
mine.onclick=()=>{screen('top');season();club();load()};}
window.cuenta={refresh:()=>{draw();perk();send()},showAura,get demo(){return demo},frame:t=>{demo.hold=t;demoFrame(t)},login,send,draw,get meta(){return meta}};
draw();send(true);
})();
