// Browser integration: CHROME_PATH=/path/to/chromium node tools/test/photo-editor.browser.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { localServer } from '../lib/local-server.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { server, base } = await localServer(fileURLToPath(new URL('../../', import.meta.url)));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.route('**/*', route => {
    const url = route.request().url();
    if (url === base + '/api/pay') return route.fulfill({ json: { enabled: false, orders: false } });
    return url.startsWith(base + '/') ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const open = id => page.goto(base + '/editor.html?t=' + id + '&lang=en');
  const saved = () => page.waitForFunction(() => document.querySelector('#localDraft')?.dataset.state === 'saved');
  const readDraft = id => page.evaluate(id => SOMLocalDrafts.createStore(indexedDB).get('draft:' + id), id);
  const photoSize = src => page.evaluate(src => new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth,height: image.naturalHeight });
    image.onerror = reject; image.src = src;
  }), src);
  const setRange = async (selector,value) => page.locator(selector).evaluate((el,value) => {
    el.value = String(value); el.dispatchEvent(new Event('input', { bubbles: true }));
  },value);
  const edit = async field => {
    await field.locator('.photo-adjust').click();
    await page.locator('#photoDialog[open]').waitFor();
    await page.waitForFunction(() => !document.querySelector('#photoApply').disabled);
  };
  await open('confession');
  await page.waitForFunction(() => document.querySelector('#frame').srcdoc.includes('window.JTS_DATA='));
  const source = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width=80; canvas.height=40;
    const ctx=canvas.getContext('2d');
    for(const [color,x,y] of [['red',0,0],['lime',40,0],['blue',0,20],['yellow',40,20]]) {
      ctx.fillStyle=color;ctx.fillRect(x,y,40,20);
    }
    return canvas.toDataURL('image/png');
  });
  const picture = { name:'quadrants.png', mimeType:'image/png', buffer:Buffer.from(source.split(',')[1],'base64') };
  await page.locator('#sectionJumpSelect').selectOption('yes');
  const field = page.locator('[data-field-key="photo"]');
  await field.locator('input[type=file]').setInputFiles(picture);
  await field.locator('.photo-adjust').waitFor();
  await saved();
  const original = (await readDraft('confession')).fields.photo;
  assert.equal(original,source);
  await edit(field);
  await page.locator('#photoRatio').selectOption('square');
  await page.locator('#photoRight').click();
  await setRange('#photoZoom',200);
  await page.waitForFunction(() => document.querySelector('#photoSize').textContent.includes('20 × 20'));
  const rect = await page.locator('#photoCanvas').boundingBox();
  assert.ok(rect && rect.width > 0);
  await page.mouse.move(rect.x + rect.width/2, rect.y + rect.height/2);
  await page.mouse.down(); await page.mouse.move(rect.x + rect.width*.7, rect.y + rect.height*.7, { steps: 4 }); await page.mouse.up();
  await page.waitForFunction(() => document.querySelector('#photoX').value !== '50' || document.querySelector('#photoY').value !== '50');
  await page.locator('#photoCancel').click();
  assert.equal((await readDraft('confession')).fields.photo, original, 'cancel preserves existing bytes');
  await edit(field);
  await page.locator('#photoRight').click();
  await page.waitForFunction(() => document.querySelector('#photoSize').textContent.includes('40 × 80'));
  await page.locator('#photoApply').click();
  await field.locator('.photo-undo').waitFor(); await saved();
  const cropped = (await readDraft('confession')).fields.photo;
  assert.notEqual(cropped,original);
  assert.deepEqual(await photoSize(cropped),{width:40,height:80});
  await field.locator('.photo-undo').click(); await saved();
  assert.equal((await readDraft('confession')).fields.photo,original,'undo restores exact stored source');

  // Verify the mixed image/video gallery shares the editor and writes only
  // the intended list item. Moving a list item keeps its adjusted image.
  await open('chat');
  await page.locator('#sectionJumpSelect').selectOption('chat');
  const gallery = page.locator('[data-field-key="messages"]');
  const item = gallery.locator('.item').first(), media = item.locator('.media');
  await media.locator('input[type=file]').setInputFiles(picture);
  await media.locator('.photo-adjust').waitFor(); await saved();
  await edit(media);
  await page.locator('#photoRatio').selectOption('portrait');
  await page.waitForFunction(() => document.querySelector('#photoSize').textContent.includes('32 × 40'));
  await page.locator('#photoApply').click(); await saved();
  const adjusted = (await readDraft('chat')).fields.messages[0].media;
  assert.deepEqual(await photoSize(adjusted),{width:32,height:40});
  assert.equal((await readDraft('chat')).fields.messages[1].media,'');
  await item.locator('button.down').click(); await saved();
  assert.equal((await readDraft('chat')).fields.messages[1].media,adjusted);
  await open('chat');
  await page.locator('#sectionJumpSelect').selectOption('chat');
  await gallery.locator('.item').nth(1).locator('.photo-adjust').waitFor();
  assert.equal((await readDraft('chat')).fields.messages[1].media,adjusted);

  // Mobile layout and localized controls.
  await page.setViewportSize({ width:390,height:844 });
  await page.locator('#uiLang').selectOption('ms');
  const second = gallery.locator('.item').nth(1).locator('.media');
  await second.getByRole('button',{name:'Laras foto',exact:true}).waitFor();
  await edit(second);
  assert.equal(await page.locator('#photoTitle').textContent(),'Laras foto anda');
  assert.equal(await page.locator('#photoDialog').evaluate(el => el.scrollWidth > el.clientWidth+1),false);
  await page.locator('#photoCancel').click();

  // A GIF saved by the existing uploader is never offered still-image framing.
  const gif = { name:'animation.gif', mimeType:'image/gif', buffer:Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==','base64') };
  await second.locator('input[type=file]').setInputFiles(gif);
  await second.locator('.photo-adjust').waitFor({state:'hidden'});
  await saved();
  assert.match((await readDraft('chat')).fields.messages[1].media,/^data:image\/gif;base64,/);
  await context.close();
  console.log('PASS: single and gallery upload, drag, cancel, rotate, undo, reorder, autosave/reload, mobile Malay UI and GIF handling.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
