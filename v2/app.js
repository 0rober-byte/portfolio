(() => {
  'use strict';
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const header = $('.site-header'), hero=$('.hero-mosaic'), contact=$('#contact');
  let motionPaused=reduce.matches;
  const wheelSection=$('.word-wheel');

  // Native scrolling and real links keep browser history and deep links reliable.
  function headerState() {
    const atHero=!!hero && hero.getBoundingClientRect().bottom>75;
    const band=wheelSection?.getBoundingClientRect();
    const dark=!!((contact && contact.getBoundingClientRect().top<55) || (band && band.top<38 && band.bottom>38));
    header.classList.toggle('at-hero',atHero);
    header.classList.toggle('on-dark',dark);
  }
  let queued=false;
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{headerState();queued=false;});}},{passive:true});
  headerState();

  const menu=$('#menu'), opener=$('.menu-button');
  let menuAnimation;
  const easing='cubic-bezier(.2,.7,.2,1)';
  function closeMenu(){
    menuAnimation?.cancel();
    if(reduce.matches){menu.close();return;}
    menuAnimation=menu.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-16px)'}],{duration:220,easing});
    menuAnimation.onfinish=()=>menu.close();
  }
  opener.addEventListener('click',()=>{
    menuAnimation?.cancel();menu.showModal();opener.setAttribute('aria-expanded','true');
    if(!reduce.matches)menuAnimation=menu.animate([{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,easing});
  });
  $('.menu-close').addEventListener('click',closeMenu);
  menu.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
  menu.addEventListener('close',()=>{opener.setAttribute('aria-expanded','false');opener.focus({preventScroll:true});});
  $$('.menu-links a').forEach(a=>a.addEventListener('click',()=>menu.close()));
  // Only replace the system pointer after an actual mouse event.
  // Keep the text caret, media controls, touch and high contrast mode native.
  const finePointer=matchMedia('(any-hover:hover) and (any-pointer:fine) and (forced-colors:none)');
  if(CSS.supports('mix-blend-mode','difference')){
    const root=document.documentElement;
    const dot=document.createElement('span');
    dot.className='pointer-dot';
    dot.setAttribute('aria-hidden','true');
    document.body.append(dot);
    let releaseTimer, pressedAt=0;
    function hidePointer(){
      clearTimeout(releaseTimer);
      dot.classList.remove('pressed');
      root.classList.remove('has-dot');
    }
    function placePointer(event){
      if(event.pointerType!=='mouse' || !finePointer.matches ||
         event.target.closest('input,textarea,select,video,audio,iframe,[contenteditable=true],:disabled')){
        hidePointer();
        return;
      }
      dot.style.transform='translate3d('+event.clientX+'px,'+event.clientY+'px,0)';
      root.classList.add('has-dot');
    }
    document.addEventListener('pointerover',placePointer,true);
    document.addEventListener('pointermove',placePointer,true);
    document.addEventListener('pointerdown',event=>{
      placePointer(event);
      if(event.button!==0 || !root.classList.contains('has-dot'))return;
      clearTimeout(releaseTimer);
      pressedAt=performance.now();
      dot.classList.add('pressed');
    },true);
    document.addEventListener('pointerup',()=>{
      if(!dot.classList.contains('pressed'))return;
      releaseTimer=setTimeout(()=>dot.classList.remove('pressed'),Math.max(0,160-(performance.now()-pressedAt)));
    },true);
    document.addEventListener('pointerout',event=>{if(!event.relatedTarget)hidePointer();});
    document.addEventListener('pointercancel',hidePointer);
    document.addEventListener('visibilitychange',hidePointer);
    window.addEventListener('blur',hidePointer);
    window.addEventListener('pagehide',hidePointer);
    finePointer.addEventListener('change',hidePointer);
    // A modal dialog is painted above the document, regardless of z-index.
    opener.addEventListener('click',()=>menu.append(dot));
    menu.addEventListener('close',()=>document.body.append(dot));
  }
  function updateTheme(theme) {
    document.documentElement.dataset.theme=theme;
    $$('[data-theme]').filter(x=>x.tagName==='BUTTON').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===theme)));
    $('meta[name="theme-color"]').content=theme==='dark'?'#101010':'#ffffff';
  }
  updateTheme(document.documentElement.dataset.theme||'light');
  $$('.theme-picker button').forEach(b=>b.addEventListener('click',()=>{updateTheme(b.dataset.theme);try{localStorage.setItem('robgd-v2-theme',b.dataset.theme);}catch{}}));

  // Keep forms and the viewport when switching to the equivalent translated page.
  $$('.language a').forEach(a=>a.addEventListener('click',()=>{
    const target=new URL(a.href);
    target.hash=location.hash;
    a.href=target.href;
    try{sessionStorage.setItem('robgd-v2-language-scroll',String(scrollY));}catch{}
  }));
  try {
    const y=sessionStorage.getItem('robgd-v2-language-scroll');
    if(y!==null){sessionStorage.removeItem('robgd-v2-language-scroll');addEventListener('load',()=>scrollTo({top:Number(y),behavior:'instant'}),{once:true});}
  } catch{}

  // Arm each piece of copy below the viewport. Only reset it after it leaves
  // through the bottom, so reading back up never blanks the previous section.
  const motionButton=$('.motion-toggle');
  const wheel=$('.wheel-track'), mask=$('.wheel-mask');
  const booth=$('.portrait-booth');
  const canObserve='IntersectionObserver' in window;
  let reveals, wheelStep, wheelTimer, wheelVisible=!canObserve, boothVisible=!canObserve;
  $$('.page-head,.project-intro,.case-hero,.case-process .eyebrow,.case-process-grid article,.project-navigation,.contact-title,.contact-grid,.footer-nav,.brand-list,.accordion-item,.studio-body p,.world p,.principles article>*,.contact .eyebrow,.process-intro>p,.process-page .big').forEach(el=>el.classList.add('reveal'));
  $$('.studio-body,.world,.principles article').forEach(el=>el.classList.remove('reveal'));
  const targets=$$('.reveal');
  function armReveals(){
    reveals?.disconnect();
    document.body.classList.toggle('motion-ready',!motionPaused && canObserve);
    if(motionPaused || !canObserve){
      targets.forEach(el=>el.classList.remove('pending'));
      return;
    }
    reveals=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const el=entry.target;
        if(entry.isIntersecting || entry.boundingClientRect.top<0)el.classList.remove('pending');
        else if(entry.boundingClientRect.top>=(entry.rootBounds?.bottom ?? innerHeight*.91))el.classList.add('pending');
      }
    },{rootMargin:'0px 0px -'+Math.round(innerHeight*.09)+'px 0px'});
    const positions=targets.map(el=>el.getBoundingClientRect().top);
    targets.forEach((el,i)=>{
      el.classList.toggle('pending',positions[i]>=innerHeight*.91);
      reveals.observe(el);
    });
  }

  // Move by exactly one CSS line. Recycling the first row avoids rounding
  // errors at breakpoints and doesn't depend on a transitionend event.
  function queueWheel(delay=420){
    clearTimeout(wheelTimer);
    if(!wheel || wheelStep || !wheelVisible || motionPaused || document.hidden)return;
    wheelTimer=setTimeout(()=>{
      if(!wheelVisible || motionPaused || document.hidden)return;
      const rows=wheel.children;
      rows[2].classList.remove('active');
      rows[3].classList.add('active');
      wheelStep=wheel.animate([
        {transform:'translateY(0)'},{transform:'translateY(-'+rows[0].getBoundingClientRect().height+'px)'}
      ],{duration:540,fill:'forwards',easing:'cubic-bezier(.65,0,.25,1)'});
      wheelStep.onfinish=()=>{
        wheelStep.cancel();
        wheelStep=null;
        wheel.append(wheel.firstElementChild);
        queueWheel(1050);
      };
    },delay);
  }
  function printPortrait(){
    if(!booth || motionPaused)return;
    booth.classList.remove('printing');
    void booth.offsetWidth;
    booth.classList.add('printing');
  }
  booth?.addEventListener('click',printPortrait);
  if(canObserve){
    if(hero)new IntersectionObserver(([entry])=>hero.classList.toggle('offscreen',!entry.isIntersecting)).observe(hero);
    if(mask)new IntersectionObserver(entries=>{
      wheelVisible=entries.at(-1).isIntersecting;
      queueWheel();
    }).observe(mask);
    if(booth)new IntersectionObserver(entries=>{
      const entry=entries.at(-1);
      if(!entry.isIntersecting){
        boothVisible=false;
        booth.classList.remove('printing');
      }else if(!boothVisible && entry.intersectionRatio>=.24){
        boothVisible=true;
        printPortrait();
      }
    },{threshold:[0,.24]}).observe(booth);
  }
  document.addEventListener('visibilitychange',()=>queueWheel());
  function setMotion(paused){
    motionPaused=paused;
    document.documentElement.classList.toggle('motion-paused',paused);
    hero?.classList.toggle('motion-paused',paused);
    if(motionButton){
      motionButton.setAttribute('aria-pressed',String(paused));
      motionButton.setAttribute('aria-label',paused?motionButton.dataset.play:motionButton.dataset.pause);
    }
    armReveals();
    queueWheel();
    if(paused)booth?.classList.remove('printing');
    else if(boothVisible)printPortrait();
  }
  setMotion(motionPaused);
  motionButton?.addEventListener('click',()=>setMotion(!motionPaused));
  reduce.addEventListener('change',()=>{
    setMotion(reduce.matches);
    if(reduce.matches)menuAnimation?.finish();
  });

  // Flipbook previews use only the user's own project images, never autoplay audio.
  if(matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce.matches){
    $$('.project-card').forEach(card=>{
      const img=$('img',card), count=$('.shot-counter',card), shots=JSON.parse(card.dataset.shots);
      let timer,index=0;
      function stop(){clearInterval(timer);timer=null;index=0;img.src=shots[0];count.textContent=`1/${shots.length}`;}
      function start(){stop();if(motionPaused||reduce.matches)return;for(const src of shots.slice(1)){const preload=new Image();preload.src=src;}timer=setInterval(()=>{if(document.hidden||motionPaused)return;index=(index+1)%shots.length;img.src=shots[index];count.textContent=`${index+1}/${shots.length}`;},850);}
      card.addEventListener('focus',start);reduce.addEventListener('change',stop);card.addEventListener('pointerenter',start);card.addEventListener('pointerleave',stop);card.addEventListener('blur',stop);
    });
  }

  // A single floating layer sits outside the transforming accordion rows.
  // The original images stay inside the open disclosure on touch screens.
  const services=$('.services');
  if(services){
    const peek=document.createElement('div');
    peek.className='service-peek';
    peek.setAttribute('aria-hidden','true');
    document.body.append(peek);
    const wide=matchMedia('(min-width: 761px) and (any-hover: hover)');
    let current=null, frame=0, x=0, y=0;
    function hide(){
      current=null;
      peek.classList.remove('visible');
      cancelAnimationFrame(frame);
      frame=0;
    }
    function position(){
      frame=0;
      const w=peek.offsetWidth,h=peek.offsetHeight;
      const left=x+w+58<innerWidth ? x+40 : x-w-40;
      const top=Math.max(16,Math.min(innerHeight-h-16,y-h/2));
      peek.style.transform='translate3d('+Math.round(Math.max(16,left))+'px,'+Math.round(top)+'px,0)';
    }
    function show(row,event){
      if(!wide.matches || event.pointerType==='touch')return;
      if(event.type==='focus'){
        if(!row.matches(':focus-visible'))return;
        const rect=row.getBoundingClientRect();
        x=rect.right-peek.offsetWidth-100;
        y=rect.top+rect.height/2;
      }else{
        x=event.clientX;
        y=event.clientY;
      }
      if(row!==current){
        current=row;
        const photo=$('.service-example',row.parentElement).cloneNode();
        photo.loading='eager';
        peek.replaceChildren(photo);
        position();
        peek.classList.add('visible');
      }else if(!frame)frame=requestAnimationFrame(position);
    }
    const warm=()=>$$('.service-example',services).forEach(img=>img.loading='eager');
    if(canObserve){
      const near=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){warm();near.disconnect();}
      },{rootMargin:'500px'});
      near.observe(services);
    }else warm();
    $$('summary',services).forEach(row=>{
      for(const type of ['pointerenter','pointermove','focus'])row.addEventListener(type,event=>show(row,event));
      for(const type of ['pointerleave','pointercancel','blur','click'])row.addEventListener(type,hide);
    });
    addEventListener('keydown',event=>{if(event.key==='Escape')hide();});
    addEventListener('resize',hide);
    addEventListener('blur',hide);
    addEventListener('scroll',()=>{if(current && !current.matches(':hover,:focus-visible'))hide();},{passive:true});
  }

  // Animate height both ways while retaining native details/summary keyboard semantics.
  const detailAnimations=new Map();
  function expand(item,open){
    const summary=$('summary',item),from=item.getBoundingClientRect().height;
    detailAnimations.get(item)?.cancel();
    if(reduce.matches||!item.animate){item.open=open;item.style.overflow='';return;}
    item.open=true;
    const to=open?item.getBoundingClientRect().height:summary.getBoundingClientRect().height;
    item.style.overflow='hidden';
    const animation=item.animate([{height:from+'px'},{height:to+'px'}],{duration:360,easing});
    detailAnimations.set(item,animation);
    animation.onfinish=()=>{item.open=open;item.style.overflow='';detailAnimations.delete(item);};
    animation.oncancel=()=>{item.style.overflow='';};
    animation.targetOpen=open;
  }
  $$('.accordion').forEach(group=>$$('details',group).forEach(item=>{
    $('summary',item).addEventListener('click',event=>{
      event.preventDefault();
      const open=!(detailAnimations.get(item)?.targetOpen??item.open);
      if(open)$$('details',group).filter(other=>other!==item&&other.open).forEach(other=>expand(other,false));
      expand(item,open);
    });
  }));
  reduce.addEventListener('change',()=>{if(reduce.matches)detailAnimations.forEach(animation=>animation.finish());});
  $$('video').forEach(video=>video.addEventListener('play',()=>$$('video').filter(v=>v!==video).forEach(v=>v.pause())));
  addEventListener('pagehide',()=>$$('video').forEach(v=>v.pause()));

  // A real email handoff, accurately labelled. No fake success and no unconfigured backend.
  const form=$('#contact-form');
  let message='';
  try {const draft=JSON.parse(sessionStorage.getItem('robgd-v2-draft')||'null');if(draft)for(const [key,value]of Object.entries(draft)){const field=form.elements.namedItem(key);if(field)field.value=value;}}catch{}
  form.addEventListener('input',()=>{try{sessionStorage.setItem('robgd-v2-draft',JSON.stringify(Object.fromEntries(new FormData(form))));}catch{}});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));
    message=`${data.name}\n${data.email}\n${data.brand||''}\n${data.location||''}\n\n${data.service}\n\n${data.message}`;
    const mailto=`mailto:romadgcv@gmail.com?subject=${encodeURIComponent('RobGD — '+(data.brand||data.service))}&body=${encodeURIComponent(message)}`;
    $('.form-status').hidden=false;
    $('#form-whatsapp').href=`https://wa.me/393513848087?text=${encodeURIComponent(message)}`;
    location.href=mailto;
  });
  $('#copy-message').addEventListener('click',async event=>{
    const button=event.currentTarget;
    try{await navigator.clipboard.writeText(message);button.textContent=button.dataset.copied;}
    catch{const area=document.createElement('textarea');area.value=message;area.readOnly=true;$('.form-status').append(area);area.select();}
  });
})();
