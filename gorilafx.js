// Efectos exclusivos del gorila: su balón negro y oro, los rayos, el golpe y el impacto en el suelo
(()=>{
const C=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c},tex=c=>new THREE.CanvasTexture(c);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},rnd=i=>{const x=Math.sin(i*91.7+3.1)*43758.5;return x-Math.floor(x)};
const NOISE='float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return .6*ns(p)+.28*ns(p*2.1)+.12*ns(p*4.3);}';
let G=null;
function build(){
  const root=new THREE.Group();scene.add(root);const all=[];
  const add=(m,order=8)=>{m.visible=false;m.renderOrder=order;m.frustumCulled=false;root.add(m);all.push(m);return m};
  const glowT=(a,b)=>tex(C(128,128,g=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,a);gr.addColorStop(.45,b);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}));
  const soft=glowT('rgba(255,255,255,.9)','rgba(255,255,255,.35)'),gold=glowT('rgba(255,245,200,1)','rgba(255,175,25,.55)');
  const spr=(map,plus,order)=>add(new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:plus?THREE.AdditiveBlending:THREE.NormalBlending})),order);
  const decal=map=>{const m=add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})),4);m.rotation.x=-Math.PI/2;return m};
  const shader=(fs,plus,order)=>add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:plus?THREE.AdditiveBlending:THREE.NormalBlending,
    uniforms:{t:{value:0},k:{value:0},st:{value:0},dir:{value:new THREE.Vector2(1,0)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,k,st;uniform vec2 dir;varying vec2 u;'+NOISE+fs})),order);
  // el aura que gira y fluye, con una sombra detrás para que se vea en cualquier fondo
  const aura=shader('void main(){vec2 p=u*2.-1.;float r=length(p);vec2 d=p/max(r,1e-3);float back=max(0.,dot(d,-dir));r/=1.+st*back*back*.9;float sw=atan(p.y,p.x)+r*2.6-t*4.;float n=fb(vec3(cos(sw)*2.2,sin(sw)*2.2,r*4.-t*5.));float i=smoothstep(.9,.2,r+(n-.5)*.85)*smoothstep(.2,.33,length(p))*smoothstep(1.,.62,length(p));vec3 c=mix(vec3(1.,.42,0.),vec3(1.,.9,.5),i*i);gl_FragColor=vec4(c,i*k*1.15);}',true,3);
  const shade=shader('void main(){float r=length(u*2.-1.);gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.2,r)*.55*k);}',false,1);
  const tail=shader('void main(){float e=1.-abs(u.y*2.-1.);float n=fb(vec3(u.x*7.-t*11.,u.y*3.,t*2.));float a=pow(1.-u.x,1.4)*pow(e,.9)*(.35+1.1*n)*k;vec3 c=mix(vec3(1.,.45,0.),vec3(1.,.93,.6),pow(e,3.)*(1.-u.x));gl_FragColor=vec4(c,a);}',true,2);
  // el balón negro con franjas doradas, encima del de siempre
  const skin=add(new THREE.Mesh(new THREE.SphereGeometry(R*1.035,28,20),new THREE.MeshBasicMaterial({transparent:true,map:tex(C(256,128,g=>{g.fillStyle='#15151d';g.fillRect(0,0,256,128);g.strokeStyle='#ffc53a';g.lineWidth=9;for(const y of[34,64,94]){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(64,y-22,192,y+22,256,y);g.stroke()}}))})),0);
  root.remove(skin);ball.add(skin);
  const ringS=tex(C(256,256,g=>{g.strokeStyle='#ffe9ad';g.shadowColor='#ffb300';g.shadowBlur=16;g.lineWidth=9;g.beginPath();g.arc(128,128,104,0,7);g.stroke()}));
  const rings=[0,1].map(()=>spr(ringS,true,9)),flash=spr(glowT('rgba(255,255,255,1)','rgba(255,220,120,.6)'),true,9);
  const lines=spr(tex(C(512,512,g=>{for(let k=0;k<46;k++){const a=k/46*6.283+rnd(k)*.1,r0=90+rnd(k+1)*60,r1=Math.min(255,r0+60+rnd(k+2)*110);g.strokeStyle='rgba(255,235,170,.85)';g.lineWidth=1+rnd(k+3)*3;g.beginPath();g.moveTo(256+Math.cos(a)*r0,256+Math.sin(a)*r0);g.lineTo(256+Math.cos(a)*r1,256+Math.sin(a)*r1);g.stroke()}})),true,9);
  const waveT=tex(C(512,512,g=>{const gr=g.createRadialGradient(256,256,150,256,256,252);gr.addColorStop(0,'rgba(255,190,40,0)');gr.addColorStop(.75,'rgba(255,210,90,.55)');gr.addColorStop(.92,'rgba(255,250,220,1)');gr.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=gr;g.fillRect(0,0,512,512)}));
  const waves=[0,1,2].map(()=>decal(waveT)),scorch=decal(glowT('rgba(255,240,190,1)','rgba(255,160,20,.6)'));
  const pillar=spr(soft,true,7);pillar.center.set(.5,.08);pillar.material.color.set('#ffcc55');
  const dust=Array.from({length:22},()=>spr(soft,false,6)),sparks=Array.from({length:14},()=>spr(gold,true,8));
  const tet=new THREE.TetrahedronGeometry(.04),bits=Array.from({length:28},(_,i)=>add(new THREE.Mesh(tet,new THREE.MeshBasicMaterial({color:i%3?'#ffc53a':'#181820',transparent:true}))));
  const lineMat=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,depthWrite:false});
  return{root,all,aura,shade,tail,skin,rings,flash,lines,waves,scorch,pillar,dust,sparks,bits,pool:[],used:0,m:[lineMat('#0a0806'),lineMat('#ffc22e'),lineMat('#fff4c8')],
    q:0,power:1,fx:0,hit:-9e9,hitPos:V(),float:-9e9,land:-9e9,at:V(),big:false,fly:false,flyBig:false,path:[],last:0,lean:[0,0,0,0]};
}
// cinta que mira a la cámara, más fina hacia la punta
function ribbon(pts,wd,mat,order){
  let m=G.pool[G.used];if(!m){m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.frustumCulled=false;const geo=m.geometry,n=8,ix=[];
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));for(let i=1;i<n;i++){const q=(i-1)*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}geo.setIndex(ix);G.root.add(m);G.pool.push(m)}
  G.used++;m.visible=true;m.material=mat;m.renderOrder=order;const P=m.geometry.attributes.position;
  pts.forEach((p,i)=>{const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize(),s=d.cross(camera.position.clone().sub(p).normalize()).normalize().multiplyScalar(wd*(1-.75*i/(pts.length-1))/2);P.setXYZ(i*2,p.x+s.x,p.y+s.y,p.z+s.z);P.setXYZ(i*2+1,p.x-s.x,p.y-s.y,p.z-s.z)});
  P.needsUpdate=true;
}
const jit=(i,j,t)=>Math.sin(t*21+i*7.1+j*3.3)*.6+Math.sin(t*34+i*3.7+j*9.1)*.4;
function arc(a,b,wd,amp,id,t){ // la electricidad se mueve de forma continua
  const pts=[];for(let j=0;j<8;j++){const p=a.clone().lerp(b,j/7);if(j&&j<7)p.add(V(jit(id,j,t),jit(id+2,j,t),jit(id+5,j,t)).multiplyScalar(amp));pts.push(p)}
  ribbon(pts,wd*2.1,G.m[0],5);ribbon(pts,wd,G.m[1],6);ribbon(pts,wd*.34,G.m[2],7);
}
// qué está haciendo el gorila con el balón ahora mismo (o nada)
function state(){
  const si=S.serving*2+S.server[S.serving];
  if(S.state==='serve'){if(!isApe(si)||S.toss===null)return null;
    return S.kind==='float'?{power:.62,big:false}:S.kind==='power'&&S.sperf?{power:1,big:true}:null}
  if(S.state!=='play')return null;
  const f=S.fx;
  if(S.hard&&f&&f.big&&isApe(f.i)&&S.last===f.i)return{power:1,big:true,fly:true};
  if(S.b.fl&&isApe(S.last))return{power:.62,big:false,fly:true};
  if(S.p.some((p,i)=>isApe(i)&&charging(i)))return{power:1,big:true};
  if(auraLv>0&&isApe(Math.max(0,S.last)^1))return{power:.8,big:true};
  return null;
}
// el cuerpo acompaña el golpe: se arquea al armar el brazo y se descarga al pegar
function lean(dt){
  for(let i=0;i<men.length;i++){const m=men[i],p=S.p[i];if(!m||!p)continue;
    let want=0;if(isApe(i)&&p.y>.1&&!(p.dive>0)&&!p.blk){if(p.swing>0){if(p.pow)want=.36}else if(S.state==='serve'?S.jserve&&i===S.serving*2+S.server[S.serving]:charging(i))want=-.24}
    const v=G.lean[i]+(want-G.lean[i])*Math.min(1,dt*16);G.lean[i]=Math.abs(v)<.002?0:v;
    if(G.lean[i]||m.root.userData.lean){m.root.rotation.order='YXZ';m.root.rotation.x=G.lean[i];m.root.userData.lean=!!G.lean[i]}}
}
let zoom=1;
function setZoom(z){if(Math.abs(z-zoom)<.002)return;zoom=z;camera.zoom=z;camera.updateProjectionMatrix()}
function draw(now){
  const here=!enPortada()&&S.p&&S.p.some((p,i)=>isApe(i));
  if(!here){if(G){for(const m of G.all)m.visible=false;for(const m of G.pool)m.visible=false;G.skin.visible=false;G.q=0;G.land=G.hit=G.float=-9e9;G.fly=false;ball.scale.set(1,1,1);setZoom(1);lean(1)}return false}
  if(!G)G=build();
  const t=now/1000,dt=Math.min(.05,Math.max(0,t-(G.last||t)));G.last=t;
  for(const m of G.all)m.visible=false;for(const m of G.pool)m.visible=false;G.used=0;
  lean(dt);
  const b=S.b,bp=ball.position.clone(),f=S.fx,st=state();
  // golpe fuerte nuevo
  if(f&&f.n!==G.fx){G.fx=f.n;if(f.big&&isApe(f.i)){G.hit=t;G.hitPos.set(f.x,f.y,f.z);G.q=Math.max(G.q,.9);G.land=-9e9}}
  const fly=!!(st&&st.fly);
  if(fly&&!G.fly&&!st.big){G.float=t;G.hitPos.copy(bp)}
  // si Odín toca la cinta, el balón cae muerto: sin onda de choque al llegar al suelo
  if(S.post&&S.p.some((p,i)=>i===S.last&&isApe(i)&&lookOf(i).c!==GORILA))G.cinta=true;else if(S.state==='serve'||S.state==='play'&&S.last>=0&&!isApe(S.last))G.cinta=false;
  // llega al suelo: el impacto
  if(G.cinta){G.fly=false;G.land=G.hit=G.float=-9e9;G.q=Math.min(G.q,.35)}
  else if(G.fly&&b.y<=R+.12&&t-G.land>.6){G.land=t;G.at.set(b.x,.016,b.z);G.big=G.flyBig;G.fly=false}
  else if(fly){G.fly=true;G.flyBig=st.big}else if(S.state!=='point')G.fly=false;
  const dl=t-G.land,hs=t-G.hit;
  // el balón se transforma poco a poco y, tras la onda de choque, vuelve a ser el de siempre
  const want=dl<.12?G.q:st&&dl>.7?1:st&&S.state!=='point'?1:0;
  if(st)G.power=st.power;
  G.q=want>G.q?Math.min(want,G.q+dt/.55):Math.max(want,G.q-dt/.5);
  const q=sm(G.q),power=G.power,big=st?st.big:G.flyBig;
  if(!G.path.length||G.path[0].p.distanceTo(bp)>.005)G.path.unshift({p:bp.clone(),t});
  while(G.path.length&&(t-G.path[G.path.length-1].t>(big?.24:.3)||G.path.length>22))G.path.pop();
  const vel=G.path.length>1?G.path[0].p.clone().sub(G.path[1].p):V(),sp=fly?Math.min(1,vel.length()/.18):0;
  // aplastado al golpear y al botar
  let sq=0;if(hs>=0&&hs<.11)sq=.3;else if(G.big&&dl>=0&&dl<.09)sq=.34*(1-dl/.09);
  ball.scale.set(1+sq,1-sq*.8,1+sq);
  G.skin.visible=q>.01;G.skin.material.opacity=q;
  if(q>.01){
    const a=bp.clone().project(camera),c=bp.clone().add(vel).project(camera),u=G.aura.material.uniforms;
    u.dir.value.set((c.x-a.x)*innerWidth,(c.y-a.y)*innerHeight);if(u.dir.value.lengthSq()<1e-6)u.dir.value.set(1,0);else u.dir.value.normalize();
    u.t.value=t%100;u.k.value=q*power;u.st.value=sp*(big?1.3:.7);G.shade.material.uniforms.k.value=q*power;
    for(const[m,size]of[[G.shade,1],[G.aura,1.32]]){m.visible=true;m.position.copy(bp);m.quaternion.copy(camera.quaternion);m.scale.setScalar(size*(big?1:.82)*(.55+.45*q)*(1+.04*Math.sin(t*19)))}
    // recogida de energía mientras se transforma
    if(G.q<.98&&want>G.q-.001&&!fly&&dl>.7)G.sparks.forEach((m,k)=>{const ang=k*2.4+t*5,r=(1-((t*2+k/14)%1))*.8;m.visible=true;m.position.copy(bp).add(V(Math.cos(ang)*r,Math.sin(ang*1.3)*r,Math.sin(ang)*r));m.scale.setScalar(.07);m.material.opacity=q*(1-q)*4});
    // estela continua
    if(fly&&G.path.length>2){const pts=G.path,v=[],uv=[],ix=[],wd=big?.46:.28;
      pts.forEach((o,i)=>{const d=pts[Math.min(i+1,pts.length-1)].p.clone().sub(pts[Math.max(0,i-1)].p).normalize(),n=i/(pts.length-1),s=d.cross(camera.position.clone().sub(o.p).normalize()).normalize().multiplyScalar(wd*(1-.7*n)/2);
        v.push(o.p.x+s.x,o.p.y+s.y,o.p.z+s.z,o.p.x-s.x,o.p.y-s.y,o.p.z-s.z);uv.push(n,0,n,1);if(i){const k=(i-1)*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}});
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);
      G.tail.geometry.dispose();G.tail.geometry=geo;G.tail.visible=true;G.tail.material.uniforms.t.value=t%100;G.tail.material.uniforms.k.value=q*power}
    // la electricidad que lleva el balón (el flotante casi nada)
    if(q>.5&&!(dl<.7&&dl>=.05))for(let k=0;k<(big?(fly?4:3):1);k++){const a=t*(5+k)+k*2.1,d=V(Math.cos(a),Math.sin(a*1.4+k),Math.sin(a)*.6).normalize(),e=V(Math.cos(a+1.3),Math.sin(a*1.4+k+1),Math.sin(a+1.3)*.6).normalize();
      arc(bp.clone().addScaledVector(d,R*1.05),bp.clone().addScaledVector(e,big?.34:.25),big?.018:.01,.05,k*4+1,t)}
  }
  // el golpe
  let z=0;
  if(hs>=0&&hs<.45){
    G.rings.forEach((m,k)=>{const u=(hs-k*.06)/.34;if(u>0&&u<1){m.visible=true;m.position.copy(G.hitPos);m.scale.setScalar(.3+(1-(1-u)**3)*(2.2-k*.6));m.material.opacity=(1-u)**1.5}});
    if(hs<.2){G.flash.visible=true;G.flash.position.copy(G.hitPos);G.flash.scale.setScalar(.7+hs*4);G.flash.material.opacity=1-hs/.2;
      for(let k=0;k<7;k++){const a=k/7*6.28+.4,d=V(Math.cos(a)*.3,Math.sin(a),Math.cos(a)).normalize();arc(G.hitPos.clone().addScaledVector(d,.2),G.hitPos.clone().addScaledVector(d,.45+hs*2.4),.024*(1-hs/.2),.06,k*3,t)}}
    if(hs<.24){G.lines.visible=true;G.lines.position.copy(G.hitPos);G.lines.scale.setScalar(3+hs*6);G.lines.material.opacity=.8*(1-hs/.24)}
    z=Math.sin(Math.min(1,hs/.42)*Math.PI)**.6}
  setZoom(1+.07*z);
  const fs=t-G.float;if(fs>=0&&fs<.3){const m=G.rings[0];m.visible=true;m.position.copy(G.hitPos);m.scale.setScalar(.3+fs*3);m.material.opacity=(1-fs/.3)*.7}
  // el impacto en el suelo
  if(dl>=0&&dl<1.2){const n=G.big,k0=n?1.4:.9,at=G.at;
    G.waves.forEach((m,k)=>{const u=(dl-k*.09)/(n?.55:.45);if(u>0&&u<1&&(n||!k)){m.visible=true;m.position.copy(at);m.position.y+=k*.003;m.scale.setScalar(.15+(1-(1-u)**3)*(n?1.5-k*.3:.6)*k0);m.material.opacity=(1-u)**1.3*(k?.65:1)}});
    if(dl<.9){G.scorch.visible=true;G.scorch.position.copy(at);G.scorch.scale.setScalar((n?.55:.3)*k0);G.scorch.material.opacity=(1-dl/.9)*(n?1:.6)}
    if(n&&dl<.38){const u=dl/.38,m=G.pillar;m.visible=true;m.position.copy(at);m.scale.set(.5*k0*(1-u*.6),(.6+1.9*Math.min(1,u*3))*k0,1);m.material.opacity=(1-u)**1.4}
    G.dust.forEach((m,k)=>{if(!n&&k>8)return;const u=dl/(.6+rnd(k)*.5);if(u>=1)return;const a=k/22*6.28+rnd(k+7),r=(.14+(1-(1-u)**2)*(n?.95:.45)*(.6+rnd(k+3)*.6))*k0;m.visible=true;m.position.set(at.x+Math.cos(a)*r,.07+u*.2*rnd(k+9),at.z+Math.sin(a)*r);m.scale.setScalar((.13+u*.36)*(n?1:.7)*k0);m.material.color.set(k%3?'#b9a98a':'#ffd27a');m.material.opacity=.55*(1-u)});
    if(n&&dl<.8)G.bits.forEach((m,k)=>{const a=rnd(k)*6.28,v=(.5+rnd(k+2)*1.3)*k0,y=.04+(1.6+rnd(k+4)*2.2)*dl-5*dl*dl;if(y<0)return;m.visible=true;m.position.set(at.x+Math.cos(a)*v*dl,y,at.z+Math.sin(a)*v*dl);m.rotation.set(dl*14+k,dl*11,k);m.material.opacity=1-dl/.8});
    if(n&&dl<.24){const u=dl/.24;for(let k=0;k<4;k++){const a=k*1.57+.5,d=V(Math.cos(a),0,Math.sin(a));arc(at.clone().addScaledVector(d,.14+u*.35).setY(.05),at.clone().addScaledVector(d,(.5+u*.75)*k0).setY(.04),.018*(1-u),.08,k*5,t)}}
    if(n&&dl<.05)S.shake=Math.max(S.shake||0,.26)}
  return q>.01||hs<.45||dl<1.2;
}
window.APEFX={draw};
})();
