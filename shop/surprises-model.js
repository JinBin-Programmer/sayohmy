/* My Surprises: read the existing browser records without changing editor drafts,
   payment state, or the order-code store. Only explicit lookup calls the API. */
(function (root) {
  'use strict';
  const CODE = /^[A-HJ-NP-Z2-9]{9}$/;
  const CACHE = 'jts-surprises';
  const cleanCode = value => {
    const s = typeof value === 'string' ? value.trim().toUpperCase().replace(/[\s-]/g, '') : '';
    return CODE.test(s) ? s : '';
  };
  const showCode = c => cleanCode(c).replace(/(.{3})(.{3})(.{3})/, '$1-$2-$3');
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const time = v => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 8640000000000000 ? v : null;
  function shareUrl(raw) {
    if (typeof raw !== 'string' || raw.length > 2048) return null;
    try {
      const u = new URL(raw);
      if (u.username || u.password || u.search || u.hash || u.pathname === '/' ||
          (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(u.hostname)))) return null;
      return u.href;
    } catch (_) { return null; }
  }
  function normalize(raw, ids) {
    if (!obj(raw)) return null;
    const code = cleanCode(raw.code);
    if (!code) return null;
    const tpl = typeof raw.tpl === 'string' && ids.includes(raw.tpl) ? raw.tpl : null;
    return {
      code, tpl, unknownTemplate: (!!raw.tpl && !tpl) || raw.unknownTemplate === true,
      paid: typeof raw.paid === 'boolean' ? raw.paid : null,
      url: shareUrl(raw.url), until: time(raw.until), at: time(raw.at),
      status: { seen: time(raw.status && raw.status.seen), yes: time(raw.status && raw.status.yes) },
      replyCount: Array.isArray(raw.replies) ? raw.replies.length :
        (Number.isSafeInteger(raw.replyCount) && raw.replyCount >= 0 ? raw.replyCount : null),
      checkedAt: time(raw.checkedAt), missing: raw.missing === true
    };
  }
  function lookupRecord(j, code, ids, now = Date.now()) {
    if (!obj(j) || !obj(j.order) || cleanCode(j.order.code) !== cleanCode(code) || typeof j.order.paid !== 'boolean') return null;
    return normalize({ ...j.order, url: j.url, until: j.until, status: j.status, replies: j.replies, checkedAt: now }, ids);
  }
  function readRecords(storage, ids) {
    const rows = new Map(), editor = new Set();
    let unavailable = false;
    function read(key) {
      try { return JSON.parse(storage.getItem(key) || 'null'); }
      catch (_) { unavailable = true; return null; }
    }
    const cached = read(CACHE);
    if (obj(cached)) for (const item of Object.values(cached)) {
      const n = normalize(item, ids); if (n) rows.set(n.code, n);
    }
    // Prefer the latest editor-owned data to an older dashboard snapshot.
    const local = read('jts-codes');
    if (local !== null && !obj(local)) unavailable = true;
    if (obj(local)) for (const item of Object.values(local)) {
      const n = normalize(item, ids);
      if (n) {
        const cachedRow = rows.get(n.code);
        // Refresh snapshots are valid only while the editor's normalized
        // metadata is unchanged. Never overwrite editor sync/dirty fields.
        const signature = JSON.stringify(n);
        if (!(cachedRow && obj(cached) && cached[n.code] && cached[n.code].editorVersion === signature)) {
          rows.set(n.code, n);
        }
        editor.add(n.code);
      } else unavailable = true;
    }
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key || !key.startsWith('jts-bundle:')) continue;
        const list = read(key);
        if (Array.isArray(list)) for (const c of list) {
          const code = cleanCode(c);
          if (code && !rows.has(code)) rows.set(code, normalize({ code }, ids));
        }
      }
    } catch (_) { unavailable = true; }
    return { rows, editor, unavailable };
  }
  function remember(storage, item, ids) {
    try {
      const old = JSON.parse(storage.getItem(CACHE) || '{}');
      const saved = obj(old) ? old : {};
      // Store no message text, recipient names, project data, or signing keys.
      const local = JSON.parse(storage.getItem('jts-codes') || '{}');
      const record = obj(local) && Object.values(local).map(v => normalize(v,ids)).find(v => v && v.code === item.code);
      saved[item.code] = { ...item, editorVersion: record ? JSON.stringify(record) : null };
      storage.setItem(CACHE, JSON.stringify(saved));
      return true;
    } catch (_) { return false; }
  }
  function state(row, now = Date.now()) {
    if (row.missing) return 'missing';
    if (row.paid === false) return 'pending';
    if (row.url && row.until && row.until <= now) return 'expired';
    if (row.url) return 'published';
    if (row.paid === true) return row.unknownTemplate ? 'unverified' : row.tpl ? 'paid' : 'unused';
    return 'unverified';
  }
  function conflict(row, rows, drafts, editor) {
    if (!row.tpl) return false;
    return [...rows.values()].some(other => other.code !== row.code && other.tpl === row.tpl) ||
      (drafts.has(row.tpl) && !editor.has(row.code));
  }
  function listDrafts(keys, ids) {
    const known = new Set(ids);
    return new Set(keys.filter(k => typeof k === 'string' && k.startsWith('draft:') && known.has(k.slice(6))).map(k => k.slice(6)));
  }
  root.SOMSurprises = { cleanCode, showCode, normalize, lookupRecord, readRecords, remember, state, conflict, listDrafts };
})(globalThis);
