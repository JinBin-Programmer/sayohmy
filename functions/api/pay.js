/* GET /api/pay → 在线付款（Stripe）开了没有、订单码能不能用、各套餐多少钱、客人网页的网址（编辑器开场时问一次）
   付款本身：先存草稿拿码，再 POST /api/checkout { code } 开 Stripe 付款页
   plan：link（一般网页）/ invite（邀请函、宣布）/ rsvp（邀请函 + 出席回复）/ group（一起签的卡） */
import { json, price, PLANS, BUNDLES, bundlePrice } from '../../lib/server.js';

export function onRequestGet({ env }) {
  const prices = Object.fromEntries(Object.keys(PLANS).map((p) => [p, price(env, p)]).concat(Object.keys(BUNDLES).map((k) => [k, bundlePrice(env, k)])));
  return json({
    enabled: !!(env.STRIPE_SECRET_KEY && env.PAGES_KV), orders: !!env.PAGES_KV, price: prices.link, prices,
    mode: /^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY || '') ? 'live' : 'test',
    view: (env.VIEW_URL || '').replace(/\/+$/, ''),
  });
}
