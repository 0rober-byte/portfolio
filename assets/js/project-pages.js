(()=>{'use strict';
const dictionaries={
en:{work:'Work',about:'About',navServices:'Services',top:'Back to top',projects:'Projects',home:'Home',viewWork:'All projects',back:'Back to projects',contact:'Let’s talk',client:'Client',year:'Year',services:'Services',selected:'Selected work',selectedSub:'Design applications',previous:'Previous project',next:'Next project',need:'Want to know more?',contactMore:'Get in touch',collab:'Let’s create something great.',email:'Email'},
es:{work:'Proyectos',about:'Sobre mí',navServices:'Servicios',top:'Volver arriba',projects:'Proyectos',home:'Inicio',viewWork:'Todos los proyectos',back:'Volver a proyectos',contact:'Hablemos',client:'Cliente',year:'Año',services:'Servicios',selected:'Trabajo seleccionado',selectedSub:'Aplicaciones de diseño',previous:'Proyecto anterior',next:'Proyecto siguiente',need:'¿Querés saber más?',contactMore:'Contactame',collab:'Creemos algo excelente.',email:'Email'},
it:{work:'Progetti',about:'Chi sono',navServices:'Servizi',top:'Torna su',projects:'Progetti',home:'Home',viewWork:'Tutti i progetti',back:'Torna ai progetti',contact:'Parliamone',client:'Cliente',year:'Anno',services:'Servizi',selected:'Lavori selezionati',selectedSub:'Applicazioni di design',previous:'Progetto precedente',next:'Progetto successivo',need:'Vuoi saperne di più?',contactMore:'Contattami',collab:'Creiamo qualcosa di speciale.',email:'Email'}
};
// Keep standalone case navigation aligned with the curated home gallery.
const curatedCases=[["sin-querer-queriendo","Sin Querer Queriendo"],["gloow","GLOOW"],["chana-resto","Chaná Restó"],["estudio-legal-sine","Estudio Legal Sine"],["push-app","Push App"],["gallardo-montali","Gallardo Montali"],["mi-cuenta","MI CUENTA"],["nicanor","Nicanor"],["red-mutual","Red Mutual"],["buenos-aires-vending","BAV"],["eurorepar","Eurorepar"],["ipi-institute","IPI Institute"],["control-vehicular","Control Vehicular"]];
const currentCase=location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];
const currentIndex=curatedCases.findIndex(item=>item[0]===currentCase);
if(currentIndex>=0){
  for(const [role,step] of [["previous",-1],["next",1]]){
    const label=document.querySelector('.project-nav [data-ui="'+role+'"]');
    const link=label?.closest('a');
    if(!link)continue;
    const [slug,name]=curatedCases[(currentIndex+step+curatedCases.length)%curatedCases.length];
    link.href='/projects/'+slug+'/';
    const trailing=[...link.childNodes].filter(node=>node.nodeType===3&&node.textContent.trim().startsWith(':'));
    if(trailing.length){const arrow=trailing[0].textContent.includes('→')?' →':'';trailing[0].textContent=': '+name+arrow;}
    else label.after(document.createTextNode(': '+name+' '));
  }
}
function apply(lang){lang=dictionaries[lang]?lang:'en';document.documentElement.lang=lang;try{localStorage.setItem('robGD-language',lang)}catch(e){}
document.querySelectorAll('[data-es][data-it]').forEach(el=>{if(!el.dataset.en)el.dataset.en=el.textContent;el.textContent=lang==='es'?el.dataset.es:lang==='it'?el.dataset.it:el.dataset.en});
document.querySelectorAll('[data-ui]').forEach(el=>{let key=el.dataset.ui;if(dictionaries[lang][key])el.textContent=dictionaries[lang][key]});
document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
}
const themeToggle=document.querySelector('.project-theme-toggle');
function paintTheme(dark,save){document.documentElement.dataset.theme=dark?'dark':'light';const brand=document.querySelector('.site-header .brand img');if(brand)brand.src=dark?'/assets/logos/Rob_blanco.svg':'/assets/logos/Rob_negro.svg';if(themeToggle){themeToggle.setAttribute('aria-pressed',String(dark));const l=document.documentElement.lang;const label=l==='es'?(dark?'Activar modo claro':'Activar modo oscuro'):l==='it'?(dark?'Attiva modalità chiara':'Attiva modalità scura'):(dark?'Activate light mode':'Activate dark mode');themeToggle.setAttribute('aria-label',label);themeToggle.title=label;themeToggle.querySelector('svg').innerHTML=dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>':'<path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z"/>'}if(save)try{localStorage.setItem('robGD-theme',dark?'dark':'light')}catch(e){}}
let savedTheme='light';try{savedTheme=localStorage.getItem('robGD-theme')||'light'}catch(e){}paintTheme(savedTheme==='dark',false);themeToggle?.addEventListener('click',()=>paintTheme(document.documentElement.dataset.theme!=='dark',true));
document.querySelectorAll('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>{apply(btn.dataset.lang);paintTheme(document.documentElement.dataset.theme==='dark',false)}));
let lang='en';try{lang=localStorage.getItem('robGD-language')||'en'}catch(e){}apply(lang);paintTheme(document.documentElement.dataset.theme==='dark',false);
document.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link)return;const url=link.getAttribute('href');if(!url)return;const method=url.startsWith('mailto:')?'Email':url.startsWith('https://wa.me/')?'WhatsApp':null;if(method&&typeof window.va==='function')window.va('event',{name:'Contact Click',data:{method,source:'project_page'}});},{capture:true});
// Contact pointer lighting and scroll entrances use the shared motion module.
})();
