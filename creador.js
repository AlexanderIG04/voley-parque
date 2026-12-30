// Creador de personaje a pantalla completa. Se monta la primera vez que se abre.
window.creator=(()=>{
let api=null;
function build1(){
const css=document.createElement('style');css.textContent=`
#cr[hidden]{display:none}
#cr{position:fixed;inset:0;z-index:999;touch-action:pan-y;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);display:flex;flex-direction:column;background:#0d1b45;color:#fff;font-family:system-ui,sans-serif}
#cr .hd{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 6px}
#cr .hd button{border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:800 13px system-ui;padding:9px 12px}
#cr h2{margin:0;font:italic 900 21px system-ui;text-transform:uppercase}
#cr .stage{position:relative;height:42%;flex:none;margin:0 10px;border-radius:22px;overflow:hidden;border:3px solid #10131f;
 background:radial-gradient(60% 18% at 50% 91%,#ffd34d99,#0000 70%),radial-gradient(90% 80% at 50% 35%,#3f8fe8,#152a6b 80%)}
#cr .stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#cr .view{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}
#cr .view button{border:2px solid #10131f;border-radius:12px;background:#ffffffe8;color:#14213d;font:800 12px system-ui;padding:8px 10px}
#cr .view button.on{background:#ffd34d}
#cr .tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:8px 10px 0}
#cr .tabs button{border:0;border-radius:12px 12px 0 0;background:#ffffff14;color:#c9d6ff;font:800 11px system-ui;padding:7px 0 8px}
#cr .tabs i{display:block;font-style:normal;font-size:20px;line-height:24px}
#cr .tabs button.on{background:#fff;color:#14213d}
#cr .body{flex:1;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;background:#fff;color:#14213d;margin:0 10px;padding:10px;border-radius:0 0 18px 18px}
#cr h4{margin:2px 2px 7px;font:900 12px system-ui;text-transform:uppercase;letter-spacing:.5px;color:#56628a}
#cr .sw{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;margin-bottom:12px}
#cr .sw button{aspect-ratio:1;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #0002,inset 0 -5px 8px #0003}
#cr .sw button.on{box-shadow:0 0 0 3px #ff9d1a}
#cr .same{display:block;width:100%;margin-bottom:9px;padding:9px;border:3px solid #e3e8f6;border-radius:12px;background:#eef2ff;color:#14213d;font:800 12px system-ui}#cr .same.on{border-color:#ff9d1a;background:#ffd34d}
#cr .grid2{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#cr .card{position:relative;border:3px solid #e3e8f6;border-radius:14px;background:linear-gradient(#f4f7ff,#dfe7fb);padding:2px 2px 5px;font:800 10px system-ui;color:#14213d}
#cr .card img{display:block;width:100%;aspect-ratio:12/11;object-fit:contain}
#cr .card.on{border-color:#ff9d1a;background:linear-gradient(#fff3c4,#ffd34d)}
#cr .card.lock img{filter:brightness(0) opacity(.35)}#cr .card.lock::after{content:'🔒';position:absolute;left:0;right:0;top:20px;font-size:22px;text-align:center}
#cr .big2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#cr .big2 button{border:3px solid #e3e8f6;border-radius:14px;background:#eef2ff;font:900 16px system-ui;padding:16px;color:#14213d}
#cr .big2 button.on{border-color:#ff9d1a;background:#ffd34d}
#cr .num{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:14px}#cr .num b{font:italic 900 46px system-ui;min-width:74px;text-align:center}
#cr .num button{width:52px;height:46px;border:0;border-radius:14px;background:#14213d;color:#fff;font:900 24px system-ui}
#cr .ok{margin:10px;border:0;border-radius:16px;padding:14px;background:linear-gradient(#ffe27a,#ffc933);color:#14324a;font:italic 900 20px system-ui;text-transform:uppercase;box-shadow:0 4px 0 #b8860b}`;
document.head.append(css);
const cr=document.createElement('div');cr.id='cr';
cr.innerHTML=`<div class="hd"><button id="crback">‹ Volver</button><h2>Tu personaje</h2><button id="crdice">🎲 Al azar</button></div>
<div class="stage"><canvas></canvas><div class="view"><button data-v="1">Cara</button><button data-v="0">Cuerpo</button></div></div>
<div class="tabs"></div><div class="body"></div><button class="ok">Guardar</button>`;
document.body.append(cr);
const q=s=>cr.querySelector(s),TABS=[['Pelo','💇'],['Piel','✋'],['Ojos','👀'],['Cejas','🤨'],['Barba','🧔'],['Dorsal','👕']];
let tab=0,close=1,yaw=0,auto=true,drag=null,key='',near=1,raf=0,before=null;
const look=(cu=face)=>({c:CUSTOM,cu:cleanCu(cu),casual:true});
// vista grande
const cv=q('.stage canvas'),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,20),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
r.setPixelRatio(Math.min(2,devicePixelRatio||1));
const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
addEventListener('resize',()=>{if(!cr.hidden)fit()});
sc.add(new THREE.HemisphereLight(0xffffff,0x887766,1.0));const d=new THREE.DirectionalLight(0xffffff,.55);d.position.set(2,4,5);sc.add(d);
let model=null;
const load=()=>{const kit=tab===5,k=JSON.stringify([face,kit]);if(k===key)return;key=k;makeModel({...look(),casual:!kit},kk=>{if(key!==k)return;if(model)sc.remove(model);model=kk.model;armsDown(kk);sc.add(model);window.crReady=1})};
cv.onpointerdown=e=>{drag=[e.clientX,yaw];auto=false};cv.onpointermove=e=>{if(drag)yaw=drag[1]+(e.clientX-drag[0])/90};cv.onpointerup=()=>drag=null;
function loop(){raf=requestAnimationFrame(loop);near+=(close-near)*.15;const m=(a,b)=>a+(b-a)*near;
  cam.position.set(0,m(1.0,1.2),m(4.0,2.5));cam.lookAt(0,m(.78,1.06),0);
  if(model)model.rotation.y=auto?Math.sin(performance.now()/1500)*.45:yaw;r.render(sc,cam)}
// miniaturas de cada opción, dibujadas con tu propia cara
const tr=new THREE.WebGLRenderer({antialias:true,alpha:true});tr.setSize(150,138);
const tcam=new THREE.PerspectiveCamera(30,150/138,.1,20);tcam.position.set(0,1.17,1.9);tcam.lookAt(0,1.13,0);
const cache={};window.crPending=0;
const thumb=(cu,img)=>{const k=cu.join();if(cache[k]){img.src=cache[k];return}window.crPending++;makeModel(look(cu),kk=>{const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x887766,1.1));armsDown(kk);s.add(kk.model);tr.render(s,tcam);img.src=cache[k]=tr.domElement.toDataURL();window.crPending--})};
const el=(t,cls,parent,text)=>{const e=document.createElement(t);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;parent.append(e);return e};
const pick=(i,v)=>{setFace(i,v);load();build()};
function colors(body,title,i,list){el('h4','',body,title);const s=el('div','sw',body);list.forEach((c,n)=>{const b=el('button',n===face[i]?'on':'',s);b.style.background=c;b.onclick=()=>pick(i,n)})}
function cards(body,title,i,list){el('h4','',body,title);const g=el('div','grid2',body);list.forEach((name,n)=>{const lock=i===0&&lockedHair(n),b=el('button','card'+(n===face[i]?' on':'')+(lock?' lock':''),g),img=el('img','',b);img.alt='';el('span','',b,lock?'Modo historia':name);
  const cu=face.slice();cu[i]=n;thumb(cu,img);if(!lock)b.onclick=()=>pick(i,n)});el('div','',body).style.height='12px'}
