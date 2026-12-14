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
    if(paths.includes(url)){
      assert.doesNotMatch(html,/class="next"|>Next project<|>Proyecto siguiente<|>Progetto successivo</i);
      const more=html.split('id="more-works"')[1]?.split('</section>')[0];
      assert.ok(more?.includes('>More Works</h2>'),url);
      const links=[...more.matchAll(/class="more-work" href="([^"]+)"/g)].map(m=>m[1]);
      assert.equal(links.length,2,url);
      assert.equal(new Set([url,...links]).size,3,url);
      for(const path of links){
        assert.ok(paths.includes(path),path);
        assert.ok(more.includes('/assets/thumbs/work-'+path.split('/').at(-2)+'.webp'),path);
      }
      next.set(url,links[0]);
    }
    if(url===prefix+'/'){
      for(const p of paths)assert.ok(html.includes('class="card" href="'+p+'"'),p);
      const covers=[...html.matchAll(/class="art"><img src="([^"]+)" srcset="([^" ]+) [^"]+"[^>]+width="(\d+)" height="(\d+)"/g)];
      assert.equal(covers.length,projects.length,url);
      for(const [,src,small,w,h] of covers){
        assert.equal(w,h,src);
        assert.ok(fs.existsSync('dist'+small),small);
      }
    }
    if(url===prefix+'/play/'){
      const field=html.split('<div class="orbit">')[1].split('</div>')[0];
      const wall=html.split('<div class="tiles">')[1].split('</div>')[0];
      assert.equal(field.match(/<img /g)?.length,49,url);
      for(const group of [field,wall]){
        assert.doesNotMatch(group,/logocolor|logonegro|▷|class="reel"/i);
        const thumbnails=[...group.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
        assert.equal(new Set(thumbnails).size,group.match(/<(?:a|button) /g)?.length,url);
        const ids=[...group.matchAll(/href="https:\/\/www\.behance\.net\/gallery\/(\d+)\//g)].map(m=>m[1]);
        assert.equal(new Set(ids).size,21,url);
        for(const p of paths)assert.ok(group.includes('href="'+p+'"'),p);
      }
      for(const [,src] of field.matchAll(/data-archive-item="([^"]+)"/g))assert.ok(wall.includes('data-source="'+src+'"'),src);
      for(const name of fs.readdirSync('videos').filter(f=>f.endsWith('.mp4')))assert.ok(wall.includes('data-source="/videos/'+name+'"'),name);
    }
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
