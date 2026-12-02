/* POST /api/stripe-webhook ← Stripe 送来的通知（在 Stripe 后台 Webhooks 加这个网址，选 checkout.session.completed、checkout.session.async_payment_succeeded）
   付款成功 → 那个码变成已付款（跟店主后台按"确认已付款"一样），客人的编辑器 30 秒内自己解锁
   签名不对就不理（STRIPE_WEBHOOK_SECRET）；同一个通知送两次也没关系 */
import { json, getOrder, stripeEvent, paidSession, markPaid, bundleCodes } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const ev = await stripeEvent(env, request);
  if (!ev) return json({ error: 'bad_signature' }, 400);
  if (ev.type !== 'checkout.session.completed' && ev.type !== 'checkout.session.async_payment_succeeded') return json({ ok: true });
  const s = ev.data && ev.data.object;
  // 套装：开那几个码（客人回到网站时也会开，同一张单只开一次）
  if (s && s.metadata && s.metadata.bundle) { await bundleCodes(env, s); return json({ ok: true, bundle: true }); }
  const p = paidSession(env, s);
  if (!p) return json({ ok: true, skipped: 'unpaid' });   // FPX 之类还在等银行：等 async_payment_succeeded
  const o = await getOrder(env, p.code);
  if (!o) { console.log('Stripe paid but no order', p.code, s.id); return json({ ok: true, skipped: 'no_order' }); }
  const done = await markPaid(env, o, p.plan, { by: o.by === 'draft' ? 'stripe' : o.by, ref: s.id });
  if (!done) console.log('Stripe paid but plan does not fit', p.code, p.plan, o.tpl);
  await env.PAGES_KV.delete('ckt:' + o.code);
  return json({ ok: true });
}
