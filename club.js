// Amigos del camino de copas: por jugador solo se guarda nombre, copas, aspecto, icono y con quién es amigo
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',MAX=30;
const json=(o,status=200)=>new Response(JSON.stringify(o),{status});
export class Club{
  constructor(ctx){this.db=ctx.storage}
  async fetch(req){
    const text=await req.text();if(text.length>1500)return json({error:'Demasiado grande'},413);
    let m;try{m=JSON.parse(text)}catch(e){return json({error:'Datos no válidos'},400)}
    if(!m||!/^[0-9a-f]{16}$/.test(m.id)||!/^[0-9a-f]{32}$/.test(m.key))return json({error:'Datos no válidos'},400);
    let me=await this.db.get('p:'+m.id);
    if(me&&me.key!==m.key)return json({error:'Clave incorrecta'},403);
    if(m.op==='bye'){ // cuenta borrada: desaparece de la lista de todos
      if(me)await this.drop(m.id,me);return json({ok:true})}
    if(m.op==='merge'){ // al entrar en una cuenta, lo que se hizo de invitado en ese móvil pasa a la cuenta
      const o=m.old,old=o&&/^[0-9a-f]{16}$/.test(o.id)&&o.id!==m.id&&await this.db.get('p:'+o.id);
      if(!me||!old||old.key!==o.key)return json({ok:false});
      for(const id of old.friends){const f=id!==m.id&&await this.db.get('p:'+id);if(!f)continue;
        if(!me.friends.includes(id)&&me.friends.length<MAX)me.friends.push(id);
        if(me.friends.includes(id)&&!f.friends.includes(m.id)){f.friends.push(m.id);await this.db.put('p:'+id,f)}}
      await this.db.put('p:'+m.id,me);await this.drop(o.id,old);return json({ok:true})}
    if(!me){let code;do code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>CODE[b%CODE.length]).join('');while(await this.db.get('c:'+code));
      me={key:m.key,code,friends:[]};await this.db.put('c:'+code,m.id)}
    me.name=String(m.name||'Jugador').replace(/[<>]/g,'').slice(0,14);me.cups=Math.max(0,Math.min(100000,m.cups|0));
    me.look=JSON.stringify(m.look||{}).length<200?m.look:null;
    // su icono del carnet: el número de la insignia y el del marco
    const num=(v,old)=>Number.isInteger(v)&&v>=0&&v<40?v:old|0;me.logo=num(m.logo,me.logo);me.fr=num(m.fr,me.fr);
    // lo que enseña su carnet: título, fondo, estrellas, racha y sello de fundador
    if(m.card&&typeof m.card==='object'){const c=m.card,n=v=>Math.max(0,Math.min(1000000,v|0));me.card={ti:n(c.ti),bg:n(c.bg),st:n(c.st),sk:n(c.sk),fo:c.fo?1:0}}
    let added=false;
    if(typeof m.add==='string'){const id=await this.db.get('c:'+m.add.toUpperCase().slice(0,6)),other=id&&id!==m.id&&await this.db.get('p:'+id);
      if(other){ // la amistad vale para los dos
        if(!me.friends.includes(id)&&me.friends.length<MAX)me.friends.push(id);
        if(!other.friends.includes(m.id)&&other.friends.length<MAX){other.friends.push(m.id);await this.db.put('p:'+id,other)}
        added=me.friends.includes(id)}}
    await this.db.put('p:'+m.id,me);
    const friends=[];for(const id of me.friends){const f=await this.db.get('p:'+id);if(f)friends.push({code:f.code,name:f.name,cups:f.cups,look:f.look,logo:f.logo|0,fr:f.fr|0,...f.card,nf:f.friends.length})}
    return json({code:me.code,friends,added});
  }
  async drop(id,p){
    for(const other of p.friends){const f=await this.db.get('p:'+other);if(f){f.friends=f.friends.filter(x=>x!==id);await this.db.put('p:'+other,f)}}
    await this.db.delete('c:'+p.code);await this.db.delete('p:'+id);
  }
}
