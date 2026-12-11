/* One motion system for Home, dynamically rendered cases and direct URLs. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const modal = document.querySelector('.case-modal');
  const observers = new Set();
  const animations = new Set();
  let caseObserver;

  function reveal(elements, root = null) {
    const targets = [...elements];
    const show = el => {
      el.classList.remove('motion-pending');
      el.classList.add('motion-visible');
    };
    if (reduced.matches || !('IntersectionObserver' in window)) {
      targets.forEach(show);
      return null;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {root, threshold: 0, rootMargin: '0px 0px -24px 0px'});
    observers.add(observer);
    targets.forEach(el => {
      el.classList.add('motion-reveal', 'motion-pending');
      el.classList.remove('motion-visible');
      observer.observe(el);
    });
    return observer;
  }

  function refreshCase() {
    if (!modal) return;
    if (caseObserver) {
      caseObserver.disconnect();
      observers.delete(caseObserver);
    }
    caseObserver = reveal(modal.querySelectorAll(
      '.case-copy,.case-hero-image,.process-title,.process-step,.case-role,.case-gallery-cell,.case-contact h2'
    ), modal);
  }
  window.RobGDMotion = {refreshCase};
  // Home and direct project pages share the same entrance, including tall artwork.
  reveal([...document.querySelectorAll(
    '.section-head,.project,.services,.about-photo,.about-copy,.clients>.eyebrow,' +
    '.career-heading,.career-item,.cta-inner,.footer-top,.footer-bottom,' +
    '.intro,.cover-wrap,.process-title,.process-step,.case-role,.gallery figure,.closing-inner,.project-nav'
  )].filter(el => !modal?.contains(el)));
  if (modal?.classList.contains('is-open')) refreshCase();

  document.querySelectorAll('.service-icon').forEach(icon => {
    const glyph = icon.querySelector('svg');
    if (!glyph) return;
    icon.tabIndex = 0;
    icon.setAttribute('role', 'button');
    const heading = icon.parentElement?.querySelector('h3')?.textContent?.trim();
    icon.setAttribute('aria-label', 'Animate ' + (heading || 'service') + ' icon');
    let active;
    const spin = () => {
      if (reduced.matches || !glyph.animate) return;
      if (active) { active.cancel(); animations.delete(active); }
      const end = fine.matches && icon.matches(':hover') ? 'rotate(374deg) scale(1.05)' : 'rotate(360deg)';
      active = glyph.animate([{transform:'rotate(0deg)'}, {transform:end}], {
        duration:620, easing:'cubic-bezier(.2,.75,.25,1)'
      });
      animations.add(active);
      const current = active;
      current.addEventListener('finish', () => animations.delete(current), {once:true});
    };
    icon.addEventListener('click', spin);
    if (icon.tagName !== 'BUTTON') icon.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); spin(); }
    });
  });

  document.querySelectorAll('.cta,.case-contact,.closing').forEach(section => {
    let frame = 0, x = 50, y = 50;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      section.style.setProperty('--pointer-x', '50%');
      section.style.setProperty('--pointer-y', '50%');
    };
    section.addEventListener('pointermove', event => {
      if (reduced.matches || !fine.matches || event.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width * 100;
      y = (event.clientY - rect.top) / rect.height * 100;
      if (!frame) frame = requestAnimationFrame(() => {
        section.style.setProperty('--pointer-x', x + '%');
        section.style.setProperty('--pointer-y', y + '%');
        frame = 0;
      });
    }, {passive:true});
    section.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observers.forEach(observer => observer.disconnect());
    observers.clear();
    animations.forEach(animation => animation.cancel());
    animations.clear();
    document.querySelectorAll('.motion-pending').forEach(el => {
      el.classList.remove('motion-pending');
      el.classList.add('motion-visible');
    });
  });
})();

/* Digital brand applications — original WebP artwork, shared by modal and direct cases. */
(() => {
  'use strict';
  const cases = {
  "gallardo-montali": ["Gallardo Montali","The presentation brings together signage, stationery, a gold-bar certificate and commercial banners, illustrating how the established visual language extends across physical and digital marketing applications.","La presentación reúne señalética, papelería, un certificado de lingotes y banners comerciales, mostrando cómo el lenguaje visual establecido se extiende a aplicaciones de marketing físicas y digitales.","La presentazione riunisce insegne, carta intestata, un certificato per lingotti e banner commerciali, mostrando come il linguaggio visivo consolidato si estenda alle applicazioni di marketing fisiche e digitali."],
  "chana-resto": [
    "Chaná Restó",
    "Olive tones, warm accents and food photography connect the restaurant’s atmosphere with menu promotions across Instagram feed, Stories and a web banner. The mockup demonstrates how a consistent visual language adapts to different formats.",
    "Los tonos oliva, los acentos cálidos y la fotografía gastronómica conectan la atmósfera del restaurante con la promoción de sus propuestas en el feed, las historias y un banner web. El mockup muestra cómo un lenguaje visual coherente se adapta a distintos formatos.",
    "Tonalità oliva, accenti caldi e fotografia gastronomica collegano l’atmosfera del ristorante alla promozione delle sue proposte nel feed Instagram, nelle storie e in un banner web. Il mockup mostra la flessibilità di un linguaggio visivo coerente."
  ],
  "control-vehicular": [
    "Control Vehicular",
    "Clear typographic hierarchy, red graphic accents and road-safety photography unify service information and preventive messages across social and web formats. The mockup illustrates a recognizable, accessible communication system.",
    "La jerarquía tipográfica clara, los acentos gráficos rojos y las imágenes de seguridad vial unifican la información de servicios y los mensajes preventivos en redes y web. El mockup ejemplifica un sistema de comunicación reconocible y accesible.",
    "Una gerarchia tipografica chiara, accenti grafici rossi e immagini legate alla sicurezza stradale unificano le informazioni sui servizi e i messaggi di prevenzione sui social e sul web. Il mockup illustra un sistema comunicativo riconoscibile e accessibile."
  ],
  "gloow": [
    "GLOOW Agency",
    "Magenta and cyan gradients, bold typography and digital imagery create a distinctive language for agency services. Across the feed, Stories and web banner, the mockup shows a flexible system that balances expressive visuals with clear messaging.",
    "Los degradados magenta y cian, la tipografía contundente y las imágenes digitales crean un lenguaje distintivo para los servicios de la agencia. El mockup muestra un sistema flexible que equilibra expresividad visual y claridad en el feed, las historias y el banner web.",
    "Sfumature magenta e ciano, tipografia incisiva e immagini digitali creano un linguaggio distintivo per i servizi dell’agenzia. Il mockup mostra un sistema flessibile che bilancia espressività e chiarezza tra feed, storie e banner web."
  ],
  "buenos-aires-vending": [
    "Buenos Aires Vending",
    "Product-led photography, strong red accents and direct messaging connect the vending offer across Instagram feed, Stories and a web banner. The mockup shows how a recognizable commercial identity can support both product promotion and service communication.",
    "La fotografía de producto, los acentos rojos y los mensajes directos conectan la oferta de vending en el feed de Instagram, las historias y un banner web. El mockup muestra cómo una identidad comercial reconocible acompaña tanto la promoción de productos como la comunicación de servicios.",
    "La fotografia di prodotto, gli accenti rossi e i messaggi diretti collegano l’offerta vending nel feed Instagram, nelle storie e in un banner web. Il mockup mostra come un’identità commerciale riconoscibile possa valorizzare prodotti e servizi."
  ],
  "red-mutual": [
    "Red Mutual",
    "Institutional blues, red accents, approachable photography and simple iconography bring a consistent hierarchy to financial-service communication. The mockup connects social and web formats while keeping the message clear and recognizable.",
    "Los azules institucionales, los acentos rojos, la fotografía cercana y la iconografía simple aportan una jerarquía coherente a la comunicación de servicios financieros. El mockup vincula los formatos sociales y web manteniendo mensajes claros y reconocibles.",
    "I blu istituzionali, gli accenti rossi, la fotografia dal tono umano e l’iconografia semplice creano una gerarchia coerente per la comunicazione dei servizi finanziari. Il mockup collega i formati social e web mantenendo messaggi chiari e riconoscibili."
  ],
  "nicanor": [
    "Nicanor",
    "Warm neutral tones, restrained typography and appetizing photography establish a welcoming identity across restaurant promotions, menus and events. The mockup shows how the same editorial approach translates from the Instagram feed to Stories and a web banner.",
    "Los tonos neutros cálidos, la tipografía sobria y la fotografía gastronómica construyen una identidad cercana para las promociones, los menús y los eventos del restaurante. El mockup muestra cómo el mismo criterio editorial se traslada del feed a las historias y al banner web.",
    "Tonalità neutre e calde, tipografia essenziale e fotografia gastronomica costruiscono un’identità accogliente per promozioni, menu ed eventi. Il mockup mostra come lo stesso approccio editoriale si adatti al feed Instagram, alle storie e al banner web."
  ],
  "ipi-institute": [
    "IPI Institute",
    "Deep blue, cyan highlights, training imagery and clear calls to action create an approachable educational language. The mockup demonstrates how course information and professional-development messages maintain visual continuity across social and web formats.",
    "El azul profundo, los acentos cian, las imágenes de formación y los llamados a la acción claros crean un lenguaje educativo accesible. El mockup muestra cómo la información de cursos y los mensajes de desarrollo profesional mantienen continuidad visual en redes y web.",
    "Il blu intenso, gli accenti ciano, le immagini della formazione e gli inviti all’azione chiari creano un linguaggio educativo accessibile. Il mockup mostra come le informazioni sui corsi e i messaggi di crescita professionale mantengano continuità visiva tra social e web."
  ],
  "eurorepar": [
    "Eurorepar",
    "Orange, black and white, bold headlines and automotive product imagery form a consistent visual language for spare parts and maintenance content. The mockup illustrates its adaptability across informational posts, promotional Stories and a web banner.",
    "El naranja, el negro y el blanco, los titulares contundentes y las imágenes de productos automotores conforman un lenguaje visual coherente para repuestos y mantenimiento. El mockup ilustra su adaptación a publicaciones informativas, historias promocionales y un banner web.",
    "Arancione, nero e bianco, titoli incisivi e immagini di prodotti automotive definiscono un linguaggio visivo coerente per ricambi e manutenzione. Il mockup illustra la sua adattabilità a post informativi, storie promozionali e un banner web."
  ]
};
  const labels = {
    en: ['Digital Brand Applications','Instagram feed · Stories · Web banner — mockup'],
    es: ['Aplicaciones digitales de marca','Feed de Instagram · Historias · Banner web — mockup'],
    it: ['Applicazioni digitali del brand','Feed Instagram · Storie · Banner web — mockup']
  };
  const style = document.createElement('style');
  style.textContent = `
    .digital-brand-applications{width:100%;max-width:none;min-width:0;box-sizing:border-box;margin:clamp(32px,5vw,68px) 0;color:inherit}
    .digital-brand-applications h2{font-size:clamp(26px,3.8vw,48px);line-height:1.12;letter-spacing:-.05em;margin:0 0 12px;font-weight:800}
    .digital-brand-applications .digital-app-label{font:400 11px/1.5 'DM Mono',monospace;letter-spacing:.04em;text-transform:uppercase;margin:0 0 20px;color:var(--muted,#707070)}
    .digital-brand-applications figure{display:block;width:100%;margin:0;min-width:0}
    .digital-brand-applications img{display:block;width:100%;height:auto;max-width:100%;aspect-ratio:auto;object-fit:contain;border-radius:8px}
    .digital-brand-applications figcaption{font-size:clamp(14px,1.3vw,17px);line-height:1.65;color:var(--muted,#707070);max-width:850px;margin:16px 0 0;text-align:left;text-transform:none;font-family:inherit;letter-spacing:normal}
    html[data-theme="dark"] .digital-brand-applications .digital-app-label,html[data-theme="dark"] .digital-brand-applications figcaption{color:#aeb4b5}
    .digital-brand-applications{margin-bottom:0}
    .case-modal .case-gallery.case-four-up,#case-content .gallery.case-four-up{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:clamp(10px,1.5vw,20px)!important;align-items:start}
    .case-modal .case-gallery.case-four-up[hidden]{display:none!important}
    .case-four-up > *{min-width:0}
    .case-four-up img,.case-four-up video{display:block;width:100%;height:auto;max-width:100%;object-fit:contain}
    .gallardo-gallery .case-gallery-item,.gallardo-gallery .media{aspect-ratio:auto!important;background:transparent!important;overflow:hidden;border-radius:8px}
    .gallardo-gallery img,.gallardo-gallery video{height:auto!important;aspect-ratio:auto!important;object-fit:contain!important;max-height:none!important}
    .gallardo-gallery .case-gallery-cell{background:transparent!important}
    .gallardo-gallery .case-gallery-caption,.gallardo-gallery figcaption{font-family:inherit;text-transform:none;letter-spacing:normal}
    #case-content section:has(>.case-four-up)>.section-head{padding-top:0}
    #case-content .gallery.case-four-up{padding-bottom:0}
    #case-content .case-role.case-role-after-gallery,.case-modal .case-role.case-role-after-gallery{margin-top:clamp(30px,4vw,52px);margin-bottom:clamp(30px,4vw,52px)}
    @media(max-width:900px){.case-modal .case-gallery.case-four-up,#case-content .gallery.case-four-up{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
    @media(max-width:600px){.digital-brand-applications{margin:32px 0 0}.digital-brand-applications img{border-radius:5px}.case-modal .case-gallery.case-four-up,#case-content .gallery.case-four-up{grid-template-columns:minmax(0,1fr)!important}}
  `;
  document.head.append(style);
  const title = document.getElementById('case-title');
  const modalGallery = document.getElementById('case-gallery');
  const directGallery = document.querySelector('#case-content .gallery');
  const titleToSlug = Object.fromEntries(Object.entries(cases).map(([slug,entry])=>[entry[0],slug]));
  function render(gallery,slug){
    if(!gallery)return;
    const process = gallery===modalGallery ? document.getElementById('case-process') : document.querySelector('#case-content .project-process');
    if(!process)return;
    const insertionPoint=process._pushOriginalAnchor||process;
    let section=insertionPoint.previousElementSibling;
    if(!section?.classList.contains('digital-brand-applications'))section=null;
    const entry=cases[slug];
    if(!entry){section?.remove();return;}
    const lang=labels[document.documentElement.lang]?document.documentElement.lang:'en';
    const label=slug==='gallardo-montali'?[labels[lang][0],({en:'Digital & print marketing — mockup',es:'Marketing digital e impreso — mockup',it:'Marketing digitale e stampa — mockup'})[lang]]:labels[lang], caption=entry[{en:1,es:2,it:3}[lang]];
    if(!section){
      section=document.createElement('section');
      section.className='digital-brand-applications';
      section.innerHTML='<h2></h2><p class="digital-app-label"></p><figure><img loading="lazy" decoding="async" width="1672" height="941"><figcaption></figcaption></figure>';
      const id=gallery===modalGallery?'case-digital-app-title':'page-digital-app-title';
      section.querySelector('h2').id=id;
      section.setAttribute('aria-labelledby',id);
      insertionPoint.before(section);
    }
    const img=section.querySelector('img');
    if(section.dataset.slug!==slug){img.src='/assets/images/digital-applications/'+slug+'.webp';section.dataset.slug=slug;}
    img.alt=entry[0]+' — '+label[1];
    section.querySelector('h2').textContent=label[0];
    section.querySelector('.digital-app-label').textContent=label[1];
    section.querySelector('figcaption').textContent=caption;
  }
  function update(){
    if(modalGallery&&title)render(modalGallery,titleToSlug[title.textContent.trim()]);
    if(directGallery){const slug=location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];render(directGallery,slug);}
  }
  update();
  const observer=new MutationObserver(update);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if(title)observer.observe(title,{childList:true,characterData:true,subtree:true});
})();

