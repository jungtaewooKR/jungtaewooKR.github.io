(() => {
  'use strict';
  const canvas = document.getElementById('complexity-background');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const types = {home:'Spiral Bloom',cv:'Fractal Tree',projects:'Pentagonal Dust',musings:'Flame',contact:'Coral'};
  const section = url => url.pathname.split('/').find(k => Object.hasOwn(types,k)) || 'home';
  const kind = section(location);
  const article = !!document.querySelector('main .page.article');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cycle = 40000, duration = 1650, key = 'fractal-transition';
  let previous;
  try {
    const data = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (data && data.to === location.pathname && Object.hasOwn(types,data.kind)
        && (article || data.kind !== kind) && Date.now()-data.time < 12000) previous = data;
  } catch {}
  let elapsed = 0;
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        link.target || link.hasAttribute('download') || reduced.matches) return;
    const url = new URL(link.href);
    if (article || url.origin !== location.origin || url.pathname === location.pathname) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({kind, elapsed, to:url.pathname, time:Date.now()}));
    } catch {}
  });
  function rng(seed) {
    return () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  }
  // Studio's Structure = 50. Variation = 50 * (1 + b).
  function variation(ms) {return -Math.cos(2*Math.PI*ms/cycle)}
  function sample(type,b,n) {
    const random=rng(421), xy=new Float32Array(n*2);
    let x=.1,y=.1,left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
    for(let i=-70;i<n;i++){
      const u=x,v=y,r=random(),side=r<.5?-1:1;
      let angle,scale,tx=0,ty=0;
      switch(type){
        case 'home': {
          const t=Math.floor(random()*5)*2*Math.PI/5;
          if(r<.78){angle=.27+.19*b;scale=.895}
          else {angle=t;scale=.33+.11*b;tx=.92*Math.cos(t);ty=.92*Math.sin(t)}
          break;
        }
        case 'cv':
          if(r<.2){x=.07*u;y=.54*v}
          else {angle=(r<.6?-1:1)*.51+.18*b;scale=.64+.045*b;ty=.82}
          break;
        case 'contact':
          if(r<.11){x=.22*u;y=.38*v-.3}
          else {angle=side*.38;scale=.69+.08*b;tx=.19*side;ty=.54}
          break;
        case 'projects': {
          const t=Math.floor(r*5)*2*Math.PI/5+Math.PI/2;
          angle=.28*b;scale=.382;tx=.618*Math.cos(t);ty=.618*Math.sin(t);
          break;
        }
        case 'musings': {
          const z=Math.sqrt(Math.hypot(u,v)+.001);
          const t=Math.atan2(v,u)/2+Math.floor(random()*2)*Math.PI+z*.25*b;
          if(r<.22){const h=1/(.3+u*u+v*v);x=.66*u*h-.4;y=.66*v*h-.2}
          else {x=.71*z*Math.cos(t)+.33;y=.71*z*Math.sin(t)+.15}
          break;
        }
      }
      if(angle!==undefined){
        const c=scale*Math.cos(angle),s=scale*Math.sin(angle);
        x=c*u-s*v+tx;y=s*u+c*v+ty;
      }
      if(i<0)continue;
      random(); // Preserve the Studio brightness draw.
      xy[2*i]=x;xy[2*i+1]=y;
      left=Math.min(left,x);right=Math.max(right,x);
      low=Math.min(low,y);high=Math.max(high,y);
    }
    const span=Math.max(right-left,high-low);
    for(let i=0;i<xy.length;i+=2){
      xy[i]=(xy[i]-(right+left)/2)/span;
      xy[i+1]=((low+high)/2-xy[i+1])/span;
    }
    return xy;
  }
  let w,h,n,d,spread,source,frame,last;
  function resize(){
    d=Math.min(devicePixelRatio||1,1.5);
    w=canvas.width=Math.round(canvas.clientWidth*d);
    h=canvas.height=Math.round(canvas.clientHeight*d);
    n=Math.min(31000,Math.max(9000,Math.round(w*h/(43*d*d))));
    const random=rng(888);
    spread=Float32Array.from({length:n*2},()=>random()-.5);
    source=previous && !reduced.matches && elapsed<duration ?
      sample(previous.kind,variation(previous.elapsed),n):null;
    paint();
  }
  function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  function paint(){
    if(article){
      ctx.clearRect(0,0,w,h);
      const t=elapsed/1250;
      if(!source || reduced.matches || t>=1){
        source=null;
        canvas.dataset.transition='black';
        return;
      }
      canvas.dataset.transition='scatter';
      const span=Math.min(w*1.1,h*1.37),size=(canvas.clientWidth<=700?1.42:1.62)*d;
      ctx.fillStyle='rgba(162,231,217,.78)';
      ctx.globalAlpha=1-ease(t);
      for(let i=0;i<n*2;i+=2){
        const out=ease((t-.1*(i%41)/40)/.9);
        const x=source[i]*span*(1-out)+spread[i]*w*out;
        const y=source[i+1]*span*(1-out)+spread[i+1]*h*out;
        ctx.fillRect(w/2+x,h/2+y,size,size);
      }
      ctx.globalAlpha=1;
      return;
    }
    const b=reduced.matches?0:variation(elapsed);
    const target=sample(kind,b,n);
    canvas.dataset.fractal=types[kind];
    canvas.dataset.variation=(50+50*b).toFixed(2);
    if(elapsed>=duration || reduced.matches)source=null;
    canvas.dataset.transition=source?'scatter':'settled';
    const span=Math.min(w*1.1,h*1.37),size=(canvas.clientWidth<=700?1.42:1.62)*d;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='rgba(162,231,217,.78)';
    for(let i=0;i<n*2;i+=2){
      let x=target[i]*span,y=target[i+1]*span;
      if(source){
        const t=(elapsed/duration-.12*(i%41)/40)/.88;
        const out=ease(t/.48),into=ease((t-.4)/.6);
        x=(source[i]*span*(1-out)+spread[i]*w*out)*(1-into)+x*into;
        y=(source[i+1]*span*(1-out)+spread[i+1]*h*out)*(1-into)+y*into;
      }
      ctx.fillRect(w/2+x,h/2+y,size,size);
    }
  }
  function tick(now){
    if(now-last>=(source?30:48)){
      elapsed+=Math.min(100,now-last);
      last=now;
      paint();
    }
    if(!article || source)frame=requestAnimationFrame(tick);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    last=performance.now();
    resize();
    if(!reduced.matches && (!article || source))frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',start);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener('change',start);
  start();
})();