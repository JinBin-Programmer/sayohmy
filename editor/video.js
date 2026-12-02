/* =========================================================
   视频：检查能不能放、太大就在浏览器里压小
   - 页面最后要放上 Cloudflare（单个文件 25MB 以内），视频又会被 base64 放大 1/3，
     所以每段视频压完要在 LIMIT 以内
   - 压缩是把视频边放边录（MediaRecorder），视频多长就要多久
   ========================================================= */
window.JTSVideo = (function () {
  const LIMIT = 12 * 1024 * 1024;     // 压完以后最多 12MB
  const MAX_SEC = 60;                 // 最长 60 秒
  const SHORT_SIDE = 720;             // 压缩后短边 720px，手机上看很清楚
  const SAFE_TYPES = /^video\/(mp4|webm)$/i;

  // 优先录成 mp4（iPhone、安卓、电脑都能放）；只能录 webm 的浏览器（比如 Firefox）退而求其次
  function recordType() {
    if (!window.MediaRecorder) return '';
    return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      .find((t) => MediaRecorder.isTypeSupported(t)) || '';
  }

  // 读出时长和大小；这台设备放不了的格式（比如 iPhone 的 HEVC 在电脑上）会失败
  function probe(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), v = document.createElement('video');
      v.preload = 'metadata'; v.muted = true; v.playsInline = true;
      const done = (ok) => { const info = { duration: v.duration, width: v.videoWidth, height: v.videoHeight }; URL.revokeObjectURL(url); ok ? res(info) : rej(new Error('unplayable')); };
      v.onloadedmetadata = () => done(v.videoWidth > 0 && isFinite(v.duration));
      v.onerror = () => done(false);
      setTimeout(() => done(false), 15000);
      v.src = url;
    });
  }

  // 看要不要压：太大、或者不是到处都能放的格式（.mov 之类）
  async function plan(file) {
    const info = await probe(file);
    if (info.duration > MAX_SEC + 0.5) return { info, action: 'tooLong' };
    const ok = file.size <= LIMIT && SAFE_TYPES.test(file.type);
    if (ok) return { info, action: 'keep' };
    return { info, action: recordType() ? 'compress' : 'cannot' };
  }

  // 一定要在用户点了按钮之后调用（浏览器规定：要有手势才能带声音播放、开 AudioContext）
  async function compress(file, onProgress) {
    const type = recordType();
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.src = url; v.playsInline = true; v.preload = 'auto';
    await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('unplayable')); });
    const k = Math.min(1, SHORT_SIDE / Math.min(v.videoWidth, v.videoHeight));
    const w = Math.round(v.videoWidth * k / 2) * 2, h = Math.round(v.videoHeight * k / 2) * 2;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const stream = canvas.captureStream(30);
    // 声音：经过 AudioContext 录下来，但不接喇叭 —— 压缩时不会突然放出声音
    let ac = null;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const src = ac.createMediaElementSource(v), dest = ac.createMediaStreamDestination();
      src.connect(dest);
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      await ac.resume();
    } catch (e) { ac = null; }
    // 按时长算码率，保证压完在 LIMIT 以内
    const secs = Math.max(1, v.duration);
    const vbps = Math.max(500000, Math.min(2500000, Math.floor((LIMIT * 8 * 0.85) / secs) - 96000));
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: vbps, audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((res) => { rec.onstop = res; });
    let drawing = true;
    const draw = () => {
      if (!drawing) return;
      ctx.drawImage(v, 0, 0, w, h);
      if (onProgress) onProgress(Math.min(1, v.currentTime / secs));
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else requestAnimationFrame(draw);
    };
    v.onended = () => { drawing = false; if (rec.state !== 'inactive') rec.stop(); };
    rec.start(1000);
    await v.play();
    draw();
    await stopped;
    URL.revokeObjectURL(url);
    if (ac) ac.close();
    const blob = new Blob(chunks, { type: type.split(';')[0] });
    if (!blob.size) throw new Error('empty');
    return blob;
  }

  return { plan, compress, LIMIT, MAX_SEC, webmOnly: () => /webm/.test(recordType()) };
})();
