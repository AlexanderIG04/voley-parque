// Mapa «Amanecer»: el mismo parque con el sol recién salido y la niebla baja moviéndose
window.AMANECER=(()=>{
  let G,mist=[],seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  function build(){
    G=new THREE.Group();
    const soft=rgb=>texture(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,64,64)});
    const puff=(map,x,y,z,w,h,opacity,add)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,opacity,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.position.set(x,y,z);s.scale.set(w,h,1);G.add(s);return s};
    const white=soft('255,238,232'),gold=soft('255,190,120');
    // la niebla se queda lejos, detrás de la valla: en la pista tapaba y no convencía
    mist=Array.from({length:30},()=>{const x=9+rnd()*10,z=-10+rnd()*18;return{s:puff(white,x,.3+rnd()*.6,z,3+rnd()*3,.8+rnd()*.6,.3),z,p:rnd()*6.28,v:.12+rnd()*.18}});
    for(let i=0;i<12;i++)puff(gold,5+rnd()*9,1+rnd()*3,-8+rnd()*14,5,2,.15,true);
    return G;
  }
  function frame(){const t=performance.now()/1000;for(const m of mist){m.s.position.z=m.z+Math.sin(t*m.v+m.p)*1.6;m.s.material.opacity=.24+.08*Math.sin(t*.5+m.p)}}
  return{build,frame};
})();
