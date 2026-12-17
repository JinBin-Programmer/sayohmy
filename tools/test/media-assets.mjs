// Verify the original image assets actually served by localhost.
// --videos also checks the MP4 files (via HEAD, so large clips are not downloaded).
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {localServer} from '../lib/local-server.mjs';

const {server,base}=await localServer(fileURLToPath(new URL('../../',import.meta.url)));
try {
  async function read(rel){
    const r=await fetch(base+'/'+rel);
    assert.equal(r.status,200,rel);
    return r.text();
  }
  const context={};context.window=context;vm.createContext(context);
  vm.runInContext(await read('templates/registry.js'),context);
  vm.runInContext(await read('shop/config.js'),context);
  function entries(html,name){
    const a=html.match(new RegExp('const '+name+'\\s*=\\s*(\\[[^\\]]+\\])'));
    assert.ok(a,'missing '+name);
    const values=vm.runInNewContext(a[1],{});
    assert.ok(Array.isArray(values)&&values.every(v=>typeof v==='string'&&/^[a-z0-9-]+$/.test(v)),name);
    return values;
  }
  const videos=entries(await read('index.html'),'VIDS');
  const guide=entries(await read('guide.html'),'SHOTS');
  const paths=new Set(['og.png',context.SHOP.qr]);
  const clips=[];
  for(const lang of ['en','ms','zh']){
    for(const id of context.JTS_TEMPLATES)paths.add('shop/thumbs/'+lang+'/'+id+'.jpg');
    for(const id of videos){
      paths.add('shop/videos/'+lang+'/'+id+'.jpg');
      clips.push('shop/videos/'+lang+'/'+id+'.mp4');
    }
    for(const step of guide)paths.add('shop/guide/'+lang+'/'+step+'.jpg');
    paths.add('shop/promo-'+lang+'.jpg');
    clips.push('shop/promo-'+lang+'.mp4');
  }
  for(const review of context.SHOP.reviews||[]){
    if(review.img&&/^(?!https?:|\/\/|data:)/i.test(review.img))paths.add(review.img);
  }
  const failures=[];
  for(const rel of paths){
    try {
      const r=await fetch(base+'/'+rel);
      assert.equal(r.status,200,'HTTP '+r.status);
      const b=new Uint8Array(await r.arrayBuffer());
      const png=rel.endsWith('.png'),jpg=/\.jpe?g$/i.test(rel);
      assert.ok(b.length>100,'empty or truncated');
      if(png){
        assert.equal(r.headers.get('content-type'),'image/png');
        assert.deepEqual(Array.from(b.slice(0,8)),[137,80,78,71,13,10,26,10]);
      }
      if(jpg){
        assert.equal(r.headers.get('content-type'),'image/jpeg');
        assert.deepEqual(Array.from(b.slice(0,2)),[255,216]);
        assert.deepEqual(Array.from(b.slice(-2)),[255,217]);
      }
    } catch(e){failures.push(rel+': '+e.message);}
  }
  if(process.argv.includes('--videos'))for(const rel of clips){
    try{
      const r=await fetch(base+'/'+rel,{method:'HEAD'});
      assert.equal(r.status,200);
      assert.equal(r.headers.get('content-type'),'video/mp4');
    }catch(e){failures.push(rel+': '+e.message);}
  }
  if(failures.length)throw new Error(failures.join('\n'));
  console.log('PASS: '+paths.size+' image assets served locally with correct file signatures'+(process.argv.includes('--videos')?', '+clips.length+' MP4 URLs return HTTP 200 (HEAD only)':' (MP4 check not requested)')+'.');
}finally{await new Promise(resolve=>server.close(resolve));}
