/* =========================================================
   小糯 —— 住在编辑器角落的一团麻糬
   眼睛跟着鼠标/手指转、会眨眼；你改字、放照片、导出的时候它会说话；
   放着不管它会睡着；点它会跳一下冒爱心。
   ========================================================= */
window.JTSMascot = (function () {
  let ui = () => 'zh', data = () => null, el = null, bubble = null, eyes = null;
  let lastTalk = 0, talkTimer = null, idleTimer = null, asleep = false, reactTimer = null;

  const LINES = {
    zh: {
      hello: ['嗨！我是 Say Oh My! 的 Mochi ♥', '今天要帮谁告白呀？', '我会一直在这里陪你'],
      poke: ['嘿嘿', '别戳我啦～', '软吧？', '加油加油！', '对方一定会很开心', '我也想被告白…', '你写得很好哦'],
      couple: '{boy} ♥ {girl}，好配！',
      sender: '收到！由 {from} 送给 {to}',
      long: ['写得好用心…我要哭了', '这段好甜', '对方看到会脸红吧'],
      small: ['嗯嗯！', '好耶', '这句可以', '记下来了'],
      photo: ['哇，这张好看！', '好上镜！', '这张我要偷偷存起来'],
      template: '换成「{name}」啦',
      export: ['送出去吧！祝你成功 ♥', '完成啦！我好紧张', '记得告诉我结果哦'],
      sleep: 'zzZ…', wake: '啊！我没睡！',
      unlocked: ['解锁啦！可以送出去了 ♥', '水印没了，好干净！'],
    },
    en: {
      hello: ["Hi! I'm Mochi from Say Oh My! ♥", 'Who are we making smile today?', "I'll be right here"],
      poke: ['Hehe', 'That tickles!', 'Squishy, right?', 'You got this!', "They're going to love it", 'I want one too…', 'Nice writing'],
      couple: '{boy} ♥ {girl}, so cute!',
      sender: 'Got it! From {from} to {to}',
      long: ["That's so sweet I might cry", 'Aww, this part', "They'll blush reading this"],
      small: ['Mm-hm!', 'Yay', 'Love it', 'Noted'],
      photo: ['Ooh, great photo!', 'So photogenic!', "I'm saving this one"],
      template: 'Switched to "{name}"',
      export: ['Send it! Good luck ♥', "Done! I'm nervous for you", 'Tell me how it goes'],
      sleep: 'zzZ…', wake: "I wasn't sleeping!",
      unlocked: ['Unlocked! Ready to send ♥', 'Watermark gone, so clean!'],
    },
  };
  const pick = (a) => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const L = () => JTS.pick(LINES.zh, LINES.en, ui());   // 其他语言：用翻译表翻英文那份

  function build() {
    el = document.createElement('div');
    el.className = 'mochi';
    el.innerHTML =
      '<div class="mochi-bubble" role="status" aria-live="polite"></div>' +
      '<button type="button" class="mochi-body" aria-label="Mochi">' +
      '<svg viewBox="0 0 100 92" aria-hidden="true">' +
        '<g class="sprout"><path d="M50 18 C 50 10, 50 8, 50 4" stroke="#7cc47f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M50 6 C 42 0, 34 4, 36 10 C 42 12, 48 10, 50 6 Z" fill="#8fd18f"/><path d="M50 6 C 58 0, 66 4, 64 10 C 58 12, 52 10, 50 6 Z" fill="#7cc47f"/></g>' +
        '<ellipse cx="50" cy="88" rx="30" ry="4" fill="#2a1f2d" opacity=".12"/>' +
        '<path class="blob" d="M50 18 C 80 18, 94 44, 94 64 C 94 82, 76 88, 50 88 C 24 88, 6 82, 6 64 C 6 44, 20 18, 50 18 Z" fill="#fff4f6" stroke="#f3c4d2" stroke-width="2"/>' +
        '<ellipse cx="34" cy="44" rx="10" ry="6" fill="#fff" opacity=".8"/>' +
        '<ellipse cx="28" cy="64" rx="7" ry="4" fill="#ffb3c7" opacity=".7"/><ellipse cx="72" cy="64" rx="7" ry="4" fill="#ffb3c7" opacity=".7"/>' +
        '<g class="eyes"><ellipse class="eye" cx="38" cy="56" rx="4" ry="5" fill="#2a1f2d"/><ellipse class="eye" cx="62" cy="56" rx="4" ry="5" fill="#2a1f2d"/>' +
        '<circle cx="39.5" cy="54" r="1.4" fill="#fff"/><circle cx="63.5" cy="54" r="1.4" fill="#fff"/></g>' +
        '<g class="happy-eyes"><path d="M33 57 q5 -6 10 0" stroke="#2a1f2d" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M57 57 q5 -6 10 0" stroke="#2a1f2d" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>' +
        '<g class="sleep-eyes"><path d="M33 57 h10" stroke="#2a1f2d" stroke-width="2.4" stroke-linecap="round"/><path d="M57 57 h10" stroke="#2a1f2d" stroke-width="2.4" stroke-linecap="round"/></g>' +
        '<path class="mouth" d="M46 64 q4 4 8 0" stroke="#2a1f2d" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse class="mouth-o" cx="50" cy="66" rx="3" ry="3.6" fill="#e2678a"/>' +
      '</svg></button>';
    document.body.appendChild(el);
    bubble = el.querySelector('.mochi-bubble');
    eyes = el.querySelector('.eyes');
    el.querySelector('.mochi-body').addEventListener('click', poke);
    // 眼睛跟着指针
    let raf = 0;
    document.addEventListener('pointermove', (e) => {
      wakeUp();
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.querySelector('svg').getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.6);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
        eyes.style.transform = 'translate(' + (dx / d * 3.2 * k).toFixed(2) + 'px,' + (dy / d * 2.6 * k).toFixed(2) + 'px)';
      });
    }, { passive: true });
    document.addEventListener('keydown', wakeUp);
    // 手机上打字时键盘会顶上来，小糯先躲一下
    document.addEventListener('focusin', (e) => { if (window.innerWidth <= 900 && /INPUT|TEXTAREA/.test(e.target.tagName)) el.classList.add('hide'); });
    document.addEventListener('focusout', () => el.classList.remove('hide'));
    blinkLoop();
    armIdle();
  }

  function blinkLoop() {
    setTimeout(() => { if (!asleep) { el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 140); } blinkLoop(); }, 2600 + Math.random() * 3200);
  }
  function armIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { asleep = true; el.classList.add('asleep'); show(L().sleep, 0); }, 60000);
  }
  function wakeUp() {
    if (asleep) { asleep = false; el.classList.remove('asleep'); mood('o', 900); say(L().wake, true); }
    armIdle();
  }
  function mood(m, ms) {
    el.classList.remove('m-happy', 'm-o');
    if (m) el.classList.add('m-' + m);
    clearTimeout(mood._t);
    if (ms) mood._t = setTimeout(() => el.classList.remove('m-happy', 'm-o'), ms);
  }
  function hop() { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
  function show(text, ms) {
    bubble.textContent = text;
    el.classList.add('talk');
    clearTimeout(talkTimer);
    if (ms !== 0) talkTimer = setTimeout(() => el.classList.remove('talk'), ms || 2600);
  }
  // force：不管上一句说了多久，马上说
  function say(text, force) {
    if (!el || !text) return;
    const now = Date.now();
    if (!force && now - lastTalk < 4000) return;
    lastTalk = now;
    show(text);
  }
  function hearts(n) {
    const r = el.querySelector('svg').getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'mochi-heart'; h.textContent = '♥';
      h.style.left = (r.left + r.width * (0.3 + Math.random() * 0.4)) + 'px';
      h.style.top = (r.top + r.height * 0.2) + 'px';
      h.style.setProperty('--dx', ((Math.random() - 0.5) * 70).toFixed(0) + 'px');
      h.style.animationDelay = (i * 0.08) + 's';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }
  function poke() {
    wakeUp(); hop(); mood('happy', 900); hearts(3);
    say(pick(L().poke), true);
  }

  // 编辑器里有字段变了
  function react(f) {
    if (!el || !f) return;
    clearTimeout(reactTimer);
    reactTimer = setTimeout(() => {
      const d = data(); if (!d) return;
      const v = d.fields;
      if (f.key === 'them') { hop(); say(fill(L().sender, { to: v.girl, from: v.boy }), true); return; }
      if ((f.key === 'boy' || f.key === 'girl') && v.boy && v.girl) { mood('happy', 1200); hearts(2); say(fill(L().couple, v)); return; }
      const val = v[f.key];
      if (typeof val === 'string' && val.length > 40) { mood('happy', 1000); say(pick(L().long)); return; }
      if (Math.random() < 0.25) say(pick(L().small));
    }, 900);
  }

  return {
    // opts.lines：{ zh: {...}, en: {...} } 覆盖或增加台词（购买页用）
    init(opts) {
      ui = opts.ui; data = opts.data || (() => null);
      if (opts.lines) for (const lang of ['zh', 'en']) Object.assign(LINES[lang], opts.lines[lang] || {});
      build();
      setTimeout(() => { hop(); say(pick(L().hello), true); }, opts.helloDelay || 900);
    },
    say(textOrKey, force) { if (!el) return; const v = L()[textOrKey]; hop(); say(v ? pick(v) : textOrKey, force); },
    cheer(n) { if (!el) return; hop(); mood('happy', 1200); hearts(n || 3); },
    react,
    photo() { if (!el) return; hop(); mood('o', 800); say(pick(L().photo), true); },
    unlocked() { if (!el) return; hop(); mood('happy', 1800); hearts(5); say(pick(L().unlocked), true); },
    template(name) { if (!el) return; hop(); say(fill(L().template, { name }), true); },
    exported() {
      if (!el) return;
      hop(); mood('happy', 2500); hearts(6);
      const r = el.querySelector('svg').getBoundingClientRect();
      if (window.JTS && JTS.fx) JTS.fx.burst(r.left + r.width / 2, r.top, { n: 120, speed: 9, up: 6, colors: ['#e2678a', '#ffd166', '#a0e7e5', '#fff4f6', '#cdb4db'] });
      say(pick(L().export), true);
    },
  };
})();
