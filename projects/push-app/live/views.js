/* Presentation shared by the demo flows. */
const iconPaths = {
  home:'<path d="m2 10 10-8 10 8v11h-7v-7H9v7H2z"/>',
  agenda:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 10h18"/>',
  wod:'<rect x="5" y="5" width="4" height="14" rx="1"/><rect x="15" y="5" width="4" height="14" rx="1"/><path d="M9 12h6M2 9v6m20-6v6M2 12h3m14 0h3"/>',
  fit:'<rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
  account:'<circle cx="12" cy="7" r="4.3"/><path d="M3 21c0-9 18-9 18 0z"/>',
  bell:'<path d="M4 17c3-3 2-6 3-9a5.3 5.3 0 0 1 10 0c1 3 0 6 3 9 1 1 0 2-1 2H5c-1 0-2-1-1-2zm5 4c1 2 5 2 6 0"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m7-7-7 7 7 7"/>',
  kb:'<path d="M8 10C4 3 8 2 12 2s8 1 4 8"/><circle cx="12" cy="15.5" r="6.5"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',
  note:'<path d="M8 5H5v17h14V5h-3"/><rect x="8" y="2" width="8" height="5" rx="2"/><path d="M8 12h8m-8 4h6"/>',
  tag:'<path d="M13 3h8v8L11 21 3 13Z"/><circle cx="17.5" cy="6.5" r="1"/>',
  exit:'<path d="M12 3H4v18h8m-3-9h13m-5-5 5 5-5 5"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
  eye:'<path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  sunset:'<path d="M2 18h20m-18 3h16M6 15a6 6 0 0 1 12 0M12 2v4M3 7l3 2m15-2-3 2"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  check:'<path d="m5 12 4 5L20 6"/>',fire:'<path d="M13 2c1 8 7 9 7 14a8 8 0 0 1-16 0c0-3 2-6 4-8 0 4 2 5 3 4 2-2 2-6 2-10Z"/>',
  trend:'<path d="m2 18 7-7 4 3 8-10m-5 0h5v5"/>',
  book:'<path d="M3 4q6-2 9 2 3-4 9-2v15q-6-2-9 1-3-3-9-1zM12 6v14"/>',
  stretch:'<circle cx="15" cy="4" r="2"/><path d="m3 9 6 1 5-3 4 3h4m-9-2-2 7-7 6m7-6 5 1 3 5"/>',
  squat:'<circle cx="14" cy="4" r="2"/><path d="m13 8-4 5 6 3-6 4h7m-3-11 3 3h5"/>',
  push:'<circle cx="20" cy="7" r="2"/><path d="m2 16 6-3 8-3 2 2 1 5h3M1 18l2-2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-11v1"/>'
};
function icon(name){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[name]+'</svg>'}
const logo=()=>'<img class="brand" src="./assets/push-app.svg" alt="Push App">';
const arrow=()=>'<span class="disc">'+icon('arrow')+'</span>';
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});
const btn=(label,action,klass='primary')=>`<button class="${klass}" data-action="${action}">${label}</button>`;
const navItems=[['home','Inicio'],['agenda','Agenda'],['wod','Entrenamiento'],['fit','My Fit'],['account','Mi cuenta']];

