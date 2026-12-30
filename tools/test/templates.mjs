// 发布前的模板测试：每一款模板真的在浏览器里打开、点一遍，有错就不让发布
// 用法（在项目根目录）：node tools/test/templates.mjs        （./publish.sh test 也是跑这个；./publish.sh 发布前会自动跑）
// 需要 Node 22+ 和电脑上装好的 Google Chrome（或用 CHROME=/路径/到/chrome 指定）。不用装任何东西
//
// 测什么：
//   1. 每一款模板（templates/registry.js 里的）都打开得了，没有 JavaScript 错误，页面上有字
//   2. 几款有特别玩法的，照真的点法走一遍，看会不会走到最后一步（FLOWS）
//   3. "定时打开"：时间还没到，要先挡一个倒数画面
//   4. 模板里不能用 <form> 的 submit：编辑器的预览框（sandbox）会把它挡掉，按了没反应（Date Night 出过这个问题）
import { localServer, verifyTemplateFiles } from '../lib/local-server.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fails = [];
const fail = (what) => { fails.push(what); console.log('  ✗ ' + what); };
const ok = (what) => console.log('  ✓ ' + what);

// ---- 每款模板真正的点法：[要点的东西, 点完以后 body 应该有的 class（可不写）] ----
// 特别的：@wait 毫秒、@type 选择器 文字、@js 一段脚本
const FLOWS = {
  date: [['#env'], ['#yes', 'st-plan'], ['.opt.other'], ['@type #otherIn Karaoke'], ['#otherOk'], ['@wait 900'], ['.opt'], ['@wait 900'], ['.opt', 'st-end']],
  proposal: [['#box', 'st-story'], ['#yes1', 'st-yes']],
  birthday: [['#gift'], ['#gift'], ['#gift', 'st-cake'], ['#blowAll', 'st-party']],
  apology: [['#cloud', 'st-sorry'], ['#toPromises', 'st-promises'], ['#yesBtn', 'st-forgiven']],
  vinyl: [['#cover', 'st-tracks']],
  packet: [['#stage', 'st-open'], ['@wait 2600', 'st-wish']],
  openwhen: [['#cover', 'st-letters'], ...Array.from({ length: 5 }, () => [['.grid .env:not(.read)'], ['#close']]).flat(), ['#lastEnv', 'st-end']],
  wheel: [['#cover', 'st-spin'], ...Array.from({ length: 3 }, () => [['#spin'], ['@wait 4800'], ['#more']]).flat(), ['@wait 300', 'st-end']],
  jigsaw: [['#cover', 'st-puzzle'], ['@js const all = () => [...document.querySelectorAll(".tile")]; for (let p = 0; p < all().length; p++) { if (+all()[p].dataset.k === p) continue; all()[p].click(); all().find((x) => +x.dataset.k === p).click(); }'], ['@wait 1200', 'st-end']],
  groupcard: [['#front', 'st-inside']],
};

// ---- 1) 一个小小的本地网站（只给这次测试用） ----
const {server,base:BASE} = await localServer(ROOT);
const allIds=[...fs.readFileSync(path.join(ROOT,'templates/registry.js'),'utf8').matchAll(/^\s*'([a-z0-9-]+)',/gm)].map(m=>m[1]);
try{await verifyTemplateFiles(BASE,allIds)}catch(e){console.error(e.message);await new Promise(r=>server.close(r));process.exit(1)}
const audit=process.argv.includes('--audit');
if(typeof WebSocket!=='function'){console.error('Node.js 22+ required');server.close();process.exit(1)}


// ---- 2) 开一个看不见的 Chrome，用 DevTools 协议控制 ----
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!CHROME) { console.log('⚠ 找不到 Chrome，跳过模板测试（可以用 CHROME=/路径 指定）'); server.close(); process.exit(1); }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sayohmy-test-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 100 && !wsUrl; i++) {
  await sleep(100);
  try { const [port, p] = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n'); wsUrl = 'ws://127.0.0.1:' + port + p; } catch (e) {}
}
if (!wsUrl) { console.log('⚠ Chrome 开不起来，跳过模板测试'); chrome.kill(); server.close(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let seq = 0;
const waiting = new Map(), listeners = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { const { res, rej } = waiting.get(msg.id); waiting.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method) listeners.forEach((f) => f(msg));
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

async function openPage(url, before, viewport={width:390,height:844,mobile:true}) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  let status = null;
  const on = (m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').split('\n')[0]);
    if (m.method === 'Network.responseReceived' && m.params.type === 'Document' && m.params.response.url === url) status = m.params.response.status;
  };
  listeners.push(on);
  await send('Network.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { ...viewport, deviceScaleFactor: 1 }, sessionId);
  if (before) await send('Page.addScriptToEvaluateOnNewDocument', { source: before }, sessionId);
  const navigation = await send('Page.navigate', { url }, sessionId);
  if(navigation.errorText)errors.push(navigation.errorText);
  await sleep(1800);
  const evaluate = async (expr) => {
    const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true},sessionId);
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const close = async () => { listeners.splice(listeners.indexOf(on), 1); await send('Target.closeTarget', { targetId }); };
  const clickCenter = async () => {
    const {x,y}=await evaluate('({x:innerWidth/2,y:innerHeight/2})');
    // A real pointer click works on HTML, SVG and canvas; SVG elements do
    // not necessarily implement HTMLElement.click().
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1},sessionId);
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1},sessionId);
  };
  return { evaluate, errors, close, clickCenter, status:()=>status };
}

