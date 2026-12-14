const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://robertinomarrazzo.com';
const languages = ['en','es','it'];
const prefix = lang => lang==='en' ? '' : '/'+lang;
const json = value => JSON.stringify(value).replaceAll('<','\\u003c');
const titles = {
  '': ['Robertino Marrazzo | Senior Graphic Designer','Robertino Marrazzo | Diseñador gráfico senior','Robertino Marrazzo | Graphic designer senior'],
  about: ['Robertino Marrazzo | Design experience & CV','Robertino Marrazzo | Experiencia, formación y CV','Robertino Marrazzo | Esperienza, formazione e CV'],
  play: ['Visual archive | Graphic design and motion','Archivo visual | Diseño gráfico y animación','Archivio visivo | Grafica e animazione'],
  contact: ['Contact Robertino Marrazzo | Design projects','Contacto con Robertino Marrazzo | Proyectos de diseño','Contatta Robertino Marrazzo | Progetti di design']
};
const descriptions = {
  '': [
    'Explore brand identities, campaigns, editorial design and UX/UI by Robertino Marrazzo, a senior graphic designer based in Messina, Italy.',
    'Portfolio de Robertino Marrazzo, diseñador gráfico argentino en Italia. Proyectos de identidad visual, branding, publicidad, diseño editorial y UX/UI.',
    'Portfolio di Robertino Marrazzo, graphic designer argentino a Messina. Identità visiva, branding, campagne pubblicitarie, grafica editoriale e UX/UI.'
  ],
  about: [
    'Explore my work history from Santa Fe to Messina, my degree in Visual Communication Design at UNL, design courses and software skills. Download my CV.',
    'Mi trayectoria desde 2004 en Argentina e Italia, mi formación en Diseño de la Comunicación Visual en la UNL, cursos, habilidades y CV descargable.',
    'Il mio percorso dal 2004 tra Argentina e Italia, la laurea in Design della Comunicazione Visiva alla UNL, i corsi, le competenze e il CV da scaricare.'
  ],
  play: [
    'Explore the RobGD visual archive with branding, print design, UX/UI and motion projects from Robertino Marrazzo’s portfolio and Behance.',
    'Explorá el archivo visual de RobGD con proyectos de identidad, diseño editorial, UX/UI y animación del portfolio y Behance de Robertino Marrazzo.',
    'Esplora l’archivio visivo RobGD di Robertino Marrazzo con progetti di identità visiva, grafica editoriale, UX/UI e animazione dal portfolio e da Behance.'
  ],
  contact: [
    'Contact Robertino Marrazzo about brand identity, editorial design, websites or UX/UI. Based in Messina, Italy and available for remote projects worldwide.',
    'Hablemos de tu próximo proyecto de branding, diseño editorial, diseño web o UX/UI. Trabajo desde Italia con marcas y equipos de todo el mundo.',
    'Contatta Robertino Marrazzo per progetti di branding, grafica editoriale, siti web o UX/UI. Lavoro da Messina con clienti in Italia e all’estero.'
  ]
};
const focus = {
  'gloow': ['Visual identity & art direction','Identidad visual y dirección de arte','Identità visiva e direzione artistica'],
  'red-mutual': ['Corporate identity & campaigns','Identidad institucional y campañas','Identità aziendale e campagne'],
  'mi-cuenta': ['Mobile UX/UI design','Diseño UX/UI móvil','Design UX/UI mobile'],
  'estudio-legal-sine': ['Law firm web design & UX/UI','Diseño web y UX/UI para estudio jurídico','Web design e UX/UI per studio legale'],
  'buenos-aires-vending': ['Branding & social campaigns','Branding y campañas en redes','Branding e campagne social'],
  'chana-resto': ['Restaurant branding','Branding gastronómico','Branding per la ristorazione'],
  'control-vehicular': ['Digital advertising','Publicidad digital','Pubblicità digitale'],
  'nicanor': ['Art direction & social media','Dirección de arte y redes sociales','Direzione artistica e social media'],
  'ipi-institute': ['Education branding','Identidad visual educativa','Identità visiva per la formazione'],
  'eurorepar': ['Automotive campaigns','Campañas para el sector automotor','Campagne per il settore auto'],
  'push-app': ['Fitness app UX/UI & branding','UX/UI y branding para app de fitness','UX/UI e branding per app di fitness'],
  'gallardo-montali': ['Print & digital design','Diseño gráfico y digital','Design per stampa e digitale'],
  'sin-querer-queriendo': ['Retail branding & packaging','Identidad comercial y packaging','Branding retail e packaging']
};

