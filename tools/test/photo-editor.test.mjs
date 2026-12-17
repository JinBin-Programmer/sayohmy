// Crop geometry and pixel-level regression checks. The geometry tests need only
// Node. If @napi-rs/canvas is installed, the real Canvas drawing path is tested too.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';
const context = { atob };
vm.createContext(context);
vm.runInContext(await readFile(new URL('../../editor/photo-editor.js', import.meta.url), 'utf8'), context);
const { initial, geometry, dimensions, pan, draw, isPhoto, isAnimated, copy, turnOf } = context.SOMPhotoEditor;
const approx = (actual, expected, epsilon = 1e-8) => assert.ok(Math.abs(actual - expected) < epsilon, actual + ' != ' + expected);
const asJSON = value => JSON.parse(JSON.stringify(value));

assert.equal(turnOf(-1), 3);
assert.equal(turnOf(5), 1);
assert.equal(turnOf(Infinity), 0);
assert.deepEqual(asJSON(dimensions(geometry(4000, 3000))), { width: 1600, height: 1200 });
assert.deepEqual(asJSON(dimensions(geometry(20, 10))), { width: 20, height: 10 });
assert.deepEqual(asJSON(dimensions(geometry(20, 10), 640, true)), { width: 640, height: 320 });
assert.throws(() => geometry(0, 20));
assert.throws(() => geometry(NaN, 20));

const formats = { original: null, square: 1, portrait: 4/5, story: 9/16, landscape: 16/9, classic: 3/2 };
let tested = 0;
for (const [width,height] of [[4000,3000],[3000,4000],[1600,1600],[1,10000],[10000,1]]) {
  for (let turn = 0; turn < 4; turn++) {
    for (const [ratio,aspect] of Object.entries(formats)) {
      for (const zoom of [1,1.15,2,3]) for (const x of [0,.5,1]) for (const y of [0,.5,1]) {
        const a = geometry(width,height,{ratio,turn,zoom,x,y});
        const { rw,rh } = a;
        assert.ok(a.x >= 0 && a.y >= 0);
        assert.ok(a.x + a.width <= rw + 1e-8 && a.y + a.height <= rh + 1e-8, 'crop never leaves rotated image');
        approx(a.width/a.height, aspect || rw/rh);
        approx(a.x, (rw-a.width)*x);
        approx(a.y, (rh-a.height)*y);
        const output = dimensions(a);
        assert.ok(output.width >= 1 && output.height >= 1 && Math.max(output.width, output.height) <= 1600);
        tested++;
      }
    }
  }
}
const centered = { ...initial(), ratio: 'square', zoom: 1.5 };
const crop = geometry(1200,800,centered);
const moved = pan(centered, crop, 50, 40, 300, 300);
assert.ok(moved.x < centered.x && moved.y < centered.y);
assert.equal(pan(centered, crop, 100000, 100000, 300,300).x, 0);
assert.equal(pan(centered, crop, -100000, -100000, 300,300).y, 1);
const noSlack = initial();
assert.deepEqual(asJSON(pan(noSlack, geometry(800,800,noSlack), 30,20,200,200)), asJSON(noSlack));

const data = (mime, bytes) => 'data:' + mime + ';base64,' + Buffer.from(bytes).toString('base64');
function pngChunk(type, payload = Buffer.alloc(0)) {
  const header = Buffer.alloc(8); header.writeUInt32BE(payload.length); header.write(type,4);
  return Buffer.concat([header,payload,Buffer.alloc(4)]);
}
const signature = Buffer.from([137,80,78,71,13,10,26,10]);
const png = chunks => data('image/png', Buffer.concat([signature,...chunks]));
assert.equal(isAnimated(png([pngChunk('IDAT', Buffer.from('acTL'))])), false);
assert.equal(isAnimated(png([pngChunk('acTL', Buffer.alloc(8)),pngChunk('IDAT')])), true);
const webp = flag => {
  const header = Buffer.alloc(20); header.write('RIFF'); header.writeUInt32LE(22,4); header.write('WEBPVP8X',8); header.writeUInt32LE(10,16);
  return data('image/webp', Buffer.concat([header,Buffer.from([flag,0,0,0,0,0,0,0,0,0])]));
};
assert.equal(isAnimated(webp(2)), true);
assert.equal(isAnimated(webp(16)), false);
assert.equal(isAnimated('data:image/gif;base64,R0lGODlh'), true);
assert.equal(isPhoto('data:image/gif;base64,R0lGODlh'), false);
assert.equal(isPhoto('data:video/mp4;base64,AA=='), false);
assert.equal(isPhoto('data:image/svg+xml;base64,AA=='), false);
assert.equal(isPhoto('https://example.com/photo.jpg'), false);
assert.equal(isPhoto('data:image/jpeg;base64,AA=='), true);

