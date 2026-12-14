const fs = require('node:fs');
const path = require('node:path');

module.exports = ({production,out}) => {
  // Keep the original prototype isolated. Only the standalone page counts a visit.
  const folder=path.join(out,'projects/mi-cuenta/demo');
  const index=path.join(folder,'index.html');
  fs.copyFileSync(index,path.join(folder,'prototype.html'));
  fs.writeFileSync(index,[
    '<!doctype html><html lang="es-AR"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>Mi Cuenta · Red Mutual — RobGD</title>',
    '<style>body{margin:0}iframe{display:block;width:100%;height:100vh;height:100dvh;border:0}</style>',
    '</head><body><iframe title="Mi Cuenta · Red Mutual" src="/projects/mi-cuenta/demo/prototype.html" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer"></iframe></body></html>'
  ].join(''));

  // Embedded previews are part of the parent case, not separate pageviews.
  const analytics = production ? '<script>if(self===top){const s=document.createElement("script");s.src="/_vercel/insights/script.js";document.head.append(s)}</script>' : '';
  for(const name of ['estudio-legal-sine/demo/index.html','mi-cuenta/demo/index.html','push-app/demo.html','push-app/live/index.html']){
    const file=path.join(out,'projects',name);
    const html=fs.readFileSync(file,'utf8');
    const robots=html.includes('name="robots"')?'':'<meta name="robots" content="noindex,nofollow">';
    if(!html.includes('</head>')) throw Error('Missing head in '+name);
    fs.writeFileSync(file,html.replace('</head>',robots+analytics+'</head>'));
  }
};
