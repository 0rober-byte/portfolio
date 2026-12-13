// Fields shared by the three locales are plain strings; translated ones follow EN / ES / IT.
module.exports = function resume({local, fromCopy}) {
  const senior = ['Senior Graphic Designer','Diseñador gráfico senior','Graphic designer senior'];
  const assistant = ['Graphic Designer & Marketing Assistant','Diseñador gráfico y asistente de marketing','Graphic designer e assistente marketing'];
  const present = start => ['Present','Actualidad','Presente'].map(end=>start+' – '+end);
  const jobs = [
    [senior, ['Fordevs Agency / Italy','Fordevs Agency / Italia','Fordevs Agency / Italia'], present('2025.04'), [
      'I develop identities and campaign concepts for European clients, from editorial and social content to websites and landing pages. I work with design and development teams and use AI in visual production.',
      'Desarrollo identidades y conceptos de campaña para clientes europeos. Diseño piezas editoriales, contenido para redes, sitios y páginas de aterrizaje. Trabajo con equipos de diseño y desarrollo e integro IA en la producción visual.',
      'Sviluppo identità e concept di campagna per clienti europei. Progetto contenuti editoriali, social, siti e landing page. Collaboro con team di design e sviluppo e integro l’IA nella produzione visiva.'
    ]],
    [['Freelance Graphic & Digital Designer','Diseñador gráfico y digital freelance','Graphic e digital designer freelance'], ['RobGD / Messina, Italy','RobGD / Mesina, Italia','RobGD / Messina, Italia'], present('2024.10'), [
      'I manage international projects from brief to delivery. My work includes visual identity, packaging, brochures, catalogues, presentations, social calendars and multimedia. I design responsive interfaces and optimize assets for the web.',
      'Gestiono proyectos internacionales desde el primer contacto hasta la entrega. Diseño identidades, packaging, folletos, catálogos, presentaciones y piezas multimedia. Planifico contenidos para redes, diseño interfaces adaptables y optimizo recursos para la web.',
      'Gestisco progetti internazionali dal primo contatto alla consegna. Progetto identità, packaging, brochure, cataloghi, presentazioni e materiali multimediali. Pianifico contenuti social, disegno interfacce responsive e ottimizzo risorse per il web.'
    ]],
    [senior,'Business Media Lab / Argentina',present('2022.11'),[
      'I design and art direct campaigns for several brands, keeping a consistent voice across audiovisual content, digital advertising, print, catalogues and sales presentations.',
      'Diseño y dirijo campañas para distintas marcas. Mantengo la identidad de cada una en piezas audiovisuales, publicidad digital, impresos, catálogos y presentaciones comerciales.',
      'Curo il design e la direzione artistica di campagne per più marchi. Mantengo coerente ogni identità nei contenuti audiovisivi, nella pubblicità digitale, negli stampati, nei cataloghi e nelle presentazioni commerciali.'
    ]],
    [senior,'Red Mutual / Santa Fe, Argentina','2023.04 – 2024.10',[
      'I designed the UX/UI for an internal app and worked with marketing on campaigns, editorial calendars, Google and Meta ads, printed materials and multimedia for affiliated organizations.',
      'Diseñé la experiencia y la interfaz de una aplicación interna. Con el equipo de marketing desarrollé campañas, planes editoriales, anuncios para Google y Meta, impresos y piezas multimedia para las entidades asociadas.',
      'Ho progettato la UX/UI di un’app interna e collaborato con il marketing su campagne, piani editoriali, annunci Google e Meta, materiali stampati e contenuti multimediali per gli enti associati.'
    ]],
    [['Advertising Graphic Designer','Diseñador gráfico publicitario','Grafico pubblicitario'],'NK Marketing (NKStudios) / Santa Fe, Argentina','2019.10 – 2023.04',[
      'I took advertising campaigns from concept to production, designing identities, social posts, editorial layouts and web graphics. I also edited images and produced multimedia.',
      'Trabajé en campañas publicitarias desde el concepto hasta la producción. Diseñé identidades, piezas para redes, publicaciones y gráfica web. También edité imágenes y produje material multimedia.',
      'Ho seguito le campagne pubblicitarie dal concept alla produzione: identità visive, social, impaginazione e grafica web. Ho curato anche il fotoritocco e la produzione multimediale.'
    ]],
    [assistant,'Nation / Santa Fe, Argentina','2018',[
      'I designed window displays, print and point-of-sale materials for commercial campaigns and supported marketing and customer relationship management.',
      'Diseñé vidrieras, impresos y materiales de punto de venta para campañas comerciales. Colaboré con marketing y en la gestión de relaciones con clientes (CRM).',
      'Ho progettato vetrine, stampati e materiali per il punto vendita. Ho collaborato con il marketing e supportato la gestione delle relazioni con i clienti (CRM).'
    ]],
    [assistant,'Castellaro Motos / Santa Fe, Argentina','2016 – 2017',[
      'I applied the brand identity to window displays, promotions, digital campaigns and in-store communication.',
      'Apliqué la identidad de marca en vidrieras, promociones, campañas digitales y comunicación dentro del local.',
      'Ho applicato l’identità del marchio a vetrine, promozioni, campagne digitali e comunicazione in negozio.'
    ]],
    [['Advertising & Prepress Assistant','Asistente publicitario y de preprensa','Assistente pubblicitario e prestampa'],'MR Letreros / Santa Fe, Argentina','2014.03 – 2016.04',[
      'I designed printed materials, prepared files for large-format printing and worked with customers and production staff.',
      'Diseñé materiales editoriales, preparé originales para impresión en gran formato y trabajé en producción y atención al cliente.',
      'Ho progettato materiali editoriali, preparato file per la stampa di grande formato e seguito la produzione e l’assistenza clienti.'
    ]],
    [['Additional experience','Experiencia adicional','Altre esperienze'],'Matias Tomatti']
  ];
  const education = [
    [['Visual Communication Design','Licenciatura en Diseño de la Comunicación Visual','Laurea in Design della Comunicazione Visiva'], 'Universidad Nacional del Litoral / Santa Fe, Argentina','2005 – 2013']
  ];
  const courses = [
    [['UX/UI Design','Diseño UX/UI','Design UX/UI'],'Coderhouse','2023.02',[
      'Completed the UX/UI Design course and passed the final project.',
      'Completé el curso de Diseño UX/UI y aprobé el proyecto final.',
      'Ho completato il corso di Design UX/UI e superato il progetto finale.'
    ]]
  ];
  const skills = [
    [['Tools','Herramientas','Strumenti'],'Illustrator, Photoshop, InDesign, After Effects, Premiere Pro, Figma, Affinity, Canva, Google Web Designer (HTML5), ChatGPT, Gemini.'],
    [['Design','Diseño','Design'],[
      'Art direction, brand identity, packaging, editorial design, print layout, prepress, window displays and visual merchandising.',
      'Dirección de arte, identidad visual, packaging, diseño editorial, diagramación, preprensa, vidrieras y visual merchandising.',
      'Direzione artistica, identità visiva, packaging, design editoriale, impaginazione, prestampa, vetrine e visual merchandising.'
    ]],
    ['Digital',[
      'UX/UI, responsive design, landing pages, web graphics, multimedia, generative AI and creative automation.',
      'UX/UI, diseño adaptable, páginas de aterrizaje, gráfica web, multimedia, IA generativa y automatización creativa.',
      'UX/UI, design responsive, landing page, grafica web, multimedia, IA generativa e automazione creativa.'
    ]],
    ['Marketing',[
      'Social content, digital campaigns, creative assets for Google Ads and Meta Ads, corporate communication and CRM.',
      'Redes sociales, campañas digitales, piezas para Google Ads y Meta Ads, comunicación corporativa y CRM.',
      'Social media, campagne digitali, creatività per Google Ads e Meta Ads, comunicazione aziendale e CRM.'
    ]]
  ];
  const languages = [
    [['Spanish','Español','Spagnolo'],['Native','Nativo','Madrelingua']],
    [['Italian','Italiano','Italiano'],'B1'],
    [['English','Inglés','Inglese'],['B1 · Reading and listening','B1 · Lectura y comprensión auditiva','B1 · Lettura e ascolto']]
  ];
  const label = field => Array.isArray(field) ? local(...field) : field;
  function row([name,subtitle,date,detail]) {
    const line = `<span class="resume-name">${label(name)}</span>
      <span class="resume-place">${label(subtitle)}</span>
      ${date ? `<span class="resume-date">${label(date)}</span>` : ''}`;
    return detail
      ? `<details class="resume-row"><summary>${line}</summary><div class="resume-body">${local(...detail,'p')}</div></details>`
      : `<div class="resume-row"><div class="resume-static">${line}</div></div>`;
  }
  function section(title, rows, id) {
    return `<section id="${id}"><h2 class="rule">${label(title)}</h2>${rows.map(row).join('')}</section>`;
  }
  const services = Array.from({length:4},(_,i)=>[
    fromCopy(t=>t.services[2][i]),fromCopy(t=>t.services[3][i])
  ]);
  return `<div class="resume">
    ${section(['Work Experience','Experiencia profesional','Esperienza professionale'], jobs,'experience')}
    ${section(['Education','Formación académica','Formazione'], education,'education')}
    ${section(['Courses','Cursos','Corsi'],courses,'courses')}
    ${section(['Skills','Competencias','Competenze'],skills,'skills')}
    ${section(fromCopy(t=>t.facts[4]),languages,'languages')}
    ${section(fromCopy(t=>t.services[0]),services,'services')}
  </div>`;
};
