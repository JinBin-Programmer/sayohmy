import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
await import('../../shop/surprises-model.js');
await import('../../shop/surprises-copy.js');
const M=globalThis.SOMSurprises, C=globalThis.SOMSurprisesCopy;
const ids=['chat','birthday','wedding','anniversary'];
const makeStorage=(data={})=>({
  data:new Map(Object.entries(data)),
  get length(){return this.data.size;},
  key(i){return [...this.data.keys()][i];},
  getItem(k){return this.data.get(k) ?? null;},
  setItem(k,v){this.data.set(k,v);}
});
const code='ABCDEFGHJ', other='JKLMNPQRS', bundle='TUVWXYZ23', recovered='456789ABC';
const live={code,tpl:'chat',paid:true,url:'https://view.sayohmy.com/test123',until:2500,status:{seen:1000,yes:2000},replies:[{m:'secret text'}],dirty:true,sync:123};
const pending={code:other,tpl:'birthday',paid:false,at:1000};
const s=makeStorage({'jts-codes':JSON.stringify({[code]:live,[other]:pending}),'jts-bundle:cs_test_demo':JSON.stringify([bundle,'bad','ABC-DEF-GHJ'])});
assert.equal(M.cleanCode('abc-def-ghj'),code);
for(const invalid of ['ABCDEFGHI','123456789','ABC<script>DEF-GHJ','ABC-DEF-GH','ABC-DEF-GHJQ','']) assert.equal(M.cleanCode(invalid),'');
assert.equal(M.showCode(code),'ABC-DEF-GHJ');
const {rows,editor,unavailable}=M.readRecords(s,ids);
assert.equal(unavailable,false); assert.equal(rows.size,3); assert.equal(editor.size,2);
assert.equal(M.state(rows.get(code),2000),'published');
assert.equal(M.state(rows.get(code),2500),'expired');
assert.equal(M.state(rows.get(other)),'pending');
assert.equal(M.state(rows.get(bundle)),'unverified');
assert.equal(rows.get(code).replyCount,1); assert(!JSON.stringify(rows.get(code)).includes('secret text'));
const drafts=M.listDrafts(['draft:chat','last','backup:birthday','draft:bad','draft:wedding','draft:chat'],ids);
assert.deepEqual([...drafts],['chat','wedding']);
assert.equal(M.conflict(rows.get(code),rows,drafts,editor),false);
const order=M.lookupRecord({order:{code:recovered,tpl:'chat',paid:true},url:null,status:{},replies:[]},recovered,ids,5000);
assert.equal(order.checkedAt,5000); rows.set(recovered,order);
assert.equal(M.conflict(order,rows,drafts,editor),true); assert.equal(M.conflict(rows.get(code),rows,drafts,editor),true);
assert.equal(M.conflict({...order,tpl:'wedding'},new Map([[recovered,order]]),drafts,editor),true);
assert.equal(M.remember(s,order,ids),true);
assert.equal(s.getItem('jts-codes'),JSON.stringify({[code]:live,[other]:pending}));
assert.equal(M.readRecords(s,ids).rows.get(recovered).tpl,'chat');
const refreshed=M.lookupRecord({order:{code,tpl:'chat',paid:true},url:live.url,until:5000,status:{seen:3000},replies:[]},code,ids,4000);
assert.equal(M.remember(s,refreshed,ids),true);
assert.equal(M.readRecords(s,ids).rows.get(code).status.seen,3000);
s.setItem('jts-codes',JSON.stringify({[code]:{...live,status:{seen:3500}},[other]:pending}));
assert.equal(M.readRecords(s,ids).rows.get(code).status.seen,3500,'new editor data takes precedence');
assert.equal(M.lookupRecord({order:{code:other,paid:true}},code,ids),null);
assert.equal(M.lookupRecord({order:{code,paid:'yes'}},code,ids),null);
for(const url of ['javascript:alert(1)','https://user:pass@evil.test/x','https://view.sayohmy.com/x?sign=secret','data:text/html,hi','http://evil.test/x','https://example.com/']) assert.equal(M.normalize({code,tpl:'chat',url},ids).url,null);
assert.equal(M.state(M.normalize({code,tpl:'unknown',paid:true},ids)),'unverified');
assert.equal(M.readRecords(makeStorage({'jts-codes':'bad JSON'}),ids).unavailable,true);
assert.equal(M.readRecords(makeStorage({'jts-codes':'[]'}),ids).unavailable,true);
assert.equal(M.readRecords(undefined,ids).unavailable,true);
assert.equal(M.remember(undefined,order,ids),false);
assert.equal(Object.keys(C.strings).length,11);
for(const [lang,values] of Object.entries(C.strings)) {
  assert.equal(values.length,C.keys.length,lang);
  for(const k of C.keys) assert(C.copy(lang,k) && C.copy(lang,k)!==k,lang+':'+k);
}
const html=await readFile(new URL('../../my-surprises.html',import.meta.url),'utf8');
for(const path of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])) await readFile(new URL('../../'+path,import.meta.url));
for(const m of html.matchAll(/data-copy="([^"]+)"/g)) assert(C.keys.includes(m[1]),m[1]);
for (const file of ['index.html','editor.html','codes.html']) {
  const markup=await readFile(new URL('../../'+file,import.meta.url),'utf8');
  assert(markup.includes('href="my-surprises.html"') && markup.includes('shop/surprises-copy.js'));
  for(const snippet of markup.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(snippet[1]);
}
console.log('PASS: local and bundle records, code validation, key-only drafts, same-template conflicts, read-only recovery, cached refresh, status/expiry, URL safety, 11 languages and entry points.');
