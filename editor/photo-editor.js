/* Local, dependency-free photo framing. Output is a normal image data URL, so
   existing schema fields, preview, project backups and publishing stay compatible. */
(function (root) {
  'use strict';
  const ratios = { original: null, square: 1, portrait: 4 / 5, story: 9 / 16, landscape: 16 / 9, classic: 3 / 2 };
  const initial = () => ({ ratio: 'original', turn: 0, zoom: 1, x: .5, y: .5 });
  const clamp = (value, low, high, fallback) => {
    const n = Number(value); return Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : fallback;
  };
  const turnOf = value => ((Math.round(Number.isFinite(Number(value)) ? Number(value) : 0) % 4) + 4) % 4;
  function geometry(width, height, state = initial()) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw Error('Invalid image dimensions');
    const turn = turnOf(state.turn), rw = turn % 2 ? height : width, rh = turn % 2 ? width : height;
    const fixedRatio = Object.prototype.hasOwnProperty.call(ratios, state.ratio) ? ratios[state.ratio] : null;
    const ratio = fixedRatio || rw / rh;
    const zoom = clamp(state.zoom, 1, 3, 1);
    const w = Math.min(rw, rh * ratio) / zoom;
    const h = w / ratio;
    const slackX = Math.max(0, rw - w), slackY = Math.max(0, rh - h);
    return {
      turn, rw, rh, width: w, height: h, slackX, slackY,
      x: slackX * clamp(state.x, 0, 1, .5), y: slackY * clamp(state.y, 0, 1, .5)
    };
  }
  function dimensions(crop, limit = 1600, upscale = false) {
    if (!Number.isFinite(limit) || limit <= 0) throw Error('Invalid output limit');
    const factor = Math.min(upscale ? Infinity : 1, limit / Math.max(crop.width, crop.height));
    return { width: Math.max(1, Math.round(crop.width * factor)), height: Math.max(1, Math.round(crop.height * factor)) };
  }
  // Dragging the displayed photo right moves the crop window left (and vice versa).
  function pan(state, crop, dx, dy, viewWidth, viewHeight) {
    const next = { ...state };
    if (viewWidth > 0 && crop.slackX > .01) next.x = clamp(state.x - dx * crop.width / viewWidth / crop.slackX, 0, 1, .5);
    if (viewHeight > 0 && crop.slackY > .01) next.y = clamp(state.y - dy * crop.height / viewHeight / crop.slackY, 0, 1, .5);
    return next;
  }
  function draw(canvas, image, crop, size, flatten) {
    canvas.width = size.width; canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('Canvas unavailable');
    if (flatten) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.save();
    ctx.scale(size.width / crop.width, size.height / crop.height);
    ctx.translate(-crop.x, -crop.y);
    // Map original source pixels to a clockwise-rotated coordinate system.
    if (crop.turn === 1) { ctx.translate(crop.rw, 0); ctx.rotate(Math.PI / 2); }
    else if (crop.turn === 2) { ctx.translate(crop.rw, crop.rh); ctx.rotate(Math.PI); }
    else if (crop.turn === 3) { ctx.translate(0, crop.rh); ctx.rotate(-Math.PI / 2); }
    ctx.drawImage(image, 0, 0);
    ctx.restore();
  }
  function isPhoto(src) {
    return typeof src === 'string' && /^data:image\/(?:jpe?g|png|webp);base64,/i.test(src);
  }
  function isAnimated(src) {
    if (/^data:image\/gif/i.test(src || '')) return true;
    if (!/^data:image\/(?:png|webp);base64,/i.test(src || '')) return false;
    // PNG acTL precedes IDAT; WebP animation is indicated in VP8X or ANIM.
    // Read binary chunks, not arbitrary substring matches inside compressed pixels.
    const binary = root.atob(src.slice(src.indexOf(',') + 1));
    const b = i => binary.charCodeAt(i);
    if (/^data:image\/png/i.test(src)) {
      if (binary.slice(0, 8) !== '\x89PNG\r\n\x1a\n') return false;
      for (let i = 8; i + 12 <= binary.length;) {
        const len = (b(i) * 0x1000000 + b(i + 1) * 0x10000 + b(i + 2) * 0x100 + b(i + 3));
        if (len > binary.length - i - 12) return false;
        const type = binary.slice(i + 4, i + 8);
        if (type === 'acTL') return true;
        if (type === 'IDAT' || type === 'IEND') return false;
        i += len + 12;
      }
    } else {
      if (binary.slice(0, 4) !== 'RIFF' || binary.slice(8, 12) !== 'WEBP') return false;
      for (let i = 12; i + 8 <= binary.length;) {
        const len = b(i + 4) + b(i + 5) * 0x100 + b(i + 6) * 0x10000 + b(i + 7) * 0x1000000;
        if (len > binary.length - i - 8) return false;
        const type = binary.slice(i, i + 4);
        if (type === 'ANIM' || type === 'ANMF' || (type === 'VP8X' && len && (b(i + 8) & 2))) return true;
        i += 8 + len + len % 2;
      }
    }
    return false;
  }
  const copyKeys = ['adjust','undo','title','hint','ratio','original','square','portrait','story','landscape','classic','left','right','zoom','horizontal','vertical','reset','cancel','apply','loading','failed','animated','unsupported','preview','size'];
  const words = {
    en: ['Adjust photo','Undo adjustment','Adjust your photo','Choose a frame, then drag the photo or use the position sliders. The original stays unchanged until you apply.','Frame','Original','Square 1:1','Portrait 4:5','Story 9:16','Landscape 16:9','Classic 3:2','Rotate left','Rotate right','Zoom','Horizontal position','Vertical position','Reset framing','Cancel','Apply photo','Loading photo…','Could not adjust this photo. Your original is unchanged.','Animated images are kept as they are to preserve their animation.','Photo adjustment is unavailable in this browser.','Cropped photo preview','Output: {w} × {h} px'],
    zh: ['调整照片','撤销调整','调整你的照片','选择画幅，再拖动照片或使用位置滑杆。确认前不会修改原照片。','画幅','原比例','正方形 1:1','竖版 4:5','全屏竖版 9:16','横版 16:9','经典 3:2','向左旋转','向右旋转','缩放','水平位置','垂直位置','重置画幅','取消','应用照片','正在加载照片…','无法调整这张照片，原照片未改变。','为了保留动画效果，动图会保持原样。','此浏览器暂不支持照片调整。','裁剪预览','输出：{w} × {h} 像素'],
    'zh-Hant': ['調整照片','復原調整','調整你的照片','選擇畫幅，再拖動照片或使用位置滑桿。確認前不會修改原照片。','畫幅','原比例','正方形 1:1','直式 4:5','全螢幕直式 9:16','橫式 16:9','經典 3:2','向左旋轉','向右旋轉','縮放','水平位置','垂直位置','重設畫幅','取消','套用照片','正在載入照片…','無法調整這張照片，原照片未改變。','為了保留動畫效果，動圖會維持原樣。','此瀏覽器暫不支援照片調整。','裁剪預覽','輸出：{w} × {h} 像素'],
    ms: ['Laras foto','Buat asal pelarasan','Laras foto anda','Pilih bingkai, kemudian seret foto atau gunakan peluncur kedudukan. Foto asal kekal sehingga anda guna pelarasan.','Bingkai','Asal','Segi empat 1:1','Potret 4:5','Cerita 9:16','Landskap 16:9','Klasik 3:2','Putar kiri','Putar kanan','Zum','Kedudukan mendatar','Kedudukan menegak','Set semula bingkai','Batal','Guna foto','Memuatkan foto…','Foto ini tidak dapat dilaras. Foto asal tidak berubah.','Imej beranimasi dikekalkan untuk memelihara animasinya.','Pelarasan foto tidak tersedia dalam pelayar ini.','Pratonton foto dipotong','Output: {w} × {h} piksel'],
    id: ['Sesuaikan foto','Urungkan penyesuaian','Sesuaikan foto Anda','Pilih bingkai, lalu seret foto atau gunakan penggeser posisi. Foto asli tidak berubah sampai Anda menerapkan penyesuaian.','Bingkai','Asli','Persegi 1:1','Potret 4:5','Cerita 9:16','Lanskap 16:9','Klasik 3:2','Putar kiri','Putar kanan','Zoom','Posisi horizontal','Posisi vertikal','Atur ulang bingkai','Batal','Terapkan foto','Memuat foto…','Foto ini tidak dapat disesuaikan. Foto asli tidak berubah.','Gambar animasi dipertahankan agar animasinya tidak hilang.','Penyesuaian foto tidak tersedia di browser ini.','Pratinjau foto dipotong','Hasil: {w} × {h} piksel'],
    es: ['Ajustar foto','Deshacer ajuste','Ajusta tu foto','Elige un marco y arrastra la foto o usa los controles de posición. La original no cambia hasta que apliques.','Marco','Original','Cuadrado 1:1','Retrato 4:5','Historia 9:16','Horizontal 16:9','Clásico 3:2','Girar a la izquierda','Girar a la derecha','Zoom','Posición horizontal','Posición vertical','Restablecer encuadre','Cancelar','Aplicar foto','Cargando foto…','No se pudo ajustar esta foto. La original no ha cambiado.','Las imágenes animadas se mantienen intactas para conservar la animación.','El ajuste de fotos no está disponible en este navegador.','Vista previa del recorte','Salida: {w} × {h} px'],
    pt: ['Ajustar foto','Desfazer ajuste','Ajuste sua foto','Escolha um enquadramento e arraste a foto ou use os controles de posição. A original não muda até aplicar.','Enquadramento','Original','Quadrado 1:1','Retrato 4:5','Story 9:16','Paisagem 16:9','Clássico 3:2','Girar à esquerda','Girar à direita','Zoom','Posição horizontal','Posição vertical','Redefinir enquadramento','Cancelar','Aplicar foto','Carregando foto…','Não foi possível ajustar a foto. A original não foi alterada.','Imagens animadas são mantidas intactas para preservar a animação.','O ajuste de fotos não está disponível neste navegador.','Prévia da foto recortada','Saída: {w} × {h} px'],
    fr: ['Ajuster la photo','Annuler l’ajustement','Ajustez votre photo','Choisissez un cadre, puis faites glisser la photo ou utilisez les curseurs. L’original reste intact jusqu’à validation.','Cadre','Original','Carré 1:1','Portrait 4:5','Story 9:16','Paysage 16:9','Classique 3:2','Tourner à gauche','Tourner à droite','Zoom','Position horizontale','Position verticale','Réinitialiser le cadrage','Annuler','Appliquer la photo','Chargement de la photo…','Impossible d’ajuster cette photo. L’original est intact.','Les images animées restent intactes pour conserver leur animation.','L’ajustement de photo n’est pas disponible dans ce navigateur.','Aperçu du recadrage','Sortie : {w} × {h} px'],
    de: ['Foto anpassen','Anpassung rückgängig','Foto anpassen','Wähle einen Rahmen und ziehe das Foto oder nutze die Positionsregler. Das Original bleibt bis zur Übernahme unverändert.','Rahmen','Original','Quadrat 1:1','Hochformat 4:5','Story 9:16','Querformat 16:9','Klassisch 3:2','Nach links drehen','Nach rechts drehen','Zoom','Horizontale Position','Vertikale Position','Rahmen zurücksetzen','Abbrechen','Foto übernehmen','Foto wird geladen…','Das Foto konnte nicht angepasst werden. Das Original ist unverändert.','Animierte Bilder bleiben unverändert, damit die Animation erhalten bleibt.','Die Fotoanpassung ist in diesem Browser nicht verfügbar.','Vorschau des Ausschnitts','Ausgabe: {w} × {h} px'],
    ja: ['写真を調整','調整を元に戻す','写真を調整する','画角を選び、写真をドラッグするか位置スライダーを使ってください。適用するまでは元の写真は変わりません。','画角','元の比率','正方形 1:1','縦長 4:5','ストーリー 9:16','横長 16:9','クラシック 3:2','左に回転','右に回転','ズーム','横位置','縦位置','画角をリセット','キャンセル','写真を適用','写真を読み込み中…','写真を調整できませんでした。元の写真は変更されていません。','アニメーションを保持するため、動く画像はそのまま保存します。','このブラウザーでは写真の調整をご利用いただけません。','トリミングのプレビュー','出力：{w} × {h} px'],
    ko: ['사진 조정','조정 되돌리기','사진 조정하기','프레임을 선택하고 사진을 끌거나 위치 슬라이더를 사용하세요. 적용 전에는 원본 사진이 변경되지 않습니다.','프레임','원본 비율','정사각형 1:1','세로 4:5','스토리 9:16','가로 16:9','클래식 3:2','왼쪽으로 회전','오른쪽으로 회전','확대','가로 위치','세로 위치','프레임 초기화','취소','사진 적용','사진 불러오는 중…','사진을 조정하지 못했습니다. 원본 사진은 변경되지 않았습니다.','애니메이션을 유지하기 위해 움직이는 이미지는 그대로 보존됩니다.','이 브라우저에서는 사진 조정을 사용할 수 없습니다.','자른 사진 미리보기','출력: {w} × {h} px']
  };
  const staleCopy = {
    en: 'The photo changed while you were adjusting it. Open the current photo to try again.',
    zh: '调整期间照片已发生变化，请重新打开当前照片再调整。',
    'zh-Hant': '調整期間照片已發生變化，請重新開啟目前的照片再調整。',
    ms: 'Foto berubah semasa pelarasan. Buka foto semasa untuk mencuba lagi.',
    id: 'Foto berubah saat disesuaikan. Buka foto saat ini untuk mencoba lagi.',
    es: 'La foto cambió durante el ajuste. Abre la foto actual para volver a intentarlo.',
    pt: 'A foto mudou durante o ajuste. Abra a foto atual para tentar novamente.',
    fr: 'La photo a changé pendant l’ajustement. Ouvrez la photo actuelle pour réessayer.',
    de: 'Das Foto wurde während der Anpassung geändert. Öffne das aktuelle Foto erneut.',
    ja: '調整中に写真が変更されました。現在の写真を開き直してください。',
    ko: '조정 중 사진이 변경되었습니다. 현재 사진을 다시 열어 주세요.'
  };
  function copy(lang, key, vars) {
    if (key === 'stale') return staleCopy[lang] || staleCopy.en;
    const text = (words[lang] || words.en)[copyKeys.indexOf(key)] || key;
    return text.replace(/\{(\w+)\}/g, (m, k) => vars && k in vars ? vars[k] : m);
  }

  function mount(dialog, language, notify) {
    const $ = id => dialog.querySelector('#' + id);
    const canvas = $('photoCanvas'), ratio = $('photoRatio'), zoom = $('photoZoom'), x = $('photoX'), y = $('photoY');
    const apply = $('photoApply'), status = $('photoEditorStatus'), size = $('photoSize'), controls = $('photoControls');
    let active = null, drag = null, frame = 0;
    const tr = (key, vars) => copy(active ? active.lang : language(), key, vars);
    function translate() {
      dialog.querySelectorAll('[data-photo-t]').forEach(el => { el.textContent = tr(el.dataset.photoT); });
      for (const option of ratio.options) option.textContent = tr(option.value);
      canvas.setAttribute('aria-label', tr('preview'));
      $('photoClose').setAttribute('aria-label', tr('cancel'));
    }
    function paint() {
      const session = active;
      if (!session || !session.image) return;
      try {
        const current = session.state, crop = geometry(session.image.naturalWidth, session.image.naturalHeight, current);
        session.crop = crop;
        draw(canvas, session.image, crop, dimensions(crop, 640, true), false);
        ratio.value = current.ratio; zoom.value = String(Math.round(current.zoom * 100));
        $('photoZoomValue').textContent = zoom.value + '%';
        x.value = String(Math.round(current.x * 100)); y.value = String(Math.round(current.y * 100));
        x.disabled = crop.slackX < .01; y.disabled = crop.slackY < .01;
        canvas.dataset.movable = String(!x.disabled || !y.disabled);
        const output = dimensions(crop);
        size.textContent = tr('size', { w: output.width, h: output.height });
        status.textContent = ''; apply.disabled = false;
      } catch (_) { status.textContent = tr('failed'); apply.disabled = true; }
    }
    function schedule() {
      if (frame) return;
      frame = root.requestAnimationFrame(() => { frame = 0; paint(); });
    }
    function finish(result) {
      const session = active;
      if (!session) return;
      active = null; drag = null;
      if (frame) root.cancelAnimationFrame(frame);
      frame = 0;
      canvas.width = canvas.height = 1; canvas.hidden = true;
      if (dialog.open) dialog.close();
      session.resolve(result);
    }
    function change(key, value, center) {
      if (!active || !active.image) return;
      active.state[key] = value;
      if (center) { active.state.x = .5; active.state.y = .5; }
      schedule();
    }
    ratio.addEventListener('change', () => change('ratio', ratio.value, true));
    zoom.addEventListener('input', () => change('zoom', Number(zoom.value) / 100));
    x.addEventListener('input', () => change('x', Number(x.value) / 100));
    y.addEventListener('input', () => change('y', Number(y.value) / 100));
    $('photoLeft').addEventListener('click', () => { if (active) change('turn', turnOf(active.state.turn - 1), true); });
    $('photoRight').addEventListener('click', () => { if (active) change('turn', turnOf(active.state.turn + 1), true); });
    $('photoReset').addEventListener('click', () => { if (active && active.image) { active.state = initial(); schedule(); } });
    $('photoCancel').addEventListener('click', () => finish(null));
    $('photoClose').addEventListener('click', () => finish(null));
    dialog.addEventListener('cancel', event => { event.preventDefault(); finish(null); });
    dialog.addEventListener('close', () => { if (!dialog.open && active) finish(null); });
    canvas.addEventListener('pointerdown', event => {
      if (!active || !active.crop || canvas.dataset.movable !== 'true' || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    canvas.addEventListener('pointermove', event => {
      if (!active || !drag || event.pointerId !== drag.id) return;
      const rect = canvas.getBoundingClientRect(), current = active.state;
      const crop = geometry(active.image.naturalWidth, active.image.naturalHeight, current);
      active.state = pan(current, crop, event.clientX - drag.x, event.clientY - drag.y, rect.width, rect.height);
      drag.x = event.clientX; drag.y = event.clientY;
      schedule();
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => canvas.addEventListener(type, event => { if (drag && event.pointerId === drag.id) drag = null; }));
    apply.addEventListener('click', () => {
      if (!active || !active.image || apply.disabled) return;
      const session = active;
      try {
        const crop = geometry(session.image.naturalWidth, session.image.naturalHeight, session.state);
        // Applying an unchanged crop avoids another JPEG encoding.
        if (!crop.turn && crop.slackX < .01 && crop.slackY < .01) { finish(session.src); return; }
        const out = dialog.ownerDocument.createElement('canvas'), flatten = /^data:image\/jpe?g/i.test(session.src);
        draw(out, session.image, crop, dimensions(crop), flatten);
        const result = out.toDataURL(flatten ? 'image/jpeg' : 'image/png', .88);
        out.width = out.height = 1;
        if (!isPhoto(result)) throw Error('Invalid crop');
        finish(result);
      } catch (_) { status.textContent = tr('failed'); }
    });
    return {
      open(src) {
        const lang = language();
        if (active || !isPhoto(src)) return Promise.resolve(null);
        if (typeof dialog.showModal !== 'function') { notify(copy(lang, 'unsupported')); return Promise.resolve(null); }
        try { if (isAnimated(src)) { notify(copy(lang, 'animated')); return Promise.resolve(null); } }
        catch (_) { notify(copy(lang, 'failed')); return Promise.resolve(null); }
        return new Promise(resolve => {
          const session = { src, lang, state: initial(), resolve, image: null, crop: null };
          active = session;
          translate(); controls.disabled = true; apply.disabled = true;
          canvas.hidden = true; size.textContent = ''; status.textContent = tr('loading');
          try { dialog.showModal(); } catch (_) { active = null; notify(copy(lang, 'unsupported')); resolve(null); return; }
          const image = new root.Image();
          image.onload = () => {
            if (active !== session) return;
            session.image = image; controls.disabled = false; canvas.hidden = false; paint();
          };
          image.onerror = () => { if (active === session) status.textContent = tr('failed'); };
          image.src = src;
        });
      }
    };
  }
  root.SOMPhotoEditor = { initial, geometry, dimensions, pan, draw, isPhoto, isAnimated, copy, turnOf, mount };
})(globalThis);
