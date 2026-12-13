const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const body=document.body
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const fine=matchMedia('(hover: hover) and (pointer: fine)')
const menu=$('#menu'), panel=$('#panel'), dialog=$('dialog')
function toggle(open){
  menu.setAttribute('aria-expanded',String(open))
  panel.inert=!open
  for(const node of $$('main,footer,.id,.contact-link,.skip')) node.inert=open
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
// Keep the navigation off the artwork only while travelling down.
let previous=scrollY, idle
addEventListener('scroll',()=>{
  const y=Math.max(0,scrollY)
  if(!panel.inert || Math.abs(y-previous)<2)return
  body.classList.toggle('descend',y>35 && y>previous)
  previous=y
  clearTimeout(idle)
  idle=setTimeout(()=>body.classList.remove('descend'),850)
},{passive:true})

// If a layer would conceal its own content, let it flow normally.
const banner=$('.banner'), title=$('.case-title'), footer=$('footer')
function checkLayers(){
  footer.classList.toggle('tall',footer.offsetHeight>innerHeight)
  if(banner)banner.classList.toggle('tall',banner.offsetHeight>innerHeight)
  if(title)title.parentElement.classList.toggle('tall',title.offsetHeight+55>innerHeight)
}
const sizes=new ResizeObserver(checkLayers)
for(const element of [title,banner,footer].filter(Boolean))sizes.observe(element)
addEventListener('resize',checkLayers)
checkLayers()
addEventListener('pageshow',()=>{
  if(!panel.inert)toggle(false)
  body.classList.remove('descend','press','mouse','project-hover')
})

// Difference blending samples the actual surface below the pointer.
const pointer=$('#pointer')
document.addEventListener('pointermove',e=>{
  if(!fine.matches||reduce.matches||e.pointerType!=='mouse')return
  const x=e.clientX,y=e.clientY
  pointer.style.transform='translate3d('+x+'px,'+y+'px,0)'
  body.classList.add('mouse')
  setTarget(e.target)
  if($('.index')){
    body.style.setProperty('--x',x+'px')
    body.style.setProperty('--y',y+'px')
  }
})
document.documentElement.onpointerleave=()=>body.classList.remove('mouse')
addEventListener('pointerdown',()=>body.classList.add('press'))
addEventListener('pointerup',()=>body.classList.remove('press'))

function setTarget(target){
  body.classList.toggle('native',!!target.closest('iframe,video[controls],input,textarea,select,dialog'))
  body.classList.toggle('over',!!target.closest('a,button'))
  body.classList.toggle('project-hover',!!target.closest('.feature,.next a:first-of-type'))
}
// The link below a stationary cursor can change while scrolling.
document.addEventListener('pointerover',e=>{
  if(fine.matches&&e.pointerType==='mouse')setTarget(e.target)
})
addEventListener('blur',()=>body.classList.remove('mouse','press'))

// Crossfade two film layers only after the replacement can play.
const motion=$('#motion'), reel=$('[data-reel]'), loops=$$('[data-loop]')
const playlist=reel?.dataset.reel.split('|')
let paused=reduce.matches||navigator.connection?.saveData===true
let active=reel, slide=0, timer, pending
const visible=new Set()
const running=()=>!paused&&!document.hidden
const spare=reel?.cloneNode(false)
if(spare){
  spare.removeAttribute('data-reel')
  reel.after(spare)
}
function cueNext(){
  clearTimeout(timer)
  if(!running()||!visible.has(reel)||pending)return
  timer=setTimeout(()=>{
    slide=(slide+1)%playlist.length
    const next=active===reel?spare:reel
    pending=next
    next.src=playlist[slide]
    next.muted=true
    next.play().catch(()=>{
      if(pending!==next)return
      pending=null
      cueNext()
    })
  },4200)
}
function runReel(){
  if(!running()||!visible.has(reel)){
    clearTimeout(timer)
    pending=null
    reel.pause()
    spare.pause()
    return
  }
  if(!active.getAttribute('src'))active.src=playlist[slide]
  active.muted=true
  active.play().catch(cueNext)
}
for(const film of [reel,spare].filter(Boolean)){
  film.loop=true
  film.onplaying=()=>{
    if(!running()||!visible.has(reel))return film.pause()
    if(film===pending){
      active.pause()
      active.classList.remove('ready')
      active=film
      pending=null
    }
    if(film!==active)return film.pause()
    film.classList.add('ready')
    cueNext()
  }
}
function sync(v){
  if(v===reel)return runReel()
  if(!running()||!visible.has(v))return v.pause()
  if(v.dataset.stopped)return
  if(!v.getAttribute('src'))v.src=v.dataset.loop
  v.muted=true
  v.play().catch(()=>{})
}
function updateMotion(){
  body.classList.toggle('paused',paused)
  motion.hidden=!reel&&!$('.marquee')&&!loops.length
  motion.setAttribute('aria-label',paused?motion.dataset.play:motion.dataset.pause)
  for(const v of visible)sync(v)
}
const watcher=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    const v=target.classList.contains('screen-range')?reel:target
    if(isIntersecting)visible.add(v)
    else visible.delete(v)
    sync(v)
  }
})
// A non-sticky marker tracks the part of the reel still uncovered.
const windowSlot=$('.stage')
if(windowSlot){
  const marker=document.createElement('div')
  marker.className='screen-range'
  windowSlot.append(marker)
  watcher.observe(marker)
}
for(const v of loops){
  v.onplaying=()=>{
    v.classList.add('ready')
    delete v.dataset.stopped
  }
  v.onpause=()=>{
    if(v.controls&&visible.has(v)&&running())v.dataset.stopped='1'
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
