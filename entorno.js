// Alrededores del parque, según el sitio real: solares vallados, pisos claros, arboleda al sur y horizonte lleno
window.ENTORNO=()=>{
  let seed=21;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[rnd()*a.length|0];
  const lam=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});
  const part=(w,h,d,c,x,y,z,cast=false)=>mesh(box(w,h,d),c,x,y,z,scene,cast);
  const flat=(w,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o)};
  // tierra de los solares, con piedras, matojos y montones de escombro
  const dirt=texture(256,256,g=>{g.fillStyle='#c4a77d';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=pick(['#b3946a','#d3b98f','#a8895f','#cdb289','#8f9a58']);g.fillRect(rnd()*256,rnd()*256,2+rnd()*4,2+rnd()*3)}});
  dirt.wrapS=dirt.wrapT=THREE.RepeatWrapping;
  const stones=[0x9d8a6c,0xb7a384,0x8a7a60].map(c=>lam(c,{flatShading:true})),weeds=[0x8e9a4e,0x76893f,0xa8a65c].map(c=>lam(c,{flatShading:true})),rock=new THREE.IcosahedronGeometry(1,0);
  const blob=(mat,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(rock,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=rnd()*6;scene.add(o)};
  const lot=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0,geo=new THREE.PlaneGeometry(w,d),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/6,uv.getY(i)*d/6);
    const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:dirt}));o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,-.045,(z0+z1)/2);o.receiveShadow=true;scene.add(o);
    const n=w*d/5|0;for(let i=0;i<n;i++){const x=x0+rnd()*w,z=z0+rnd()*d;if(rnd()<.55){const r=.08+rnd()*.16;blob(pick(stones),x,0,z,r,r*.6,r)}else for(let k=0;k<3;k++)blob(pick(weeds),x+rnd()*.5,.1,z+rnd()*.5,.14,.22+rnd()*.14,.14)}
    for(let i=0;i<3;i++){const x=x0+2+rnd()*(w-4),z=z0+2+rnd()*(d-4);for(let k=0;k<14;k++)blob(pick(stones),x+rnd()*1.8-.9,.12+rnd()*.25,z+rnd()*1.8-.9,.3,.22,.3)}
    // malla metálica alrededor
    for(const[ax,az,bx_,bz]of[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]]){const len=Math.hypot(bx_-ax,bz-az),k=Math.ceil(len/1.8);
      for(let i=0;i<=k;i++)part(.06,1.5,.06,0x8f969e,ax+(bx_-ax)*i/k,.75,az+(bz-az)*i/k);
      for(const y of[.35,.75,1.15,1.45])part(Math.abs(bx_-ax)||.025,.025,Math.abs(bz-az)||.025,0x9aa0a6,(ax+bx_)/2,y,(az+bz)/2)}};
  lot(-23.6,-18.6,-13,14);lot(17,20.6,-15,15);lot(3,13,-31,-20.6);lot(-13,0,-24,-20.6);
  // contenedores del lado oeste: envases, papel y resto
  [[0x6cbf4a,-12.6],[0x3c7a45,-11.3],[0x6d737c,-10],[0x6d737c,-8.7]].forEach(([c,z])=>{part(1,1.05,1.15,c,-17.6,.56,z,true);part(1.06,.14,1.2,0x3a3f46,-17.6,1.16,z)});
  // arboleda del sur (el jardín de al lado), con sus jardineras
  const greens=[0x2f6a31,0x3d7f37,0x55923d,0x6fa448].map(c=>lam(c,{flatShading:true})),crown=new THREE.IcosahedronGeometry(1,1);
  const tree=(x,z,k)=>{mesh(cyl(.1*k,.17*k,2.2*k),0x7d664f,x,1.1*k,z,scene,false);
    for(const[dx,dy,dz,r]of[[0,3,0,1.35],[-.9,2.6,.3,.95],[.9,2.75,-.2,1],[0,3.9,.2,.9]]){const o=new THREE.Mesh(crown,pick(greens));o.position.set(x+dx*k,dy*k,z+dz*k);o.scale.set(r*k,r*k*.85,r*k);o.rotation.y=rnd()*6;scene.add(o)}};
  flat(24,17,lam(0xbbb5a8),0,-.048,22);flat(24,.5,lam(0xc48678),0,-.046,17.6);flat(.5,17,lam(0xc48678),-3,-.045,22);
  for(const[x,z]of[[1,21],[-9,24],[8,25]])flat(6,5,lam(0x8d9a5c),x,-.044,z);
  for(const[x,z,k]of[[-10,16.5,1.1],[-8.6,23,1.3],[-10.5,26.5,.9],[-4.8,19.5,.85],[.4,20,1.35],[2.6,23.4,1],[-1,27.5,1.15],[7,24,1.25],[9.6,27,.95],[11,18,1.05],[4.5,29,1.2],[-6,29,1]])tree(x,z,k);
  for(const[x,z]of[[-6,14],[2,14.5],[7.5,13.6]]){part(2,.7,2,0x6f9388,x,.35,z,true);tree(x,z,.8)}
  // edificios: pisos claros con franjas oscuras y toldos, tapias de color arena y el de ladrillo con cristal azul
  const facade=(w,h,floors,wall,band,glass,awn)=>texture(256,256,(g,W,H)=>{g.fillStyle=wall;g.fillRect(0,0,W,H);const fh=H/floors;
    for(let f=0;f<floors;f++){g.fillStyle=band;g.fillRect(0,f*fh+fh*.66,W,fh*.16);
      for(let c=0;c<6;c++){const x=c*W/6+8;g.fillStyle=glass;g.fillRect(x,f*fh+fh*.16,W/6-16,fh*.52);if(awn&&rnd()<.3){g.fillStyle=awn;g.fillRect(x-3,f*fh+fh*.12,W/6-10,fh*.2)}}}});
  const block=(x,z,w,h,d,ry,o)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    mesh(box(w,h,d),o.side,0,h/2,0,g,false);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:facade(w,h,o.floors,o.wall,o.band,o.glass,o.awn)}));m.position.set(0,h/2,d/2+.03);g.add(m);
    mesh(box(w*.34,1.2,d*.6),o.side,-w*.2,h+.6,0,g,false);mesh(box(w+.3,.25,d+.3),o.top,0,h+.1,0,g,false);
    g.updateMatrixWorld(true);for(const c of g.children.slice()){c.applyMatrix4(g.matrix);scene.add(c)}scene.remove(g)};
  const WHITE={wall:'#f2efe8',band:'#59606b',glass:'#46586a',awn:'#e8a13c',side:0xe9e5dc,top:0x8f949c,floors:4},
    SAND={wall:'#d9c59c',band:'#b59f76',glass:'#546674',awn:'#3f7f6a',side:0xcdb78d,top:0x9a8560,floors:4},
    BRICK={wall:'#a9583c',band:'#7c3d2a',glass:'#4f86b8',side:0x9c5036,top:0x5f4436,floors:5};
  block(-37,-24,11,11,7,Math.PI/2,WHITE);block(-38,19,12,12.5,7,Math.PI/2,WHITE);block(-37,33,10,9,7,Math.PI/2,SAND);
  block(17,-34,11,9,7,0,SAND);block(29,-33,10,11,7,-.5,WHITE);block(-30,-38,12,10,7,.4,WHITE);
  block(33,19,9,9,7,-Math.PI/2,SAND);block(34,-22,11,10,7,-Math.PI/2,SAND);
  block(-17,27,8,13,7,Math.PI*.8,BRICK);block(18,30,11,8,7,Math.PI,SAND);
  part(.4,2.2,26,0xc7b189,-25.4,1.1,.5);part(.4,2.2,24,0xc7b189,21.4,1.1,0); // tapias
  // horizonte: casas bajas, árboles y el cabezo al fondo, para que no se acabe el mundo
  const tone=[0xd9c59c,0xe9e4d8,0xc7825c,0xb9b2a4,0xd8a878];
  for(let i=0;i<120;i++){const a=i/120*Math.PI*2+rnd()*.04,r=46+rnd()*13,x=Math.cos(a)*r,z=Math.sin(a)*r,w=3+rnd()*4,h=2.5+rnd()*6,c=pick(tone);
    const b=mesh(box(w,h,w*.8),c,x,h/2,z,scene,false);b.rotation.y=-a;
    if(rnd()<.45){const roof=mesh(new THREE.ConeGeometry(w*.66,1.3,4),0xb25238,x,h+.6,z,scene,false);roof.rotation.y=Math.PI/4-a}
    if(rnd()<.7)tree(Math.cos(a+.03)*(r-4.5),Math.sin(a+.03)*(r-4.5),.6+rnd()*.5)}
  const hill=[0x9c8a62,0x8c8b5c,0xab9670].map(c=>lam(c,{flatShading:true})),dome=new THREE.SphereGeometry(1,11,6,0,Math.PI*2,0,Math.PI/2);
  for(const[x,z,r,h]of[[68,-22,20,15],[72,4,26,19],[66,30,18,11],[20,-72,24,13],[-24,-70,18,9],[-72,-10,22,10]]){const o=new THREE.Mesh(dome,pick(hill));o.position.set(x,-.5,z);o.scale.set(r*1.35,h*.75,r*1.35);o.rotation.y=rnd()*6;scene.add(o)}
};
