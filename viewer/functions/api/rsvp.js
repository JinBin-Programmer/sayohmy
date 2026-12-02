/* =========================================================
   邀请函上的出席回复：POST { slug, id?, name, going, count, note }
   只有买了"邀请函 + 出席回复"（plan = rsvp）的网页才收；其他的回 402，网页会改成用 WhatsApp 回复
   每个回复一个 key（rsvp:<网址码>:<编号>），内容放 metadata：主人那边 list 一次就全拿到。
   同一个客人改主意：带着上次的 id 再送一次，覆盖掉。
   ========================================================= */
const TTL = 400 * 24 * 3600;
const MAX = 800;                       // 一张邀请函最多收几笔（防乱刷）
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const cut = (s, n) => Array.from(String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim()).slice(0, n).join('');

export async function onRequestPost({ request, env }) {
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) {}
  const slug = String(b.slug || '');
  if (!/^[0-9a-z]{9}$/.test(slug) || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  const name = cut(b.name, 40), note = cut(b.note, 160);
  const going = b.going === 'yes' ? 'yes' : b.going === 'no' ? 'no' : '';
  const count = going === 'yes' ? Math.max(1, Math.min(20, parseInt(b.count, 10) || 1)) : 0;
  if (!name || !going) return json({ error: 'bad_request' }, 400);

  const kv = env.PAGES_KV, page = await kv.getWithMetadata('page:' + slug, 'stream');
  if (page.value) page.value.cancel();
  if (!page.value) return json({ error: 'not_found' }, 404);
  if (!page.metadata || page.metadata.plan !== 'rsvp') return json({ error: 'no_rsvp' }, 402);

  let id = /^[0-9a-z]{10}$/.test(b.id || '') ? b.id : '';
  if (!id) {
    const n = await kv.list({ prefix: 'rsvp:' + slug + ':', limit: MAX });
    if (n.keys.length >= MAX) return json({ error: 'full' }, 429);
    id = [...crypto.getRandomValues(new Uint8Array(10))].map((x) => '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]).join('');
  }
  await kv.put('rsvp:' + slug + ':' + id, '', { expirationTtl: TTL, metadata: { id, n: name, g: going, c: count, m: note, t: Date.now() } });
  return json({ ok: true, id });
}
