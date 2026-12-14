const fs = require('node:fs');
const path = require('node:path');
const {projects, copy} = require('./content.json');
const production = process.env.VERCEL_ENV === 'production';
const {publisher,origin:publicOrigin} = require('./pages.cjs');
if (production && (process.env.VERCEL_PROJECT_ID !== 'prj_F4x5k7gqdV1RYVAmT1zXp14RhvW4' ||
    process.env.VERCEL_GIT_COMMIT_REF !== 'portfolio-v3')) {
  throw new Error('Production requires the portfolio project and portfolio-v3 branch.');
}
const read = file => fs.readFileSync(file, 'utf8');
const out = 'dist';
const langs = ['en','es','it'];
const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const local = (en,es,it,tag='span') => `<${tag} data-es="${esc(es)}" data-it="${esc(it)}">${esc(en)}</${tag}>`;
const fromCopy = (get,tag) => local(...langs.map(l => get(copy[l])),tag);
const work = local('Work','Proyectos','Progetti'), archive = local('Archive','Archivo','Archivio'), profile = fromCopy(t=>t.nav[0]);
const links = `<a href="/#works">${work}</a><a href="/play/">${archive}</a><a href="/about/">${profile}</a>`;
const langButtons = langs.map(l=>`<button data-lang="${l}" lang="${l}" type="button" aria-label="${({en:'English',es:'Español',it:'Italiano'})[l]}">${l.toUpperCase()}</button>`).join('');
const header = `<a class="skip" href="#content">${local('Skip to content','Saltar al contenido','Vai al contenuto')}</a><header class="mast"><a href="/" class="signature">Robertino Marrazzo</a><button type="button" class="menu-key" aria-expanded="false" aria-controls="primary">Menu</button><nav id="primary">${links}<div class="langs">${langButtons}</div><button type="button" class="theme" aria-label="Dark mode" aria-pressed="false">◐</button></nav></header>`;
const social = `<a href="https://www.linkedin.com/in/robertinomarrazzo/">LinkedIn</a><a href="https://www.instagram.com/robgd_">Instagram</a><a href="mailto:romadgcv@gmail.com">Email</a><a href="https://www.behance.net/robertinomarrazzo">Behance</a>`;
const footer = `<footer class="end">
  <a class="end-title" href="mailto:romadgcv@gmail.com">${local('Let’s Connect.','Hablemos.','Parliamone.')}<span class="end-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M6 5h13v13"/></svg></span></a>
  <div class="end-columns">
    <nav class="follow">${local('Follow','Seguime','Seguimi','small')}${social}</nav>
    <nav>${local('Explore','Explorá','Esplora','small')}${links}<a href="/contact/">${local('Contact','Contacto','Contatti')}</a></nav>
  </div>
  <div class="legal">${fromCopy(t=>t.footer[3])}<a href="/"><img class="brandmark" src="/assets/logos/Rob_negro.svg" alt="RobGD"></a>${fromCopy(t=>t.footer[4])}</div>
</footer>`;
const {page,routes} = publisher({production,out,projects,copy,esc,shell:read('index.html'),header,footer});
fs.mkdirSync(out,{recursive:true});
for(const dir of ['assets','img','videos','projects/push-app/live','projects/estudio-legal-sine/demo','projects/mi-cuenta/demo']) fs.cpSync(dir,path.join(out,dir),{recursive:true});
fs.copyFileSync('projects/push-app/demo.html',path.join(out,'projects/push-app/demo.html'));
require('./videos.cjs')(out);
// Only pin the leading projects. New case studies follow in catalog order.
const featured = ['gloow','red-mutual','estudio-legal-sine','buenos-aires-vending'];
const works = [...featured.map(slug=>projects.find(p=>p.slug===slug)), ...projects.filter(p=>!featured.includes(p.slug))];
const href = p=>'/projects/'+p.slug+'/';
const thumbnails = new Map();
function thumb(url) {
  if(!thumbnails.has(url)) thumbnails.set(url,'/assets/thumbs/'+path.basename(url).split('.')[0]+'-'+thumbnails.size+'.webp');
  return thumbnails.get(url);
}
function cover(p,lazy=true) {
  const [width,height]=p.coverSize || [1254,1254];
  const small=thumb(p.cover);
  return `<img src="${esc(p.cover)}" srcset="${esc(small)} 520w, ${esc(p.cover)} ${width}w" sizes="(max-width:809px) calc(100vw - 40px), 46vw" width="${width}" height="${height}"${lazy?' loading="lazy"':''} decoding="async" alt="">`;
}
function card(p,i) {
  const project = read('projects/'+p.slug+'/index.html');
  const intro = project.match(/<p class="lead"[^>]*>[^<]+<\/p>/)?.[0];
  if (!intro) throw Error('Missing project introduction: '+p.slug);
  // The cover and the optional hover film can have different proportions.
  const movie = project.match(/<video class="cover"[^>]+src="([^"]+\.mp4)"/i)?.[1];
  const preview = movie ? `<video muted playsinline loop preload="none" aria-hidden="true" data-preview="${esc(movie)}"></video>` : '';
  return `<a class="card" href="${href(p)}"><span class="card-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><h3>${esc(p.title)}</h3><div class="card-meta">${local('Category','Categoría','Categoria')}${local(...p.category)}</div>${intro.replace('class="lead"','class="card-note"')}<div class="art-slot"><div class="art">${cover(p,i>1)}${preview}</div></div></a>`;
}
const layouts = [['two','2 columns','2 columnas','2 colonne'],['three','3 columns','3 columnas','3 colonne'],['list','List','Lista','Elenco'],['fan','Fan','Abanico','Ventaglio']];
page('',`<main id="content"><section class="splash"><div class="logo-stage"><div class="logo-field"><img class="brandmark" width="679" height="166" src="/assets/logos/Rob_negro.svg" alt="RobGD"><canvas aria-hidden="true"></canvas></div></div><h1>${fromCopy(t=>t.headline[0])}<br>${fromCopy(t=>t.headline[1])}</h1></section><section id="works" class="work-section"><div class="work-tools"><h2 class="rule">${fromCopy(t=>t.featured)}</h2><div class="layouts"><button type="button" class="view-trigger" id="view-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="view-options">${local('View','Vista','Vista')}<i aria-hidden="true"></i></button><div id="view-options" role="menu" aria-labelledby="view-trigger" hidden>${layouts.map(([id,...label])=>`<button type="button" role="menuitemradio" tabindex="-1" data-layout="${id}" aria-checked="${id==='two'}">${local(...label)}</button>`).join('')}</div></div></div><div class="cards" data-mode="two">${works.map(card).join('')}</div></section></main>`,'<script defer src="/assets/js/logo-field.js"></script>');
const resume = require('./resume.cjs')({local, fromCopy});
const brands = read('site/brands.html').replace('Brands I’ve worked with',fromCopy(t=>t.brands)).replace('class="eyebrow"','class="rule"');
const profileLinks = `<div class="profile-links"><h2>Robertino Marrazzo</h2>
  <nav class="resume-index" aria-label="CV">
    <a href="#experience">${local('Experience','Experiencia','Esperienza')}</a>
    <a href="#education">${local('Education','Formación','Formazione')}</a>
    <a href="#courses">${local('Courses','Cursos','Corsi')}</a>
    <a href="#skills">${local('Skills','Competencias','Competenze')}</a>
    <a href="#languages">${fromCopy(t=>t.facts[4])}</a>
    <a href="#services">${fromCopy(t=>t.services[0])}</a>
  </nav>
  <div><a id="cv" download href="/assets/cv/Robertino-Marrazzo-EN.pdf">${local('One-page CV','CV de una página','CV di una pagina')}</a>${social}</div>
</div>`;
page('about',`<main id="content" class="bio">
  <section class="profile">
    <div class="portrait"><img fetchpriority="high" src="/assets/images/Foto-2.webp" alt="Robertino Marrazzo"><img class="alternate" src="/assets/images/Foto-1.webp" alt=""></div>
    <div class="profile-copy">
      <h1>${local('Hi!','¡Hola!','Ciao!')}</h1>
      ${[0,1,2].map(i=>fromCopy(t=>t.bio[i],'p')).join('')}
      ${local('Originally from Argentina, I’m based in Messina, Italy. I work remotely with clients and creative teams worldwide in Spanish, Italian and English.',
        'Soy argentino y vivo en Mesina, Italia. Trabajo a distancia con clientes y equipos creativos de distintos países en español, italiano e inglés.',
        'Sono argentino e vivo a Messina, in Italia. Collaboro da remoto con clienti e team creativi internazionali in spagnolo, italiano e inglese.','p')}
    </div>
  </section>
  <div class="history">${profileLinks}${resume}</div>
  ${brands}
</main>`);
const contact = read('site/contact.html').replace('Let’s work together',fromCopy(t=>t.cta[0])).replace('<h2>Have a project<br>in mind?</h2>',fromCopy(t=>t.cta[1].replace(/<br\s*\/?>/g,' '),'h1'));
page('contact',`<main id="content">${contact}</main>`,`<script type="application/json" id="form-copy">${JSON.stringify(Object.fromEntries(langs.map(l=>[l,copy[l].contact])))}</script>`);
const groups = [
 ['print','Editorial','Editorial','Editoriale'],['logocolor','Identities','Identidades','Identità'],['logonegro','Wordmarks','Logotipos','Logotipi'],['social','Social','Redes','Social'],['ui','Interfaces','Interfaces','Interfacce']
];
const assets = fs.readdirSync('img').filter(f=>/\.(jpg|png)$/i.test(f));
const items = groups.flatMap(([key,...label])=>assets.filter(f=>f.includes(key)).map(f=>({url:'/img/'+f,label})));
for(const f of fs.readdirSync('videos').filter(f=>f.endsWith('.mp4'))) items.push({url:'/videos/'+f,label:[f.replace(/^(Reel_|Video_)/,'').replace('.mp4','').toUpperCase()]});
const archiveTiles=items.map(({url,label},i)=>{
  const name = l => esc((label[l] || label[0])+' '+(i+1));
  const media = url.endsWith('mp4') ? `<span class="reel">▷</span><strong>${esc(label[0])}</strong>` : `<img src="${esc(thumb(url))}" alt="" loading="lazy" decoding="async">`;
  return `<button class="tile" data-source="${url}" aria-label="${name(0)}" data-label-en="${name(0)}" data-label-es="${name(1)}" data-label-it="${name(2)}">${media}</button>`;
}).join('');
const stills = items.filter(item=>!item.url.endsWith('.mp4'));
const fieldSize = Math.max(49,works.length*2);
let workIndex = 0, stillIndex = 0;
const fieldItems = Array.from({length:fieldSize}, (_,i) => {
  if(i === Math.round(workIndex * (fieldSize-1)/(works.length-1))) {
    const p = works[workIndex++];
    return `<a href="${href(p)}" aria-label="${esc(p.title)}"><img src="${esc(thumb(p.cover))}" decoding="async" alt=""><span>${esc(p.title)}</span></a>`;
  }
  const item = stills[Math.floor(stillIndex++ * stills.length / (fieldSize-works.length))];
  const label = item.label.map(s=>s+' '+(items.indexOf(item)+1));
  return `<button type="button" data-archive-item="${esc(item.url)}"><img src="${esc(thumb(item.url))}" decoding="async" alt="">${local(...label)}</button>`;
}).join('');
page('play',`<main id="content"><div class="field"><div class="orbit">${fieldItems}</div></div><section class="archive"><h1 class="rule">${archive}</h1><div class="tiles">${archiveTiles}</div></section></main>`,'<link rel="stylesheet" href="/assets/css/archive-lens.css"><script defer src="/assets/js/archive-lens.js"></script>');
for(const [i,p] of works.entries()){
  const source = read('projects/'+p.slug+'/index.html');
  if (p.slug === 'mi-cuenta') {
    // The existing product case keeps its interactive hero and three plates.
    const start = source.indexOf('<section class="mi-intro"');
    const end = source.indexOf('<div class="project-nav">', start);
    if (start < 0 || end < 0) throw Error('Missing Mi Cuenta project structure');
    const story = source.slice(start, end).replace('src="/projects/mi-cuenta/demo/"','src="/projects/mi-cuenta/demo/prototype.html"');
    const related = works[(i+1)%works.length];
    const next = `<a class="next" href="${href(related)}"><div>${fromCopy(t=>t.next)}<strong>${esc(related.title)} ↗</strong></div>${cover(related)}</a>`;

    page('projects/'+p.slug,`<main id="content" class="case mi-case"><div id="case-content">${story}${next}</div></main>`,
      `<link rel="stylesheet" href="/assets/css/mi-cuenta-case.css"><script defer src="/assets/js/mi-cuenta-case.js"></script>`);
    continue;
  }
  const start = source.search(/<section class="(?:sine-)?intro">/), end = source.indexOf('<div class="project-nav">',start);
  if(start<0||end<0) throw Error('Missing project structure: '+p.slug);
  let story=source.slice(start,end);
  let demo='';
  if(p.slug==='estudio-legal-sine') {
    demo=story.match(/<section class="sine-demo"[\s\S]*?<\/section>/)?.[0];
    if(!demo) throw Error('Missing Sine prototype');
    story=story.replace(demo,'').replace('class="sine-intro"','class="intro"')
      .replace(/<img class="sine-overview"[^>]+>/,'<section class="cover-wrap">$&</section>')
      .replace('class="project-process sine-process"','class="project-process"')
      .replace('class="gallery"','class="gallery editorial-grid"');
  }
  const related=works[(i+1)%works.length];
  const heroEnd=story.indexOf('</section>');
  const intro=story.slice(0,heroEnd);
  const category=intro.match(/<div class="eyebrow"[^>]*>[^<]+<\/div>/)?.[0];
  if (!category) throw Error('Missing category: '+p.slug);
  const linkName = p.live?.includes('behance.net') ? 'Behance' : local('Website','Sitio web','Sito web');
  const facts=`<div class="case-facts">
    <div>${local('Category','Categoría','Categoria')}${category}</div>
    ${p.live?`<div>${local('Links','Enlaces','Link')}<a href="${esc(p.live)}">${linkName} ↗</a></div>`:''}
  </div>`;
  story=intro.replace(category,'')+facts+story.slice(heroEnd);
  story=story.replace(/<figcaption>(Design \/ Application|Motion \/ Video) — (\d+)<\/figcaption>/g, (_,kind,n) => {
    const labels=kind.startsWith('Design')
      ? [kind,'Diseño / Aplicación','Design / Applicazione']
      : [kind,'Movimiento / Video','Animazione / Video'];
    return local(...labels.map(label=>label+' — '+n),'figcaption');
  });
  // Keep the original, localized concept, challenge and system text with the artwork.
  const steps = story.match(/<p class="process-copy"[^>]*>[^<]+<\/p>/g);
  if (steps?.length !== 3) throw Error('Missing story: '+p.slug);
  const headings = [['Overview','Resumen','Panoramica'],['Problem','Problema','Problema'],['Solution','Solución','Soluzione']];
  const role=p.role && langs.some((l,n)=>p.role[l]!==p.services[n]);
  const overview=steps[1]+(role?local(p.role.en,p.role.es,p.role.it,'p'):'');
  const narrative = [overview,steps[0],steps[2]].map((body,i)=>
    `<article class="process-step">${local(...headings[i],'h2')}${body}</article>`).join('');
  const process = `<section class="project-process"><div class="process-grid">${narrative}</div>${demo}</section>`;
  story = story.replace(/<section class="project-process"[\s\S]*?<\/section>/, process)
    .replace('gallery case-four-up','gallery editorial-grid');
  const credits=`<section class="credits">
    <div>${local('Client','Cliente','Cliente','h3')}<p>${esc(p.client || p.title)}</p></div>
    ${p.year?`<div>${local('Year','Año','Anno','h3')}${Array.isArray(p.year)?local(...p.year,'p'):'<p>'+esc(p.year)+'</p>'}</div>`:''}
    <div>${local('Services','Servicios','Servizi','h3')}${local(...p.services,'p')}</div>
  </section>`;
  const next=`<a class="next" href="${href(related)}">
    <div>${fromCopy(t=>t.next)}<strong>${esc(related.title)} ↗</strong></div>
    ${cover(related)}
  </a>`;

  page('projects/'+p.slug,`<main id="content" class="case"><div id="case-content">${story}${credits}${next}</div></main>`,`<link rel="stylesheet" href="/assets/css/motion.css"><script defer src="/assets/js/motion.js"></script>`);
}
require('./demos.cjs')({production,out});
const sitemap = path.join(out,'sitemap.xml');
if (production) {
  fs.writeFileSync(sitemap, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')}\n</urlset>\n`);
} else if (fs.existsSync(sitemap)) fs.unlinkSync(sitemap);
fs.writeFileSync(path.join(out,'robots.txt'),production ? 'User-agent: *\nAllow: /\nSitemap: '+publicOrigin+'/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
// Keep originals for the viewer. Limit concurrent decodes on small builders.
const sharp = require('sharp');
fs.mkdirSync(path.join(out,'assets/thumbs'),{recursive:true});
const queue=thumbnails.entries();
async function makeThumbs() {
  for(const [src,dest] of queue){
    await sharp(src.slice(1)).autoOrient().resize({width:520,height:520,fit:'inside',withoutEnlargement:true})
      .webp({quality:82}).toFile(path.join(out,dest));
  }
}
Promise.all([makeThumbs(),makeThumbs()]).then(()=>{
  console.log('Built '+routes.length+' pages in three languages, '+projects.length+' projects, '+thumbnails.size+' thumbnails.');
}).catch(error=>{console.error(error);process.exitCode=1;});
