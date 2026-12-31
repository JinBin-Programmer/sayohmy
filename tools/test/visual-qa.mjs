// Actual localhost browser checks with screenshot evidence. Requires Playwright
// and Chrome/Chromium. No real accounts, personal browser state or production APIs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {access,readFile,writeFile,mkdir,readdir,mkdtemp} from 'node:fs/promises';
import {constants} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {localServer} from '../lib/local-server.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const args=process.argv.slice(2);
const help=()=>console.log(`Usage: node tools/test/visual-qa.mjs [--lang=en,ms,zh] [--viewport=desktop,mobile] [--templates] [--out=directory] [--list]
Requires Playwright and Google Chrome (CHROME_PATH=/path/to/chrome if needed).
Default: English, Malay, Chinese, desktop + mobile, 24 page/flow checks.
--templates adds all 30 template highlights for each selected locale/viewport.
--list prints the case inventory without launching a browser.
A new empty output directory is required. Screenshots and report.html/report.json
contain only mock fixtures. External network and all unmocked API calls are blocked.`);
if(args.includes('--help')){help();process.exit(0);}
if(args.some(a=>!/^--(?:lang=.+|viewport=.+|out=.+|templates|list)$/.test(a))){help();process.exit(2);}
const option=(name,fallback)=>args.find(a=>a.startsWith('--'+name+'='))?.slice(name.length+3)||fallback;
const languages=['zh','zh-Hant','en','es','pt','fr','de','id','ms','ja','ko'];
const langs=[...new Set(option('lang','en,ms,zh').split(','))];
const views=[...new Set(option('viewport','desktop,mobile').split(','))];
const sizes={desktop:{width:1440,height:900},mobile:{width:390,height:844}};
if(langs.some(l=>!languages.includes(l))||views.some(v=>!sizes[v])){help();process.exit(2);}
const ids=[...(await readFile(path.join(root,'templates/registry.js'),'utf8')).matchAll(/^\s*'([a-z0-9-]+)',/gm)].map(m=>m[1]);
await import('../../shop/preview-scenes.js');
const names=['home','editor','surprises','guide',...(args.includes('--templates')?ids.map(id=>'template-'+id):[])];
const cases=langs.flatMap(lang=>views.flatMap(view=>names.map(name=>({lang,view,name,id:lang+'-'+view+'-'+name}))));
if(args.includes('--list')){console.log(cases.map(c=>c.id).join('\n'));console.log(cases.length+' cases');process.exit(0);}
const requestedOut=option('out','');
const out=requestedOut?path.resolve(requestedOut):await mkdtemp(path.join(os.tmpdir(),'sayohmy-visual-qa-'));
if(requestedOut){
  await mkdir(out,{recursive:true});
  assert.equal((await readdir(out)).length,0,'Output directory must be empty: '+out);
}
console.log('Evidence directory: '+out);

