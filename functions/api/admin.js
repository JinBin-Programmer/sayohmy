/* 店主后台（jts_admin/index.html，在你自己电脑上双击打开）用的：POST /api/admin { token, action, ... }
   token = Cloudflare 上的 ADMIN_TOKEN（./publish.sh 第一次会自动生成，存在 jts_admin/admin-token.js）
     new   { plan, tpl?, note? } → 开一个新的订单码（客人用 DuitNow / TNG 付了款以后）
     list                       → 全部订单（新的在前）
     get   { code }             → 一张单的详细：网址、TA 打开了没有、作品存了没有
     void  { code }             → 作废一张单（退款）：码、草稿、放上网的网页一起删掉
     approve { code, plan? }    → 客人存草稿拿到的码，确认收到钱了：变成已付款（不再自动删掉），客人就可以放上网
   后台是本地文件（file://）打开的，所以要允许跨网域（CORS）；用 text/plain 送就不会先发 OPTIONS。 */
import { json, readJson, getOrder, newOrder, orderInfo, publicOrder, showCode, markPaid, same } from '../../lib/server.js';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS' };
const out = (obj, status) => { const r = json(obj, status); for (const k in CORS) r.headers.set(k, CORS[k]); return r; };
export const onRequestOptions = () => new Response(null, { status: 204, headers: CORS });

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_TOKEN || !env.PAGES_KV) return out({ error: 'not_configured' }, 503);
  const b = await readJson(request);
  if (!b || !same(String(b.token || ''), env.ADMIN_TOKEN)) return out({ error: 'denied' }, 403);
  const kv = env.PAGES_KV;

  if (b.action === 'new') {
    // count：一次开几个码（客人用 DuitNow 买套装：3 个码）
    const n = Math.max(1, Math.min(5, parseInt(b.count, 10) || 1)), orders = [];
    for (let i = 0; i < n; i++) orders.push(publicOrder(await newOrder(env, { plan: b.plan, tpl: n > 1 ? '' : b.tpl, by: 'shop', src: b.src, note: (n > 1 ? '[套装 ' + (i + 1) + '/' + n + '] ' : '') + (b.note || '') })));
    return out({ order: orders[0], orders });
  }
  if (b.action === 'list') {
    const list = [];
    let cursor;
    do {
      const r = await kv.list({ prefix: 'ord:', cursor });
      for (const k of r.keys) list.push(Object.assign({ code: showCode(k.name.slice(4)) }, k.metadata || {}));
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor && list.length < 5000);
    list.sort((a, c) => (c.at || 0) - (a.at || 0));
    return out({ orders: list });
  }
  const o = await getOrder(env, b.code);
  if (!o) return out({ error: 'not_found' }, 404);
  if (b.action === 'get') return out(Object.assign(await orderInfo(env, request, o), { note: o.note, by: o.by, ref: o.ref, pub: o.pub || null, names: o.names || '' }));
  if (b.action === 'approve') {
    // 套餐：每一款都是 RM10；邀请函可以改成 RM49（有出席名单）
    if (!await markPaid(env, o, b.plan)) return out({ error: 'tier' }, 409);
    return out({ order: publicOrder(o), names: o.names || '' });
  }
  if (b.action === 'void') {
    await Promise.all(['ord:' + o.code, 'proj:' + o.code, 'draft:' + o.code, 'page:' + o.slug, 'seen:' + o.slug, 'yes:' + o.slug, 'tally:' + o.slug, 'ckt:' + o.code].map((k) => kv.delete(k)));
    return out({ ok: true });
  }
  return out({ error: 'bad_request' }, 400);
}