// The original plates are shared. Their screen reader and viewer labels follow the current language.
const imageLabels=[
  ['selected visual application','aplicación gráfica','applicazione grafica'],
  ['project overview','presentación del proyecto','presentazione del progetto'],
  ['identity cover','portada de identidad visual','copertina dell’identità visiva'],
  ['Brand Identity','Identidad de marca','Identità di marca'],
  ['Visual system','Sistema visual','Sistema visivo'],
  ['Product experience','Experiencia de producto','Esperienza di prodotto'],
  ['Brand in use','Aplicaciones de marca','Applicazioni del marchio'],
  ['marketing applications','piezas de marketing','materiali di marketing'],
  ['Gold jewellery','Joyas de oro','Gioielli in oro'],
  ['Design and value','Diseño y valor','Design e valore'],
  ['Unique pieces','Piezas únicas','Pezzi unici'],
  ['Professional appraisal','Tasación profesional','Valutazione professionale'],
  ['Gold-bar certificate','Certificado de lingote de oro','Certificato del lingotto d’oro'],
  ['Precious metals','Metales preciosos','Metalli preziosi'],
  ['Iconography System','Sistema de iconos','Sistema di icone'],
  ['Retail &amp; Environmental Graphics','Gráfica comercial y ambiental','Grafica per il punto vendita e gli spazi'],
  ['Packaging &amp; Brand Applications','Packaging y aplicaciones de marca','Packaging e applicazioni del marchio'],
  ['Digital Brand Applications','Aplicaciones digitales de marca','Applicazioni digitali del marchio'],
  ['responsive website concept','propuesta de diseño web adaptable','concept per sito web responsive'],
  ['Design System &amp; UI Kit','Sistema de diseño y kit de interfaz','Sistema di design e kit UI'],
  ['Responsive Web Experience','Experiencia web adaptable','Esperienza web responsive'],
  ['Mobile App Experience','Experiencia en la aplicación móvil','Esperienza nell’app mobile']
];
function translateImages(html,lang) {
  return html.replace(/<img [^>]*\balt="([^"]+)"[^>]*>/g,(tag,en)=>{
    const labels=imageLabels.find(([key])=>en.toLowerCase().includes(key.toLowerCase()));
    if(!labels)return tag;
    const [key,es,it]=labels;
    const at=en.toLowerCase().indexOf(key.toLowerCase());
    const versions=[en,...[es,it].map(str=>en.slice(0,at)+str+en.slice(at+key.length))];
    return tag.replace('alt="'+en+'"',()=> 'alt="'+versions[languages.indexOf(lang)]+'" '+languages.map((l,i)=>'data-alt-'+l+'="'+versions[i]+'"').join(' '));
  });
}
// Keep demos, assets, anchor-only links and external URLs independent of the UI locale.
function localize(html,lang,copy,esc) {
  const ui = {
    es:{selected:'Trabajo seleccionado',selectedSub:'Aplicaciones de diseño',menu:'Menú',theme:'Modo oscuro',form:'Consulta de proyecto'},
    it:{selected:'Lavori selezionati',selectedSub:'Applicazioni di design',menu:'Menu',theme:'Modalità scura',form:'Richiesta di progetto'}
  }[lang];
  if(lang==='en')return html;
  const labels=copy.contact;
  return html.replace(/<([a-z0-9]+)\b([^>]* data-es="[^"]*"[^>]*)>([^<]*)<\/\1>/g, (_,tag,attrs,en)=>{
    const text=attrs.match(new RegExp(' data-'+lang+'="([^"]*)"'))[1];
    return '<'+tag+attrs+' data-en="'+en.replaceAll('"','&quot;')+'">'+text+'</'+tag+'>';
  }).replace(/(<a [^>]*?href=")(\/(?:about\/|play\/|contact\/|projects\/[\w-]+\/)?)(?=["#])/g,'$1'+prefix(lang)+'$2')
    .replace('Robertino-Marrazzo-EN.pdf','Robertino-Marrazzo-'+lang.toUpperCase()+'.pdf')
    .replace('>Menu</button>','>'+ui.menu+'</button>').replace('aria-label="Dark mode"','aria-label="'+ui.theme+'"')
    .replace('aria-label="Project inquiry"','aria-label="'+ui.form+'"')
    .replace(/(data-ui="(\w+)"[^>]*>)[^<]*/g,(_,tag,key)=>tag+esc(ui[key]))
    .replace(/(data-contact-text="(\w+)"[^>]*>)[^<]*/g,(_,tag,key)=>tag+esc(labels[key]))
    .replace(/<[^>]+data-contact-(?:placeholder|select)[^>]*>/g,tag=>{
      const key=tag.match(/data-contact-placeholder="(\w+)"/)?.[1]||'service';
      return tag.replace(/(placeholder|aria-label)="[^"]*"/g,(_,attr,offset)=>tag[offset-1]==='-'?_:attr+'="'+esc(labels[key])+'"');
    })
    .replace(/<button [^>]*data-label-en=[^>]+>/g,tag=>tag.replace(/aria-label="[^"]*"/,'aria-label="'+tag.match(new RegExp('data-label-'+lang+'="([^"]*)"'))[1]+'"'));
}

