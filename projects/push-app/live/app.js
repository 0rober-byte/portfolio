const root=document.querySelector('#app');
const storageKey='robgd-portfolio-push-v1';
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
const initial={
  user:null, workouts:[], reservations:[], certificate:'',plan:'Plan demo · acceso ilimitado',
  notifications:[{id:1,text:'Bienvenido a Push App. Tu próximo entrenamiento empieza acá.'}]
};
let data={...initial};
try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved)Object.assign(data,{hasUsedAccount:true},saved);
}catch{}
let rememberSession=true;
try {
  const temporary=JSON.parse(sessionStorage.getItem(storageKey)||'null');
  if(temporary){data.user=temporary;rememberSession=false;}
} catch {}
function save(){
  try {
    localStorage.setItem(storageKey,JSON.stringify({...data,user:rememberSession?data.user:null}));
    if(!rememberSession&&data.user)sessionStorage.setItem(storageKey,JSON.stringify(data.user));
    else sessionStorage.removeItem(storageKey);
  } catch {}
}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);}
let page=data.user?'home':'auth',auth='login',date=today(),shift='Mañana',time='08:00';
let category='',modal=null,returnFocus=null,historyStack=[],cancelId=null;
let finishAt=data.user?Number(data.workoutUntil)||0:0,timer=null;
const library={
  Recetas:[['Bowl energético','Mezclá avena, banana en rodajas y yogur en un bol.'],['Snack post entreno','Tostá una rebanada de pan, untala con queso y acompañala con fruta.']],
  Tips:[['La constancia suma','Elegí días y horarios que puedas sostener. Dejá tiempo para descansar entre sesiones.'],['Hidratación','Tené agua a mano antes, durante y después de entrenar.']],
  Elongación:[['Movilidad de cadera','Mové la cadera suavemente y sin dolor, alternando ambos lados.'],['Movilidad de hombros','Hacé círculos lentos de hombros hacia adelante y hacia atrás, sin forzar el recorrido.']],
  Movimientos:[['Sentadilla','Apoyá toda la planta del pie y mantené el pecho abierto.'],['Peso muerto','Mantené la carga cerca del cuerpo y la espalda neutral.']]
};
function libraryItem(c,i){return library[c][i];}
const views={home:homeView,agenda:agendaView,wod:wodView,fit:fitView,account:accountView};
// Align the visible letterforms with the reference grid after the local font loads.
const measure=document.createElement('canvas').getContext('2d');
function alignType(){
  const nodes=[...root.querySelectorAll('.ink')];
  if(!nodes.length)return;
  const scale=root.getBoundingClientRect().width/941;
  const layout=nodes.map(el=>{
    const css=getComputedStyle(el);
    measure.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
    const ascent=measure.measureText(el.textContent).actualBoundingBoxAscent;
    const baseline=el.lastElementChild.getBoundingClientRect().top-el.getBoundingClientRect().top;
    const width=Number(el.dataset.inkwidth)*scale;
    return [el,ascent-baseline,width&&el.offsetWidth?width/el.offsetWidth:1];
  });
  for(const [el,offset,stretch] of layout){el.style.setProperty('--ink-shift',offset+'px');el.style.setProperty('--ink-scale',stretch);}
}
function render(){
  const shell=page==='auth'?authView():`<div class="edition" data-screen="${views[page]?page:'account'}">${header()}${views[page]?views[page]():'<main class="sub-content">'+subPage()+'</main>'}${nav()}</div>`;
  root.innerHTML=shell+(modal?modalHTML():'');
  alignType();
  if(modal){root.firstElementChild.inert=true; document.querySelector('.modal-close').focus({preventScroll:true});}
  updateClock();
}
function go(next,record=true){
  if(record && page!==next)historyStack.push(page);
  page=next;modal=null; render();window.scrollTo(0,0);
}
function openModal(title,body,action='close',label='Entendido'){
  modal={title,body,action,label};render();
}
function modalHTML(){
  return `<div class="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="modal-close" data-action="close" aria-label="Cerrar">×</button><i class="rule"></i><h2 id="modal-title">${modal.title}</h2><p>${modal.body}</p>${btn(modal.label,modal.action)}${modal.action!=='close'?btn('Volver','close','text-btn'):''}</div></div>`;
}
function closeModal(){
  modal=null;render();
  if(returnFocus)Array.from(root.querySelectorAll('button')).find(b=>b.outerHTML===returnFocus)?.focus({preventScroll:true});
}
function enter(user,remember=true){data.hasUsedAccount=true;rememberSession=remember;data.user=user;save();historyStack=[];go('home',false);}
function validSlot(){return date>=today()&&classSchedule[shift].some(([t,,,full])=>t===time&&!full);}
function reviewReservation(){
  if(!validSlot()){openModal('Elegí un horario','Seleccioná una fecha y un horario disponibles para continuar.');return;}
  if(data.reservations.some(r=>r.date===date&&r.time===time)){openModal('Ya tenés esta reserva','Podés verla en Mis reservas o elegir otro horario.');return;}
  openModal('Confirmá tu reserva',`${classInfo(time)[1]} · ${classInfo(time)[2]}<br>${fmt(date)} · ${time} hs · ${shift}<br><small>Reserva de demostración</small>`,'confirm','Confirmar reserva');
}
function confirmReservation(){
  if(!validSlot()||data.reservations.some(r=>r.date===date&&r.time===time)){reviewReservation();return;}
  const id=Date.now();
  data.reservations.push({id,date,shift,time});
  data.notifications.unshift({id,text:`Reserva demo confirmada para ${fmt(date)} a las ${time} hs.`});
  save();time='';go('reservations');
}
function updateClock(){
  const el=document.querySelector('[data-clock]');if(!el){if(finishAt&&Date.now()>=finishAt)recordWorkout();return;}
  const seconds=Math.max(0,Math.ceil((finishAt-Date.now())/1000));
  el.textContent=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Completado';
  if(!seconds&&finishAt)recordWorkout();
}
function recordWorkout(){
  if(!finishAt)return;
  clearInterval(timer);timer=null;finishAt=0;data.workoutUntil=0;data.workouts.push({date:today()});save();
}
function startWorkout(){
  if(finishAt&&finishAt<=Date.now())recordWorkout();
  if(!finishAt){finishAt=Date.now()+12*60*1000;data.workoutUntil=finishAt;save();}
  clearInterval(timer);timer=setInterval(updateClock,500);
  openModal('AMRAP 12′','Tiempo restante <strong data-clock></strong><br>10 Air Squats · 8 Push Ups · 6 Kettlebell Swings.','end-wod','Finalizar entrenamiento');
}
const actions={
  back:()=>go(historyStack.pop()||(data.user?'home':'auth'),false),
  login:()=>{auth='login';go('auth');},register:()=>{auth='register';go('auth');},reset:()=>{auth='reset';go('auth');},
  'apple-demo':()=>openModal('Acceso de demostración','Vas a explorar la app con el perfil de Rober. El acceso con Apple es simulado.','demo','Entrar a la demo'),
  demo:()=>{
    if(!data.demoVisited && !data.hasUsedAccount && !data.reservations.length)data.reservations.push({id:Date.now(),date:today(),time:'07:00',shift:'Mañana'});
    data.demoVisited=true;enter({name:'Rober Marrazzo',email:'Demo'});
  },review:reviewReservation, confirm:confirmReservation,close:closeModal,
  'confirm-cancel':()=>{data.reservations=data.reservations.filter(r=>r.id!==cancelId);save();cancelId=null;go('reservations',false);},
  'go-agenda':()=>go('agenda'),'go-wod':()=>go('wod'),library:()=>{category='';go('library');},
  'certificate-toggle':()=>{data.certificate=data.certificate?'':'PRESENTADO · DEMO';save();render();},
  'promo-detail':()=>openModal('Beneficio demo','Esta tarjeta muestra cómo consultarías una promoción para socios.'),
  'wod-detail':()=>openModal('Notas del coach','Mantené un ritmo constante y buena técnica. Ajustá el peso o las repeticiones a tu nivel.'),
  'start-wod':startWorkout,'end-wod':()=>{recordWorkout();closeModal();},
  'show-moves':()=>{category='Movimientos';go('library');},
  mobility:()=>openModal(...libraryItem('Elongación',1)),
  profile:()=>openModal('Mi perfil',esc(data.user.email==='Demo'?'Rober Marrazzo':data.user.name)+'<br>'+esc(data.user.email),'reservations','Mis reservas'),
  logout:()=>{data.user=null;data.workoutUntil=0;save();historyStack=[];time='';category='';finishAt=0;clearInterval(timer);auth='login';go('auth',false);}
};
root.addEventListener('change',e=>{if(e.target.id==='date'){date=e.target.value>=today()?e.target.value:today();time='';render();}});
root.addEventListener('submit',e=>{
  if(e.target.id!=='auth-form')return;
  e.preventDefault();const f=new FormData(e.target);
  if(auth==='reset'){auth='login';openModal('Restablecimiento demo','Simulación finalizada. Podés volver a iniciar sesión con datos de ejemplo.');return;}
  enter({name:auth==='register'?String(f.get('name')).trim()||'Atleta':'Atleta',email:String(f.get('email'))},auth!=='login'||f.has('remember'));
});
root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b || b.disabled)return;
  const d=b.dataset;
  if(!modal)returnFocus=b.outerHTML;
  if('eye' in d){const input=b.parentElement.querySelector('input');input.type=input.type==='password'?'text':'password';b.setAttribute('aria-label',input.type==='text'?'Ocultar contraseña':'Mostrar contraseña');return;}
  if(d.booktime){date=today();time=d.booktime;shift=Object.keys(classSchedule).find(s=>slotsByShift[s].includes(time))||'Mañana';go('agenda');return;}
  if(d.page){go(d.page);return;}
  if(d.shift){shift=d.shift;time='';render();return;}
  if(d.time){time=d.time;render();return;}
  if(d.category){category=category===d.category?'':d.category;render();return;}
  if('article' in d){openModal(...libraryItem(category,Number(d.article)));return;}
  if('move' in d){const [,title,body]=moves[Number(d.move)];openModal(title,body);return;}
  if(d.cancel){cancelId=Number(d.cancel);openModal('¿Cancelar la clase?','La reserva se eliminará de tu lista.','confirm-cancel','Sí, cancelar reserva');return;}
  if(d.deleteNotice){data.notifications=data.notifications.filter(n=>String(n.id)!==d.deleteNotice);save();render();return;}
  if(actions[d.action])actions[d.action]();
  else if(['reservations','plan','certificate','promos','notifications'].includes(d.action))go(d.action);
});
document.addEventListener('keydown',e=>{if(!modal)return;if(e.key==='Escape'){closeModal();return;}if(e.key==='Tab'){const items=document.querySelectorAll('.modal button');const target=e.shiftKey?items[0]:items[items.length-1];if(document.activeElement===target){e.preventDefault();(e.shiftKey?items[items.length-1]:items[0]).focus();}}});
if(finishAt)timer=setInterval(updateClock,500);
if(!data.user && !data.hasUsedAccount && new URLSearchParams(location.search).has('demo'))actions.demo();
else render();
document.fonts.ready.then(alignType);
let previousWidth=0;
new ResizeObserver(([entry])=>{if(previousWidth!==entry.contentRect.width){previousWidth=entry.contentRect.width;alignType();}}).observe(root);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
