import createGame,{VALUES}from'./game.js';
// objeto que aguanta cualquier cosa: en el servidor no hay pantalla, sonido ni menús
const nothing=new Proxy(function(){},{
  get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:k==='length'?0:k==='toString'?()=>'':nothing,
  set:()=>true,apply:()=>nothing,construct:()=>nothing});
const element=(own={})=>new Proxy(own,{get:(t,k)=>k in t?t[k]:nothing[k],set:(t,k,v)=>{t[k]=v;return true}});

export function createRoom(code){
  const els=new Map,timers=new Set;
  const $=id=>{if(!els.has(id))els.set(id,element({value:VALUES[id]??'',textContent:'',hidden:false}));return els.get(id)};
  const document=element({getElementById:$,querySelectorAll:()=>[],querySelector:()=>nothing,createElement:()=>element(),addEventListener(){},body:nothing,hidden:false});
  const none=()=>0;
  // los módulos que solo existen en el móvil tienen que faltar de verdad: si no, «window.X&&X…» revienta la sala
  const sinModulos=Object.fromEntries('C2 C2LOCK COMPA PAB TIENDA ENTORNO APEFX MODELOS ARQUERO ANIMS ESQUELETOS ESTILO FONDO GEMELOS GORILA JABALI LOGOS PELOS cuenta clubBody clubBye clubMerge retrato isFounder openCard hallAros hallSur salaSur GAME_LABEL GAME_SERVER FORCE_RELAY PEER_OPTS'.split(' ').map(k=>[k,undefined]));
  const game=createGame({
    window:element({...sinModulos,THREE:undefined,Peer:undefined,claude:undefined,RELAYS:[],addEventListener(){},AudioContext:undefined,webkitAudioContext:undefined}),
    document,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},
    location:{hostname:'',hash:'',search:'',pathname:'/',origin:''},navigator:element({serviceWorker:undefined,wakeLock:undefined,vibrate:none}),
    matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},removeEventListener(){},
    setInterval:(f,ms)=>{const h=setInterval(f,ms);timers.add(h);return h},setTimeout:(f,ms)=>{const h=setTimeout(f,ms);timers.add(h);return h},
    clearInterval,clearTimeout,requestAnimationFrame:none,fetch:()=>new Promise(()=>{}),WebSocket:nothing,Image:nothing,
    innerWidth:800,innerHeight:400,devicePixelRatio:1,history:nothing,getComputedStyle:()=>nothing,THREE:nothing});
  Object.assign(game.net,{on:true,host:true,me:-1,code,seats:[null,null,null,null],owner:null});
  let prev=Date.now(),acc=0;
  timers.add(setInterval(()=>{
    const now=Date.now();acc+=Math.min(.1,(now-prev)/1000);prev=now;
    try{while(acc>=1/120){acc-=1/120;if(!game.paused&&game.net.started)game.step(1/120)}game.netTick(performance.now())}catch(e){console.error(e.stack||e)}
  },16));
  return{
    game,
    get empty(){return !game.net.seats.some(Boolean)},
    // una conexión nueva: se ve igual que las del juego cuando crea la sala un móvil
    connect(send,close){
      const conn={open:true,relay:false,send,close(){conn.open=false;close()},backlog:()=>0},feed=game.accept(conn);conn.feed=feed;
      return{message(text){try{feed.data(JSON.parse(text,(k,v)=>typeof v==='string'?v.replace(/[<>]/g,''):v))}catch(e){console.error(e.stack||e)}},
        closed(){conn.open=false;feed.gone()}};
    },
    stop(){timers.forEach(h=>{clearInterval(h);clearTimeout(h)});timers.clear()}
  };
}