function metadata(route,p,lang,html) {
  const i=languages.indexOf(lang);
  const title=(p ? p.title+' | '+focus[p.slug][i] : titles[route][i])+' — RobGD';
  let description=descriptions[route]?.[i];
  if(p){
    const lead=html.match(/<p class="lead"[^>]*>([^<]+)<\/p>/)?.[1];
    const services=p.services[i].replace(/\.$/,'');
    const author=['A design project by Robertino Marrazzo.','Proyecto de diseño de Robertino Marrazzo.','Un progetto di Robertino Marrazzo.'][i];
    const credit=p.title.length+services.length+author.length>154?'Robertino Marrazzo':author;
    description=p.title+' — '+(lead && lead.length+p.title.length<157 ? lead : services+' · '+credit);
    description=description.replaceAll('&amp;','&').replaceAll('&quot;','"');
  }
  return {title,description};
}

function publisher({production,out,projects,copy,esc,shell,header,footer}) {
  const routes=[];
  function page(route,main,extra=''){
    const project=projects.find(p=>'projects/'+p.slug===route);
    const image=origin+(project?.cover|| (route==='play'?projects[0].cover:'/assets/images/Foto-2.webp'));
    const urls=Object.fromEntries(languages.map(lang=>[lang,origin+prefix(lang)+'/'+(route?route+'/':'')]));
    const translated={},head={};
    for(const lang of languages){
      translated[lang]=localize(header+(project?translateImages(main,lang):main)+footer,lang,copy[lang],esc);
      head[lang]={...metadata(route,project,lang,translated[lang]),url:urls[lang]};
    }
    for(const lang of languages){
      const {title,description,url}=head[lang];
      const person={'@type':'Person','@id':origin+'/#robertino',name:'Robertino Marrazzo',alternateName:'RobGD',
        jobTitle:copy[lang].heroEyebrow.split(' · ')[0],url:origin+prefix(lang)+'/about/',image:origin+'/assets/images/Foto-2.webp',
        sameAs:['https://www.linkedin.com/in/robertinomarrazzo/','https://www.behance.net/robertinomarrazzo','https://www.instagram.com/robgd_'],
        alumniOf:{'@type':'CollegeOrUniversity',name:'Universidad Nacional del Litoral'}};
      const schema={'@context':'https://schema.org','@type':project?'CreativeWork':route==='about'?'ProfilePage':route==='contact'?'ContactPage':'CollectionPage',
        name:title,description,url,inLanguage:lang,image,[route==='about'?'mainEntity':'author']:person};
      if(project)schema.keywords=project.services[languages.indexOf(lang)].split(', ');
      const discovery=production ? [
        '<link rel="canonical" href="'+url+'">',
        ...[...languages,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+(urls[l]||urls.en)+'">'),
        '<meta name="author" content="Robertino Marrazzo"><meta name="robots" content="index,follow,max-image-preview:large">',
        '<meta property="og:url" content="'+url+'"><meta property="og:type" content="website"><meta property="og:site_name" content="RobGD">',
        '<meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'">',
        '<meta property="og:image" content="'+image+'"><meta property="og:image:alt" content="'+esc(project?.title||title)+'">',
        '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+image+'">',
        '<script type="application/ld+json">'+json(schema)+'</script>',
        '<script defer src="/_vercel/insights/script.js"></script>'
      ].join('\n') : '<meta name="robots" content="noindex, nofollow">';
      const vars={lang,title:esc(title),description:esc(description),discovery,body:translated[lang],
        extra:extra+'<script type="application/json" id="page-copy">'+json(head)+'</script>'};
      const file=path.join(out,new URL(url).pathname,'index.html');
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,shell.replace(/{{(\w+)}}/g,(_,key)=>vars[key]));
      routes.push(url);
    }
  }
  return {page,routes};
}
module.exports={publisher,origin};
