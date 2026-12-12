// Capture genuine screenshots from the local source tree using a fresh, muted headless Chrome.
// Requires Node.js 22+ and Google Chrome. No npm dependencies or personal browser session.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const langArg = args.find(a => a.startsWith('--lang='))?.slice(7);
const idArg = args.find(a => a.startsWith('--id='))?.slice(5);
const langs = langArg ? langArg.split(',') : ['en','ms','zh'];
if (langs.some(l => !['en','ms','zh'].includes(l)) || args.some(a => !/^--(?:lang|id)=/.test(a))) {
  console.error('Usage: node tools/preview/capture.mjs [--lang=en,ms,zh] [--id=chat]');
  process.exit(2);
}
await import('../../shop/preview-scenes.js');
const scenes = globalThis.SOM_PREVIEW_SCENES;
const ids = [...fs.readFileSync(path.join(ROOT,'templates/registry.js'),'utf8').matchAll(/^\s*'([a-z0-9-]+)',/gm)].map(m => m[1]);
if (idArg && !ids.includes(idArg)) { console.error('Unknown template: '+idArg); process.exit(2); }
const selected = idArg ? [idArg] : ids;
if (typeof WebSocket !== 'function') { console.error('Node.js 22+ is required.'); process.exit(2); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port;

// ---- 2) 开一个看不见的 Chrome，用 DevTools 协议控制 ----
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!CHROME) { console.error('Chrome not found. Set CHROME to its executable path.'); server.close(); process.exit(1); }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sayohmy-capture-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 100 && !wsUrl; i++) {
  await sleep(100);
  try { const [port, p] = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n'); wsUrl = 'ws://127.0.0.1:' + port + p; } catch (e) {}
}
if (!wsUrl) { console.error('Chrome could not start.'); chrome.kill(); server.close(); fs.rmSync(profile,{recursive:true,force:true}); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let seq = 0;
const waiting = new Map(), listeners = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { const { res, rej } = waiting.get(msg.id); waiting.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method) listeners.forEach((f) => f(msg));
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq;
  const timeout = setTimeout(() => { waiting.delete(id); rej(new Error(method + ' timed out')); }, 15000);
  waiting.set(id, { res: x => { clearTimeout(timeout); res(x); }, rej: e => { clearTimeout(timeout); rej(e); } });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

async function openPage(url, before) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  const on = (m) => { if (m.sessionId === sessionId && m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').split('\n')[0]); };
  listeners.push(on);
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 760, deviceScaleFactor: 1, mobile: true }, sessionId);
  if (before) await send('Page.addScriptToEvaluateOnNewDocument', { source: before }, sessionId);
  await send('Page.navigate', { url }, sessionId);
  await sleep(1800);
  const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId)).result.value;
  const close = async () => { listeners.splice(listeners.indexOf(on), 1); await send('Target.closeTarget', { targetId }); };
  const capture = async () => (await send('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true,captureBeyondViewport:false},sessionId)).data;
  return { evaluate, errors, close, capture };
}


const failures = [];
let captured = 0;
try {
  for (const lang of langs) {
    const out = path.join(ROOT,'shop','thumbs-v3',lang);
    fs.mkdirSync(out,{recursive:true});
    for (const id of selected) {
      let p;
      try {
        const step = scenes[id] || 'cover';
        p = await openPage(BASE + '/templates/' + id + '/index.html?' + new URLSearchParams({lang,step}), 
          'window.addEventListener("DOMContentLoaded",()=>{document.querySelectorAll("audio,video").forEach(el=>el.muted=true)})');
        await p.evaluate('Promise.race([document.fonts.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),5000))])');
        await sleep(800);
        const state = await p.evaluate('({ready:document.readyState, text:document.body?.innerText.trim().length || 0, width:innerWidth, height:innerHeight})');
        if (p.errors.length || !state?.text || state.ready === 'loading') throw new Error(p.errors[0] || 'Page did not finish rendering');
        const buf = Buffer.from(await p.capture(),'base64');
        if (buf.length < 1000 || buf[0] !== 255 || buf[1] !== 216) throw new Error('Invalid JPEG screenshot');
        const file = path.join(out,id+'.jpg'), tmp = file+'.tmp';
        fs.writeFileSync(tmp,buf); fs.renameSync(tmp,file);
        captured++;
        console.log('  ✓ '+lang+'/'+id+' ('+step+', '+Math.round(buf.length/1024)+' KB)');
      } catch(e) {
        failures.push(lang+'/'+id+': '+e.message);
        console.error('  ✗ '+failures.at(-1));
      } finally { if(p) await p.close().catch(()=>{}); }
    }
  }
} finally {
  ws.close(); chrome.kill(); server.close();
  try { fs.rmSync(profile,{recursive:true,force:true}); } catch(e) {}
}
console.log('\nCaptured '+captured+' / '+(langs.length*selected.length)+' previews in shop/thumbs-v3/.');
if(failures.length) console.error(failures.join('\n'));
process.exit(failures.length ? 1 : 0);
