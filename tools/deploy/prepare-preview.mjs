// Build a public, no-index, static staging site. Never package account
// secrets, production functions, admin pages or previously published gifts.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const [destination,commit]=process.argv.slice(2);
assert.ok(destination&&/^[a-f0-9]{40}$/.test(commit||''),
  'Usage: node tools/deploy/prepare-preview.mjs /new/output/directory <commit-sha>');
const out=path.resolve(destination);
assert.ok(out!==root&&!root.startsWith(out+path.sep),'Unsafe destination');
await fs.mkdir(out,{recursive:true});
assert.equal((await fs.readdir(out)).length,0,'Output directory must be empty');

const pages=['index.html','editor.html','my-surprises.html','guide.html','codes.html','legal.html','404.html'];
const dirs=['editor','shared','templates','i18n','shop'];
const extensions=/\.(?:html|css|js|txt|jpg|jpeg|png|mp4|webp|svg|woff2?)$/i;
let count=0;
async function copy(rel){
  const stat=await fs.lstat(path.join(root,rel));
  assert.ok(!stat.isSymbolicLink(),'Symlinks are not allowed: '+rel);
  if(stat.isDirectory()){
    await fs.mkdir(path.join(out,rel),{recursive:true});
    for(const entry of await fs.readdir(path.join(root,rel))){
      if(entry.startsWith('.'))continue;
      await copy(rel+'/'+entry);
    }
    return;
  }
  if(rel==='shop/duitnow-qr.png')return; // no real payment code on previews
  assert.ok(stat.isFile()&&extensions.test(rel),'Unexpected web asset: '+rel);
  assert.ok(stat.size<=25*1024*1024,'Pages file size limit: '+rel);
  await fs.copyFile(path.join(root,rel),path.join(out,rel));count++;
}
for(const rel of [...pages,'og.png',...dirs])await copy(rel);
await fs.copyFile(path.join(root,'_redirects'),path.join(out,'_redirects'));
const headers=await fs.readFile(path.join(root,'_headers'),'utf8');
await fs.writeFile(path.join(out,'_headers'),headers+'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
await fs.writeFile(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
await fs.writeFile(path.join(out,'preview-build.json'),JSON.stringify({commit,mode:'static-preview',production:false})+'\n');

// Keep the visual order layout but replace the real payment asset and contact.
await fs.writeFile(path.join(out,'shop','preview-payment.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="18" fill="#fdf2f5"/><rect x="16" y="16" width="268" height="268" rx="12" fill="none" stroke="#c48095" stroke-width="2" stroke-dasharray="8 6"/><text x="150" y="140" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle" fill="#613748">PREVIEW</text><text x="150" y="170" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#613748">Payments disabled</text></svg>');
await fs.appendFile(path.join(out,'shop/config.js'),
  '\n// Isolated preview override (not included in the production site).\nwindow.SHOP.qr="shop/preview-payment.svg";window.SHOP.whatsapp="";window.SHOP.payee="Preview only — no payment";\n');
// All requests are served as static files. Make the feature probe explicit.
await fs.mkdir(path.join(out,'api'),{recursive:true});
await fs.writeFile(path.join(out,'api','pay'),JSON.stringify({orders:false,enabled:false,preview:true}));
const notice=`<script>
(function(){
  const b=document.createElement('div');
  b.textContent='PREVIEW ONLY • Orders, payments & publishing disabled';
  b.setAttribute('role','status');
  b.style.cssText='position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:2147483647;width:max-content;max-width:calc(100% - 20px);padding:8px 14px;border-radius:20px;background:#65384d;color:white;font:600 12px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 4px 20px #24132244;pointer-events:none';
  document.body.append(b);
  // Explicitly block external checkout/contact navigation in the staging UI.
  document.addEventListener('click',function(e){
    const a=e.target.closest?.('a[href]');
    if(!a)return;
    try{const u=new URL(a.href,location.href);if(/^https?:$/.test(u.protocol)&&u.origin!==location.origin){e.preventDefault();e.stopImmediatePropagation();}}catch{}
  },true);
})();
</script>`;
for(const rel of pages){
  const file=path.join(out,rel);const html=await fs.readFile(file,'utf8');
  assert.ok(/<\/body>/i.test(html),'Missing body in '+rel);
  await fs.writeFile(file,html.replace(/<\/body>/i,notice+'\n</body>'));
}
for(const blocked of ['functions','lib','viewer','p','admin.html','wrangler.toml','.git','.github','shop/duitnow-qr.png'])
  await assert.rejects(fs.access(path.join(out,blocked)),{code:'ENOENT'},'Preview includes '+blocked);
console.log('Static preview prepared: '+count+' source assets; no production API or payment QR.');
