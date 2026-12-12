import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['v4/build.mjs','--local'],{stdio:'inherit'})
const dir=path.resolve('preview')
http.createServer((req,res)=>{
  let url=new URL(req.url,'http://127.0.0.1')
  let file=path.resolve(dir,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))
  const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.xml':'application/xml'}[path.extname(file)]
  if(!file.startsWith(dir+path.sep)||!type||!fs.existsSync(file)){
    res.writeHead(404).end('404')
    return
  }
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
  fs.createReadStream(file).pipe(res)
}).listen(4174,'127.0.0.1',()=>console.log('http://127.0.0.1:4174/'))
