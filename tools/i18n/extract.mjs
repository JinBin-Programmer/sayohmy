// 收集所有英文原文：界面（ui）和网页本身（page）分开
import fs from 'node:fs'; import vm from 'node:vm';
const R = process.argv[2]; process.chdir(R);
// 从 start 开始找配对的 { }，跳过字符串
function grab(src, start) {
  let i = src.indexOf('{', start), d = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '/' && src[j + 1] === '/') { j = src.indexOf('\n', j); continue; }
    if (c === '{') d++; else if (c === '}') { d--; if (!d) return src.slice(i, j + 1); }
  }
}
const evalObj = (txt) => vm.runInNewContext('(' + txt + ')', { RM: 'RM' });
const strs = (v, out) => { if (typeof v === 'string') out.add(v); else if (Array.isArray(v)) v.forEach((x) => strs(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strs(x, out)); return out; };
// 只要 en 的部分（{zh,en} 结构里）
const enOf = (v, out) => { if (Array.isArray(v)) v.forEach((x) => enOf(x, out)); else if (v && typeof v === 'object') { for (const k in v) { if (k === 'en') strs(v[k], out); else if (k !== 'zh') enOf(v[k], out); } } return out; };
const ui = new Set(), page = new Set();
const idx = fs.readFileSync('index.html', 'utf8');
strs(evalObj(grab(idx, idx.indexOf('const T = {'))).en, ui);
strs(evalObj(grab(idx, idx.indexOf('const BIG = {'))).en, ui);
strs(evalObj(grab(idx, idx.indexOf('    lines: {'))).en, ui);
const gd = fs.readFileSync('guide.html', 'utf8');   // 使用教程页
strs(evalObj(grab(gd, gd.indexOf('const T = {'))).en, ui);
const cd = fs.readFileSync('codes.html', 'utf8');   // 套装付完款的页面
strs(evalObj(grab(cd, cd.indexOf('const T = {'))).en, ui);
const ed = fs.readFileSync('editor/editor.js', 'utf8');
strs(evalObj(grab(ed, ed.indexOf('const T = {'))).en, ui);
const ma = fs.readFileSync('editor/mascot.js', 'utf8');
strs(evalObj(grab(ma, ma.indexOf('const LINES = {'))).en, ui);
// 模板 schema：真的跑一次
const sandbox = { JTS: { couple: () => [], look: (themes) => [{ options: themes || [] }], names: (step, a, b) => [a, b], register: (s) => { enOf(s, page); } }, window: {} };
for (const d of fs.readdirSync('templates')) { const f = 'templates/' + d + '/schema.js'; if (fs.existsSync(f)) vm.runInNewContext(fs.readFileSync(f, 'utf8'), sandbox); }
vm.runInNewContext(fs.readFileSync('templates/registry.js', 'utf8'), sandbox);
(sandbox.window.JTS_OCCASIONS || []).forEach((o) => ui.add(o.en));
ui.add('🎨 Look & style');   // 编辑器里"外观"那组的标题
// 购买页设置（套餐名、节日横幅、客人反应……）
const shop = { window: {} };
vm.runInNewContext(fs.readFileSync('shop/config.js', 'utf8'), shop);
enOf(shop.window.SHOP, ui);
// L('中', 'en') / JTS.L(...)：模板和 runtime 里写死的字
const reL = /\bL\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*,\s*(['"`])((?:\\.|(?!\3)[^\\])*)\3\s*\)/g;
const files = ['shared/runtime.js', 'shared/invite.js', ...fs.readdirSync('templates').map((d) => 'templates/' + d + '/index.html').filter((f) => fs.existsSync(f))];
const reLf = /\bLf\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*,\s*(['"`])((?:\\.|(?!\3)[^\\])*)\3\s*,/g;
const reArr = /\bL\(\s*(\[[^\]]*\])\s*,\s*(\[[^\]]*\])\s*\)/g;
const reEn = /\ben:\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(reL)) page.add(vm.runInNewContext(m[3] + m[4] + m[3]));
  for (const m of src.matchAll(reLf)) page.add(vm.runInNewContext(m[3] + m[4] + m[3]));
  for (const m of src.matchAll(reArr)) vm.runInNewContext(m[2]).forEach((x) => page.add(x));
  if (f === 'shared/runtime.js') for (const m of src.matchAll(reEn)) page.add(vm.runInNewContext(m[1] + m[2] + m[1]));
}
const out = { ui: [...ui].filter((s) => /[a-z]/i.test(s) && !page.has(s)), page: [...page].filter((s) => /[a-z]/i.test(s)) };
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log('ui', out.ui.length, JSON.stringify(out.ui).length, 'page', out.page.length, JSON.stringify(out.page).length);
