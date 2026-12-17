/* One silent, non-interactive template iframe at a time; no GIF downloads. */
(() => {
  'use strict';
  const scenes = globalThis.SOM_PREVIEW_SCENES;
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null, pending = 0, next = 0, resize = null;
  function close() {
    clearTimeout(pending); clearTimeout(next);
    if (resize) resize.disconnect();
    resize = null;
    if (!current) return;
    const { card, frame, button } = current;
    current = null;
    frame.remove();
    card.classList.remove('is-previewing','is-preview-ready');
    button.setAttribute('aria-pressed','false');
  }
  function start(card, explicit = false) {
    clearTimeout(pending);
    if (current?.card === card) return;
    close();
    if (!card.isConnected || (!explicit && reduced.matches)) return;
    const slot = card.querySelector('.som-preview-window');
    const button = card.querySelector('.som-preview-toggle');
    const frame = document.createElement('iframe');
    const token = { card, frame, button };
    current = token;
    frame.title = card.dataset.previewName;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden','true');
    frame.setAttribute('allow',"autoplay 'none'");
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    frame.className = 'som-preview-frame';
    const fit = () => {
      const scale = Math.min(slot.clientWidth / 390, slot.clientHeight / 760);
      frame.style.transform = 'scale(' + scale + ')';
    };
    const source = (step) => {
      const url = new URL(card.dataset.previewUrl, location.href);
      url.searchParams.set('step', step);
      return url.href;
    };
    const highlight = scenes[card.dataset.tpl] || 'cover';
    const first = reduced.matches ? highlight : 'cover';
    let stage = first;
    frame.addEventListener('load', () => {
      if (current !== token) return;
      // An iframe load event also fires for browser/server error pages.
      try {
        const J=frame.contentWindow.JTS;
        if(!J?.fields||J.schema?.id!==card.dataset.tpl||J.preview?.step!==stage)return;
      } catch { return; }
      card.classList.add('is-preview-ready');
      fit();
      if (stage === 'cover' && highlight !== 'cover' && !reduced.matches) {
        next = setTimeout(() => {
          if (current !== token) return;
          stage = highlight;
          card.classList.remove('is-preview-ready');
          frame.src = source(stage);
        }, 3200);
      }
    });
    frame.src = source(first);
    card.classList.add('is-previewing');
    button.setAttribute('aria-pressed','true');
    slot.append(frame);
    fit();
    if ('ResizeObserver' in window) { resize = new ResizeObserver(fit); resize.observe(slot); }
  }
  function mount(grid) {
    close();
    grid.querySelectorAll('.tpl[data-tpl]').forEach(card => {
      const img = card.querySelector('.som-preview-poster');
      if (img.dataset.src) {
        img.addEventListener('load', () => card.classList.add('has-new-poster'), { once:true });
        img.addEventListener('error', () => { img.hidden = true; }, { once:true });
        img.src = img.dataset.src;
      } else img.hidden = true;
      const button = card.querySelector('.som-preview-toggle');
      card.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || !hover.matches || reduced.matches) return;
        clearTimeout(pending);
        pending = setTimeout(() => start(card), 180);
      });
      card.addEventListener('pointerleave', e => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(pending);
        if (current?.card === card && !card.contains(document.activeElement)) close();
      });
      card.addEventListener('focusout', e => {
        if (current?.card === card && !card.contains(e.relatedTarget) && !card.matches(':hover')) close();
      });
      button.addEventListener('click', () => {
        if (current?.card === card) close(); else start(card, true);
      });
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
  window.addEventListener('pagehide', close);
  globalThis.SOMPreview = { mount, close };
})();
