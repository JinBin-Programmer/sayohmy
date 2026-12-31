// Package only tracked website assets and server-side functions for the
// existing production Pages project. Dashboard configuration is left intact.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const [destination,commit]=process.argv.slice(2);
assert.ok(destination&&/^[a-f0-9]{40}$/.test(commit||''),'Usage: prepare-production.mjs /new/output <commit>');
const out=path.resolve(destination),site=path.join(out,'site');
assert.ok(out!==root&&!root.startsWith(out+path.sep)&&!out.startsWith(root+path.sep),'Use a separate staging directory');
await fs.mkdir(out,{recursive:true});
assert.equal((await fs.readdir(out)).length,0,'Output must be empty');
await fs.mkdir(site);
const staticExtensions=/\.(?:html|htm|css|js|txt|jpg|jpeg|png|mp4|webp|svg|woff2?)$/i;
async function copy(rel,to,extension,checkSize){
  const stat=await fs.lstat(path.join(root,rel));
  assert.ok(!stat.isSymbolicLink(),'Symlinks are not allowed: '+rel);
  if(stat.isDirectory()){
    await fs.mkdir(path.join(to,rel),{recursive:true});
    for(const entry of await fs.readdir(path.join(root,rel))){
      if(entry.startsWith('.'))continue;
      await copy(rel+'/'+entry,to,extension,checkSize);
    }
    return;
  }
  assert.ok(stat.isFile()&&extension.test(rel),'Unexpected file: '+rel);
  if(checkSize)assert.ok(stat.size<=25*1024*1024,'Pages asset size limit: '+rel);
  await fs.copyFile(path.join(root,rel),path.join(to,rel));
}
for(const rel of ['index.html','editor.html','my-surprises.html','guide.html','codes.html','legal.html','404.html','admin.html','og.png','robots.txt','editor','shared','templates','i18n','shop','p'])
  await copy(rel,site,staticExtensions,true);
for(const rel of ['_headers','_redirects'])await fs.copyFile(path.join(root,rel),path.join(site,rel));
for(const rel of ['functions','lib'])await copy(rel,out,/\.js$/i,false);
const config=await fs.readFile(path.join(root,'wrangler.toml'),'utf8');
const kv=config.match(/^id\s*=\s*"([0-9a-f]{32})"\s*$/m)?.[1];
const view=config.match(/^VIEW_URL\s*=\s*"([^"]+)"\s*$/m)?.[1];
assert.ok(kv&&view==='https://for.sayohmy.com'&&/^name\s*=\s*"sayohmy"\s*$/m.test(config),'Unexpected production configuration');
await fs.writeFile(path.join(out,'release-config.json'),JSON.stringify({kv,view,commit})+'\n');
const ctx={window:{}};vm.runInNewContext(await fs.readFile(path.join(site,'shop/config.js'),'utf8'),ctx);
assert.ok(/^\d{9,15}$/.test(String(ctx.window.SHOP.whatsapp)),'Missing production WhatsApp');
assert.ok(ctx.window.SHOP.payee,'Missing payee');
assert.ok(ctx.window.SHOP.qr&&/^[a-z0-9/._-]+$/i.test(ctx.window.SHOP.qr)&&!ctx.window.SHOP.qr.includes('..'),'Invalid real payment QR path');
await fs.access(path.join(site,ctx.window.SHOP.qr));
const markers={};vm.runInNewContext(await fs.readFile(path.join(site,'shop/preview-posters.js'),'utf8'),markers);
assert.equal(markers.SOM_VERIFIED_POSTERS?.length,90,'Expected all 90 real template screenshots');
assert.equal(new Set(markers.SOM_VERIFIED_POSTERS).size,90,'Duplicate poster inventory');
await fs.writeFile(path.join(site,'release-build.json'),JSON.stringify({commit,mode:'production',production:true})+'\n');
const domain='https://sayohmy.com';
await fs.appendFile(path.join(site,'robots.txt'),'\nSitemap: '+domain+'/sitemap.xml\n');
await fs.writeFile(path.join(site,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['/','/guide.html','/legal.html'].map(p=>'<url><loc>'+domain+p+'</loc></url>').join('\n')+'\n</urlset>\n');
const home=path.join(site,'index.html');
await fs.writeFile(home,(await fs.readFile(home,'utf8')).replace(/(property="og:(?:url|image)" content=")https:\/\/[^/"]+/g,'$1'+domain));
for(const rel of ['functions','lib','viewer','tools','wrangler.toml','.github','.git','api','preview-build.json','shop/preview-payment.svg'])
  await assert.rejects(fs.access(path.join(site,rel)),{code:'ENOENT'},'Unexpected public file: '+rel);
await fs.access(path.join(out,'functions/api/pay.js'));
await fs.access(path.join(out,'lib/server.js'));
console.log('Production staging ready: original payment asset, 90 verified posters, existing site and Functions. No configuration or secrets deployed.');
