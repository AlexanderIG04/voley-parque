import{NICK,plain,banned}from'./nombres.js';
// Cuentas de jugador: entrar con Google, ID propio, progreso guardado y recuento de uso
const CLIENT_ID='137589867512-p17oa478iebu6o7fmcpuu32lbjb2o3dm.apps.googleusercontent.com';
const ADMIN='volleypark.app@gmail.com'; // quién puede ver el panel
const ADMIN_DAYS=60; // la llave del panel caduca tras este tiempo sin usarlo
// Regalo de fundadores: mientras el plazo esté abierto, quien entre se lleva el aura rosa para siempre.
// Para cerrarlo basta con poner false: quien ya la tiene la conserva y los nuevos no la reciben.
const FOUNDERS_OPEN=true;
const FOUNDERS_UNTIL=Date.parse('2027-01-06T23:59:59+01:00'); // una semana desde el lanzamiento; después se cierra solo
const json=(o,status=200)=>new Response(JSON.stringify(o),{status});
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const part=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
const hex=a=>Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const sha=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const today=()=>new Date().toISOString().slice(0,10);
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// nombre de usuario: único (sin mirar mayúsculas ni tildes); se elige y se puede cambiar una sola vez más
// aviso de copas: cuánto puede subir como mucho un progreso honrado entre dos guardados (margen amplio)
const CUPS_BASE=250,CUPS_GAME=90;
// filtro del top, con el reloj del servidor: una victoria da 41 copas como mucho y un partido no baja del minuto.
// Se acumula margen mientras pasa el tiempo (para quien juega sin conexión), con tope; la primera subida no se puede medir
const CUPS_MIN=45,CUPS_START=300,CUPS_CAP=1500,CUPS_FIRST=2500;
const cupsOf=d=>{try{return Math.max(0,JSON.parse(d['-liga']).cups|0)}catch(e){return 0}};
const left=u=>u.nick?1-(u.changes||0):1;
// el código de amigo, para poder mandarle una solicitud desde el Top (nunca la clave)
const friendCode=d=>{try{const c=JSON.parse(d['-yo']).code;return/^[A-Z2-9]{6}$/.test(c)?c:''}catch(e){return''}};
export class Accounts{
  constructor(ctx,env){this.db=ctx.storage;this.env=env;this.certs=null;this.until=0}
  async keys(){
    if(this.env.OPEN==='1'&&this.env.JWKS)return JSON.parse(this.env.JWKS).keys; // solo para probar en local
    if(!this.certs||Date.now()>this.until){this.certs=(await(await fetch('https://www.googleapis.com/oauth2/v3/certs')).json()).keys;this.until=Date.now()+36e5}
    return this.certs;
  }
  async google(token){ // comprueba la firma de Google; devuelve los datos o null
    try{
      const[h,p,s]=token.split('.'),head=part(h),body=part(p);
      const jwk=(await this.keys()).find(k=>k.kid===head.kid);if(!jwk||head.alg!=='RS256')return null;
      const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
      if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(s),new TextEncoder().encode(h+'.'+p)))return null;
      if(body.aud!==CLIENT_ID||!['accounts.google.com','https://accounts.google.com'].includes(body.iss)||!(body.exp*1000>Date.now())||!body.sub)return null;
      return body;
    }catch(e){return null}
  }
  open(){return FOUNDERS_OPEN&&Date.now()<=FOUNDERS_UNTIL&&this.env.FOUNDERS!=='0'}
  grant(u){u.gifts=u.gifts||[];if(this.open()&&!u.gifts.includes('rosa'))u.gifts.push('rosa')}
  seen(u){u.last=Date.now();const d=today();if(u.days[u.days.length-1]!==d){u.days.push(d);u.days=u.days.slice(-30)}}
  async session(u){const t=hex(random(32)),h=await sha(t);u.sessions.push(h);
    while(u.sessions.length>5)await this.db.delete('s:'+u.sessions.shift()); // como mucho cinco móviles a la vez
    await this.db.put('s:'+h,u.id);return t}
  view(u,extra){return json({id:u.id,email:u.email,nick:u.nick||'',left:left(u),rev:u.rev,data:u.data,gifts:u.gifts||[],founders:this.open(),...extra})}
  async fetch(req){
    const text=await req.text();if(text.length>9000)return json({error:'Demasiado grande'},413);
    let m;try{m=JSON.parse(text)}catch(e){return json({error:'Datos no válidos'},400)}
    if(!m||typeof m.op!=='string')return json({error:'Datos no válidos'},400);
    // panel: se entra una vez con Google y el móvil guarda una llave propia del panel (la de Google caduca en una hora)
    if(m.op==='stats'||m.op==='hide'||m.op==='seenalerts'||m.op==='clear'||m.op==='all'||m.op==='king'||m.op==='adminout'){
      let key='',fresh='';
      if(m.admin!==undefined){
        if(/^[0-9a-f]{64}$/.test(m.admin))key='a:'+await sha(m.admin);
        const exp=key&&await this.db.get(key);
        if(!(exp>Date.now())){if(exp)await this.db.delete(key);return json({error:'sesion'},401)}
        if(exp<Date.now()+ADMIN_DAYS*864e5-864e5)await this.db.put(key,Date.now()+ADMIN_DAYS*864e5); // mientras se use, no caduca
      }else{
        const g=await this.google(String(m.credential||''));if(!g)return json({error:'Google no ha confirmado la cuenta'},401);
        if(g.email!==ADMIN||!g.email_verified)return json({error:'Esta cuenta no puede ver el panel'},403);
        if(m.op==='stats'){fresh=hex(random(32));await this.db.put('a:'+await sha(fresh),Date.now()+ADMIN_DAYS*864e5)}
      }
      if(m.op==='adminout'){ // cerrar sesión en este móvil, o en todos (por si se pierde uno)
        if(m.every===true)for(const k of(await this.db.list({prefix:'a:'})).keys())await this.db.delete(k);else if(key)await this.db.delete(key);
        return json({ok:true});
      }
      if(m.op==='hide')return this.hide(String(m.id||''),m.on===true);
      if(m.op==='seenalerts')return this.seenAlerts(String(m.id||''));
      if(m.op==='clear')return this.clear(String(m.id||''));
      if(m.op==='all')return this.all(String(m.id||''),m.on===true);
      if(m.op==='king')return this.all(String(m.id||''),m.on===true,'king');
      return this.stats(fresh);
    }
    if(m.op==='login'){
      const g=await this.google(String(m.credential||''));if(!g)return json({error:'Google no ha confirmado la cuenta'},401);
      let id=await this.db.get('g:'+g.sub),u=id&&await this.db.get('u:'+id),fresh=false;
      if(!u){
        if(m.age!==true)return json({error:'edad'},403);
        do id='VP-'+Array.from(random(8),b=>CODE[b%CODE.length]).join('');while(await this.db.get('u:'+id));
        u={id,sub:g.sub,email:String(g.email||''),created:Date.now(),days:[],sessions:[],games:0,rev:0,data:null};fresh=true;
        await this.db.put('g:'+g.sub,id);
      }
      this.seen(u);this.grant(u);const token=await this.session(u);await this.db.put('u:'+u.id,u);
      return this.view(u,{token,fresh});
    }
    if(m.op==='who'){ // lo usa el servidor de partidas: qué nombre tiene de verdad quien presenta esta sesión
      const id=/^[0-9a-f]{64}$/.test(m.token)&&await this.db.get('s:'+await sha(m.token)),u=id&&await this.db.get('u:'+id);return json({ok:!!u,nick:u&&u.nick||'',gifts:u&&u.gifts||[]})}
    if(m.op==='founders')return json({open:this.open()}); // para saber si el regalo sigue en plazo
    if(m.op==='top')return this.top(String(m.token||'')); // el top lo puede ver cualquiera: solo nombre, logo y copas
    if(!/^[0-9a-f]{64}$/.test(m.token))return json({error:'sesion'},401);
    const h=await sha(m.token),id=await this.db.get('s:'+h),u=id&&await this.db.get('u:'+id);
    if(!u)return json({error:'sesion'},401);
    if(m.op==='logout'){u.sessions=u.sessions.filter(x=>x!==h);await this.db.delete('s:'+h);await this.db.put('u:'+id,u);return json({ok:true})}
    if(m.op==='delete'){ // se borra todo lo que se sabe de esa persona
      for(const x of u.sessions)await this.db.delete('s:'+x);await this.db.delete('g:'+u.sub);if(u.nick)await this.db.delete('n:'+plain(u.nick));await this.db.delete('u:'+id);return json({ok:true})}
    if(m.op==='nick'){
      if(u.nick&&!left(u))return json({error:'fijo',nick:u.nick},409);
      const n=String(m.nick||'').normalize('NFC');
      if(!NICK.test(n)||banned(n))return json({error:'novale'},400);
      const owner=await this.db.get('n:'+plain(n));
      if(n===u.nick||owner&&owner!==id)return json({error:'ocupado'},409);
      if(m.dry===true)return json({ok:true,free:true}); // solo preguntar si está libre
      if(u.nick){await this.db.delete('n:'+plain(u.nick));u.changes=(u.changes||0)+1}
      await this.db.put('n:'+plain(n),id);u.nick=n;await this.db.put('u:'+id,u);return json({ok:true,nick:n,left:left(u)});
    }
    if(m.op!=='sync')return json({error:'Datos no válidos'},400);
    const games=Math.max(0,Math.min(50,m.games|0)),before=u.data?cupsOf(u.data):0;this.seen(u);this.grant(u);u.games+=games;u.since=(u.since||0)+games; // partidas desde el último guardado de progreso
    let conflict=false;
    if(m.data&&typeof m.data==='object'){
      if((m.rev|0)!==u.rev&&u.data)conflict=true; // otro móvil guardó antes: decide la persona
      else if(JSON.stringify(m.data).length<7000){
        const after=cupsOf(m.data),up=after-before;
        // no se bloquea nada: se apunta para revisarlo en el panel
        const now=Date.now(),first=!u.data,budget=Math.min(CUPS_CAP,(u.budget??CUPS_START)+(u.at?(now-u.at)/6e4*CUPS_MIN:0));
        const raro=first?after>CUPS_FIRST:up>CUPS_BASE+CUPS_GAME*u.since||!!u.at&&up>budget;
        u.budget=Math.max(0,budget-Math.max(0,up));u.at=now;
        // el juego no se bloquea: sale del top y queda avisado en el panel, donde se puede volver a mostrar
        if(raro){u.alerts=(u.alerts||[]).slice(-19);u.alerts.push({at:now,from:before,to:after,games:u.since,first});u.unseen=true;u.hidden=true;this.cache=null}
        u.data=m.data;u.rev++;u.since=0}
    }
    await this.db.put('u:'+id,u);
    return this.view(u,{conflict});
  }
  // el administrador retira un nombre que no debería estar: queda vetado y esa persona puede elegir otro
  async clear(id){
    const u=await this.db.get('u:'+id);if(!u||!u.nick)return json({error:'No hay nombre que quitar'},404);
    await this.db.put('n:'+plain(u.nick),'vetado');u.nick='';u.changes=0;await this.db.put('u:'+id,u);return json({ok:true});
  }
  // permiso de desarrollador: todos los objetos de la tienda sin comprarlos (las copas y las estrellas se siguen ganando)
  async all(id,on,gift='todo'){
    const u=await this.db.get('u:'+id);if(!u)return json({error:'Ese jugador no existe'},404);
    u.gifts=(u.gifts||[]).filter(x=>x!==gift);if(on)u.gifts.push(gift);await this.db.put('u:'+id,u);return json({ok:true});
  }
  async hide(id,on){const u=await this.db.get('u:'+id);if(!u)return json({error:'Ese jugador no existe'},404);u.hidden=on;await this.db.put('u:'+id,u);this.cache=null;return json({ok:true})}
  async seenAlerts(id){const u=await this.db.get('u:'+id);if(!u)return json({error:'Ese jugador no existe'},404);u.unseen=false;await this.db.put('u:'+id,u);return json({ok:true})}
  // top global: los 50 con más copas; solo salen quienes tienen nombre de usuario
  async top(token){
    if(!this.cache||Date.now()-this.cache.at>60000){
      const list=[...(await this.db.list({prefix:'u:'})).values()].filter(u=>u.nick&&!u.hidden&&u.data&&cupsOf(u.data)>0)
        .map(u=>({id:u.id,nick:u.nick,logo:/^[0-6]$/.test(u.data['-logo'])?+u.data['-logo']:null,cups:cupsOf(u.data),code:friendCode(u.data)})).sort((a,b)=>b.cups-a.cups);
      this.cache={at:Date.now(),list};
    }
    let mine='';if(/^[0-9a-f]{64}$/.test(token))mine=await this.db.get('s:'+await sha(token))||'';
    const list=this.cache.list,i=list.findIndex(x=>x.id===mine),out=(x,n)=>({pos:n+1,nick:x.nick,logo:x.logo,cups:x.cups,code:x.code,me:x.id===mine});
    return json({total:list.length,top:list.slice(0,50).map(out),me:i<0?null:out(list[i],i)});
  }
  async stats(admin){
    const all=[...(await this.db.list({prefix:'u:'})).values()],day=today(),week=new Date(Date.now()-6*864e5).toISOString().slice(0,10);
    return json({admin:admin||undefined,total:all.length,today:all.filter(u=>u.days.includes(day)).length,week:all.filter(u=>u.days.some(d=>d>=week)).length,
      new7:all.filter(u=>u.created>Date.now()-7*864e5).length,games:all.reduce((n,u)=>n+u.games,0),
      alerts:all.filter(u=>u.unseen).length,players:all.sort((a,b)=>!!b.unseen-!!a.unseen||b.last-a.last).slice(0,200).map(u=>{const nick=u.nick||'';let cups=0;try{cups=JSON.parse(u.data['-liga']).cups}catch(e){}const lg=u.data&&/^[0-6]$/.test(u.data['-logo'])?+u.data['-logo']:null;
        return{id:u.id,nick,logo:lg,all:(u.gifts||[]).includes('todo'),king:(u.gifts||[]).includes('king'),hidden:!!u.hidden,unseen:!!u.unseen,alerts:u.alerts||[],email:u.email,cups,games:u.games,days:u.days.length,last:u.last,created:u.created}})});
  }
}
