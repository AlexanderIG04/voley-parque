import{createRoom}from'./room.js';
export{Club}from'./club.js';
export{Accounts}from'./accounts.js';
// quién puede usar el servidor
const ALLOWED=['https://alexanderig04.github.io'];
export default{
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==='/club'||url.pathname==='/cuenta'){
      const origin=req.headers.get('Origin');if(!ALLOWED.includes(origin)&&env.OPEN!=='1')return new Response('No permitido',{status:403});
      const cors={'Access-Control-Allow-Origin':origin||'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
      if(req.method==='OPTIONS')return new Response(null,{headers:cors});
      if(req.method!=='POST')return new Response('Solo POST',{status:405,headers:cors});
      const box=url.pathname==='/club'?env.CLUB:env.CUENTAS;
      const r=await box.get(box.idFromName(url.pathname.slice(1)),{locationHint:'weur'}).fetch(req);
      return new Response(r.body,{status:r.status,headers:{...cors,'Content-Type':'application/json'}});
    }
    const m=url.pathname.match(/^\/sala\/([A-Z0-9]{4})$/);
    if(!m)return new Response('Volley Park: servidor de partidas en marcha');
    if(req.headers.get('Upgrade')!=='websocket')return new Response('Falta el WebSocket',{status:426});
    if(!ALLOWED.includes(req.headers.get('Origin'))&&env.OPEN!=='1')return new Response('No permitido',{status:403});
    // cada sala es un objeto propio, colocado en Europa occidental
    return env.ROOMS.get(env.ROOMS.idFromName(m[1]),{locationHint:'weur'}).fetch(req);
  }
};
export class Room{
  constructor(ctx,env){this.room=null;this.env=env}
  // el nombre no se lo cree al móvil: con sesión, el de la cuenta; sin ella, uno de invitado
  async name(token,asked){
    if(token)try{const box=this.env.CUENTAS,r=await box.get(box.idFromName('cuenta'),{locationHint:'weur'}).fetch('https://cuentas/',{method:'POST',body:JSON.stringify({op:'who',token})});
      const{nick,ok,gifts}=await r.json();if(ok)return{name:nick||guest(),account:true,pink:(gifts||[]).some(x=>x==='rosa'||x==='todo'),king:(gifts||[]).includes('king')}}catch(e){console.error(e.stack||e)}
    function guest(){return /^Invitado\d{4}$/.test(asked)?asked:'Invitado'+(1000+Math.random()*9000|0)}
    return{name:guest(),account:false};
  }
  async fetch(req){
    const url=new URL(req.url),code=url.pathname.slice(-4),create=url.searchParams.has('crear');
    const[client,server]=Object.values(new WebSocketPair());server.accept();
    const say=o=>server.send(JSON.stringify(o));
    if(!this.room&&!create){say({t:'nosala'});server.close(1000);return new Response(null,{status:101,webSocket:client})}
    if(this.room&&create&&!this.room.empty){say({t:'ocupada'});server.close(1000);return new Response(null,{status:101,webSocket:client})}
    const room=this.room||(this.room=createRoom(code));
    const link=room.connect(t=>{try{server.send(t)}catch(e){}},()=>{try{server.close(1000)}catch(e){}});
    let account=false,pink=false,king=false; // sin sesión no hay logo; el aura rosa, solo si la cuenta la tiene
    const strip=l=>{if(!l)return;if(!account)delete l.lg;if(!pink){delete l.ps;delete l.pa}
      if(!king&&l.eq){if(l.eq.as===5)delete l.eq.as;if(l.eq.aa===5)delete l.eq.aa;if(l.eq.ti===16)delete l.eq.ti}}; // lo del King, solo su cuenta
    let gone=false,queue=Promise.resolve(); // en fila: mientras se comprueba el nombre no se adelanta ningún mensaje
    const later=f=>{queue=queue.then(f).catch(e=>console.error(e.stack||e))};
    const bye=()=>later(()=>{if(gone)return;gone=true;link.closed();if(room.empty&&this.room===room){room.stop();this.room=null}});
    server.addEventListener('message',e=>{if(typeof e.data!=='string'||e.data.length>=4000)return;
      later(async()=>{if(gone)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
        if(m&&m.t==='look'){strip(m.look);return link.message(JSON.stringify(m))}
        if(!m||m.t!=='hello')return link.message(e.data);
        const who=await this.name(m.tk,String(m.name));m.name=who.name;account=who.account;pink=!!who.pink;king=!!who.king;strip(m.look);delete m.tk;
        if(this.room!==room)return server.close(1000);
        link.message(JSON.stringify(m))})});
    server.addEventListener('close',bye);server.addEventListener('error',bye);
    return new Response(null,{status:101,webSocket:client});
  }
}
