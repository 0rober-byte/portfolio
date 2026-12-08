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
let statusKey='';
let lang=get('language');
function renderLanguage(value) {
  lang=Object.hasOwn(strings,value)?value:'en';
  document.documentElement.lang=lang;
  all('[data-es][data-it]').forEach(el=>{
    el.dataset.en??=el.textContent;
    el.textContent=el.dataset[lang];
  });
  all('[data-ui]').forEach(el=>{if(strings[lang][el.dataset.ui]) el.textContent=strings[lang][el.dataset.ui]});
  all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===lang));
  all('[data-label-en]').forEach(el=>el.setAttribute('aria-label',el.getAttribute('data-label-'+lang)));
  one('.menu-key').textContent=strings[lang].menu;
  one('.theme').setAttribute('aria-label',strings[lang].theme);
  if(one('#cv')) one('#cv').href='/assets/cv/Robertino-Marrazzo-'+lang.toUpperCase()+'.pdf';
  if(form){
    const labels=formCopy[lang];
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
renderLanguage(lang);setTheme(get('theme')==='dark');
all('[data-lang]').forEach(button=>button.onclick=()=>{renderLanguage(button.dataset.lang);save('language',lang)});
one('.theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';setTheme(dark);save('theme',dark?'dark':'light')};
const menu=one('.menu-key'),nav=one('#primary');
function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
const chooser=one('.layouts');
document.addEventListener('click',e=>{if(chooser&&!chooser.contains(e.target))chooser.open=false;if(!e.target.closest('.mast'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(chooser?.open){chooser.open=false;chooser.querySelector('summary').focus()}if(nav.classList.contains('open')){setMenu(false);menu.focus()}}});
function layout(mode){
  const cards=one('.cards');
  if(cards.dataset.mode!==mode) cards.dispatchEvent(new Event('rob:beforelayout'));
  cards.dataset.mode=mode;
  all('[data-layout]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.layout===mode));
  cards.dispatchEvent(new Event('rob:layout'));
}
if(chooser){
  layout(['two','three','fan','list'].includes(get('layout'))?get('layout'):'two');
  all('[data-layout]').forEach(button=>button.onclick=()=>{layout(button.dataset.layout);save('layout',button.dataset.layout);chooser.open=false;chooser.querySelector('summary').focus()});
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
  try{const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});if(!response.ok)throw Error('delivery');form.reset();report('success')}catch{report('error')}finally{submit.disabled=false}
});
if(location.pathname==='/'){
  const legacy={about:'/about/',services:'/about/#services',contact:'/contact/',work:'/#works',experience:'/about/#experience',brands:'/about/#brands'};
  const hash=location.hash.slice(1);
  if(legacy[hash])location.replace(legacy[hash]);
  else if(hash.startsWith('project-')){const link=all('.card').find(el=>el.pathname==='/projects/'+hash.slice(8)+'/');if(link)location.replace(link.href)}
}
