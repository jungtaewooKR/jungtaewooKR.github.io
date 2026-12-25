/* Original, deterministic network and numerical Lorenz attractor.
   Static render, recomputed only on viewport resize. */
(() => {
  'use strict';
  const canvas = document.getElementById('complexity-background');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const TAU = 2 * Math.PI;
  function seeded(seed) {
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function network(w, h, mobile) {
    const random = seeded(270319);
    const nodes = [];
    const count = mobile ? 45 : 92;
    const cx = w * (mobile ? .06 : .075), cy = h * .63;
    const rx = Math.min(340, w * (mobile ? .47 : .27));
    const ry = Math.min(390, h * .48);
    for (let i = 0; i < count; i++) {
      const a = random() * TAU, r = Math.sqrt(random());
      const x = cx + Math.cos(a)*r*rx + (random()-.5)*25;
      const y = cy + Math.sin(a)*r*ry;
      nodes.push({x,y,r:random() < .11 ? 2.2 : .8+random()*.8,degree:0});
    }
    const threshold = Math.min(128, Math.max(65, rx*.42));
    const linked = new Set();
    // Nearest-neighbor spatial graph with heterogeneous local connectivity.
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const near = nodes.map((b,j) => ({j,d:Math.hypot(a.x-b.x,a.y-b.y)}))
        .filter(b => b.j!==i && b.d<threshold).sort((a,b)=>a.d-b.d).slice(0, 3 + Math.floor(random()*3));
      for (const {j,d} of near) {
        const key = i<j ? i+':'+j : j+':'+i;
        if(linked.has(key)) continue;
        linked.add(key); a.degree++; nodes[j].degree++;
        ctx.beginPath(); ctx.moveTo(a.x,a.y);ctx.lineTo(nodes[j].x,nodes[j].y);
        ctx.lineWidth = .65;
        ctx.strokeStyle = 'rgba(117,157,147,'+(.10+.16*(1-d/threshold)).toFixed(3)+')';
        ctx.stroke();
      }
    }
    for(const n of nodes) {
      ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,TAU);
      ctx.fillStyle = n.degree>6 ? 'rgba(173,211,197,.52)' : 'rgba(128,175,158,.34)';
      ctx.fill();
    }
  }
  function derivative(p){
    const [x,y,z]=p;
    return [10*(y-x),x*(28-z)-y,x*y-(8/3)*z];
  }
  function advance(p,dt){
    const add=(a,b,s)=>a.map((v,i)=>v+s*b[i]);
    const k1=derivative(p),k2=derivative(add(p,k1,dt/2)),k3=derivative(add(p,k2,dt/2)),k4=derivative(add(p,k3,dt));
    return p.map((v,i)=>v+dt*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);
  }
  // Fourth-order Runge-Kutta integration of the canonical Lorenz system.
  const points=[];
  let p=[.1,0,0];
  for(let i=0;i<12000;i++){
    p=advance(p,.008);
    if(i>=1200 && i%2===0)points.push([p[0],p[2]]);
  }
  function attractor(w,h,mobile){
    const cx=w*(mobile ? .82 : .895), cy=h*.29;
    const scale=Math.min(w*(mobile ? .78 : .31)/45,h*.45/48,10);
    const angle=-.16;
    ctx.save();ctx.translate(cx,cy);
    ctx.rotate(angle);
    ctx.lineJoin='round';ctx.lineCap='round';
    // Draw short consecutive sections with low alpha and subtle cool-to-warm variation.
    for(let start=0;start<points.length-1;start+=160){
      const end=Math.min(start+160,points.length-1);
      ctx.beginPath();
      for(let i=start;i<=end;i++){
        const [x,z]=points[i], X=x*scale, Y=(25-z)*scale*.75;
        if(i===start)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
      }
      ctx.strokeStyle=start%320===0?'rgba(149,187,176,.23)':'rgba(92,143,133,.17)';
      ctx.lineWidth=.64;ctx.stroke();
    }
    ctx.restore();
  }
  function draw(){
    const w=window.innerWidth,h=window.innerHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const mobile=w<700;
    network(w,h,mobile);
    attractor(w,h,mobile);
  }
  let pending=0;
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(draw);
  },{passive:true});
  draw();
})();
