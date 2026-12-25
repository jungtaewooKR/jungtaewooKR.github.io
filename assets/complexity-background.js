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
    if(i>=1200 )points.push([p[0],p[2]]);
  }

  function project(w,h){
    const angle=-.14, c=Math.cos(angle), s=Math.sin(angle);
    const width=Math.min(w*1.05,h*1.78);
    const height=Math.min(h*.99,width*(w<h?1.18:.87));
    return points.map(([x,z])=>{
      const u=x*width/40, v=(25-z)*height/49;
      return {x:w*.5+u*c-v*s,y:h*.51+u*s+v*c};
    });
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let scene, timer, last=0, phase=0;
  function particles(w,h){
    const random=seeded(971);
    const count=Math.min(4600,Math.max(1800,Math.round(w*h/285)));
    const spread=Math.min(w,h)*.023;
    return Array.from({length:count},()=>{
      const jitter=spread*random()**3;
      return {
        index:random()*points.length,
        dx:(random()-.5)*jitter,dy:(random()-.5)*jitter,
        radius:.48+.77*random()**3,
        alpha:.24+.64*random()
      };
    });
  }
  // Cache the faint, continuous trajectory underneath the moving dust.
  function traceOrbit(orbit,d){
    const layer=document.createElement('canvas');
    layer.width=canvas.width;
    layer.height=canvas.height;
    const g=layer.getContext('2d');
    g.scale(d,d);
    g.lineWidth=.85;
    g.lineJoin='round';
    g.strokeStyle='rgba(117,194,183,.27)';
    for(let i=0;i<orbit.length-1;i+=150){
      g.beginPath();
      g.moveTo(orbit[i].x,orbit[i].y);
      for(let j=i+1;j<=i+150 && j<orbit.length;j++){
        g.lineTo(orbit[j].x,orbit[j].y);
      }
      g.stroke();
    }
    return layer;
  }
  // Interpolate along the orbit. Fade at both ends to conceal the loop.
  function render(){
    const {w,h,orbit,dust}=scene;
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=1;
    ctx.drawImage(scene.trace,0,0,w,h);
    ctx.fillStyle='#a3d1c9';
    const n=orbit.length-1;
    for(const dot of dust){
      const t=(dot.index+phase)%n, i=Math.floor(t), f=t-i;
      const a=orbit[i], b=orbit[i+1];
      const x=a.x+(b.x-a.x)*f+dot.dx;
      const y=a.y+(b.y-a.y)*f+dot.dy;
      ctx.globalAlpha=dot.alpha*Math.min(1,t/40,(n-t)/40);
      ctx.beginPath();
      ctx.arc(x,y,dot.radius,0,TAU);
      ctx.fill();
    }
  }
  function tick(){
    const now=performance.now();
    phase=(phase+Math.min(150,now-last)*.00024)% (points.length-1);
    last=now;
    render();
  }
  function sync(){
    clearInterval(timer);
    if(scene && !document.hidden && !reduced.matches){
      last=performance.now();
      timer=setInterval(tick,80);
    }
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);
    const orbit=project(w,h);
    scene={w,h,orbit,trace:traceOrbit(orbit,d),dust:particles(w,h)};
    render();
    sync();
  }
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  resize();
})();
