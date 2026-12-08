// Assemble the original MP4 bytes from verified Git blobs, then copy the unchanged static site.
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const out='dist';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const item of ['assets','img','index.html','projects','robots.txt','sitemap.xml','videos'])fs.cpSync(item,path.join(out,item),{recursive:true});
const dest=path.join(out,'assets/videos/gallardo-montali');fs.mkdirSync(dest,{recursive:true});
for(const [name,size,hash,count] of [["story-01",3890257,"5d595742de8df28048e3c3961c4f23a4459e9939927c90585606c8ed502a9f65",7],["story-03",4117704,"9c1a65d84c477e3a387d2d741ca93f0b5b2a75206d77606c8274deccbb55fc33",7]]){const data=Buffer.concat(Array.from({length:count},(_,i)=>fs.readFileSync('media-source/gallardo-montali/'+name+'.'+String(i).padStart(2,'0')+'.part')));if(data.length!==size||crypto.createHash('sha256').update(data).digest('hex')!==hash)throw Error('Integrity check failed: '+name);fs.writeFileSync(path.join(dest,name+'.mp4'),data);console.log('Verified original '+name+'.mp4: '+data.length+' bytes');}
