/* POST /api/guests { code } → 这张邀请函收到的出席回复
   回复是客人网页上的 /api/rsvp 存的（rsvp:<网址码>:<回复编号>，内容在 metadata 里，list 一次就全拿到） */
import { json, readJson, getOrder } from '../../lib/server.js';

export async function onRequestPost({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const o = await getOrder(env, (await readJson(request) || {}).code);
  if (!o) return json({ error: 'not_found' }, 404);
  if (o.plan !== 'rsvp') return json({ guests: [] });
  const out = [];
  let cursor;
  do {
    const r = await env.PAGES_KV.list({ prefix: 'rsvp:' + o.slug + ':', cursor });
    for (const k of r.keys) if (k.metadata) out.push(k.metadata);
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && out.length < 5000);
  out.sort((a, c) => (a.t || 0) - (c.t || 0));
  return json({ guests: out });
}
