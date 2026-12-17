/* =========================================================
   把模板 + 共用文件 + 客人的数据 拼成【一个】HTML 文件
   预览和导出走的是同一条路，所以预览看到的就是导出的
   ========================================================= */
window.JTSBuild = (function () {
  const MARK = '<!-- JTS:DATA -->';
  const cache = new Map();
  function text(url) {
    if (!cache.has(url)) {
      cache.set(url, fetch(url, { cache: 'no-cache' }).then((r) => {
        if (!r.ok) throw new Error(url + ' → ' + r.status);
        return r.text();
      }).catch((e) => { cache.delete(url); throw e; }));
    }
    return cache.get(url);
  }
  const isLocal = (u) => !/^(https?:)?\/\//i.test(u) && !/^data:/i.test(u);

  // <link rel="stylesheet" href="本地"> 和 <script src="本地"> 换成内联的内容；外链（Google 字体）保留
  async function inline(html, base) {
    const re = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>|<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi;
    const out = [];
    let last = 0;
    for (const m of html.matchAll(re)) {
      out.push(html.slice(last, m.index));
      last = m.index + m[0].length;
      const u = m[1] || m[2];
      if (!isLocal(u)) { out.push(m[0]); continue; }
      const body = await text(new URL(u, base).href);
      out.push(m[1]
        ? '<style>\n' + body.replace(/<\/style/gi, '<\\/style') + '\n</style>'
        : '<script>\n' + body.replace(/<\/script/gi, '<\\/script') + '\n</script>');
    }
    out.push(html.slice(last));
    return out.join('');
  }
  // 放进 <script> 里的 JSON：把 < 和两个特殊换行转义，客人写什么都关不掉标签
  const safeJson = (v) => JSON.stringify(v)
    .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

  // 没解锁：中间一个大大的斜"预览版" + 满屏斜字 + 右上角缎带 + 底部提示。
  // 字是深色描白边，深色、浅色的模板上都看得清楚
  // 水印底部那句，每种语言一句（大字：中文写"预览版 / 預覽版"，其他语言都写 PREVIEW）
  const WM_PILL = {
    zh: '解锁后去除水印', 'zh-Hant': '解鎖後去除浮水印', en: 'unlock to remove watermark', es: 'desbloquea para quitar la marca de agua',
    pt: "desbloqueie para tirar a marca-d'água", fr: 'débloquez pour retirer le filigrane', de: 'freischalten, um das Wasserzeichen zu entfernen',
    id: 'buka kunci untuk menghapus watermark', ms: 'buka kunci untuk buang tera air', ja: 'ロック解除で透かしが消えます', ko: '잠금 해제하면 워터마크가 사라져요',
  };
  // ribbonOnly：编辑器里的预览只放右上角缎带；导出的文件才加满屏水印
  function watermark(lang, ribbonOnly) {
    const big = lang === 'zh' ? '预览版' : lang === 'zh-Hant' ? '預覽版' : 'PREVIEW';
    if (ribbonOnly) return '<div class="jts-wm" aria-hidden="true"><div class="jts-wm-ribbon">' + big + '</div></div>' +
      '<style>.jts-wm{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden}' +
      '.jts-wm-ribbon{position:absolute;right:-56px;top:28px;transform:rotate(40deg);background:#e2678a;color:#fff;font:800 14px/1 sans-serif;padding:9px 66px;letter-spacing:.14em;box-shadow:0 4px 14px rgba(0,0,0,.3)}</style>';
    const word = big + ' · SAY OH MY!';
    const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="230" height="96"><text x="8" y="56" font-family="sans-serif" font-size="19" font-weight="800" ' +
      'fill="#3a2a3a" stroke="#ffffff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">' + word + '</text></svg>';
    return '<div class="jts-wm" aria-hidden="true"><div class="jts-wm-tile"></div><div class="jts-wm-big">' + big + '</div>' +
      '<div class="jts-wm-ribbon">' + big + '</div>' +
      '<div class="jts-wm-pill">Say Oh My! · ' + (WM_PILL[lang] || WM_PILL.en) + '</div></div>' +
      '<style>.jts-wm{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden}' +
      '.jts-wm-tile{position:absolute;inset:-60%;transform:rotate(-24deg);opacity:.26;background-image:url("data:image/svg+xml,' + encodeURIComponent(tile) + '")}' +
      '.jts-wm-big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-24deg);white-space:nowrap;font:900 clamp(72px,24vw,190px)/1 sans-serif;letter-spacing:.06em;' +
        'color:rgba(255,255,255,.34);-webkit-text-stroke:2px rgba(42,31,45,.38);text-shadow:0 0 30px rgba(0,0,0,.12)}' +
      '.jts-wm-ribbon{position:absolute;right:-56px;top:28px;transform:rotate(40deg);background:#e2678a;color:#fff;font:800 14px/1 sans-serif;padding:9px 66px;letter-spacing:.14em;box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
      '.jts-wm-pill{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,16,30,.82);color:#fff;font:700 13px/1 sans-serif;padding:9px 16px;border-radius:999px;white-space:nowrap}</style>';
  }

  // opts.licensed：付过钱（解锁码对得上）就不加水印；opts.ribbonOnly：编辑器预览，只加缎带
  async function build(templateId, data, preview, opts) {
    const url = new URL('templates/' + templateId + '/index.html', location.href).href;
    let html = await inline(await text(url), url);
    const at = html.indexOf(MARK);
    if (at < 0) throw new Error('模板里少了 ' + MARK);
    const clean = Object.assign({}, data);
    delete clean.unlock;                          // 解锁码不跟着页面送出去
    // Delivery notes and QR-only text belong to the creator, not the recipient.
    delete clean.delivery;
    const wrap = window.SOMGift ? SOMGift.wrap(data.giftWrap) : null;
    if (wrap && wrap.style !== 'none') clean.giftWrap = wrap;
    else delete clean.giftWrap;
    // 中文、英文以外的语言：把这个语言的翻译表一起放进网页
    await JTS.loadDict(data.lang, 'page');
    const dict = JTS.needsDict(data.lang) && JTS.pageDicts[data.lang];
    const inject = '<script>window.JTS_DATA=' + safeJson(clean) + ';' +
      (dict ? 'window.JTS_DICT=' + safeJson({ [data.lang]: dict }) + ';' : '') +
      (preview ? 'window.JTS_PREVIEW=' + safeJson(preview) + ';' : '') +
      // 编辑器里的预览：定时打开不挡（opts.showLock = 按了"预览倒数"，就挡给你看）
      (opts && opts.editor ? 'window.JTS_EDITOR=true;' : '') + (opts && opts.showLock ? 'window.JTS_SHOWLOCK=true;' : '') +
      (opts && opts.showWrap ? 'window.JTS_SHOWWRAP=true;' : '') + '</script>' +
      (clean.giftWrap ? '<script>\n' + (await text(new URL('shared/gift-presentation.js', location.href).href)).replace(/<\/script/gi, '<\\/script') + '\n</script>' : '');
    html = html.slice(0, at) + inject + html.slice(at + MARK.length);
    // 客人的私人页面，不要被搜索引擎收录
    html = html.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex, nofollow">');
    if (!(opts && opts.licensed)) {
      const end = html.lastIndexOf('</body>');
      const wm = watermark(data.lang, opts && opts.ribbonOnly);
      html = end < 0 ? html + wm : html.slice(0, end) + wm + html.slice(end);
    }
    return html;
  }
  return { build };
})();
