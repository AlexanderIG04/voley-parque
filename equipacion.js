/* Volley Park · equipación del club (capítulo 2). Solo la llevan los personajes que traen look.est;
   el resto de jugadores sigue usando sportBody(), sin cambios. Se carga solo cuando hace falta. */
/* equipación del club (según las fotos de Alex). u: .75 pecho, .25 espalda */
const CABP=[[.165,.36],[.162,.42],[.163,.52],[.184,.61],[.201,.69],[.193,.755],[.153,.805],[.077,.836]];
function cabGeo(low){const g=new THREE.LatheGeometry(CABP.map(([r,y])=>new THREE.Vector2(r,y)),low?16:72,Math.PI/2,Math.PI*2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(p.getY(i)-.36)/.48);return g}
const CAB={rojo:'#d8202a',negro:'#17171c',blanco:'#f7f7f8',amarillo:'#dcbc0c'},cabTex={};let LIB=false;
let cabDosM=[];
function cabDos(brazo){const i=brazo?1:0;if(cabDosM[i])return cabDosM[i];const m=new THREE.MeshToonMaterial({gradientMap:ramp,side:THREE.DoubleSide});m.userData.cab=1;
  m.onBeforeCompile=sh=>{sh.uniforms.uR={value:new THREE.Color(CAB.rojo)};sh.uniforms.uN={value:new THREE.Color(CAB.negro)};
    sh.vertexShader='attribute vec2 aPose;varying vec2 vPose;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPose=aPose;');
    sh.fragmentShader='uniform vec3 uR;uniform vec3 uN;varying vec2 vPose;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=.485*(vPose.x-.144)-.875*(vPose.y-.753)>-.02?uN:uR;')};
  return cabDosM[i]=m}
// aPose: dónde queda cada punto con el brazo bajado, para que la costura salga recta
function cabPieza(geo,brazo){const p=geo.attributes.position,a=new Float32Array(p.count*2),c=brazo?.485:1,n=brazo?.875:0;
  for(let i=0;i<p.count;i++){const dx=Math.abs(p.getX(i))-.144,dy=p.getY(i)-.753;a[i*2]=.144+dx*c+dy*n;a[i*2+1]=.753-dx*n+dy*c}
  geo.setAttribute('aPose',new THREE.BufferAttribute(a,2));return new THREE.Mesh(geo,cabDos(brazo))}
