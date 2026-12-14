// Run after node site/build.cjs. Checks the generated site without a network connection.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {origin}=require('./pages.cjs');
const {projects}=require('./content.json');
const read=url=>fs.readFileSync('dist'+url,'utf8');
const prod=fs.existsSync('dist/sitemap.xml');
const locales=['en','es','it'];
const prefixes=['','/es','/it'];
const sitemap=prod?read('/sitemap.xml'):'';
const titles=new Set(),descriptions=new Set(),files=new Set();
let refs=0, pages=0;
for(const [i,prefix] of prefixes.entries()){
  const paths=projects.map(p=>prefix+'/projects/'+p.slug+'/');
  const next=new Map();
  for(const url of [prefix+'/',prefix+'/about/',prefix+'/play/',prefix+'/contact/',...paths]){
    const html=read(url+'index.html');
    pages++;
    assert.ok(html.includes('<html lang="'+locales[i]+'">'),url);
    assert.equal(html.match(/<h1\b/g)?.length,1,url);
    assert.ok(!html.includes('>undefined<')&&!html.includes('>null<'),url);
    const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,url+' duplicate IDs');
    const title=html.match(/<title>(.+?)<\/title>/)[1],desc=html.match(/<meta name="description" content="(.+?)">/)[1];
    assert.ok(!titles.has(title)&&!descriptions.has(desc),url+' duplicate metadata');
    titles.add(title); descriptions.add(desc);
    assert.equal(html.split('/_vercel/insights/script.js').length-1,Number(prod),url);
    if(prod){
      assert.ok(sitemap.includes('<loc>'+origin+url+'</loc>'),url);
      assert.ok(html.includes('rel="canonical" href="'+origin+url+'"'),url);
      assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]).url,origin+url);
      for(const [j,l] of locales.entries())assert.ok(html.includes('hreflang="'+l+'" href="'+origin+prefixes[j]+url.slice(prefix.length)+'"'),url);
    }else assert.ok(html.includes('noindex'),url);
    for(const [,attr,link] of html.matchAll(/\s(src|href|poster|data-preview|data-source|data-archive-item)="([^"]*)"/g)){
      assert.ok(link && link!=='#',url+' empty '+attr);
      if(!/^[#/]/.test(link)||link.startsWith('/_vercel/'))continue;
      const {pathname,hash}=new URL(link,origin+url);
      const file=decodeURI(pathname)+(pathname.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync('dist'+file),url+' → '+file);
      if(hash)assert.ok(read(file).includes('id="'+hash.slice(1)+'"'),url+' → '+link);
      if(attr==='href' && /^\/(?:(?:es|it)\/)?(?:about\/|play\/|contact\/|projects\/[\w-]+\/)?$/.test(pathname)){
        assert.equal(pathname.match(/^\/(es|it)\//)?.[1]||'en',locales[i],url+' → '+link);
      }
      files.add(file);refs++;
    }
    if(paths.includes(url)) next.set(url,html.match(/class="next" href="([^"]+)"/)[1]);
    if(url===prefix+'/')for(const p of paths)assert.ok(html.includes('class="card" href="'+p+'"'),p);
    if(url===prefix+'/about/'){
      for(const [id,count] of [['experience',18],['education',2],['courses',15]]){
        const body=html.split('<section id="'+id+'"')[1].split('</section>')[0];
        assert.equal(body.match(/class="resume-row"/g)?.length,count,id);
      }
      assert.ok(html.includes('Robertino-Marrazzo-'+locales[i].toUpperCase()+'.pdf'));
      for(const phrase of ['Mutual AMEP','Monseñor Carlos Macagno','Packaging + Branding','Domestika','Agencia TO.BE','La Usina Digital'])assert.ok(html.includes(phrase),phrase);
    }
  }
  let n=paths[0],seen=new Set();
  while(n&&!seen.has(n)){seen.add(n);n=next.get(n)}
  assert.equal(n,paths[0]);assert.equal(seen.size,paths.length);
}
for (const name of ['estudio-legal-sine/demo/index.html','mi-cuenta/demo/index.html','push-app/demo.html','push-app/live/index.html']){
  const html=read('/projects/'+name);
  assert.ok(html.includes('noindex'),name);
  assert.equal(html.includes('/_vercel/insights/script.js'),prod,name);
}
console.log({prod,pages,projects:projects.length,refs,targets:files.size,uniqueTitles:titles.size,uniqueDescriptions:descriptions.size});
