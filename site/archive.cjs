const fs = require('node:fs');

// Public gallery paths keep the published Behance spelling. For projects in
// both collections, pair the case with a different application of the brand.
const galleries = [
  ['16839217/ALQUIMIA-Bar-Disco-Movil', 'Alquimia Bar Disco Móvil'],
  ['243714475/AGO-COSMICA', 'Ago Cósmica'],
  ['243105927/TRAINIG-GROUP-SANTA-FE', 'Training Group Santa Fe'],
  ['242050951/LA-BOYA-BAR', 'La Boya Bar'],
  ['242049743/DOUG-THE-PUG', 'Doug the Pug'],
  ['242048957/JM-ABOGADO', 'JM Abogado'],
  ['242020579/BEST-PERFORMANCE', 'Best Performance'],
  ['241969329/SANTA-FE-MERCADO', 'Santa Fe Mercado'],
  ['241968253/IPI-Instituto', 'IPI Instituto', '/img/-_print-43.jpg'],
  ['241967757/MEDICINA-ESTETICA', 'Medicina Estética'],
  ['16866717/MONICA-CRESTA', 'Mónica Cresta'],
  ['63396047/SURI-ECOTIENDA', 'Suri Ecotienda'],
  ['16867613/SIN-QUERER-QUERIENDO', 'Sin Querer Queriendo', '/assets/images/sin-querer-queriendo/packaging.webp'],
  ['17696135/DESIGN-MUEBLES', 'Design Muebles'],
  ['63396491/CAKE-DESIGNER', 'Cake Designer'],
  ['37122719/WARRIOR-FITNESS', 'Warrior Fitness'],
  ['60012875/Fuertes-Corazones-Tattoo', 'Fuertes Corazones Tattoo'],
  ['35273239/SOLAR-FLOOR', 'Solar Floor'],
  ['241890907/PORTFOLIO-2026', 'Portfolio 2026'],
  ['216110745/PORTFOLIO-Graphic-Design-2025', 'Portfolio 2025'],
  ['162262247/PUSH-APP-UXUI', 'Push App UX/UI', '/assets/images/push-app/03-product-experience.webp']
];

// Spread each collection throughout the layout, including the first 7 × 7.
function interleave(...groups) {
  return groups.flatMap(group=>group.map((item,i)=>({item,position:(i+.5)/group.length})))
    .sort((a,b)=>a.position-b.position).map(row=>row.item);
}

module.exports = ({works,href,thumb,local,esc,squareUrl})=>{
  const cases=works.map(p=>({image:squareUrl(p),link:href(p),title:p.title}));
  const behance=galleries.map(([path,title,picture])=>({
    image:picture || '/assets/images/behance/'+path.split('/')[0]+'.webp',
    link:'https://www.behance.net/gallery/'+path, title:title+' · Behance', external:true,
    ratio:path.includes('PUSH-APP')?'3/4':'1.37'
  }));

  const print=[],social=[],vertical=[],ui=[];
  for(const name of fs.readdirSync('img')) {
    const match=name.match(/^-_(print|social1\.1|socialvertical|ui)-(\d+)\.(png|jpg)$/);
    if(!match) continue;
    const [,group,id]=match,n=Number(id),image='/img/'+name;
    // Alternate exports of the same compositions, plus the IPI sign above.
    if(group==='print' && [35,36,37,42,43].includes(n)) continue;
    const [set,ratio,...labels]={
      print:[print,n<35?'1':'1.37','Print','Diseño impreso','Stampa'],
      'social1.1':[social,'1','Social media','Redes sociales','Social media'],
      socialvertical:[vertical,'.64','Stories','Historias','Storie'],
      ui:[ui,n%2?'1.5':'1.78','Interface','Interfaz','Interfaccia']
    }[group];
    set.push({image,source:image,ratio,labels:labels.map(s=>s+' '+id)});
  }
  const films=fs.readdirSync('videos').filter(f=>f.endsWith('.mp4')).map(f=>{
    const base=f.slice(0,-4),name=base.replace(/^(Reel_|Video_)/,'').toUpperCase();
    return {image:'/assets/images/reels/'+base+'.webp',source:'/videos/'+f,
      ratio:base.startsWith('Reel_')?'9/16':'16/9',labels:Array(3).fill('Video · '+name)};
  });
  const extras=interleave(print,social,vertical,ui,films);
  const lensCount=Math.max(0,49-cases.length-behance.length);
  const field=interleave(cases,behance,extras.slice(0,lensCount));
  const wall=interleave(cases,behance,extras);

  function render(item,lens) {
    const {image,ratio,link,external,title,labels,source}=item;
    const cls=lens?'':' class="tile"';
    const img='<img src="'+esc(thumb(image))+'" alt="" decoding="async"'+
      (lens?'':' loading="lazy" style="aspect-ratio:auto '+(ratio||'1')+'"')+'>';
    if(link) {
      const target=external?' target="_blank" rel="noopener noreferrer"':'';
      return '<a'+cls+' href="'+esc(link)+'" aria-label="'+esc(title)+'"'+target+'>'+img+
        (lens?'<span>'+esc(title)+'</span>':'')+'</a>';
    }
    const attrs=lens?' data-archive-item="'+esc(source)+'"':
      ' data-source="'+esc(source)+'" aria-label="'+esc(labels[0])+'"'+
      ['en','es','it'].map((l,i)=>' data-label-'+l+'="'+esc(labels[i])+'"').join('');
    return '<button'+cls+' type="button"'+attrs+'>'+img+(lens?local(...labels):'')+'</button>';
  }
  return {fieldItems:field.map(item=>render(item,true)).join(''),
    archiveTiles:wall.map(item=>render(item,false)).join('')};
};
