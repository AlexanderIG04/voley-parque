/* peinados, barbas, ojos y complementos sobre la cabeza propia (KayKit). Se carga solo cuando hace falta. */
window.ESTILO=function(model,bones,o){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h);model.updateMatrixWorld(true);
let face;model.traverse(m=>{if(m.name==='CaraPropia')face=m});
const W=(list)=>{const out=[];for(const t of list)for(let i=0;i<9;i+=3)out.push(V(t.p[i],t.p[i+1],t.p[i+2]).multiplyScalar(.68).applyMatrix4(face.matrixWorld));return out};
const base=new T.Box3().setFromPoints(W(parts.base)),H=base.max.y-base.min.y;
const c=V((base.min.x+base.max.x)/2,base.min.y+H*.52,(base.min.z+base.max.z)/2),S=H/2;
const skull=new T.Mesh(face.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));skull.matrixAutoUpdate=false;skull.matrixWorld.copy(face.matrixWorld);
const ray=new T.Raycaster(),cache=new Map();
const dir=(a,u)=>V(Math.sin(u)*Math.sin(a),Math.cos(u),Math.sin(u)*Math.cos(a));
/* el radio del cráneo en cada dirección, mirando solo los triángulos que caen por ahí (si no, tarda segundos) */
const NA=48,NU=24,celdas=Array.from({length:NA*NU},()=>[]);
{ const pos=face.geometry.attributes.position,idx=face.geometry.index,n=idx?idx.count:pos.count,mid=[];
  for(let j=0;j<NU;j++)for(let i=0;i<NA;i++){const uc=(j+.5)/NU*Math.PI,ac=(i+.5)/NA*Math.PI*2;let rad=0;
    for(const[di,dj]of[[0,0],[1,0],[0,1],[1,1]])rad=Math.max(rad,dir(ac,uc).angleTo(dir((i+di)/NA*Math.PI*2,(j+dj)/NU*Math.PI)));mid.push([dir(ac,uc),rad])}
  for(let k=0;k<n;k+=3){const v=[0,1,2].map(q=>V(0,0,0).fromBufferAttribute(pos,idx?idx.getX(k+q):k+q).applyMatrix4(face.matrixWorld));
    const d=v.map(p=>p.clone().sub(c).normalize()),m=d[0].clone().add(d[1]).add(d[2]).normalize(),r=Math.max(m.angleTo(d[0]),m.angleTo(d[1]),m.angleTo(d[2])),
      tri={p:v[0],e1:v[1].clone().sub(v[0]),e2:v[2].clone().sub(v[0])};
    mid.forEach(([md,mr],x)=>{if(md.angleTo(m)<=r+mr+.05)celdas[x].push(tri)})}}
const P1=V(0,0,0),Q1=V(0,0,0),T1=V(0,0,0);
const R=(a,u)=>{const k=Math.round(a*200)+','+Math.round(u*200);if(cache.has(k))return cache.get(k);const d=dir(a,u),az=Math.atan2(d.x,d.z),pol=Math.acos(Math.max(-1,Math.min(1,d.y)));
  const i=Math.floor((az/(Math.PI*2)+1)%1*NA)%NA,j=Math.min(NU-1,Math.floor(pol/Math.PI*NU));let best=-1;
  for(const t of celdas[j*NA+i]){P1.crossVectors(d,t.e2);const det=t.e1.dot(P1);if(Math.abs(det)<1e-12)continue;T1.subVectors(c,t.p);const bu=T1.dot(P1)/det;if(bu<-1e-6||bu>1+1e-6)continue;
    Q1.crossVectors(T1,t.e1);const bv=d.dot(Q1)/det;if(bv<-1e-6||bu+bv>1+1e-6)continue;const dist=t.e2.dot(Q1)/det;if(dist>0&&dist<3&&dist>best)best=dist}
  const r=best>0?best:S;cache.set(k,r);return r};
const at=(a,u,off=0)=>c.clone().addScaledVector(dir(a,u),R(a,u)+off*S);
o.skin=o.skin||0;const G=new T.Group();
const mat=(col,extra={})=>new T.MeshToonMaterial(Object.assign({color:col,gradientMap:ramp,side:T.DoubleSide},extra));
const vmat=()=>new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide});
const add=m=>{m.frustumCulled=false;G.add(m);return m};
const D=Math.PI/180,sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const nz=(x,y)=>{const s=Math.sin(x*91.7+y*47.3)*43758.5;return s-Math.floor(s)};
/* línea de nacimiento del pelo, en grados desde la coronilla, según el ángulo desde la frente */
const line=a=>{const d=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/D;return(d<45?50+d*.1:d<75?54.5+(d-45)*1.05:d<115?86+(d-75)*.1:90+(d-115)*.55)*D};
/* casco: una piel de pelo sobre el cráneo */
function shell(uMax,thick,color,na=120,nu=40,a0=0,a1=Math.PI*2){const P=[],Cc=[],I=[];
  for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,um=uMax(a);for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),p=at(a,u,thick(a,u,t));P.push(p.x,p.y,p.z);const col=color(a,u,t);Cc.push(col.r,col.g,col.b)}}
  for(let i=0;i<na;i++)for(let j=0;j<nu;j++){const k=i*(nu+1)+j,q=k+nu+1;I.push(k,q,k+1,k+1,q,q+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeVertexNormals();return add(new T.Mesh(g,vmat()))}
const ball=(p,r,col)=>{const m=add(new T.Mesh(new T.IcosahedronGeometry(r,1),mat(col)));m.position.copy(p);m.rotation.set(p.x*40,p.y*40,p.z*40);return m};
const shade=(hex,k)=>C(hex).multiplyScalar(k);
/* melena: cortina que cae desde un anillo alto, de a0 a a1 (0 = frente) */
function drape(a0,a1,uTop,yEnd,out,color,flare=.06,jag=.04,inner=0){const na=90,nu=24,P=[],Cc=[],I=[];
  for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,top=at(a,uTop*D,out),mid=at(a,88*D,out+.02),end=c.y+yEnd*S+nz(i,3)*jag*S;
    const h=Math.hypot(mid.x-c.x,mid.z-c.z);
    for(let j=0;j<=nu;j++){const t=j/nu;let p;if(t<.4){const k=t/.4;p=at(a,uTop*D+(88-uTop)*D*k,out)}else{const k=(t-.4)/.6,r=h*(1+flare*k*k)-inner*S*k;p=V(c.x+Math.sin(a)*r,mid.y+(end-mid.y)*k,c.z+Math.cos(a)*r)}
      P.push(p.x,p.y,p.z);const col=color(i/na,t);Cc.push(col.r,col.g,col.b)}}
  for(let i=0;i<na;i++)for(let j=0;j<nu;j++){const k=i*(nu+1)+j,q=k+nu+1;I.push(k,k+1,q,k+1,q+1,q)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeVertexNormals();return add(new T.Mesh(g,vmat()))}
const hair=o.color||'#2a1c16';
const lock=(k)=>shade(hair,.9+nz(Math.floor(k*26),7)*.28); // mechas anchas, para que no sea un bloque liso
/* ---------- versión 2 ---------- */
const uOf=(a,y)=>{let lo=.01,hi=2.9;for(let i=0;i<18;i++){const m=(lo+hi)/2;at(a,m).y-c.y>y*S?lo=m:hi=m}return lo};
const lerpT=(T_,d)=>{for(let i=1;i<T_.length;i++)if(d<=T_[i][0]){const[a,p]=T_[i-1],[b,q]=T_[i];return p+(q-p)*sm(a,b,d)}return T_[T_.length-1][1]};
const deg=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/D;
/* línea de barbería: frente recta, entradas marcadas, patilla, por encima de la oreja y nuca */
const barberY=[[0,.6],[38,.6],[52,.52],[64,.42],[72,.12],[80,.14],[92,.3],[108,.28],[126,-.18],[150,-.4],[180,-.43]];
const barber=a=>uOf(a,lerpT(barberY,deg(a)));
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const worley=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let m=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const px=X+i+h3(X+i,Y+j,Z+k),py=Y+j+h3(Y+j,Z+k,X+i),pz=Z+k+h3(Z+k,X+i,Y+j);m=Math.min(m,Math.hypot(x-px,y-py,z-pz))}return m};
function mesh(P,Cc,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeVertexNormals();return add(new T.Mesh(g,vmat()))}
const quads=(na,nu)=>{const I=[];for(let i=0;i<na;i++)for(let j=0;j<nu;j++){const k=i*(nu+1)+j,q=k+nu+1;I.push(k,q,k+1,k+1,q,q+1)}return I};
/* mechón ancho y plano que sigue la cabeza por los puntos dados */
function ribbon(pts,w,th,col,tipW=.05){const cv=new T.CatmullRomCurve3(pts),n=28,m=10,P=[],Cc=[];
  for(let i=0;i<=n;i++){const t=i/n,p=cv.getPointAt(t),d=cv.getTangentAt(t),out=p.clone().sub(V(c.x,Math.min(p.y,c.y),c.z)).normalize(),side=V(0,0,0).crossVectors(d,out).normalize(),up=V(0,0,0).crossVectors(side,d).normalize();
    const k=Math.max(tipW,Math.sin(Math.PI*(.12+.88*t)*.93+.0)*(1-t*t*.55))*(i===0?.3:1);
    for(let j=0;j<=m;j++){const f=j/m*Math.PI*2,v=p.clone().addScaledVector(side,Math.cos(f)*w*S*k).addScaledVector(up,Math.sin(f)*th*S*k);P.push(v.x,v.y,v.z);const cc=col(t,f);Cc.push(cc.r,cc.g,cc.b)}}
  return mesh(P,Cc,quads(n,m))}
