/* cabeza de jabalí, modelada a partir de la lámina de Alex. +z = frente */
(()=>{let CACHE;
window.JABALI=function(){if(!CACHE)CACHE=build();return CACHE.clone()}; // se esculpe una vez y se comparte
function build(){
const T=THREE,G=new T.Group(),V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h);
const gm=new T.DataTexture(new Uint8Array([118,118,118,142,142,142,172,172,172,205,205,205,232,232,232,255,255,255]),6,1,T.RGBFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
const toon=o=>new T.MeshToonMaterial(Object.assign({gradientMap:gm},o));
const INK=new T.MeshBasicMaterial({color:0x2a160e,side:T.BackSide});
function add(geo,mat,parent=G,line=.028){const m=new T.Mesh(geo,mat);parent.add(m);
  if(0){const g=geo.clone(),P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)*line,P.getY(i)+N.getY(i)*line,P.getZ(i)+N.getZ(i)*line);m.add(new T.Mesh(g,INK))}return m}
/* superficie única: cráneo + carrillos + morro fundidos */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const ell=(p,c,r)=>{const x=(p.x-c[0])/r[0],y=(p.y-c[1])/r[1],z=(p.z-c[2])/r[2],k=Math.hypot(x,y,z);return (k-1)*Math.min(...r)};
const cap=(p,a,b,ra,rb)=>{const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()));return p.distanceTo(a.clone().addScaledVector(ab,t))-(ra+(rb-ra)*t)};
const sdf=p=>{let d=ell(p,[0,.12,-.12],[1.02,.98,.92]);for(const s of[1,-1])d=smin(d,ell(p,[s*.5,-.3,.05],[.68,.56,.66]),.3);
  d=smin(d,cap(p,V(0,-.1,.45),V(0,-.32,1.09),.56,.4),.34);return smin(d,ell(p,[0,-.58,.5],[.48,.27,.5]),.2)};
