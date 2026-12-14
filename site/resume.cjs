// Fields shared by the three locales are plain strings; translated ones follow EN / ES / IT.
module.exports = function resume({local, fromCopy}) {
  const senior = ['Senior Graphic Designer','Diseñador gráfico senior','Graphic designer senior'];
  const assistant = ['Graphic Designer & Marketing Assistant','Diseñador gráfico y asistente de marketing','Graphic designer e assistente marketing'];
  const freelance = ['Freelance Visual Communication Designer','Diseñador en comunicación visual freelance','Designer della comunicazione visiva freelance'];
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
    [senior,'Red Mutual / Santa Fe, Argentina','2023.03 – 2024.10',[
      'I designed the UX/UI for an internal app and worked with marketing on campaigns, editorial calendars, Google and Meta ads, printed materials and multimedia for affiliated organizations.',
      'Diseñé la experiencia y la interfaz de una aplicación interna. Con el equipo de marketing desarrollé campañas, planes editoriales, anuncios para Google y Meta, impresos y piezas multimedia para las entidades asociadas.',
      'Ho progettato la UX/UI di un’app interna e collaborato con il marketing su campagne, piani editoriali, annunci Google e Meta, materiali stampati e contenuti multimediali per gli enti associati.'
    ]],
    [freelance,'Agencia Maral / Santa Fe, Argentina','2022 – 2023',[
      'I designed visual communication materials for the agency’s clients.',
      'Diseñé piezas de comunicación visual para los clientes de la agencia.',
      'Ho progettato materiali di comunicazione visiva per i clienti dell’agenzia.'
    ]],
    [assistant,'Decoplac / Santa Fe, Argentina','2020',[
      'I supported the marketing team with graphic design and managed the brand’s social media community.',
      'Colaboré con el equipo de marketing en el diseño de piezas gráficas y gestioné la comunidad de la marca en redes sociales.',
      'Ho affiancato il team marketing nella progettazione grafica e gestito la community del marchio sui social.'
    ]],
    [['Advertising Graphic Designer','Diseñador gráfico publicitario','Grafico pubblicitario'],'NK Marketing (NKStudios) / Santa Fe, Argentina','2019.10 – 2023.03',[
      'I took advertising campaigns from concept to production, designing identities, social posts, editorial layouts and web graphics. I also edited images and produced multimedia.',
      'Trabajé en campañas publicitarias desde el concepto hasta la producción. Diseñé identidades, piezas para redes, publicaciones y gráfica web. También edité imágenes y produje material multimedia.',
      'Ho seguito le campagne pubblicitarie dal concept alla produzione: identità visive, social, impaginazione e grafica web. Ho curato anche il fotoritocco e la produzione multimediale.'
    ]],
    [freelance,'Matias Tomatti Marketing / Santa Fe, Argentina','2019 – 2020',[
      'I collaborated with the marketing team on freelance visual communication projects.',
      'Trabajé de forma independiente en proyectos de comunicación visual para el equipo de marketing.',
      'Ho collaborato come freelance a progetti di comunicazione visiva per il team marketing.'
    ]],
    [assistant,'Nation Concesionarios / Santa Fe, Argentina','2018',[
      'I designed window displays, print and point-of-sale materials. I managed social media and supported the marketing team with customer relationship management (CRM).',
      'Diseñé vidrieras, impresos y materiales de punto de venta. Gestioné redes sociales y colaboré con marketing en la gestión de relaciones con clientes (CRM).',
      'Ho progettato vetrine, stampati e materiali per il punto vendita. Ho gestito i social e affiancato il team marketing nelle attività di CRM.'
    ]],
    [assistant,'Castellaro Motos / Paraná, Argentina','2016 – 2017',[
      'I managed social media and applied the brand identity to window displays, promotions, digital campaigns and in-store communication.',
      'Gestioné las redes sociales y apliqué la identidad de marca en vidrieras, promociones, campañas digitales y comunicación dentro del local.',
      'Ho gestito i social e applicato l’identità del marchio a vetrine, promozioni, campagne digitali e comunicazione in negozio.'
    ]],
    [['Advertising & Prepress Assistant','Asistente publicitario y de preprensa','Assistente pubblicitario e prestampa'],'MR Letreros / Santa Fe, Argentina','2014.03 – 2016.04',[
      'I designed printed materials, prepared files for large-format printing and worked in production, sales and customer service.',
      'Diseñé materiales editoriales, preparé originales para impresión en gran formato y trabajé en producción, ventas y atención al cliente.',
      'Ho progettato materiali editoriali, preparato file per la stampa di grande formato e seguito produzione, vendita e assistenza clienti.'
    ]],
    [['Substitute Computer Science Teacher','Docente suplente de Informática','Docente supplente di informatica'],'Escuela Monseñor Carlos Macagno / Santa Fe, Argentina','2014',[
      'I taught computer science on a temporary contract at the school where I completed my secondary education.',
      'Cubrí una suplencia de Informática en la escuela donde terminé mis estudios secundarios.',
      'Ho insegnato informatica come supplente nella scuola in cui ho completato gli studi secondari.'
    ]],
    [['Promotions Supervisor','Supervisor de promociones','Supervisore delle attività promozionali'],'Espacios Promociones','2012 – 2014',[
      'I supervised promotional activities, photographed events and managed social media.',
      'Supervisé acciones promocionales, hice la cobertura fotográfica y gestioné las redes sociales.',
      'Ho coordinato attività promozionali, curato la documentazione fotografica e gestito i social.'
    ]],
    [['Freelance Graphic Designer','Diseñador gráfico freelance','Graphic designer freelance'],'Roldandguyot Publicidad / Paraná, Argentina','2011 – 2013',[
      'I worked directly with clients and designed graphics for advertising.',
      'Atendí a clientes de la agencia y diseñé piezas gráficas publicitarias.',
      'Ho seguito i clienti dell’agenzia e progettato materiali grafici pubblicitari.'
    ]],
    [['Teaching Assistant · Design Studio II','Ayudante de cátedra · Taller de Diseño 2','Assistente alla didattica · Laboratorio di design 2'],'Cátedra Gorodischer · FADU, Universidad Nacional del Litoral / Santa Fe, Argentina','2010 – 2011',[
      'I assisted the teaching team in the design studio as part of an educational internship.',
      'Realicé una pasantía educativa como ayudante del equipo docente del taller.',
      'Ho svolto un tirocinio formativo affiancando i docenti del laboratorio di design.'
    ]],
    [['Graphic Designer & Sales Assistant','Diseñador gráfico y vendedor','Graphic designer e addetto alle vendite'],'Fotorodrigo / Santa Fe, Argentina','2010',[
      'I combined graphic design with customer service and sales.',
      'Combiné el diseño gráfico con la atención al público y la venta en el local.',
      'Mi sono occupato di grafica, assistenza alla clientela e vendita in negozio.'
    ]],
    [['Sales & Customer Service Assistant','Vendedor y asistente de atención al cliente','Addetto alle vendite e al servizio clienti'],'HZ San Martín / Santa Fe, Argentina','2009',[
      'I worked in retail sales and customer service on a temporary basis.',
      'Trabajé de forma eventual en ventas y atención al público.',
      'Ho lavorato con un contratto temporaneo nella vendita e nell’assistenza ai clienti.'
    ]],
    [['Administrative Intern','Pasante de administración','Tirocinante amministrativo'],'Mutual AMEP / Santa Fe, Argentina','2004',[
      'My first work experience was a school internship in the administration department.',
      'Mi primera experiencia laboral fue una pasantía escolar en el área de administración.',
      'La mia prima esperienza lavorativa è stata un tirocinio scolastico nell’ufficio amministrativo.'
    ]]
  ];
  const education = [
    [['Degree in Visual Communication Design','Licenciatura en Diseño de la Comunicación Visual','Laurea in Design della Comunicazione Visiva'], 'FADU · Universidad Nacional del Litoral / Santa Fe, Argentina','2005 – 2014'],
    [['Secondary School · Economics and Organizational Management','Secundaria · Polimodal en Economía y Gestión de las Organizaciones','Scuola secondaria · Economia e gestione delle organizzazioni'], 'Escuela N.º 2056 Monseñor Carlos Macagno / Santa Fe, Argentina','2001 – 2004']
  ];
  const courses = [
    [['UX/UI Design','Diseño UX/UI','Design UX/UI'],'Coderhouse','2022 – 2023',[
      'Intensive online course in mobile app interface design, completed with a successful final project.',
      'Curso intensivo en línea sobre diseño de interfaces para aplicaciones móviles, con proyecto final aprobado.',
      'Corso intensivo online sulla progettazione di interfacce per app mobili, concluso con il superamento della prova finale.'
    ]],
    [['Introduction to Community Management','Introducción al Community Manager','Introduzione al community management'],'Domestika','2020',[
      'Intensive online course on social media planning and strategy.',
      'Curso intensivo en línea sobre planificación y estrategias en redes sociales.',
      'Corso intensivo online sulla pianificazione e la strategia per i social media.'
    ]],
    [['Social Media Strategy Workshop','Workshop de estrategia en redes sociales','Workshop di strategia social'],'La Usina Digital','2020',[
      'Online workshop on marketing and social media for entrepreneurs.',
      'Taller en línea de marketing y redes sociales para emprendedores.',
      'Laboratorio online di marketing e social media per imprenditori.'
    ]],
    [['Social Media Strategy Workshop','Workshop de estrategia en redes sociales','Workshop di strategia social'],'Agencia TO.BE','2020',[
      'Online workshop on planning social media strategies.',
      'Taller en línea de planificación y estrategia para redes sociales.',
      'Laboratorio online sulla pianificazione delle strategie social.'
    ]],
    [['Digital Marketing Forum','Foro de capacitación en marketing digital','Forum di formazione sul marketing digitale'],'Centro Comercial de Santa Fe + CASADIMA','2019',[
      'Talks on digital media and marketing tools.',
      'Exposiciones sobre herramientas de marketing y medios digitales.',
      'Incontri sugli strumenti di marketing e sui media digitali.'
    ]],
    ['Ser Marketing','Cámara de Profesionales en Marketing de Rafaela y la Región','2018',[
      'Talks on quality, teamwork and marketing strategies.',
      'Exposiciones sobre calidad, trabajo en equipo y estrategias de marketing.',
      'Incontri su qualità, lavoro di squadra e strategie di marketing.'
    ]],
    [['E-commerce','Comercio electrónico','Commercio elettronico'],'Agencia Argentina de Inversiones y Comercio Internacional · Instituto del Seguro','2016',[
      'Seminars and talks on online marketing.',
      'Seminarios y charlas sobre marketing electrónico.',
      'Seminari e incontri sul marketing online.'
    ]],
    ['Social Media Day Argentina','Consultora Digital Interactivo Comunicación · Hotel Howard Johnson Mayorazgo','2016',[
      'Seminars on digital media, communication and advertising.',
      'Seminarios y charlas sobre medios digitales, comunicación y publicidad.',
      'Seminari su media digitali, comunicazione e pubblicità.'
    ]],
    ['SOMA Creativo','SOMA · Encuentros Creativos',['2012 & 2013','2012 y 2013','2012 e 2013'],[
      'I attended two editions of the marketing and advertising seminars.',
      'Participé en dos ediciones de los encuentros sobre marketing y publicidad.',
      'Ho partecipato a due edizioni degli incontri su marketing e pubblicità.'
    ]],
    [['Window Display Design','Vidrierismo','Allestimento di vetrine'],'GLOUAP · Cursos y Talleres Creativos','2012',[
      'Two-month intensive course in shop window design and styling.',
      'Curso intensivo de dos meses sobre diseño y ambientación de vidrieras.',
      'Corso intensivo di due mesi sulla progettazione e l’allestimento di vetrine.'
    ]],
    ['Diseño en Palermo','Universidad de Palermo','2011',[
      'Seminars and talks on graphic and multimedia design.',
      'Seminarios y charlas sobre diseño gráfico y multimedia.',
      'Seminari e incontri di grafica e design multimediale.'
    ]],
    [['Web Design Software','Software de diseño web','Software per il web design'],'PRORESA · Proyecto Nacional de Educación y Trabajo','2011',[
      'Three-month intensive course in Adobe Flash and Dreamweaver.',
      'Curso intensivo de tres meses de Adobe Flash y Dreamweaver.',
      'Corso intensivo di tre mesi su Adobe Flash e Dreamweaver.'
    ]],
    ['MUVID 3','FADU · Universidad Nacional del Litoral','2008',[
      'Graphic and multimedia design seminar.',
      'Seminario de diseño gráfico y multimedia.',
      'Seminario di grafica e design multimediale.'
    ]],
    [['Graphic Design Software','Software de diseño gráfico','Software per la grafica'],'PRORESA · Proyecto Nacional de Educación y Trabajo','2007',[
      'Three-month intensive course in Photoshop, Corel and PageMaker.',
      'Curso intensivo de tres meses de Photoshop, Corel y PageMaker.',
      'Corso intensivo di tre mesi su Photoshop, Corel e PageMaker.'
    ]],
    ['Packaging + Branding','FADU · Universidad Nacional del Litoral','2005',[
      'Intensive workshop on packaging and brand design.',
      'Taller intensivo de diseño de envases e identidad de marca.',
      'Workshop intensivo di packaging e identità di marca.'
    ]]
  ];
  const skills = [
    [['Tools','Herramientas','Strumenti'],'Adobe Illustrator, Photoshop, InDesign, After Effects, Premiere Pro, Figma, Corel, Affinity, Canva, Microsoft Office, Google Web Designer (HTML5), ChatGPT, Gemini.'],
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
    [['English','Inglés','Inglese'],['B1 · Reading and listening','B1 · Lectura y comprensión auditiva','B1 · Lettura e ascolto']],
    [['Portuguese','Portugués','Portoghese'],['Basic','Básico','Base']]
  ];
  const label = field => Array.isArray(field) ? local(...field) : field;
  function period(date) {
    if (!Array.isArray(date) && !date.includes('.')) return date;
    return local(...['en','es','it'].map((lang,i) => {
      const value = Array.isArray(date) ? date[i] : date;
      return value.replace(/(\d{4})\.(\d{2})/g, (_,year,month) => {
        const monthName = new Intl.DateTimeFormat(lang,{month:'short',timeZone:'UTC'})
          .format(Date.UTC(+year,+month-1,1));
        return monthName + ' ' + year;
      });
    }));
  }
  function row([name,subtitle,date,detail]) {
    const line = `<span class="resume-name">${label(name)}</span>
      <span class="resume-place">${label(subtitle)}</span>
      ${date ? `<span class="resume-date">${period(date)}</span>` : ''}`;
    return detail
      ? `<details class="resume-row"><summary>${line}</summary><div class="resume-body">${local(...detail,'p')}</div></details>`
      : `<div class="resume-row"><div class="resume-static">${line}</div></div>`;
  }
  function section(title, rows, id) {
    return `<section id="${id}" aria-labelledby="${id}-heading"><h2 id="${id}-heading" class="rule">${label(title)}</h2>${rows.map(row).join('')}</section>`;
  }
  const services = Array.from({length:4},(_,i)=>[
    fromCopy(t=>t.services[2][i]),fromCopy(t=>t.services[3][i])
  ]);
  return `<div class="resume">
    ${section(['Work Experience','Experiencia profesional','Esperienza professionale'], jobs,'experience')}
    ${section(['Education','Formación académica','Formazione'], education,'education')}
    ${section(['Courses & workshops','Cursos y capacitaciones','Corsi e workshop'],courses,'courses')}
    ${section(['Skills','Competencias','Competenze'],skills,'skills')}
    ${section(fromCopy(t=>t.facts[4]),languages,'languages')}
    ${section(fromCopy(t=>t.services[0]),services,'services')}
  </div>`;
};
