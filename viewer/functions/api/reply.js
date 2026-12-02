/* =========================================================
   收到的人回一句话给送的人：POST { slug, e: 表情, m: 一句话 }
   存在 reply:<网址码>（一个 JSON 数组，最新的在最后），送的人在编辑器、店主在后台看得到
   一个网页最多存 20 句（KV 一天只能写 1000 次，也防乱刷）
   ========================================================= */
const TTL = 400 * 24 * 3600;
const MAX = 20;
const EMOJI = ['❤️', '🥹', '😭', '😍', '🥰', '😂', '🎉', '🙏'];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const cut = (s, n) => Array.from(String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim()).slice(0, n).join('');

export async function onRequestPost({ request, env }) {
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) {}
  const slug = String(b.slug || '');
  if (!/^[0-9a-z]{9}$/.test(slug) || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  const e = EMOJI.includes(b.e) ? b.e : '', m = cut(b.m, 200);
  if (!e && !m) return json({ error: 'bad_request' }, 400);
  const kv = env.PAGES_KV, page = await kv.get('page:' + slug, 'stream');   // 网页还在才收
  if (!page) return json({ error: 'not_found' }, 404);
  page.cancel();
  const list = (await kv.get('reply:' + slug, 'json')) || [];
  if (list.length >= MAX) return json({ error: 'full' }, 429);
  list.push({ e, m, t: Date.now() });
  await kv.put('reply:' + slug, JSON.stringify(list), { expirationTtl: TTL });
  return json({ ok: true });
}
