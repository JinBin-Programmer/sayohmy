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
