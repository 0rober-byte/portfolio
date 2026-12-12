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

  // The actual RobGD SVG stays in the flow as the accessible, solid fallback.
  const still = matchMedia('(hover: none), (max-width: 809px), (prefers-reduced-motion: reduce)');
  const pointer = {x:0, y:0, tx:0, ty:0, strength:0, inside:false};
  let rows=[], w=0, h=0, padX=0, padY=0, frame=0, last=0, started=0;
  let onscreen=true, color='', accent='';
  function stop() { cancelAnimationFrame(frame); frame=0; }
  function schedule() {
    if (!frame && rows.length && onscreen && !document.hidden) frame=requestAnimationFrame(paint);
  }
  function paint(time) {
    frame=0;
    if (!onscreen || document.hidden || !rows.length) return;
    if (!started) started=time;
    const age=Math.min(1,(time-started)/850);
    const strength=pointer.inside?1:0;
    const moving=pointer.inside || pointer.strength>.005;
    // Keep the idle ripple at 24 fps and track the pointer at the display rate.
    if (!moving && age===1 && time-last<40) { schedule(); return; }
    last=time;
    pointer.strength+=(strength-pointer.strength)*.18;
    pointer.x+=(pointer.tx-pointer.x)*.24;
    pointer.y+=(pointer.ty-pointer.y)*.24;
    ink.clearRect(0,0,w+2*padX,h+2*padY);
    const phase=time*.0015;
    // Quiet intervals restore the fine monochrome grid between short pulses.
    const pulse=Math.max(0,Math.sin((time-started)*.00132))**2;
    const amplitude=Math.max(pulse,pointer.strength);
    let painted=0;
    for (const row of rows) {
      const wave=Math.sin(row.y*.145+phase)+.42*Math.sin(row.y*.7-phase*1.3);
      const shift=wave*row.jitter*amplitude;
      const green=Math.sin(row.seed+phase*1.4)>1-amplitude*.31;
      const dy=row.y-pointer.y;
      const approach=Math.max(0,1-Math.abs(dy)/88)*pointer.strength;
      ink.fillStyle=green?accent:color;
      for (const dot of row.dots) {
        const progress=Math.min(1,Math.max(0,age*1.52-dot.x/w*.52));
        if (!progress) continue;
        const dx=dot.x-pointer.x;
        const pull=approach*Math.max(0,1-Math.abs(dx)/98)**2;
        const x=padX+dot.x+shift+(1-progress)*row.scatter+dx*pull*.68;
        const y=padY+row.y+dy*pull*.37;
        if (dot.brand && !green) ink.fillStyle=accent;
        // Individual pixels avoid large compound paths disappearing on some GPUs.
        ink.fillRect(x,y,(1.06+pull*.8)*progress,(1.08+pull*.8)*progress);
        if (dot.brand && !green) ink.fillStyle=color;
        painted++;
      }
    }
    if (painted) field.setAttribute('data-painted','');
    schedule();
  }
  function sampleLogo() {
    if (still.matches || !logo.complete || !logo.naturalWidth) {
      stop();
      rows=[];
      field.removeAttribute('data-painted');
      return;
    }
    const bounds=field.getBoundingClientRect();
    w=Math.round(bounds.width); h=Math.round(bounds.height);
    if(!w || !h) return;
    padX=w*.1; padY=h*.1;
    const dpr=Math.min(devicePixelRatio||1,2);
    sample.width=w; sample.height=h;
    mask.drawImage(logo,0,0,w,h);
    const rgba=mask.getImageData(0,0,w,h).data;
    rows=[];
    for (let y=1;y<h;y+=2) {
      const seed=Math.sin(y*17.27)*839.143;
      const row={y,seed,dots:[],jitter:2+Math.sin(seed)*2.8,scatter:Math.cos(seed)*26};
      for (let x=1;x<w;x+=2) {
        const k=4*(y*w+x);
        if (rgba[k+3]>100) row.dots.push({x,brand:rgba[k+1]-rgba[k]>70});
      }
      if (row.dots.length) rows.push(row);
    }
    field.removeAttribute('data-painted');
    canvas.width=Math.round((w+2*padX)*dpr);
    canvas.height=Math.round((h+2*padY)*dpr);
    ink.setTransform(dpr,0,0,dpr,0,0);
    const style=getComputedStyle(field);
    color=style.color;
    accent=style.getPropertyValue('--green').trim();
    schedule();
  }
  const stage=field.parentElement;
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||still.matches) return;
    const bounds=field.getBoundingClientRect();
    pointer.tx=e.clientX-bounds.left;
    pointer.ty=e.clientY-bounds.top;
    if(!pointer.inside){pointer.x=pointer.tx;pointer.y=pointer.ty}
    pointer.inside=true;
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointer.inside=false});
  logo.addEventListener('load',sampleLogo);
  new ResizeObserver(sampleLogo).observe(field);
  new IntersectionObserver(([entry])=>{
    onscreen=entry.isIntersecting;
    if(onscreen)schedule();else stop();
  }).observe(field);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()});
  still.addEventListener('change',sampleLogo);
  sampleLogo();
})();