function buzz2(bajo,liso,pedro,cuad){const na=300,nu=80,P=[],Cc=[],skin=C(SKINS[o.skin]);
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,um=pedro?uOf(a,lineaPedro(deg(a))):bajo?uOf(a,lerpT([[0,.43],[38,.43],[52,.4],[64,.28],[70,-.34],[80,-.36],[88,.16],[108,.14],[126,-.22],[150,-.4],[180,-.43]],deg(a))):barber(a);for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(68,42,u/D);
      const th=(.028+.032*top)*(1-.8*sm(.95,1,t))+.006*h3(i,j,1),p=at(a,u,th);
      if(cuad){const k=sm(96,62,u/D),q=rnd(a,u,th),dx=p.x-c.x,d_=deg(a),lado=Math.exp(-Math.pow((d_-52)/24,2));
        p.lerp(q,.8*k);p.x+=(p.x-c.x)*.045*lado*sm(98,50,u/D);p.z+=(p.z-c.z)*.015*lado*sm(98,50,u/D);
        const techo=c.y+R(0,.001)+S*.035;if(p.y>techo)p.y=techo+(p.y-techo)*.25}P.push(p.x,p.y,p.z);
      const col=shade(hair,liso?1+h3(i*3,j*7,2)*.14+.1*top:.82+h3(i*3,j*7,2)*.5).lerp(skin,(liso?.14:.3)*(1-top)*sm(.55,1,t));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
function afro2(big){const na=220,nu=110,P=[],Cc=[],k=big?1:0;
  const E=V(c.x,c.y+S*(big?.34:.14),c.z-S*(big?.12:.05)),rad=big?[1.34,1.2,1.24]:[1.08,1.04,1.08];
  const hl=a=>uOf(a,lerpT([[0,.55],[45,.5],[65,.28],[80,.1],[105,.18],[130,-.2],[180,-.4]],deg(a)));
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,um=hl(a);for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),d=dir(a,u),sk=R(a,u);
      const ox=(c.x-E.x)/(rad[0]*S),oy=(c.y-E.y)/(rad[1]*S),oz=(c.z-E.z)/(rad[2]*S),dx=d.x/(rad[0]*S),dy=d.y/(rad[1]*S),dz=d.z/(rad[2]*S);
      const A=dx*dx+dy*dy+dz*dz,B=2*(ox*dx+oy*dy+oz*dz),Cq=ox*ox+oy*oy+oz*oz-1,el=(-B+Math.sqrt(Math.max(0,B*B-4*A*Cq)))/(2*A);
      const edge=1-Math.pow(sm(big?.62:.55,1,t),1.6),r=sk+S*.02+(Math.max(el,sk+S*.07)-sk-S*.02)*edge;
      const q=c.clone().addScaledVector(d,r),f=big?7.2:9.5,w=worley(q.x/S*f,q.y/S*f,q.z/S*f),bump=Math.max(0,1-w*w*1.15);
      q.addScaledVector(d,S*(big?.085:.055)*bump*(.25+.75*edge));P.push(q.x,q.y,q.z);
      const col=shade(hair,.62+bump*.75);Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
function flequillo2(){const na=320,nu=110,P=[],Cc=[];
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,sd=Math.atan2(Math.sin(a),Math.cos(a))/D,d=Math.abs(sd),fr=sm(64,46,d);
    const tip=.5-.5*Math.cos((sd+58)/30*Math.PI*2),um=barber(a)*(1-fr)+uOf(a,.51-.065*tip)*fr;
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(78,42,u/D);
      const sweep=Math.sin(a)*Math.sin(u)*9+Math.cos(a)*Math.sin(u)*3.4,g=Math.pow(Math.abs(Math.sin(sweep)),.45);
      const th=(.04+.12*top+.035*fr*sm(.45,.85,t))*(1-.72*sm(.9,1,t))+.045*(g-.6)*top;
      const p=at(a,u,th);P.push(p.x,p.y,p.z);const col=shade(hair,.72+.34*g*top+.14*(1-top)+.1*Math.exp(-Math.pow((u/D-34)/13,2)));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
/* melena lisa o con ondas, en una sola caída redondeada */
function mane(a0,a1,uTop,yEnd,out,wave,colf){const flat=!wave;const na=200,nu=70,P=[],Cc=[];
  for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,oo=out+(flat?.17*(Math.exp(-Math.pow((a/D-93)/24,4))+Math.exp(-Math.pow((a/D-267)/24,4))):0),end=c.y+S*(yEnd+(h3(Math.floor(i/9),1,1)-.5)*.1),e=at(a,88*D,oo),h=Math.max(Math.hypot(e.x-c.x,e.z-c.z),S*((flat?.95:1.0)+oo)),ph=Math.sin(a*3)*1.3+a*1.5;
    for(let j=0;j<=nu;j++){const t=j/nu;let p,y;
      if(t<.34){const k=t/.34,u=(uTop+(86-uTop)*k)*D;p=at(a,u,oo*(.45+.55*sm(0,flat?.7:1,k)))}
      else{const k=(t-.34)/.66;y=e.y+(end-e.y)*k;const curl=S*.13*Math.pow(k,4),re=Math.hypot(e.x-c.x,e.z-c.z);let r=(re+(h-re)*sm(0,.3,k))*(1+(flat?.02:.07)*Math.sin(Math.PI*k*.8)-.05*k*k)-curl*(flat?.6:1);
        if(wave)r+=S*.085*Math.sin(k*Math.PI*4.2+ph)*sm(0,.25,k);const tg=wave?S*.06*Math.cos(k*Math.PI*4.2+ph)*sm(0,.25,k):0;
        p=V(c.x+Math.sin(a)*r+Math.cos(a)*tg,y,c.z+Math.cos(a)*r-Math.sin(a)*tg)}
      P.push(p.x,p.y,p.z);const col=colf(i/na,t,ph);Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
const strand=(k,t)=>.86+h3(Math.floor(k*30),5,5)*.16+.22*Math.exp(-Math.pow((t-.17)/.06,2)); // mechas y un brillo en lo alto
function longHair(wavy){
  shell(a=>Math.min(line(a),78*D),()=>wavy?.1:.05,(a,u,t)=>shade(hair,strand(a/6.283*2.4,t*.34)),160,40);
  mane(48*D,312*D,30,wavy?-1.7:-1.62,wavy?.17:.08,wavy,(k,t,ph)=>shade(hair,strand(k*2,t)*(wavy?1+.2*Math.sin((t-.34)/.66*Math.PI*4.2+ph+1.2)*sm(.34,.5,t):1)));
  const tone=k=>(t)=>shade(hair,k*(.9+.3*Math.exp(-Math.pow((t-.3)/.16,2))));
  if(wavy){ /* raya en medio y dos mechones ondulados que enmarcan la cara */
    for(const s of[-1,1]){ribbon([at(0,6*D,.1),at(s*30*D,32*D,.17),at(s*58*D,56*D,.17),at(s*66*D,80*D,.2)],.25,.075,tone(1.04),.5);
      const pts=[at(s*66*D,76*D,.19)];const base=at(s*66*D,90*D,.2);for(let i=1;i<=8;i++){const k=i/8;pts.push(V(base.x+s*S*.09*Math.sin(k*Math.PI*3),base.y-S*1.25*k,base.z+S*.05*Math.cos(k*Math.PI*3)-S*.1*k))}ribbon(pts,.14,.07,tone(.98),.12)}
    const na=240,nu=70,P=[],Cc=[];for(let i=0;i<=na;i++){const sd=-70+140*i/na,a=sd*D,d=Math.abs(sd);
      const y=.8-.2*sm(1,14,d)-.56*sm(14,66,d)+.045*Math.sin(d*.2),um=uOf(a,y);
      for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),w=Math.sin(t*9+d*.09);
        const th=.105+.04*Math.sin(Math.PI*t)+.1*sm(18,60,d)*sm(.45,1,t)+.022*w*sm(.3,.7,t)-.08*sm(.9,1,t),p=at(a,u,th);P.push(p.x,p.y,p.z);
        const col=shade(hair,strand(a/6.283*4,t*.34)*(1+.13*w*sm(.35,.6,t))*(1-.12*Math.exp(-Math.pow(sd/3,2))));Cc.push(col.r,col.g,col.b)}}
    mesh(P,Cc,quads(na,nu))}
  else{ /* flequillo tupido hasta las cejas, algo abierto en el centro */
    const na=200,nu=60,P=[],Cc=[];for(let i=0;i<=na;i++){const sd=-60+120*i/na,a=sd*D,d=Math.abs(sd);
      const y=.42+.07*Math.exp(-Math.pow(sd/7,2))-.34*sm(30,60,d)-.035*h3(Math.floor((sd+60)/8),2,9),um=uOf(a,y);
      for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),p=at(a,u,.062+.018*Math.sin(Math.PI*Math.min(1,t*1.1))-.045*sm(.86,1,t));P.push(p.x,p.y,p.z);
        const col=shade(hair,strand(a/6.283*5,t*.34)*(.95+.05*Math.sin(sd*.55)));Cc.push(col.r,col.g,col.b)}}
    mesh(P,Cc,quads(na,nu));
    for(const s of[-1,1]){const b=at(s*64*D,88*D,.11);ribbon([at(s*40*D,30*D,.07),at(s*62*D,60*D,.09),b,V(b.x*1.0,b.y-S*.55,b.z),V(b.x-s*S*.12,b.y-S*1.12,b.z-S*.03)],.15,.05,tone(1.02),.3)}}}
