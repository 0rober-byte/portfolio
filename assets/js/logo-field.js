(() => {
  'use strict';
  const field = document.querySelector('.logo-field');
  if (!field) return;
  const logo = field.querySelector('img');
  const canvas = field.querySelector('canvas');
  const ink = canvas.getContext('2d');
  const sample = document.createElement('canvas');
  const mask = sample.getContext('2d', {willReadFrequently:true});
  if (!ink || !mask) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = {x:0, y:0, strength:0, inside:false};
  let dots=[], pitch=3, w=0, h=0, padX=0, padY=0;
  let frame=0, started=0, onscreen=true, color='';
  function stop() { cancelAnimationFrame(frame); frame=0; }
  function schedule() {
    if (!frame && dots.length && onscreen && !document.hidden) frame=requestAnimationFrame(paint);
  }
  function paint(time) {
    frame=0;
    if (!onscreen || document.hidden) return;
    if (!started) started=time;
    const age=reduced.matches?1:Math.min(1,(time-started)/850);
    const strength=pointer.inside && !reduced.matches?1:0;
    pointer.strength+=(strength-pointer.strength)*.18;
    const radius=Math.min(82,Math.max(46,w*.17));
    ink.clearRect(0,0,w+2*padX,h+2*padY);
    ink.fillStyle=color;
    ink.beginPath();
    for (const dot of dots) {
      // A sweep assembles the original outline. The pointer bends the local grid.
      const progress=Math.min(1,Math.max(0,age*1.65-dot.x/w*.65));
      if (!progress) continue;
      const dx=dot.x-pointer.x, dy=dot.y-pointer.y;
      const distance=Math.hypot(dx,dy);
      const influence=Math.max(0,1-distance/radius)**2*pointer.strength;
      const push=18*influence/Math.max(1,distance);
      const settle=(1-progress)**2;
      const x=padX+dot.x+dx*push+settle*dot.scatter;
      const y=padY+dot.y+dy*push+settle*(dot.row%2?7:-7);
      const wide=pitch*(.64+.24*influence)*progress;
      const high=pitch*(dot.row%3===0?.34:.46)*progress;
      ink.rect(x-wide/2,y-high/2,wide,high);
    }
    ink.fill();
    field.setAttribute('data-painted','');
    if (!reduced.matches && (age<1 || Math.abs(strength-pointer.strength)>.002)) schedule();
  }
  function sampleLogo() {
    if (!logo.complete || !logo.naturalWidth) return;
    const bounds=field.getBoundingClientRect();
    w=Math.round(bounds.width); h=Math.round(bounds.height);
    if(!w || !h) return;
    padX=w*.1;padY=h*.1;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round((w+2*padX)*dpr);
    canvas.height=Math.round((h+2*padY)*dpr);
    ink.setTransform(dpr,0,0,dpr,0,0);
    sample.width=w;sample.height=h;
    mask.drawImage(logo,0,0,w,h);
    const alpha=mask.getImageData(0,0,w,h).data;
    pitch=Math.max(2,Math.min(3.2,w/145));
    dots=[];
    let row=0;
    for(let y=pitch/2;y<h;y+=pitch,row++) {
      for(let x=pitch/2;x<w;x+=pitch) {
        if(alpha[4*(Math.floor(y)*w+Math.floor(x))+3]<100) continue;
        dots.push({x,y,row,scatter:Math.sin(x*.17+y*.23)*18});
      }
    }
    color=getComputedStyle(field).color;
    if(dots.length) schedule();
    else field.removeAttribute('data-painted');
  }
  function track(e) {
    if(e.pointerType==='touch'||reduced.matches) return;
    const bounds=field.getBoundingClientRect();
    pointer.x=e.clientX-bounds.left;pointer.y=e.clientY-bounds.top;pointer.inside=true;
    schedule();
  }
  field.addEventListener('pointermove',track,{passive:true});
  field.addEventListener('pointerleave',()=>{pointer.inside=false;schedule()});
  logo.addEventListener('load',sampleLogo);
  new ResizeObserver(sampleLogo).observe(field);
  const visibility=new IntersectionObserver(([entry])=>{
    onscreen=entry.isIntersecting;
    if(onscreen)schedule();else stop();
  });
  visibility.observe(field);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()});
  reduced.addEventListener('change',()=>{pointer.inside=false;pointer.strength=0;schedule()});
  sampleLogo();
})();
