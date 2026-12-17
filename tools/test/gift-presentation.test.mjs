import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {localServer} from '../lib/local-server.mjs';
const require=createRequire(import.meta.url);
await import('../../shared/gift-presentation.js');
await import('../../editor/gift-delivery.js');
const G=globalThis.SOMGift, D=globalThis.SOMGiftDelivery;
const now=1700000000000, at=now+90061001, config={giftWrap:{style:'rose',message:'For you ♥'},openAt:at};
assert.deepEqual(G.wrap(null),{style:'none',message:''});
assert.deepEqual(G.wrap({style:'invalid',message:' x '}),{style:'none',message:'x'});
assert.equal(Array.from(G.wrap({style:'midnight',message:'💗'.repeat(250)}).message).length,180);
assert.equal(G.delivery({style:'rose',message:'x'.repeat(500),title:'t'.repeat(200),subtitle:'s'.repeat(200)}).message.length,400);
assert.equal(G.delivery({title:'t'.repeat(200)}).title.length,80);
for(const invalid of [NaN,Infinity,0,-1,'12345',8640000000000001]) assert.equal(G.validTime(invalid),0);
assert.deepEqual(G.countdown(at,now),{ready:false,days:1,hours:1,minutes:1,seconds:2});
assert.equal(G.countdown(now+1,now).ready,false);
assert.equal(G.countdown(now,now).ready,true);
assert.equal(G.countdown(at,at+1).ready,true);
assert.equal(G.presentation({}, {}, now),null,'legacy page unchanged');
assert.equal(G.presentation(config,{editor:true},now),null);
assert.equal(G.presentation(config,{preview:true},now),null);
assert.equal(G.presentation(config,{sign:true},now),null);
assert.equal(G.presentation(config,{sign:true,showWrap:true},now),null);
assert.equal(G.presentation(config,{},now).openAt,at);
assert.equal(G.presentation(config,{editor:true,preview:true,showWrap:true},now).openAt,0,'creator preview need not wait');
assert.equal(G.presentation({giftWrap:config.giftWrap,openAt:now-1},{editor:true,showLock:true},now).openAt,now+9000000);
const url='https://view.sayohmy.com/123abcdef';
assert.equal(G.recipientUrl(url),url);
for(const bad of ['javascript:alert(1)','https://user:pass@evil.test/path','http://evil.test/path','https://example.test/','https://example.test/page?c=SECRET','https://example.test/page#edit'])assert.equal(G.recipientUrl(bad),'');
assert.equal(G.recipientMessage('Happy birthday!','old {url}',url),'Happy birthday!\n'+url);
assert.equal(G.recipientMessage('','An invitation: {url}',url),'An invitation: '+url);
assert.equal(G.recipientMessage('','Open here:',url),'Open here:\n'+url);
assert.equal(Object.keys(G.strings).length,11);
for(const [lang,values] of Object.entries(G.strings)){
  assert.equal(values.length,G.keys.length,lang);
  for(const key of G.keys)assert(G.copy(lang,key,{to:'M',from:'J',when:'tomorrow',zone:'Asia/Kuala_Lumpur'}).length>0,lang+':'+key);
  assert.notEqual(G.copy(lang,'classic'),'classic');
}
for(let n=21;n<=177;n+=4){
  const g=D.qrGeometry(n);
  assert(g.cell>=4 && g.side<=760);
  assert.equal(g.offset,4*g.cell);
  assert.equal(g.side-n*g.cell,8*g.cell);
}
assert.throws(()=>D.qrGeometry(10));
assert.throws(()=>D.qrGeometry(178));
const qrcode=require('../../editor/vendor/qrcode.js');
let createCanvas;
try{({createCanvas}=require('@napi-rs/canvas'));}catch{}
if(createCanvas){
  const qr=qrcode(0,'M');qr.addData(url);qr.make();
  const geometry=D.qrGeometry(qr.getModuleCount()), qx=220+Math.floor((760-geometry.side)/2)+geometry.offset,qy=610+Math.floor((760-geometry.side)/2)+geometry.offset;
  for(const style of G.styles){
    const canvas=createCanvas(1,1);
    D.draw(canvas,{delivery:{style,title:'A surprise for you',subtitle:'From J. with love'},url,title:'unused',subtitle:'unused',scan:'Scan to open your surprise'},qrcode);
    assert.equal(canvas.width,1200);assert.equal(canvas.height,1800);
    const ctx=canvas.getContext('2d');
    const pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data);
    // Sample every module at its center, verifying an exact black/white QR matrix.
    for(let r=0;r<geometry.count;r++)for(let c=0;c<geometry.count;c++){
      const value=qr.isDark(r,c)?17:255;
      assert.deepEqual(pixel(qx+c*geometry.cell+1,qy+r*geometry.cell+1),[value,value,value,255]);
    }
    for(const [x,y] of [[qx-1,qy],[qx-geometry.offset,qy],[qx,qy-geometry.offset],[qx+geometry.count*geometry.cell,qy],[qx,qy+geometry.count*geometry.cell]])assert.deepEqual(pixel(x,y),[255,255,255,255]);
    // Long multilingual text stays confined to its reserved width.
    for(const lang of Object.keys(G.strings)){
      const f=D.fit(ctx,G.copy(lang,'timeHint').repeat(3),940,3,72,25,700);
      assert(f.lines.length<=3);for(const line of f.lines)assert(ctx.measureText(line).width<=940);
    }
    if(process.env.GIFT_CARD_PREVIEW && style==='ivory') await writeFile(process.env.GIFT_CARD_PREVIEW,canvas.toBuffer('image/png'));
  }
  let qrCalled=false;
  D.draw(createCanvas(1,1),{delivery:{style:'rose'},url:'',title:'Sample',subtitle:'',scan:'Scan',sampleLabel:'Sample only'},()=>{qrCalled=true;});
  assert.equal(qrCalled,false,'unpublished gift has no scannable QR');
  assert.throws(()=>D.draw(createCanvas(1,1),{delivery:{},url:'javascript:alert(1)'},qrcode));
  assert.throws(()=>D.draw(createCanvas(1,1),{delivery:{},url:'https://example.test/page?code=secret'},qrcode));
  console.log('PASS: real Canvas QR pixels, four card palettes, quiet zone, long text in 11 languages, non-scannable sample.');
}
// Build the real self-contained recipient HTML and verify creator-only settings
// and order key cannot leak into it, including literal closing script text.
const {server,base}=await localServer(fileURLToPath(new URL('../../',import.meta.url)));
try{
  const context={URL,fetch,location:{href:base+'/editor.html'},JTS:{loadDict:async()=>{},needsDict:()=>false,pageDicts:{}}};
  context.window=context;vm.createContext(context);
  for(const path of ['shared/gift-presentation.js','editor/build.js']) vm.runInContext(await readFile(new URL('../../'+path,import.meta.url),'utf8'),context);
  for(const template of ['chat','confession']){
    const data={template,lang:'en',giftWrap:{style:'ivory',message:'<script>hello</script>'},delivery:{message:'CREATOR_PRIVATE_NOTE',title:'CREATOR_ONLY_TITLE'},unlock:'SECRET-ORDER-KEY',fields:{boy:'J',girl:'M'}};
    const html=await context.JTSBuild.build(template,data,null,{licensed:true});
    assert(html.includes('window.JTS_DATA='));
    const json=html.match(/window\.JTS_DATA=(\{[^\n]+?\});/)[1], exported=JSON.parse(json);
    assert.equal(exported.giftWrap.message,'<script>hello</script>');
    assert(!html.includes('CREATOR_PRIVATE_NOTE')&&!html.includes('CREATOR_ONLY_TITLE')&&!html.includes('SECRET-ORDER-KEY'));
    assert(html.includes('root.SOMGift ='));assert(!html.includes('window.JTS_SHOWWRAP=true'));
    assert(!html.includes('src="../../shared/runtime.js"'));assert(html.includes('noindex, nofollow'));
    const preview=await context.JTSBuild.build(template,data,null,{editor:true,ribbonOnly:true,showWrap:true});
    assert(preview.includes('window.JTS_SHOWWRAP=true'));assert(preview.includes('jts-wm-ribbon'));
    const legacy=await context.JTSBuild.build(template,{...data,giftWrap:{style:'none'}},null,{licensed:true});
    assert(!legacy.includes('root.SOMGift ='));assert(!legacy.includes('"giftWrap":'));
  }
}finally{await new Promise(resolve=>server.close(resolve));}
console.log('PASS: wrapping opt-in, language coverage, countdown/preview/signing compatibility, safe recipient export and licensing watermark.');