function cabBola(x,y,z,r){const g=new THREE.SphereGeometry(r,32,24);g.translate(x,y,z);return g}
function cabTubo(a,b,ra,rb){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),g=new THREE.CylinderGeometry(rb,ra,d.length(),40,8,true);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);return g}
function cabTop(num,nom){const id=num+'_'+nom+'_'+LIB,FONDO=LIB?CAB.amarillo:CAB.negro,CIFRA=LIB?'#141416':CAB.blanco;return cabTex[id]||(cabTex[id]=texture(1024,512,(g)=>{
  const Y=y=>512*(1-(y-.36)/.48),V=1.22; // V: compensa que ahora hay más píxeles en vertical
  const poli=(col,pts)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,Y(y)):g.moveTo(x,Y(y)));g.closePath();g.fill()};
  g.fillStyle=FONDO;g.fillRect(0,0,1024,512);
  // líneas calcadas de las fotos de la camiseta real (coordenadas de la foto, sin mangas: el borde es la costura)
  const tabla=(t,v)=>{if(v<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++){const[a0,b0]=t[i-1],[a1,b1]=t[i];if(v<=a1)return b0+(b1-b0)*(v-a0)/(a1-a0)}return t[t.length-1][1]};
  const cara=(cx,alto,centro,ancho)=>([X,Yf])=>{const q=Math.max(-1,Math.min(1,(X-centro(Yf))/tabla(ancho,Yf)));return[cx+Math.asin(.82*q)/Math.asin(.82)*256,Y(alto(Yf))] /* sin aplastar los costados: líneas sin quiebros */};
  const delante=cara(768,f=>.357+(1855-f)*.479/1400,f=>765-Math.max(0,f-920)*13/935,[[455,330],[585,348],[700,357],[800,378],[920,465],[1855,572]]);
  const detras=cara(256,f=>.357+(1830-f)*.479/1300,f=>765,[[560,343],[800,380],[950,465],[1830,515]]);
  const suave=p=>{const o=[],en=i=>p[Math.max(0,Math.min(p.length-1,i))];for(let i=0;i<p.length-1;i++){const A=en(i-1),B=en(i),C=en(i+1),D=en(i+2);
    const k=Math.max(8,Math.ceil(Math.hypot(C[0]-B[0],C[1]-B[1])/8));for(let j=0;j<k;j++){const t=j/k;o.push([0,1].map(n=>{const m1=(C[n]-A[n])/6,m2=(D[n]-B[n])/6,d=C[n]-B[n],L=Math.abs(d),c=v=>Math.sign(v)===Math.sign(d)?Math.sign(v)*Math.min(Math.abs(v),L/2):0;
      const P1=B[n]+c(m1),P2=C[n]-c(m2),u=1-t;return u*u*u*B[n]+3*u*u*t*P1+3*u*t*t*P2+t*t*t*C[n]}))}}o.push(p[p.length-1]);return o};
  const forma=(col,lado,pts)=>{g.fillStyle=col;g.beginPath();pts.map(lado).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const pinta=(lado,arriba,abajo,a,b,izq,der)=>{const U=suave(arriba),L=suave(abajo);
    forma(CAB.rojo,lado,[...U,[1700,U[U.length-1][1]],[1700,200],[-200,200],[-200,U[0][1]]]);
    forma(CAB.blanco,lado,[...U,...L.slice().reverse()]);
    forma(CAB.rojo,lado,[...suave(a),...suave(b).reverse()])};
  g.save();g.beginPath();g.rect(512,0,512,512);g.clip();
  pinta(delante,[[-200,915],[285,915],[380,872],[520,800],[640,747],[760,697],[880,652],[1000,613],[1112,582],[1700,582]],
    [[-200,1035],[285,1035],[380,980],[480,905],[600,830],[750,745],[900,666],[1000,627],[1112,589],[1700,589]],
    [[372,1043],[470,1240],[580,1430],[700,1600],[800,1720],[895,1850],[910,1900]],
    [[372,1043],[470,1180],[600,1375],[720,1540],[850,1670],[1000,1765],[1155,1840],[1215,1900]]);
  g.restore();g.save();g.beginPath();g.rect(0,0,512,512);g.clip();
  pinta(detras,[[-200,647],[405,647],[560,688],[662,720],[790,763],[912,800],[1050,845],[1172,892],[1240,966],[1700,966]],
    [[-200,655],[405,655],[470,662],[612,722],[812,800],[992,882],[1112,962],[1217,1045],[1262,1078],[1700,1078]],
    [[1182,1085],[1012,1250],[772,1500],[582,1700],[457,1830],[410,1900]],
    [[1182,1085],[1072,1300],[922,1500],[762,1700],[642,1835],[600,1900]]);
  g.restore();
  g.lineJoin='round';g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
  const txt=(t,x,y,f,ancho=1,color=CAB.blanco)=>{g.save();g.translate(x,y);g.scale(ancho,V);g.font=f;g.fillStyle=color;if(LIB&&color===CIFRA){g.lineWidth=7;g.lineJoin='round';g.strokeStyle=CAB.blanco;g.strokeText(t,0,0)}g.fillText(t,0,0);g.restore()};
  const cond=px=>`900 ${px}px "Arial Narrow","Roboto Condensed",system-ui,Arial`;
  // delante: dorsal y escudo
  txt(num,768,Y(.632),cond(106),.8,CIFRA);
  const put=()=>{const w=76;g.drawImage(CREST,818,Y(.727),w,w*CREST.height/CREST.width*V);if(cabTex[id])cabTex[id].needsUpdate=true};
  if(CREST.complete&&CREST.naturalWidth)put();else CREST.addEventListener('load',put,{once:true});
  // logo del club: KBZ, balón, rematador, VOLEY en el arco, CAV y la red
  g.save();g.translate(786,Y(.562));g.scale(1,V);g.strokeStyle=CAB.blanco;g.fillStyle=CAB.blanco;
  const linea=(w,f)=>{g.lineWidth=w;g.beginPath();f();g.stroke()};
  g.font=cond(48);g.fillText('KBZ',32,24);
  linea(4,()=>g.arc(94,24,15,0,7));linea(3,()=>g.arc(83,24,15,-.85,.85));linea(3,()=>g.arc(94,40,17,4.2,5.2));
  linea(8,()=>g.arc(88,88,66,1.75,3.85)); // arco
  g.beginPath();g.arc(130,30,8,0,7);g.fill(); // rematador
  linea(6,()=>{g.moveTo(108,36);g.lineTo(124,46);g.lineTo(140,42);g.lineTo(150,24);g.lineTo(142,14)});
  linea(9,()=>{g.moveTo(126,48);g.lineTo(130,78)});
  g.font=cond(40);g.fillText('CAV',136,96);
  linea(4,()=>{g.moveTo(98,114);g.quadraticCurveTo(140,104,176,120)});
  linea(6,()=>g.arc(88,88,66,.45,1.7)); // cierre del arco
  g.lineWidth=2;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(52+i*11,126);g.lineTo(34+i*15,154);g.stroke()} // red
  for(let j=0;j<=2;j++){g.beginPath();g.moveTo(52-j*9,126+j*14);g.lineTo(118+j*3,126+j*14);g.stroke()}
  linea(2,()=>{g.moveTo(86,112);g.lineTo(86,126);g.moveTo(81,117);g.lineTo(91,117)});
  g.translate(43,88);g.rotate(-Math.PI/2+.12);g.font=cond(24);g.fillText('VOLEY',0,0);
  g.restore();
  // espalda: dorsal y KB / ZO de universidad
  g.save();g.translate(256,Y(.594));g.scale(.8,V);g.font=cond(172);g.fillStyle=CIFRA;{const m=g.measureText(num);if(LIB){g.lineWidth=10;g.lineJoin='round';g.strokeStyle=CAB.blanco;g.strokeText(num,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,0)}g.fillText(num,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,0)}g.restore();
  g.textAlign='center';g.lineJoin='round';
  for(const[t,y]of[['KB',.468],['ZO',.41]])[...t].forEach((l,i)=>{g.save();g.translate(256+(i?26:-26),Y(y));g.scale(.9,V);g.font='900 66px Rockwell,"Roboto Slab",Georgia,serif';
    g.lineWidth=7;g.strokeStyle=CAB.blanco;g.strokeText(l,0,0);g.lineWidth=2.5;g.strokeStyle=CAB.negro;g.strokeText(l,0,0);g.fillStyle=CAB.blanco;g.fillText(l,0,0);g.restore()});
}))&&cabNitida(cabTex[id])}
const cabNitida=t=>{t.anisotropy=8;return t};
let cabCad=[],cabPer={};
function cabCadera(){const i=LIB?1:0;return cabCad[i]||(cabCad[i]=texture(1024,256,(g)=>{const Y=y=>{const P=[.262,.278,.32,.39,.4];let i=0;while(i<3&&y>P[i+1])i++;return 256*(1-(i+(y-P[i])/(P[i+1]-P[i]))/4)};
  g.fillStyle=LIB?CAB.amarillo:CAB.negro;g.fillRect(0,0,1024,256);
  const poli=(col,pts)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,Y(y)):g.moveTo(x,Y(y)));g.closePath();g.fill()};
}))}
function cabPernera(k,num){const id=k+'_'+num+'_'+LIB,lib=LIB;return cabPer[id]||(cabPer[id]=texture(512,256,(g)=>{g.fillStyle=lib?CAB.amarillo:CAB.negro;g.fillRect(0,0,512,256);
   // x: 0 delante, 128 izquierda, 256 detrás, 384 derecha
  if(k>0){g.fillStyle=lib?'#141416':CAB.blanco;g.font='900 100px "Arial Narrow",system-ui,Arial';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(36,172);g.scale(.45,1.1);if(lib){g.lineWidth=12;g.lineJoin='round';g.strokeStyle=CAB.blanco;g.strokeText(num,0,0)}g.fillText(num,0,0);g.restore()}
  else{const put=()=>{g.drawImage(CREST,512-36-26,88,42,148);if(cabPer[id])cabPer[id].needsUpdate=true};
    if(CREST.complete&&CREST.naturalWidth)put();else CREST.addEventListener('load',put,{once:true})}
}))}
const telaCab=map=>new THREE.MeshToonMaterial({map,gradientMap:ramp,side:THREE.DoubleSide});
function clubBody(model,bones,c,t,low,casual,marks,ref,legs,suit,eq={}){ // legs: solo de cintura para abajo (el gorila); eq: ch chándal «Original», kt camiseta especial, kn rodilleras (1 blancas, 2 sin)
  if(legs)casual=false; // low: versión ligera para el público; marks: colores marca que luego se cambian
  const shirt=eq.kt===1&&!casual&&!legs&&!ref&&!marks&&!KITS[c].bone; // la equipación se ve en el pabellón; el chándal, en la calle
  const K=legs||{...KITS[c],...(shirt?SHIRTKIT:TEAMKIT[t])},skin=legs?legs.skin:K.bone?'#d9d3c3':model.userData.skin||skinColor(model);
  const wear=ref?{top:'#6e1426',trim:'#f1ede6',bottom:'#16244a',shoe:'#15171d',cut:'jacket'}:marks?{top:'#ff0000',bottom:'#00ff00',trim:'#0000ff',shoe:'#ffff00',cut:c%2?'hoodie':'jacket'}:K.bone?PLAIN:eq.ch===2&&!legs?SUIT:SUITS[suit]||(eq.ch===1?TRACKPRO:TRACKSUIT),track=wear===TRACKSUIT||wear===TRACKPRO;
  if(wear===SUIT)casual=true; // el traje se lleva igual en el parque que en el pabellón
  model.traverse(o=>{if(o.isMesh&&/Arm|Body|Leg|Cape|Quiver/.test(o.name))o.visible=false});
  model.updateMatrixWorld(true);
  const mats={},mat=v=>mats[v]||(mats[v]=new THREE.MeshToonMaterial({color:new THREE.Color(v),gradientMap:ramp}));
  // las piezas de un mismo hueso y color se juntan en una sola malla: muchas menos llamadas de dibujo
  const bins=new Map(),plain=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp}),keep=(bone,o)=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
    let m=o.material;
    if(!m.map&&!m.userData.cab){const c=m.color,n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));m=plain}
    const key=bone+m.uuid;if(!bins.has(key))bins.set(key,{bone,m,list:[]});bins.get(key).list.push(g)};
  const put=(bone,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.scale.set(sx,sy,sz);keep(bone,o)};
  const ball=(bone,m,x,y,z,r,sx=1,sy=1,sz=1)=>put(bone,new THREE.SphereGeometry(r,low?7:16,low?5:12),m,x,y,z,sx,sy,sz);
  const tube=(bone,m,a,b,ra,rb)=>{ // tubo de a hasta b
    const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(rb,ra,d.length(),low?7:16,1,true),mat(m));
    o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());keep(bone,o)};
  const lathe=(pts,seg=low?16:40)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg,Math.PI/2,Math.PI*2);
  const ring=(bone,m,x,y,z,r,w,along,sz=1)=>{const g=new THREE.TorusGeometry(r,w,low?4:8,low?10:24);if(along==='x')g.rotateY(Math.PI/2);else g.rotateX(Math.PI/2);put(bone,g,m,x,y,z,1,1,sz)};
  if(!legs)tube('chest',skin,[0,.8,0],[0,.9,0],.068,.064);
  const limb=(bone,col,a,b,prof)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),L=d.length(),
    o=new THREE.Mesh(new THREE.LatheGeometry(prof.map(([t,r])=>new THREE.Vector2(r,t*L)),low?10:40),mat(col));
    o.position.copy(A);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());keep(bone,o)};
  const hands=()=>{for(const[s,k]of[['l',1],['r',-1]]){ball('wrist'+s,skin,k*.622,.753,0,.072,1.12,.78,.95);ball('wrist'+s,skin,k*.617,.735,.055,.03)}};
  // zapatillas: cada pieza es un «molde» de secciones redondeadas a lo largo del pie [z, medio ancho, base, alto], suavizadas entre sí
  const smooth=(secs,sub=low?1:3)=>{const out=[],at=i=>secs[Math.max(0,Math.min(secs.length-1,i))];
    for(let i=0;i<secs.length-1;i++)for(let j=0;j<sub;j++){const t=j/sub,A=at(i-1),B=at(i),C=at(i+1),D=at(i+2);
      out.push(B.map((v,n)=>.5*(2*v+(C[n]-A[n])*t+(2*A[n]-5*v+4*C[n]-D[n])*t*t+(3*v-A[n]-3*C[n]+D[n])*t*t*t)))}
    out.push(secs[secs.length-1]);return out};
  const loft=(secs,p=.7,done)=>{const n=low?8:24,S=(done?secs:smooth(secs)).slice(),v=[],ix=[],tip=([z,,y0,y1])=>[z,1e-4,(y0+y1)/2,(y0+y1)/2]; // cerrado por delante y por detrás
    S.unshift(tip(S[0]));S.push(tip(S[S.length-1]));
    for(const[z,w,y0,y1]of S)for(let j=0;j<n;j++){const a=j/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);
      v.push(Math.sign(c)*Math.pow(Math.abs(c),p)*w,(y0+y1)/2+Math.sign(q)*Math.pow(Math.abs(q),p)*(y1-y0)/2,z)}
    for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
  // perfil bajo y fino, de zapatilla clásica de sala
  const SOLE=[[-.078,.01,.006,.018],[-.068,.046,0,.024],[-.028,.053,.001,.022],[.04,.06,0,.021],[.095,.056,0,.022],[.125,.04,.003,.027],[.137,.01,.012,.026]],
    UPPER=[[-.071,.012,.03,.064],[-.06,.043,.016,.086],[-.028,.053,.016,.09],[.008,.055,.016,.088],[.046,.056,.016,.072],[.082,.054,.016,.056],[.112,.043,.016,.047],[.13,.012,.018,.034]],
    grow=(secs,w,h)=>secs.map(([z,a,y0,y1])=>[z,a*w,y0,y0+(y1-y0)*h]);
  const FINE=smooth(UPPER,8),cut=z=>FINE.reduce((a,b)=>Math.abs(b[0]-z)<Math.abs(a[0]-z)?b:a);
  const flank=(z,y)=>{const[,w,y0,y1]=cut(z),q=Math.min(1,Math.abs((y-(y0+y1)/2)/((y1-y0)/2)));return w*Math.pow(Math.sqrt(Math.max(0,1-Math.pow(q,2/.7))),.7)}; // hasta dónde llega el empeine
  const shoes=(col,sole='#f4f4f4',acc='#2a2d36',gum,under,solo,cord)=>{const c=String(col).toLowerCase(),light=c==='#ffffff'||c.startsWith('#f'),
      trim=String(acc).toLowerCase()===c?(c==='#ffffff'?'#2a2d36':'#ffffff'):acc,mid=String(sole).toLowerCase()===c?'#dfe2e8':sole,
      seam=light?'#b4bbc7':trim,lace=cord||(light?'#9ba2b0':'#ffffff');
    for(const[s,k]of[['l',1],['r',-1]]){if(solo&&s!==solo)continue;const x=k*.116,f='foot'+s;
      const W=legs?1.44:1.18,H=legs?1:1.12,L=legs?1.29:1.11; // un punto más de volumen, sin llegar a zapatones
      const mold=(secs,m,pw,done)=>put(f,loft(secs,pw,done),m,x,0,0,W,H,L),
        panel=(z0,z1,w,h,m,far=1)=>mold(grow(FINE.filter(q=>q[0]>=z0&&q[0]<=z1),w,h).map(([z,...r])=>[z*far,...r]),m,.7,true), // calcado del empeine: bordes limpios
        line=(a,b,m,ra,rb=ra)=>{const P=[x+a[0]*W,a[1]*H,a[2]*L],Q=[x+b[0]*W,b[1]*H,b[2]*L];tube(f,m,P,Q,ra,rb);if(!low)ball(f,m,...Q,rb)}; // cordón o costura, con la punta redonda
      mold(SOLE,gum||trim,.5); // suela fina
      mold(grow(SOLE.slice(1,-1),.97,.6).map(([z,w,y0,y1])=>[z,w,y0+.0155,y1+.0155]),gum?'#f7f7f5':mid,.55); // entresuela
      mold(UPPER,col);
      if(wear===SUIT)continue; // zapato de vestir: liso, sin rayas ni cordones blancos
      panel(-.08,-.034,1.055,.68,trim,1.06); // contrafuerte del talón
      panel(.082,.14,1.05,.62,seam,1.025); // puntera reforzada
      if(!under){mold([[-.012,.008,.068,.084],[0,.03,.07,.1],[.022,.03,.07,.093],[.06,.026,.05,.071],[.078,.008,.052,.062]],col,.8); // lengüeta
      ring(f,light?'#e1e5eb':trim,x,.089*H,-.024*L,.043*W,.006,'y',1.04);} // cuello
      for(const q of[-1,1]){
        const way=new THREE.CatmullRomCurve3([[-.042,.034],[-.012,.038],[.014,.045],[.038,.054],[.062,.063]].map(([z,y])=>new THREE.Vector3(0,y,z)));
        const stripe=new THREE.CatmullRomCurve3(way.getPoints(14).map(v=>new THREE.Vector3(x+q*(flank(v.z,v.y)+.0012)*W,v.y*H,v.z*L)));
        put(f,new THREE.TubeGeometry(stripe,low?8:28,.0056,low?4:8),trim,0,0,0); // raya lateral propia, lisa y pegada
        for(const v of[stripe.points[0],stripe.points[14]])ball(f,trim,v.x,v.y,v.z,.0056);
        const eye=[[.008,.0875],[.03,.0815],[.052,.0725],[.072,.063]].map(([z,y])=>[q*.028,y,z]);
        for(let i=0;i<eye.length-1;i++)line(eye[i],eye[i+1],seam,.0036); // tira de los ojales
      }
      for(const[z0,y0,z1,y1]of[[.022,.0915,.042,.0825],[.042,.0825,.062,.073]])for(const q of[-1,1])line([-q*.026,y0,z0],[q*.026,y1,z1],lace,.0034); // cordones cruzados
      if(!under)line([-.024,.0945,.018],[.024,.0945,.018],lace,.0037);
    }};
  if(casual){ // chándal
    put('spine',lathe([wear.pro?[.174,.362]:[.163,.362],wear.pro?[.175,.42]:[.168,.42],[wear.pro?.18:.17,.52],[.19,.61],[.206,.69],[.198,.755],[.158,.805],[.078,.838]]),track||wear===SUIT||SUITS.includes(wear)?new THREE.MeshToonMaterial({map:wear===SUIT?suitTop():track?(wear.pro?proTop():trackTop()):suitTop(suit),gradientMap:ramp,side:THREE.DoubleSide}):wear.top,0,0,0,1,1,.83);
    if(!wear.pro)ring('spine',wear.trim,0,.375,0,.163,.014,'y',.83);
    if(wear===SUIT)ring('chest','#f4f5f8',0,.838,0,.074,.012,'y');else ring('chest',wear.cut==='hoodie'?wear.top:wear.trim,0,.828,0,.092,.024,'y');
    if(wear.cut==='hoodie'){ball('chest',wear.top,0,.765,-.125,.115,1.15,.85,.6);ball('spine',wear.top,0,.47,.108,.085,1.35,.72,.5);
      for(const k of[-.04,.04])tube('chest',wear.trim,[k,.79,.15],[k*1.2,.67,.175],.008,.008)}
    else if(!track&&wear!==SUIT&&!SUITS.includes(wear))for(const[y0,z0,y1,z1]of[[.39,.14,.52,.146],[.52,.146,.66,.171],[.66,.171,.755,.164],[.755,.164,.815,.11]])tube('spine',wear.trim,[0,y0,z0],[0,y1,z1],.01,.01);
    put('hips',lathe([[.02,.262],[.11,.278],[.156,.32],[.16,.39],[.15,.4]]),wear.bottom,0,0,0,1,1,.83);
    for(const[s,k]of[['l',1],['r',-1]]){
      ball('upperarm'+s,wear.top,k*.17,.752,0,.09);
      tube('upperarm'+s,wear.top,[k*.16,.753,0],[k*.35,.753,-.012],.09,.072);
      ball('lowerarm'+s,wear.top,k*.35,.753,-.012,.072);
      if(wear.pro){ // puño de elástico: plano y más ceñido que la manga
        tube('lowerarm'+s,wear.top,[k*.35,.753,-.012],[k*.47,.753,-.005],.072,.067);tube('lowerarm'+s,wear.top,[k*.47,.753,-.005],[k*.515,.753,-.002],.067,.053);ball('lowerarm'+s,wear.top,k*.47,.753,-.005,.0668);
        tube('lowerarm'+s,wear.accent,[k*.512,.753,-.002],[k*.566,.753,0],.0535,.0525);
      }else{tube('lowerarm'+s,wear.top,[k*.35,.753,-.012],[k*.55,.753,0],.072,.062);
        if(wear===SUIT)ring('lowerarm'+s,'#f4f5f8',k*.553,.753,0,.052,.014,'x');else if(!wear.accent)ring('lowerarm'+s,wear.trim,k*.55,.753,0,.058,.011,'x')}
      tube('upperleg'+s,wear.bottom,[k*.09,.345,0],[k*.116,.2,.003],.094,.076);
      ball('lowerleg'+s,wear.bottom,k*.116,.198,.004,.076);
      put('lowerleg'+s,lathe([[.063,.094],[.0685,.095],[.0695,.112],[.069,.135],[.075,.2]]),wear.bottom,k*.116,0,-.009); // de una pieza, y el puño cae sobre la zapatilla: la boca queda tapada
      if(!wear.accent&&wear!==SUIT){tube('upperleg'+s,wear.trim,[k*.182,.34,0],[k*.19,.2,.003],.009,.009);
        tube('lowerleg'+s,wear.trim,[k*.19,.2,.003],[k*.177,.095,-.01],.009,.009)}
    }
    if(wear.accent){ // líneas rojas en mangas y pantalón, puños y cuello alto (el del club lleva en la manga una banda ancha)
      ring('chest',wear.top,0,.845,0,.078,.022,'y');ring('chest',track?'#2b2d36':wear.accent,0,.866,0,.074,.007,'y');
      for(const[s,k]of[['l',1],['r',-1]]){
        if(!track)ring('lowerleg'+s,wear.accent,k*.116,.102,-.011,.067,.007,'y');
        if(wear.pro)proStripes(keep,s,k);
        else{trackStripes(keep,s,k,mat(wear.accent));tube('lowerarm'+s,wear.accent,[k*.512,.753,-.002],[k*.566,.753,0],.0665,.0645)}}} // puño plano
    if(wear.pro){ // elástico de la cintura: ancho y plano, a la medida del pantalón
      const band=new THREE.Mesh(new THREE.CylinderGeometry(.179,.183,.055,low?16:40,1,true),mat(wear.accent));band.position.set(0,.383,0);band.scale.set(1,1,.85);keep('spine',band)}
    else if(track){ // goma roja en las muñecas y en la cintura
      ring('spine',wear.accent,0,.378,0,.164,.021,'y',.83);
    }
    hands();if(wear===SUIT)shoes(wear.shoe,'#1c1d24',wear.shoe,'#0c0c10',true);else if(ref||marks)shoes(wear.shoe,wear.sole,wear.accent||wear.trim,0,true);else shoes('#f6f7f9','#aeb5c2','#98a0af',0,true); // con chándal: blancas enteras, suela y detalles en gris claro
    for(const[s,k]of[['l',1],['r',-1]])tube('foot'+s,wear.bottom,[k*.116,.06,-.018],[k*.116,.118,-.01],.046,.05); // que al mover el pie no se abra hueco bajo el puño
   
  }else{ // equipación de pabellón
    if(!legs){
    LIB=!!(model.userData.est&&model.userData.est.lib);put('spine',cabGeo(low),new THREE.MeshToonMaterial({side:THREE.DoubleSide,map:shirt?shirtTop(model.userData.num===undefined?K.num:model.userData.num):cabTop(model.userData.num===undefined?K.num:model.userData.num,window.__nombre||''),gradientMap:ramp,side:THREE.DoubleSide}),0,0,0,1.11,1,.82);
    ring('chest',shirt?K.b:CAB.negro,0,.832,0,.082,.015,'y');ring('spine','#3c3d47',0,.362,0,.1835,.0045,'y',.74);
    }
    put('hips',lathe(legs?[[.02,.262],[.11,.278],[.16,.32],[.168,.39],[.166,.45]]:[[.02,.262],[.11,.278],[.151,.32],[.155,.37],[.145,.398]]),legs?TRACKPRO.bottom:shirt?K.short:telaCab(cabCadera()),0,0,0,legs?1:1.1,1,legs?.87:.83);
    for(const[s,k]of[['l',1],['r',-1]]){
      if(!legs){
      }
      if(legs){ // el gorila: chándal largo suyo, negro liso; el oro solo en la cintura
        const P_='#141419';
        tube('upperleg'+s,P_,[k*.09,.35,0],[k*.116,.2,.003],.096,.08);ball('upperleg'+s,P_,k*.092,.345,0,.095,1,.8,1);
        ball('lowerleg'+s,P_,k*.116,.2,.003,.08);put('lowerleg'+s,lathe([[.07,.096],[.079,.097],[.081,.11],[.079,.13],[.076,.15],[.08,.2]]),P_,k*.116,0,-.006);
        continue}
      // pantalón corto que acaba bien por encima de la rodilla, con las perneras separadas; debajo se ve la pierna
      {const A=new THREE.Vector3(k*.1165,.244,.002),d=new THREE.Vector3(k*.09,.345,0).sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(.092,.081,d.length(),40,1,true),shirt?mat(K.short):telaCab(cabPernera(k,model.userData.num===undefined?K.num:model.userData.num)));
        o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());keep('upperleg'+s,o)}
      const E=model.userData.est,kp=E&&E.kn&&E.kn[k>0?0:1];
      if(E&&E.kn?kp:eq.kn!==2){ // rodilleras pequeñas y redondeadas; de serie, siempre negras
        const pad=E&&E.kn?(kp==='roja'?'#d8202a':'#2b2d37'):eq.kn===1?'#f4f5f7':'#15161b',rim=E&&E.kn?(kp==='roja'?'#f2545c':'#2e313b'):eq.kn===1?'#c9ced8':'#2e313b';
        put('lowerleg'+s,lathe([[.053,.155],[.0575,.158],[.0592,.17],[.06,.19],[.0602,.208],[.0578,.215],[.054,.216]]),pad,k*.116,0,.003); // una sola pieza, sin rendijas
        {const W=low?10:40,H=low?8:28,P=[],ix=[];
        for(let a=0;a<=H;a++)for(let b=0;b<=W;b++){const v=a/H*2-1,u=b/W*2-1,f=u*.77,bulto=Math.pow(Math.max(0,1-Math.pow(u,10)),.22)*Math.pow(Math.max(0,1-Math.pow(v,10)),.22),r=.0592+bulto*.0165;
          P.push(k*.116+Math.sin(f)*r,.187+v*.022,.003+Math.cos(f)*r)}
        for(let a=0;a<H;a++)for(let b=0;b<W;b++){const p=a*(W+1)+b,q=p+1,t=p+W+1,z=t+1;ix.push(p,q,t,q,z,t)}
        const g=new THREE.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();put('lowerleg'+s,g,pad,0,0,0);}
      }
      put('lowerleg'+s,lathe([[.049,.068],[.047,.096],[.0555,.12],[.0585,.133],[.055,.136]]),'#f8f8f6',k*.116,0,-.008); // calcetín
    }
    if(legs){shoes('#f6f7f9','#aeb5c2','#98a0af',0,true);for(const[q,k]of[['l',1],['r',-1]])tube('foot'+q,'#17181e',[k*.117,.06,-.016],[k*.116,.125,-.008],.05,.054);
      put('hips',new THREE.CylinderGeometry(.164,.166,.04,40,1,true),'#e0ae35',0,.43,0,1.05,1,.93); // cintura dorada con sus cordones
      for(const q of[-1,1]){tube('hips','#f4f5f7',[q*.012,.425,.15],[q*.026,.37,.158],.0055,.0055);ball('hips','#e0ae35',q*.026,.368,.158,.008)}}
    else{const E=model.userData.est;if(E&&E.z)E.z.forEach(([a,b,c,d,e],i)=>shoes(a,b,c,d,false,'lr'[i],e));else shoes(K.shoe,undefined,K.a,'#c99255')} // suela de caramelo en el pabellón
  }
  for(const{bone,m,list}of bins.values()){
    const geo=new THREE.BufferGeometry();
    for(const name of m.userData.cab?['position','normal','aPose']:m.map?['position','normal','uv']:['position','normal','color']){const size=list[0].attributes[name].itemSize,all=new Float32Array(list.reduce((n,g)=>n+g.attributes[name].array.length,0));
      let at=0;for(const g of list){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}geo.setAttribute(name,new THREE.BufferAttribute(all,size))}
    const o=new THREE.Mesh(geo,m);o.castShadow=!low;o.frustumCulled=false;o.updateMatrixWorld(true);bones[bone].attach(o);
  }
  if(!casual&&!legs){ // piezas blandas: anillos [posición, radioY, radioZ, color, hueso1, hueso2, peso del 2]
    const N=low?10:40,inv=new THREE.Matrix4().copy(model.matrixWorld).invert();
    const names=['chest','upperarml','lowerarml','wristl','upperarmr','lowerarmr','wristr','upperlegl','lowerlegl','upperlegr','lowerlegr'],I=n=>names.indexOf(n);
    const soft=(rings,axis)=>{const P=[],C=[],SI=[],SW=[],ix=[];
      rings.forEach(([c,ry,rz,col,b1,b2,w])=>{const cc=new THREE.Color(col);for(let j=0;j<N;j++){const t=j/N*Math.PI*2,p=axis==='x'?[c[0],c[1]+Math.cos(t)*ry,c[2]+Math.sin(t)*rz]:[c[0]+Math.sin(t)*ry,c[1],c[2]+Math.cos(t)*rz];
        P.push(...p);C.push(cc.r,cc.g,cc.b);SI.push(I(b1),I(b2),0,0);SW.push(1-w,w,0,0)}});
      for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=a+N,d=b+N;ix.push(a,b,c,b,d,c)}
      const g=new THREE.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
      g.computeVertexNormals();
      let out=0;{const n=g.attributes.normal,i=Math.floor(rings.length/2),c=rings[i][0];for(let j=0;j<N;j++){const v=i*N+j;out+=n.getX(v)*(P[v*3]-c[0])+n.getY(v)*(P[v*3+1]-c[1])+n.getZ(v)*(P[v*3+2]-c[2])}}
      if(out<0){for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.setIndex(ix);g.computeVertexNormals()}
      g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
      g.applyMatrix4(inv);return g};
    const geos=[],sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
    // recorre una tabla [posición, radio] con curva suave
    const curva=(T,n)=>{const o=[],at=i=>T[Math.max(0,Math.min(T.length-1,i))];for(let i=0;i<T.length-1;i++)for(let j=0;j<n;j++){const t=j/n,A=at(i-1),B=at(i),C=at(i+1),D=at(i+2);
      o.push(B.map((v,m)=>m===0?B[0]+(C[0]-B[0])*t:.5*(2*v+(C[m]-A[m])*t+(2*A[m]-5*v+4*C[m]-D[m])*t*t+(3*v-A[m]-3*C[m]+D[m])*t*t*t)))}o.push(T[T.length-1]);return o};
    for(const[s,k]of[['l',1],['r',-1]]){const U='upperarm'+s,L='lowerarm'+s,W='wrist'+s;
      // brazo: x, radio, z
      geos.push(soft(curva([[.19,.05,-.009],[.23,.0575,-.01],[.29,.0565,-.011],[.35,.0535,-.012],[.41,.058,-.01],[.47,.0555,-.007],[.54,.048,-.003],[.6,.0445,0],[.615,.044,0]],6).map(([x,r,z])=>
        [[k*x,.753,z],r,r,skin,U,L,sm(.305,.395,x)]),'x'));
      // manga: nace dentro del torso y acompaña al pecho y al brazo
      const col=x=>shirt?K.a:k<0?CAB.rojo:x<.172?CAB.rojo:LIB?CAB.amarillo:CAB.negro,tela=[[.11,.03],[.14,.056],[.175,.069],[.21,.0705],[.245,.067],[.275,.0635],[.292,.0625]],V=curva(tela,6).map(([x,r])=>[x,r,col(x)]);
      if(k>0&&!shirt){V.push([.1719,.0685,CAB.rojo],[.172,.0685,LIB?CAB.amarillo:CAB.negro]);V.sort((p,q)=>p[0]-q[0])}
      V.push([.296,.0605,col(.3)],[.292,.056,col(.3)],[.27,.053,col(.3)]); // dobladillo
      geos.push(soft(V.map(([x,r,c])=>[[k*x,.753,-.01],r,r,c,'chest',U,sm(.115,.2,x)]),'x'));
      // mano: palma redondeada y pulgar
      geos.push(soft(curva([[.585,.04,.042],[.605,.044,.047],[.632,.046,.055],[.662,.042,.054],[.688,.034,.044],[.704,.021,.028],[.71,.002,.002]],5).map(([x,ry,rz])=>[[k*x,.752,.002],Math.max(.002,ry*.92),Math.max(.002,rz*.95),skin,L,W,sm(.58,.62,x)]),'x'));
      {const A=new THREE.Vector3(k*.61,.742,.034),B=new THREE.Vector3(k*.652,.73,.068),an=[[0,.019],[.3,.0195],[.6,.018],[.85,.015],[1,.01],[1.08,.001]];
        geos.push(soft(an.map(([t,r])=>{const p=A.clone().lerp(B,t);return[[p.x,p.y,p.z],r,r,skin,W,W,0]}),'x'))}
      // pierna: y, radio, z
      geos.push(soft(curva([[.072,.042,-.006],[.11,.047,-.0065],[.15,.0535,-.006],[.19,.052,.001],[.235,.058,.001],[.275,.063,.001],[.31,.063,0]],6).map(([y,r,z])=>
        [[k*(.1165-(y>.19?(y-.19)*.09:0)),y,z],r,r,skin,'upperleg'+s,'lowerleg'+s,1-sm(.16,.222,y)]),'y'));
    }
    let n=0,ni=0;geos.forEach(g=>{n+=g.attributes.position.count;ni+=g.index.count});
    const G=new THREE.BufferGeometry(),ix=[];
    for(const[name,size,T]of[['position',3,Float32Array],['normal',3,Float32Array],['color',3,Float32Array],['skinIndex',4,Uint16Array],['skinWeight',4,Float32Array]]){
      const all=new T(n*size);let at=0;for(const g of geos){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}G.setAttribute(name,new THREE.BufferAttribute(all,size))}
    let base=0;for(const g of geos){for(const v of g.index.array)ix.push(v+base);base+=g.attributes.position.count}G.setIndex(ix);
    const M=new THREE.SkinnedMesh(G,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,skinning:true,side:THREE.DoubleSide}));
    M.castShadow=!low;M.frustumCulled=false;model.add(M);model.updateMatrixWorld(true);M.bind(new THREE.Skeleton(names.map(x=>bones[x])));
  }
}