const keys = ['adjust','undo','title','hint','ratio','original','square','portrait','story','landscape','classic','left','right','zoom','horizontal','vertical','reset','cancel','apply','loading','failed','animated','unsupported','preview','size','stale'];
for (const lang of ['en','zh','zh-Hant','ms','id','es','pt','fr','de','ja','ko']) {
  for (const key of keys) assert.notEqual(copy(lang,key,{w:100,h:200}), key, lang + ':' + key);
  assert.ok(copy(lang,'size',{w:123,h:456}).includes('456'));
}

console.log('PASS: ' + tested + ' crop configurations, bounded output sizes, safe drag limits, animated-format detection, 11-language copy coverage');

const require = createRequire(import.meta.url);
let createCanvas, Image;
try { ({ createCanvas, Image } = require('@napi-rs/canvas')); }
catch (_) { console.log('SKIP: optional @napi-rs/canvas pixel checks (run the browser test for real Canvas).'); }
if (createCanvas) {
  const source = createCanvas(80,40), ctx = source.getContext('2d');
  const red = [255,0,0,255], green = [0,255,0,255], blue = [0,0,255,255], yellow = [255,255,0,255];
  for (const [color,x,y] of [['#ff0000',0,0],['#00ff00',40,0],['#0000ff',0,20],['#ffff00',40,20]]) {
    ctx.fillStyle = color; ctx.fillRect(x,y,40,20);
  }
  const result = createCanvas(1,1);
  const pixel = (canvas,x,y) => Array.from(canvas.getContext('2d').getImageData(x,y,1,1).data);
  const corners = canvas => [pixel(canvas,0,0),pixel(canvas,canvas.width-1,0),pixel(canvas,0,canvas.height-1),pixel(canvas,canvas.width-1,canvas.height-1)];
  const render = state => {
    const crop = geometry(source.width,source.height,state);
    draw(result,source,crop,dimensions(crop),false);
  };
  for (const [turn,expected] of [[0,[red,green,blue,yellow]],[1,[blue,red,yellow,green]],[2,[yellow,blue,green,red]],[3,[green,yellow,red,blue]]]) {
    render({ ...initial(), turn });
    assert.deepEqual(corners(result),expected,'correct pixel rotation: '+turn);
  }
  // High-quality interpolation can blend a few adjacent pixels at an exact crop
  // boundary. Verify the dominant channel/corner with a small tolerance.
  function nearCorners(expected) {
    const actual = [pixel(result,2,2),pixel(result,result.width-3,2),pixel(result,2,result.height-3),pixel(result,result.width-3,result.height-3)];
    for (let i=0;i<4;i++) for (let c=0;c<4;c++) assert.ok(Math.abs(actual[i][c]-expected[i][c]) <= 24, JSON.stringify({actual,expected}));
  }
  render({...initial(),ratio:'square',x:0});
  nearCorners([red,red,blue,blue]);
  render({...initial(),ratio:'square',x:1});
  nearCorners([green,green,yellow,yellow]);
  render({...initial(),ratio:'square',turn:1,y:0});
  nearCorners([blue,red,blue,red]);
  render({...initial(),ratio:'square',turn:1,y:1});
  nearCorners([yellow,green,yellow,green]);
  render({...initial(),zoom:2,x:0,y:0});
  nearCorners([red,red,red,red]);
  const alpha = createCanvas(20,20); alpha.getContext('2d').fillRect(10,10,10,10);
  const a = geometry(20,20,{...initial(),turn:1});
  draw(result,alpha,a,dimensions(a),false);
  assert.equal(pixel(result,17,2)[3],0);
  assert.equal(pixel(result,2,17)[3],255);
  draw(result,alpha,a,dimensions(a),true);
  assert.deepEqual(pixel(result,17,2),[255,255,255,255]);
  console.log('PASS: real Canvas pixel tests for all rotations, left/right crop, zoom, transparency and white background');

  // Exercise the real dialog controller with native Canvas and synthetic DOM
  // events. Full layout, focus, pointer and upload integration is in the browser test.
  context.Image = Image;
  context.requestAnimationFrame = cb => setTimeout(cb, 0);
  context.cancelAnimationFrame = clearTimeout;
  function element() {
    const target = new EventTarget();
    return Object.assign(target, {
      textContent: '', hidden: false, disabled: false, value: '', dataset: {},
      setAttribute(key,value) { this[key] = String(value); },
      click() { this.dispatchEvent(new Event('click')); },
    });
  }
  const els = Object.fromEntries(['photoRatio','photoZoom','photoX','photoY','photoApply','photoEditorStatus','photoSize','photoControls','photoZoomValue','photoClose','photoCancel','photoLeft','photoRight','photoReset'].map(id => [id,element()]));
  els.photoRatio.options = Object.keys(formats).map(value => ({ value, textContent: '' }));
  const preview = createCanvas(1,1), events = element();
  preview.addEventListener = events.addEventListener.bind(events);
  preview.dispatchEvent = events.dispatchEvent.bind(events);
  preview.setAttribute = events.setAttribute.bind(preview);
  preview.dataset = {};
  preview.setPointerCapture = () => {};
  preview.getBoundingClientRect = () => ({ width: preview.width, height: preview.height });
  els.photoCanvas = preview;
  const dialog = Object.assign(element(), {
    open: false,
    querySelector(selector) { return els[selector.slice(1)]; },
    querySelectorAll() { return []; },
    ownerDocument: { createElement() { return createCanvas(1,1); } },
    showModal() { this.open = true; },
    close() { this.open = false; this.dispatchEvent(new Event('close')); }
  });
  const notifications = [];
  const editor = context.SOMPhotoEditor.mount(dialog, () => 'en', text => notifications.push(text));
  const originalURL = source.toDataURL('image/png');
  async function waitFor(predicate) {
    for (let i = 0; i < 100; i++) { if (predicate()) return; await new Promise(resolve => setTimeout(resolve, 10)); }
    throw Error('Mock dialog did not settle');
  }
  let edit = editor.open(originalURL);
  await waitFor(() => !els.photoApply.disabled);
  assert.equal(dialog.open,true);
  assert.equal(els.photoSize.textContent,'Output: 80 × 40 px');
  els.photoApply.click();
  assert.equal(await edit,originalURL,'unchanged apply preserves exact bytes');
  edit = editor.open(originalURL);
  await waitFor(() => !els.photoApply.disabled);
  els.photoRatio.value = 'square';
  els.photoRatio.dispatchEvent(new Event('change'));
  els.photoRight.click();
  els.photoZoom.value = '200'; els.photoZoom.dispatchEvent(new Event('input'));
  await waitFor(() => els.photoSize.textContent === 'Output: 20 × 20 px');
  els.photoCancel.click();
  assert.equal(await edit,null,'cancel returns no replacement');
  edit = editor.open(originalURL);
  await waitFor(() => !els.photoApply.disabled);
  els.photoRatio.value = 'square'; els.photoRatio.dispatchEvent(new Event('change'));
  els.photoRight.click();
  els.photoZoom.value = '200'; els.photoZoom.dispatchEvent(new Event('input'));
  els.photoY.value = '0'; els.photoY.dispatchEvent(new Event('input'));
  await waitFor(() => els.photoSize.textContent === 'Output: 20 × 20 px');
  els.photoApply.click();
  const replacement = await edit;
  assert.ok(replacement.startsWith('data:image/png;base64,') && replacement !== originalURL);
  const image = new Image();
  await new Promise((resolve,reject) => { image.onload=resolve; image.onerror=reject; image.src=replacement; });
  assert.equal(image.naturalWidth,20); assert.equal(image.naturalHeight,20);
  edit = editor.open(originalURL);
  await waitFor(() => !els.photoApply.disabled);
  els.photoRight.click(); els.photoReset.click();
  await waitFor(() => els.photoSize.textContent === 'Output: 80 × 40 px');
  els.photoApply.click(); assert.equal(await edit,originalURL);
  const animated = png([pngChunk('acTL',Buffer.alloc(8)),pngChunk('IDAT')]);
  assert.equal(await editor.open(animated),null);
  assert.match(notifications.at(-1),/Animated images/);
  console.log('PASS: photo dialog controller opens, applies, cancels, resets, avoids needless re-encoding, and refuses animated input');
}
