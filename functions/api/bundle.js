/* 套装（3 个码 RM25）：一次买几个码，还没绑模板，自己用或送人
   POST /api/bundle { kind: 'bundle3', src? }  → 开一张 Stripe 付款单，回 { url }
   GET  /api/bundle?sid=cs_…            → 付好了就开码（同一张单只开一次），回 { codes: ['ABC-DEF-GHJ', …] }
   Stripe 的 webhook 也会开（客人付完没回到网站也不怕），两边用同一个 bdl:<付款单> 记录 */
import { json, readJson, stripe, BUNDLES, bundlePrice, bundleCodes, cleanSrc } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY || !env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const b = await readJson(request) || {};
  const k = BUNDLES[b.kind] ? b.kind : 'bundle3', n = BUNDLES[k].n;
  const site = new URL(request.url).origin;
  const r = await stripe(env, '/checkout/sessions', {
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'myr', unit_amount: Math.round(Number(bundlePrice(env, k)) * 100),
      product_data: { name: 'Say Oh My! · ' + n + ' pages', description: n + ' order codes: one page each, use them yourself or give them as gifts' } } }],
    metadata: { bundle: k, src: cleanSrc(b.src) },   // src：客人从哪里来，开码时记在每个码上
    payment_intent_data: { description: 'Say Oh My! bundle ' + n, metadata: { bundle: k } },
    success_url: site + '/codes?sid={CHECKOUT_SESSION_ID}',
    cancel_url: site + '/#pricing',
    locale: 'auto',
  });
  if (!r.ok || !r.j.url) return json({ error: 'gateway' }, 502);
  return json({ url: r.j.url });
}

export async function onRequestGet({ request, env }) {
  if (!env.STRIPE_SECRET_KEY || !env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const sid = new URL(request.url).searchParams.get('sid') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) return json({ error: 'bad_request' }, 400);
  const r = await stripe(env, '/checkout/sessions/' + sid);
  if (r.status === 404) return json({ error: 'not_found' }, 404);
  if (!r.ok) return json({ error: 'gateway' }, 502);
  if (!r.j.metadata || !r.j.metadata.bundle) return json({ error: 'bad_request' }, 400);
  if (r.j.payment_status !== 'paid') return json({ pay: r.j.status === 'expired' ? 'failed' : 'pending' });
  const codes = await bundleCodes(env, r.j);
  if (!codes) return json({ error: 'mismatch' }, 409);
  return json({ pay: 'paid', codes });
}
