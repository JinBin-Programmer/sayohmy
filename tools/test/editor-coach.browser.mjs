// Browser integration: CHROME_PATH=/path/to/chromium node tools/test/editor-coach.browser.mjs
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
  let approve = false;
  page.on('dialog', dialog => approve ? dialog.accept() : dialog.dismiss());
  await page.goto(base + '/editor.html?t=confession&lang=en');
  await page.locator('#reviewBlock').waitFor();
  await page.waitForFunction(() => document.querySelector('#frame').srcdoc.includes('window.JTS_DATA='));
  await page.locator('#sectionJumpSelect').selectOption('yes');
  const field = page.locator('[data-field-key="yesText"]');
  const input = field.locator('textarea');
  const ideas = field.locator('.writing-ideas');
  await ideas.locator('summary').click();
  const original = await input.inputValue();
  await ideas.getByRole('button', { name: 'Heartfelt', exact: true }).click();
  const text = await ideas.locator('.writing-example').textContent();
  assert.notEqual(text, original);
  assert.equal(await input.inputValue(), original, 'selecting a tone never changes text');
  await ideas.getByRole('button', { name: 'Use this wording' }).click();
  assert.equal(await input.inputValue(), original, 'cancel must preserve existing text');
  approve = true;
  await ideas.getByRole('button', { name: 'Use this wording' }).click();
  assert.equal(await input.inputValue(), text);
  await page.waitForFunction(value => document.querySelector('#frame').srcdoc.includes(JSON.stringify(value).slice(1,-1)), text);
  await page.waitForFunction(() => document.querySelector('#localDraft').dataset.state === 'saved');
  await ideas.getByRole('button', { name: 'Undo', exact: true }).click();
  assert.equal(await input.inputValue(), original);
  await ideas.getByRole('button', { name: 'Use this wording' }).click();
  await input.fill('A message I wrote myself.');
  assert.equal(await ideas.getByRole('button', { name: 'Undo', exact: true }).isVisible(), false);
  // Page language is independent of the interface language.
  await page.locator('#pageLang').selectOption('ms');
  await page.waitForFunction(() => document.querySelector('[data-field-key="yesText"] .writing-example')?.lang === 'ms');
  await field.locator('details summary').click();
  assert.match(await field.locator('.writing-example').textContent(), /Kehadiran awak/);
  assert.equal(await field.locator('textarea').inputValue(), 'A message I wrote myself.');
  await page.locator('#uiLang').selectOption('ms');
  await page.waitForFunction(() => document.querySelector('#reviewTitle').textContent === 'Sebelum berkongsi');
  await page.locator('#uiLang').selectOption('en');
  await page.waitForFunction(() => document.querySelector('#reviewTitle').textContent === 'Before you share');

  await page.locator('#reviewBlock summary').click();
  await page.waitForFunction(() => document.querySelectorAll('#reviewWarnings li').length > 0);
  await page.locator('#openAt').fill('2020-01-01T00:00');
  await page.locator('#musicMode button[data-v="youtube"]').click();
  const time = page.locator('#reviewWarnings li').filter({ hasText: 'The scheduled opening time has passed' });
  const youtube = page.locator('#reviewWarnings li').filter({ hasText: 'YouTube link is missing or invalid' });
  await time.waitFor();
  await youtube.waitFor();
  await youtube.getByRole('button').click();
  assert.equal(await page.locator('#ytInput').evaluate(el => document.activeElement === el), true);
  await page.locator('#musicMode button[data-v="none"]').click();
  assert.equal(await youtube.count(), 0);
  await page.locator('#openAtClear').click();
  assert.equal(await time.count(), 0);

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  await page.locator('#reviewPreview').click();
  await page.waitForFunction(() => document.body.classList.contains('view-preview') && !document.querySelector('#frame').srcdoc.includes('window.JTS_PREVIEW='));
  await context.close();
  console.log('PASS: suggestion preview/apply/cancel/undo, draft save, independent page language, review reminders, direct edit, mobile replay.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
