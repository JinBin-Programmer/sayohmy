/* 客人从哪里来：每个帖子用自己的链接（sayohmy.com/?ref=tiktok1），没带 ref 就看是从哪个网站点进来的。
   记在这台手机 30 天（以最后一次带 ref 的为准），存草稿 / 买套装开码时跟着订单存下来（订单的 src），后台就看得到哪个平台卖得好。
   购买页（index.html）和编辑器（editor.html）都会载入；用 JTS_REF() 拿 */
(function () {
  const KEY = 'jts-ref', DAYS = 30;
  const clean = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  // 常见的地方给个好认的名字；其他网站用网址的主名（例：lowyat.net → lowyat）
  const SITES = [[/tiktok/, 'tiktok'], [/instagram/, 'instagram'], [/facebook|fb\.(com|me)$/, 'facebook'], [/xiaohongshu|xhslink/, 'xhs'], [/threads\.(net|com)$/, 'threads'],
    [/(^|\.)google\./, 'google'], [/shopee/, 'shopee'], [/youtube|youtu\.be/, 'youtube'], [/whatsapp|wa\.me$/, 'whatsapp'], [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'], [/^for\.sayohmy|sayohmy-for-you/, 'page']];
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!saved || !saved.src || Date.now() - (saved.at || 0) > DAYS * 864e5) saved = null;
  const q = clean(new URLSearchParams(location.search).get('ref'));
  let host = '';
  try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
  const site = host && host !== location.hostname.replace(/^www\./, '') ? ((SITES.find(([re]) => re.test(host)) || [])[1] || clean(host.split('.').slice(-2, -1)[0])) : '';
  const src = q || (!saved && site) || '';
  if (src) {
    saved = { src, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }
  window.JTS_REF = () => (saved && saved.src) || '';
})();
