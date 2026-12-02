/* =========================================================
   大家一起签的卡（groupcard 模板，买了 RM19 的 group 套餐才收）
   POST { slug, key, n, m, c, img? }  朋友在签名页（网址后面 ?sign=钥匙）写一句话
   GET  ?slug=                         卡片打开时拿全部签名
   钥匙是放上网时开的（page 的 metadata.gk）：只有拿到签名链接的人能签，收到卡的人那条链接没有钥匙
   每个签名一个 key：sig:<网址码>:<编号>，值是 JSON（照片可能有几十 KB），metadata 只放名字和时间
   ========================================================= */
const TTL = 400 * 24 * 3600;
const MAX = 150;                        // 一张卡最多几个人签（防乱刷）
const IMG_MAX = 160 * 1024;             // 照片（签名页先缩小成 jpeg）最大多少
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const cut = (s, n, lines) => Array.from(String(s || '').replace(lines ? /[\u0000-\u0009\u000b-\u001f]/g : /[\u0000-\u001f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim()).slice(0, n).join('');
const PENS = ['ink', 'berry', 'blue', 'green', 'orange', 'purple'];

async function page(kv, slug) {
  const p = await kv.getWithMetadata('page:' + slug, 'stream');
  if (p.value) p.value.cancel();
  return p.value ? p.metadata || {} : null;
}

export async function onRequestGet({ request, env }) {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[0-9a-z]{9}$/.test(slug) || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  const kv = env.PAGES_KV, meta = await page(kv, slug);
  if (!meta) return json({ error: 'not_found' }, 404);
  if (meta.plan !== 'group') return json({ signs: [], on: false });
  const r = await kv.list({ prefix: 'sig:' + slug + ':', limit: MAX + 20 });
  const signs = (await Promise.all(r.keys.map((k) => kv.get(k.name, 'json')))).filter(Boolean)
    .map((s) => ({ id: s.id, n: s.n, m: s.m, c: s.c, img: s.img || '', t: s.t })).sort((a, c) => (a.t || 0) - (c.t || 0));
  return json({ signs, on: true });
}

export async function onRequestPost({ request, env }) {
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) {}
  const slug = String(b.slug || '');
  if (!/^[0-9a-z]{9}$/.test(slug) || !env.PAGES_KV) return json({ error: 'bad_request' }, 400);
  const n = cut(b.n, 30), m = cut(b.m, 300, true), c = PENS.includes(b.c) ? b.c : 'ink';
  const img = typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.img) && b.img.length <= IMG_MAX ? b.img : '';
  if (!n || !m) return json({ error: 'bad_request' }, 400);
  const kv = env.PAGES_KV, meta = await page(kv, slug);
  if (!meta) return json({ error: 'not_found' }, 404);
  if (meta.plan !== 'group' || !meta.gk) return json({ error: 'no_group' }, 402);
  if (String(b.key || '') !== meta.gk) return json({ error: 'denied' }, 403);
  const have = await kv.list({ prefix: 'sig:' + slug + ':', limit: MAX });
  if (have.keys.length >= MAX) return json({ error: 'full' }, 429);
  const id = [...crypto.getRandomValues(new Uint8Array(10))].map((x) => '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]).join('');
  const t = Date.now();
  await kv.put('sig:' + slug + ':' + id, JSON.stringify({ id, n, m, c, img, t }), { expirationTtl: TTL, metadata: { n, t } });
  return json({ ok: true, id, count: have.keys.length + 1 });
}
