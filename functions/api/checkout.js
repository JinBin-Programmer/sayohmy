/* Stripe 在线付款（Stripe Checkout：Stripe 自己的付款页）
   POST /api/checkout { code, plan? } → 这个码（存草稿拿到的、还没付款）开一张 Stripe 付款单，回 { url }
                                        plan：不写就是这个码原本的（RM10）；邀请函可以写 rsvp（RM49，有出席名单）；一起签的卡可以写 group（RM19）
   GET  /api/checkout?sid=cs_…        → 付完回到编辑器时问一次：直接问 Stripe 付了没有，付了就把码变成已付款，回整张单
   真正算数的是 Stripe 送来的 webhook（stripe-webhook.js）；这里的 GET 只是让客人一回来马上解锁，不用等通知
   付款单 1 小时内有效：客人再按一次"立即付款"就用同一张（ckt:<码>），不会开两张单 */
import { json, readJson, getOrder, isPaid, planOf, planFits, showCode, sen, stripe, paidSession, markPaid, orderInfo } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY || !env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const b = await readJson(request);
  const o = b && await getOrder(env, b.code);
  if (!o) return json({ error: 'not_found' }, 404);
  if (!o.tpl) return json({ error: 'bad_request' }, 400);
  const plan = planOf(b.plan || o.plan);
  if (!planFits(plan, o.tpl)) return json({ error: 'tier' }, 409);
  if (isPaid(o)) return json({ error: 'already_paid' }, 409);

  const kv = env.PAGES_KV, keep = await kv.get('ckt:' + o.code, 'json');
  if (keep && keep.plan === plan && keep.until > Date.now() + 5 * 60 * 1000) return json({ url: keep.url });

  const site = new URL(request.url).origin;
  const back = (q) => site + '/editor?t=' + encodeURIComponent(o.tpl) + q;
  const until = Date.now() + 3600 * 1000;
  const r = await stripe(env, '/checkout/sessions', {
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'myr', unit_amount: sen(env, plan),
      product_data: { name: 'Say Oh My! · ' + o.tpl + (plan === 'rsvp' ? ' + RSVP' : plan === 'group' ? ' + group signing' : ''), description: 'Order code ' + showCode(o.code) } } }],
    client_reference_id: o.code,
    metadata: { code: o.code, plan },
    payment_intent_data: { description: 'Say Oh My! ' + showCode(o.code), metadata: { code: o.code, plan } },
    success_url: back('&paid=stripe&sid={CHECKOUT_SESSION_ID}'),
    cancel_url: back(''),
    locale: 'auto',
    expires_at: Math.floor(until / 1000),
  });
  if (!r.ok || !r.j.url) return json({ error: 'gateway' }, 502);
  await kv.put('ckt:' + o.code, JSON.stringify({ id: r.j.id, url: r.j.url, plan, until }), { expirationTtl: 3600 });
  return json({ url: r.j.url });
}

export async function onRequestGet({ request, env }) {
  if (!env.STRIPE_SECRET_KEY || !env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const sid = new URL(request.url).searchParams.get('sid') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) return json({ error: 'bad_request' }, 400);
  const r = await stripe(env, '/checkout/sessions/' + sid);
  if (r.status === 404) return json({ error: 'not_found' }, 404);
  if (!r.ok) return json({ error: 'gateway' }, 502);
  const p = paidSession(env, r.j);
  if (!p) return json({ pay: r.j.status === 'expired' ? 'failed' : 'pending' });
  const o = await getOrder(env, p.code);
  if (!o) return json({ error: 'not_found' }, 404);
  const done = await markPaid(env, o, p.plan, { by: o.by === 'draft' ? 'stripe' : o.by, ref: r.j.id });
  if (!done) return json({ error: 'tier' }, 409);
  await env.PAGES_KV.delete('ckt:' + o.code);
  return json(Object.assign(await orderInfo(env, request, done), { pay: 'paid' }));
}
