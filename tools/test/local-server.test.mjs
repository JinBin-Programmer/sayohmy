import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {localServer,verifyTemplateFiles} from '../lib/local-server.mjs';
test('root with trailing slash serves valid templates and rejects missing/error pages',async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'som-server-'));
  let server;
  try{
    fs.mkdirSync(path.join(root,'shared'),{recursive:true});
    fs.mkdirSync(path.join(root,'templates/chat'),{recursive:true});
    fs.writeFileSync(path.join(root,'shared/runtime.js'),'window.JTS={};');
    fs.writeFileSync(path.join(root,'templates/chat/schema.js'),'JTS.register({id:"chat"});');
    fs.writeFileSync(path.join(root,'templates/chat/index.html'),'<!doctype html><!-- JTS:DATA --><p>Real chat</p>');
    const run=await localServer(root+path.sep);server=run.server;
    await verifyTemplateFiles(run.base,['chat']);
    const good=await fetch(run.base+'/templates/chat/index.html?lang=en&step=ask');
    assert.equal(good.status,200);assert.match(await good.text(),/Real chat/);
    assert.equal((await fetch(run.base+'/templates/missing/index.html')).status,404);
    assert.equal((await fetch(run.base+'/templates/chat/')).status,404);
    assert.equal((await fetch(run.base+'/bad%ZZ')).status,400);
    await assert.rejects(verifyTemplateFiles(run.base,['missing']),/HTTP 404/);
    fs.writeFileSync(path.join(root,'templates/chat/index.html'),'<p>Wrong page</p>');
    await assert.rejects(verifyTemplateFiles(run.base,['chat']),/Unexpected template HTML/);
  }finally{if(server)await new Promise(r=>server.close(r));fs.rmSync(root,{recursive:true,force:true})}
});

test('HEAD and byte ranges support localhost media metadata and seeking',async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'som-range-'));
  let server;
  try{
    fs.writeFileSync(path.join(root,'clip.mp4'),Buffer.from('0123456789'));
    fs.writeFileSync(path.join(root,'empty.mp4'),'');
    const run=await localServer(root);server=run.server;
    const url=run.base+'/clip.mp4';
    const head=await fetch(url,{method:'HEAD'});
    assert.equal(head.status,200);assert.equal(head.headers.get('content-length'),'10');
    assert.equal(head.headers.get('accept-ranges'),'bytes');assert.equal(await head.text(),'');
    for(const [range,value,contentRange] of [
      ['bytes=2-5','2345','bytes 2-5/10'],['bytes=6-','6789','bytes 6-9/10'],
      ['bytes=-3','789','bytes 7-9/10'],['bytes=7-99','789','bytes 7-9/10'],
      ['bytes=-99','0123456789','bytes 0-9/10'],
    ]){
      const res=await fetch(url,{headers:{range}});
      assert.equal(res.status,206,range);assert.equal(res.headers.get('content-range'),contentRange);
      assert.equal(res.headers.get('content-length'),String(value.length));assert.equal(await res.text(),value);
    }
    for(const range of ['bytes=10-','bytes=5-2','bytes=-0','bytes=-','bytes=0-1,4-5','bytes=9999999999999999999999-']){
      const res=await fetch(url,{headers:{range}});assert.equal(res.status,416,range);
      assert.equal(res.headers.get('content-range'),'bytes */10');assert.equal(await res.text(),'');
    }
    const empty=await fetch(run.base+'/empty.mp4');assert.equal(empty.status,200);assert.equal(await empty.text(),'');
    const full=await fetch(url);assert.equal(full.status,200);assert.equal(await full.text(),'0123456789');
  }finally{if(server)await new Promise(r=>server.close(r));fs.rmSync(root,{recursive:true,force:true})}
});
