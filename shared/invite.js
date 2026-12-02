/* =========================================================
   邀请函类模板共用（婚礼、订婚、生日派对……）：日期时间、加进日历、导航、倒数、流程、出席回复表格
   模板在 runtime.js 之后载入它；导出时跟 runtime.js 一样整个内联进网页
   样式由各模板自己写（class 名见下面每一段）
   ========================================================= */
(function () {
  const JTS = window.JTS, L = JTS.L, Lf = JTS.Lf, esc = JTS.esc;
  const loc = () => JTS.langInfo(JTS.locale).html || JTS.locale;
  const p2 = (n) => String(n).padStart(2, '0');
  const one = (s) => String(s || '').replace(/\s*\n\s*/g, ', ');

  // ---- 日期 + 时间（时间可不填） ----
  function when(date, time) {
    const day = JTS.parseDate(date);
    const t = /^\d{1,2}:\d{2}$/.test(time || '') ? time.split(':').map(Number) : null;
    const at = day ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), t ? t[0] : 0, t ? t[1] : 0) : null;
    return {
      day, at, hasTime: !!t,
      weekday: day ? day.toLocaleDateString(loc(), { weekday: 'long' }) : '',
      month: day ? day.toLocaleDateString(loc(), { month: 'long' }) : '',
      time: at && t ? at.toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }) : '',
      date: day ? JTS.fmtDate(day) : '',
    };
  }

  // ---- 加进日历：Google 日历链接 + .ics（iPhone、Outlook）。box 里放两个 <a class="btn"> ----
  // 没写时间就是全天；有时间就当 hours 个小时
  function calendar(box, o) {
    const w = o.when;
    if (!box) return false;
    if (!w.at) { box.remove(); return false; }
    const end = new Date(w.at.getTime() + (w.hasTime ? (o.hours || 4) * 3600e3 : 24 * 3600e3));
    const stamp = (d, allDay) => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + (allDay ? '' : 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00');
    const allDay = !w.hasTime, where = one(o.where);
    const gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(o.title) + '&dates=' + stamp(w.at, allDay) + '/' + stamp(end, allDay) +
      '&location=' + encodeURIComponent(where) + '&details=' + encodeURIComponent(location.href.split('?')[0]);
    const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Say Oh My!//EN', 'BEGIN:VEVENT', 'UID:' + stamp(w.at) + '-' + Math.random().toString(36).slice(2) + '@sayohmy',
      'DTSTAMP:' + stamp(new Date()), (allDay ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + stamp(w.at, allDay), (allDay ? 'DTEND;VALUE=DATE:' : 'DTEND:') + stamp(end, allDay),
      'SUMMARY:' + icsEsc(o.title), 'LOCATION:' + icsEsc(where), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    box.innerHTML = '<a class="btn" target="_blank" rel="noopener" href="' + esc(gcal) + '">🗓 ' + esc(L('加到 Google 日历', 'Google Calendar')) + '</a>' +
      '<a class="btn" download="' + esc(o.file || 'event') + '.ics" href="data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) + '">🍎 ' + esc(L('Apple / Outlook 日历', 'Apple / Outlook')) + '</a>';
    return true;
  }

  // ---- Google Maps / Waze 导航（用"场地 + 地址"去搜） ----
  function maps(box, venue, address) {
    const q = encodeURIComponent(one([venue, address].filter(Boolean).join(', ')));
    if (!box) return false;
    if (!q) { box.remove(); return false; }
    box.innerHTML = '<a class="btn solid" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">📍 Google Maps</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://waze.com/ul?q=' + q + '&navigate=yes">🚗 Waze</a>';
    return true;
  }

  // ---- 倒数：box 里放 4 个 <div><b>数字</b><small>单位</small></div>；到了换成 <div class="countDone"> ----
  function countdown(box, at, today, after) {
    if (!box) return;
    if (!at) { box.remove(); return; }
    const units = [[L('天', 'Days'), 86400e3], [L('时', 'Hours'), 3600e3], [L('分', 'Minutes'), 60e3], [L('秒', 'Seconds'), 1e3]];
    (function tick() {
      let left = at - Date.now();
      if (left <= 0) { box.outerHTML = '<div class="countDone">' + esc(Date.now() - at < 86400e3 ? today : after) + '</div>'; return; }
      box.innerHTML = units.map(([n, ms]) => { const v = Math.floor(left / ms); left -= v * ms; return '<div><b>' + v + '</b><small>' + esc(n) + '</small></div>'; }).join('');
      setTimeout(tick, 1000);
    })();
  }

  // ---- 流程："18:30 迎宾" 一行一项 → <li><b>时间</b><i></i><span>内容</span></li> ----
  function schedule(ul, lines) {
    const list = (lines || []).filter(Boolean);
    ul.innerHTML = list.map((line) => {
      const m = /^(\d{1,2}[:.：]\d{2}(?:\s*[ap]\.?m\.?)?|\d{1,2}\s*[ap]\.?m\.?)\s*[-–·|]?\s*(.*)$/i.exec(line.trim());
      return '<li><b>' + esc(m ? m[1] : '') + '</b><i></i><span>' + esc(m ? m[2] : line) + '</span></li>';
    }).join('');
    return list.length;
  }

  // ---- 出席回复 ----
  // 放上网 + 买了出席回复（RM49）→ 存进主人的名单；其他情况 → 开 WhatsApp 把回复发给主人（phone）；编辑器预览只演示
  // o: { key, title（WhatsApp 里那一行）, by（回复期限）, max, prompt, phone, yes, no, thanksYes, colors, hostErr }
  // 产生的 class：.by .rsvpForm .pick(.on) .stepper .send .err .thanks
  function rsvp(box, o) {
    const P = JTS.preview;
    const rDay = JTS.parseDate(o.by);
    const max = Math.max(1, Math.min(20, parseInt(o.max, 10) || 4));
    box.innerHTML = '<p class="by">' + esc(rDay ? Lf('请在 {date} 前回复', 'Kindly reply by {date}', { date: JTS.fmtDate(rDay) }) : L('请让我们知道你会不会来', 'Please let us know if you can make it')) + '</p>' +
      '<form class="rsvpForm" novalidate>' +
      '<label><span>' + esc(L('你的名字', 'Your name')) + '</span><input name="n" maxlength="40" autocomplete="name"></label>' +
      '<div><label><span>' + esc(L('会出席吗？', 'Will you be there?')) + '</span></label><div class="pick"><button type="button" data-v="yes"></button><button type="button" data-v="no"></button></div></div>' +
      '<div class="countRow"><label><span>' + esc(L('一共几位（包括你）', 'Number of guests (including you)')) + '</span></label>' +
      '<div class="stepper"><button type="button" data-d="-1">−</button><output>1</output><button type="button" data-d="1">+</button></div></div>' +
      '<label><span>' + esc(o.prompt || L('留言（可不写）', 'Message (optional)')) + '</span><textarea name="m" maxlength="160"></textarea></label>' +
      '<p class="err"></p><button class="btn solid send" type="button"></button></form>' +
      '<div class="thanks" hidden><b></b><p></p><button class="btn change" type="button">' + esc(L('修改我的回复', 'Change my reply')) + '</button></div>';
    const $ = (s) => box.querySelector(s);
    const form = $('.rsvpForm'), [yesB, noB] = box.querySelectorAll('.pick button'), send = $('.send'), err = $('.err');
    yesB.textContent = o.yes || L('一定到 ♥', 'Joyfully accept');
    noB.textContent = o.no || L('很遗憾去不了', 'Regretfully decline');
    const sendLabel = L('送出回复', 'Send reply');
    send.textContent = sendLabel;
    let going = '', people = 1;
    const saved = JTS.store.get(o.key);
    const paint = () => {
      yesB.classList.toggle('on', going === 'yes'); noB.classList.toggle('on', going === 'no');
      $('.countRow').hidden = going !== 'yes' || max === 1;
      $('.stepper output').textContent = people;
    };
    const thanks = (name, g, viaWa) => {
      form.hidden = true; $('.thanks').hidden = false;
      $('.thanks b').textContent = g === 'yes' ? (o.thanksYes || L('到时候见 ♥', 'See you there ♥')) : L('谢谢你告诉我们', 'Thank you for letting us know');
      $('.thanks p').textContent = viaWa ? L('请在 WhatsApp 里按「发送」，我们就会收到 ♥', 'Tap Send in WhatsApp and we will get your reply ♥')
        : Lf('{name}，我们收到你的回复了。', 'Thank you, {name}. We have your reply.', { name });
    };
    box.querySelector('.pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { going = b.dataset.v; paint(); } });
    $('.stepper').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { people = Math.max(1, Math.min(max, people + +b.dataset.d)); paint(); } });
    $('.change').addEventListener('click', () => { $('.thanks').hidden = true; form.hidden = false; });
    if (saved && saved.name) { form.n.value = saved.name; going = saved.going || ''; people = saved.count || 1; form.m.value = saved.note || ''; if (!P) thanks(saved.name, saved.going, false); }
    paint();
    // 送出：按钮自己处理，不靠 <form> 的 submit（编辑器的预览框 sandbox 没有 allow-forms，submit 会被挡掉）
    form.addEventListener('submit', (e) => e.preventDefault());
    form.n.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendRsvp(); } });
    send.addEventListener('click', () => sendRsvp());
    async function sendRsvp() {
      if (send.disabled) return;
      const name = form.n.value.trim(), note = form.m.value.trim();
      if (!name) { err.textContent = L('请写上你的名字', 'Please add your name'); form.n.focus(); return; }
      if (!going) { err.textContent = L('请选择会不会出席', 'Please choose whether you can come'); return; }
      err.textContent = ''; send.disabled = true; send.textContent = L('送出中…', 'Sending…');
      const rec = { name, going, count: going === 'yes' ? people : 0, note };
      try {
        if (P) { thanks(name, going, false); return; }
        const j = await JTS.rsvp(Object.assign({ id: saved && saved.id }, rec));
        JTS.store.set(o.key, Object.assign(rec, { id: j.id }));
        thanks(name, going, false);
        if (going === 'yes') JTS.fx.burst(innerWidth / 2, innerHeight * 0.5, { n: 70, colors: o.colors, shapes: o.shapes || ['heart', 'dot', 'rect'] });
      } catch (x) {
        const phone = String(o.phone || '').replace(/[^\d]/g, '');
        const msg = 'RSVP · ' + o.title + '\n' + Lf('名字：{name}', 'Name: {name}', { name }) + '\n' +
          (going === 'yes' ? Lf('会出席，一共 {n} 位', 'Attending, {n} guest(s)', { n: people }) : L('不能出席', 'Unable to attend')) + (note ? '\n' + note : '');
        if (phone) { JTS.store.set(o.key, rec); location.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg); thanks(name, going, true); }
        else err.textContent = o.hostErr || L('暂时送不出去，请直接告诉主人 ♥', "Couldn't send it. Please tell the host directly ♥");
      } finally { send.disabled = false; send.textContent = sendLabel; }
    }
  }

  // ---- 一节一节淡入；预览跳步时直接全部显示 ----
  function reveal(sel) {
    const els = document.querySelectorAll(sel || 'section');
    const io = 'IntersectionObserver' in window && !JTS.reduce && !JTS.preview
      ? new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { threshold: 0.12 }) : null;
    els.forEach((s) => (io ? io.observe(s) : s.classList.add('on')));
  }

  // ---- 照片横排 ----
  function photos(box, list, tilt) {
    const ps = (list || []).filter((p) => p && p.photo);
    if (!ps.length) { box.remove(); return 0; }
    box.innerHTML = ps.map((p, i) => '<figure style="--r:' + (i % 2 ? tilt || 1.6 : -(tilt || 1.6)) + 'deg">' + JTS.media(p.photo) + '<figcaption>' + esc(p.caption || '') + '</figcaption></figure>').join('');
    JTS.hydrateMedia(box);
    return ps.length;
  }

  JTS.invite = { when, calendar, maps, countdown, schedule, rsvp, reveal, photos };
})();