// Controlled DOM double checks recipient mount/close without requiring a browser.
let clock=now, intervals=new Map(), sequence=0, observerCallback, opened=0, audio=0;
const controlled={setInterval:fn=>{const id=++sequence;intervals.set(id,fn);return id;},clearInterval:id=>intervals.delete(id),setTimeout:fn=>fn(),MutationObserver:class{constructor(fn){observerCallback=fn;}observe(){}disconnect(){observerCallback=null;}}};
vm.createContext(controlled);
vm.runInContext(await readFile(new URL('../../shared/gift-presentation.js',import.meta.url),'utf8'),controlled);
const doc={};
class Node {
  constructor(tag) { this.tagName=tag.toUpperCase();this.nodeType=1;this.children=[];this.inert=false;this.attrs={};this.dataset={};this.hidden=false;this.textContent='';this.style={overflow:'',setProperty(){}};this.handlers={};this.classList={add(){}};this.isConnected=true; }
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  getAttribute(k){return this.attrs[k]??null;}
  append(...nodes){this.children.push(...nodes);nodes.forEach(n=>n.parentNode=this);}
  prepend(n){this.children.unshift(n);n.parentNode=this;}
  remove(){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.isConnected=false;}
  focus(){doc.activeElement=this;}
  addEventListener(k,fn){this.handlers[k]=fn;}
  querySelector(s){return this.map[s];}
  set innerHTML(value){
    this.markup=value;this.map={};
    for(const selector of ['.gw-title','.gw-open','.gw-address','.gw-sign','.gw-time','.gw-count','.gw-note']){
      const n=new Node(selector==='.gw-open'?'button':'div');this.map[selector]=n;this.append(n);
    }
  }
}
doc.createElement=tag=>new Node(tag);
doc.body=new Node('body');doc.documentElement=new Node('html');doc.documentElement.style.overflow='auto';
const content=new Node('main'), preInert=new Node('aside');preInert.inert=true;preInert.setAttribute('aria-hidden','true');
doc.body.append(content,preInert);doc.activeElement=content;
const JTS={langInfo:()=>({html:'en'}),reduce:true,music:{has:true,start:()=>{audio++;return Promise.resolve(true);}},giftOpened:()=>{opened++;}};
const box=controlled.SOMGift.mount({cfg:{style:'ivory',message:'<img onerror=alert(1)>'},openAt:now+2000,lang:'en',fields:{to:'M',from:'J'},JTS,doc,now:()=>clock});
assert.equal(box.querySelector('.gw-note').textContent,'<img onerror=alert(1)>');
assert(!box.markup.includes('<img onerror'));
assert.equal(content.inert,true);assert.equal(content.getAttribute('aria-hidden'),'true');assert.equal(doc.documentElement.style.overflow,'hidden');
assert.equal(box.querySelector('.gw-open').hidden,true);
box.querySelector('.gw-open').handlers.click();
assert.equal(audio,0);assert.equal(opened,0);
const late=new Node('button');doc.body.append(late);observerCallback([{addedNodes:[late]}]);assert.equal(late.inert,true);
clock=now+2000;for(const fn of [...intervals.values()])fn();
assert.equal(box.querySelector('.gw-open').hidden,false);assert.equal(intervals.size,0);
box.querySelector('.gw-open').handlers.click();
assert.equal(audio,1);assert.equal(opened,1);assert.equal(JTS.giftWrapped,false);
assert.equal(content.inert,false);assert.equal(content.getAttribute('aria-hidden'),null);
assert.equal(preInert.inert,true);assert.equal(preInert.getAttribute('aria-hidden'),'true');
assert.equal(late.inert,false);assert.equal(doc.documentElement.style.overflow,'auto');
assert.equal(observerCallback,null);assert.equal(doc.activeElement,content);
console.log('PASS: controlled recipient mount, literal message, delayed reveal, focus/inert restoration and deliberate audio/open signal.');
