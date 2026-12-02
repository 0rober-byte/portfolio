(() => {
  'use strict';
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const header = $('.site-header'), hero=$('.hero-mosaic'), contact=$('#contact');
  let motionPaused=reduce.matches;

  // Native scrolling and real links keep browser history and deep links reliable.
  function headerState() {
    const atHero=!!hero && hero.getBoundingClientRect().bottom>75;
    const dark=!!contact && contact.getBoundingClientRect().top<55;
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

  // Reveals start only when the observer is available; no JS always shows all content.
  if(!reduce.matches && 'IntersectionObserver' in window){
    document.body.classList.add('motion-ready');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('pending');observer.unobserve(entry.target);}}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
    $$('.page-head,.project-intro,.case-hero,.case-process .eyebrow,.case-process-grid article,.project-navigation,.contact-title,.contact-grid,.footer-nav,.brand-list,.accordion-item').forEach(el=>el.classList.add('reveal'));
    $$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.92)el.classList.add('pending');observer.observe(el);});
  }

  const motionButton=$('.motion-toggle');
  function setMotion(paused){motionPaused=paused;document.documentElement.classList.toggle('motion-paused',paused);hero?.classList.toggle('motion-paused',paused);if(motionButton){motionButton.setAttribute('aria-pressed',String(paused));motionButton.setAttribute('aria-label',paused?motionButton.dataset.play:motionButton.dataset.pause);}}
  setMotion(motionPaused);
  motionButton?.addEventListener('click',()=>setMotion(!motionPaused));
  reduce.addEventListener('change',()=>{
    setMotion(reduce.matches);
    if(reduce.matches){$$('.pending').forEach(el=>el.classList.remove('pending'));menuAnimation?.finish();}
  });
  if(hero&&'IntersectionObserver'in window)new IntersectionObserver(entries=>hero.classList.toggle('offscreen',!entries[0].isIntersecting)).observe(hero);

  const wheel=$('.wheel-track');
  let wheelVisible=false,wheelIndex=0;
  if(wheel){
    const rows=[...wheel.children],cycle=rows.length/3;
    const paint=()=>{wheel.style.transform=`translateY(${-wheelIndex*rows[0].getBoundingClientRect().height}px)`;rows.forEach((row,i)=>row.classList.toggle('active',i===wheelIndex+2));};
    if('IntersectionObserver'in window)new IntersectionObserver(entries=>{wheelVisible=entries[0].isIntersecting;}).observe(wheel);
    else wheelVisible=true;
    wheel.addEventListener('transitionend',event=>{
      if(event.propertyName!=='transform'||wheelIndex<cycle)return;
      wheelIndex=0;wheel.style.transition='none';paint();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{wheel.style.transition='';}));
    });
    reduce.addEventListener('change',()=>{if(reduce.matches){wheelIndex%=cycle;wheel.style.transition='none';paint();requestAnimationFrame(()=>wheel.style.transition='');}});
    addEventListener('resize',()=>{wheel.style.transition='none';paint();requestAnimationFrame(()=>wheel.style.transition='');});
    setInterval(()=>{
      if(!wheelVisible||motionPaused||document.hidden||wheelIndex>=cycle)return;
      wheelIndex++;paint();
    },2300);
  }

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

  const booth=$('.portrait-booth');
  function printPortrait(){if(reduce.matches||!booth)return;booth.classList.remove('printing');requestAnimationFrame(()=>requestAnimationFrame(()=>booth.classList.add('printing')));}
  booth?.addEventListener('click',printPortrait);
  if(booth&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)printPortrait();else booth.classList.remove('printing');},{threshold:.18});observer.observe(booth);}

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
