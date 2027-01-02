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
    if(m.op==='card'){ // el carnet de alguien del Top, por su código: solo lo que enseña su carnet
      const id=await this.db.get('c:'+String(m.see||'').slice(0,6)),f=id&&await this.db.get('p:'+id);
      return json({card:f?{look:f.look,fr:f.fr|0,...f.card,nf:(f.friends||[]).length}:null})}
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
    // solicitudes: nadie entra en tu lista sin que lo aceptes. «no» guarda a quien rechazaste, que no puede insistir
    me.in||=[];me.out||=[];me.no||=[];
    let added=false,sent=false;
    const code=v=>typeof v==='string'?v.toUpperCase().slice(0,6):'',find=async c=>{const id=c&&await this.db.get('c:'+c),p=id&&id!==m.id&&await this.db.get('p:'+id);if(p){p.in||=[];p.out||=[];p.no||=[]}return p?[id,p]:[]},
      drop=(list,id)=>{const i=list.indexOf(id);if(i>=0)list.splice(i,1)},
      join=async(id,other)=>{if(!me.friends.includes(id)&&(me.friends.length>=MAX||other.friends.length>=MAX))return false;
        for(const[p,x]of[[me,id],[other,m.id]]){drop(p.in,x);drop(p.out,x);drop(p.no,x);if(!p.friends.includes(x))p.friends.push(x)}await this.db.put('p:'+id,other);return true};
    if(m.add){const[id,other]=await find(code(m.add));
      if(other){if(me.friends.includes(id))added=true;
        else if(me.in.includes(id))added=await join(id,other); // los dos se lo habéis pedido
        else{if(!other.no.includes(m.id)&&!other.in.includes(m.id)){if(other.in.length>=MAX||me.out.length>=MAX)return json({error:'Hay demasiadas solicitudes pendientes'},429);
            drop(me.no,id);other.in.push(m.id);if(!me.out.includes(id))me.out.push(id);await this.db.put('p:'+id,other)}
          sent=true}}}
    if(m.yes){const[id,other]=await find(code(m.yes));if(other&&me.in.includes(id))added=await join(id,other)}
    if(m.nope){const[id,other]=await find(code(m.nope));if(other&&me.in.includes(id)){drop(me.in,id);me.no=[...me.no,id].slice(-50);drop(other.out,m.id);await this.db.put('p:'+id,other)}}
    await this.db.put('p:'+m.id,me);
    const show=f=>({code:f.code,name:f.name,cups:f.cups,logo:f.logo|0,fr:f.fr|0});
    const friends=[],known={};for(const id of me.friends){const f=await this.db.get('p:'+id);if(!f)continue;friends.push({...show(f),look:f.look,...f.card,nf:f.friends.length});
      for(const x of f.friends)if(x!==m.id&&!me.friends.includes(x)&&!me.in.includes(x)&&!me.out.includes(x)&&!me.no.includes(x))known[x]=(known[x]||0)+1}
    const load=async ids=>{const l=[];for(const id of ids){const f=await this.db.get('p:'+id);if(f)l.push(f)}return l};
    const asks=(await load(me.in)).map(show),out=(await load(me.out)).map(f=>f.code);
    // «quizá conozcas»: amigos de tus amigos (nunca por ubicación)
    const may=(await load(Object.keys(known).sort((a,b)=>known[b]-known[a]).slice(0,5))).map(show);
    return json({code:me.code,friends,added,sent,asks,out,may});
  }
  async drop(id,p){
    for(const[mine,theirs]of[['in','out'],['out','in']])for(const other of p[mine]||[]){const f=await this.db.get('p:'+other);if(f){f[theirs]=(f[theirs]||[]).filter(x=>x!==id);await this.db.put('p:'+other,f)}}
    for(const other of p.friends){const f=await this.db.get('p:'+other);if(f){f.friends=f.friends.filter(x=>x!==id);await this.db.put('p:'+other,f)}}
    await this.db.delete('c:'+p.code);await this.db.delete('p:'+id);
  }
}
