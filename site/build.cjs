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
const menuWordmark = `<img class="menu-wordmark menu-wordmark-light" src="/assets/logos/Rob_negro.svg" width="679" height="166" alt=""><img class="menu-wordmark menu-wordmark-dark" src="/assets/logos/Rob_blanco.svg" width="679" height="166" alt="">`;
const header = `<a class="skip" href="#content">${local('Skip to content','Saltar al contenido','Vai al contenuto')}</a><header class="mast"><a href="/" class="signature signature-morph" aria-label="Robertino Marrazzo"><span aria-hidden="true">Rob<span class="signature-suffix"><span class="signature-long">ertino Marrazzo</span><span class="signature-short">GD</span></span></span></a><button type="button" class="menu-key" aria-expanded="false" aria-controls="primary">Menu</button><nav id="primary" class="editorial-menu" data-label-en="Main navigation" data-label-es="Navegación principal" data-label-it="Navigazione principale">
  <div class="menu-grid">
    <div class="menu-column menu-brand" aria-hidden="true">${menuWordmark}<small>Robertino Marrazzo<br>Graphic Design</small></div>
    <div class="menu-column menu-pages">
      <small>${local('Explore','Explorá','Esplora')}</small>
      <a href="/">${local('Home','Inicio','Home')}</a>${links}
    </div>
    <div class="menu-column menu-details">
      <div class="menu-group"><div class="menu-wordmark-mobile" aria-hidden="true">${menuWordmark}</div><small>${local('Contact','Contacto','Contatti')}</small><a href="/contact/">${local('Let’s talk','Hablemos','Parliamone')}</a><a href="mailto:romadgcv@gmail.com">romadgcv@gmail.com</a></div>
      <div class="menu-group"><small>${local('Social','Redes','Social')}</small><a href="https://www.linkedin.com/in/robertinomarrazzo/">LinkedIn</a><a href="https://www.instagram.com/robgd_">Instagram</a></div>
      <div class="menu-group"><small>${local('Preferences','Preferencias','Preferenze')}</small><div class="menu-controls"><div class="langs">${langButtons}</div><button type="button" class="theme" aria-label="Dark mode" aria-pressed="false">◐</button></div></div>
    </div>
  </div>
</nav></header>`;
const social = `<a href="https://www.linkedin.com/in/robertinomarrazzo/">LinkedIn</a><a href="https://www.instagram.com/robgd_">Instagram</a><a href="mailto:romadgcv@gmail.com">Email</a><a href="https://www.behance.net/robertinomarrazzo">Behance</a>`;
const footer = `<footer class="end">
  <a class="end-title" href="mailto:romadgcv@gmail.com">${local('Let’s Connect.','Hablemos.','Parliamone.')}<span class="end-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M6 5h13v13"/></svg></span></a>
  <div class="end-columns">
    <nav class="follow">${local('Follow','Seguime','Seguimi','small')}${social}</nav>
    <nav>${local('Explore','Explorá','Esplora','small')}${links}<a href="/contact/">${local('Contact','Contacto','Contatti')}</a></nav>
  </div>
  <div class="legal">${fromCopy(t=>t.footer[3])}<a href="/"><img class="brandmark" src="/assets/logos/Rob_negro.svg" alt="RobGD"></a>${fromCopy(t=>t.footer[4])}</div>
</footer>`;
const {page,routes} = publisher({production,out,projects,copy,esc,shell:read('index.html').replace('{{extra}}','{{extra}}<link rel="stylesheet" href="/assets/css/signature-morph.css"><script defer src="/assets/js/signature-morph.js"></script>'),header,footer});
fs.mkdirSync(out,{recursive:true});
for(const dir of ['assets','img','videos','projects/push-app/live','projects/estudio-legal-sine/demo','projects/mi-cuenta/demo']) fs.cpSync(dir,path.join(out,dir),{recursive:true});
fs.copyFileSync('projects/push-app/demo.html',path.join(out,'projects/push-app/demo.html'));
require('./videos.cjs')(out);
// Keep the navigation stable: both expressions share the leading “Rob”.
const signatureCss = `
.signature-morph { flex: 0 1 auto; min-width: 0; white-space: nowrap; }
.signature-suffix { display: inline-block; position: relative; }
.signature-long, .signature-short {
  display: inline-block;
  transition: clip-path 340ms cubic-bezier(.22,.74,.24,1), opacity 260ms ease, transform 340ms cubic-bezier(.22,.74,.24,1);
}
.signature-long { clip-path: inset(0 0 0 0); }
.signature-short {
  position: absolute; inset: 0 auto auto 0;
  clip-path: inset(0 100% 0 0); opacity: 0; transform: translateX(4px);
}
.signature-morph[data-compact] .signature-long {
  clip-path: inset(0 100% 0 0); opacity: 0; transform: translateX(-6px);
}
.signature-morph[data-compact] .signature-short {
  clip-path: inset(0 0 0 0); opacity: 1; transform: translateX(0);
}
@media (max-width: 809px) {
  .signature-morph { font-size: clamp(12px, 3.75vw, 17px); }
}
@media (prefers-reduced-motion: reduce) {
  .signature-long, .signature-short { transition: none; }
}
/* Editorial navigation: identity, sections, and utilities. */
header.mast .menu-key {
  display:block;position:relative;flex:0 0 44px;width:44px;height:44px;
  padding:0;font-size:0; overflow:visible; isolation:isolate;
}
header.mast .menu-key::before,header.mast .menu-key::after {
  content:'';position:absolute;top:50%;left:50%;width:26px;height:1.5px;
  background:currentColor;transition:transform 300ms cubic-bezier(.22,.74,.24,1);
}
header.mast .menu-key::before {transform:translate(-50%,calc(-50% - 4.5px))}
header.mast .menu-key::after {transform:translate(-50%,calc(-50% + 4.5px))}
header.mast .menu-key[aria-expanded=true]::before {transform:translate(-50%,-50%) rotate(45deg)}
header.mast .menu-key[aria-expanded=true]::after {transform:translate(-50%,-50%) rotate(-45deg)}
header.mast nav#primary.editorial-menu {
  display:block;position:absolute;inset:100% 0 auto; padding:0;
  height:calc(100vh - 64px);height:calc(100dvh - 64px);overflow-y:auto; overscroll-behavior:contain;
  background:var(--editorial-menu-wash,#efedea); color:var(--ink);border-block:1px solid var(--line);
  opacity:0;visibility:hidden;pointer-events:none; clip-path:inset(0 0 100% 0);
  transition:clip-path 360ms cubic-bezier(.22,.74,.24,1), opacity 240ms ease, visibility 0s linear 360ms;
}
:root[data-theme=dark] { --editorial-menu-wash:var(--wash); }
header.mast nav#primary.editorial-menu.open {
  opacity:1;visibility:visible;pointer-events:auto;clip-path:inset(0);
  transition-delay:0s;
}
.editorial-menu .menu-grid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));min-height:100%}
.editorial-menu .menu-column {padding:clamp(24px,4.2vw,64px);min-width:0}
.editorial-menu .menu-column + .menu-column {border-inline-start:1px solid var(--line)}
.editorial-menu small {display:block;color:var(--muted);font:600 11px/1.35 var(--text-font);text-transform:uppercase;letter-spacing:.11em}
.editorial-menu .menu-brand .menu-wordmark {display:block;width:min(100%, clamp(148px,18vw,268px));height:auto;margin:0 0 17px}
.editorial-menu .menu-wordmark-mobile,
.editorial-menu .menu-brand .menu-wordmark-dark,
.editorial-menu .menu-wordmark-mobile .menu-wordmark-dark,
:root[data-theme=dark] .editorial-menu .menu-wordmark-light {display:none}
:root[data-theme=dark] .editorial-menu .menu-wordmark-dark {display:block}
.editorial-menu .menu-pages > small {margin-bottom:20px}
.editorial-menu .menu-pages a {display:block;width:fit-content;font:500 clamp(32px,4.4vw,70px)/1.07 var(--text-font);letter-spacing:-.06em;padding:3px 0}
.editorial-menu .menu-group + .menu-group {margin-top:30px}
.editorial-menu .menu-group small {margin-bottom:10px}
.editorial-menu .menu-group a {display:block;width:fit-content;font:500 16px/1.45 var(--text-font);overflow-wrap:anywhere}
.editorial-menu .menu-controls {display:flex;align-items:center;gap:14px}
.editorial-menu .menu-controls .theme {margin:0}
@media (max-width: 809px) {
  .editorial-menu .menu-grid {grid-template-columns:1fr}
  main.portfolio-reveal .splash {padding-block:40px}
  .editorial-menu .menu-brand {display:none}
  .editorial-menu .menu-details > .menu-group:first-child {position:relative}
  .editorial-menu .menu-wordmark-mobile {display:block;position:absolute;inset:auto auto calc(100% + 6px) 0;width:min(100%, 112px);pointer-events:none}
  .editorial-menu .menu-wordmark-mobile .menu-wordmark {width:100%;height:auto;vertical-align:top}
  .editorial-menu .menu-column {padding:25px 24px}
  .editorial-menu .menu-column + .menu-column {border-inline-start:0}
  .editorial-menu .menu-details {position:relative;border-block-start:1px solid transparent;display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:20px 14px}
  .editorial-menu .menu-details::before {content:'';position:absolute;inset:-16px 0 auto;border-block-start:1px solid var(--line);pointer-events:none}
  .editorial-menu .menu-group + .menu-group {margin-top:0}
  .editorial-menu .menu-pages a {font-size:clamp(35px,8.8vw,56px)}
}
@media (prefers-reduced-motion: reduce) {
  header.mast nav#primary.editorial-menu, header.mast .menu-key::before, header.mast .menu-key::after {transition:none}
}

:root:not([data-theme=dark]) main.portfolio-reveal .splash,
:root:not([data-theme=dark]) main.portfolio-reveal + footer.end {
  background:var(--editorial-menu-wash,#efedea);
}

/* Home only: the project list covers the sticky contact panel until the end. */
@media (min-height: 570px) and (prefers-reduced-motion: no-preference) {
  main.portfolio-reveal {
    position:relative;z-index:1;background:var(--paper);
  }
  main.portfolio-reveal + footer.end {
    position:sticky;bottom:0;z-index:0;
  }
  main.portfolio-reveal + footer.end:focus-within {
    position:relative;bottom:auto;
  }
}
@media (max-width: 809px) and (min-height: 570px) and (prefers-reduced-motion: no-preference) {
  main.portfolio-reveal + footer.end:not(:focus-within) {bottom:-220px}
}

`;
const signatureJs = `
(() => {
  const name = document.querySelector('.signature-morph');
  if (!name) return;
  let compact = false;
  const sync = () => {
    const next = compact ? window.scrollY > 26 : window.scrollY >= 72;
    if (next !== compact) {
      compact = next;
      name.toggleAttribute('data-compact', compact);
    }
  };
  window.addEventListener('scroll', sync, {passive:true});
  window.addEventListener('pageshow', sync);
  sync();
})();
`;
fs.writeFileSync(path.join(out,'assets/css/signature-morph.css'),signatureCss);
fs.writeFileSync(path.join(out,'assets/js/signature-morph.js'),signatureJs);