function build(){
  const body=q('.body'),y=body.scrollTop;body.textContent='';
  if(tab===0){colors(body,'Color de pelo',5,HAIRS);cards(body,'Peinado',0,OPT.h)}
  if(tab===1){colors(body,'Tono de piel',4,SKINS);cards(body,'Nariz',8,OPT.n)}
  if(tab===2)cards(body,'Forma de los ojos',1,OPT.e);
  if(tab===3){colors(body,'Color de cejas',6,HAIRS);cards(body,'Forma',2,OPT.b)}
  if(tab===4){el('h4','',body,'Color de barba y bigote');const same=el('button','same'+(face[10]?'':' on'),body,'Igual que el pelo');same.onclick=()=>pick(10,0);
    const s=el('div','sw',body);HAIRS.forEach((c,n)=>{const b=el('button',face[10]===n+1?'on':'',s);b.style.background=c;b.setAttribute('aria-label','Color de barba '+(n+1));b.onclick=()=>pick(10,n+1)})}
  if(tab===4)cards(body,'Barba y bigote',3,OPT.f);
  if(tab===5){el('h4','',body,'Dorsal');const n=el('div','num',body);el('button','',n,'−').onclick=()=>pick(7,(face[7]+99)%100);el('b','',n,face[7]);el('button','',n,'+').onclick=()=>pick(7,(face[7]+1)%100);
    el('h4','',body,'Mano con la que juegas');const b=el('div','big2',body);OPT_HAND.forEach((t,v)=>el('button',face[9]===v?'on':'',b,t).onclick=()=>pick(9,v))}
  body.scrollTop=y;
  [...q('.tabs').children].forEach((b,n)=>b.classList.toggle('on',n===tab));[...q('.view').children].forEach(b=>b.classList.toggle('on',+b.dataset.v===close));
}
const OPT_HAND=['✋ Diestro','🤚 Zurdo'];
TABS.forEach(([t,i],n)=>{const b=el('button','',q('.tabs'));el('i','',b,i);b.append(t);b.onclick=()=>{tab=n;close=n===5?0:1;auto=true;load();build();q('.body').scrollTop=0}});
for(const b of q('.view').children)b.onclick=()=>{close=+b.dataset.v;build()};
q('#crdice').onclick=()=>{const hair=OPT.h.map((_,n)=>n).filter(n=>!lockedHair(n)),R=n=>Math.random()*n|0;face=cleanCu([hair[R(hair.length)],R(2),R(OPT.b.length),R(OPT.f.length),R(SKINS.length),R(HAIRS.length),R(HAIRS.length),face[7],R(OPT.n.length),face[9]]);setFace(7,face[7]);load();build()};
window.crTab=n=>{q('.tabs').children[n].click()};
const shut=()=>{cr.hidden=true;cancelAnimationFrame(raf);save()};
// Guardar se queda con los cambios; Volver deja el personaje como estaba
q('.ok').onclick=shut;
q('#crback').onclick=()=>{face=before.face;setFace(7,face[7]);shut()};
return{open(){before={face:face.slice()};cr.hidden=false;tab=0;close=1;auto=true;fit();load();build();q('.body').scrollTop=0;cancelAnimationFrame(raf);loop()}};
}
return{open(){(api||(api=build1())).open()}};
})();
