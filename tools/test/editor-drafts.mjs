// Browser regression checks for real IndexedDB, draft recovery and editor navigation.
// Run: CHROME_PATH=/path/to/chromium node tools/test/editor-drafts.mjs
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
  // No production or payment requests during local tests.
  await context.route('**/*', route => {
    const url = route.request().url();
    if (url === base + '/api/pay') return route.fulfill({ json: { enabled: false, orders: false } });
    return url.startsWith(base + '/') ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.on('dialog', dialog => dialog.accept());
  const go = () => page.goto(base + '/editor.html?t=confession&lang=en');
  const field = page.locator('#form .group[data-section="cover"] input[type=text]').first();
  const setName = async value => {
    await page.locator('#form .group[data-section="cover"]').evaluate(el => { el.open = true; });
    const limit = await field.evaluate(el => el.maxLength);
    assert.ok(limit < 0 || value.length <= limit, 'Test name exceeds field length');
    await field.fill(value);
    assert.equal(await field.inputValue(), value, 'Name must be entered in full before testing persistence');
  };
  const saved = () => page.waitForFunction(() => document.querySelector('#localDraft').dataset.state === 'saved');
  // Restore reads IndexedDB asynchronously; "saved" may still describe the
  // previous version until the replacement starts. Wait for the actual value.
  const restored = async expected => {
    await page.waitForFunction(value => document.querySelector('#form .group[data-section="cover"] input[type=text]')?.value === value, expected);
    await saved();
    assert.equal(await field.inputValue(), expected);
  };
  await go();
  await field.waitFor();
  await page.waitForFunction(() => document.querySelector('#frame').srcdoc.includes('window.JTS_DATA='));
  const original = await field.inputValue();
  await setName('Draft saved');
  await saved();
  await go();
  await field.waitFor();
  assert.equal(await field.inputValue(), 'Draft saved');
  await page.locator('#sectionJumpSelect').selectOption('intro');
  assert.equal(await page.locator('#form .group[data-section="intro"]').evaluate(el => el.open), true);
  await page.waitForFunction(() => document.querySelector('#frame').srcdoc.includes('"step":"intro"'));
  await page.locator('#reset').click();
  await restored(original);
  await page.locator('#localRestore').click();
  await restored('Draft saved');
  // Restoring is reversible: the version just replaced becomes the backup.
  await page.locator('#localRestore').click();
  await restored(original);

  // Immediately switch after an edit; the old template must still be saved.
  await setName('Before swap');
  await page.locator('#pickToggle').click();
  await page.locator('#tpls .tpl').filter({ hasText: 'Chat' }).first().click();
  await page.waitForFunction(() => document.querySelector('#pickName').textContent !== 'Written in the Stars');
  await go();
  await field.waitFor();
  assert.equal(await field.inputValue(), 'Before swap');

  // Real IDB: put() success is not enough; failure during the second write rolls back both.
  const atomic = await page.evaluate(async () => {
    const store = SOMLocalDrafts.createStore(indexedDB), id = 'qa-draft';
    const first = { template: id, fields: { text: 'before', photo: 'data:image/png;base64,AA==' } };
    const next = { template: id, fields: { text: 'after' } };
    await store.save(id, first);
    await store.replace(id, first, next);
    const backup = await store.get('backup:' + id);
    const originalPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === 'draft:' + id) throw new Error('simulated storage failure');
      return originalPut.call(this, value, key);
    };
    let ok;
    try { ok = await store.replace(id, next, first); }
    finally { IDBObjectStore.prototype.put = originalPut; }
    return { ok, backup, stillCurrent: await store.get('draft:' + id), stillBackup: await store.get('backup:' + id) };
  });
  assert.equal(atomic.ok, false);
  assert.equal(atomic.backup.fields.photo, 'data:image/png;base64,AA==');
  assert.equal(atomic.stillBackup.fields.text, 'before');
  assert.equal(atomic.stillCurrent.fields.text, 'after');

  // A local storage error must never be labelled as a completed save.
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (String(key).startsWith('draft:')) throw new Error('simulated quota error');
      return original.call(this, value, key);
    };
  });
  await setName('Unsaved');
  await page.waitForFunction(() => document.querySelector('#localDraft').dataset.state === 'failed');
  assert.match(await page.locator('#localDraftStatus').textContent(), /Could not save/);

  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  assert.equal(overflow, false, 'mobile layout must not overflow');
  await page.locator('#uiLang').selectOption('ms');
  await page.waitForFunction(() => document.querySelector('#localSave').textContent === 'Simpan pada peranti');
  for (const lang of ['zh','zh-Hant','en','es','pt','fr','de','id','ms','ja','ko']) {
    assert.equal(await page.evaluate(lang => SOMLocalDrafts.copy(lang, 'save').length > 0, lang), true);
  }
  await context.close();
  console.log('PASS: editor reload, section jump, reset/restore, switching, atomic media backup, storage failure, mobile and Malay UI.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
