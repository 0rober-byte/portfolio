const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const body=document.body
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const fine=matchMedia('(hover: hover) and (pointer: fine)')
const menu=$('#menu'), panel=$('#panel'), dialog=$('dialog')
function toggle(open){
  menu.setAttribute('aria-expanded',String(open))
  panel.inert=!open
  for(const node of $$('main,footer,.id,.contact-link,.skip,#motion')) node.inert=open
  body.classList.toggle('open',open)
  if(open) panel.querySelector('a').focus({preventScroll:true})
  else menu.focus({preventScroll:true})
}
menu.onclick=()=>toggle(panel.inert)
$('#shade').onclick=()=>toggle(false)
panel.onclick=e=>{if(e.target.closest('a'))toggle(false)}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.inert)toggle(false)
})
let previous=scrollY
addEventListener('scroll',()=>{
  if(Math.abs(scrollY-previous)<6)return
  body.classList.toggle('descend',scrollY>90 && scrollY>previous)
  previous=scrollY
},{passive:true})
addEventListener('pageshow',()=>{
  if(!panel.inert)toggle(false)
  body.classList.remove('descend','press','mouse')
})

// Difference blending samples the actual surface below the pointer.
const pointer=$('#pointer')
document.addEventListener('pointermove',e=>{
  if(!fine.matches||reduce.matches||e.pointerType!=='mouse')return
  const x=e.clientX,y=e.clientY
  pointer.style.transform='translate3d('+x+'px,'+y+'px,0)'
  body.classList.add('mouse')
  body.classList.toggle('over',!!e.target.closest('a,button'))
  body.classList.toggle('native',!!e.target.closest('iframe,video[controls],input,textarea,select,dialog'))
  if(e.target.closest('.row')){
    body.style.setProperty('--x',x+'px')
    body.style.setProperty('--y',y+'px')
  }
})
document.documentElement.onpointerleave=()=>body.classList.remove('mouse')
addEventListener('pointerdown',()=>body.classList.add('press'))
addEventListener('pointerup',()=>body.classList.remove('press'))

const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting){
    target.classList.remove('await')
    reveal.unobserve(target)
  }
},{rootMargin:'0px 0px 240px'})
for(const el of $$('.step,.gallery figure,.context,.note,.services article,.statement,.row')){
  if(el.getBoundingClientRect().top>innerHeight*1.25){
    el.classList.add('enter','await')
    reveal.observe(el)
  }
}
document.addEventListener('focusin',e=>e.target.closest('.await')?.classList.remove('await'))

// Only one reel source is active. The image remains visible until playback starts.
const motion=$('#motion'), reel=$('[data-reel]'), loops=$$('[data-loop]')
let paused=reduce.matches||navigator.connection?.saveData===true, timer, slide=0
const playlist=reel?.dataset.reel.split('|')
const visible=new Set()
function switchFilm(){
  clearTimeout(timer)
  reel.classList.remove('ready')
  slide=(slide+1)%playlist.length
  reel.removeAttribute('src')
  if(!paused&&visible.has(reel)&&!document.hidden)start(reel)
}
function start(v){
  if(v.dataset.stopped||paused||document.hidden)return
  if(!v.getAttribute('src'))v.src=v===reel?playlist[slide]:v.dataset.loop
  v.muted=true
  v.play().catch(()=>{})
}
if(reel){
  reel.onended=switchFilm
  reel.onerror=()=>{clearTimeout(timer);timer=setTimeout(switchFilm,3000)}
}
function updateMotion(){
  body.classList.toggle('paused',paused)
  motion.hidden=!reel&&!$('.marquee')&&!loops.length
  motion.setAttribute('aria-label',paused?motion.dataset.play:motion.dataset.pause)
  for(const v of visible) paused||document.hidden?v.pause():start(v)
}
const watcher=new IntersectionObserver(entries=>{
  for(const {target:v,isIntersecting} of entries){
    if(isIntersecting){visible.add(v);start(v)}
    else{visible.delete(v);v.pause()}
  }
},{threshold:.08})
for(const v of [...loops,reel].filter(Boolean)){
  v.onplaying=()=>{
    v.classList.add('ready')
    delete v.dataset.stopped
    if(v===reel){clearTimeout(timer);timer=setTimeout(switchFilm,4200)}
  }
  v.onpause=()=>{
    if(v===reel)clearTimeout(timer)
    if(v.controls&&visible.has(v)&&!paused&&!document.hidden)v.dataset.stopped='1'
  }
  if(v.controls&&paused)v.src=v.dataset.loop
  watcher.observe(v)
}
motion.onclick=()=>{paused=!paused;updateMotion()}
reduce.onchange=()=>{paused=reduce.matches;body.classList.remove('mouse');updateMotion()}
document.addEventListener('visibilitychange',updateMotion)
updateMotion()
if(dialog){
  for(const a of $$('.zoom'))a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    const img=dialog.querySelector('img')
    img.src=a.href
    img.alt=a.querySelector('img').alt
    dialog.showModal()
  }
  dialog.onclick=()=>dialog.close()
}
// Preserve the demo's design viewport even inside a narrow handset.
for(const frame of document.querySelectorAll('.frame')){
  const iframe=frame.querySelector('iframe')
  const fit=()=>{
    const factor=Math.min(1,frame.clientWidth/414)
    if(!factor)return
    iframe.style.width=Math.round(frame.clientWidth/factor)+'px'
    iframe.style.height=Math.round(frame.clientHeight/factor)+'px'
    iframe.style.transform='scale('+factor+')'
  }
  const sync=()=>iframe.contentWindow?.postMessage({type:'portfolio-frame',width:iframe.clientWidth,height:iframe.clientHeight},'*')
  iframe.addEventListener('load',sync)
  new ResizeObserver(()=>{fit();sync()}).observe(frame)
  sync()
  fit()
}
const strip=$('.strip')
if(strip){
  const arrows=document.querySelectorAll('.rail-nav button')
  const update=()=>{
    arrows[0].disabled=strip.scrollLeft<2
    arrows[1].disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2
  }
  for(const arrow of arrows)arrow.onclick=()=>{
    const [a,b]=strip.children
    strip.scrollBy({left:(b.offsetLeft-a.offsetLeft)*Number(arrow.dataset.dir),behavior:reduce.matches?'instant':'smooth'})
  }
  strip.addEventListener('scroll',update,{passive:true})
  new ResizeObserver(update).observe(strip)
  update()
}
const form=$('form')
if(form)form.onsubmit=async e=>{
  e.preventDefault()
  const msg=form.querySelector('[role=status]'),button=form.querySelector('button')
  if(button.disabled)return
  button.disabled=true
  msg.textContent=form.dataset.sending
  try{
    const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}})
    if(!response.ok)throw Error('Formspree')
    msg.textContent=form.dataset.success
    form.reset()
  }catch{msg.textContent=form.dataset.error}
  finally{button.disabled=false}
}
