/* =========================================================
   服务器端共用（Cloudflare Pages Functions 用，不会被当成网页发布）
   订单码 + Stripe 在线付款

   要在 Cloudflare 设置的变量（./publish.sh stripe 会一步步帮你设）：
     STRIPE_SECRET_KEY     Stripe 后台 Developers → API keys 的 Secret key（sk_test_… 测试 / sk_live_… 正式收钱）（保密）
     STRIPE_WEBHOOK_SECRET Stripe 后台 Webhooks 里 https://sayohmy.com/api/stripe-webhook 那个的 Signing secret（whsec_…）
     PRICE            可不设，情侣网页的价钱，默认 10（RM）
     PRICE_INVITE     可不设，邀请函 / 宣布类网页，默认 10（跟一般网页一样）
     PRICE_RSVP       可不设，邀请函 + 收集出席回复，默认 49
     PRICE_GROUP      可不设，大家一起签的卡（朋友用链接自己写），默认 19
   ./publish.sh 自动建好、设好的：
     PAGES_KV         Cloudflare KV：订单、客人的作品、放上网的网页（免费 1GB）
     VIEW_URL         客人网页的网址，例 https://for.sayohmy.com
     ADMIN_TOKEN      店主后台（jts_admin）开码用的密码，存在 jts_admin/admin-token.js

   KV 里放什么：
     ord:<码>     订单：套餐、绑定的模板、网址码（slug）……  码 = 9 个字，显示成 ABC-DEF-GHJ（永久）
     ckt:<码>     还开着的 Stripe 付款页（1 小时），客人再按一次就用同一页，不会开两张单
     （客人的作品不另外存：放上网的 page:<slug> 里就有完整的 JTS_DATA，输入码时编辑器从那里拿回来。旧版本存过 proj:<码>，已经不用）
     page:<slug>  放上网的网页（gzip），客人网页那边（viewer/）读出来
     sig:<slug>:<编号>  大家一起签的卡：朋友写的一句话（viewer/functions/api/sign.js 存的）
   ========================================================= */

// ---- 小工具 ----
export const norm = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
// 套餐：价钱、解锁哪一类模板。rsvp 跟 invite 用同一个码，差别是放上网后能收出席回复
export const PLANS = {
  link: { env: 'PRICE', price: 10, tier: 'link' },
  invite: { env: 'PRICE_INVITE', price: 10, tier: 'invite' },
  rsvp: { env: 'PRICE_RSVP', price: 49, tier: 'invite' },
  group: { env: 'PRICE_GROUP', price: 19, tier: 'link' },   // 大家一起签的卡：放上网后多一条"请朋友来签"的链接
};
export const planOf = (p) => (PLANS[p] ? p : 'link');
// 套装：一次买几个码（还没绑模板，自己用或送人）。PRICE_BUNDLE3 可在 Cloudflare 改价钱
export const BUNDLES = { bundle3: { env: 'PRICE_BUNDLE3', price: 25, n: 3 } };
export const bundlePrice = (env, k) => { const b = BUNDLES[k]; return (Number(env[b.env]) > 0 ? Number(env[b.env]) : b.price).toFixed(2); };
// Stripe 付好的套装 → 开好那几个码（同一张付款单只开一次：bdl:<付款单> 记着开了哪些码）
export async function bundleCodes(env, s) {
  const k = s && s.metadata && s.metadata.bundle, b = BUNDLES[k];
  if (!b || s.payment_status !== 'paid' || String(s.currency).toLowerCase() !== 'myr' || Number(s.amount_total) < Math.round(Number(bundlePrice(env, k)) * 100)) return null;
  const kv = env.PAGES_KV, have = await kv.get('bdl:' + s.id, 'json');
  if (have) return have;
  const codes = [];
  for (let i = 0; i < b.n; i++) codes.push(showCode((await newOrder(env, { plan: 'link', by: 'stripe', note: '[套装 ' + (i + 1) + '/' + b.n + ']', ref: s.id, src: s.metadata.src })).code));
  await kv.put('bdl:' + s.id, JSON.stringify(codes));
  return codes;
}
export const tierOf = (p) => PLANS[planOf(p)].tier;
export const price = (env, plan) => { const p = PLANS[planOf(plan)]; return (Number(env[p.env]) > 0 ? Number(env[p.env]) : p.price).toFixed(2); };
export const clip = (s) => String(s || '').trim().slice(0, 24);
export async function readJson(request) { try { return await request.json(); } catch (e) { return null; } }

