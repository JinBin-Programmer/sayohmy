/* =========================================================
   客人的网页：https://sayohmy-for-you.pages.dev/xxxxxxxxx
   放在另一个网址（另一个 Cloudflare 项目），跟编辑器不同源：
   客人的网页就碰不到编辑器里别人的草稿和付款资料，视频也照常能放。
   网页存在 KV 里（通常压缩过），由主网站的 /api/publish 写进去。
   ========================================================= */
const GONE = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Say Oh My!</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#faf6f1;color:#2a1f2d;text-align:center;padding:24px">
<div><div style="font-size:48px">🍡</div><h1 style="font-size:20px">这个网页不存在或已经过期了</h1><p style="color:#7a6a74">This page doesn't exist or has expired.</p>
<p><a href="/" style="color:#e2678a">Say Oh My!</a></p></div></body></html>`;

export async function onRequestGet({ params, env, next }) {
  const slug = String(params.slug || '');
  if (!/^[0-9a-z]{9}$/.test(slug)) return next();   // og.png、robots.txt 之类的静态文件
  const r = env.PAGES_KV ? await env.PAGES_KV.getWithMetadata('page:' + slug, 'arrayBuffer') : null;
  const body = r && r.value;
  if (!body) return new Response(GONE, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' } });
  const headers = {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'private, max-age=60',
    'x-robots-tag': 'noindex, nofollow',
    'referrer-policy': 'no-referrer',
  };
  // 通常是 gzip 过的（编辑器压好才上传），直接送出去；旧浏览器不能压的就是原文（metadata.gz = false）
  if (!r.metadata || r.metadata.gz !== false) headers['content-encoding'] = 'gzip';
  return new Response(body, { encodeBody: 'manual', headers });
}
