'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const get = key => { try {return localStorage.getItem('robGD-'+key)} catch {return null} };
const save = (key,value) => {try {localStorage.setItem('robGD-'+key,value)} catch {}};
const strings = {
  en:{theme:'Dark mode',menu:'Menu',close:'Close',prev:'Previous',next:'Next',selected:'Selected work',selectedSub:'Design applications'},
  es:{theme:'Modo oscuro',menu:'Menú',close:'Cerrar',prev:'Anterior',next:'Siguiente',selected:'Trabajo seleccionado',selectedSub:'Aplicaciones de diseño'},
  it:{theme:'Modalità scura',menu:'Menu',close:'Chiudi',prev:'Precedente',next:'Successivo',selected:'Lavori selezionati',selectedSub:'Applicazioni di design'}
};
const formCopy=JSON.parse(one('#form-copy')?.textContent||'{}');
const form=one('#contact-form');
// Keep the event names used by the published portfolio. No form values are sent.
function eventMetric(name,data) {
  if(typeof window.va==='function') window.va('event',{name,data});
}
const pageCopy=JSON.parse(one('#page-copy').textContent);
const pagePath=location.pathname.replace(/^\/(es|it)(?=\/|$)/,'')||'/';
const projectPath=pagePath.match(/^\/projects\/([^/]+)(?:\/(?:index\.html)?)?$/);
if(projectPath) eventMetric('Project Opened',{project:projectPath[1]});
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');
  if(!link)return;
  if(link.id==='cv') eventMetric('CV Download',{language:document.documentElement.lang});
  const method=link.protocol==='mailto:'?'Email':link.hostname==='wa.me'?'WhatsApp':null;
  const source=projectPath?'project_page':pagePath.split('/')[1]||'homepage';
  if(method)eventMetric('Contact Click',{method,source});
  else if(link.origin!==location.origin && link.protocol==='https:')eventMetric('Outbound Link',{site:link.hostname,source});
  if(projectPath&&link.matches('.push-preview-link,.sine-demo-meta a'))eventMetric('Prototype Interaction',{project:projectPath[1],action:'open_demo'});
},{capture:true});
let statusKey='';
let lang=document.documentElement.lang;
function updateLocaleLinks() {
  const prefix=lang==='en'?'':'/'+lang;
  for(const a of all('a[href^="/"]')){
    const base=a.pathname.replace(/^\/(es|it)\//,'/');
    if(/^\/(?:about\/|contact\/|play\/|projects\/[\w-]+\/)?$/.test(base)){
      a.setAttribute('href',prefix+base+a.search+a.hash);
    }
  }
  const {title,description,url}=pageCopy[lang];
  document.title=title;
  one('meta[name=description]').content=description;
  const canonical=one('link[rel=canonical]');
  if(canonical){
    canonical.href=url;
    for (const [key,value] of Object.entries({title,description,url})) one('meta[property="og:'+key+'"]').content=value;
    const ld=one('script[type="application/ld+json"]');
    const data=JSON.parse(ld.textContent);
    Object.assign(data,{name:title,description,inLanguage:lang,url});
    ld.textContent=JSON.stringify(data);
  }
  const target=new URL(url).pathname;
  if(location.pathname!==target)history.replaceState(history.state,'',target+location.search+location.hash);
}
function renderLanguage(value) {
  const previous=document.documentElement.lang;
  lang=Object.hasOwn(strings,value)?value:'en';
  document.documentElement.lang=lang;
  if(previous!==lang)updateLocaleLinks();
  all('[data-es][data-it]').forEach(el=>{
    el.dataset.en??=el.textContent;
    el.textContent=el.dataset[lang];
  });
  all('[data-ui]').forEach(el=>{if(strings[lang][el.dataset.ui]) el.textContent=strings[lang][el.dataset.ui]});
  all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===lang));
  all('[data-label-en]').forEach(el=>el.setAttribute('aria-label',el.getAttribute('data-label-'+lang)));
  all('img[data-alt-en]').forEach(img=>img.alt=img.getAttribute('data-alt-'+lang));
  one('.menu-key').textContent=strings[lang].menu;
  one('.theme').setAttribute('aria-label',strings[lang].theme);
  if(one('#cv')) one('#cv').href='/assets/cv/Robertino-Marrazzo-'+lang.toUpperCase()+'.pdf';
  if(form){
    const labels=formCopy[lang];
    form.setAttribute('aria-label',({en:'Project inquiry',es:'Consulta de proyecto',it:'Richiesta di progetto'})[lang]);
    all('[data-contact-placeholder]').forEach(el=>{el.placeholder=labels[el.dataset.contactPlaceholder];el.setAttribute('aria-label',el.placeholder)});
    all('[data-contact-text]').forEach(el=>{el.textContent=labels[el.dataset.contactText]||''});
    one('[data-contact-select]').setAttribute('aria-label',labels.service);
    one('#contact-status').textContent=labels[statusKey]||'';
  }
  document.dispatchEvent(new Event('rob:language'));
}
function setTheme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  one('.theme').setAttribute('aria-pressed',String(dark));
  all('.brandmark').forEach(el=>el.src='/assets/logos/Rob_'+(dark?'blanco':'negro')+'.svg');
}
renderLanguage(location.pathname==='/'?get('language')||lang:lang);setTheme(get('theme')==='dark');
all('[data-lang]').forEach(button=>button.onclick=()=>{renderLanguage(button.dataset.lang);save('language',lang)});
one('.theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';setTheme(dark);save('theme',dark?'dark':'light')};
const menu=one('.menu-key'),nav=one('#primary');
function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
const chooser=one('.layouts');
document.addEventListener('click', e=>{if(!e.target.closest('.mast'))setMenu(false)});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus()}
});
if(chooser) {
  const trigger=chooser.querySelector('.view-trigger');
  const options=chooser.querySelector('[role=menu]');
  const choices=all('[data-layout]');
  const cards=one('.cards');
  const compact=matchMedia('(max-width:809px)');
  let preferred=choices.find(b=>b.dataset.layout===get('layout'))?.dataset.layout||'two';
  function nameTrigger() {
    const current=choices.find(b=>b.dataset.layout===preferred);
    trigger.setAttribute('aria-label',trigger.textContent.trim()+' · '+current.textContent.trim());
  }
  function showMenu(open, focus=false) {
    trigger.setAttribute('aria-expanded',String(open));
    options.hidden=!open;
    if(focus && open) options.querySelector('[aria-checked=true]').focus({preventScroll:true});
  }
  function layout() {
    const mode=compact.matches?'single':preferred;
    if(cards.dataset.mode!==mode) cards.dispatchEvent(new Event('rob:beforelayout'));
    cards.dataset.mode=mode;
    choices.forEach(button=>button.setAttribute('aria-checked',String(button.dataset.layout===preferred)));
    cards.dispatchEvent(new Event('rob:layout'));
    nameTrigger();
  }
  trigger.onclick=e=>showMenu(options.hidden,e.detail===0);
  trigger.onkeydown=e=>{
    if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();showMenu(true,true)}
  };
  choices.forEach((button,index)=>{
    button.onclick=()=>{
      preferred=button.dataset.layout;
      save('layout',preferred);
      showMenu(false);
      layout();
      trigger.focus({preventScroll:true});
    };
    button.onkeydown=e=>{
      const dest={ArrowDown:(index+1)%choices.length,ArrowUp:(index+choices.length-1)%choices.length,Home:0,End:choices.length-1}[e.key];
      if(dest!==undefined){e.preventDefault();choices[dest].focus()}
    };
  });
  document.addEventListener('pointerdown', e=>{if(!chooser.contains(e.target))showMenu(false)});
  document.addEventListener('focusin', e=>{if(!chooser.contains(e.target))showMenu(false)});
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && !options.hidden){showMenu(false);trigger.focus()}
    if(e.key==='Tab' && !options.hidden){showMenu(false);trigger.focus({preventScroll:true})}
  });
  compact.addEventListener('change',()=>{showMenu(false);layout()});
  document.addEventListener('rob:language',nameTrigger);
  layout();
}
const mediaButtons=all('[data-source]');
const caseImages=all('.gallery .media img,.digital-brand-applications figure img');
caseImages.forEach(img=>{
  const button=document.createElement('button');button.type='button';button.dataset.source=img.getAttribute('src');button.setAttribute('aria-label',img.alt);
  img.before(button);button.append(img);mediaButtons.push(button);
});
// Localized case captions can be refreshed by the project page's language observer.
function nameCaseImages(){caseImages.forEach(img=>img.parentElement.setAttribute('aria-label',img.alt))}
queueMicrotask(nameCaseImages);
document.addEventListener('rob:language',()=>queueMicrotask(nameCaseImages));
if(mediaButtons.length){
  const viewer=document.createElement('dialog');viewer.className='viewer';
  viewer.innerHTML='<div class="frame"></div><div class="viewer-controls"><button value="prev">←</button><button value="close" class="close-media"></button><button value="next">→</button></div>';
  document.body.append(viewer);
  let index=0;
  function show(n){
    index=(n+mediaButtons.length)%mediaButtons.length;
    const button=mediaButtons[index],src=button.dataset.source,isVideo=/\.mp4$/i.test(src);
    if(button.classList.contains('tile')){
      eventMetric('Archive Preview',{item:src.split('/').pop(),type:isVideo?'video':'image'});
    }
    const name=button.querySelector('img')?.alt||button.getAttribute('aria-label')||'RobGD';
    const media=document.createElement(isVideo?'video':'img');media.src=src;
    if(isVideo){media.controls=true;media.playsInline=true}else{media.alt=name}
    viewer.querySelector('.frame').replaceChildren(media);
    for(const b of viewer.querySelectorAll('button')){b.setAttribute('aria-label',strings[lang][b.value]);if(b.value==='close')b.textContent=strings[lang].close}
    viewer.setAttribute('aria-label',name);
  }
  function openViewer(i){show(i);viewer.showModal();viewer.querySelector('.close-media').focus()}
  mediaButtons.forEach((button,i)=>button.onclick=()=>openViewer(i));
  all('[data-archive-item]').forEach(button=>{
    const i=mediaButtons.findIndex(tile=>tile.dataset.source===button.dataset.archiveItem);
    if(i>=0) button.onclick=()=>openViewer(i);
  });
  viewer.addEventListener('close',()=>viewer.querySelector('.frame').replaceChildren());
  viewer.onclick=e=>{const b=e.target.closest('button');if(e.target===viewer||b?.value==='close')viewer.close();else if(b)show(index+(b.value==='next'?1:-1))};
  viewer.onkeydown=e=>{if(!e.target.closest('video')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}};
}
if(form)form.addEventListener('submit',async e=>{
  e.preventDefault();const submit=form.querySelector('button[type=submit]');if(submit.disabled)return;
  submit.disabled=true;
  const status=one('#contact-status');
  const report=key=>{statusKey=key;status.textContent=formCopy[lang][key]};
  report('sending');
  try{
    const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});
    if(!response.ok)throw Error('delivery');
    const result=await response.json();
    if(result.ok===false||result.errors?.length)throw Error('delivery');
    form.reset();report('success');eventMetric('Contact Form Submitted');
  }catch{report('error')}finally{submit.disabled=false}
});
if(pagePath==='/'){
  const prefix=lang==='en'?'':'/'+lang;
  const legacy={about:'/about/',services:'/about/#services',contact:'/contact/',work:'/#works',experience:'/about/#experience',brands:'/about/#brands',education:'/about/#education',courses:'/about/#courses'};
  const hash=location.hash.slice(1);
  if(Object.hasOwn(legacy,hash))location.replace(prefix+legacy[hash]);
  else if(hash.startsWith('project-')){const link=all('.card').find(el=>el.pathname===prefix+'/projects/'+hash.slice(8)+'/');if(link)location.replace(link.href)}
}
