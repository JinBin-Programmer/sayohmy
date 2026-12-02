/* POST /api/publish  （multipart：code = 订单码，tpl = 模板，html = 编辑器做好的正式版网页）
   付了钱的客人一键把网页放上网，拿到 VIEW_URL/xxxxxxxxx 的专属链接（看 viewer/）。
   同一个码再传一次 = 更新同一个链接。每次更新从那天起再放 1 年。
   网页由编辑器先 gzip 好（分享预览的 og 标签也是编辑器加的）：服务器只存，不用花 CPU 压缩。 */
import { json, getOrder, putOrder, isPaid, signKey, PAGE_TTL_MS } from '../../lib/server.js';

const MAX = 25 * 1024 * 1024;           // KV 单个最大 25MB
const YEAR = 365 * 24 * 3600;

export async function onRequestPost({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  let form;
  try { form = await request.formData(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const o = await getOrder(env, form.get('code'));
  if (!o) return json({ error: 'not_found' }, 404);
  // 还没付款（客人自己存草稿拿到的码）：不能放上网，要等店主在后台按"确认已付款"
  if (!isPaid(o)) return json({ error: 'unpaid' }, 402);
  // 一个码只放它绑的那个模板
  if (!o.tpl || String(form.get('tpl') || '') !== o.tpl) return json({ error: 'wrong_template', tpl: o.tpl }, 409);
  const file = form.get('html');
  if (!file || typeof file === 'string') return json({ error: 'bad_request' }, 400);
  if (file.size > MAX) return json({ error: 'too_big' }, 413);
  const body = await file.arrayBuffer();
  const head = new Uint8Array(body, 0, Math.min(2, body.byteLength));
  const gz = head[0] === 0x1f && head[1] === 0x8b;
  if (!gz && !/^\s*<!doctype html/i.test(new TextDecoder().decode(body.slice(0, 64)))) return json({ error: 'bad_file' }, 400);

  const at = Date.now();
  // 一起签的卡（RM19）：第一次放上网时开一把钥匙，签名链接 ?sign=钥匙（之后更新网页钥匙不变，发出去的链接一直有效）
  let dirty = false;
  if (o.plan === 'group' && !o.gk) { o.gk = signKey(); dirty = true; }
  await env.PAGES_KV.put('page:' + o.slug, body, {
    expirationTtl: YEAR,
    // plan、tpl：客人网页上的出席回复、投票看这两个决定开不开；names 给 ./publish.sh online 看；gk = 一起签的卡的签名钥匙
    metadata: { code: o.code, plan: o.plan, tpl: o.tpl, at, size: body.byteLength, gz, names: String(form.get('names') || '').slice(0, 60), gk: o.gk || '' },
  });
  if (!o.pub) { o.pub = at; dirty = true; }
  if (dirty) await putOrder(env, o);   // 后台订单表显示"已放上网"
  const base = (env.VIEW_URL || new URL(request.url).origin).replace(/\/+$/, '');
  return json({ url: base + '/' + o.slug, at, until: at + PAGE_TTL_MS });
}