const surf=dir=>{const d=dir.clone().normalize();let t=2.6;while(t>0&&sdf(d.clone().multiplyScalar(t))>0)t-=.04;let a=t,b=t+.04;for(let i=0;i<12;i++){const m=(a+b)/2;sdf(d.clone().multiplyScalar(m))>0?b=m:a=m}return d.multiplyScalar(a)};
const normal=p=>{const e=.01,f=(x,y,z)=>sdf(V(p.x+x,p.y+y,p.z+z));return V(f(e,0,0)-f(-e,0,0),f(0,e,0)-f(0,-e,0),f(0,0,e)-f(0,0,-e)).normalize()};
const BASE=C(0x8a593a),LIGHT=C(0xb98458),DARK=C(0x56331f),JAW=C(0x9a6236);
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const tone=p=>{const c=BASE.clone();
  c.lerp(LIGHT,sm(.55,0,Math.abs(p.x))*sm(.2,.9,p.z)*sm(-.55,-.2,p.y));
  c.lerp(JAW,sm(-.55,-.8,p.y)*sm(.1,.6,p.z));
  c.lerp(DARK,Math.max(sm(.1,-.8,p.z),sm(.62,1.05,Math.abs(p.x))*.75));
  if(p.z>0){const v=sm(.035,-.035,Math.abs(p.x)-Math.max(0,p.y-.56)*.62-.02*Math.abs(Math.sin(p.y*34)));if(p.y>.56)c.lerp(C(0x5a3823),v)}
  const n=Math.sin(p.x*23+Math.sin(p.y*9)*2)*Math.sin(p.y*7+p.z*11);return c.multiplyScalar(1+n*.012)};
{const g=new T.SphereGeometry(1,96,72),P=g.attributes.position,col=[];for(let i=0;i<P.count;i++){const q=surf(V(P.getX(i),P.getY(i),P.getZ(i)));P.setXYZ(i,q.x,q.y,q.z);const c=tone(q);col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const N=g.attributes.normal;for(let i=0;i<P.count;i++){const n=normal(V(P.getX(i),P.getY(i),P.getZ(i)));N.setXYZ(i,n.x,n.y,n.z)}
  add(g,toon({vertexColors:true}),G,.032)}
/* mechón: ancho en la base, curvado, con la punta algo más oscura y sin el borde negro duro */
function tuft(base,dir,len,w,col,flat=.45,bend){const g=new T.ConeGeometry(w,len,10,8);g.translate(0,len/2,0);const P=g.attributes.position,d=dir.clone().normalize();
  const n=normal(base),side=new T.Vector3().crossVectors(d,n);if(side.lengthSq()<1e-4)side.set(1,0,0);side.normalize();const up=new T.Vector3().crossVectors(side,d).normalize(),cs=[];
  for(let i=0;i<P.count;i++){const y=P.getY(i),t=Math.max(0,Math.min(1,y/len)),fat=1+.55*Math.sin(Math.PI*t)*(1-t*.3),x=P.getX(i)*fat,z=P.getZ(i)*fat,v=base.clone().addScaledVector(d,y).addScaledVector(side,x).addScaledVector(up,z*flat);
    v.addScaledVector(n,-len*.2*t*t);if(bend)v.addScaledVector(bend,t*t);P.setXYZ(i,v.x,v.y,v.z);const c=col.clone().multiplyScalar(1.03-.24*sm(.45,1,t));cs.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();return add(g,toon({vertexColors:true,side:T.DoubleSide}),G,.01)}
/* pelo de los carrillos: mechones anchos en capas, que dibujan el borde dentado */
for(const s of[1,-1])for(const[dx,dy,dz,l,w,k]of[[1,.3,.08,.4,.22,1],[1,.08,.18,.5,.27,1.08],[1,-.17,.25,.6,.3,1],[1,-.42,.27,.62,.3,1.08],[.82,-.66,.33,.52,.27,1],[.56,-.84,.32,.34,.2,1.08],
  [1,.42,-.3,.45,.26,.86],[1,.14,-.34,.55,.3,.9],[1,-.16,-.34,.6,.32,.86],[.92,-.48,-.3,.55,.3,.9],[.62,-.72,-.28,.42,.26,.86],
  [.7,.55,-.7,.45,.28,.8],[.78,.1,-.75,.55,.32,.8],[.7,-.35,-.72,.5,.3,.8],[.25,.3,-1,.45,.3,.76],[.28,-.25,-1,.45,.3,.76]]){
  const p=surf(V(s*dx,dy,dz)),n=normal(p);tuft(p.clone().addScaledVector(n,-.14),V(s*(Math.abs(n.x)*.5+.1),dy*.55-.24,n.z*.28-.46),l*.92,w*1.05,tone(p).multiplyScalar(k),.36,V(s*.04,-.06,0))}
/* tupé */
for(const[x,z,l,w,col,up]of[[0,.42,.78,.27,0x6b4429,1],[-.2,.3,.56,.23,0x57351f,.85],[.21,.3,.6,.23,0x57351f,.85],[0,.12,.72,.3,0x57351f,.95],[-.24,-.04,.52,.25,0x4a2d1c,.8],[.24,-.04,.52,.25,0x4a2d1c,.8],[0,-.22,.64,.28,0x4a2d1c,.85],[0,-.55,.55,.26,0x4a2d1c,.6],[0,-.9,.45,.24,0x4a2d1c,.35]]){
  const p=surf(V(x,1,z));tuft(p.clone().addScaledVector(normal(p),-.14),V(x*.8,up,-.12),l,w,C(col),.5,V(0,-.04,-.24))}
/* orejas: hoja ahuecada de una pieza, con ribete de pelo, interior rosa y mechón en la base */
for(const s of[1,-1]){const E=new T.Group();E.position.set(s*.74,.8,-.05);E.rotation.set(-.02,s*.24,-s*.66);G.add(E);
  const NT=22,NA=36,H=.73,pos=[],col=[],idx=[],rim=C(0x70462b),back=C(0x5c3823),pink=C(0xe5958a),deep=C(0xb9675f),tip=C(0x3f2517);
  for(let i=0;i<=NT;i++){const t=i/NT,w=.31*Math.pow(1-t,.62)*(1+.9*t*(1-t))+.012,th=.075*(1-t*.75);
    for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2,cx=Math.cos(a),f=Math.sin(a),cup=.16*cx*cx-.02;
      pos.push(w*cx-s*.05*t*t,H*t,cup*(1-t*.5)+(f>0?f*th*.45:f*th)+.09*t*t);
      let c;if(f<=.02)c=back.clone().lerp(rim,1-Math.abs(cx));else{const inner=sm(.8,.6,Math.abs(cx))*sm(.84,.68,t)*sm(.04,.16,t);c=rim.clone().lerp(deep.clone().lerp(pink,sm(.05,.55,Math.abs(cx)+t*.3)),inner)}
      c.lerp(tip,sm(.8,1,t));col.push(c.r,c.g,c.b)}}
  for(let i=0;i<NT;i++)for(let j=0;j<NA;j++){const k=i*(NA+1)+j,q=k+NA+1;idx.push(k,k+1,q,k+1,q+1,q)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
  /* la base se ciñe al cráneo: así no quedan esquinas en el aire. El resto de la oreja no cambia */
  E.updateMatrix();const inv=E.matrix.clone().invert(),P=g.attributes.position,v=new T.Vector3();
  for(let n=0;n<P.count;n++){const t=Math.floor(n/(NA+1))/NT,k=1-sm(.04,.42,t);if(k<=0)continue;v.fromBufferAttribute(P,n).applyMatrix4(E.matrix);
    for(let m=0;m<3;m++){const d=sdf(v)+.035;if(d>0)v.addScaledVector(normal(v),-d*k)}v.applyMatrix4(inv);P.setXYZ(n,v.x,v.y,v.z)}
  g.computeVertexNormals();
  add(g,toon({vertexColors:true}),E,.022);
  for(const[x,len,r,tilt]of[[-.07,.22,.065,.3],[.03,.17,.055,-.05]]){const f=add(new T.ConeGeometry(r,len,8),toon({color:0x9a6a44}),E,0);f.position.set(s*x,len*.42,.075);f.rotation.z=s*tilt;f.scale.z=.45}}
/* ojos y cejas */
const tube=(pts,rad,col,line=.018,seg=28)=>{const cv=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(cv,seg,1,10,false),P=g.attributes.position;
  for(let i=0;i<=seg;i++){const t=i/seg,c=cv.getPointAt(t),r=rad(t);for(let j=0;j<=10;j++){const k=i*11+j,v=V(P.getX(k),P.getY(k),P.getZ(k)).sub(c).multiplyScalar(r).add(c);P.setXYZ(k,v.x,v.y,v.z)}}
  g.computeVertexNormals();return add(g,toon({color:col}),G,line)};
const on=(x,y,off)=>{const p=surf(V(x,y,1));return p.addScaledVector(normal(p),off)};
for(const s of[1,-1]){const p=on(s*.45,.11,-.02),n=normal(p);
  const e=add(new T.SphereGeometry(.19,28,20),new T.MeshBasicMaterial({color:0x1d130f}),G,0) /* ojo mate, como los de KayKit */;e.position.copy(p);e.scale.set(1.2,.86,.55);e.lookAt(p.clone().add(n));
  tube([on(s*.13,.14,.075),on(s*.34,.27,.13),on(s*.6,.39,.12),on(s*.92,.46,.07)],t=>.028+.092*Math.sin(Math.PI*Math.min(1,t*.82+.1)),0x4a2c1a);
  tube([on(s*.26,-.03,.005),on(s*.46,-.09,.01),on(s*.66,.02,.005)],t=>.008+.022*Math.sin(Math.PI*t),0x5c3a24,0)}
/* jeta */
{const S=new T.Group();S.position.set(0,-.33,1.31);S.rotation.x=.12;G.add(S);
  const pr=[[0,-.34],[.38,-.34],[.41,-.16],[.44,-.02],[.5,.04],[.52,.11],[.49,.18],[.41,.215],[0,.225]].map(a=>new T.Vector2(a[0],a[1]));
  const g=new T.LatheGeometry(pr,48);g.rotateX(Math.PI/2);g.computeVertexNormals();const m=add(g,toon({color:0x8d6058}),S,.026);m.scale.set(.96,.76,1);
  for(const s of[1,-1]){const h=new T.Mesh(new T.SphereGeometry(.1,20,14),new T.MeshBasicMaterial({color:0x2c1612}));h.position.set(s*.19,-.01,.215);h.scale.set(.82,1.15,.3);h.rotation.z=s*.3;S.add(h)}}
/* boca y colmillos */
tube([on(-.56,-.66,.0),on(-.3,-.74,.02),on(0,-.71,.02),on(.3,-.74,.02),on(.56,-.66,.0)],t=>.01+.016*Math.sin(Math.PI*t),0x3a2016,0);
/* el colmillo nace dentro del morro y sale una sola vez, sin volver a cruzarlo */
for(const s of[1,-1]){const p=surf(V(s*.5,-.5,1.1)),n=normal(p),q=(o,u,f=0)=>p.clone().addScaledVector(n,o).add(V(0,u,f));
  tube([q(-.06,-.06),q(.14,-.02,.01),q(.24,.15,.01),q(.24,.42,-.03)],t=>.112*Math.min(1,.04+t*3.4)*(1-t*t*.97),0xfbeed0,.02)}
/* se funde todo en tres mallas: en el juego cuesta casi nada dibujarla */
G.updateMatrixWorld(true);const B={toon:[[],[],[]],ink:[[],[],[]],flat:[[],[],[]]};
G.traverse(o=>{if(!o.isMesh)return;const mt=o.material,b=B[mt.side===T.BackSide?'ink':mt.isMeshBasicMaterial?'flat':'toon'];
  const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),P=g.attributes.position,N=g.attributes.normal,K=mt.vertexColors&&g.attributes.color;
  for(let i=0;i<P.count;i++){b[0].push(P.getX(i),P.getY(i),P.getZ(i));b[1].push(N.getX(i),N.getY(i),N.getZ(i));K?b[2].push(K.getX(i),K.getY(i),K.getZ(i)):b[2].push(mt.color.r,mt.color.g,mt.color.b)}});
const M=new T.Group();
for(const[k,mat]of[['toon',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85,metalness:0,emissive:0x1a0f08})],['ink',INK],['flat',new T.MeshBasicMaterial({vertexColors:true})]]){const g=new T.BufferGeometry();
  ['position','normal','color'].forEach((a,i)=>g.setAttribute(a,new T.Float32BufferAttribute(B[k][i],3)));g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name='Jabali';m.frustumCulled=false;m.castShadow=k==='toon';M.add(m)}
return M}
})();
