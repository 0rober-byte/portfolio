import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build,projects} from './build.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const {pages,out}=build();
const sourceAssets=new Set(JSON.parse(fs.readFileSync(path.join(root,'v2/source-assets.json'),'utf8')));
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const htmlFiles=walk(out).filter(f=>f.endsWith('.html'));
test('33 localized routes and an honest 404 are generated',()=>{assert.equal(pages,33);assert.equal(htmlFiles.length,34);});
test('every internal link, stylesheet, script and media resolves',()=>{
  for(const file of htmlFiles){const html=fs.readFileSync(file,'utf8');for(const m of html.matchAll(/(?:src|href|poster)="(\/[^"?#]*)(#[^"]*)?"/g)){
    const url=decodeURIComponent(m[1]), rel=url.slice(1), local=path.join(out,rel);
    if(url.endsWith('/'))assert.ok(fs.existsSync(path.join(local,'index.html')),`${file}: missing route ${url}`);
    else assert.ok(fs.existsSync(local)||sourceAssets.has(rel),`${file}: missing asset ${url}`);
    if(m[2]&&url.endsWith('/'))assert.ok(fs.readFileSync(path.join(local,'index.html'),'utf8').includes(`id="${m[2].slice(1)}"`),`${file}: missing anchor ${url+m[2]}`);
  }}
});
test('every page has one main heading, a language and a crawl block',()=>{
  for(const file of htmlFiles){const h=fs.readFileSync(file,'utf8');assert.equal((h.match(/<h1[ >]/g)||[]).length,1,file);assert.match(h,/<html lang="(?:es|en|it)">/);assert.match(h,/noindex,nofollow/);assert.ok(!h.includes('�'),`Encoding replacement in ${file}`);}
});
test('all eight projects retain every original gallery item in three languages',()=>{
  for(const lang of ['','en/','it/'])for(const p of projects){const h=fs.readFileSync(path.join(out,lang,'projects',p.slug,'index.html'),'utf8');for(const item of new Set([p.video||p.image,...p.gallery]))assert.ok(h.includes('/'+item),`${p.title}: ${item}`);for(const v of h.matchAll(/<video([^>]*)>/g)){assert.ok(v[1].includes('controls'));assert.ok(v[1].includes('playsinline'));assert.ok(!v[1].includes('autoplay'));}}
});
test('no reference branding, commercial copy or third-party project assets leak into output',()=>{
  for(const file of htmlFiles){const h=fs.readFileSync(file,'utf8');assert.doesNotMatch(h,/cancreativestudio|ccscreativestudio|We CAN|Pedí un deseo|Candela|Pöuse|Vondel/i);}
});
test('contact and brand links use the original assets and correct destinations',()=>{
  for(const file of htmlFiles){const h=fs.readFileSync(file,'utf8');assert.match(h,/\/assets\/logos\/Rob_negro\.svg/);assert.match(h,/\/assets\/logos\/Rob_blanco\.svg/);assert.match(h,/mailto:romadgcv@gmail.com/);assert.match(h,/wa.me\/393513848087/);assert.doesNotMatch(h,/wa.me\/3513848087/);}
});

test('client script parses in the JavaScript runtime',()=>{new vm.Script(fs.readFileSync(path.join(root,'v2/app.js'),'utf8'));});

test('motion and service samples are available in all home page languages',()=>{
  for(const lang of ['','en/','it/']){
    const h=fs.readFileSync(path.join(out,lang,'index.html'),'utf8');
    const track=h.match(/class="wheel-track">(.+?)<\/div>/)[1];
    const rows=[...track.matchAll(/<span[^>]*>(.*?)<\/span>/g)];
    assert.equal(rows.length,6);
    assert.equal(new Set(rows.map(m=>m[1])).size,6);
    assert.match(rows[2][0],/class="active"/);
    const images=[...h.matchAll(/class="service-example" src="([^"]+)"/g)];
    assert.equal(images.length,4);
    assert.equal(new Set(images.map(m=>m[1])).size,4);
    assert.match(h,/class="portrait-strip"/);
  }
});
test('single element lookups are never treated as lists',()=>{
  const script=fs.readFileSync(path.join(out,'v2/app.js'),'utf8');
  assert.doesNotMatch(script,/(?<!\$)\$\([^()\n]+\)\.(?:forEach|filter|map)\(/);
});

test('all pages keep header branding but omit the footer mark',()=>{
  for(const file of htmlFiles){
    const h=fs.readFileSync(file,'utf8');
    assert.match(h,/class="mini-logo"/);
    assert.doesNotMatch(h,/class="footer-logo"/);
    assert.doesNotMatch(h.split('class="footer-nav"').at(-1),/Rob_blanco\.svg/);
  }
});
test('all project names reveal independently on home and archive pages',()=>{
  for(const lang of ['','en/','it/'])for(const route of ['','work/']){
    const h=fs.readFileSync(path.join(out,lang,route,'index.html'),'utf8');
    const names=[...h.matchAll(/class="project-meta"><h3 class="reveal">([^<]+)<\/h3>/g)];
    assert.equal(new Set(names.map(m=>m[1])).size,projects.length);
  }
});
test('the pointer uses the backdrop and no legacy R cursors',()=>{
  const css=fs.readFileSync(path.join(out,'v2/style.css'),'utf8');
  assert.match(css,/mix-blend-mode:difference/);
  assert.doesNotMatch(css,/r-cursor|footer-logo/);
});
