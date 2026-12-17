import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import data from './content.json' with {type:'json'}
import {wordmark, digitalMark, microMark, favicon, studioDescriptor} from './brand.mjs'

// The existing media pipeline verifies and assembles the three split MP4 files.
const local = process.argv.includes('--local')
if (!local) execFileSync(process.execPath,['scripts/build-portfolio.cjs'],{stdio:'inherit'})
const dir = local ? 'preview' : 'dist'
const write = (route,body) => {
  const file=path.join(dir,route)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,body)
}
for (const file of ['style.css','client.js']) write(file,fs.readFileSync('v4/'+file))
write('favicon.svg',favicon)
// Keep the isolated demos inside their host even with independent browser zoom.
if (!local) for(const slug of ['mi-cuenta','estudio-legal-sine']){
  const route='projects/'+slug+'/demo/index.html'
  const source=fs.readFileSync(path.join(dir,route),'utf8')
  const sync=`<script>
  if(parent!==window){
    addEventListener('message',event=>{
      if(event.source!==parent || event.data?.type!=='portfolio-frame')return
      const {width,height}=event.data
      if(!Number.isFinite(width)||!Number.isFinite(height)||width<240||height<240)return
      const right=Math.max(0,document.documentElement.clientWidth-width)
      const bottom=Math.max(0,innerHeight-height)
      let style=document.getElementById('frame-bounds')
      if(!style){style=document.createElement('style');style.id='frame-bounds';document.head.append(style)}
      style.textContent='body{max-width:'+width+'px!important;margin-inline:0!important}.bnav,.overlay{right:'+right+'px!important;bottom:'+bottom+'px!important}.toast{left:'+Math.min(width,document.documentElement.clientWidth)/2+'px!important}'
    })
  }
  </script>`
  write(route,source.replace('</body>',sync+'</body>'))
}
const domain='https://robertinomarrazzo.com'
const asset = src => (local?domain:'')+'/'+src.replace(/^\//,'')
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const languages=['en','es','it']
const prefix=l=>l==='en'?'':'/'+l
const rm='Robertino Marrazzo'
const email='romadgcv@gmail.com', wa='https://wa.me/3513848087'
const ig='https://www.instagram.com/robgd_', li='https://www.linkedin.com/in/robertinomarrazzo/', be='https://www.behance.net/robertinomarrazzo'
const social=`<a href="${ig}">Instagram</a><a href="${li}">LinkedIn</a><a href="${be}">Behance</a>`
const pathOf=p=>'/projects/'+p.slug+'/'
const movies=[0,2,7,10,12]
const films=movies.map(i=>data.projectData[i].video||data.projectData[i].image)
const prototypes={3:'demo/',4:'live/?demo=1',6:'demo/'}
const stories=[
 ['A shopfront that speaks to kids and parents','Una vidriera para grandes y chicos','Una vetrina per grandi e piccoli'],
 ['A creative agency signs its name in colour','Una agencia que firma con color','Un’agenzia che si firma a colori'],
 ['Bringing the atmosphere of the table to the feed','De la mesa de Chaná a las redes','Dalla tavola di Chaná ai social'],
 ['One law firm between Argentina and Italy','Un estudio jurídico entre Argentina e Italia','Uno studio legale tra Argentina e Italia'],
 ['From booking a class to the last rep','Desde la reserva hasta la última repetición','Dalla prenotazione all’ultima ripetizione'],
 ['Showing the craft behind precious metals','El oficio detrás de los metales preciosos','Il mestiere dietro i metalli preziosi'],
 ['A clearer view of your account','Tu cuenta, de un vistazo','Il tuo conto a colpo d’occhio'],
 ['Giving a restaurant its own voice','Una voz propia para Nicanor','Una voce tutta sua per Nicanor'],
 ['One identity across a network of mutuals','Una identidad para una red de mutuales','Un’identità per una rete di mutue'],
 ['Making the workplace coffee break visible','La pausa del café en el trabajo','La pausa caffè al lavoro'],
 ['A global identity meets the local workshop','Una marca global en el taller de barrio','Un marchio globale in officina'],
 ['Helping students find the right course','Una guía visual para elegir qué estudiar','Una guida visiva per scegliere cosa studiare'],
 ['Making vehicle inspections easier to understand','La revisión vehicular, paso a paso','La revisione auto, passo dopo passo']
]
const sectors=[
 ['Retail','Comercio','Retail'],['Marketing'],['Hospitality','Gastronomía','Ristorazione'],
 ['Legal','Derecho','Legale'],['Fitness'],['Jewellery','Joyería','Gioielleria'],
 ['Finance','Finanzas','Finanza'],['Hospitality','Gastronomía','Ristorazione'],
 ['Mutual services','Mutuales','Mutue'],['Vending'],['Automotive','Automotor','Automotive'],
 ['Education','Educación','Istruzione'],['Road safety','Seguridad vial','Sicurezza stradale']
]
const arrow='<svg aria-hidden="true" style="display:inline-block;width:.92em;height:.92em;margin-left:.32em;vertical-align:-.05em;flex:none" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 18 18 2M3 2h15v15"/></svg>'

const image=(src,alt='',priority=false)=>`<img src="${asset(src)}" alt="${esc(alt)}" decoding="async" ${priority?'fetchpriority="high"':'loading="lazy"'}>`
const urlList=[]
for(const [n,lang] of languages.entries()){
  const t=(...a)=>a[n]||a[0]
  const c=data.i18n[lang], f=data.contactTranslations[lang], pf=c.proof
  const descriptor=studioDescriptor[lang]
  const root=prefix(lang), work=c.footer[0], contact=c.nav[2]
  const close=t('Close','Cerrar','Chiudi'), top=t('Back to top','Volver arriba','Torna su')
  const start=t('Start a project','Iniciar un proyecto','Inizia un progetto')
  const launch=t('View project','Ver proyecto','Vedi progetto')
  const pause=t('Pause motion','Pausar movimiento','Pausa animazioni'), play=t('Resume motion','Reanudar movimiento','Riprendi animazioni')
  const labels=data.processLabels[lang]
  const projects=data.projectData.map((p,i)=>{
    const [category,services,description]=data.caseI18n[lang]?.[i]??[p.category,p.services,p.description]
    const sector=t(...sectors[i]),line=t(...stories[i])
    const tags=[sector,...category.split(/ \/ | · /).map(x=>x.toLowerCase().replace(/^./,z=>z.toUpperCase()).replace('Ux/ui','UX/UI'))]
    return {...p,i,category,services,description,line,sector,tags,href:root+pathOf(p),process:data.projectProcess[p.slug][lang]}
  })
  const chips=(p,count=4)=>`<span class="chips">${p.tags.slice(0,count).map(x=>`<span>${esc(x)}</span>`).join('')}</span>`
  const formLink=root+'/contact/#brief'
  const langNav=route=>`<div class="langs">${languages.map(l=>`<a lang="${l}" hreflang="${l}" href="${prefix(l)+route}" ${lang===l?'aria-current="true"':''}>${l.toUpperCase()}</a>`).join('')}</div>`
  const marquee=(text,link,stamp)=>`<a class="marquee" href="${link}" aria-label="${text}"><span aria-hidden="true">${Array(6).fill(`<span>${text}<i>${stamp}</i></span>`).join('')}</span></a>`
  function page(route,title,content,{description=c.hero,pic=projects[0].cover,dark=false,extra=''}={}){
    const home=route==='/', url=domain+root+route
    const name=home?'Robertino — '+descriptor:title+' — '+rm
    const share=domain+'/'+pic.replace(/^\//,'')
    const metadata={'@context':'https://schema.org','@type':home?'ProfilePage':route.includes('projects/')?'CreativeWork':'WebPage',name,description,url,image:share,inLanguage:lang,[home?'mainEntity':'author']:{'@type':'Person',name:rm,sameAs:[li,be,ig]}}
    const nav=`<header><div class="id"><a class="brand-nav" href="${root}/" aria-label="Robertino — ${descriptor}">${digitalMark}${microMark}</a>${home?'':`<span>${esc(title)}</span>`}</div>
    <a class="contact-link" href="${route==='/contact/'?ig:root+'/contact/'}">${route==='/contact/'?'@robgd_':c.cta[3]}</a>
    <button id="menu" aria-label="${t('Menu','Menú','Menu')}" aria-controls="panel" aria-expanded="false"><span></span></button></header>
    <div id="shade"></div><nav id="panel" inert aria-label="${t('Navigation','Navegación','Navigazione')}">
    <div class="big-links">${['work','about','services','contact'].map((key,i)=>`<a href="${root}/${key}/">${[work,...c.nav][i]}</a>`).join('')}</div>
    <div class="panel-base"><div><a href="${formLink}">${start}</a><a href="mailto:${email}">${email}</a><button hidden id="motion" data-play="${play}" data-pause="${pause}" aria-label="${pause}"></button></div>${langNav(route)}</div></nav>`
    const foot=`<footer><div class="foot-top"><a href="${formLink}">${start}${arrow}</a><a href="${root}/contact/">${c.cta[3]}${arrow}</a><a href="${li}">LinkedIn${arrow}</a><a href="${home?ig:'#top'}">${home?'@robgd_':top+' ↑'}</a></div>
    ${home?marquee(c.cta[0],formLink,contact):`<div class="details"><div>Messina — Italia<br><a href="mailto:${email}">${email}</a></div><div>${social}</div></div>`}
    <div class="foot-base"><span>© ${rm} — 2026</span>${langNav(route)}</div>${home?'':`<div class="brand-footer" aria-label="Robertino — ${descriptor}">${wordmark}<p class="brand-descriptor">${descriptor}</p></div>`}</footer>`
    write(root+route+'index.html',`<!doctype html><html lang="${lang}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(name)}</title><meta name="description" content="${esc(description)}">
    <meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${share}"><meta property="og:url" content="${url}"><meta name="twitter:card" content="summary_large_image">
    <link rel="canonical" href="${url}">${languages.map(l=>`<link rel="alternate" hreflang="${l}" href="${domain+prefix(l)+route}">`).join('')}<link rel="alternate" hreflang="x-default" href="${domain+route}">
    <script type="application/ld+json">${JSON.stringify(metadata)}</script>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="robots" content="noindex, nofollow"><link rel="stylesheet" href="/style.css"><script defer src="/client.js"></script></head>
    <body id="top" class="${dark?'dark':''} ${home?'home':''}"><a class="skip" href="#main">${t('Skip to content','Saltar al contenido','Vai al contenuto')}</a>
    ${nav}<main id="main">${content}</main>${foot}${extra}
    
    <div id="pointer" aria-hidden="true"><span>${t('View','Ver','Vedi')}</span></div></body></html>`)
    urlList.push(url)
  }

  const opening=`<div class="stage"><div class="reel">${image(projects[0].cover,'',true)}<video muted playsinline preload="none" data-reel="${films.map(asset).join('|')}" aria-hidden="true"></video>
    </div><a class="signature" href="#selection" aria-label="${rm} — ${c.featured}">${wordmark}<p class="brand-descriptor">${descriptor}</p></a></div>
    <div class="paper"><h1 class="statement" id="selection">${c.headline.join('<br>')}</h1>`
  const features=projects.slice(0,6).map(p=>`<a class="feature" href="${p.href}">${image(p.cover,p.title)}
    ${p.video?`<video muted loop playsinline preload="none" data-loop="${asset(p.video)}" aria-hidden="true"></video>`:''}
    <span class="pitch">${p.line}</span><div class="legend"><h2>${esc(p.title)}</h2>${chips(p)}</div></a>`).join('')
  const rail=`<section class="rail" aria-label="${c.moreProjects}"><div class="strip">${projects.slice(6).map(p=>`<a href="${p.href}"><div>${image(p.cover)}<small>${p.title}</small></div><h2>${p.line}</h2></a>`).join('')}</div>
    <div class="rail-nav"><button aria-label="${c.prev}" data-dir="-1">←</button><a class="pill" href="${root}/work/">${c.work}</a><button aria-label="${c.next}" data-dir="1">→</button></div></section>`
  page('/','',opening+`<div class="features">${features}</div>`+marquee(c.moreProjects,root+'/work/',work)+
    `<section class="note"><p>${c.hero} ${c.about[2]}</p><a class="pill" href="${root}/about/">${c.about[3]}</a></section>`+rail+'</div>')

  const shelf=projects.map(p=>`<a class="row" href="${p.href}"><h2><small>${p.title}</small> ${p.line}</h2>${chips(p,2)}${image(p.cover)}</a>`).join('')
  page('/work/',work,`<div class="banner lemon"><h1>${c.headline.join(' ')}</h1></div><section class="index">${shelf}</section>`)

  const clients=`<section class="clients"><h2>${c.brands}</h2><div>${data.brands.map(([src,alt])=>image(src,alt)).join('')}</div></section>`
  const cv=`<a href="${asset('assets/cv/Robertino-Marrazzo-'+lang.toUpperCase()+'.pdf')}" download>${pf[0]} ↓</a>`
  page('/about/',c.nav[0],`<div class="banner"><h1>${c.about[1]}</h1></div>
    <div class="chapter"><div class="profile">${image('assets/images/Foto-2.webp',rm,true)}<div>${c.bio.map(p=>`<p>${p}</p>`).join('')}${cv}</div></div>
    <section class="experience"><small>${pf[1]}</small><h2>${pf[2]}</h2>${['Fordevs Agency','Business Media Lab','Red Mutual'].map((name,i)=>`<article><h3>${name}</h3><div>${pf[3+i*3]}<br>${pf[4+i*3]}</div><p>${pf[5+i*3]}</p></article>`).join('')}
    <a class="pill" href="${li}">${pf[12]}${arrow}</a></section>${clients}</div>`,{dark:true,pic:'assets/images/Foto-2.webp'})
  page('/services/',c.nav[1],`<div class="banner"><h1>${c.services[1]}</h1></div>
    <div class="chapter"><div class="services">${c.services[2].map((s,i)=>{const p=projects[[0,2,3,5][i]]
      return `<article><div><h2>${s}</h2><p>${c.services[3][i]}</p><a class="pill" href="${p.href}">${p.title}${arrow}</a></div><a href="${p.href}">${image(p.cover,p.title)}</a></article>`}).join('')}</div></div>`,{dark:true})

  const field=(key,type,auto,required=true)=>`<label>${f[key]}<input name="${key}" type="${type}" autocomplete="${auto}" maxlength="${type==='email'?254:120}" ${required?'required':''}></label>`
  const brief=`<form id="brief" action="https://formspree.io/f/xwloyzbl" method="post" data-error="${f.error}" data-success="${f.success}" data-sending="${f.sending}">
    <input type="hidden" name="_subject" value="Robertino Marrazzo — Portfolio"><input hidden name="_gotcha" tabindex="-1" autocomplete="off">
    <div><h2>${c.cta[1]}</h2><div>${field('name','text','name')}${field('email','email','email')}${field('brand','text','organization',false)}${field('location','text','address-level2',false)}</div></div>
    <div><h2>${f.service}</h2><div><select aria-label="${f.service}" required name="service"><option value="">—</option>${['branding','social','digital','editorial','other'].map(k=>`<option value="${data.contactTranslations.en[k]}">${f[k]}</option>`).join('')}</select>
    <label>${f.message}<textarea rows="4" name="message" maxlength="5000" required></textarea></label>
    <p>${f.privacy}</p><button class="pill">${f.send}${arrow}</button><p role="status"></p></div></div></form>`
  page('/contact/',contact,`<div class="talk"><h1>${c.talk}.</h1></div><div class="addresses">
    <div>${start.toUpperCase()}<a href="mailto:${email}">${email}</a><a href="#brief">${f.message} ↓</a></div>
    <div>${rm.toUpperCase()}<p>${c.facts[1]}<br>${c.facts[2]}</p>${cv}</div>
    <div>${contact.toUpperCase()}<a href="${wa}">${f.whatsapp}${arrow}</a><p>Español · Italiano · English</p></div>
    <div>${social}</div></div>${brief}`,{dark:true,description:f.intro})

  function demo(p){
    const src=asset(pathOf(p)+prototypes[p.i]), large=p.i===3
    const note=large?t('Concept in Spanish with a demo form. This is not the firm’s official website.','Prototipo en español con formulario de prueba. El sitio oficial del estudio no está publicado aquí.','Concept in spagnolo con modulo dimostrativo. Il sito ufficiale dello studio non è pubblicato qui.'):
      p.i===6?t('Prototype in Spanish with sample data. No real transactions.','Prototipo en español con datos de ejemplo y sin transacciones reales.','Prototipo in spagnolo con dati di esempio, senza transazioni reali.'):
      t('Interactive fitness prototype in Spanish.','Prototipo interactivo de fitness en español.','Prototipo interattivo di fitness in spagnolo.')
    return `<section id="demo" class="demo ${large?'desktop':'mobile'}"><div><h2>${t('Try the prototype','Probá el prototipo','Prova il prototipo')}</h2><p>${note}</p><a target="_blank" rel="noopener" class="pill" href="${src}">${t('Open demo','Abrir demo','Apri demo')}${arrow}</a></div>
    <div class="frame"><iframe src="${src}" title="${p.title} — Demo" lang="es" loading="lazy" ${p.i===4?'':'sandbox="allow-forms allow-scripts"'} referrerpolicy="no-referrer"></iframe></div></section>`
  }
  function caseStudy(p){
    const {slug,i,process}=p, hero=p.video||p.image, next=projects[(i+1)%projects.length]
    const app=i in prototypes, video=hero.endsWith('.mp4')
    const intro=`<div class="case-title"><div><small>${p.title}</small><h1>${p.line}</h1></div></div>`
    const lead=`<div class="hero ${i===4||i===6?'square':''} ${app?'app-hero':''}">${video?`<video muted playsinline loop preload="none" data-loop="${asset(hero)}" poster="${asset(p.cover)}" controls aria-label="${p.title}"></video>`:image(hero,p.title,true)}</div>`
    const context=`<section class="context"><div><p>${esc(p.description)}</p><a href="#process" class="pill">${labels[0]} ↓</a></div>
    <dl><dt>${t('Sector','Sector','Settore')}</dt><dd>${p.sector}</dd><dt>${c.meta[2]}</dt><dd>${esc(p.services)}</dd>
    ${p.year?`<dt>${c.meta[1]}</dt><dd>${p.year.replace('Present',t('Present','Actualidad','Presente'))}</dd>`:''}
    ${p.live&&!p.live.includes('behance')?`<dd><a href="${p.live}">${new URL(p.live).hostname}${arrow}</a></dd>`:''}</dl></section>`
    const step=k=>`<section class="step" ${k===0?'id="process"':''}><h2>${labels[k+1]}</h2><p>${esc(process[k])}</p></section>`
    function figure(src,alt,caption='',wide=false){
      const label=p.title+' — '+alt, movie=src.endsWith('.mp4')
      return `<figure class="${wide?'wide':''}">${movie?
        `<video src="${asset(src)}#t=0.1" preload="metadata" playsinline controls aria-label="${esc(label)}"></video>`:
        `<a class="zoom" href="${asset(src)}" aria-label="${esc(label)}">${image(src,label)}</a>`}
        <figcaption><strong>${esc(alt)}</strong>${caption?`<p>${esc(caption)}</p>`:''}</figcaption></figure>`
    }
    const group=(figs,cl='')=>`<div class="gallery ${cl}">${figs.join('')}</div>`
    const kit=data.kits[slug]?.[n+1], digital=data.cases[slug]?.[n+1]
    const boards=kit?group(kit.map((v,k)=>figure('assets/images/brand-kit/'+slug+'/0'+(k+1)+'.webp',
      k?t('Visual system','Sistema visual','Sistema visivo'):c.services[2][0],v))):''
    const communication=digital?group([figure('assets/images/digital-applications/'+slug+'.webp',i===5?t('Digital and print marketing','Marketing digital e impreso','Marketing digitale e stampa'):t('Digital brand applications','Aplicaciones digitales de marca','Applicazioni digitali del brand'),digital,true)]):''
    const art=p.gallery.map((src,k)=>figure(src,p.galleryLabels?.[lang][k]??((src.endsWith('mp4')?'Video':t('Campaign','Campaña','Campagna'))+' 0'+(k+1)),
      p.galleryDescriptions?.[lang][k]??(i===4?data.descriptions[lang][k][1]:''),p.gallery.length===3&&k===2))
    const layout=i===0?'retail':app?'boards':'stories'
    const first=group(art.slice(0,2),layout),last=group(art.slice(2),layout)
    let body
    if(app) body=step(0)+demo(p)+step(1)+first+step(2)+last
    else if(i===0) body=step(0)+first+step(1)+boards+step(2)+last
    else if(i===5) body=step(0)+communication+step(1)+group(art.slice(0,4),'four')+boards+step(2)+group(art.slice(4),'four')
    else if(i===1||i===8||i===11) body=step(0)+boards+step(1)+communication+first+step(2)+last
    else if(i===2||i===7) body=step(0)+first+step(1)+communication+last+step(2)+boards
    else body=step(0)+communication+step(1)+first+last+step(2)+boards
    const ending=`<section class="next">${image(next.cover)}<a href="${next.href}"><span><small>${t('Up next','Siguiente proyecto','Prossimo progetto')}</small>${next.title}</span><small>${launch}${arrow}</small></a><a href="${root}/work/">← ${work}</a></section>`
    page(pathOf(p),p.title,`<article class="case"><div class="case-opening">${intro+lead}</div>${context}${body}</article>`+ending,
      {description:p.description,pic:p.cover,extra:`<dialog aria-label="${esc(p.title)}"><button aria-label="${close}">×</button><img alt=""></dialog>`})
  }
  projects.forEach(caseStudy)
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urlList.map(url=>`<url><loc>${url}</loc></url>`).join('')+'</urlset>')
write('robots.txt',process.env.VERCEL_ENV==='production'?'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
// Prevent missing original media, demo routes, or broken internal links on deploy.
const resources = new Set()
for (const url of urlList) {
  const html=fs.readFileSync(path.join(dir,new URL(url).pathname,'index.html'),'utf8')
  if (/undefined|\[object Object\]/.test(html) || (html.match(/<h1/g)||[]).length!==1) throw Error(url)
  for(const [,value] of html.matchAll(/(?:href|src|poster|data-loop|data-reel)="([^"]+)"/g)){
    for(const entry of value.split('|')){
      if(!entry.startsWith('/'))continue
      const {pathname,hash}=new URL(entry,url)
      const file=path.join(dir,pathname,pathname.endsWith('/')?'index.html':'')
      if(!fs.existsSync(file))throw Error('Missing '+entry+' in '+url)
      if(hash&&hash!=='#t=0.1'&&!fs.readFileSync(file,'utf8').includes('id="'+hash.slice(1)+'"'))throw Error('Missing anchor '+entry)
      resources.add(file)
    }
  }
}
console.log(resources.size+' local destinations verified.')
console.log(urlList.length+' pages generated.')

// Non-indexed visual regression page for previews only.
if(process.env.VERCEL_ENV==='preview'){
  const samples=[['mi-cuenta',390],['estudio-legal-sine',375],['push-app',320]]
  write('checks/index.html','<!doctype html><html lang="es"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Prueba de prototipos</title><style>body{display:flex;gap:12px;background:#282828}iframe{border:none;flex:none}</style><body>'+
    samples.map(([slug,width])=>'<iframe title="'+slug+'" width="'+width+'" height="844" src="/es/projects/'+slug+'/#demo"></iframe>').join('')+'</body></html>')
}