const results=[];
const report={startedAt:new Date().toISOString(),viewportSizes:sizes,languages:langs,network:'Loopback only; synthetic order data; external fonts blocked',planned:cases.length,results};
const esc=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
async function saveReport(){
  const passed=results.filter(r=>r.status==='pass').length,failed=results.filter(r=>r.status==='fail').length;
  report.summary={passed,failed,notRun:cases.length-results.length};
  await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  const blocks=results.map(r=>'<article><h2>'+esc(r.id)+' <span class="'+r.status+'">'+esc(r.status.toUpperCase())+'</span></h2>'+
    (r.error?'<pre>'+esc(r.error)+'</pre>':'')+
    (r.networkErrors?.length?'<pre>'+esc(r.networkErrors.join('\n'))+'</pre>':'')+
    (r.pageErrors?.length?'<pre>'+esc(r.pageErrors.join('\n'))+'</pre>':'')+
    '<div class="images">'+r.screenshots.map(s=>'<a href="'+esc(s)+'"><img loading="lazy" alt="'+esc(s)+'" src="'+esc(s)+'"><small>'+esc(s)+'</small></a>').join('')+'</div></article>').join('');
  await writeFile(path.join(out,'report.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Say Oh My! visual QA</title><style>*{box-sizing:border-box}body{font:15px/1.55 system-ui,sans-serif;background:#fcf7f5;color:#322830;margin:0;padding:28px;max-width:1600px;margin:auto}h1{font-size:30px;margin:0}article{padding:16px;margin:16px 0;background:white;border:1px solid #eedfe3;border-radius:16px}h2{font-size:17px;margin:0 0 12px}span{font-size:12px;padding:4px 9px;border-radius:30px}.pass{background:#d7f2df;color:#14592f}.fail{background:#ffdfdf;color:#851b22}pre{white-space:pre-wrap;overflow-wrap:anywhere;color:#851b22}.images{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}.images a{display:flex;flex-direction:column;color:inherit;text-decoration:none;overflow:hidden}.images img{width:100%;max-height:550px;object-fit:contain;object-position:top;border:1px solid #eee;border-radius:8px}small{padding:5px}</style><h1>Say Oh My! visual QA</h1><p>'+passed+' passed · '+failed+' failed · '+report.summary.notRun+' not run</p><p>Local mock data; external fonts and network blocked. Screenshots require human visual review.</p>'+(report.blocker?'<pre>'+esc(report.blocker)+'</pre>':'')+blocks+'</html>');
}
const require=createRequire(import.meta.url);
let browser,server,base;
try{
  const {chromium}=require('playwright');
  const candidates=[process.env.CHROME_PATH,process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].filter(Boolean);
  let executablePath;
  for(const candidate of candidates){try{await access(candidate,constants.X_OK);executablePath=candidate;break;}catch{}}
  browser=await chromium.launch({executablePath,headless:true,timeout:20000});
  ({server,base}=await localServer(root));
}catch(e){
  report.blocker='Browser QA could not start: '+e.message;
  await saveReport();
  console.error(report.blocker+'\nReport: '+path.join(out,'report.html'));
  await browser?.close();
  if(server)await new Promise(r=>server.close(r));
  process.exit(1);
}
const fakeCode='456789ABC',fakeRecipient='https://view.example.test/demo-surprise';
function mockOrder(code){
  return {order:{code,plan:'link',tpl:'wedding',paid:true,at:Date.now()},url:fakeRecipient,until:Date.now()+86400000,status:{},replies:[]};
}
async function run(c){
  const result={id:c.id,status:'pass',screenshots:[],networkErrors:[],pageErrors:[]};
  let ctx,page;
  const seenNetwork=new Set(),seenErrors=new Set();
  const shot=async label=>{
    const file=c.id+'-'+label+'.png';
    await page.screenshot({path:path.join(out,file),animations:'disabled',timeout:15000});
    result.screenshots.push(file);
  };
  const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:12000});
  const show=selector=>page.locator(selector).waitFor({state:'visible',timeout:12000});
  const goto=async rel=>{
    const response=await page.goto(base+'/'+rel,{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response?.status(),200,rel);
  };
  const ready=async()=>{
    await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]));
  };
  const overflow=async()=>{
    const w=await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth);
    assert.ok(w<=4,'Unexpected horizontal overflow: '+w+'px');
  };
  const localized=lang=>wait(l=>document.documentElement.lang===JTS.langInfo(l).html,lang);
  try{
    ctx=await browser.newContext({viewport:sizes[c.view],deviceScaleFactor:1,isMobile:c.view==='mobile',hasTouch:c.view==='mobile',reducedMotion:'reduce',locale:'en-US',acceptDownloads:false,serviceWorkers:'block'});
    // Hard boundary: only the temporary localhost server. No checkout, sending,
    // publishing, account or external recipient access can escape this context.
    await ctx.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!==base)return route.abort();
      if(url.pathname==='/api/pay'&&req.method()==='GET')return route.fulfill({json:{orders:true,enabled:false}});
      if(url.pathname==='/api/order'&&req.method()==='POST'){
        let code;try{code=req.postDataJSON()?.code;}catch{}
        if(code===fakeCode)return route.fulfill({json:mockOrder(code)});
        return route.fulfill({status:404,json:{error:'not_found'}});
      }
      if(url.pathname.startsWith('/api/')){
        seenNetwork.add('Unexpected API request blocked: '+req.method()+' '+url.pathname);
        return route.fulfill({status:403,json:{error:'qa_blocked'}});
      }
      return route.continue();
    });
    page=await ctx.newPage();
    page.on('pageerror',err=>seenErrors.add(err.message));
    page.on('response',response=>{
      const url=new URL(response.url());
      if(url.origin===base&&response.status()>=400&&url.pathname!=='/favicon.ico'&&!url.pathname.startsWith('/api/'))seenNetwork.add(response.status()+' '+url.pathname);
    });
    page.setDefaultTimeout(12000);
    if(c.name==='home'){
      await goto('index.html?lang='+c.lang+'#%malformed');
      await wait(()=>document.querySelectorAll('#grid .tpl').length===30);
      await wait(()=>!!document.querySelector('#demo')?.contentWindow?.JTS?.fields);
      await localized(c.lang);await ready();await overflow();await shot('hero');
      await page.locator('#gfSearch').fill('chat');
      await wait(()=>!!document.querySelector('#grid [data-tpl=chat]'));
      const card=page.locator('#grid [data-tpl=chat]');
      const favorite=card.locator('[data-favorite]');
      // Scroll as a real user would to move a button away from the bottom
      // dock, then require a normal, unobstructed click (never force-click).
      await favorite.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
      await favorite.click();
      assert.equal(await favorite.getAttribute('aria-pressed'),'true');
      await page.locator('#gfSaved').click();
      await wait(()=>document.querySelectorAll('#grid .tpl').length===1);
      await card.locator('.som-preview-toggle').click();
      await wait(()=>document.querySelector('#grid [data-tpl=chat]')?.classList.contains('is-preview-ready'));
      await shot('saved-live-preview');
      await page.keyboard.press('Escape');
      await wait(()=>!document.querySelector('.som-preview-frame'));
      await page.locator('#gfReset').click();
      await page.locator('#gfWho').selectOption('colleague');
      await page.locator('#gfMood').selectOption('elegant');
      await page.locator('#gfFind').click();
      await wait(()=>document.querySelectorAll('#grid .tpl').length===3);
      assert.equal(await page.locator('#grid [data-tpl=confession]').count(),0);
      await shot('recommendations');
      await overflow();
    }else if(c.name==='editor'){
      await goto('editor.html?t=chat&lang='+c.lang);
      await wait(()=>!document.querySelector('#localDraft').hidden&&document.querySelector('#frame').srcdoc.includes('window.JTS_DATA='));
      await localized(c.lang);await ready();await overflow();await shot('editor');
      const frame=page.frameLocator('#frame');
      await page.locator('#giftWrapStyles [data-style=ivory]').click();
      await page.locator('#giftWrapMessage').fill('Made just for you ♥');
      await page.locator('#giftWrapPreview').click();
      const wrap=frame.locator('.som-gift-wrap');
      await wrap.waitFor({state:'visible'});
      assert.equal(await wrap.getAttribute('data-style'),'ivory');
      assert.equal(await frame.locator('.gw-note').textContent(),'Made just for you ♥');
      assert.ok(await wrap.evaluate(el=>el.scrollWidth<=el.clientWidth+4),'Gift wrap overflow');
      await shot('gift-wrap');
      await frame.locator('.gw-open').click();
      await wrap.waitFor({state:'detached'});
      if(c.view==='mobile')await page.locator('.mobilebar [data-view=edit]').click();
      const future=await page.evaluate(()=>{const d=new Date(Date.now()+3600000),pad=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());});
      await page.locator('#openAt').fill(future);
      await page.locator('#openAtPreview').click();
      await frame.locator('.gw-count').waitFor({state:'visible'});
      assert.equal(await frame.locator('.gw-open').isVisible(),false);
      await shot('countdown');
      if(c.view==='mobile')await page.locator('.mobilebar [data-view=edit]').click();
      await page.locator('#giftDelivery summary').click();
      await page.locator('#giftCardPreview').click();
      await show('#giftCardDialog');await show('#giftCardSample');
      assert.equal(await page.locator('#giftCardDownload').isVisible(),false);
      assert.deepEqual(await page.locator('#giftCardCanvas').evaluate(el=>[el.width,el.height]),[1200,1800]);
      await shot('qr-sample');
      await page.locator('#giftCardClose').click();
      await overflow();
    }else if(c.name==='surprises'){
      await goto('my-surprises.html?lang='+c.lang);
      await show('#empty');await localized(c.lang);await ready();await shot('empty');
      await page.evaluate(async({code,url})=>{
        localStorage.setItem('jts-codes',JSON.stringify({[code]:{code,tpl:'wedding',paid:true,url,until:Date.now()+86400000}}));
        await SOMLocalDrafts.createStore(indexedDB).save('birthday',{template:'birthday',fields:{girl:'QA-only sample'}});
      },{code:fakeCode,url:fakeRecipient});
      await page.reload({waitUntil:'domcontentloaded'});
      await wait(()=>document.querySelectorAll('#cards .ms-card').length===2);
      assert.equal(await page.locator('#draftCount').textContent(),'1');
      assert.equal(await page.locator('#liveCount').textContent(),'1');
      assert.ok(!(await page.locator('main').textContent()).includes('QA-only sample'),'Private draft content visible');
      await shot('populated');
      await page.locator('[data-filter=published]').click();
      assert.equal(await page.locator('#cards .ms-card').count(),1);
      await page.locator('#search').fill('nonexistent-qa-search-1234');await show('#resultsEmpty');
      await page.locator('#search').fill('');await overflow();
    }else if(c.name==='guide'){
      await goto('guide.html?lang='+c.lang);
      await wait(()=>document.querySelectorAll('img[src*="shop/guide/"]').length===9);
      await localized(c.lang);await ready();await overflow();await shot('top');
      const first=page.locator('img[src*="shop/guide/"]').first();
      await first.scrollIntoViewIfNeeded();
      await wait(()=>{const image=document.querySelector('img[src*="shop/guide/"]');return image?.complete&&image.naturalWidth>0;});
      await shot('tutorial');
    }else{
      const id=c.name.slice(9),step=globalThis.SOM_PREVIEW_SCENES[id];
      assert.ok(step,'Missing highlight scene');
      await goto('templates/'+id+'/index.html?'+new URLSearchParams({lang:c.lang,step}));
      await wait(({id,lang,step})=>window.JTS?.schema?.id===id&&JTS.locale===lang&&JTS.preview?.step===step&&!!JTS.fields,{id,lang:c.lang,step});
      await ready();await overflow();await shot('highlight');
    }
    assert.equal(seenErrors.size,0,'Page error: '+[...seenErrors].join('\n'));
    assert.equal(seenNetwork.size,0,'Local network error: '+[...seenNetwork].join('\n'));
  }catch(e){
    result.status='fail';result.error=e.message;
    if(page)await shot('failure').catch(()=>{});
  }finally{
    result.networkErrors=[...seenNetwork];result.pageErrors=[...seenErrors];
    await ctx?.close();
  }
  return result;
}
try{
  for(const c of cases){
    const result=await run(c);results.push(result);
    console.log((result.status==='pass'?'PASS ':'FAIL ')+c.id+(result.error?' — '+result.error.split('\n')[0]:''));
    await saveReport();
  }
}finally{
  await browser.close();await new Promise(r=>server.close(r));
  await saveReport();
}
console.log('Report: '+path.join(out,'report.html'));
process.exitCode=results.some(r=>r.status==='fail')?1:0;
