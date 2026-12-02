/* POST /api/signs { code, del? } → 一起签的卡收到的签名（送的人在编辑器里看、删掉不合适的）
   签名是朋友在签名页上用 /api/sign 存的（sig:<网址码>:<编号>，值是 JSON，metadata 有名字和时间）
   del = 要删掉的那个签名编号 */
import { json, readJson, getOrder } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const b = await readJson(request) || {};
  const o = await getOrder(env, b.code);
  if (!o) return json({ error: 'not_found' }, 404);
  if (o.plan !== 'group') return json({ signs: [] });
  const kv = env.PAGES_KV, pre = 'sig:' + o.slug + ':';
  if (/^[0-9a-z]{10}$/.test(b.del || '')) await kv.delete(pre + b.del);
  const keys = [];
  let cursor;
  do {
    const r = await kv.list({ prefix: pre, cursor });
    keys.push(...r.keys);
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && keys.length < 1000);
  // 编辑器只要名字、话、颜色、有没有照片（照片太大，不传）
  const signs = (await Promise.all(keys.map((k) => kv.get(k.name, 'json')))).filter(Boolean)
    .map((s) => ({ id: s.id, n: s.n, m: s.m, c: s.c, t: s.t, img: !!s.img })).sort((a, c) => (a.t || 0) - (c.t || 0));
  return json({ signs });
}
