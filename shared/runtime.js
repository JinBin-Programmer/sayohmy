/* =========================================================
   Say Oh My!（JIN TECH SOLUTION）· 每个模板共用的小工具
   - 读编辑器塞进来的数据（window.JTS_DATA），没有就用模板的默认值
   - 中 / 英文切换、文字转义、简单排版（*重点* 和换行）
   - 背景音乐：要等对方碰一下屏幕才放（浏览器规定）
   导出时这个文件会整个内联进 HTML 里
   ========================================================= */
(function () {
  const JTS = window.JTS = window.JTS || {};
  JTS.schemas = JTS.schemas || {};
  JTS.register = (schema) => { JTS.schemas[schema.id] = schema; JTS.schema = schema; };

  // ---- 语言 ----
  // 中文、英文直接写在模板里（{ zh, en }）；其他语言用翻译表 i18n/<语言>.page.js / .ui.js，
  // 以英文原文当索引：翻译表没有的句子就显示英文（繁体没有的显示简体）。
  // base：排版用哪一套（中日韩字距 / 西文斜体），模板 CSS 里的 :root[data-lang="en"] 看的是它
  JTS.LANGS = [
    { id: 'zh', name: '简体中文', base: 'zh', html: 'zh-CN' },
    { id: 'zh-Hant', name: '繁體中文', base: 'zh', html: 'zh-Hant' },
    { id: 'en', name: 'English', base: 'en', html: 'en' },
    { id: 'es', name: 'Español', base: 'en', html: 'es' },
    { id: 'pt', name: 'Português', base: 'en', html: 'pt' },
    { id: 'fr', name: 'Français', base: 'en', html: 'fr' },
    { id: 'de', name: 'Deutsch', base: 'en', html: 'de' },
    { id: 'id', name: 'Bahasa Indonesia', base: 'en', html: 'id' },
    { id: 'ms', name: 'Bahasa Melayu', base: 'en', html: 'ms' },
    { id: 'ja', name: '日本語', base: 'zh', html: 'ja' },
    { id: 'ko', name: '한국어', base: 'zh', html: 'ko' },
  ];
  const LANG_IDS = JTS.LANGS.map((l) => l.id);
  JTS.langOk = (l) => (LANG_IDS.includes(l) ? l : null);
  JTS.langInfo = (l) => JTS.LANGS.find((x) => x.id === l) || JTS.LANGS[0];
  JTS.needsDict = (l) => l !== 'zh' && l !== 'en';
  // 浏览器的语言 → 我们有的语言（zh-TW / zh-HK → 繁体，其他 zh → 简体）
  JTS.guessLang = () => {
    for (const raw of (navigator.languages || [navigator.language || 'en'])) {
      const l = String(raw).toLowerCase();
      if (/^zh-(tw|hk|mo|hant)/.test(l)) return 'zh-Hant';
      const two = l.slice(0, 2);
      if (two === 'zh') return 'zh';
      if (two === 'in') return 'id';
      if (LANG_IDS.includes(two)) return two;
    }
    return 'en';
  };
  JTS.dicts = JTS.dicts || {};
  JTS.pageDicts = JTS.pageDicts || {};     // 只有网页本身要用的（导出时塞进网页）
  JTS.addDict = (lang, d, kind) => {
    JTS.dicts[lang] = Object.assign(JTS.dicts[lang] || {}, d);
    if (kind === 'page') JTS.pageDicts[lang] = Object.assign(JTS.pageDicts[lang] || {}, d);
  };
  // 购买页、编辑器用：载入 i18n/<语言>.<ui|page>.js（中文、英文不用载）
  const loading = {};
  JTS.loadDict = (lang, kind, base) => {
    if (!JTS.needsDict(lang)) return Promise.resolve();
    const key = lang + '.' + kind;
    return loading[key] || (loading[key] = new Promise((res) => {
      const sc = document.createElement('script');
      sc.src = (base || '') + 'i18n/' + key + '.js';
      sc.onload = res; sc.onerror = () => { delete loading[key]; res(); };
      document.head.appendChild(sc);
    }));
  };
  // 一句英文 → 那个语言（没有就原样）
  const trS = (en, lang) => { const d = JTS.dicts[lang]; return d && typeof en === 'string' && d[en] !== undefined && d[en] !== '' ? d[en] : en; };
  const trAll = (v, lang) => (typeof v === 'string' ? trS(v, lang) : Array.isArray(v) ? v.map((x) => trAll(x, lang))
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trAll(x, lang)])) : v);
  JTS.tr = trAll;
  // 有没有翻译（繁体没翻到的，回头用简体）
  const hasTr = (en, lang) => { const d = JTS.dicts[lang]; return !!(d && typeof en === 'string' && d[en]); };
  JTS.pick = (zh, en, lang) => {
    if (lang === 'zh' || lang == null) return zh !== undefined ? zh : en;
    if (lang === 'en' || en === undefined) return en !== undefined ? en : zh;
    if (Array.isArray(en)) return en.map((x, i) => JTS.pick(Array.isArray(zh) ? zh[i] : undefined, x, lang));
    if (en && typeof en === 'object') { const o = {}; for (const k in en) o[k] = JTS.pick(zh && typeof zh === 'object' ? zh[k] : undefined, en[k], lang); return o; }
    if (lang === 'zh-Hant' && zh !== undefined && typeof en === 'string' && !hasTr(en, lang)) return zh;
    return trS(en, lang);
  };

  // ---- 默认值里的 { zh, en } 按语言挑；{ she, he, they } 按收到的人怎么称呼挑 ----
  const only = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) &&
    Object.keys(v).length > 0 && Object.keys(v).every((k) => keys.includes(k));
  function resolve(v, lang, them) {
    if (only(v, LANG_IDS)) return resolve(v[lang] !== undefined ? v[lang] : JTS.pick(v.zh, v.en, lang), lang, them);
    if (only(v, ['she', 'he', 'they'])) return resolve(v[them] !== undefined ? v[them] : v.they, lang, them);
    if (Array.isArray(v)) return v.map((x) => resolve(x, lang, them));
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = resolve(v[k], lang, them); return o; }
    return v;
  }
  JTS.resolve = resolve;
  const emptyOf = (f) => (f.type === 'list' || f.type === 'lines' ? [] : '');
  JTS.defaults = (schema, lang, them) => {
    const out = {};
    for (const f of schema.fields) out[f.key] = resolve(f.default !== undefined ? f.default : emptyOf(f), lang, them);
    return out;
  };

  // ---- 每个模板都有的三格：送的人、收到的人、怎么称呼收到的人 ----
  // 字段名还是 boy / girl（解锁码、付款签名都绑着这两个名字），意思是：boy = 送的人，girl = 收到的人
  JTS.couple = (step) => [
    { key: 'boy', step, type: 'text', max: 12, label: { zh: '你的名字', en: 'Your name' }, default: { zh: '阿明', en: 'Ben' } },
    { key: 'girl', step, type: 'text', max: 12, label: { zh: 'TA 的名字（收到的人）', en: 'Their name (who it is for)' }, default: { zh: '小雨', en: 'Amy' } },
    { key: 'them', step, type: 'select', label: { zh: '怎么称呼 TA（只影响少数几句）', en: 'How to refer to them (only a few lines)' }, default: 'they',
      options: [
        { v: 'they', label: { zh: '不指定（TA）', en: 'Not specified (they)' } },
        { v: 'she', label: { zh: '她', en: 'She' } },
        { v: 'he', label: { zh: '他', en: 'He' } },
      ] },
  ];
  // ---- 外观：配色、空中飘的小东西（每个模板都有，放在编辑器的"外观"那组） ----
  // 模板自己的选项（蛋糕口味、气球形状……）也用 type: 'choice'；选好的值挂在 <html data-键="值"> 上，
  // 模板 CSS 直接写 :root[data-cake="choco"] 就行；选项带 vars 的，会把那些 CSS 变量盖到 :root 上
  JTS.DECO = [
    { v: 'none', icon: '—', label: { zh: '不要', en: 'None' } },
    { v: 'hearts', icon: '💗', label: { zh: '爱心', en: 'Hearts' } },
    { v: 'stars', icon: '⭐', label: { zh: '星星', en: 'Stars' } },
    { v: 'sparkles', icon: '✨', label: { zh: '闪光', en: 'Sparkles' } },
    { v: 'petals', icon: '🌸', label: { zh: '花瓣', en: 'Petals' } },
    { v: 'snow', icon: '❄️', label: { zh: '雪花', en: 'Snow' } },
    { v: 'bubbles', icon: '🫧', label: { zh: '泡泡', en: 'Bubbles' } },
    { v: 'confetti', icon: '🎊', label: { zh: '彩纸', en: 'Confetti' } },
    { v: 'fireflies', icon: '🌟', label: { zh: '萤火虫', en: 'Fireflies' } },
  ];
  JTS.look = (themes, deco) => [
    ...(themes ? [{ key: 'theme', step: 'look', type: 'choice', label: { zh: '配色', en: 'Colour theme' }, default: themes[0].v, options: themes }] : []),
    { key: 'deco', step: 'look', type: 'choice', label: { zh: '空中飘着', en: 'Floating in the air' }, default: deco || 'none', options: JTS.DECO },
  ];
  function applyLook(s, F) {
    const root = document.documentElement;
    for (const f of s.fields) {
      if (f.type !== 'choice') continue;
      let o = f.options.find((x) => x.v === F[f.key]);
      if (!o) { o = f.options.find((x) => x.v === f.default) || f.options[0]; F[f.key] = o.v; }
      root.setAttribute('data-' + f.key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), o.v);
      if (o.vars) for (const k in o.vars) root.style.setProperty(k, o.vars[k]);
    }
    if (F.deco && F.deco !== 'none') deco(F.deco);
  }
  // 空中飘的：一层不挡手指的 DOM，CSS 动画（在 runtime.css）
  function deco(kind) {
    if (JTS.reduce || !JTS.DECO.some((d) => d.v === kind)) return;
    const box = document.createElement('div');
    box.className = 'jts-deco jts-deco-' + kind; box.setAttribute('aria-hidden', 'true');
    const GLYPH = { hearts: '♥︎', stars: '★︎', sparkles: '✦︎' };
    const n = { stars: 24, sparkles: 18, fireflies: 16, snow: 26, confetti: 22 }[kind] || 15;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const CONF = ['#ff7aa2', '#ffd166', '#7bdff2', '#b9a3ff', '#9be29b'];
    let html = '';
    for (let i = 0; i < n; i++) {
      const d = kind === 'stars' || kind === 'sparkles' ? rnd(2, 4.5) : kind === 'fireflies' ? rnd(6, 11) : kind === 'snow' ? rnd(9, 16) : rnd(10, 18);
      const st = '--l:' + rnd(0, 100).toFixed(1) + '%;--t:' + rnd(2, 96).toFixed(1) + '%;--d:' + d.toFixed(1) + 's;--delay:-' + rnd(0, d).toFixed(1) +
        's;--x:' + rnd(-14, 14).toFixed(1) + 'vw;--r:' + rnd(-540, 540).toFixed(0) + 'deg;--s:' + rnd(0.7, 1.35).toFixed(2) +
        (kind === 'confetti' ? ';--c:' + CONF[i % CONF.length] : '');
      html += '<i style="' + st + '">' + (GLYPH[kind] || '') + '</i>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);
  }

  // ---- 不是"两个人之间"的模板（邀请函、宣布……）：还是用 boy / girl 两格当"主名字"（解锁码、付款都绑这两格），
  // 只是换个说法，比如"新郎 / 新娘""爸爸 / 妈妈""主办人 / 活动名"。没有"怎么称呼 TA"那格
  JTS.names = (step, a, b) => [
    Object.assign({ key: 'boy', step, type: 'text', max: 24 }, a),
    Object.assign({ key: 'girl', step, type: 'text', max: 24 }, b),
  ];

  // 旧草稿：以前是"男生名字 / 女生名字 + 谁送给谁"，换成"送的人 / 收到的人 + 称呼"
  JTS.migrate = (f) => {
    if (!f || !('sender' in f)) return f;
    if (f.sender === 'girl') {
      for (const [a, b] of [['boy', 'girl'], ['boyCity', 'girlCity'], ['boyZone', 'girlZone']]) if (a in f || b in f) { const x = f[a]; f[a] = f[b]; f[b] = x; }
    }
    if (!f.them) f.them = f.sender === 'girl' ? 'he' : 'she';
    delete f.sender;
    return f;
  };

  // 网页用哪种语言：编辑器给的 > 网址 ?lang= > 中文
  function pageLang() {
    const d = window.JTS_DATA || {};
    return JTS.langOk(d.lang) || JTS.langOk(new URLSearchParams(location.search).get('lang')) || 'zh';
  }
  // 翻译表：导出的网页由编辑器塞进 window.JTS_DICT；样品页（?lang=es）在这里马上载入
  if (window.JTS_DICT) for (const k in window.JTS_DICT) JTS.addDict(k, window.JTS_DICT[k]);
  (function () {
    const l = pageLang(), me = document.currentScript;
    if (!JTS.needsDict(l) || JTS.dicts[l] || window.JTS_DATA || !me || !me.src) return;
    // 模板后面的脚本要等它载完才跑，所以用 document.write（只有样品页会走到这里）
    document.write('<script src="' + new URL('../i18n/' + l + '.page.js', me.src).href + '"><\/script>');
  })();

  // ---- 模板一开始调用：拿到最终要显示的字段 ----
  JTS.preview = window.JTS_PREVIEW || null;     // 编辑器预览：{ step: 'ask' } 之类
  // 购买页上的样品：网址可以带 ?step=cake 直接跳到某一步、?cake=chocolate 这种"外观选项"（只认 choice 类的字段）
  const demoQ = !window.JTS_DATA ? new URLSearchParams(location.search) : null;
  if (demoQ && !JTS.preview && /^[a-z]{1,20}$/.test(demoQ.get('step') || '')) JTS.preview = { step: demoQ.get('step'), demo: true };
  JTS.load = () => {
    const s = JTS.schema, d = window.JTS_DATA || {};
    const locale = pageLang();
    JTS.locale = locale;                              // 真正的语言：zh / en / es / ja …
    JTS.lang = JTS.langInfo(locale).base;             // 排版：zh 或 en（旧模板代码都看这个）
    const raw = JTS.migrate(Object.assign({}, d.fields || {}));
    if (demoQ) for (const f of s.fields) { const v = demoQ.get(f.key); if (f.type === 'choice' && v && f.options.some((o) => o.v === v)) raw[f.key] = v; }
    const them = ['she', 'he', 'they'].includes(raw.them) ? raw.them : 'they';
    const F = JTS.fields = Object.assign(JTS.defaults(s, locale, them), raw);
    // to = 收到的人，from = 送的人
    F.them = them;
    F.to = F.girl;
    F.from = F.boy;
    JTS.vars = { to: F.to, from: F.from, boy: F.boy, girl: F.girl, role: F.role || '' };
    JTS.musicCfg = d.music || { mode: s.music || 'none' };
    JTS.credit = d.credit !== false;   // 网页最后那个"用 Say Oh My! 做的"小链接，送的人在编辑器可以关掉
    document.documentElement.lang = JTS.langInfo(locale).html || locale;
    document.documentElement.dataset.lang = JTS.lang;
    applyLook(s, F);
    applyFont(d.font);
    if (!window.JTS_DATA) demoRibbon();   // 没经过编辑器 = 购买页上的样品
    if (d.voice && /^data:audio\//.test(d.voice.src || '')) voiceButton(d.voice, F);
    // 定时打开：还没到时间就先挡一层倒数（编辑器的预览不挡，除非按了"预览倒数"）
    const openAt = Number(d.openAt) || 0;
    // New optional envelope integrates with the same opening-time countdown.
    // Group signing links and normal editor step previews must stay unobstructed.
    const gift = window.SOMGift && SOMGift.presentation(d, { editor: !!window.JTS_EDITOR, preview: !!JTS.preview, sign: !!JTS.signKey, showWrap: !!window.JTS_SHOWWRAP, showLock: !!window.JTS_SHOWLOCK });
    if (gift) SOMGift.mount({ ...gift, lang:locale, fields:F, JTS });
    else if (openAt && (window.JTS_SHOWLOCK || (!window.JTS_EDITOR && !JTS.preview && !JTS.signKey && Date.now() < openAt))) lockUntil(window.JTS_SHOWLOCK ? Math.max(openAt, Date.now() + 9e6) : openAt, F);
    return F;
  };
  // ---- 语音留言：左下角一个按钮，点了播放送的人录的声音（播的时候背景音乐先停） ----
  function voiceButton(v, F) {
    const box = document.createElement('div');
    box.className = 'jts-voice';
    const sec = Math.max(1, Math.round(v.sec || 0)), len = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    box.innerHTML = '<style>.jts-voice{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147480000;font-family:ui-rounded,system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}' +
      '.jts-voice button{display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:10px 16px 10px 10px;font:700 14px/1 inherit;background:#fff;color:#3a1d42;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}' +
      '.jts-voice i{width:30px;height:30px;border-radius:50%;background:#cc2f68;color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px}' +
      '.jts-voice.on i{animation:jtsV 1s ease-in-out infinite}@keyframes jtsV{50%{transform:scale(1.15)}}@media (prefers-reduced-motion:reduce){.jts-voice.on i{animation:none}}</style>' +
      '<button type="button"><i>▶</i><span></span></button>';
    const btn = box.querySelector('button'), icon = box.querySelector('i'), label = box.querySelector('span');
    label.textContent = JTS.Lf('{from} 的语音 · {len}', "{from}'s voice · {len}", { from: F.from, len });
    btn.setAttribute('aria-label', label.textContent);
    let audio = null;
    const set = (on) => { box.classList.toggle('on', on); icon.textContent = on ? '❚❚' : '▶'; if (JTS.music) JTS.music.duck(on); };
    btn.addEventListener('click', () => {
      if (!audio) { audio = new Audio(v.src); audio.addEventListener('ended', () => set(false)); audio.addEventListener('pause', () => set(false)); audio.addEventListener('play', () => set(true)); }
      if (audio.paused) audio.play().catch(() => {}); else audio.pause();
    });
    const mount = () => document.body.appendChild(box);
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  }
  // ---- 定时打开：全屏倒数，时间到了放一下彩带，按"打开"才拿掉 ----
  function lockUntil(openAt, F) {
    const box = document.createElement('div');
    box.className = 'jts-lock';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    const when = new Date(openAt).toLocaleString(JTS.langInfo(JTS.locale).html || JTS.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const u = (zh, en) => '<span>' + JTS.esc(JTS.L(zh, en)) + '</span>';
    box.innerHTML = '<style>.jts-lock{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:24px;text-align:center;color:#fff;' +
      'background:radial-gradient(120% 90% at 50% 15%,#4a2357,#1c1222);font-family:ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif}' +
      '.jts-lock .jl-gift{width:92px;height:92px;margin:0 auto 18px;animation:jtsBob 2.4s ease-in-out infinite}' +
      '@keyframes jtsBob{50%{transform:translateY(-8px) rotate(-3deg)}}' +
      '.jts-lock h2{font-family:inherit;color:#fff;margin:0 0 4px;font-size:clamp(24px,7vw,34px);line-height:1.2}.jts-lock p{margin:0;opacity:.88;font-size:16px;color:#fff;letter-spacing:0}' +
      '.jts-lock .jl-cd{display:flex;gap:10px;justify-content:center;margin:26px 0 14px}' +
      '.jts-lock .jl-cd div{min-width:64px;padding:12px 8px;border-radius:16px;background:rgba(255,255,255,.12)}' +
      '.jts-lock .jl-cd b{display:block;font-size:30px;font-variant-numeric:tabular-nums;line-height:1.1}.jts-lock .jl-cd span{font-size:12px;opacity:.8}' +
      '.jts-lock button{margin-top:22px;font:inherit;font-weight:800;font-size:18px;color:#3a1d42;background:#ffd166;border:0;border-radius:999px;padding:14px 30px;cursor:pointer;animation:jtsPulse 1.4s ease-in-out infinite}' +
      '@keyframes jtsPulse{50%{transform:scale(1.06)}}@media (prefers-reduced-motion:reduce){.jts-lock .jl-gift,.jts-lock button{animation:none}}</style>' +
      '<div><svg class="jl-gift" viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="26" width="48" height="32" rx="5" fill="#ff7aa8"/><rect x="5" y="18" width="54" height="12" rx="4" fill="#ff9ec0"/>' +
      '<rect x="29" y="18" width="6" height="40" fill="#ffd166"/><path d="M32 18c-6-10-18-10-16-2 2 5 12 3 16 2zm0 0c6-10 18-10 16-2-2 5-12 3-16 2z" fill="#ffd166"/></svg>' +
      '<h2></h2><p class="jl-sub"></p><div class="jl-cd" aria-hidden="true"><div><b>0</b>' + u('天', 'days') + '</div><div><b>00</b>' + u('时', 'hrs') + '</div><div><b>00</b>' + u('分', 'min') + '</div><div><b>00</b>' + u('秒', 'sec') + '</div></div>' +
      '<p class="jl-when"></p><button type="button" hidden></button></div>';
    box.querySelector('h2').textContent = JTS.L('有一个惊喜在等你', 'A surprise is waiting for you');
    box.querySelector('.jl-sub').textContent = JTS.Lf('给 {to} ♥', 'For {to} ♥', { to: F.to });
    box.querySelector('.jl-when').textContent = JTS.Lf('{when} 打开', 'Opens {when}', { when });
    const btn = box.querySelector('button');
    btn.textContent = JTS.L('打开惊喜', 'Open your surprise');
    const nums = box.querySelectorAll('.jl-cd b');
    document.documentElement.style.overflow = 'hidden';
    const mount = () => document.body.appendChild(box);
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
    let t = 0;
    const pad = (n) => String(n).padStart(2, '0');
    function tick() {
      const left = Math.max(0, openAt - Date.now()), sec = Math.floor(left / 1000);
      nums[0].textContent = Math.floor(sec / 86400); nums[1].textContent = pad(Math.floor(sec / 3600) % 24); nums[2].textContent = pad(Math.floor(sec / 60) % 60); nums[3].textContent = pad(sec % 60);
      nums[0].parentNode.hidden = sec < 86400;
      if (left > 0 || window.JTS_SHOWLOCK) return;
      clearInterval(t);
      box.querySelector('.jl-when').textContent = JTS.L('时间到了！', "It's time!");
      btn.hidden = false;
      if (JTS.fx && !JTS.reduce) JTS.fx.rain({ ms: 2400, rate: 4 });
    }
    tick(); t = setInterval(tick, 1000);
    btn.addEventListener('click', () => { box.remove(); document.documentElement.style.overflow = ''; });
  }
  // ---- 字体：客人在编辑器里选（data.font），整页的字都换成这一款；没选就用模板自己的 ----
  // 每一款都配一个中文字体（英文字体没有中文字）。css = Google Fonts 的 family 参数
  JTS.FONTS = {
    hand: { css: 'Caveat:wght@500;700&family=Long+Cang', stack: '"Caveat", "Long Cang", cursive' },
    script: { css: 'Dancing+Script:wght@500;700&family=Ma+Shan+Zheng', stack: '"Dancing Script", "Ma Shan Zheng", cursive' },
    serif: { css: 'Playfair+Display:ital,wght@0,500;0,700;1,500&family=Noto+Serif+SC:wght@400;700', stack: '"Playfair Display", "Noto Serif SC", serif' },
    elegant: { css: 'Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=ZCOOL+XiaoWei', stack: '"Cormorant Garamond", "ZCOOL XiaoWei", serif' },
    clean: { css: 'Poppins:wght@400;600;700&family=Noto+Sans+SC:wght@400;700', stack: '"Poppins", "Noto Sans SC", sans-serif' },
    round: { css: 'Fredoka:wght@400;600;700&family=ZCOOL+KuaiLe', stack: '"Fredoka", "ZCOOL KuaiLe", sans-serif' },
    typewriter: { css: 'Courier+Prime:ital,wght@0,400;0,700;1,400&family=Noto+Serif+SC:wght@400;700', stack: '"Courier Prime", "Noto Serif SC", monospace' },
  };
  JTS.fontCss = (ids) => 'https://fonts.googleapis.com/css2?family=' + ids.map((id) => JTS.FONTS[id].css).join('&family=') + '&display=swap';
  function applyFont(id) {
    const f = JTS.FONTS[id];
    if (!f) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = JTS.fontCss([id]);
    document.head.appendChild(l);
    // 盖过模板里所有的字体设定；音乐按钮、水印照旧
    const st = document.createElement('style');
    st.id = 'jts-font';
    st.textContent = 'body,body *{font-family:' + f.stack + '!important}.jts-music,.jts-wm,.jts-wm *{font-family:sans-serif!important}';
    document.head.appendChild(st);
  }
  function demoRibbon() {
    const d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div style="position:fixed;right:-58px;top:26px;z-index:2147483000;transform:rotate(40deg);background:#e2678a;color:#fff;font:800 13px/1 sans-serif;' +
      'padding:9px 66px;letter-spacing:.12em;box-shadow:0 4px 14px rgba(0,0,0,.3);pointer-events:none">' + JTS.L('样品 DEMO', 'DEMO') + '</div>' +
      '<div style="position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;transform:translateX(-50%);background:rgba(20,16,30,.78);color:#fff;' +
      'font:700 12px/1 sans-serif;padding:8px 14px;border-radius:999px;white-space:nowrap;pointer-events:none">Say Oh My! · ' + JTS.L('样品', 'sample page') + '</div>';
    document.body.appendChild(d);
  }
  JTS.t = (v) => resolve(v, JTS.locale || 'zh', JTS.fields && JTS.fields.them);
  JTS.L = (zh, en) => JTS.pick(zh, en, JTS.locale || 'zh');
  // 带数字、名字的句子：JTS.Lf('第 {n} 天', 'Day {n}', { n: 3 })（翻译表里留着 {n}）
  JTS.Lf = (zh, en, vars) => String(JTS.L(zh, en)).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
  // 名字的第一个字（英文取首字母），火漆印、头像之类用
  // 中文小名的"阿明""小雨""老王"：前缀不算，取后面那个字
  JTS.initial = (name) => {
    const a = Array.from(String(name || '').trim());
    const c = (a.length > 1 && /^[阿小老]$/.test(a[0])) ? a[1] : (a[0] || '♥');
    return /[a-z]/i.test(c) ? c.toUpperCase() : c;
  };

  // ---- 文字 ----
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  JTS.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
  // 客人写的字一律先转义；{to} 换成名字，*这样* 变成重点，换行变 <br>
  JTS.rich = (s, vars) => JTS.esc(s)
    .replace(/\{(\w+)\}/g, (m, k) => { const v = vars || JTS.vars; return v && k in v ? JTS.esc(v[k]) : m; })
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\r?\n/g, '<br>');

  // 大标题一个字一个字跳：每个字一个 <span>（动画延迟 step 秒），英文单词包在不换行的 <i> 里，
  // 手机上才不会把 "Birthday" 拆成 "Birthda / y"；中日韩字照常可以在任何地方换行
  JTS.letters = (text, step) => {
    let k = 0;
    const one = (c) => '<span style="animation-delay:' + (k++ * step).toFixed(2) + 's">' + JTS.esc(c) + '</span>';
    return String(text || '').split(/(\s+)/).map((w) => {
      if (/^\s+$/.test(w)) { k++; return ' '; }
      const html = Array.from(w).map(one).join('');
      return /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(w) ? html : '<i style="white-space:nowrap;font-style:normal">' + html + '</i>';
    }).join('');
  };

  // ---- 日期 ----
  JTS.parseDate = (iso) => {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  JTS.fmtDate = (d, lang) => {
    if (typeof d === 'string') d = JTS.parseDate(d);
    if (!d) return '';
    const l = lang || JTS.locale || JTS.lang;
    if (l !== 'zh' && l !== 'en') { try { return d.toLocaleDateString(JTS.langInfo(l).html || l, { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) {} }
    return l === 'en'
      ? MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()
      : d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  };
  JTS.today = () => JTS.fmtDate(new Date());

  // ---- 记住对方的选择（预览里不记；沙盒里 localStorage 会报错，吞掉） ----
  JTS.store = {
    get(k) { if (JTS.preview) return null; try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { if (JTS.preview) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  JTS.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 放上网以后（xxx-for-you.pages.dev/九个字）：告诉送的人"TA 打开了""TA 答应了" ----
  // 只在我们的网址上才发；预览、样品、自己存的文件都不发。
  // 送的人从编辑器点"打开看看"会带 ?me，这台手机以后打开就不算 TA 打开的
  const slug = (/^\/([0-9a-z]{9})$/.exec(location.pathname) || [])[1];
  const mine = () => { try { return localStorage.getItem('jts-me:' + slug) === '1'; } catch (e) { return false; } };
  // 一起签的卡：朋友从签名链接（?sign=钥匙）进来，不算"TA 打开了"，也不显示回复按钮
  JTS.signKey = (/[?&]sign=([0-9a-z]{8})\b/.exec(location.search) || [])[1] || '';
  if (slug && /^https?:$/.test(location.protocol)) {
    if (/[?&]me\b/.test(location.search)) {
      try { localStorage.setItem('jts-me:' + slug, '1'); } catch (e) {}
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    }
  }
  function ping(e) {
    if (!slug || JTS.preview || mine() || JTS.signKey) return;
    const body = JSON.stringify({ slug, e });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/ping', new Blob([body], { type: 'text/plain' }))) return; } catch (x) {}
    try { fetch('/api/ping', { method: 'POST', body, keepalive: true }); } catch (x) {}
  }
  // Preserve the existing 1.5s visit count for ordinary pages. Wrapped gifts
  // count an actual reveal, not a visit to a still-sealed envelope.
  let seenPinged = false;
  function seenOnce() { if (seenPinged || JTS.giftWrapped || !slug) return; seenPinged = true; ping('seen'); }
  if (slug) setTimeout(seenOnce, 1500);
  JTS.giftOpened = seenOnce;
  JTS.answer = () => { ping('yes'); showReply(1200); showCredit(4000); };
  // ---- 邀请函的出席回复、揭晓页的投票：只有放上网的网页才有（预览、样品、自己存的文件都没有） ----
  JTS.hosted = !!slug && /^https?:$/.test(location.protocol);
  async function post(path, body) {
    if (!JTS.hosted || JTS.preview) throw new Error('offline');
    const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(Object.assign({ slug }, body)) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || r.status), { code: j.error });
    return j;
  }
  // 出席回复：成功回 { id }，下次带着 id 送就是修改；不收（没买出席回复、没放上网）会 throw，模板改用 WhatsApp
  JTS.rsvp = (o) => post('/api/rsvp', o);
  JTS.vote = (pick) => post('/api/vote', { pick });
  // 一起签的卡：签一句（带钥匙）、拿全部签名。没放上网、没买 RM19 的会 throw，模板就只显示自己填的那些
  JTS.sign = (o) => post('/api/sign', Object.assign({ key: JTS.signKey }, o));
  JTS.signs = async () => {
    if (!JTS.hosted || JTS.preview) throw new Error('offline');
    const r = await fetch('/api/sign?slug=' + slug, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  JTS.tally = async () => {
    if (!JTS.hosted || JTS.preview) throw new Error('offline');
    const r = await fetch('/api/vote?slug=' + slug, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };

  // ---- 回一句话给送的人：放上网的网页右下角一个 💬，选个表情、写一句，送的人在编辑器里看得到 ----
  // 送的人自己开（?me）、预览、邀请函（有出席回复了）都不显示；开了 8 秒、或按了"答应"以后才出现，不打扰打开的那一刻
  let replyShown = false;
  function showReply(delay) {
    if (replyShown || !JTS.hosted || JTS.preview || mine() || JTS.signKey || (JTS.schema && JTS.schema.tier === 'invite')) return;
    replyShown = true;
    setTimeout(() => {
      const L = JTS.L, sentKey = 'jts-replied:' + slug;
      let sent = false;
      try { sent = localStorage.getItem(sentKey) === '1'; } catch (e) {}
      const box = document.createElement('div');
      box.className = 'jts-reply';
      const EMO = ['❤️', '🥹', '😭', '😍', '🥰', '😂', '🎉', '🙏'];
      box.innerHTML = '<style>.jts-reply{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147481000;font-family:ui-rounded,system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}' +
        '.jts-reply .fab{display:flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:11px 16px;font:700 15px/1 inherit;background:#fff;color:#3a1d42;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;animation:jtsIn .5s ease both}' +
        '@keyframes jtsIn{from{opacity:0;transform:translateY(12px)}}' +
        '.jts-reply .sheet{position:absolute;right:0;bottom:56px;width:min(320px,calc(100vw - 28px));background:#fff;color:#2a1f2d;border-radius:20px;padding:14px;box-shadow:0 18px 40px rgba(0,0,0,.3)}' +
        '.jts-reply .emo{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:10px}.jts-reply .emo button{font-size:20px;border:2px solid transparent;background:#f6f1f7;border-radius:10px;width:100%;height:36px;padding:0;cursor:pointer}' +
        '.jts-reply .emo button.on{border-color:#cc2f68;background:#ffe9f0}.jts-reply textarea{width:100%;box-sizing:border-box;min-height:64px;border:2px solid #ebe4ee;border-radius:12px;padding:8px 10px;font:inherit;font-size:16px;resize:none}' +
        '.jts-reply .send{margin-top:8px;width:100%;border:0;border-radius:999px;padding:11px;font:700 15px/1 inherit;background:#cc2f68;color:#fff;cursor:pointer}.jts-reply .send:disabled{opacity:.5}' +
        '.jts-reply .msg{font-size:13px;color:#6b5f70;margin-top:6px;text-align:center}</style>' +
        '<div class="sheet" hidden><div class="emo">' + EMO.map((e) => '<button type="button" data-e="' + e + '">' + e + '</button>').join('') + '</div>' +
        '<textarea maxlength="200"></textarea><button type="button" class="send"></button><div class="msg"></div></div><button type="button" class="fab"></button>';
      const fab = box.querySelector('.fab'), sheet = box.querySelector('.sheet'), ta = box.querySelector('textarea'), send = box.querySelector('.send'), msg = box.querySelector('.msg');
      const who = (JTS.fields && JTS.fields.from) || '';
      fab.textContent = sent ? L('💬 已回复 ♥', '💬 Replied ♥') : JTS.Lf('💬 回复 {from}', '💬 Reply to {from}', { from: who });
      ta.placeholder = L('想对 TA 说什么…', 'Say something back…');
      send.textContent = L('送出', 'Send');
      let emo = '';
      box.querySelector('.emo').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; emo = emo === b.dataset.e ? '' : b.dataset.e; box.querySelectorAll('.emo button').forEach((x) => x.classList.toggle('on', x.dataset.e === emo)); });
      fab.addEventListener('click', () => { sheet.hidden = !sheet.hidden; if (!sheet.hidden) ta.focus(); });
      send.addEventListener('click', async () => {
        const m = ta.value.trim();
        if (!m && !emo) { ta.focus(); return; }
        send.disabled = true;
        try {
          await post('/api/reply', { e: emo, m });
          try { localStorage.setItem(sentKey, '1'); } catch (e) {}
          msg.textContent = JTS.Lf('送出了 ♥ {from} 会看到', 'Sent ♥ {from} will see it', { from: who });
          ta.value = ''; emo = ''; box.querySelectorAll('.emo button').forEach((x) => x.classList.remove('on'));
          fab.textContent = L('💬 已回复 ♥', '💬 Replied ♥');
          setTimeout(() => { sheet.hidden = true; msg.textContent = ''; }, 2200);
        } catch (e) { msg.textContent = L('暂时送不出去，等一下再试', "Couldn't send it, please try again"); }
        finally { send.disabled = false; }
      });
      document.body.appendChild(box);
    }, delay);
  }
  if (slug) addEventListener('load', () => { showReply(8000); showCredit(45000); });

  // ---- 网页看完了：上面中间一个小小的"用 Say Oh My! 做的 · 我也要做一个"，点了去购买页（?ref=page-模板，后台看得到） ----
  // 只在放上网的网页、收到的人看的时候才有；按了"答应 / 看完"4 秒后出现，没有那一步的模板 45 秒后出现；15 秒后自己收起来
  let creditAt = 0, creditTimer = null;   // 已经排好的话，比较早的那个算数（看完了就不用等 45 秒）
  function showCredit(delay) {
    if (!JTS.hosted || JTS.preview || mine() || JTS.signKey || JTS.credit === false) return;
    const at = Date.now() + delay;
    if (creditAt && creditAt <= at) return;
    creditAt = at;
    clearTimeout(creditTimer);
    creditTimer = setTimeout(() => {
      const main = /^for\./.test(location.hostname) ? 'https://' + location.hostname.slice(4) : 'https://sayohmy.com';
      const box = document.createElement('div');
      box.className = 'jts-credit';
      box.innerHTML = '<style>.jts-credit{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147480000;display:flex;align-items:center;max-width:calc(100vw - 104px);' +
        'background:rgba(255,255,255,.95);color:#3a1d42;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.2);font:600 13px/1 ui-rounded,system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;animation:jtsDrop .5s ease both;transition:opacity .4s}' +
        '.jts-credit a{color:inherit;text-decoration:none;padding:9px 2px 9px 14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jts-credit button{border:0;background:none;padding:9px 12px 9px 8px;font:inherit;color:#8a7a90;cursor:pointer}' +
        '@keyframes jtsDrop{from{opacity:0;transform:translate(-50%,-14px)}}</style><a target="_blank" rel="noopener"></a><button type="button">✕</button>';
      const a = box.querySelector('a'), close = () => { box.style.opacity = '0'; setTimeout(() => box.remove(), 400); };
      a.href = main + '/?ref=page-' + ((JTS.schema && JTS.schema.id) || '');
      a.textContent = JTS.L('✨ 我也要做一个 · Say Oh My!', '✨ Make one too · Say Oh My!');
      box.querySelector('button').setAttribute('aria-label', JTS.L('关掉', 'Close'));
      box.querySelector('button').addEventListener('click', close);
      document.body.appendChild(box);
      setTimeout(close, 15000);
    }, delay);
  }

  // ---- 照片或视频：值都是 data: 开头的字符串，看 MIME 分辨 ----
  // 编辑器预览里视频会换成 blob: 网址，末尾带 #jts-video 做记号
  JTS.isVideo = (src) => /^data:video\//i.test(src || '') || /#jts-video$/.test(src || '') || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src || '');
  JTS._videos = [];
  // 返回 <img> 或 <video> 的 HTML；视频先占位，插进页面后调 JTS.hydrateMedia() 才真的装上
  JTS.media = (src, o) => {
    o = o || {};
    if (!src) return '';
    const cls = o.cls ? ' class="' + o.cls + '"' : '';
    if (!JTS.isVideo(src)) return '<img' + cls + ' alt="" src="' + JTS.esc(src) + '">';
    const i = JTS._videos.push(src) - 1;
    return '<video' + cls + ' data-jts-video="' + i + '" playsinline webkit-playsinline preload="metadata"' +
      (o.controls === false ? '' : ' controls') + (o.autoplay ? ' autoplay' : '') + (o.muted ? ' muted' : '') + (o.loop ? ' loop' : '') + '></video>';
  };
  // 大视频用 data: 网址直接放，iPhone 常常播不动 —— 转成 blob: 网址再给 <video>
  JTS.hydrateMedia = (root) => {
    (root || document).querySelectorAll('video[data-jts-video]:not([data-ready])').forEach((v) => {
      v.dataset.ready = '1';
      const src = JTS._videos[+v.dataset.jtsVideo];
      if (/^data:/.test(src)) fetch(src).then((r) => r.blob()).then((b) => { v.src = URL.createObjectURL(b); }).catch(() => { v.src = src; });
      else v.src = src.replace(/#jts-video$/, '');
      ['play', 'pause', 'ended', 'volumechange'].forEach((e) => v.addEventListener(e, syncDuck));
    });
  };
  // 有视频在出声，背景音乐就先停；视频都停了再接着放
  function syncDuck() {
    const loud = Array.from(document.querySelectorAll('video[data-jts-video]')).some((v) => !v.paused && !v.muted && !v.ended);
    if (JTS.music) JTS.music.duck(loud);
  }

  // ---- 彩带 / 爱心 / 星星：所有模板共用的一层 canvas ----
  JTS.fx = (function () {
    let cv = null, cx = null, parts = [], running = false, dpr = 1;
    function ensure() {
      if (cv) return;
      cv = document.createElement('canvas'); cv.className = 'jts-fx'; cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv); cx = cv.getContext('2d');
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
      size(); addEventListener('resize', size);
    }
    const SHAPES = {
      dot(s) { cx.beginPath(); cx.arc(0, 0, s / 2, 0, 6.283); cx.fill(); },
      rect(s) { cx.fillRect(-s / 2, -s / 4, s, s / 2); },
      heart(s) {
        cx.beginPath(); cx.moveTo(0, s * 0.35);
        cx.bezierCurveTo(-s * 0.9, -s * 0.25, -s * 0.4, -s * 0.95, 0, -s * 0.4);
        cx.bezierCurveTo(s * 0.4, -s * 0.95, s * 0.9, -s * 0.25, 0, s * 0.35); cx.fill();
      },
      star(s) {
        cx.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.22 : s * 0.55, a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        cx.closePath(); cx.fill();
      },
      petal(s) { cx.beginPath(); cx.ellipse(0, 0, s * 0.28, s * 0.55, 0, 0, 6.283); cx.fill(); },
    };
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    function loop() {
      cx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter((p) => p.life > 0 && p.y < cv.height + 60);
      for (const p of parts) {
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx + Math.sin(p.t += 0.05) * p.wob; p.y += p.vy;
        p.rot += p.vr; p.life -= p.fade;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, p.flip ? Math.cos(p.t * 3) : 1);
        cx.globalAlpha = Math.min(1, p.life * 2); cx.fillStyle = p.c; SHAPES[p.shape](p.s); cx.restore();
      }
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
    }
    function add(p) { parts.push(p); if (!running) { running = true; requestAnimationFrame(loop); } }
    function piece(x, y, vx, vy, o) {
      const shape = pick(o.shapes || ['rect', 'dot', 'heart']);
      add({ x: x * dpr, y: y * dpr, vx: vx * dpr, vy: vy * dpr, g: (o.gravity != null ? o.gravity : 0.14) * dpr, drag: o.drag || 0.985,
        wob: (o.wobble || 0.6) * dpr, t: Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.2,
        s: (o.size || 9) * (0.6 + Math.random() * 0.8) * dpr, c: pick(o.colors || ['#ff8fab', '#ffd166', '#a0e7e5', '#cdb4db']),
        shape, flip: shape === 'rect' || shape === 'petal', life: 1, fade: o.fade || 0.006 + Math.random() * 0.004 });
    }
    return {
      // 从一点炸开
      burst(x, y, o) {
        o = o || {}; if (JTS.reduce) return; ensure();
        for (let i = 0; i < (o.n || 90); i++) {
          const a = Math.random() * 6.283, sp = (o.speed || 7) * (0.3 + Math.random());
          piece(x, y, Math.cos(a) * sp, Math.sin(a) * sp - (o.up || 3), o);
        }
      },
      // 从屏幕上方飘下来一阵
      rain(o) {
        o = o || {}; if (JTS.reduce) return; ensure();
        const until = performance.now() + (o.ms || 2500);
        (function drop() {
          for (let i = 0; i < (o.rate || 4); i++) piece(Math.random() * innerWidth, -20, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, Object.assign({ gravity: 0.05, fade: 0.003 }, o));
          if (performance.now() < until) setTimeout(drop, 60);
        })();
      },
    };
  })();

  // ---- 背景音乐 ----
  // mode: 'none' 不放 / 'box' 页面自己合成的音乐盒（没有版权问题）/ 'file' 客人上传的歌
  // YouTube 链接 → 影片 ID（youtube.com/watch?v=、youtu.be/、shorts/、music.youtube.com 都认；直接给 11 个字的 ID 也可以）
  JTS.ytId = (s) => {
    s = String(s || '').trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live|v)\/)([\w-]{11})/.exec(s);
    return m ? m[1] : '';
  };
  JTS.music = (function () {
    let mode = 'none', el = null, btn = null, on = false, paused = false, starting = false;

    // 音乐盒：网页自己用 Web Audio 合成，不用下载、没有版权问题。几首曲子可选（data.music.tune）：
    //   dream 原创分解和弦（默认）· twinkle 小星星（传统民谣）· canon 卡农（Pachelbel，公有领域）
    //   birthday 生日快乐（版权已过期）· waltz 甜蜜华尔兹（原创）
    // 音高用"离 A3 几个半音"写：C4=3 D4=5 E4=7 F4=8 G4=10 A4=12 B4=14 C5=15 D5=17 E5=19 F5=20 G5=22 A5=24
    const CH = { C: [3, 7, 10], Am: [0, 3, 7], F: [-4, 0, 3], G: [-2, 2, 5], D: [5, 9, 12], A: [0, 4, 7], Bm: [2, 5, 9], Fsm: [-3, 0, 4] };
    const _ = null;
    // 每首：step = 一个八分音符几秒；beats = 一小节几个八分音符；bars = [[和弦（一个或前后半小节两个）, 旋律（每个八分音符一个，null = 延长）]]
    const TUNES = {
      twinkle: { step: 0.3, beats: 8, bars: [
        [['C'], [15, _, 15, _, 22, _, 22, _]], [['F', 'C'], [24, _, 24, _, 22, _, _, _]], [['F', 'C'], [20, _, 20, _, 19, _, 19, _]], [['G', 'C'], [17, _, 17, _, 15, _, _, _]],
        [['C', 'F'], [22, _, 22, _, 20, _, 20, _]], [['C', 'G'], [19, _, 19, _, 17, _, _, _]], [['C', 'F'], [22, _, 22, _, 20, _, 20, _]], [['C', 'G'], [19, _, 19, _, 17, _, _, _]],
        [['C'], [15, _, 15, _, 22, _, 22, _]], [['F', 'C'], [24, _, 24, _, 22, _, _, _]], [['F', 'C'], [20, _, 20, _, 19, _, 19, _]], [['G', 'C'], [17, _, 17, _, 15, _, _, _]],
      ] },
      canon: { step: 0.34, beats: 8, bars: [
        [['D', 'A'], [21, _, _, _, 19, _, _, _]], [['Bm', 'Fsm'], [17, _, _, _, 16, _, _, _]], [['G', 'D'], [14, _, _, _, 12, _, _, _]], [['G', 'A'], [14, _, _, _, 16, _, _, _]],
        [['D', 'A'], [21, _, 17, _, 19, _, 16, _]], [['Bm', 'Fsm'], [17, _, 14, _, 16, _, 12, _]], [['G', 'D'], [14, _, 10, _, 12, _, 9, _]], [['G', 'A'], [14, _, 10, _, 12, _, 16, _]],
      ] },
      birthday: { step: 0.27, beats: 6, bars: [
        [['C'], [_, _, _, _, 10, 10]], [['C'], [12, _, 10, _, 15, _]], [['G'], [14, _, _, _, 10, 10]], [['G'], [12, _, 10, _, 17, _]], [['C'], [15, _, _, _, 10, 10]],
        [['C'], [22, _, 19, _, 15, _]], [['F'], [14, _, 12, _, 20, 20]], [['C', 'G'], [19, _, 15, _, 17, _]], [['C'], [15, _, _, _, _, _]],
      ] },
      waltz: { step: 0.28, beats: 6, bars: [
        [['C'], [19, _, _, _, 22, _]], [['Am'], [24, _, 22, _, 19, _]], [['F'], [20, _, _, _, 19, 17]], [['G'], [17, _, _, _, _, _]],
        [['C'], [19, _, _, _, 22, _]], [['Am'], [24, _, 27, _, 24, _]], [['F'], [22, _, 20, _, 17, _]], [['G', 'C'], [15, _, _, _, _, _]],
      ] },
    };
    JTS.TUNES = ['dream', 'twinkle', 'canon', 'birthday', 'waltz'];
    const makeBox = (tuneId) => {
      let ac = null, out = null, wet = null, timer = null, when = 0, tick = 0;
      const tune = TUNES[tuneId] || null;
      const EIGHTH = tune ? tune.step : 0.4, A3 = 220;
      // dream：A 大调 I–vi–IV–V 分解和弦，偶尔在高音冒一个旋律音
      const CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];   // A · F#m · D · E
      const ARP = [0, 2, 1, 3, 2, 4, 1, 3];                                 // 每小节 8 个八分音符怎么走
      const MELODY = [12, 14, 16, 19, 21, 24];                              // 高八度的五声音阶
      const ARP3 = [0, 1, 2, 1, 2, 1];                                      // 3/4 拍的伴奏
      const freq = (st) => A3 * Math.pow(2, st / 12);
      function bell(f, t, len, gain) {
        // 基音 + 一个略微不和谐的高泛音，就像金属簧片
        [[1, gain], [2.76, gain * 0.18], [5.4, gain * 0.05]].forEach(([mul, g0]) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine';
          o.frequency.value = f * mul;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(g0, t + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t + len / mul);
          o.connect(g); g.connect(out); g.connect(wet);
          o.start(t); o.stop(t + len + 0.05);
        });
      }
      function play(t) {
        if (tune) {   // 有旋律的曲子：旋律 + 轻轻的分解和弦 + 小节头一个低音
          const n = tune.bars.length * tune.beats, i = tick % n, bar = tune.bars[Math.floor(i / tune.beats)], pos = i % tune.beats;
          const chord = CH[bar[0][bar[0].length > 1 && pos >= tune.beats / 2 ? 1 : 0]];
          const tones = [chord[0], chord[1], chord[2]];
          bell(freq(tones[(tune.beats === 8 ? ARP : ARP3)[pos] % 3]), t, 1.2, 0.022);
          if (pos === 0 || (bar[0].length > 1 && pos === tune.beats / 2)) bell(freq(chord[0] - 12), t, 2.4, 0.05);
          const m = bar[1][pos];
          if (m != null) bell(freq(m), t, 1.9, 0.065);
          tick += 1;
          return;
        }
        const bar = Math.floor(tick / 8), pos = tick % 8;
        const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];         // 每个和弦两小节
        const tones = [chord[0], chord[1], chord[2], chord[0] + 12, chord[1] + 12];
        bell(freq(tones[ARP[pos]]), t, 1.6, 0.05);
        if (pos === 0 && bar % 2 === 0) bell(freq(chord[0] - 12), t, 3.2, 0.06);   // 低音
        if ((pos === 0 || pos === 4) && Math.random() < 0.45) {
          const n = MELODY[Math.floor(Math.random() * MELODY.length)];
          bell(freq(n), t + (Math.random() < 0.3 ? EIGHTH / 2 : 0), 2.2, 0.035);
        }
        tick += 1;
      }
      return {
        start() {
          if (!ac) {
            ac = new (window.AudioContext || window.webkitAudioContext)();
            out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
            // 简单的空间感：两条长短不同的回声，滤掉高频
            wet = ac.createGain(); wet.gain.value = 0.5;
            const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400;
            wet.connect(tone);
            [0.29, 0.53].forEach((d) => {
              const dl = ac.createDelay(1), fb = ac.createGain();
              dl.delayTime.value = d; fb.gain.value = 0.32;
              tone.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(out);
            });
            when = ac.currentTime + 0.15;
          }
          if (!timer) timer = setInterval(() => { while (when < ac.currentTime + 0.6) { play(when); when += EIGHTH; } }, 120);
          ac.resume();
          out.gain.cancelScheduledValues(ac.currentTime);
          out.gain.setTargetAtTime(0.55, ac.currentTime, 0.9);
          return Promise.resolve();
        },
        stop() {
          if (!ac) return;
          out.gain.setTargetAtTime(0, ac.currentTime, 0.12);
          setTimeout(() => { clearInterval(timer); timer = null; when = 0; ac.suspend(); }, 450);
        },
        close() { this.stop(); setTimeout(() => { try { ac && ac.close(); } catch (e) {} }, 600); },
      };
    };
    let musicBox = makeBox('dream');
    // 编辑器里点曲子：试听几秒（不影响网页本身的音乐）
    let demoBox = null, demoTimer = null;
    function demo(tuneId, secs) {
      clearTimeout(demoTimer);
      if (demoBox) demoBox.close();
      demoBox = makeBox(tuneId);
      demoBox.start();
      demoTimer = setTimeout(() => { if (demoBox) { demoBox.close(); demoBox = null; } }, (secs || 9) * 1000);
    }

    function fadeIn() {
      // iPhone 上 audio.volume 只读，这里不起作用，会直接全音量 —— 不影响
      let v = 0;
      try { el.volume = 0; } catch (e) {}
      const id = setInterval(() => { v = Math.min(0.75, v + 0.05); try { el.volume = v; } catch (e) {} if (v >= 0.75) clearInterval(id); }, 90);
    }
    function paint() { if (btn) btn.classList.toggle('off', !on); }

    // ---- YouTube 歌（data.music = { mode: 'youtube', yt: 影片 ID }）----
    // 用 YouTube 官方播放器播：版权由 YouTube 处理，我们不下载、不存歌。
    // YouTube 规定播放器播放时要看得见、至少 200×200，所以是左下角一张小卡；关掉 = 停
    let ytCard = null, ytPlayer = null, ytReady = false, ytWant = false;
    function ytSetup(id) {
      ytCard = document.createElement('div');
      ytCard.className = 'jts-yt'; ytCard.hidden = true;
      ytCard.innerHTML = '<div class="jts-yt-bar"><span>♪ ' + JTS.esc(JTS.L('我们的歌', 'Our song')) + '</span><button type="button" aria-label="close">×</button></div><div class="jts-yt-box"><div id="jts-yt-player"></div></div>';
      document.body.appendChild(ytCard);
      ytCard.querySelector('button').addEventListener('click', () => { paused = true; stop(); });
      const make = () => {
        ytPlayer = new YT.Player('jts-yt-player', { width: 200, height: 200, videoId: id,
          playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: id, controls: 1, modestbranding: 1 },
          events: {
            onReady: () => { ytReady = true; try { ytPlayer.setVolume(70); } catch (e) {} if (ytWant) ytPlayer.playVideo(); },
            onStateChange: (e) => { if (e.data === 1) { on = true; paint(); } },
            onError: () => { ytCard.querySelector('.jts-yt-bar span').textContent = JTS.L('这首歌不能在网页上播放', "This song can't play here"); },
          } });
      };
      if (window.YT && window.YT.Player) make();
      else {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (prev) prev(); make(); };
        const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
      }
    }
    function start() {
      if (on || starting || paused || mode === 'none' || JTS.preview) return Promise.resolve(on);
      if (mode === 'youtube') {
        // 在点击的当下就叫它播；手机不让自动播的话，看得见的播放器上会有 ▶ 让对方自己点
        ytWant = true; ytCard.hidden = false;
        if (ytReady) ytPlayer.playVideo();
        on = true; paint();
        return Promise.resolve(true);
      }
      starting = true;
      const p = mode === 'box' ? musicBox.start() : el.play();
      return Promise.resolve(p).then(() => { on = true; starting = false; if (mode === 'file') fadeIn(); paint(); return true; })
        .catch(() => { starting = false; paint(); return false; });
    }
    function stop() {
      on = false;
      if (mode === 'box') musicBox.stop();
      else if (mode === 'youtube') { ytWant = false; if (ytReady) ytPlayer.pauseVideo(); if (ytCard) ytCard.hidden = true; }
      else if (el) el.pause();
      paint();
    }
    // 视频出声时让一让
    let ducked = false, wasOn = false;
    function duck(d) {
      if (d === ducked) return;
      ducked = d;
      if (d) { wasOn = on; if (on) stop(); }
      else if (wasOn) start();
    }

    function init(cfg) {
      mode = (cfg && cfg.mode) || 'none';
      if (mode === 'piano') mode = 'box';   // 早期草稿用的名字
      if (mode === 'box') musicBox = makeBox(cfg.tune || 'dream');
      if (mode === 'file') {
        if (!cfg.src) mode = 'none';
        else {
          el = new Audio(); el.loop = true; el.preload = 'auto'; el.src = cfg.src;
          el.addEventListener('error', () => { if (!on) mode = 'box'; });   // 文件坏了就换音乐盒
        }
      }
      if (mode === 'youtube') { const id = JTS.ytId(cfg.yt); if (!id || JTS.preview) mode = 'none'; else ytSetup(id); }
      if (mode === 'none') return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iPhone 开着静音键也能出声
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'jts-music off'; btn.textContent = '♪';
      btn.setAttribute('aria-label', JTS.L('背景音乐开关', 'Music on/off'));
      btn.addEventListener('click', () => { if (on) { paused = true; stop(); } else { paused = false; start(); } });
      document.body.appendChild(btn);
      // 对方第一次碰屏幕（任何地方）就开始
      const kinds = ['pointerup', 'keydown'];
      const unlock = (e) => {
        if (JTS.giftWrapped) return;   // no soundtrack before the envelope is deliberately opened
        if (e.target && e.target.closest && e.target.closest('.jts-music')) return;
        start().then((ok) => { if (ok || paused) kinds.forEach((k) => document.removeEventListener(k, unlock, true)); });
      };
      kinds.forEach((k) => document.addEventListener(k, unlock, true));
    }
    return { init, start, stop, duck, demo, get has() { return mode !== 'none'; }, get on() { return on; } };
  })();
})();