/* Brand kit: original two-page visual guidelines, shared by modal and standalone cases. */
(() => {
 'use strict';
 const kits={
  "sin-querer-queriendo": ["Sin Querer Queriendo",["Expressive lettering, signature orange, pastel accents and friendly pictograms establish a warm, recognizable identity for babies, children and families.","Modular layouts, clear hierarchy and graphic motifs create a flexible system for signage, displays and commercial communication."],["El lettering expresivo, el naranja institucional, los acentos pastel y los pictogramas amigables establecen una identidad cálida y reconocible para bebés, niños y familias.","La composición modular, la jerarquía clara y los recursos gráficos crean un sistema flexible para señalética, exhibición y comunicación comercial."],["Il lettering espressivo, l’arancione istituzionale, gli accenti pastello e i pittogrammi amichevoli definiscono un’identità calda e riconoscibile per neonati, bambini e famiglie.","Composizioni modulari, gerarchia chiara e risorse grafiche creano un sistema flessibile per segnaletica, esposizione e comunicazione commerciale."]],
  "gallardo-montali": ["Gallardo Montali",["The established GM monogram, navy, gold and ivory palette and serif-led typography express the brand’s premium character and sense of trust.","Modular composition, restrained iconography, monogram patterns and product-focused imagery guide coherent applications across digital and printed materials."],["El monograma GM establecido, la paleta de azul noche, dorado y marfil y la tipografía con predominio de serif expresan el carácter premium y la confianza de la marca.","La composición modular, la iconografía sobria, los patrones del monograma y las imágenes de producto orientan aplicaciones coherentes en medios digitales e impresos."],["Il monogramma GM esistente, la palette blu notte, oro e avorio e la tipografia prevalentemente serif esprimono il carattere premium e l’affidabilità del brand.","Composizione modulare, iconografia essenziale, pattern del monogramma e immagini di prodotto guidano applicazioni coerenti sui media digitali e stampati."]],
  "gloow": [
    "GLOOW Agency",
    [
      "The logo, symbol, magenta and teal palette and luminous gradients define a contemporary agency identity.",
      "The modular grid, typographic hierarchy, iconography and photographic direction extend the identity into expressive digital campaigns."
    ],
    [
      "El logotipo, el isotipo, la paleta magenta y verde azulado y los degradados luminosos definen una identidad de agencia contemporánea.",
      "La retícula modular, la jerarquía tipográfica, la iconografía y la dirección fotográfica extienden la identidad a campañas digitales expresivas."
    ],
    [
      "Il logo, il simbolo, la palette magenta e verde petrolio e le sfumature luminose definiscono un’identità contemporanea.",
      "La griglia modulare, la gerarchia tipografica, le icone e la direzione fotografica estendono l’identità a campagne digitali espressive."
    ]
  ],
  "chana-resto": [
    "Chaná Restó",
    [
      "Logo variations, natural colour tones and culinary iconography express the restaurant’s regional character and welcoming atmosphere.",
      "Organic shapes, sans-serif typography and food-focused photography create a cohesive framework for menus and everyday communication."
    ],
    [
      "Las variantes del logo, los tonos naturales y la iconografía gastronómica expresan el carácter regional y acogedor del restaurante.",
      "Las formas orgánicas, la tipografía sans serif y la fotografía gastronómica articulan un sistema coherente para menús y comunicación cotidiana."
    ],
    [
      "Le varianti del logo, i toni naturali e le icone gastronomiche esprimono il carattere regionale e accogliente del ristorante.",
      "Forme organiche, tipografia sans serif e fotografia gastronomica creano un sistema coerente per menu e comunicazione quotidiana."
    ]
  ],
  "nicanor": [
    "Nicanor",
    [
      "The wordmark, warm beige and earth tones reflect the restaurant’s traditional, approachable personality.",
      "A restrained typographic system, culinary icons, organic shapes and appetizing photography connect menus, promotions and seasonal messages."
    ],
    [
      "El logotipo y los tonos beige y tierra reflejan la personalidad tradicional y cercana del restaurante.",
      "Un sistema tipográfico sobrio, iconos gastronómicos, formas orgánicas y fotografía apetecible conectan menús, promociones y mensajes estacionales."
    ],
    [
      "Il logotipo e i toni beige e della terra riflettono la personalità tradizionale e accogliente del ristorante.",
      "Una tipografia essenziale, icone gastronomiche, forme organiche e fotografie invitanti collegano menu, promozioni e messaggi stagionali."
    ]
  ],
  "buenos-aires-vending": [
    "Buenos Aires Vending",
    [
      "Logo variations, red and deep blue, Poppins typography and diagonal graphic elements establish the brand’s commercial visual language.",
      "Modular composition, product photography and functional iconography translate the identity into consistent vending and service communications."
    ],
    [
      "Las variantes del logo, el rojo y azul profundo, la tipografía Poppins y los recursos diagonales establecen el lenguaje visual comercial de la marca.",
      "La composición modular, la fotografía de producto y la iconografía funcional trasladan la identidad a comunicaciones coherentes de vending y servicios."
    ],
    [
      "Le varianti del logo, il rosso e il blu profondo, il carattere Poppins e gli elementi diagonali definiscono il linguaggio visivo commerciale del brand.",
      "Composizione modulare, fotografia di prodotto e icone funzionali traducono l’identità in una comunicazione coerente di vending e servizi."
    ]
  ],
  "ipi-institute": [
    "IPI Institute",
    [
      "The logo system, blue-led palette and General Sans typography support a modern, accessible educational identity.",
      "Modular layouts, rounded diagonal shapes, iconography and training-focused imagery organize course announcements and professional-development content."
    ],
    [
      "El sistema de logotipos, la paleta centrada en el azul y General Sans construyen una identidad educativa moderna y accesible.",
      "Las retículas modulares, las formas diagonales redondeadas, la iconografía y las imágenes de formación organizan los anuncios de cursos y contenidos de desarrollo profesional."
    ],
    [
      "Il sistema di loghi, la palette incentrata sul blu e General Sans sostengono un’identità educativa moderna e accessibile.",
      "Griglie modulari, forme diagonali arrotondate, icone e immagini della formazione organizzano gli annunci dei corsi e i contenuti di crescita professionale."
    ]
  ],
  "control-vehicular": [
    "Control Vehicular",
    [
      "The logo and reduced symbol, institutional red, neutral colours and legible typography reinforce clarity and trust in technical inspection communications.",
      "A modular layout, red graphic accents and road-safety photography unify preventive messages and service information."
    ],
    [
      "El logo y su versión reducida, el rojo institucional, los neutros y la tipografía legible refuerzan la claridad y la confianza en la comunicación de la revisión técnica.",
      "La retícula modular, los acentos rojos y la fotografía vinculada a la seguridad vial unifican los mensajes preventivos y la información de servicios."
    ],
    [
      "Il logo e il simbolo ridotto, il rosso istituzionale, i neutri e la tipografia leggibile rafforzano chiarezza e fiducia nella comunicazione della revisione tecnica.",
      "La griglia modulare, gli accenti rossi e le immagini della sicurezza stradale unificano messaggi di prevenzione e informazioni sui servizi."
    ]
  ],
  "eurorepar": [
    "Eurorepar",
    [
      "The existing logo, orange accents and neutral palette establish a recognizable visual framework for automotive communications.",
      "Structured layouts, prominent headlines, curved graphic elements and product-led photography connect maintenance advice with commercial applications."
    ],
    [
      "El logotipo existente, los acentos naranjas y la paleta neutra establecen un marco visual reconocible para la comunicación automotriz.",
      "Las composiciones estructuradas, los titulares protagonistas, las curvas gráficas y la fotografía de producto conectan consejos de mantenimiento con aplicaciones comerciales."
    ],
    [
      "Il logo esistente, gli accenti arancioni e la palette neutra definiscono un linguaggio riconoscibile per la comunicazione automotive.",
      "Layout strutturati, titoli in evidenza, elementi curvi e fotografia di prodotto collegano consigli di manutenzione e applicazioni commerciali."
    ]
  ],
  "red-mutual": [
    "Red Mutual",
    [
      "The logo, institutional blue, red and cyan, General Sans and rounded graphic elements support a clear, approachable identity.",
      "Modular grids, typographic hierarchies, line icons and people-centred imagery connect financial-service and institutional campaigns."
    ],
    [
      "El logo, los azules institucionales, el rojo y cian, General Sans y los recursos redondeados sostienen una identidad clara y cercana.",
      "Las retículas modulares, las jerarquías tipográficas, los iconos lineales y las imágenes centradas en las personas conectan las campañas financieras e institucionales."
    ],
    [
      "Il logo, il blu istituzionale, il rosso e il ciano, General Sans e le forme arrotondate sostengono un’identità chiara e vicina alle persone.",
      "Griglie modulari, gerarchie tipografiche, icone lineari e immagini incentrate sulle persone collegano campagne finanziarie e istituzionali."
    ]
  ]
};
 const labels={en:['Brand Kit','Brand Identity','Visual System','View full size'],es:['Identidad y sistema visual','Identidad de marca','Sistema visual','Ver a tamaño completo'],it:['Identità e sistema visivo','Identità di marca','Sistema visivo','Visualizza a dimensione intera']};
 const css=document.createElement('style');
 css.textContent=`
 .brand-kit{width:100%;min-width:0;box-sizing:border-box;margin:clamp(36px,5vw,68px) 0;color:inherit}
 .brand-kit h2{font-size:clamp(26px,3.8vw,48px);line-height:1.12;letter-spacing:-.05em;margin:0 0 24px;font-weight:800}
 .brand-kit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,2vw,28px);align-items:start}
 .brand-kit figure{margin:0;min-width:0}
 .brand-kit figure a{display:block;width:100%;text-decoration:none}
 .brand-kit img{display:block;width:100%;max-width:100%;height:auto;object-fit:contain;aspect-ratio:auto;border-radius:8px}
 .brand-kit h3{font-size:clamp(19px,2vw,26px);font-weight:750;line-height:1.25;letter-spacing:-.03em;margin:18px 0 8px}
 .brand-kit figcaption p{font-size:clamp(14px,1.3vw,17px);line-height:1.65;color:var(--muted,#707070);margin:0;text-transform:none;font-family:inherit;letter-spacing:normal}
 html[data-theme="dark"] .brand-kit figcaption p{color:#aeb4b5}
 @media(max-width:600px){.brand-kit-grid{grid-template-columns:minmax(0,1fr);gap:30px}.brand-kit img{border-radius:5px}}
 `;
 document.head.append(css);
 const modalGallery=document.getElementById('case-gallery');
 const directGallery=document.querySelector('#case-content .gallery');
 const title=document.getElementById('case-title');
 const slugByTitle=Object.fromEntries(Object.entries(kits).map(([slug,entry])=>[entry[0],slug]));
 function render(gallery,slug){
   if(!gallery)return;
   const anchor=gallery===modalGallery?gallery:gallery.closest('section');
   if(!anchor)return;
   // Locate the single shared kit even when another case inserts a heading between it and the gallery.
   const candidates=[...anchor.parentElement.children].filter(el=>el.classList.contains('brand-kit'));
   const entry=kits[slug];
   if(!entry){candidates.forEach(el=>el.remove());return;}
   let section=candidates.find(el=>el===anchor.previousElementSibling||el===anchor.nextElementSibling)||candidates[0]||null;
   candidates.filter(el=>el!==section).forEach(el=>el.remove());
   if(gallery===modalGallery&&slug==='sin-querer-queriendo'){
     [...anchor.parentElement.children].filter(el=>el.classList.contains('push-brand-heading')).forEach(el=>el.remove());
   }
   const lang=labels[document.documentElement.lang]?document.documentElement.lang:'en';
   const label=labels[lang],copy=entry[{en:1,es:2,it:3}[lang]];
   if(!section){
     section=document.createElement('section');section.className='brand-kit';
     const id=gallery===modalGallery?'case-brand-kit-title':'page-brand-kit-title';
     section.setAttribute('aria-labelledby',id);
     section.innerHTML='<h2 id="'+id+'"></h2><div class="brand-kit-grid">'+Array.from({length:2},()=>'<figure><a target="_blank" rel="noopener"><img loading="lazy" decoding="async"></a><figcaption><h3></h3><p></p></figcaption></figure>').join('')+'</div>';
     anchor.after(section);
   }
   if(slug==='sin-querer-queriendo'){if(anchor.previousElementSibling!==section)anchor.before(section);}else if(anchor.nextElementSibling!==section)anchor.after(section);
   section.querySelector('h2').textContent=label[0];
   section.querySelectorAll('figure').forEach((figure,i)=>{
     const url='/assets/images/brand-kit/'+slug+'/0'+(i+1)+'.webp';
     const img=figure.querySelector('img'),link=figure.querySelector('a');
     if(img.getAttribute('src')!==url){img.src=url;link.href=url;}
     img.alt=entry[0]+' — '+label[i+1];
     link.setAttribute('aria-label',label[3]+': '+img.alt);
     figure.querySelector('h3').textContent=label[i+1];
     figure.querySelector('p').textContent=copy[i];
   });
 }
 function update(){
   if(title&&modalGallery)render(modalGallery,slugByTitle[title.textContent.trim()]);
   if(directGallery)render(directGallery,location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]);
 }
 update();
 const observer=new MutationObserver(update);
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if(title)observer.observe(title,{childList:true,subtree:true,characterData:true});
})();

