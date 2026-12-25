// Static scene. Geometry is independent of the two render passes.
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
    if(i>=1200 && i%2===0)points.push([p[0],p[2]]);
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
  function graph(w,h,orbit){
    const rng=seeded(8042);
    const count=Math.min(310,Math.max(76,Math.round(w*h/6600)));
    const nodes=Array.from({length:count},(_,i)=>{
      // Some vertices follow the same trajectory as the fine lines.
      const a=orbit[Math.floor(rng()*orbit.length)];
      const x=i%3 ? rng()*w : a.x+(rng()-.5)*52;
      const y=i%3 ? rng()*h : a.y+(rng()-.5)*52;
      return {x,y,homeX:x,homeY:y,r:.7+2.1*rng()**4};
    });
    const reach=1.96*Math.sqrt(w*h/count);
    const edges=[];
    nodes.forEach((a,i)=>{
      const near=[];
      nodes.forEach((b,j)=>{
        if(i===j)return;
        const d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<reach)near.push({j,d});
      });
      near.sort((a,b)=>a.d-b.d).slice(0,5).forEach(({j,d})=>{
        if(j>i)edges.push({i,j,strength:1-d/reach});
      });
    });
    return {nodes,edges};
  }
  function paintOrbit(g,orbit){
    g.lineJoin='round';
    g.lineWidth=.82;
    for(let start=0;start<orbit.length-1;start+=100){
      g.beginPath();
      g.moveTo(orbit[start].x,orbit[start].y);
      for(let i=start+1;i<=Math.min(start+100,orbit.length-1);i++)
        g.lineTo(orbit[i].x,orbit[i].y);
      g.strokeStyle=start%300?'rgba(103,184,171,.29)':'rgba(163,206,202,.39)';
      g.stroke();
    }
  }
  function paintGraph(g,{nodes,edges}){
    g.lineWidth=.8;
    for(const {i,j,strength} of edges){
      const a=nodes[i],b=nodes[j];
      g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);
      g.strokeStyle='rgba(148,195,190,'+(.14+.27*strength)+')';
      g.stroke();
    }
    for(const {x,y,r} of nodes){
      if(r>2){
        const halo=g.createRadialGradient(x,y,0,x,y,11);
        halo.addColorStop(0,'rgba(123,223,203,.32)');
        halo.addColorStop(1,'rgba(123,223,203,0)');
        g.fillStyle=halo;g.fillRect(x-11,y-11,22,22);
      }
      g.beginPath();g.arc(x,y,r,0,TAU);
      g.fillStyle=r>2?'#caf4ea':'#81b6ac';g.fill();
    }
  }
  let scene,frame;
  function render(){
    ctx.clearRect(0,0,scene.w,scene.h);
    paintOrbit(ctx,scene.orbit);
    paintGraph(ctx,scene.graph);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);
    const orbit=project(w,h);
    scene={w,h,orbit,graph:graph(w,h,orbit)};
    render();
  }
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(frame);frame=requestAnimationFrame(resize);
  },{passive:true});
  resize();
})();