// Localhost HTTP and recipient-export regression audit (no Chrome or remote API).
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {localServer,verifyTemplateFiles} from '../lib/local-server.mjs';

const {server,base}=await localServer(fileURLToPath(new URL('../../',import.meta.url)));
const context={
  URL,URLSearchParams,fetch,location:{href:base+'/editor.html',search:'',pathname:'/editor.html'},
  document:{currentScript:null},navigator:{languages:['en']},matchMedia:()=>({matches:false}),
};
context.window=context;
vm.createContext(context);
const resources=new Map();
const local=url=>new URL(url,base).origin===base;
async function get(url){
  const href=new URL(url,base).href;
  if(!resources.has(href))resources.set(href,(async()=>{
    const r=await fetch(href);
    assert.equal(r.status,200,href);
    return r.text();
  })());
  return resources.get(href);
}
async function load(path){vm.runInContext(await get('/'+path),context,{filename:path});}
function scripts(html){return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];}
function attr(tag,name){return tag.match(new RegExp('\\b'+name+'\\s*=\\s*(["\\\'])(.*?)\\1','i'))?.[2];}
function compile(code,name){new vm.Script(code,{filename:name});}
async function auditPage(path){
  const href=new URL(path,base).href, html=await get(href);
  assert.match(html,/<html\b/i,path);
  for(const [,attrs,code] of scripts(html)){
    const src=attr(attrs,'src'),type=attr(attrs,'type');
    if(type&&!['text/javascript','application/javascript','module'].includes(type))continue;
    if(src){
      const url=new URL(src,href).href;
      if(local(url)){
        const source=await get(url);
        if(type!=='module')compile(source,url);
      }
    }else if(type!=='module')compile(code,href+' inline script');
  }
  const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  for(const [tag] of markup.matchAll(/<link\b[^>]*>/gi)){
    const hrefAttr=attr(tag,'href');
    if(attr(tag,'rel')==='stylesheet'&&hrefAttr){
      const url=new URL(hrefAttr,href).href;
      if(local(url))assert.ok((await get(url)).trim(),url);
    }
  }
  return html;
}
try{
  for(const path of ['shared/runtime.js','templates/registry.js','shop/preview-scenes.js','shop/preview-posters.js','shared/gift-presentation.js','editor/build.js'])await load(path);
  const {JTS,JTS_TEMPLATES:ids,JTSBuild,SOM_PREVIEW_SCENES:scenes}=context;
  assert.equal(ids.length,30);
  assert.equal(JTS.LANGS.length,11);
  // Language metadata must always be a real BCP 47 code, including on
  // writing suggestions that set an element's lang directly.
  for(const {id:lang,html} of JTS.LANGS){
    assert.equal(html,lang==='zh'?'zh-CN':lang,lang+': missing or incorrect HTML language');
    assert.equal(Intl.getCanonicalLocales(html)[0],html,lang+': invalid HTML language');
    assert.equal(JTS.langInfo(lang).html,html,lang+': invalid language lookup');
  }
  await verifyTemplateFiles(base,ids);
  // The storefront only loads registered screenshots, not nonexistent or legacy files.
  const posters=context.SOM_VERIFIED_POSTERS;
  assert.equal(new Set(posters).size,posters.length,'duplicate poster entries');
  for(const key of posters){
    const [lang,id,...rest]=key.split('/');
    assert.ok(['en','ms','zh'].includes(lang)&&ids.includes(id)&&!rest.length,'invalid poster '+key);
    const response=await fetch(base+'/shop/thumbs-v3-verified/'+key+'.jpg');
    assert.equal(response.status,200,'missing poster '+key);
    assert.equal(response.headers.get('content-type'),'image/jpeg',key);
    const bytes=new Uint8Array(await response.arrayBuffer());
    assert.ok(bytes.length>=1000&&bytes[0]===255&&bytes[1]===216,'invalid JPEG '+key);
  }
  for(const page of ['/','/editor.html','/my-surprises.html','/codes.html','/guide.html','/legal.html','/404.html'])await auditPage(page);
  for(const {id:lang} of JTS.LANGS){
    if(JTS.needsDict(lang)){
      for(const kind of ['page','ui'])await load('i18n/'+lang+'.'+kind+'.js');
      assert.ok(Object.keys(JTS.pageDicts[lang]).length,lang);
    }
  }
  // All dictionaries are fetched and executed from localhost above; no synthetic translations.
  JTS.loadDict=async(lang,kind)=>{if(JTS.needsDict(lang))assert.ok(JTS.pageDicts[lang],lang+':'+kind);};
  let wrapped=0,legacy=0;
  for(const id of ids){
    const path='/templates/'+id+'/index.html';
    const html=await auditPage(path);
    assert.ok(html.includes('<!-- JTS:DATA -->'),id);
    await load('templates/'+id+'/schema.js');
    const schema=JTS.schemas[id];
    assert.ok(schema.steps.some(step=>step.id===scenes[id]),id+': invalid highlight');
    for(const [i,{id:lang}] of JTS.LANGS.entries()){
      const style=['ivory','rose','midnight'][i%3];
      const data={
        template:id,version:schema.version,lang,fields:JTS.defaults(schema,lang,'they'),music:{mode:'none'},
        openAt:1800000000000,giftWrap:{style,message:'A little surprise <script>♥</script>'},
        delivery:{message:'CREATOR_PRIVATE_NOTE',title:'CREATOR_PRIVATE_TITLE'},unlock:'SECRET-ORDER-KEY',
      };
      const result=await JTSBuild.build(id,data,null,{licensed:true});
      const label=id+'/'+lang;
      const match=result.match(/window\.JTS_DATA=(\{[^\n]+?\});/);
      assert.ok(match,label+' data missing');
      const exported=JSON.parse(match[1]);
      assert.equal(exported.template,id,label);
      assert.equal(exported.lang,lang,label);
      assert.equal(exported.giftWrap.style,style,label);
      assert.equal(exported.giftWrap.message,data.giftWrap.message,label);
      assert.equal(exported.openAt,data.openAt,label);
      assert.ok(!result.includes('CREATOR_PRIVATE_')&&!result.includes('SECRET-ORDER-KEY'),label);
      assert.ok(result.includes('noindex, nofollow'),label);
      assert.ok(!result.includes('<!-- JTS:DATA -->'),label);
      assert.ok(!result.includes('<div class="jts-wm"'),label+' licensed watermark');
      if(JTS.needsDict(lang))assert.ok(result.includes('window.JTS_DICT='),label);
      assert.ok(result.includes('root.SOMGift ='),label+' gift wrapper missing');
      for(const [,attrs,code] of scripts(result)){
        const src=attr(attrs,'src'),type=attr(attrs,'type');
        assert.ok(!src||!local(new URL(src,base)),label+' unresolved script '+src);
        if(!src&&(!type||type==='text/javascript'||type==='application/javascript'))compile(code,label+' exported script');
      }
      const markup=result.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
      for(const [tag] of markup.matchAll(/<link\b[^>]*>/gi)){
        const href=attr(tag,'href');
        if(attr(tag,'rel')==='stylesheet'&&href)assert.ok(!local(new URL(href,base)),label+' unresolved stylesheet '+href);
      }
      wrapped++;
    }
    const data={template:id,lang:'en',fields:JTS.defaults(schema,'en','they'),music:{mode:'none'},giftWrap:{style:'none'}};
    const result=await JTSBuild.build(id,data,null,{licensed:false});
    assert.ok(!result.includes('root.SOMGift ='),id+' opt-in wrapping regression');
    assert.ok(result.includes('<div class="jts-wm"'),id+' unlicensed watermark');
    legacy++;
  }
  console.log('PASS: 7 entry pages, all '+ids.length+' templates, 18 translation files, highlight/schema agreement, '+resources.size+' distinct local HTTP resources, '+posters.length+' registered verified screenshots, '+wrapped+' wrapped and '+legacy+' legacy HTML exports. No browser rendering or payment calls.');
}finally{await new Promise(resolve=>server.close(resolve));}
