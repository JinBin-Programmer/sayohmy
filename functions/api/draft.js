/* 草稿：客人按"存草稿"，只存文字和选项（名字、每一句话、配色、特效……），照片、视频、上传的歌不存
   POST /api/draft { code?, tpl, names, data } → 没有码：开一个"还没付款"的码（绑这个模板）再存；有码：更新那个码的草稿
                                                  回 { code, at, paid }
   GET  /api/draft?c=码                          → 存着的草稿（JSON）
   还没付款的码、草稿：最后一次存了以后 60 天没动就自动删掉；店主在后台按"确认已付款"以后就永久保存
   一个 IP 一天最多开 15 个新码（免费的 KV 一天只能写 1000 次，不让人乱开） */
import { json, readJson, getOrder, putOrder, newOrder, okTpl, tplTier, planFits, isPaid, showCode, DRAFT_TTL } from '../../lib/server.js';

const MAX = 300 * 1024;            // 只有文字，300KB 很够了
const PER_IP_PER_DAY = 15;

// 照片、视频、歌都是 data: 开头的一长串：一律拿掉（就算有人绕过编辑器硬塞进来也不存）
const noMedia = (v) => {
  if (typeof v === 'string') return /^data:/i.test(v) || v.length > 20000 ? '' : v;
  if (Array.isArray(v)) return v.map(noMedia);
  if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = noMedia(v[k]); return o; }
  return v;
};

export async function onRequestGet({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const o = await getOrder(env, new URL(request.url).searchParams.get('c'));
  if (!o) return json({ error: 'not_found' }, 404);
  const d = await env.PAGES_KV.get('draft:' + o.code);
  if (!d) return json({ error: 'no_draft' }, 404);
  return new Response(d, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  const kv = env.PAGES_KV;
  if (!kv) return json({ error: 'not_configured' }, 503);
  const b = await readJson(request);
  if (!b || !okTpl(b.tpl) || !b.data || typeof b.data !== 'object') return json({ error: 'bad_request' }, 400);
  const data = noMedia(b.data);
  if (data.template !== b.tpl) return json({ error: 'bad_request' }, 400);
  const body = JSON.stringify(data);
  if (body.length > MAX) return json({ error: 'too_big' }, 413);
  const names = String(b.names || '').slice(0, 60);

  let o;
  if (b.code) {
    o = await getOrder(env, b.code);
    if (!o) return json({ error: 'not_found' }, 404);
    if (o.tpl && o.tpl !== b.tpl) return json({ error: 'wrong_template', tpl: o.tpl }, 409);
    if (!o.tpl) {   // 后台开的码还没绑模板：绑上这一款
      if (!planFits(o.plan, b.tpl)) return json({ error: 'tier' }, 409);
      o.tpl = b.tpl; o.bound = Date.now();
    }
  } else {
    // 新码：同一个 IP 一天最多 15 个
    const ip = request.headers.get('cf-connecting-ip') || 'local', key = 'rl:' + ip + ':' + new Date().toISOString().slice(0, 10);
    const n = Number(await kv.get(key)) || 0;
    if (n >= PER_IP_PER_DAY) return json({ error: 'too_many' }, 429);
    await kv.put(key, String(n + 1), { expirationTtl: 2 * 24 * 3600 });
    o = await newOrder(env, { plan: tplTier(b.tpl) === 'invite' ? 'invite' : 'link', tpl: b.tpl, by: 'draft', note: names, names, paid: false, src: b.src });
  }
  const at = Date.now();
  await kv.put('draft:' + o.code, body, Object.assign(isPaid(o) ? {} : { expirationTtl: DRAFT_TTL }, { metadata: { at, tpl: o.tpl } }));
  o.drafted = at;
  if (names) o.names = names;
  await putOrder(env, o);   // 还没付款的：顺便把 60 天重新算
  return json({ code: showCode(o.code), at, paid: isPaid(o), plan: o.plan, tpl: o.tpl });
}
