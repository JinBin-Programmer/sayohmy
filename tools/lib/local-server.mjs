// Shared loopback-only static server for QA and screenshot tools.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg'};
export async function localServer(root){
  const ROOT=fs.realpathSync(path.resolve(root));
  const within=p=>{const rel=path.relative(ROOT,p);return !!rel&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)};
  const server=http.createServer((req,res)=>{
    try{
      if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
      const raw=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const p=path.resolve(ROOT,'.'+(raw==='/'?'/index.html':raw));
      if(!within(p)||!fs.existsSync(p)){res.writeHead(404);res.end();return}
      const real=fs.realpathSync(p);
      if(!within(real)||!fs.statSync(real).isFile()){res.writeHead(404);res.end();return}
      res.writeHead(200,{'content-type':TYPES[path.extname(real)]||'application/octet-stream','cache-control':'no-store'});
      if(req.method==='HEAD')res.end();else fs.createReadStream(real).on('error',()=>res.destroy()).pipe(res);
    }catch{if(!res.headersSent)res.writeHead(400);res.end()}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  return {server,base:'http://127.0.0.1:'+server.address().port};
}
export async function verifyTemplateFiles(base,ids){
  for(const rel of ['shared/runtime.js',...ids.flatMap(id=>['templates/'+id+'/index.html','templates/'+id+'/schema.js'])]){
    const response=await fetch(base+'/'+rel);
    if(!response.ok)throw Error('HTTP '+response.status+' for '+rel);
    const body=await response.text();
    if(rel.endsWith('/index.html')&&!body.includes('<!-- JTS:DATA -->'))throw Error('Unexpected template HTML: '+rel);
  }
}
