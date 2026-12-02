// 检查翻译、生成 i18n/<语言>.ui.js 和 .page.js
// 用法（在项目根目录）：node tools/i18n/pack.mjs
// tools/i18n/tr/<语言>.json 是 { "英文原文": "翻译" }。新加的英文句子没翻译的会列出来（网页上先显示英文）
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../..', import.meta.url));
const tmp = os.tmpdir() + '/mochi-i18n-src.json';
execFileSync(process.execPath, [here + 'extract.mjs', root, tmp], { stdio: 'inherit' });
const src = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const sig = (s) => JSON.stringify({ ph: (s.match(/\{\w+\}/g) || []).sort(), nl: (s.match(/\n/g) || []).length, st: (s.match(/\*/g) || []).length, tags: (s.match(/<\/?\w+>/g) || []).sort() });
let bad = 0;
for (const file of fs.readdirSync(here + 'tr').filter((f) => f.endsWith('.json'))) {
  const lang = file.slice(0, -5), tr = JSON.parse(fs.readFileSync(here + 'tr/' + file, 'utf8'));
  const miss = [...src.ui, ...src.page].filter((s) => !tr[s]);
  const wrong = Object.entries(tr).filter(([s, t]) => sig(s) !== sig(t));
  console.log(lang + ': ' + (miss.length ? miss.length + ' not translated yet' : 'complete') + (wrong.length ? ', ' + wrong.length + ' with broken {placeholders} / line breaks / *stars*' : ''));
  miss.slice(0, 30).forEach((s) => console.log('   missing: ' + JSON.stringify(s)));
  wrong.forEach(([s, t]) => console.log('   check:   ' + JSON.stringify(s) + ' → ' + JSON.stringify(t)));
  bad += wrong.length;
  const pick = (list) => Object.fromEntries(list.filter((s) => tr[s] && tr[s] !== s && sig(s) === sig(tr[s])).map((s) => [s, tr[s]]));
  const head = '/* ' + lang + ' 翻译（以英文原文为索引）。由 tools/i18n/pack.mjs 生成：要改字请改 tools/i18n/tr/' + file + ' 再跑一次 */\n';
  const body = (o) => JSON.stringify(o).replace(/","/g, '",\n"');
  fs.writeFileSync(root + 'i18n/' + lang + '.ui.js', head + 'JTS.addDict(' + JSON.stringify(lang) + ', ' + body(pick(src.ui)) + ', "ui");\n');
  fs.writeFileSync(root + 'i18n/' + lang + '.page.js', head + 'JTS.addDict(' + JSON.stringify(lang) + ', ' + body(pick(src.page)) + ', "page");\n');
}
process.exit(bad ? 1 : 0);
