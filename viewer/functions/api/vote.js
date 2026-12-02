/* =========================================================
   性别揭晓页上的猜猜看：POST { slug, pick: 'a' | 'b' } 投一票；GET ?slug= 看现在几比几
   只有放上网的"性别揭晓"模板才收（publish 时记在 metadata.tpl）
   票数放在一个 key（tally:<网址码>）：同时很多人投可能少算一两票，好玩用的，不追求精准
   ========================================================= */
const TTL = 400 * 24 * 3600;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const ok = (slug) => /^[0-9a-z]{9}$/.test(slug);
async function read(kv, slug) {
  const v = await kv.get('tally:' + slug, 'json');
  return { a: (v && v.a) || 0, b: (v && v.b) || 0 };
}

export async function onRequestGet({ request, env }) {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!ok(slug) || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  return json(await read(env.PAGES_KV, slug));
}

export async function onRequestPost({ request, env }) {
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) {}
  const slug = String(b.slug || ''), pick = b.pick === 'a' || b.pick === 'b' ? b.pick : '';
  if (!ok(slug) || !pick || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  const kv = env.PAGES_KV, page = await kv.getWithMetadata('page:' + slug, 'stream');
  if (page.value) page.value.cancel();
  if (!page.value) return json({ error: 'not_found' }, 404);
  if (!page.metadata || page.metadata.tpl !== 'reveal') return json({ error: 'no_vote' }, 402);
  const t = await read(kv, slug);
  t[pick] += 1;
  await kv.put('tally:' + slug, JSON.stringify(t), { expirationTtl: TTL });
  return json(t);
}