/* Push App only — interactive redesign concept and updated editorial boards. */
(() => {
 'use strict';
 const descriptions={"en":[["Brand Identity","The original shield, kettlebell and green-and-white wordmark establish a distinctive identity rooted in strength and training."],["Visual System","The official logo and core palette are complemented by proposed editorial typography, a 12-column grid and annotation resources for the case study."],["Product Experience","The current login screen and proposed redesign illustrate the journey from home to class booking, Daily WOD and My Fit."],["Brand in Action","Concept applications extend the identity into session booking, workout communication and a sample training summary; figures are illustrative."]],"es":[["Identidad de marca","El escudo original, la pesa rusa y el logotipo verde y blanco construyen una identidad distintiva vinculada a la fuerza y el entrenamiento."],["Sistema visual","El logo y la paleta oficiales se complementan con una propuesta editorial de tipografía, retícula de 12 columnas y recursos de anotación para el caso de estudio."],["Experiencia de producto","La pantalla de acceso actual y las propuestas de rediseño ilustran el recorrido desde el inicio hasta la reserva de clases, Daily WOD y My Fit."],["Marca en acción","Las aplicaciones conceptuales trasladan la identidad a la reserva, la comunicación de entrenamientos y un resumen de actividad de ejemplo; los datos son ilustrativos."]],"it":[["Identità di marca","Lo scudo originale, il kettlebell e il logotipo verde e bianco definiscono un’identità distintiva legata alla forza e all’allenamento."],["Sistema visivo","Il logo e la palette ufficiali sono affiancati da una proposta editoriale di tipografia, griglia a 12 colonne e annotazioni per il case study."],["Esperienza di prodotto","La schermata di accesso attuale e le proposte di redesign illustrano il percorso dalla home alla prenotazione, al Daily WOD e a My Fit."],["Il brand in azione","Le applicazioni concettuali estendono l’identità alla prenotazione, alla comunicazione degli allenamenti e a un riepilogo di esempio; i dati sono illustrativi."]]};
 const labels={en:['Brand Kit','App preview','Preview coming soon'],es:['Identidad y sistema visual','Vista previa de la app','Próximamente'],it:['Identità e sistema visivo','Anteprima dell’app','Prossimamente']};
 const appUrl='/projects/push-app/live/?demo=1';
 const previewLabels={en:'Open demo in a new tab ↗',es:'Abrir demo en otra pestaña ↗',it:'Apri la demo in una nuova scheda ↗'};
 const css=document.createElement('style');css.textContent=`
 .case-modal .case-main.push-app-hero{display:grid!important;grid-template-columns:minmax(0,.9fr) minmax(0,324px) minmax(0,1.1fr)!important;grid-template-areas:'copy phone process';justify-content:start!important;align-items:start!important;gap:clamp(24px,2.6vw,42px)!important;padding:clamp(20px,4vw,48px) 0}
 .case-modal .case-main.push-app-hero>.case-copy{display:block!important;order:0!important;padding:0!important;grid-area:copy!important;align-self:start!important;min-width:0!important;text-align:left!important}
 .case-modal .push-app-hero .case-description{max-width:620px!important;margin:20px 0 0!important;display:block!important;text-align:left!important}
 .case-modal .push-app-hero .case-copy h2{margin:18px 0!important;font-size:clamp(44px,5.1vw,86px)!important}
 .case-modal .push-app-hero .case-hero-image{display:none!important}
 #case-content .intro-grid.push-app-hero{display:grid!important;grid-template-columns:minmax(0,.9fr) minmax(0,324px) minmax(0,1.1fr)!important;grid-template-areas:'copy phone process';justify-content:start!important;align-items:start!important;gap:clamp(24px,2.6vw,42px)}
 #case-content .intro-grid.push-app-hero>div:first-child{display:block!important;grid-area:copy!important;min-width:0;align-self:start;text-align:left}
 #case-content .intro-grid.push-app-hero .lead{max-width:620px;margin:20px 0 0;text-align:left}
 #case-content .intro-grid.push-app-hero h1{margin:18px 0;font-size:clamp(44px,5.1vw,86px)}
 .push-app-hero>.project-process.push-process-inline{grid-area:process!important;align-self:start;min-width:0;width:100%;margin:0!important;padding:0!important}
 .push-process-inline .process-title{font-size:clamp(30px,3vw,44px);margin:0 0 22px}
 .push-process-inline .process-grid{grid-template-columns:minmax(0,1fr);gap:22px}
 .push-process-inline .process-step{padding-top:14px}
 .push-process-inline .process-step h3{margin:10px 0 8px;font-size:clamp(19px,1.8vw,25px)}
 @media(min-width:901px) and (max-width:1100px){.case-modal .case-main.push-app-hero,#case-content .intro-grid.push-app-hero{grid-template-columns:minmax(0,1fr) minmax(0,324px)!important;grid-template-areas:'copy phone' 'process process';gap:32px!important}.push-process-inline .process-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}}
 #case-content .cover-wrap.push-cover-hidden{display:none!important}
 .push-app-hero>.push-phone-wrap{grid-area:phone!important;align-self:start!important;order:0!important;width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;gap:13px;text-align:center;padding:0}
 .push-phone-wrap .push-demo-kicker{font:400 11px/1.5 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.04em;color:inherit}
 .push-phone-wrap .push-phone-frame{width:min(100%,324px);aspect-ratio:324/642;box-sizing:border-box;position:relative;background:#0b0b0b;border:8px solid #252525;border-radius:32px;box-shadow:0 12px 35px #0003;overflow:hidden;padding:0}
 .push-phone-frame iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0;border-radius:24px;background:#0b0b0b}
 .push-phone-wrap .push-preview-link{font:inherit;font-size:12px;line-height:1.5;color:inherit;text-decoration:underline;text-underline-offset:3px;opacity:.8}
 .push-phone-wrap .push-preview-link:hover{opacity:1}
 .push-phone-placeholder{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;padding:24px;background:#f4f4f4;color:#686868;border-radius:30px;font-size:12px;line-height:1.5}
 .push-phone-placeholder svg{width:28px;height:28px;color:#919191;stroke-width:1.5}
 .push-phone-wrap .push-demo-note{max-width:380px;color:var(--muted,#707070);font-size:12px;line-height:1.55;margin:0}
 html[data-theme="dark"] .push-phone-wrap .push-demo-note{color:#aeb4b5}
 .push-brand-heading{font-size:clamp(26px,3.8vw,48px);font-weight:800;letter-spacing:-.05em;line-height:1.12;margin:0 0 24px}
 .case-modal .case-gallery.push-brand-grid,#case-content .gallery.push-brand-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;align-items:start;gap:clamp(12px,1.6vw,24px)!important;padding-bottom:clamp(35px,5vw,68px)}
 .case-modal .case-gallery.push-brand-grid>.case-gallery-cell,#case-content .gallery.push-brand-grid>figure,.push-brand-grid .push-brand-caption{background:transparent!important;box-shadow:none!important;border:0!important}
 .push-brand-grid .push-brand-caption{font-family:inherit;font-weight:400;text-align:left;text-transform:none;letter-spacing:normal;margin:0;padding:0;color:inherit}
 .push-brand-grid .push-brand-caption h3{font-family:inherit;font-size:clamp(19px,2vw,26px);font-weight:750;line-height:1.25;letter-spacing:-.03em;margin:18px 0 8px;color:inherit;text-transform:none}
 .push-brand-grid .push-brand-caption p{font-size:clamp(14px,1.3vw,17px);line-height:1.65;color:var(--muted,#707070);margin:0;text-transform:none;font-family:inherit;letter-spacing:normal}
 html[data-theme="dark"] .push-brand-grid .push-brand-caption p{color:#aeb4b5}
 .push-brand-grid img{width:100%;height:auto;object-fit:contain;display:block}
 @media(max-width:900px){.case-modal .case-main.push-app-hero,#case-content .intro-grid.push-app-hero{grid-template-columns:minmax(0,1fr)!important;grid-template-areas:'copy' 'phone' 'process';gap:28px!important}.case-modal .case-gallery.push-brand-grid,#case-content .gallery.push-brand-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
 @media(max-width:600px){.case-modal .case-gallery.push-brand-grid,#case-content .gallery.push-brand-grid{grid-template-columns:minmax(0,1fr)!important}.push-phone-wrap .push-phone-frame{width:min(100%,306px)}}
 `;
 document.head.append(css);
 const modalTitle=document.getElementById('case-title'),modalGallery=document.getElementById('case-gallery');
 const direct=location.pathname.match(/^\/projects\/push-app\/?$/);
 function phone(hero,active,lang){
   if(!hero)return;
   const process=modalTitle?document.getElementById('case-process'):document.querySelector('#case-content .project-process');
   if(process){
     if(active&&!process._pushOriginalAnchor){const anchor=document.createComment('Original case process position');process.before(anchor);process._pushOriginalAnchor=anchor;process.classList.add('push-process-inline');hero.append(process);}
     else if(!active&&process._pushOriginalAnchor){const anchor=process._pushOriginalAnchor;anchor.replaceWith(process);delete process._pushOriginalAnchor;process.classList.remove('push-process-inline');}
   }
   hero.classList.toggle('push-app-hero',active);
   let wrap=hero.querySelector('.push-phone-wrap');
   if(!active){wrap?.remove();return;}
   if(!wrap){
     wrap=document.createElement('div');
     wrap.className='push-phone-wrap';
     const screen=document.createElement('div');
     screen.className='push-phone-frame';
     const frame=document.createElement('iframe');
     frame.src=appUrl;
     frame.title='Push App';
     frame.loading='lazy';
     screen.append(frame);
     const link=document.createElement('a');
     link.className='push-preview-link';
     link.href=appUrl;
     link.target='_blank';
     link.rel='noopener noreferrer';
     wrap.append(screen,link);
     hero.append(wrap);
   }
   wrap.querySelector('.push-preview-link').textContent=previewLabels[lang];
 }
 function gallery(g,active,lang,isModal){
   if(!g)return;
   g.classList.toggle('push-brand-grid',active);
   let heading=isModal?g.previousElementSibling:g.closest('section')?.querySelector('.section-head');
   if(isModal){
     const headings=[...g.parentElement.children].filter(el=>el.classList.contains('push-brand-heading'));
     if(!active){headings.forEach(el=>el.remove());return;}
     heading=headings.find(el=>el===g.previousElementSibling)||headings[0]||null;
     headings.filter(el=>el!==heading).forEach(el=>el.remove());
     if(heading&&heading!==g.previousElementSibling)g.before(heading);
     if(!heading){heading=document.createElement('h2');heading.className='push-brand-heading';g.before(heading);}
     heading.textContent=labels[lang][0];
   }else if(active&&heading){
     const h=heading.querySelector('h2');if(h){h.removeAttribute('data-ui');h.textContent=labels[lang][0];}
     heading.querySelector('[data-ui="selectedSub"]')?.remove();
   }
   if(!active)return;
   [...g.children].forEach((el,i)=>{
     if(i>3)return;const item=descriptions[lang][i];
     el.querySelector('[data-case-caption],figcaption')?.remove();
     let caption=el.querySelector('.push-brand-caption');
     if(!caption){caption=document.createElement('div');caption.className='push-brand-caption';caption.innerHTML='<h3></h3><p></p>';el.append(caption);}
     caption.querySelector('h3').textContent=item[0];
     caption.querySelector('p').textContent=item[1];
     const img=el.querySelector('img');if(img)img.alt='Push App — '+item[0];
   });
 }
 function update(){
   const lang=labels[document.documentElement.lang]?document.documentElement.lang:'en';
   if(modalTitle){const active=modalTitle.textContent.trim()==='Push App';phone(document.querySelector('.case-modal .case-main'),active,lang);gallery(modalGallery,active,lang,true);}
   if(direct){phone(document.querySelector('#case-content .intro-grid'),true,lang);document.querySelector('#case-content .cover-wrap')?.classList.add('push-cover-hidden');gallery(document.querySelector('#case-content .gallery'),true,lang,false);}
 }
 update();
 const observer=new MutationObserver(update);
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if(modalTitle)observer.observe(modalTitle,{childList:true,subtree:true,characterData:true});
})();

