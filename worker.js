import{createRoom}from'./room.js';
export{Club}from'./club.js';
// quién puede usar el servidor
const ALLOWED=['https://alexanderig04.github.io'];
export default{
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==='/club'){
      const origin=req.headers.get('Origin');if(!ALLOWED.includes(origin)&&env.OPEN!=='1')return new Response('No permitido',{status:403});
      const cors={'Access-Control-Allow-Origin':origin||'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
      if(req.method==='OPTIONS')return new Response(null,{headers:cors});
      if(req.method!=='POST')return new Response('Solo POST',{status:405,headers:cors});
      const r=await env.CLUB.get(env.CLUB.idFromName('club'),{locationHint:'weur'}).fetch(req);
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
  constructor(){this.room=null}
  async fetch(req){
    const url=new URL(req.url),code=url.pathname.slice(-4),create=url.searchParams.has('crear');
    const[client,server]=Object.values(new WebSocketPair());server.accept();
    const say=o=>server.send(JSON.stringify(o));
    if(!this.room&&!create){say({t:'nosala'});server.close(1000);return new Response(null,{status:101,webSocket:client})}
    if(this.room&&create&&!this.room.empty){say({t:'ocupada'});server.close(1000);return new Response(null,{status:101,webSocket:client})}
    const room=this.room||(this.room=createRoom(code));
    const link=room.connect(t=>{try{server.send(t)}catch(e){}},()=>{try{server.close(1000)}catch(e){}});
    let gone=false;
    const bye=()=>{if(gone)return;gone=true;link.closed();if(room.empty&&this.room===room){room.stop();this.room=null}};
    server.addEventListener('message',e=>{if(typeof e.data==='string'&&e.data.length<4000)link.message(e.data)});
    server.addEventListener('close',bye);server.addEventListener('error',bye);
    return new Response(null,{status:101,webSocket:client});
  }
}