/* forma redondeada que envuelve el cráneo: el pelo sigue una cabeza redonda, sin esquinas */
const rnd=(()=>{const ax=R(Math.PI/2,90*D),az=(R(0,75*D)+R(Math.PI,90*D))/2,ay=R(0,.001),P=2.5;
  const E=(a,u)=>{const d=dir(a,u);return Math.pow(Math.pow(Math.abs(d.x)/ax,P)+Math.pow(Math.abs(d.y)/ay,P)+Math.pow(Math.abs(d.z)/az,P),-1/P)};
  let k=1;for(let i=0;i<48;i++)for(let j=1;j<=10;j++){const a=i/48*Math.PI*2,u=j*9.2*D;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<62*D&&u>50*D)continue;k=Math.max(k,R(a,u)/E(a,u))}
  return(a,u,off=0)=>c.clone().addScaledVector(dir(a,u),Math.max(R(a,u),E(a,u)*(1+(k-1)*.8))+off*S)})();
function aitana(){const gauss=(x,m,w)=>Math.exp(-Math.pow((x-m)/w,2));
  const sheen=(u)=>1+.24*gauss(u/D,34,9);
  { const na=220,nu=90,P=[],Cc=[];
    for(let i=0;i<=na;i++){const sd=54+252*i/na,a=sd*D,edge=Math.min(sd-54,306-sd),ear=gauss(sd,95,34)+gauss(sd,265,34);
      const e=rnd(a,90*D,.075),er=Math.hypot(e.x-c.x,e.z-c.z),h=Math.max(er,S*1.02)+S*.17*ear,end=c.y-S*(1.72+(h3(Math.floor(i/7),4,2)-.5)*.14);
      for(let j=0;j<=nu;j++){const t=j/nu;let p,u=90*D;
        if(t<.42){u=Math.max(.001,90*D*t/.42);const k=sm(.35,1,u/(90*D)),q=rnd(a,u,.075);const rq=Math.hypot(q.x-c.x,q.z-c.z),f=(rq+(h-er)*k*k)/(rq||1);p=V(c.x+(q.x-c.x)*f,q.y,c.z+(q.z-c.z)*f)}
        else{const k=(t-.42)/.58,r=h*(1+.035*Math.sin(Math.PI*k*.9))-S*.16*Math.pow(k,3)-S*.06*(1-sm(0,30,edge))*k,y=e.y+(end-e.y)*k;p=V(c.x+Math.sin(a)*r,y,c.z+Math.cos(a)*r)}
        P.push(p.x,p.y,p.z);const col=shade(hair,(.9+h3(Math.floor(i/3),5,5)*.13)*sheen(u)*(1-.1*sm(.8,1,t)));Cc.push(col.r,col.g,col.b)}}
    mesh(P,Cc,quads(na,nu)); }
  { /* flequillo entero hasta las cejas, con las puntas finas, que se alarga hacia las sienes */
    const na=240,nu=70,P=[],Cc=[];
    for(let i=0;i<=na;i++){const sd=-70+140*i/na,a=sd*D,d=Math.abs(sd);
      const y=.29-.05*Math.pow(Math.min(d,46)/46,2)-.55*sm(44,68,d)-.012*h3(Math.floor((sd+70)/5),2,9);let lo=.01,hi=2.6;for(let n=0;n<18;n++){const m=(lo+hi)/2;rnd(a,m).y-c.y>y*S?lo=m:hi=m}
      for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,lo*t),p=rnd(a,u,.1+.025*Math.sin(Math.PI*t)+.02*sm(.55,.85,t)-.04*sm(.9,1,t));P.push(p.x,p.y,p.z);
        const col=shade(hair,(.92+h3(Math.floor(i/4),7,3)*.12)*sheen(u)*(1-.1*sm(.85,1,t)));Cc.push(col.r,col.g,col.b)}}
    mesh(P,Cc,quads(na,nu)); }
  /* dos mechones finos que enmarcan la cara */
  for(const s of[-1,1]){const m=rnd(s*62*D,88*D,.13);ribbon([rnd(s*52*D,50*D,.08),rnd(s*62*D,70*D,.12),m,V(m.x+s*S*.02,m.y-S*.6,m.z),V(m.x-s*S*.08,m.y-S*1.35,m.z-S*.06)],.13,.045,t=>shade(hair,.95+.22*gauss(t,.25,.12)),.35)}}