/* SQ retail boards remain readable, at their native aspect ratio. */
(()=>{const s=document.createElement('style');s.textContent=`.case-modal .case-gallery.sq-gallery,#case-content .gallery.sq-gallery{grid-template-columns:minmax(0,1fr)!important;gap:clamp(28px,4vw,48px)!important;align-items:start;font-family:Manrope,Arial,sans-serif!important;background:transparent!important}
html body .case-modal .sq-gallery .case-gallery-cell,html body .case-modal .sq-gallery .case-gallery-item,html body #case-content .sq-gallery figure,html body #case-content .sq-gallery .media{margin:0;min-width:0;background:transparent!important;aspect-ratio:auto!important;box-shadow:none!important;border:0!important}
html body .sq-gallery img{width:100%!important;height:auto!important;aspect-ratio:auto!important;object-fit:contain!important;border-radius:8px;background:transparent!important;box-shadow:none!important}
html body #case-content .sq-gallery figcaption,html body .case-modal .sq-gallery .case-gallery-caption,html body .case-modal .sq-gallery .sq-caption-copy{font-family:Manrope,Arial,sans-serif!important;text-transform:none!important;letter-spacing:normal!important;background:transparent!important;padding:0!important;box-shadow:none!important;text-align:left!important}
html body #case-content .sq-gallery figcaption{margin:0!important}
html body .case-modal .sq-gallery .case-gallery-caption,html body #case-content .sq-gallery figcaption h3{font-family:Manrope,Arial,sans-serif!important;font-size:clamp(19px,2vw,26px)!important;font-weight:750!important;line-height:1.25!important;letter-spacing:-.03em!important;margin:18px 0 8px!important;color:inherit!important;text-transform:none!important}
html body .case-modal .sq-gallery .sq-caption-copy,html body #case-content .sq-gallery figcaption p{font-family:Manrope,Arial,sans-serif!important;font-size:clamp(14px,1.3vw,17px)!important;font-weight:400!important;line-height:1.65!important;color:var(--muted,#707070)!important;margin:0!important;text-transform:none!important;letter-spacing:normal!important}
html[data-theme="dark"] body .case-modal .sq-gallery .sq-caption-copy,html[data-theme="dark"] body #case-content .sq-gallery figcaption p{color:#aeb4b5!important}
html[data-theme="dark"] body .case-modal .sq-gallery .case-gallery-caption{color:inherit!important}`;document.head.append(s)})();