try {
  const ids = [...fs.readFileSync(path.join(ROOT, 'templates/registry.js'), 'utf8').matchAll(/^\s*'([a-z0-9-]+)',/gm)].map((m) => m[1]);

  console.log('【1】每一款模板都打开得了（' + ids.length + ' 款）');
  for (const id of ids) {
    const p = await openPage(BASE + '/templates/' + id + '/index.html?lang=en');
    const state=await p.evaluate('({text:document.body?.innerText.trim().length||0,id:window.JTS?.schema?.id,locale:window.JTS?.locale,initialized:!!window.JTS?.fields})');
    const text=state?.text;
    // 点一下画面中间（很多模板第一步是"点一下打开"），再看有没有错
    await p.clickCenter();
    await sleep(700);
    if (p.errors.length) fail(id + '：JavaScript 错误 ' + p.errors[0]);
    else if (p.status()!==200||!text||state.id!==id||state.locale!=='en'||!state.initialized) fail(id + ': invalid document/runtime '+JSON.stringify(state));
    else ok(id);
    await p.close();
  }

  console.log('【2】有特别玩法的，照真的点法走一遍');
  for (const [id, steps] of Object.entries(FLOWS)) {
    if (!ids.includes(id)) continue;
    const p = await openPage(BASE + '/templates/' + id + '/index.html?lang=en');
    let bad = p.status()!==200 ? 'HTTP '+p.status() : '';
    for (const [act, expect] of steps) {
      if(bad)break;
      if (act.startsWith('@wait ')) await sleep(+act.slice(6));
      else if (act.startsWith('@type ')) { const [, sel, ...v] = act.split(' '); await p.evaluate('document.querySelector(' + JSON.stringify(sel) + ').value = ' + JSON.stringify(v.join(' '))); }
      else if (act.startsWith('@js ')) await p.evaluate('(() => { ' + act.slice(4) + ' })()');   // 拼图之类：用脚本照规则玩完
      else {
        const found = await p.evaluate('(() => { const el = document.querySelector(' + JSON.stringify(act) + '); if (!el) return false; el.click(); return true; })()');
        if (!found) { bad = '找不到 ' + act; break; }
        await sleep(600);
      }
      // 有些模板的动画比较长：最多等 5 秒，看会不会到那一步
      if (expect) {
        let reached = false;
        for (let t = 0; t < 25 && !reached; t++) { reached = await p.evaluate('document.body.classList.contains(' + JSON.stringify(expect) + ')'); if (!reached) await sleep(200); }
        if (!reached) { bad = '点了 ' + act + ' 以后没有到 ' + expect; break; }
      }
    }
    if (p.errors.length) bad = bad || 'JavaScript 错误 ' + p.errors[0];
    bad ? fail(id + '：' + bad) : ok(id + '：走到最后一步');
    await p.close();
  }

  console.log('【3】定时打开：时间还没到，要先看到倒数');
  {
    const p = await openPage(BASE + '/templates/packet/index.html', 'window.JTS_DATA = { lang: "en", fields: { boy: "Ben", girl: "Amy" }, openAt: Date.now() + 3600000 };');
    const locked = await p.evaluate('!!document.querySelector(".jts-lock")');
    const p2 = await openPage(BASE + '/templates/packet/index.html', 'window.JTS_DATA = { lang: "en", fields: { boy: "Ben", girl: "Amy" }, openAt: Date.now() - 1000 };');
    const open = await p2.evaluate('!document.querySelector(".jts-lock")');
    locked && open && p.status()===200 && p2.status()===200 && !p.errors.length && !p2.errors.length ? ok('还没到时间会挡住，过了时间直接打开') : fail('定时打开不正常（挡住：' + locked + '，过时直接开：' + open + '）');
    await p.close(); await p2.close();
  }

  console.log('【4】模板里没有会被编辑器预览挡掉的 <form> submit');
  const files = ids.map((id) => 'templates/' + id + '/index.html').concat(fs.readdirSync(path.join(ROOT, 'shared')).filter((f) => f.endsWith('.js')).map((f) => 'shared/' + f));
  const subs = files.filter((f) => fs.existsSync(path.join(ROOT, f)) && /type=["']submit["']|\.requestSubmit\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  subs.length ? fail('这些文件用了 submit 按钮（编辑器预览里按了没反应）：' + subs.join('、')) : ok('没有');
  if(audit){
    console.log('【5】All template highlight scenes — 3 languages, mobile + desktop');
    await import('../../shop/preview-scenes.js');
    for(const lang of ['en','ms','zh'])for(const viewport of [{width:390,height:844,mobile:true},{width:1440,height:900,mobile:false}]){
      for(const id of ids){
        const step=globalThis.SOM_PREVIEW_SCENES[id];
        const tag=lang+'/'+viewport.width+'/'+id;
        if(!step){fail(tag+': no highlight scene');continue}
        let p;
        try{
          p=await openPage(BASE+'/templates/'+id+'/index.html?'+new URLSearchParams({lang,step}),null,viewport);
          const state=await p.evaluate('({id:window.JTS?.schema?.id,lang:window.JTS?.locale,step:window.JTS?.preview?.step,initialized:!!window.JTS?.fields,text:document.body?.innerText.trim().length||0,overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth})');
          if(p.status()!==200||p.errors.length||!state?.initialized||!state.text||state.id!==id||state.lang!==lang||state.step!==step)fail(tag+': '+(p.errors[0]||JSON.stringify(state)));
          else if(state.overflow>4)fail(tag+': horizontal overflow '+state.overflow+'px');
          else ok(tag);
        }catch(e){fail(tag+': '+e.message)}finally{if(p)await p.close().catch(()=>{})}
      }
    }
  }
} finally {
  ws.close(); chrome.kill(); server.close();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}

console.log(fails.length ? '\n✗ 有 ' + fails.length + ' 个问题，先修好再发布' : '\n✓ 全部通过');
process.exit(fails.length ? 1 : 0);