// ---- Stripe（在线付款：Stripe Checkout，Stripe 自己的付款页；卡、FPX、GrabPay……看 Stripe 后台开了哪些） ----
// 不用 SDK：Cloudflare 上直接 fetch。参数要用 form 格式（a[b][0][c]=x）
const form = (obj, pre, out = new URLSearchParams()) => {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = pre ? pre + '[' + k + ']' : k;
    if (typeof v === 'object') form(v, key, out); else out.append(key, String(v));
  }
  return out;
};
export async function stripe(env, path, params) {
  // STRIPE_API_BASE 只给本地测试用（指到假的 Stripe），平常不用设
  const res = await fetch((env.STRIPE_API_BASE || 'https://api.stripe.com') + '/v1' + path, {
    method: params ? 'POST' : 'GET',
    headers: Object.assign({ Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Stripe-Version': '2025-03-31.basil' }, params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    body: params ? form(params) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) console.log('Stripe', path.split('?')[0], res.status, JSON.stringify(j.error || j).slice(0, 300));
  return { ok: res.ok, status: res.status, j };
}
export const sen = (env, plan) => Math.round(Number(price(env, plan)) * 100);   // Stripe 的金额用"仙"
// 确认 Stripe 这一单真的付了、金额对得上 → 回传 { code, plan } 或 null
export function paidSession(env, s) {
  const code = cleanCode(s && s.metadata && s.metadata.code), plan = planOf(s && s.metadata && s.metadata.plan);
  if (!s || s.object !== 'checkout.session' || s.mode !== 'payment' || s.payment_status !== 'paid' || !code) return null;
  if (String(s.currency).toLowerCase() !== 'myr' || Number(s.amount_total) < sen(env, plan)) return null;
  return { code, plan };
}
// Stripe 送来的 webhook：用 STRIPE_WEBHOOK_SECRET 验签名（不是 Stripe 送的就不理），5 分钟以前的不收
export async function stripeEvent(env, request) {
  const raw = await request.text();
  const head = request.headers.get('stripe-signature') || '';
  const t = (head.match(/(?:^|,)t=(\d+)/) || [])[1];
  const sigs = [...head.matchAll(/(?:^|,)v1=([0-9a-f]+)/g)].map((m) => m[1]);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env.STRIPE_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(t + '.' + raw)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (!sigs.some((v) => same(v, mac))) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}
// 比对密码、签名：每个字都比完，不会因为前面错了就早点回（避免用时间猜）
export function same(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---- 订单码：一张单一个码，一个码只解锁一个模板（第一次用的时候绑上去，之后改不了） ----
// 邀请函、宣布类的模板（一样 RM10；收出席回复名单的 RM49）。跟 templates/*/schema.js 里写 tier: 'invite' 的那几款一致，加新模板要记得改
export const INVITE_TPLS = ['wedding', 'engagement', 'party', 'reveal', 'baby'];
export const tplTier = (tpl) => (INVITE_TPLS.includes(tpl) ? 'invite' : 'link');
// 可以请朋友一起签的模板（RM19 的 group 套餐只给这几款；RM10 的码也能用，只是没有"请朋友来签"的链接）
export const GROUP_TPLS = ['groupcard'];
// 这个码能不能用在这款模板：一个码只固定一款模板；RM10 的码哪一款都可以，RM49（出席名单）只给邀请函，RM19（一起签）只给一起签的卡
export const planFits = (plan, tpl) => { const p = planOf(plan); return p === 'rsvp' ? tplTier(tpl) === 'invite' : p === 'group' ? GROUP_TPLS.includes(tpl) : true; };
export const signKey = () => rand(8, '0123456789abcdefghijklmnopqrstuvwxyz');   // 一起签的卡：签名链接的钥匙
export const okTpl = (tpl) => /^[a-z0-9-]{1,30}$/.test(String(tpl || ''));
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // 去掉容易看错的 I L O 0 1
const rand = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => abc[b % abc.length]).join('');
export const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const showCode = (c) => c.slice(0, 3) + '-' + c.slice(3, 6) + '-' + c.slice(6);
// 订单（ord:）永久保存：一个码就是一个模板。客人的作品就是放上网的网页（page:），输入码时从那里拿回来继续改
export const PAGE_TTL_MS = 365 * 24 * 3600 * 1000;   // 网页放上网 1 年（每次更新重新算）
// 还没付款的码（客人按"存草稿"自己拿到的）：最后一次存草稿后 60 天没动就自动删掉；付了款就永久
export const DRAFT_TTL = 60 * 24 * 3600;
export const isPaid = (o) => o.paid !== false;   // 旧的单、后台直接开的码都算已付款

export async function getOrder(env, code) {
  code = cleanCode(code);
  if (!/^[A-HJ-NP-Z2-9]{9}$/.test(code)) return null;
  return env.PAGES_KV.get('ord:' + code, 'json');
}
export function putOrder(env, o) {
  // metadata：后台列订单时 list 一次就全拿到，不用一张一张读
  return env.PAGES_KV.put('ord:' + o.code, JSON.stringify(o), Object.assign(isPaid(o) ? {} : { expirationTtl: DRAFT_TTL }, {
    metadata: { plan: o.plan, tpl: o.tpl || '', at: o.at, by: o.by, note: String(o.note || '').slice(0, 80), pub: o.pub || 0,
      paid: isPaid(o) ? 1 : 0, names: String(o.names || '').slice(0, 60), drafted: o.drafted || 0, sc: o.showcase ? 1 : 0, src: o.src || '' },
  }));
}
// 客人从哪里来（?ref=tiktok1 之类，shared/ref.js 记的）：只留小写字母、数字、- _
export const cleanSrc = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
export async function newOrder(env, { plan, tpl, by, note, ref, paid, names, src }) {
  plan = planOf(plan);
  let code = rand(9, ABC);
  while (await env.PAGES_KV.get('ord:' + code)) code = rand(9, ABC);
  const o = {
    code, plan, tpl: okTpl(tpl) && planFits(plan, tpl) ? tpl : null, at: Date.now(), by: by || 'shop',
    note: String(note || '').slice(0, 80), ref: ref || null, src: cleanSrc(src) || null, slug: rand(9, '0123456789abcdefghijklmnopqrstuvwxyz'),
    paid: paid !== false, names: String(names || '').slice(0, 60),
  };
  await putOrder(env, o);
  return o;
}
// 确认收到钱：变成已付款（不再自动删掉），客人就可以放上网。店主后台"确认已付款"和 Stripe 付款成功都用这个
// 回传更新好的单；套餐跟模板对不上（RM49 出席名单只给邀请函）就回 null
export async function markPaid(env, o, plan, extra) {
  plan = planOf(plan || o.plan);
  if (o.tpl && !planFits(plan, o.tpl)) return null;
  if (isPaid(o) && o.plan === plan) return o;   // Stripe 可能送两次同一个通知：已经付了就不用再写
  Object.assign(o, extra || {}, { paid: true, plan, paidAt: o.paidAt || Date.now() });
  await putOrder(env, o);
  // 草稿也改成永久（重新写一次，不带到期时间）
  const d = await env.PAGES_KV.getWithMetadata('draft:' + o.code);
  if (d.value) await env.PAGES_KV.put('draft:' + o.code, d.value, { metadata: d.metadata || {} });
  return o;
}
export const publicOrder = (o) => ({ code: showCode(o.code), plan: o.plan, tpl: o.tpl, at: o.at, paid: isPaid(o), showcase: !!o.showcase });

// 编辑器要的整张单：码、模板、网址、到期日、TA 打开了没有、云端存的作品是什么时候的
export async function orderInfo(env, request, o) {
  const kv = env.PAGES_KV;
  const [page, seen, yes, draft, replies] = await Promise.all([
    kv.getWithMetadata('page:' + o.slug, 'stream'), kv.get('seen:' + o.slug), kv.get('yes:' + o.slug),
    kv.getWithMetadata('draft:' + o.code, 'stream'), kv.get('reply:' + o.slug, 'json'),
  ]);
  if (page.value) page.value.cancel();   // 只要 metadata，不读内容
  if (draft.value) draft.value.cancel();
  const base = (env.VIEW_URL || new URL(request.url).origin).replace(/\/+$/, '');
  const at = page.metadata && page.metadata.at;
  return {
    order: publicOrder(o),
    url: page.value ? base + '/' + o.slug : null, until: at ? at + PAGE_TTL_MS : null,
    status: { seen: seen ? Number(seen) : null, yes: yes ? Number(yes) : null },
    project: page.value ? { at: at || null } : null,   // 作品 = 放上网的那一版（有照片、视频）
    draft: draft.value ? { at: (draft.metadata && draft.metadata.at) || null } : null,   // 草稿：只有文字和选项
    replies: Array.isArray(replies) ? replies : [],   // 收到的人回的话（viewer/functions/api/reply.js 存的）
    // 一起签的卡（RM19）：给朋友的签名链接（带钥匙，只有拿到这条链接的人能签）
    sign: o.plan === 'group' && page.value && page.metadata && page.metadata.gk ? base + '/' + o.slug + '?sign=' + page.metadata.gk : null,
  };
}