// Reference coordinates are in the native 941 px design grid. Each component
// participates in document flow; coordinates inside it align its type and artwork.
const A='./assets/reference/';
const unit=n=>'calc('+n+' * var(--u))';
const position=(x,y,w,h)=>'left:'+unit(x)+';top:'+unit(y)+';width:'+unit(w)+';height:'+unit(h);
function line(text,x,y,size,weight,width,color='',options=''){
  return `<span class="ink ${options}" data-inkwidth="${width||0}" style="left:${unit(x)};top:${unit(y)};font-size:${unit(size)};font-weight:${weight};${color?'color:'+color:''}">${text}<i class="baseline"></i></span>`;
}
function glyph(name,x,y,w,h,color='currentColor'){
  return `<i class="mask-icon" aria-hidden="true" style="${position(x,y,w,h)};background:${color};mask-image:url('${A+name}.png')"></i>`;
}
function photo(name,x,y,w,h){return `<img class="photo-fragment" alt="" style="${position(x,y,w,h)}" src="${A+name}.webp">`;}
function panel(x,y,w,h,{tag='div',cls='',art='',attrs='',body=''}={}){
  return {x,y,w,h,tag,cls,attrs,body,art};
}
function contents(p){
  const skin=p.art?`background-image:url('${A+p.art}.webp');`:'';
  return `<${p.tag} class="piece ${p.cls}" style="margin-left:${unit(p.x)};width:${unit(p.w)};height:${unit(p.h)};${skin}" ${p.attrs}>${p.body}</${p.tag}>`;
}
function stack(parts,start,end,cls=''){
  let previous=start;
  const items=parts.map(p=>{
    const gap=Math.max(0,p.y-previous);previous=p.y+p.h;
    return `<div class="space" aria-hidden="true" style="--gap:${gap};--grow:${gap>=15?gap:0}"></div>${contents(p)}`;
  });
  const gap=Math.max(0,end-previous);
  return `<main class="reference-stack ${cls}">${items.join('')}<div class="space" aria-hidden="true" style="--gap:${gap};--grow:${Math.min(gap,65)}"></div></main>`;
}
function header(){
  const shortName=(data.user?.email==='Demo'?'Rober':(data.user?.name||'Atleta').split(' ')[0]);
  const label=page==='fit'?'My Fit':page==='account'?'Mi cuenta':'Hola, <strong>'+esc(shortName)+'</strong>';
  return `<header class="masthead">${logo()}<i class="mast-divider"></i>${line(label,349,62,page==='fit'||page==='account'?38:34,page==='fit'||page==='account'?780:450,0,'','greeting-text')}<button class="mast-notice" data-page="notifications" aria-label="Notificaciones">${data.notifications.length?'<img alt="" src="'+A+'bell-icon.webp">':icon('bell')}</button></header>`;
}
function nav(){
  const current=({reservations:'agenda',library:'fit',measurements:'fit',history:'fit',plan:'account',certificate:'account',promos:'account',notifications:'account'})[page]||page;
  return '<nav class="reference-nav" aria-label="Navegación principal">'+navItems.map(([id,label])=>`<button data-page="${id}" ${current===id?'aria-current="page"':''}><i aria-hidden="true" style="mask-image:url('${A+id}.png')"></i><span>${label}</span></button>`).join('')+'</nav>';
}
function titlebar(title,symbol){
  return `<div class="titlebar"><button data-action="back" aria-label="Volver">${icon('back')}</button><h1>${title}</h1>${symbol?icon(symbol):''}</div>`;
}
function sectionName(text,y,width,link='',dest=''){
  const title=line(text,0,9,42,790,width);
  return panel(35,y,876,62,{tag:'section',body:`<h2>${title}</h2>${link?`<button class="section-link" data-page="${dest}">${link} &nbsp;→</button>`:''}`});
}
function sceneTitle(title,w,symbol){
  return panel(0,148,941,82,{body:`<button class="small-back" data-action="back" aria-label="Volver">${glyph('back',8,20,40,39)}</button><h1>${line(title,title==='Agenda'?147:130,28,title==='Agenda'?48:53,780,w)}</h1><button class="corner-action" ${symbol==='calendar'?'data-page="reservations" aria-label="Mis reservas"':'data-action="wod-detail" aria-label="Información del entrenamiento"'}>${glyph(symbol,9,14,54,55)}</button>`});
}
const classSchedule={
  Mañana:[['07:00','CrossFit','Box Principal'],['08:00','CrossFit','Box Principal'],['09:00','Mobility','Sala Funcional'],['10:00','Fuerza','Box Principal']],
  Tarde:[['12:00','CrossFit','Box Principal'],['13:00','Mobility','Sala Funcional'],['14:00','Fuerza','Box Principal',true],['18:00','Mobility','Sala Funcional']],
  Noche:[['19:00','CrossFit','Box Principal'],['19:30','Fuerza','Box Principal'],['20:00','Mobility','Sala Funcional',true],['21:00','CrossFit','Box Principal']]
};
const slotsByShift=Object.fromEntries(Object.entries(classSchedule).map(([k,arr])=>[k,arr.map(s=>s[0])]));
const classInfo=t=>Object.values(classSchedule).flat().find(s=>s[0]===t)||[t,'CrossFit','Box Principal'];
const moves=[['squat','10 Air Squats','Sentadillas con el peso del cuerpo.'],['push','8 Push Ups','Flexiones de brazos.'],['swing','6 Kettlebell Swings','Balanceos con pesa rusa.']];
function homeView(){
  const booked=data.reservations.filter(r=>r.date>=today()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const preview=booked.slice(0,2).map(r=>({...r,booked:true}));
  for(const t of ['07:00','09:00','08:00']){if(preview.length===2)break;if(!preview.some(r=>r.date===today()&&r.time===t))preview.push({time:t,shift:'Mañana',date:today()});}
  const hero=panel(30,159,883,429,{cls:'home-feature',body:photo('home-hero',0,-38,883,467)+
    '<h1>'+line('Entrená',42,85,83,820,322)+line('con <em>foco</em>',42,152,84,820,358)+'</h1>'+
    line('Clases, WODs y progreso,',43,241,28,450,327)+line('todo en un solo lugar.',43,274,28,450,278)+
    `<button class="hero-go" data-page="wod" aria-label="Ver entrenamiento">${line('Ver entrenamiento',34,17,26,720,240,'white')}</button>`});
  const tiles=[['agenda','Reservar','clase',33,287,145,98],['wod','WOD','del día',333,281,93,119],['fit','My Fit','',626,287,112,0]].map(([p,a,b,x,w,wa,wb])=>
    `<button class="tile" data-page="${p}" style="${position(x,0,w,220)};background-image:url('${A}quick-${p}.webp')">${line(a,31,b?120:136,35,800,wa)}${b?line(b,31,155,35,800,wb):''}</button>`).join('');
  const rows=preview.map((r,i)=>{
    const [,name,room]=classInfo(r.time);
    return panel(34,944+120*i,878,107,{tag:'button',cls:'material home-class',attrs:r.booked?'data-page="reservations"':`data-booktime="${r.time}"`,body:
      line(r.time,38,21,39,770,110)+line(r.date===today()?r.shift:new Date(r.date+'T12:00:00').toLocaleDateString('es-AR',{day:'numeric',month:'short'}),41,64,23,430,0,'#c7c7c7')+
      line(esc(name),266,22,34,740,0)+line(room,267,63,23,430,0,'#c7c7c7')+
      `<span class="booking-pill ${r.booked?'is-booked':''}" role="img" aria-label="${r.booked?'Reservada':'Reservar'}"></span>`});
  });
  return stack([hero,panel(0,614,941,220,{body:tiles}),sectionName('Próximas clases',870,343,'Ver agenda','agenda'),...rows,sectionName('Novedades',1204,234,'Ver todas','notifications'),
    panel(33,1274,878,227,{tag:'button',cls:'material story',attrs:'data-page="wod"',body:photo('news-photo',0,0,335,226)+'<i class="story-rule"></i>'+line('Nuevo ciclo de',359,50,37,770,240)+line('entrenamiento',359,84,37,770,260)+line('Más fuerza, resistencia y técnica',359,133,25,430,370)+line('para tu próximo objetivo.',359,163,25,430,280)+disc(797,85)})],148,1538,'home-stack');
}
function disc(x,y){return `<span class="ref-disc" style="${position(x,y,52,52)}" aria-hidden="true">→</span>`;}
function primary(x,y,w,h,label,attrs,size=39,out=false){
  const [art,left,top,width]=out?['wod-outline',284,29,277]:attrs.includes('review')?['book-cta',260,35,293]:['wod-cta',210,28,457];
  return panel(x,y,w,h,{tag:'button',art,attrs,cls:'action-piece',body:line(label,left,top,size,760,width,out?'white':'#090909')});
}
function authView(){
  if(auth!=='login')return formSecondary();
  const field=(i,y,n,t,place)=>`<label class="ref-input material field-${i}" style="${position(47,y,847,115)}">${glyph(i,42,33,50,46)}<i class="input-divider"></i><input aria-label="${place}" placeholder="${place}" name="${n}" type="${t}" ${n==='password'?'minlength="6" autocomplete="off"':'autocomplete="email"'} required>${n==='password'?`<button type="button" class="password-eye" data-eye aria-label="Mostrar contraseña">${glyph('eye',0,0,50,43)}</button>`:''}</label>`;
  return '<div class="edition access" data-screen="access">'+stack([
    panel(0,0,941,603,{body:photo('login-cover',0,0,941,746)+`<img class="login-brand" alt="Push App" src="assets/push-app.svg"><i class="auth-rule"></i>`}),
    panel(0,607,941,104,{tag:'h1',body:line('Iniciar <em>sesión</em>',71,6,98,820,626)}),
    panel(47,750,848,121,{tag:'button',art:'apple',attrs:'data-action="apple-demo"',body:line('Ingresar con Apple',175,40,40,730,372)}),
    panel(0,922,941,499,{tag:'form',attrs:'id="auth-form"',body:field('mail',0,'email','email','Mail')+field('lock',139,'password','password','Contraseña')+
      `<label class="remember-ref"><input type="checkbox" name="remember" checked>Recordarme</label><button class="ref-cta submit-ref" type="submit">${line('Iniciar sesión',255,37,48,760,294,'#090909')}</button>`}),
    panel(0,1460,941,137,{body:`<button class="access-link" data-action="reset">¿Olvidaste tu contraseña? <em>Restablecer</em></button><button class="access-link" data-action="register">¿No tenés cuenta? <em>Registrate</em></button>`}),
    panel(0,1625,941,30,{body:'<button class="demo-access" data-action="demo">Acceso de demostración</button>'})
  ],0,1672,'access-stack')+'</div>';
}
function formSecondary(){
 const reg=auth==='register';
 return `<main class="auth secondary-access"><div class="login-photo"><img class="brand" src="assets/push-app.svg" alt="Push App"></div><section><i class="rule"></i><h1>${reg?'Crear <em>cuenta</em>':'Restablecer <em>acceso</em>'}</h1><form id="auth-form">${reg?'<label class="input-row">Nombre<input name="name" autocomplete="given-name" required></label>':''}<label class="input-row">Mail<input name="email" type="email" autocomplete="email" required></label>${reg?'<label class="input-row">Contraseña<input name="password" type="password" minlength="6" autocomplete="off" required></label>':''}<button type="submit" class="primary">${reg?'Crear cuenta':'Restablecer acceso'} →</button></form>${btn('Volver a iniciar sesión','login','text-btn')}<small class="footnote">Acceso de demostración</small></section></main>`;
}
function agendaView(){
  const d=new Date(date+'T12:00:00');const weekday=d.toLocaleDateString('es-AR',{weekday:'long'}),month=d.toLocaleDateString('es-AR',{month:'short'}).replace('.','');const cap=s=>s[0].toUpperCase()+s.slice(1);
  const tabs=Object.keys(classSchedule).map((s,i)=>`<button data-shift="${s}" aria-pressed="${s===shift}" class="material time-tab">${i===0?icon('sun'):glyph(i===1?'sunset':'moon',0,0,54,55)}${s}</button>`).join('');
  const rows=classSchedule[shift].map(([t,name,room,full],i)=>panel(32,805+i*135,880,116,{tag:'button',cls:'material session-row',attrs:`data-time="${t}" ${full?'disabled':''} aria-pressed="${t===time}"`,body:
    line(t,38,37,45,770,130)+line(name,277,22,38,740,0)+line(full?'Cupo completo':room,278,64,27,430,0)}));
  return stack([sceneTitle('Agenda',191,'calendar'),panel(0,263,941,147,{body:'<i class="intro-rule"></i><h2>'+line('Reservar <em>clase</em>',55,33,76,800,561)+'</h2>'+line('Elegí el día y horario de tu próxima clase.',56,115,29,430,550)}),
    panel(34,441,876,118,{tag:'label',cls:'date-source material',body:line(cap(weekday)+', '+d.getDate()+' '+cap(month),183,40,40,750,0)+`<input type="date" id="date" aria-label="Fecha de la clase" min="${today()}" value="${date}">`}),
    panel(34,590,876,100,{cls:'shift-group',body:tabs}),sectionName('Clases disponibles',728,421),...rows,primary(34,1378,876,105,'Reservar sesión','data-action="review"')],148,1538);
}
function wodView(){return stack([sceneTitle('Entrenamiento',400,'info'),panel(30,253,882,399,{art:'wod-hero',body:'<h2>'+line('WOD',42,79,80,820,203)+line('del <em>día</em>',42,150,80,820,278)+'</h2>'+line('CrossFit',75,242,35,570,132)+line('AMRAP 12′',82,314,37,790,189,'#090909')}),
 ...moves.map(([art,l],i)=>panel(31,680+i*119,881,109,{tag:'button',art,attrs:`data-move="${i}"`,body:line(l.split(' ')[0],232,26,57,750,0)+line(l.substring(l.indexOf(' ')+1),[306,278,277][i],35,39,730,[191,151,341][i])})),
 panel(31,1054,881,200,{tag:'button',art:'coach',attrs:'data-action="wod-detail"',body:line('Notas del coach',234,30,40,740,300)+line('Mantené un ritmo constante y buena técnica.',234,81,27,450,543)+line('Si es necesario, regulá la intensidad para sostener',234,117,27,450,596)+line('los 12 minutos.',234,151,27,450,181)}),
 primary(31,1287,880,90,'Comenzar entrenamiento','data-action="start-wod"',37),primary(31,1394,880,90,'Ver movimientos','data-action="show-moves"',33,true)],148,1538);}

function fitView(){
  const stats=photo('fit-metrics',0,241,881,286)+
    line('Sesiones',104,266,25,440,98)+line('12',103,300,52,760,58)+
    line('Calorías',392,266,25,440,89)+line('3.480',390,300,52,760,139)+
    line('Progreso',700,266,25,440,100)+line('+8%',697,297,57,760,128,'var(--lime)')+
    line('Datos demo',42,363,18,520,104,'#c7c7c7')+'<span class="sr-only">Actividad semanal de ejemplo, de lunes a domingo. El domingo tiene la barra más alta.</span>';
  const explore=[
    ['workouts','Workouts','Rutinas guiadas para todos los niveles.','data-action="library"',153,411],
    ['measurements','Mediciones','Controlá tus datos y evolución.','data-page="measurements"',182,333],
    ['movements','Movimientos','Técnica, tutoriales y consejos clave.','data-action="show-moves"',210,369],
    ['history','Historial','Revisá tus entrenamientos y resultados.','data-page="history"',132,421]
  ];
  return stack([panel(31,148,881,527,{body:photo('fit-hero',0,-51,881,293)+'<h1>'+line('My Fit',42,69,80,820,243)+'</h1>'+line('Tu contenido, progreso y',42,153,28,440,308)+line('evolución en un solo lugar.',42,185,28,440,329)+stats}),
    sectionName('Explorar',698,178),...explore.map(([img,title,desc,attrs,w,dw],i)=>panel(33,759+106*i,877,95,{tag:'button',art:img,attrs,body:line(title,187,17,31,760,w)+line(desc,187,52,22,430,dw)})),
    sectionName('Recomendado para hoy',1195,492),
    panel(32,1259,880,228,{tag:'button',cls:'material story',attrs:'data-action="mobility"',body:photo('mobility-photo',0,0,331,228)+'<i class="story-rule"></i>'+line('Movilidad de hombros',361,55,37,760,408)+line('Liberá tensión, ganá rango de',361,103,25,440,338)+line('movimiento y prepará tu cuerpo',361,132,25,440,352)+line('para rendir mejor.',361,161,25,440,204)+disc(802,91)})],148,1538);
}
function accountView(){
  const demo=data.user?.email==='Demo';
  const displayName=demo?'Rober Marrazzo':data.user?.name||'Atleta';
  const initials=displayName.split(/\s+/).slice(0,2).map(s=>s[0]).join('');
  const items=[
    ['profile','Mi perfil','data-action="profile"',148],['plan','Mi abono','data-page="plan"',166],
    ['medical','Certificado médico','data-page="certificate"',346],['promos','Promociones','data-page="promos"',240],
    ['inbox','Notificaciones','data-page="notifications"',266],['exit','Cerrar sesión','data-action="logout"',245]
  ];
  return stack([panel(30,159,883,292,{art:'profile',body:(demo?'':'<span class="profile-initials">'+esc(initials)+'</span>')+
    '<h1>'+line(esc(displayName),285,99,55,790,demo?431:0,'','member-name')+'</h1>'+line('Miembro activo',343,168,31,510,222)}),
    panel(30,479,883,155,{tag:'button',art:'plan',attrs:'data-page="plan"',body:line('Plan actual: <em>Unlimited</em>',222,33,38,770,398)+line('Renueva el 28 Feb',281,91,29,450,257)}),
    ...items.map(([art,title,attrs,w],i)=>panel(30,[666,796,925,1053,1180,1307][i],883,[115,115,114,114,114,115][i],{tag:'button',art:'account-'+art,attrs,body:line(title,176,37,38,745,w)}))],148,1538);
}
function subPage(){
 if(page==='library'){
   return titlebar('Biblioteca My Fit')+Object.keys(library).map((c,i)=>`<button class="menu-row" data-category="${c}" aria-expanded="${category===c}"><span class="menu-icon">${icon(['book','info','stretch','wod'][i])}</span><span class="row-copy"><b>${c}</b></span>${arrow()}</button>${category===c?'<div class="articles">'+library[c].map(([t],i)=>`<button data-article="${i}">${t}${icon('arrow')}</button>`).join('')+'</div>':''}`).join('');
 }
 if(page==='measurements')return titlebar('Mediciones')+'<article class="card"><small class="kicker">Datos de demostración</small><h2>Tu semana</h2><p>12 sesiones · 3.480 calorías · +8% de progreso.</p></article>';
 if(page==='history')return titlebar('Historial')+(data.workouts?.length?data.workouts.slice().reverse().map(w=>'<article class="card"><small class="kicker">Entrenamiento demo</small><h2>WOD del día</h2><p>'+esc(fmt(w.date))+' · AMRAP 12′</p></article>').join(''):'<p class="empty">Todavía no finalizaste entrenamientos en esta demo.</p>')+btn('Ver entrenamientos','go-wod','outline')+btn('Mis reservas','reservations','outline');
 return extraView();
}
function extraView(){
 const titles={reservations:'Mis reservas',plan:'Mi abono',certificate:'Certificado médico',promos:'Promociones',notifications:'Notificaciones'};
 let body='';
 if(page==='reservations'){body=data.reservations.length?data.reservations.map(r=>`<article class="card"><small class="kicker">Reserva confirmada · Demo</small><h2>${esc(classInfo(r.time)[1])}</h2><p>${fmt(r.date)} · ${esc(r.time)} hs</p><button class="outline" data-cancel="${r.id}">Cancelar reserva</button></article>`).join(''):'<p class="empty">Todavía no tenés reservas.</p>';body+=btn('Reservar una clase '+icon('arrow'),'go-agenda');}
 if(page==='plan')body='<div class="card"><i class="rule"></i><h2>Plan <em>Unlimited</em></h2><p>Acceso ilimitado. El plan y la renovación del 28 de febrero son de demostración.</p></div>';
 if(page==='certificate')body=`<article class="card"><small class="kicker">Estado demo</small><h2>${data.certificate?'Presentado':'Sin registrar'}</h2><p>Podés probar cómo se registra la presentación.</p>${btn(data.certificate?'Quitar registro':'Marcar como presentado','certificate-toggle')}</article>`;
 if(page==='promos')body=`<article class="card"><i class="rule"></i><h2>Entrená en <em>equipo</em></h2><p>Beneficio de ejemplo para socios.</p>${btn('Ver beneficio '+icon('arrow'),'promo-detail','outline')}</article>`;
 if(page==='notifications')body=data.notifications.length?data.notifications.map(n=>`<div class="notice">${icon('bell')}<p>${esc(n.text)}</p><button aria-label="Eliminar notificación" data-delete-notice="${n.id}">×</button></div>`).join(''):'<p class="empty">No tenés notificaciones por ahora.</p>';
 return titlebar(titles[page])+body;
}
