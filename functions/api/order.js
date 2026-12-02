/* POST /api/order { code }              → 这张单：模板、网址、到期日、TA 打开了没有、云端作品的时间
   POST /api/order { code, bind: 模板 }  → 码还没用过：绑到这个模板（一个码只能绑一次）
   POST /api/order { code, showcase: true/false } → 客人同意（或取消）让我们把网页当作品展示（名字会遮住）
   码就是钥匙：知道码的人就能看、改这张单的作品，所以码够长（9 个字，猜不到）。 */
import { json, readJson, getOrder, putOrder, orderInfo, okTpl, planFits, publicOrder, isPaid } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const b = await readJson(request) || {};
  const o = await getOrder(env, b.code);
  if (!o) return json({ error: 'not_found' }, 404);
  if (b.bind && !o.tpl) {
    if (!okTpl(b.bind)) return json({ error: 'bad_request' }, 400);
    // 出席名单（RM49）的码只能用在邀请函；其他的码哪一款都可以（绑上以后就固定那一款）
    if (!planFits(o.plan, b.bind)) return json({ error: 'tier', order: publicOrder(o) }, 409);
    o.tpl = b.bind; o.bound = Date.now();
    await putOrder(env, o);
  }
  if (typeof b.showcase === 'boolean' && isPaid(o) && b.showcase !== !!o.showcase) {
    o.showcase = b.showcase; o.showcaseAt = Date.now();
    await putOrder(env, o);
  }
  return json(await orderInfo(env, request, o));
}
