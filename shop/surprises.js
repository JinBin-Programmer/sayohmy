(function () {
  'use strict';
  const $ = id => document.getElementById(id), M = SOMSurprises, ids = JTS_TEMPLATES.slice();
  let storage;
  try { storage = window.localStorage; } catch (_) {}
  let lang = JTS.guessLang();
  try { lang = JTS.langOk(storage.getItem('jts-ui')) || lang; } catch (_) {}
  const requested = JTS.langOk(new URLSearchParams(location.search).get('lang'));
  if (requested) lang = requested;
  const t = key => SOMSurprisesCopy.copy(lang,key);
  let {rows, editor, unavailable} = M.readRecords(storage, ids);
  let drafts = new Set(), draftFailed = false, draftsReady = false, filter = 'all', rendered = false;
  let busy = new Set(), noticeTimer, recovering = false, langSeq = 0;
  function warn() { unavailable = true; $('storageWarning').hidden = false; }
  function notice(key) {
    $('notice').textContent = t(key); $('notice').hidden = false;
    clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 4000);
  }
  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }
  function action(key, cb, primary = false) {
    const b = el('button','ms-button' + (primary ? ' ms-primary' : ''),t(key)); b.type = 'button'; b.addEventListener('click', cb); return b;
  }
  function link(key, href, primary = false, external = false) {
    const a = el('a','ms-button' + (primary ? ' ms-primary' : ''),t(key)); a.href = href;
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function templateName(tpl) { return JTS.schemas[tpl] ? JTS.resolve(JTS.schemas[tpl].name,lang) : tpl || t('code'); }
  function date(ms) { return new Date(ms).toLocaleDateString(JTS.langInfo(lang).html || lang,{year:'numeric',month:'short',day:'numeric'}); }
  function when(ms) { return new Date(ms).toLocaleString(JTS.langInfo(lang).html || lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}); }
  function thumb(tpl) {
    const box = el('div','ms-thumb','♡'); box.setAttribute('aria-hidden','true');
    if (JTS.schemas[tpl]) {
      box.style.background = JTS.schemas[tpl].thumb;
      const img = el('img'); img.alt = ''; img.loading = 'lazy';
      const posterLang = lang === 'ms' ? 'ms' : /^zh/.test(lang) ? 'zh' : 'en';
      img.src = 'shop/thumbs/' + posterLang + '/' + tpl + '.jpg';
      img.addEventListener('error',() => img.remove()); box.replaceChildren(img);
    }
    return box;
  }
  function cardBase(tpl, title, state) {
    const card = el('article','ms-card'), body = el('div','ms-card-body'), head = el('div','ms-card-top');
    const badge = el('span','ms-chip',t(state)); badge.dataset.state = state;
    head.append(el('h3','',title),badge); body.append(head); card.append(thumb(tpl),body);
    return {card,body,actions:el('div','ms-actions')};
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); notice('copied'); }
    catch (_) { notice('copyFailed'); }
  }
  function downloadQR(url) {
    try {
      const q = window.qrcode(0,'M'); q.addData(url); q.make();
      const count = q.getModuleCount(), cell = 10, canvas = document.createElement('canvas');
      canvas.width = canvas.height = (count+8)*cell;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle = '#272126';
      for(let r=0;r<count;r++) for(let c=0;c<count;c++) if(q.isDark(r,c)) ctx.fillRect((c+4)*cell,(r+4)*cell,cell,cell);
      canvas.toBlob(blob => {
        if (!blob) { notice('failed'); return; }
        const a = document.createElement('a'), src = URL.createObjectURL(blob);
        a.href = src; a.download = 'sayohmy-recipient-qr.png';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(src),1000);
      });
    } catch (_) { notice('failed'); }
  }
  function draftCard(tpl) {
    const {card,body,actions} = cardBase(tpl,templateName(tpl),'draft');
    const linked = [...rows.values()].some(o => o.tpl === tpl);
    if (linked) body.append(el('p','',t('linkedDraft')));
    else if (!unavailable) actions.append(link('resume','editor.html?t='+encodeURIComponent(tpl),true));
    if (actions.childNodes.length) body.append(actions);
    return card;
  }
  function orderCard(o) {
    const state = M.state(o), {card,body,actions} = cardBase(o.tpl,o.unknownTemplate ? t('unknownTemplate') : o.tpl ? templateName(o.tpl) : t('code'),state);
    // Mask the editing key. Only explicit copy puts it on the clipboard.
    const key = el('details','ms-key');
    key.append(el('summary','',t('code')+' · •••-•••-'+o.code.slice(-3)),el('code','',M.showCode(o.code)));
    body.append(key);
    if (state === 'published' || state === 'expired') {
      if (o.until) body.append(el('p','',t('expires')+': '+date(o.until)));
      const activity = [];
      if (o.status.seen) activity.push(t('seen')+' '+when(o.status.seen));
      if (o.status.yes) activity.push(t('yes')+' '+when(o.status.yes));
      if (o.replyCount != null) activity.push(t('replies')+': '+o.replyCount);
      if (activity.length) body.append(el('p','',activity.join(' · ')));
    }
    const conflict = M.conflict(o,rows,drafts,editor);
    if (conflict) body.append(el('p','ms-conflict',t('conflict')));
    // No editor entry until both storage sources have been checked. A recovered
    // code cannot use an ambiguous draft belonging to another project.
    if (draftsReady && !draftFailed && !unavailable && !conflict && !o.missing && JTS.schemas[o.tpl] &&
        (o.paid !== null || o.url)) actions.append(link('edit','editor.html?t='+encodeURIComponent(o.tpl)+'&c='+encodeURIComponent(M.showCode(o.code)),true));
    if (state === 'unused' && !o.unknownTemplate && !unavailable && !draftFailed && draftsReady) {
      body.append(el('p','',t('unusedHelp')));
      actions.append(link('choose','index.html?code='+encodeURIComponent(M.showCode(o.code)),true));
    }
    actions.append(action('copyCode',() => copy(M.showCode(o.code))));
    if (state === 'published' && o.url) {
      const own = o.url + '?me';
      actions.append(action('copyLink',() => copy(o.url)),link('openLink',own,false,true),action('qr',() => downloadQR(o.url)));
    }
    const refresh = action('refresh',async () => {
      const result = await lookup(o.code); notice(result);
    });
    refresh.disabled = busy.has(o.code);
    if (refresh.disabled) refresh.setAttribute('aria-busy','true');
    actions.append(refresh); body.append(actions);
    return card;
  }
  function render() {
    if (!rendered) return;
    const now = Date.now(), q = $('search').value.trim().toLocaleLowerCase(lang), qCode = q.replace(/[\s-]/g,'');
    const orders = [...rows.values()].sort((a,b)=>(b.at||0)-(a.at||0)||a.code.localeCompare(b.code));
    $('draftCount').textContent = draftFailed ? '—' : drafts.size;
    $('orderCount').textContent = unavailable && !rows.size ? '—' : rows.size;
    $('liveCount').textContent = orders.filter(o=>M.state(o,now)==='published').length;
    const found = [];
    if (filter === 'all' || filter === 'order' || filter === 'published') {
      for (const o of orders) {
        if (filter === 'published' && M.state(o,now)!=='published') continue;
        if (q && !templateName(o.tpl).toLocaleLowerCase(lang).includes(q) &&
            !(qCode && o.code.toLowerCase().includes(qCode)) && !(o.tpl||'').includes(q)) continue;
        found.push(orderCard(o));
      }
    }
    if (filter === 'all' || filter === 'draft') {
      for(const tpl of drafts) if(!q || templateName(tpl).toLocaleLowerCase(lang).includes(q)||tpl.includes(q)) found.push(draftCard(tpl));
    }
    $('cards').replaceChildren(...found);
    $('loading').hidden = draftsReady;
    const empty = draftsReady && !unavailable && !draftFailed && !rows.size && !drafts.size;
    $('empty').hidden = !empty || !!q || filter !== 'all';
    $('resultsEmpty').hidden = !draftsReady || found.length > 0 || !$('empty').hidden || (unavailable && !rows.size && !drafts.size);
    $('storageWarning').hidden = !unavailable && !draftFailed;
    for(const button of $('filters').querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
  }
  async function lookup(code) {
    if (busy.has(code)) return 'checking';
    busy.add(code); render();
    try {
      const controller = new AbortController();
      const timer = setTimeout(()=>controller.abort(),12000);
      let res,j;
      try {
        res = await fetch('api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code}),cache:'no-store',signal:controller.signal});
        if (!/json/i.test(res.headers.get('content-type')||'')) return 'failed';
        j = await res.json();
      } finally { clearTimeout(timer); }
      if (res.status === 404 && j.error === 'not_found') {
        if (rows.has(code)) {
          const n = {...rows.get(code),missing:true,checkedAt:Date.now(),url:null};
          rows.set(code,n); if(!M.remember(storage,n,ids)) warn();
        }
        return 'notFound';
      }
      if (!res.ok) return 'failed';
      const n = M.lookupRecord(j,code,ids);
      if (!n) return 'failed';
      rows.set(code,n);
      if (!M.remember(storage,n,ids)) warn();
      return 'found';
    } catch (_) { return 'failed'; }
    finally { busy.delete(code); render(); }
  }
  $('filters').addEventListener('click',e => {
    const b=e.target.closest('[data-filter]'); if (b) { filter=b.dataset.filter; render(); b.focus(); }
  });
  $('search').addEventListener('input',render);
  $('recoverForm').addEventListener('submit',async e => {
    e.preventDefault();
    if (recovering || !rendered || !draftsReady) return;
    const code=M.cleanCode($('orderInput').value);
    if(!code) { $('recoverStatus').textContent=t('invalid'); return; }
    recovering=true; $('recoverButton').disabled=true; $('recoverStatus').textContent=t('checking');
    try {
      const result=await lookup(code);
      $('recoverStatus').textContent=t(result);
      if (result==='found') { $('orderInput').value=''; filter='order'; $('search').value=''; render(); }
    } finally { recovering=false; $('recoverButton').disabled=false; }
  });
  for(const l of JTS.LANGS) { const opt=el('option','',l.name); opt.value=l.id; $('language').append(opt); }
  async function paintLang() {
    const seq=++langSeq;
    await Promise.all([JTS.loadDict(lang,'ui'),JTS.loadDict(lang,'page')]);
    if (seq!==langSeq) return;
    document.documentElement.lang=JTS.langInfo(lang).html||lang;
    document.title=t('title')+' · Say Oh My!';
    document.querySelectorAll('[data-copy]').forEach(node=>{ node.textContent=t(node.dataset.copy); });
    document.querySelectorAll('[data-placeholder]').forEach(node=>{ node.placeholder=t(node.dataset.placeholder); node.setAttribute('aria-label',node.placeholder); });
    $('language').value=lang; rendered=true; $('recoverButton').disabled = recovering || !draftsReady; render();
  }
  $('language').addEventListener('change',async e=>{
    lang=JTS.langOk(e.target.value)||'en';
    try { storage.setItem('jts-ui',lang); } catch (_) { warn(); }
    $('recoverStatus').textContent=''; await paintLang();
  });
  if (requested) try { storage.setItem('jts-ui',lang); } catch (_) { warn(); }
  let loadSeq = 0, draftStore;
  async function reloadCollection() {
    const seq = ++loadSeq;
    const current = M.readRecords(storage,ids);
    let nextDrafts = new Set(), nextFailed = false;
    try { draftStore ||= SOMLocalDrafts.createStore(window.indexedDB); nextDrafts = M.listDrafts(await draftStore.keys(),ids); }
    catch (_) { nextFailed = true; }
    if (seq !== loadSeq || busy.size) return;
    rows = current.rows; editor = current.editor; unavailable = current.unavailable;
    drafts = nextDrafts; draftFailed = nextFailed; draftsReady = true; if (rendered && !recovering) $('recoverButton').disabled=false; render();
  }
  window.addEventListener('storage', e => {
    if (e.key === null || e.key === 'jts-codes' || e.key === 'jts-surprises' || (e.key && e.key.startsWith('jts-bundle:'))) reloadCollection();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) reloadCollection();
  });
  window.addEventListener('pageshow', e => { if(e.persisted) reloadCollection(); });
  async function start() {
    await Promise.all(ids.map(id => new Promise(resolve => {
      const s=document.createElement('script'); s.src='templates/'+id+'/schema.js'; s.onload=s.onerror=resolve; document.head.append(s);
    })));
    // Use key-only reads, never load full drafts or their media.
    await reloadCollection();
    await paintLang();
  }
  start();
})();
