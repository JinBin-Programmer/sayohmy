/* 客人的作品：只存"放上网"的那个网页（page:<slug>），不另外存编辑中的草稿，省一半空间
   GET /api/project?c=码 → 放上网的那个网页（HTML，通常 gzip 过）。网页里的 window.JTS_DATA 就是完整的作品
   （文字、照片、视频、音乐、外观），编辑器自己从里面拿出来（服务器不解压、不解析，免费方案的 CPU 很少）
   还没放上网 → 404 no_project：作品只在客人那台机器上 */
import { json, getOrder } from '../../lib/server.js';

export async function onRequestGet({ request, env }) {
  if (!env.PAGES_KV) return json({ error: 'not_configured' }, 503);
  const o = await getOrder(env, new URL(request.url).searchParams.get('c'));
  if (!o) return json({ error: 'not_found' }, 404);
  const r = await env.PAGES_KV.getWithMetadata('page:' + o.slug, 'arrayBuffer');
  if (!r.value) return json({ error: 'no_project' }, 404);
  const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' };
  if (r.metadata && r.metadata.gz) headers['content-encoding'] = 'gzip';
  return new Response(r.value, { encodeBody: 'manual', headers });
}
