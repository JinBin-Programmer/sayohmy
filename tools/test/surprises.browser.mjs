// Browser integration. CHROME_PATH=/path/to/chromium node tools/test/surprises.browser.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {localServer} from '../lib/local-server.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const {server,base}=await localServer(fileURLToPath(new URL('../../',import.meta.url)));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1240,height:900},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
  const requests=[];
  await ctx.route('**/*',route=>{
    const url=route.request().url();
    if(url===base+'/api/order') {
      const payload=route.request().postDataJSON(); requests.push(payload);
      if(payload.code==='456789ABC') return route.fulfill({json:{order:{code:'456-789-ABC',tpl:'wedding',paid:true},url:null,status:{},replies:[]}});
      return route.fulfill({json:{order:{code:'ABC-DEF-GHJ',tpl:'chat',paid:true},url:'https://view.sayohmy.com/123abcdef',until:Date.now()+86400000,status:{seen:Date.now()},replies:[{m:'private reply'}]}});
    }
    return url.startsWith(base+'/')?route.continue():route.abort();
  });
  const page=await ctx.newPage(), errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(base+'/my-surprises.html?lang=en');
  await page.locator('#empty').waitFor();
  await page.evaluate(async()=>{
    localStorage.setItem('jts-codes',JSON.stringify({
      ABCDEFGHJ:{code:'ABCDEFGHJ',tpl:'chat',paid:true,url:'https://view.sayohmy.com/123abcdef',until:Date.now()+86400000,status:{seen:Date.now()},replies:[{m:'private reply'}]},
      JKLMNPQRS:{code:'JKLMNPQRS',tpl:'chat',paid:false}
    }));
    localStorage.setItem('jts-bundle:cs_test_mock',JSON.stringify(['TUVWXYZ23']));
    const store=SOMLocalDrafts.createStore(indexedDB);
    await store.save('birthday',{template:'birthday',fields:{girl:'private recipient',photo:'data:image/png;base64,AAAA'}});
  });
  await page.reload();
  await page.locator('#cards .ms-card').nth(3).waitFor();
  assert.equal(await page.locator('#draftCount').textContent(),'1');
  assert.equal(await page.locator('#orderCount').textContent(),'3');
  assert.equal(await page.locator('#liveCount').textContent(),'1');
  assert.equal(await page.getByRole('link',{name:'Edit surprise'}).count(),0,'duplicate template orders cannot edit');
  assert.equal(await page.getByRole('link',{name:'Resume draft'}).count(),1);
  assert(!((await page.locator('main').textContent()).includes('private recipient')));
  assert(!((await page.locator('main').textContent()).includes('private reply')));
  await page.locator('[data-filter="published"]').click();
  assert.equal(await page.locator('#cards .ms-card').count(),1);
  assert.equal(await page.getByRole('link',{name:'Open as creator'}).getAttribute('href'),'https://view.sayohmy.com/123abcdef?me');
  await page.getByRole('button',{name:'Copy recipient link'}).click();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'https://view.sayohmy.com/123abcdef');
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download QR'}).click()]);
  assert.equal(download.suggestedFilename(),'sayohmy-recipient-qr.png');
  await page.getByRole('button',{name:'Refresh order'}).click();
  await page.waitForFunction(()=>document.querySelector('#notice').textContent==='Order found');
  assert.deepEqual(requests,[{code:'ABCDEFGHJ'}]);
  await page.locator('#orderInput').fill('456-789-ABC');
  await page.getByRole('button',{name:'Find order'}).click();
  await page.getByRole('link',{name:'Edit surprise'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Edit surprise'}).getAttribute('href'),'editor.html?t=wedding&c=456-789-ABC');
  assert.deepEqual(requests.at(-1),{code:'456789ABC'});
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jts-codes'))['456789ABC']),undefined);
  await page.locator('#search').fill('no matching words');
  await page.locator('#resultsEmpty').waitFor();
  await page.locator('#search').fill('');
  await page.locator('#language').selectOption('ms');
  await page.waitForFunction(()=>document.querySelector('h1').textContent==='Kejutan Saya');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.deepEqual(errors,[]);
  console.log('PASS: empty collection, draft/order counts, duplicate guards, privacy, filter, link copy, QR, unbound-free lookup, localization, mobile layout.');
  await ctx.close();
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