/* chico: pelo sin volumen, peinado hacia delante, con un flequillo de mechones desiguales y suaves */
const nucaBaja=a=>{const d=deg(a);return d<=62?barber(a):uOf(a,lerpT([[62,.44],[72,.02],[80,-.04],[90,.03],[98,.02],[108,-.05],[128,-.2],[152,-.43],[180,-.62]],d))};
function liso3(){const na=360,nu=90,P=[],Cc=[];
  const alt=o.fringe===2||o.fringe===3,esp=o.fringe===3?-1:1,otro=o.fringe===3,cut=otro?[-64,-50,-32,-23,-5,7,29,41,64]:alt?[-64,-47,-37,-13,-3,23,32,52,64]:[-64,-49,-33,-13,3,24,39,64],deep=otro?[.07,.15,.19,.09,.175,.06,.14,.08]:alt?[.085,.17,.075,.195,.065,.135,.05,.095]:[.07,.12,.08,.15,.09,.13,.06];
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,sd=Math.atan2(Math.sin(a),Math.cos(a))/D,d=Math.abs(sd),fr=sm(68,52,d);
    let tip=0,lean=0,bulge=0,tono=1;for(let n=0;n<cut.length-1;n++)if(sd>=cut[n]&&sd<cut[n+1]){const x0=esp<0?1-(sd-cut[n])/(cut[n+1]-cut[n]):(sd-cut[n])/(cut[n+1]-cut[n]),x=Math.pow(x0,alt?(otro?[.95,.7,.6,1,.62,.85,.68,.9]:[.8,.62,.95,.6,.9,.65,1,.8])[n]:1.35),h=Math.sin(Math.PI*x);tip=deep[n]*Math.pow(h,.75);if(alt){lean=esp*(otro?[8,13,20,7,18,6,16,7]:[7,17,6,21,7,15,5,9])[n]*Math.pow(Math.sin(Math.PI*x0),.6);bulge=(otro?[.01,.045,.06,.015,.055,.008,.04,.018]:[.02,.05,.012,.06,.012,.045,.008,.02])[n]*Math.sin(Math.PI*x0);tono=(otro?[1,.9,1.09,.95,1.07,.89,1.05,.94]:[.96,1.08,.88,1.05,.9,1.1,.93,1])[n]}}
    const um=(o.baja?nucaBaja(a):barber(a))*(1-fr)+uOf(a,(alt?.575-.08*sm(45,-45,sd*esp):.55)-tip)*fr;
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(85,45,u/D);
      const aa=alt?a-lean*D*fr*Math.pow(sm(.55,1,t),1.3):a,q=at(aa,u,0),r=rnd(aa,u,0),w=.55*top,p=q.clone().lerp(r,w);
      const flow=Math.atan2(q.x-c.x+(alt?esp*S*.45:0),(q.z-c.z)+S*.9),g=Math.pow(Math.abs(Math.sin(flow*9+Math.sin(t*3)*.6)),.5);
      const th=(.05+.025*top+.018*(g-.6))*(1-.6*sm(.92,1,t));p.addScaledVector(dir(aa,u),th*S+(alt?(.025*top+bulge*sm(.35,.75,t)*(1-.5*sm(.93,1,t)))*S*fr:0));
      P.push(p.x,p.y,p.z);const col=shade(hair,(.84+.2*g+.14*Math.exp(-Math.pow((u/D-36)/12,2)))*(.96+h3(Math.floor(i/4),3,3)*.08)*(1+(tono-1)*fr*sm(.3,.7,t)));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
/* mullet corto: lados cortos, flequillo a un lado y la nuca más larga, con las puntas hacia fuera */
function mullet(){o.fringe=2;liso3();const na=220,nu=60,P=[],Cc=[];
  for(let i=0;i<=na;i++){const sd=112+136*i/na,a=sd*D,edge=Math.min(sd-112,248-sd),lado=sm(0,30,edge);
    const x=((sd-112)/17)%1,pico=Math.pow(Math.sin(Math.PI*x),.7),e=at(a,100*D,.03),er=Math.hypot(e.x-c.x,e.z-c.z),
      fin=e.y-S*(.14+.34*lado+.13*pico*(.6+.8*h3(Math.floor((sd-112)/17),3,1))*lado);
    for(let j=0;j<=nu;j++){const t=j/nu;let p;
      if(t<.4){const k=t/.4,u=(34+66*k)*D;p=at(a,u,.035+.075*sm(.1,.55,k)*lado)}
      else{const k=(t-.4)/.6,r=er+S*(.08*lado+.005*(1-lado)-.035*Math.sin(Math.PI*k*.7)*lado+.17*Math.pow(k,2.4)*lado),y=e.y+(fin-e.y)*k;p=V(c.x+Math.sin(a)*r,y,c.z+Math.cos(a)*r)}
      P.push(p.x,p.y,p.z);const col=shade(hair,(.9+.14*Math.pow(Math.abs(Math.sin(sd/5.5+Math.sin(t*4)*.5)),.6))*(1-.12*sm(.8,1,t)));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
/* corto normal, con raya y flequillo liso peinado hacia la derecha del jugador */
function lado(corto){const na=360,nu=100,P=[],Cc=[];
  const borde=sd=>lerpT([[-68,.2],[-50,.17],[-36,.19],[-20,.24],[-2,.3],[12,.37],[23,.46],[32,.62],[42,.53],[68,.53]],sd);
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,sd=Math.atan2(Math.sin(a),Math.cos(a))/D,fr=sm(70,52,Math.abs(sd));
    const dd=Math.abs(sd),um=corto?(dd>122?uOf(a,lerpT([[122,-.14],[135,-.28]],dd)-.2*Math.max(0,(dd-135)/45)):barber(a)*(1-fr)+uOf(a,lerpT([[-68,.46],[-50,.34],[-30,.3],[-6,.36],[14,.47],[30,.62],[46,.56],[68,.52]],Math.max(-68,Math.min(68,sd))))*fr):barber(a)*(1-fr)+uOf(a,borde(Math.max(-68,Math.min(68,sd)))+.012*Math.sin(sd/5.2))*fr;
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(82,40,u/D),raya=Math.exp(-Math.pow((sd-34)/3.5,2))*sm(8,30,u/D)*sm(80,55,u/D);
      const barrido=fr*sm(-70,-40,sd)*sm(34,14,sd)*sm(.35,.75,t);
      const q=at(a,u,0),r=rnd(a,u,0),p=q.clone().lerp(r,.55*top);
      const fase=sm(.001,1,top),flujo=(u/D+(sd-34)*.42)*fase+sd*(1-fase),g=Math.pow(Math.abs(Math.sin(flujo/10.5+Math.sin(sd/41)*.3)),.7);
      const th=(corto?(.032+.055*top+.09*fr*sm(34,8,sd)*sm(-70,-40,sd)*sm(.55,.82,t)+.018*(g-.6)*top-.026*raya):(.045+.05*top+.085*barrido+.024*(g-.6)*Math.max(top,barrido)-.045*raya))*(1-.65*sm(.9,1,t));p.addScaledVector(dir(a,u),th*S);
      P.push(p.x,p.y,p.z);const col=shade(hair,(.9+.11*g*Math.max(top,barrido)+.03*(1-top)+.16*Math.exp(-Math.pow((u/D-34)/11,2))-.28*raya)*(.97+h3(Math.floor(i/3),9,3)*.06));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
function tupe(){const na=360,nu=110,P=[],Cc=[];
  const hl=[[0,.56],[34,.57],[50,.5],[62,.3],[74,.23],[88,.15],[108,.14],[126,-.18],[150,-.47],[180,-.64]];
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,sd=Math.atan2(Math.sin(a),Math.cos(a))/D,um=uOf(a,lerpT(hl,deg(a)));
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(80,44,u/D),raya=Math.exp(-Math.pow((sd-46)/4,2))*sm(10,30,u/D)*sm(78,55,u/D);
      const lado=sm(72,26,sd)*sm(-78,12,sd),frente=sm(.22,.74,t)*(1-sm(.7,1.04,t)),alto=lado*frente*(.75+.25*sm(-16,32,sd));
      const p=at(a,u,0).lerp(rnd(a,u,0),.45*top);
      const flujo=(sd-46)*.5+(u/D)*.9*sm(0,1,top),g=Math.pow(Math.abs(Math.sin(flujo/9)),.6);
      const th=(.024+.075*top+.016*(g-.5)*top-.04*raya)*(1-.7*sm(.9,1,t));p.addScaledVector(dir(a,u),th*S);
      p.y+=S*alto*(.21+.018*(g-.5));p.z+=S*alto*.07;p.x-=S*alto*.05;
      P.push(p.x,p.y,p.z);const col=shade(hair,.88+.2*g*top+.3*alto+.14*Math.exp(-Math.pow((u/D-34)/11,2))-.3*raya+h3(Math.floor(i/3),9,3)*.05);Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu));
  patillas([63,68],[85,80],.34,-.08,(t,f)=>shade(hair,.95+h3(Math.floor(f*9),2,7)*.08),()=>1)}
/* patilla en una sola pieza: borde delantero y trasero suaves hasta meterse en la barba */
function patillas(fr,bk,y0,y1,color,alfa){const nf=30,ny=60;for(const s of[-1,1]){const P=[],Cc=[];
  for(let i=0;i<=nf;i++){const f=i/nf;for(let j=0;j<=ny;j++){const t=j/ny,af=fr[0]+(fr[1]-fr[0])*sm(0,1,t),ab=bk[0]+(bk[1]-bk[0])*sm(0,1,t),a=s*(af+(ab-af)*f)*D,u=uOf(a,y0+(y1-y0)*t),
      p=at(a,u,.018+.022*Math.sin(Math.PI*f)*(1-sm(.6,1,t)));P.push(p.x,p.y,p.z);const c_=color(t,f);Cc.push(c_.r,c_.g,c_.b,alfa(t,f))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,4));g.setIndex(quads(nf,ny));g.computeVertexNormals();
  const m=vmat();m.transparent=true;m.depthWrite=false;add(new T.Mesh(g,m)).renderOrder=2}}
/* rapado macizo, liso como el pelo de KayKit (no es un buzz) */
function rape(){const na=360,nu=90,P=[],Cc=[];
  const hl=[[0,.43],[38,.43],[52,.4],[64,.28],[74,.23],[88,.16],[108,.13],[126,-.22],[150,-.4],[180,-.43]];
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,um=uOf(a,lerpT(hl,deg(a)));
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(74,44,u/D);
      const p=at(a,u,0).lerp(rnd(a,u,0),.3*top);const sd=Math.atan2(Math.sin(a),Math.cos(a))/D,g=Math.abs(Math.sin((sd+(u/D)*.55*top)/11));p.addScaledVector(dir(a,u),(.02+.04*(1-sm(.9,1,t))+.038*top+.02*(Math.pow(g,.6)-.5)*sm(0,.2,t)*(1-sm(.85,1,t)))*S);
      P.push(p.x,p.y,p.z);const col=shade(hair,.92+.24*g+.22*top+.3*Math.exp(-Math.pow((u/D-34)/11,2)));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu));
  patillas([62,63],[85,78],.34,-.56,(t,f)=>shade(hair,1.02+h3(Math.floor(f*7),3,1)*.14).lerp(C(o.stubble||hair).lerp(C(SKINS[o.skin]),.3),.7*sm(.35,.9,t)),(t,f)=>1-sm(.42,1,t+(h3(Math.floor(f*14),5,2)-.5)*.16))}
function lineaPedro(d){if(d<=40)return .6;if(d<=78){const t=(d-40)/38;return .6-.66*t*t*(3-2*t)}return d<=108?lerpT([[78,-.06],[90,.03],[98,.02],[108,-.05]],d):-.05-.55*Math.sin((d-108)/72*Math.PI/2)}
/* Nico y Medina: una misma base de melena (línea de nacimiento, volumen, raya, ondas y mechones) */
function melena(q){const na=360,nu=130,P=[],Cc=[];
  for(let i=0;i<=na;i++){const a=i/na*Math.PI*2,sd=Math.atan2(Math.sin(a),Math.cos(a))/D,d=Math.abs(sd);
    /* por detrás se funden los dos lados para que no quede costura */
    const k=.5*sm(135,180,d),sd2=sd-360*(sd<0?-1:1),um=uOf(a,q.linea(sd,d)*(1-k)+(k?q.linea(sd2,d)*k:0));
    for(let j=0;j<=nu;j++){const t=j/nu,u=Math.max(.001,um*t),top=sm(84,40,u/D);
      const p=at(a,u,0).lerp(rnd(a,u,0),Math.max((q.redondo??.45)*top,(q.atras||0)*sm(75,135,d))),r=q.forma(sd,d,u/D,t,top);if(k){const r2=q.forma(sd2,d,u/D,t,top);for(const n in r)r[n]=r[n]*(1-k)+r2[n]*k}
      p.addScaledVector(dir(a,u),r.th*(1-.72*sm(.9,1,t))*S);if(r.y)p.y+=r.y*S;if(r.z)p.z+=r.z*S;
      P.push(p.x,p.y,p.z);const col=shade(hair,r.luz*(q.liso?1:.97+h3(Math.floor(i/3),5,8)*.06));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
const onda=(x,y)=>Math.sin(x+1.6*Math.sin(y*.9))*Math.sin(y+1.4*Math.sin(x*.7));
/* Nico A: ondas largas con volumen arriba y la nuca más larga */
function nicoA(vol){melena({linea:(sd,d)=>d<=108?lerpT([[0,.56],[34,.53],[55,.4],[70,.08],[82,.06],[92,.18],[108,.06]],d)+(d<50?.035*Math.sin(sd/6):0):lerpT([[108,.06],[125,-.3],[145,-.6],[180,-.72]],d)+.05*Math.sin(sd/5.5),
  forma:(sd,d,u,t,top)=>{const w=onda(sd/11+u/19,u/8.5),g=Math.abs(Math.sin((u+9*Math.sin(sd/13))/8));
    const alza=vol?sm(82,34,d)*sm(.18,.66,t)*(1-sm(.68,1.04,t)):0;
    return{th:.04+.13*top+.045*w*(.35+.65*top)+.015*g+.05*sm(130,165,d)*sm(.6,.9,t)+.105*alza,y:.06*sm(55,20,d)*sm(.45,.8,t)*(1-sm(.82,1,t))+.095*alza,luz:.86+.22*(w*.5+.5)+.12*g*top+.14*Math.exp(-Math.pow((u-32)/12,2))}}})}
/* Nico B: onda más rizada, en mechones gordos */
function nicoB(){melena({linea:(sd,d)=>d<=108?lerpT([[0,.5],[34,.5],[55,.38],[70,.1],[82,.08],[92,.2],[108,.08]],d)+(d<55?.05*Math.sin(sd/4.2):0):lerpT([[108,.08],[125,-.28],[145,-.55],[180,-.66]],d)+.07*Math.sin(sd/4.5),
  forma:(sd,d,u,t,top)=>{const k=Math.abs(onda(sd/7.5+u/13,u/6.5)),b=Math.pow(k,.5);
    return{th:.035+.12*top+.085*(b-.35)*(.4+.6*top),luz:.74+.46*b+.08*top}}})}
/* Medina A: melena media con la raya casi en medio, cayendo a los lados */
function medinaA(){const raya=7;melena({redondo:.4,linea:(sd,d)=>{const x=sd-raya,ax=Math.abs(x);
    if(d<58)return lerpT([[0,.86],[5,.78],[16,.6],[30,.5],[46,.34],[58,.16]],Math.min(58,ax))+.028*Math.sin(ax/3.4)*sm(12,26,ax);
    return lerpT([[58,.16],[76,-.02],[92,.04],[110,-.22],[140,-.5],[180,-.56]],d)+.045*Math.sin(sd/5)},
  forma:(sd,d,u,t,top)=>{const x=sd-raya,ax=Math.abs(x),ray=Math.exp(-Math.pow(x/3.2,2))*sm(80,55,u)*sm(95,40,d),cort=sm(62,22,ax)*sm(.4,.72,t)*(1-sm(.8,1,t)),g=Math.pow(Math.abs(Math.sin((ax*.55+u*.32+4*Math.sin(u/17))/5.6)),.6);
    return{th:.045+.075*top+.075*cort+.022*(g-.6)-.07*ray+.04*sm(70,110,d)*sm(.6,.9,t),y:.05*cort,luz:.84+.24*g+.18*Math.exp(-Math.pow((u-36)/12,2))-.3*ray}}})}
/* Medina B: más echado hacia atrás, raya marcada a un lado y las puntas hacia fuera */
function medinaB(){const raya=24;melena({redondo:.4,linea:(sd,d)=>{if(d<60)return lerpT([[-60,.3],[-42,.44],[-20,.58],[4,.66],[24,.76],[40,.54],[60,.24]],sd);
    return lerpT([[60,sd<0?.3:.24],[76,.08],[92,.1],[110,-.16],[140,-.46],[180,-.54]],d)+.05*Math.sin(sd/4.6)},
  forma:(sd,d,u,t,top)=>{const x=sd-raya,ray=Math.exp(-Math.pow(x/3.2,2))*sm(80,55,u)*sm(95,40,d),alto=sm(30,-5,x)*sm(-70,-30,x)*sm(.25,.66,t)*(1-sm(.7,1,t)),g=Math.pow(Math.abs(Math.sin((u*.62+x*.3+3*Math.sin(x/15))/5.8)),.6),puntas=sm(65,100,d)*sm(.72,.9,t)*(1-sm(.92,1,t));
    return{th:.04+.07*top+.022*(g-.6)-.06*ray+.09*puntas,y:.15*alto,z:-.02*alto,luz:.84+.24*g+.16*Math.exp(-Math.pow((u-34)/12,2))+.12*alto-.3*ray}}})}
/* Medina: corte libro corto. C, raya en medio y dos alas cortas hacia atrás; D, raya a un lado y más revuelto */
function libro(v){const raya=v?15:3;melena({redondo:.4,linea:(sd,d)=>{const x=sd-raya,ax=Math.abs(x),corto=v&&x>0;
    if(d<62)return lerpT([[0,.82],[6,.74],[16,corto?.6:.52],[28,corto?.56:.47],[40,.55],[52,.42],[62,.34]],Math.min(62,ax))+(v?.03*Math.sin(x/3.6)*sm(10,24,ax)*sm(52,34,ax):0);
    return lerpT([[62,.34],[74,.12],[82,.1],[92,.2],[108,.12],[130,-.22],[155,-.4],[180,-.46]],d)},
  forma:(sd,d,u,t,top)=>{const x=sd-raya,ax=Math.abs(x),ray=Math.exp(-Math.pow(x/3,2))*sm(78,52,u)*sm(90,40,d),lado=v?(x<0?1.25:.7):1,
    ala=sm(1,15,ax)*sm(54,24,ax)*sm(.28,.68,t)*(1-sm(.72,1.02,t))*lado,g=Math.pow(Math.abs(Math.sin((ax*.5-u*.34+(v?3.5:1.5)*Math.sin(u/13+x/23))/(v?4.6:5.6))),.6);
    return{th:.032+.062*top+.055*ala+(v?.034:.02)*(g-.6)*(.4+.6*top)-.06*ray,y:.085*ala,z:-.012*ala,luz:.84+.24*g+.16*Math.exp(-Math.pow((u-34)/12,2))+.1*ala-.32*ray}}})}
/* Medina E: libro peinado a mechones. Base lisa y, encima, dos tapas de libro cuyos mechones nacen todos en la línea de la raya */
function mechon(pts,W,H,tono,punta,ini){const cv=new T.CatmullRomCurve3(pts.map(([sd,y,off])=>{const a=sd*D;return at(a,uOf(a,y),off)}),false,'catmullrom',.5),n=72,m=30,P=[],Cc=[];
  for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t),tg=cv.getTangent(t),nor=p.clone().sub(c).normalize(),lat=tg.clone().cross(nor).normalize(),up=lat.clone().cross(tg).normalize();
    const f=(.42+.58*Math.sin(Math.PI*Math.min(1,.08+t*.9)))*(1-(punta||.66)*sm(.66,1,t))*Math.sqrt(Math.max(.012,1-Math.pow(sm(.86,1,t),2)))*((ini??.04)+(1-(ini??.04))*sm(0,ini?.22:.34,t));
    for(let j=0;j<=m;j++){const g=j/m*Math.PI*2,x=Math.cos(g),y=Math.sin(g),surco=y>0?.045*(Math.pow(Math.abs(Math.sin(x*4.2+t*1.6)),.5)-.6):0;
      const q=p.clone().addScaledVector(lat,x*W*1.16*f*S).addScaledVector(up,((y*(1+surco)-.3*x*x)*H*.76*f-.06*(1-sm(0,.3,t)))*S);P.push(q.x,q.y,q.z);
      const col=shade(hair,(1+(tono-1)*.55)*(.94+(y>0?.7*surco:-.05)+.13*Math.exp(-Math.pow((t-.3)/.17,2))*Math.max(0,y)));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(n,m))}
function libroE(){const raya=9;
  melena({redondo:.35,liso:1,atras:.45,linea:(sd,d)=>d<=62?lerpT([[-62,.3],[-46,.44],[-28,.48],[9,.55],[30,.49],[46,.44],[62,.3]],sd):d<=86?lerpT([[62,.3],[86,-.04]],d):-.04-.56*Math.pow((d-86)/94,1.15),
    forma:(sd,d,u,t,top)=>({th:.05+.065*top,luz:.96})});
  /* todos los mechones nacen en la raya, bajan hacia la frente y se repeinan hacia atrás */
  for(const s of[-1,1]){const k=s<0?1.08:.95, P=(dx,y,off)=>[raya+s*dx,y,off];
    /* de atrás a delante: cada mechón tapa el nacimiento del siguiente y acaba en punta */
    /* los tres arrancan en la raya (se cruzan un pelín con el otro lado para que no quede hueco) */
    mechon([P(-4,.83,.03),P(2,.89,.09*k),P(14,.95,.13*k),P(34,.87,.14*k),P(54,.7,.13),P(73,.54,.11),P(92,.38,.07)],.15,.066*k,1.04,.8,.85);
    mechon([P(-4,.69,.035),P(2,.76,.11*k),P(12,.85,.155*k),P(28,.77,.18*k),P(44,.61,.17*k),P(60,.46,.13),P(76,.34,.08)],.165,.08*k,.94,.8,.85);
    mechon([P(-3,.575,-.01),P(3,.62,.075*k),P(11,.65,.14*k),P(23,.625,.2*k),P(36,.51,.2*k),P(47,.37,.165),P(55,.21,.085)],.23,.113*k,1.12,.8,.55);
  }}
const styles={
 libroE(){libroE()},
 libroC(){libro(false)},libroD(){libro(true)},
 nicoA(){nicoA()},nicoA2(){nicoA(true)},nicoB(){nicoB()},medinaA(){medinaA()},medinaB(){medinaB()},
 rape(){rape()},
 tupe(){tupe()},
 lado(){lado()},ladocorto(){lado(true)},
 mullet(){mullet()},
 aitana(){aitana()},liso3(){liso3()},
 buzz2(){buzz2()},buzzbajo(){buzz2(true)},buzzliso(){buzz2(false,true)},buzzpedro(){buzz2(false,true,true)},buzzcuad(){buzz2(false,true,true,true)},afroS2(){afro2(false)},afroB2(){afro2(true)},flequillo2(){flequillo2()},liso2(){longHair(false)},ondulado(){longHair(true)},
 buzz(){shell(line,(a,u,t)=>.035*(1-sm(.93,1,t)),(a,u,t)=>shade(hair,.9+nz(a*9,u*9)*.3))},
 rapado(){const skin=C(SKINS[o.skin]);shell(line,(a,u,t)=>.014*(1-sm(.93,1,t)),(a,u,t)=>{const top=sm(62,30,u/D);return skin.clone().lerp(C(hair),.42+.4*top+nz(a*30,u*30)*.16-.3*sm(.85,1,t))})},
 afro(big){const k=big?.34:.13,r=big?.15:.085;shell(line,(a,u,t)=>k*(1-sm(.75,1,t)*.85),()=>shade(hair,.95),96,32);
   const N=big?620:520;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,u=Math.acos(y),a=i*2.39996,um=line(a);if(u>um-(big?.02:.03))continue;const t=u/um;ball(at(a,u,k*(1-sm(.75,1,t)*.85)),S*r*(.8+nz(i,1)*.45),shade(hair,.85+nz(i,2)*.35))}},
 rizado(){shell(line,()=>.07,()=>shade(hair,.95));let i=0;
   for(let ring=0;ring<15;ring++){const y=c.y+S*(.92-ring*.135);for(let n=0;n<34;n++,i++){const a=(n+(ring%2)*.5)/34*Math.PI*2,d=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/D;
       const dy=(y-c.y)/S;if(d<52&&dy<.55)continue;if(d<78&&dy<.05&&dy>-2)continue;const u=Math.acos(Math.max(-1,Math.min(1,dy*.95)));let p;
       if(dy>-.05)p=at(a,u,.13);else{const e=at(a,92*D,.13),rr=Math.hypot(e.x-c.x,e.z-c.z)*(1+Math.max(0,-dy-.3)*.12);p=V(c.x+Math.sin(a)*rr,y,c.z+Math.cos(a)*rr)}
       p.x+=(nz(i,4)-.5)*S*.07;p.y+=(nz(i,5)-.5)*S*.07;ball(p,S*(.105+nz(i,6)*.05),shade(hair,.82+nz(i,8)*.4))}}},
 cresta(){const skin=C(SKINS[o.skin]);shell(line,(a,u,t)=>.012*(1-sm(.93,1,t)),(a,u,t)=>skin.clone().lerp(C('#2a1c16'),.45+nz(a*30,u*30)*.15));
   const pts=[];for(let u=50;u>=4;u-=9)pts.push([0,u]);for(let u=5;u<=112;u+=9)pts.push([Math.PI,u]);
   pts.forEach(([a,u],i)=>{const t=i/(pts.length-1),len=S*(.3+.34*Math.sin(Math.PI*(t*.85+.08)));for(const s of[-1,0,1]){const p=at(a,u*D,-.02),n=dir(a,u*D);p.x+=s*S*.07;
     const g=new T.ConeGeometry(S*(s?.07:.1),len*(s?.75:1),7);g.translate(0,len*(s?.75:1)/2,0);g.scale(.7,1,1);const m=add(new T.Mesh(g,mat(shade(hair,s?.85:1.05))));m.position.copy(p);
     m.quaternion.setFromUnitVectors(V(0,1,0),n.add(V(s*.22,.05,0)).normalize())}})},
 flequilloChica(){shell(a=>Math.min(line(a),80*D),()=>.085,(a)=>lock(a/6.283*3));
   drape(52*D,308*D,38,-1.75,.1,k=>lock(k*2),.1,.06);
   /* flequillo abierto en cortina, hasta las cejas */
   shell(a=>{const d=Math.atan2(Math.sin(a),Math.cos(a))/D;return(62+18*sm(0,48,Math.abs(d))-6*(1-sm(0,9,Math.abs(d)))+nz(Math.floor(d/6),2)*6)*D},(a,u,t)=>.12-.035*t,(a,u,t)=>lock(a*1.6+t*.02),60,20,-58*D,58*D)},
 mechasNuca(){shell(a=>Math.min(line(a),84*D),()=>.085,(a)=>lock(a/6.283*3));
   drape(100*D,260*D,40,-1.9,.055,k=>shade(o.tint||'#ff4fa3',.9+nz(Math.floor(k*30),3)*.25),.05,.05); // capa de abajo, teñida
   drape(54*D,306*D,36,-1.02,.115,k=>lock(k*2),.17,.08); // capa de arriba, morena: el color asoma por debajo
   shell(a=>{const d=Math.atan2(Math.sin(a),Math.cos(a))/D;return(46+34*sm(4,50,Math.abs(d)))*D},(a,u,t)=>.11-.03*t,(a)=>lock(a*1.6),60,20,-56*D,56*D)},
 flequilloChico(){shell(a=>Math.min(line(a),100*D),(a,u,t)=>(.05+.09*sm(75,20,u/D))*(1-sm(.9,1,t)*.7),(a)=>lock(a/6.283*4));
   for(let i=0;i<13;i++){const a=(-48+i*8)*D,from=at(a,28*D,.13),to=at(a+6*D,(60+nz(i,1)*7)*D,.075),mid=at(a+2*D,45*D,.19);
     const cv=new T.QuadraticBezierCurve3(from,mid,to),g=new T.TubeGeometry(cv,14,1,7,false),P=g.attributes.position;
     for(let s=0;s<=14;s++){const t=s/14,p=cv.getPointAt(t),r=S*.1*(1-t*.94);for(let j=0;j<=7;j++){const k=s*8+j,v=V(P.getX(k),P.getY(k),P.getZ(k)).sub(p).multiplyScalar(r).add(p);P.setXYZ(k,v.x,v.y,v.z)}}
     g.computeVertexNormals();add(new T.Mesh(g,mat(lock(i/13))))}}
};
if(o.hair==='afroS')styles.afro(false);else if(o.hair==='afroB')styles.afro(true);else if(o.hair)styles[o.hair]();
/* barbas */
const eyes=W(parts.e[0]),noseP=W(parts.nose[1]),nb=new T.Box3().setFromPoints(noseP),eyeY=eyes.reduce((s,p)=>s+p.y,0)/eyes.length;
/* perilla de chivo: solo en la barbilla y colgando */
function chivo(){const y0=(nb.min.y-c.y)/S,na=90,nu=80,P=[],Cc=[],A=29,top=y0-.17,skin=C(SKINS[o.skin]);
  for(let i=0;i<=na;i++){const x=-1+2*i/na,a=x*A*D,w=Math.sqrt(Math.max(0,1-x*x)),u0=uOf(a,top-.24*x*x),u1=u0+Math.max(0,160*D-u0)*(.25+.75*w);
    for(let j=0;j<=nu;j++){const t=j/nu,u=u0+(u1-u0)*t,edge=sm(0,.4,t)*sm(0,.14,1-t)*sm(0,.5,1-Math.abs(x));
      const clump=Math.pow(Math.abs(Math.sin(a*17+Math.sin(t*6)*.6)),.5),hang=Math.pow(Math.sin(Math.PI*sm(.3,1,t)),1.2)*Math.pow(w,2);
      const p=at(a,u,-.012+edge*(.062+.05*Math.sin(Math.PI*t)+.026*(clump-.5)));p.y-=S*.18*hang;p.x=c.x+(p.x-c.x)*(1-.2*hang);P.push(p.x,p.y,p.z);
      const col=shade(hair,.8+.28*clump*edge+nz(i>>1,j>>3)*.1);col.lerp(skin,.55*(1-sm(0,.16,Math.min(t*(1-.3*nz(i,7)),(1-Math.abs(x))*.6))));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(na,nu))}
if(o.beard){const P=[],N=[],Cc=[],to=C(hair);let m=0,n=0;for(const t of parts.f[1])for(const col of t.c){m+=col[0]*.3+col[1]*.59+col[2]*.11;n++}m/=n||1;
  const tris=[];if(o.beard<1){const M=6;for(const t of parts.f[1]){const w=(i,j)=>[1-(i+j)/M,i/M,j/M];
    const mk=(...ws)=>{const p=[],col=[];for(const q of ws){for(let d=0;d<3;d++)p.push(t.p[d]*q[0]+t.p[3+d]*q[1]+t.p[6+d]*q[2]);col.push([0,1,2].map(d=>t.c[0][d]*q[0]+t.c[1][d]*q[1]+t.c[2][d]*q[2]))}tris.push({p,n:t.n,c:col})};
    for(let i=0;i<M;i++)for(let j=0;j<M-i;j++){mk(w(i,j),w(i+1,j),w(i,j+1));if(j<M-i-1)mk(w(i+1,j),w(i+1,j+1),w(i,j+1))}}}else tris.push(...parts.f[1]);
  for(const t of tris){const vs=W([t]);vs.forEach((p,i)=>{if(o.beard<1){const d=p.clone().sub(c),len=d.length();d.normalize();ray.set(c.clone().addScaledVector(d,3),d.clone().negate());const h=[];skull.raycast(ray,h);h.sort((x,y)=>x.distance-y.distance);
          if(h.length){const sk=3-h[0].distance+S*(.006+.05*o.beard);if(len>sk)p.copy(c).addScaledVector(d,sk+(len-sk)*o.beard)}else p.copy(c).addScaledVector(d,len*(.9+.1*o.beard))}
        P.push(p.x,p.y,p.z);const col=t.c[i],k=Math.max(.65,Math.min(1.35,(col[0]*.3+col[1]*.59+col[2]*.11)/(m||1)));Cc.push(Math.min(1,to.r*k),Math.min(1,to.g*k),Math.min(1,to.b*k))})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.computeVertexNormals();add(new T.Mesh(g,vmat()))}
if(o.goatee===1)chivo();
if(o.goatee===2){const y0=(nb.min.y-c.y)/S,skin=C(SKINS[o.skin]),u0=uOf(0,y0-.14),u1=Math.max(u0+24*D,138*D),uc=(u0+u1)/2,uh=(u1-u0)/2,na=160,nr=50,P=[],Cc=[];
  window.__u=[u0/D,u1/D];
  for(let j=0;j<=nr;j++){const r=j/nr;for(let i=0;i<=na;i++){const f=i/na*Math.PI*2,u=uc+Math.sin(f)*r*uh,a=Math.cos(f)*r*20*D/Math.max(.55,Math.sin(u));
      const dome=Math.pow(Math.max(0,1-r*r),.55),x=a*14,y=u*14,curl=Math.abs(Math.sin(x*1.3+Math.sin(y*1.7))*Math.sin(y*1.3+Math.sin(x*1.9)));
      const p=at(a,u,-.016+.15*dome+.022*(curl-.4)*Math.min(1,dome*2));P.push(p.x,p.y,p.z);
      const col=shade(hair,.8+.26*curl+nz(i>>1,j>>1)*.1);col.lerp(skin,.45*sm(.86,1,r+(nz(i,3)-.5)*.1));Cc.push(col.r,col.g,col.b)}}
  mesh(P,Cc,quads(nr,na))}

/* boca: una sonrisa con color, apoyada en la piel */
if(o.mouth){const y0=(nb.min.y-c.y)/S,pt=x=>at(x*17*D,uOf(x*17*D,y0-.085+.055*x*x),.026);
  const p0=pt(-1),p1=pt(1),pm=pt(0),mid=pm.clone().multiplyScalar(2).sub(p0.clone().add(p1).multiplyScalar(.5));
  const cv=new T.QuadraticBezierCurve3(p0,mid,p1),g=new T.TubeGeometry(cv,40,S*.02,8,false),P=g.attributes.position;
  for(let k=0;k<=40;k++){const t=k/40,p=cv.getPointAt(t),r=.35+.65*Math.sin(Math.PI*(.06+.88*t));for(let j=0;j<=8;j++){const n=k*9+j,v=V(P.getX(n),P.getY(n),P.getZ(n)).sub(p).multiplyScalar(r).add(p);P.setXYZ(n,v.x,v.y,v.z)}}
  g.computeVertexNormals();add(new T.Mesh(g,mat(C('#97463d'))))}
/* barba afeitada: sombra y puntitos del color elegido, fundidos con la piel */
if(o.stubble){const y0=(nb.min.y-c.y)/S,na=220,nu=150,A=o.perfil?82:o.join?83:o.suave?80:72,P=[],UV=[],Al=[],XY=[];
  const top=d=>lerpT([[0,y0],[12,y0+.055],[25,y0+.045],[35,y0-.05],[44,y0-.07],[56,y0-.005],[58,y0+.12],[63,y0+.48],[67,y0+.68],[72,y0+.68]],d);
  for(let i=0;i<=na;i++){const x=-1+2*i/na,a=x*A*D,d=Math.abs(x*A),u0=uOf(a,o.perfil?lerpT([[0,y0+.02],[12,y0+.065],[25,y0+.05],[36,y0+.0],[48,y0+.07],[62,y0+.27],[74,y0+(o.oreja||.46)],[82,y0+(o.oreja||.46)]],d):o.suave?top(d)+(y0+.74-top(d))*sm(60,72,d):o.join?top(d)+(y0+1.02-top(d))*sm(58,70,d):top(d)),u1=Math.max(u0+4*D,(o.join?163-20*sm(20,80,d):158-26*sm(20,80,d))*D);
    for(let j=0;j<=nu;j++){const t=j/nu,u=u0+(u1-u0)*t,p=at(a,u,.013),yy=(p.y-c.y)/S;P.push(p.x,p.y,p.z);UV.push(i/na,1-j/nu);
      XY.push([x*A,yy]);
      const dens=Math.min(1,.72+.28*Math.max(sm(34,12,d),sm(68,80,d)));Al.push(o.perfil?sm(0,.1,1-t)*sm(0,.01,1-Math.abs(x)):sm(0,o.suave?.1+.14*sm(55,70,d):.1,t)*sm(0,.14,1-t)*sm(0,o.join?.05:.09,1-Math.abs(x))*(o.join?Math.min(1,dens+.3*sm(60,68,d)):dens))}}
  const W2=1024,H2=640,cv=document.createElement('canvas');cv.width=W2;cv.height=H2;const q=cv.getContext('2d'),img=q.createImageData(W2,H2),base=C(o.stubble).lerp(C('#8a4a38'),.1),rgb=[base.r,base.g,base.b].map(v=>Math.round(v*255));
  const at2=(i,j)=>Al[i*(nu+1)+j],mask=(px,py)=>{const fi=px/(W2-1)*na,fj=py/(H2-1)*nu,i=Math.min(na-1,fi|0),j=Math.min(nu-1,fj|0),u=fi-i,v=fj-j;
    return at2(i,j)*(1-u)*(1-v)+at2(i+1,j)*u*(1-v)+at2(i,j+1)*(1-u)*v+at2(i+1,j+1)*u*v};
  for(let py=0;py<H2;py++)for(let px=0;px<W2;px++){const k=(py*W2+px)*4;img.data[k]=rgb[0];img.data[k+1]=rgb[1];img.data[k+2]=rgb[2];img.data[k+3]=Math.round(255*mask(px,py)*(o.perfil?.7:.6))} // sombra pareja
  q.putImageData(img,0,0);
  /* pelitos cortos encima, repartidos sin rejilla */
  const tono=f=>'rgb('+rgb.map(v=>Math.round(v*f)).join(',')+')';q.lineCap='round';
  for(let n=0;n<15000;n++){const px=h3(n,1,3)*(W2-1),py=h3(n,2,5)*(H2-1),m=mask(px,py);if(m<.06)continue;
    q.globalAlpha=Math.min(1,m*(.55+h3(n,3,9)*.45));q.strokeStyle=tono(o.suave?(h3(n,4,2)>.8?1.12:.84):(h3(n,4,2)>.8?1.3:.68));q.lineWidth=1.8+h3(n,5,4)*1.2;
    q.beginPath();q.moveTo(px,py);q.lineTo(px+(h3(n,6,8)-.5)*2.5,py+2+h3(n,7,1)*3);q.stroke()}
  q.globalAlpha=1;
  { /* la boca de KayKit se recorta píxel a píxel, al final, para que el borde salga limpio */
    const out=q.getImageData(0,0,W2,H2),d=out.data;
    for(let py=0;py<H2;py++)for(let px=0;px<W2;px++){const fi=px/(W2-1)*na,fj=py/(H2-1)*nu,i=Math.min(na-1,fi|0),j=Math.min(nu-1,fj|0),u=fi-i,v=fj-j;
      const mix=k=>{const g=(p,r)=>XY[p*(nu+1)+r][k];return g(i,j)*(1-u)*(1-v)+g(i+1,j)*u*(1-v)+g(i,j+1)*(1-u)*v+g(i+1,j+1)*u*v};
      const mx=mix(0)/24.5,yy=mix(1);if(Math.abs(mx)>=1.08)continue;const half=.029*Math.max(0,1-mx*mx)+.006,m=Math.abs(yy-(y0-.082+.066*mx*mx))/half;
      const keep=Math.max(sm(.98,1.34,m),sm(.94,1.08,Math.abs(mx)));d[(py*W2+px)*4+3]*=keep}
    q.putImageData(out,0,0)}
const tex=new T.CanvasTexture(cv);tex.anisotropy=8;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(quads(na,nu));g.computeVertexNormals();
  add(new T.Mesh(g,new T.MeshToonMaterial({map:tex,transparent:true,depthWrite:false,gradientMap:ramp,side:T.DoubleSide})))}
/* aros como los de Odín: en las dos orejas o solo en la izquierda del jugador */
if(o.rings){const list=o.rings==='izq'?parts.ring.filter(t=>t.p[0]>0):parts.ring,P=W(list),Cc=[];for(const t of list)for(const col of t.c)Cc.push(...col);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.computeVertexNormals();add(new T.Mesh(g,vmat()))}
/* ojos: se quitan los de serie y se ponen otros en el mismo sitio */
if(o.eyes){const L=eyes.filter(p=>p.x<c.x),Rr=eyes.filter(p=>p.x>c.x),INK=new T.MeshBasicMaterial({color:0x17100e});
  for(const[list,s]of[[L,-1],[Rr,1]]){const b=new T.Box3().setFromPoints(list),e=b.getCenter(V(0,0,0)),w=(b.max.x-b.min.x)/2,h=(b.max.y-b.min.y)/2;e.z=b.max.z;
    const oval=(sx,sy,dy=0,rot=0)=>{const m=add(new T.Mesh(new T.SphereGeometry(1,24,18),INK));m.scale.set(w*sx,h*sy,w*.45);m.position.set(e.x,e.y+dy*h,e.z-w*.3);m.rotation.z=rot*s;return m};
    const arc=(up,wide=1.15)=>{const cv=new T.QuadraticBezierCurve3(V(e.x-w*wide,e.y-up*h*.3,e.z-w*.45),V(e.x,e.y+up*h*.9,e.z+w*.02),V(e.x+w*wide,e.y-up*h*.3,e.z-w*.45));add(new T.Mesh(new T.TubeGeometry(cv,20,w*.24,8,false),INK))};
    const lid=(tilt,dy)=>{const m=add(new T.Mesh(new T.BoxGeometry(w*2.7,h*.95,w*.5),mat(C(SKINS[o.skin]))));m.position.set(e.x,e.y+h*dy,e.z+w*.02);m.rotation.z=tilt*s;
      const l=add(new T.Mesh(new T.BoxGeometry(w*2.4,h*.17,w*.35),INK));l.position.set(e.x+Math.sin(tilt*s)*h*.47,e.y+h*(dy-.47),e.z+w*.14);l.rotation.z=tilt*s};
    if(o.eyes==='felices')arc(1);
    if(o.eyes==='cerrados')arc(-.7);
    if(o.eyes==='decididos'){oval(1,1);lid(.38,1.02)}
    if(o.eyes==='cansados'){oval(1,1);lid(0,.62)}
    if(o.eyes==='rasgados')oval(1.3,.52,0,.22);
    if(o.eyes==='grandes')oval(1.32,1.22);
    if(o.eyes==='grandesA')oval(1.16,1.3);
    if(o.eyes==='grandesB'){oval(1.34,1.34)}
    if(o.eyes==='grandesC'){oval(1.2,1.24);const cv=new T.QuadraticBezierCurve3(V(e.x-w*1.25,e.y+h*.75,e.z-w*.1),V(e.x,e.y+h*1.6,e.z+w*.12),V(e.x+w*1.25,e.y+h*.75,e.z-w*.1));add(new T.Mesh(new T.TubeGeometry(cv,20,w*.17,8,false),INK))}
    if(o.eyes==='guino'){s<0?oval(1,1):arc(1)}}}
/* septum */
if(o.septum){const col=new T.Color(.55,.6,.62),m=add(new T.Mesh(new T.TorusGeometry(S*.058,S*.015,10,24,Math.PI*1.45),mat(col,{emissive:0x333a40})));
  m.rotation.z=Math.PI*.775;m.position.set(c.x,nb.min.y+S*(o.septumIn?.04:.012),nb.max.z-S*(o.septumIn?.075:.05))}
G.updateMatrixWorld(true);bones.head.attach(G);
/* manguitos de vóley: del antebrazo a la muñeca */
if(o.sleeves){for(const s of['l','r']){const a=bones['lowerarm'+s].getWorldPosition(V()),b=bones['wrist'+s].getWorldPosition(V()),d=b.clone().sub(a),len=d.length(),r=len*.34;
    const g=new T.Group(),piece=(y0,y1,r0,r1,col)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r0,(y1-y0)*len,24,1,true),mat(C(col)));m.position.y=(y0+y1)/2*len;m.frustumCulled=false;g.add(m)};
    const main=o.sleeves,trim=main==='#f4f5f7'?'#17181d':'#f4f5f7';piece(.04,1.0,r*1.12,r*.9,main);piece(.04,.14,r*1.16,r*1.14,trim);piece(.9,1.0,r*.94,r*.93,trim);
    g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.updateMatrixWorld(true);bones['lowerarm'+s].attach(g)}}
return G;
};
/* jefes del capítulo 2 (Sumu, Samu, King y Jabalí): se modelan una vez y luego se copian */
(()=>{const RUBIO='#76582c',gem={color:RUBIO,stubble:RUBIO,hair:'liso3',skin:1,baja:1},
  VAR={1:{...gem,fringe:2},2:{...gem,fringe:3,goatee:2},
    3:{color:'#44291a',hair:'tupe',skin:2,septum:1,septumIn:1,rings:'dos'},
    4:{color:'#1b1719',hair:'buzzpedro',skin:2,stubble:'#1b1719',perfil:1,rings:'izq'},
    5:{color:'#1b1719',hair:'nicoA2',skin:3},
    6:{color:'#5a3a1f',hair:'libroE',skin:1,stubble:'#5a3a1f'}},hechos={};
window.GEMELOS=(model,bones,n)=>{if(hechos[n]){bones.head.add(hechos[n].clone());return}
  const G=ESTILO(model,bones,VAR[n]);hechos[n]=G.clone()}})();