// Curated sequence: alternate identity, digital products, and applied design.
const editorialOrder = [
  'chana-resto', 'mi-cuenta', 'gallardo-montali', 'estudio-legal-sine',
  'gloow', 'push-app', 'nicanor', 'sin-querer-queriendo', 'eurorepar',
  'red-mutual', 'buenos-aires-vending', 'control-vehicular', 'ipi-institute',
];
const works = [
  ...editorialOrder.map(slug => projects.find(project => project.slug === slug)).filter(Boolean),
  ...projects.filter(project => !editorialOrder.includes(project.slug)),
];
const href = p=>'/projects/'+p.slug+'/';
const thumbnails = new Map();
function thumb(url) {
  if(!thumbnails.has(url)) thumbnails.set(url,'/assets/thumbs/'+path.basename(url).split('.')[0]+'-'+thumbnails.size+'.webp');
  return thumbnails.get(url);
}
const squareUrl=p=>p.coverSize ? '/assets/thumbs/square-'+p.slug+'.webp' : p.cover;
function cover(p,lazy=true) {
  const width=p.coverSize?.[0] || 1254;
  const url=squareUrl(p),small=thumb(url);
  return `<img src="${esc(url)}" srcset="${esc(small)} 520w, ${esc(url)} ${width}w" sizes="(max-width:809px) calc(100vw - 40px), 46vw" width="${width}" height="${width}"${lazy?' loading="lazy"':''} decoding="async" alt="">`;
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
page('',`<main id="content" class="portfolio-reveal"><section class="splash"><h1>${fromCopy(t=>t.headline[0])}<br>${fromCopy(t=>t.headline[1])}</h1></section><section id="works" class="work-section"><div class="work-tools"><h2 class="rule">${fromCopy(t=>t.featured)}</h2><div class="layouts"><button type="button" class="view-trigger" id="view-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="view-options">${local('View','Vista','Vista')}<i aria-hidden="true"></i></button><div id="view-options" role="menu" aria-labelledby="view-trigger" hidden>${layouts.map(([id,...label])=>`<button type="button" role="menuitemradio" tabindex="-1" data-layout="${id}" aria-checked="${id==='two'}">${local(...label)}</button>`).join('')}</div></div></div><div class="cards" data-mode="two">${works.map(card).join('')}</div></section></main>`, '<link rel="stylesheet" href="/assets/css/teaser-intro.css"><script defer src="/assets/js/teaser-intro.js"></script>');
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
const {archiveTiles,fieldItems}=require('./archive.cjs')({works,href,thumb,local,esc,squareUrl});
page('play',`<main id="content"><div class="field"><div class="orbit">${fieldItems}</div></div><section class="archive"><h1 class="rule">${archive}</h1><div class="tiles">${archiveTiles}</div></section></main>`,'<link rel="stylesheet" href="/assets/css/archive-lens.css"><script defer src="/assets/js/archive-lens.js"></script>');
function moreWorks(index) {
  const pair=[works[(index+1)%works.length],works[(index+works.length-1)%works.length]];
  const cards=pair.map(p=>{
    const name=esc(p.title);
    return `<a class="more-work" href="${href(p)}">
      <h3><span class="roll-window"><span class="roll-label" data-roll="${name}">${name}</span></span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M6 5h13v13"/></svg>
      </h3>
      <div class="more-image"><img src="/assets/thumbs/work-${p.slug}.webp" width="1152" height="720" alt="" loading="lazy" decoding="async"></div>
    </a>`;
  }).join('');
  return `<section class="more-works" id="more-works" aria-labelledby="more-heading">
    <h2 class="rule" id="more-heading" lang="en">More Works</h2>
    <div class="more-grid">${cards}</div>
  </section>`;
}
for(const [i,p] of works.entries()){
  const source = read('projects/'+p.slug+'/index.html');
  if (p.slug === 'mi-cuenta') {
    // The existing product case keeps its interactive hero and three plates.
    const start = source.indexOf('<section class="mi-intro"');
    const end = source.indexOf('<div class="project-nav">', start);
    if (start < 0 || end < 0) throw Error('Missing Mi Cuenta project structure');
    const story = source.slice(start, end).replace('src="/projects/mi-cuenta/demo/"','src="/projects/mi-cuenta/demo/prototype.html"');
    page('projects/'+p.slug,`<main id="content" class="case mi-case"><div id="case-content">${story}${moreWorks(i)}</div></main>`,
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
  page('projects/'+p.slug,`<main id="content" class="case"><div id="case-content">${story}${credits}${moreWorks(i)}</div></main>`,`<link rel="stylesheet" href="/assets/css/motion.css"><script defer src="/assets/js/motion.js"></script>`);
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
async function squareCover(p,dest) {
  const [width,height]=p.coverSize;
  const top=Math.round((width-height)*(p.slug==='sin-querer-queriendo'?0.27:0.5));
  const bottom=width-height-top;
  // Extend only the surrounding surface. Keep every pixel of the layout in frame.
  const source=sharp(p.cover.slice(1));
  const edge=async (y,depth,padding)=>source.clone()
    .extract({left:0,top:y,width,height:depth}).flip()
    .resize(width,padding,{fit:'fill'}).blur(1.6).png().toBuffer();
  // Background-only strips, measured in source pixels from the top and bottom.
  const [a,b]={
    'estudio-legal-sine':[78,36],
    'mi-cuenta':[45,44],
    'gallardo-montali':[36,67],
    'sin-querer-queriendo':[56,94]
  }[p.slug] || [Math.min(top,30),Math.min(bottom,30)];
  const upper=await edge(0,a,top);
  const lower=await edge(height-b,b,bottom);
  await source.extend({top,bottom,left:0,right:0})
    .composite([{input:upper,top:0,left:0},{input:lower,top:top+height,left:0}])
    .webp({quality:92}).toFile(dest);
}
async function makeThumbs() {
  for(const [src,dest] of queue){
    await sharp(path.join(out,src)).autoOrient().resize({width:520,height:520,fit:'inside',withoutEnlargement:true})
      .webp({quality:82}).toFile(path.join(out,dest));
  }
}
// The end-of-case links use landscape applications, independent of the square home grid.
async function workPreview(p) {
  const source={
    'estudio-legal-sine':'/assets/images/estudio-legal-sine/main-v9.webp',
    'gallardo-montali':'/assets/images/gallardo-montali/overview.webp',
    'mi-cuenta':p.cover, 'push-app':p.cover, 'sin-querer-queriendo':p.cover
  }[p.slug] || '/assets/images/digital-applications/'+p.slug+'.webp';
  const width=1152,height=720;
  const image=sharp(source.slice(1));
  // Use only the storefront and the devices in these two landscape previews.
  // Keep the full artboards for the other projects, including their edge labels.
  const {width:srcW,height:srcH}=await image.metadata();
  const scale=Math.min(width/srcW,height/srcH);
  const framedWidth={'sin-querer-queriendo':width,'push-app':1024}[p.slug];
  const w=framedWidth || Math.round(srcW*scale),h=framedWidth ? height : Math.round(srcH*scale);
  const left=Math.floor((width-w)/2),top=Math.floor((height-h)/2);
  await image.resize(w,h).extend({top,bottom:height-h-top,left,right:width-w-left,extendWith:top?'mirror':'copy'})
    .webp({quality:85}).toFile(path.join(out,'assets/thumbs','work-'+p.slug+'.webp'));
}
async function buildImages() {
  for(const p of works.filter(p=>p.coverSize)) await squareCover(p,path.join(out,squareUrl(p)));
  for(const p of works) await workPreview(p);
  await Promise.all([makeThumbs(),makeThumbs()]);
}
buildImages().then(()=>{
  console.log('Built '+routes.length+' pages in three languages, '+projects.length+' projects, '+thumbnails.size+' thumbnails.');
}).catch(error=>{console.error(error);process.exitCode=1;});
