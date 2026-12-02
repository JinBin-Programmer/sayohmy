/* =========================================================
   客人的网页打开了 / 对方按了"答应"：记一笔，送的人在编辑器里看得到
   每个网页每种事只记第一次（KV 一天只能写 1000 次，别浪费）
   ========================================================= */
const YEAR = 365 * 24 * 3600;
const KIND = { seen: 'seen:', yes: 'yes:' };

export async function onRequestPost({ request, env }) {
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) {}
  const slug = String(b.slug || ''), pre = KIND[b.e];
  if (!pre || !/^[0-9a-z]{9}$/.test(slug) || !env.PAGES_KV) return new Response(null, { status: 204 });
  const kv = env.PAGES_KV;
  if (await kv.get(pre + slug) === null) {
    const page = await kv.get('page:' + slug, 'stream');   // 网页还在才记
    if (page) {
      page.cancel();
      await kv.put(pre + slug, String(Date.now()), { expirationTtl: YEAR });
    }
  }
  return new Response(null, { status: 204 });
}
