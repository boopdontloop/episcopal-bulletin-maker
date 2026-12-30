// Two windows over the page: the image editor, and the viewer that shows the bulletin printed and folded.

// ---- image editor. Everything is measured against the width of the printed column, which is 1.
// l t r b: the part of the original that is kept. w: its printed width. k: how much taller (or shorter) than natural. a: degrees turned.
const PicEdit = (() => {
  const $ = id => document.getElementById(id), TALL = 1.5, LEAST = .04, clamp = (v, a, z) => Math.min(z, Math.max(a, v));
  let e, src, img, crop = false, done, first, column = 300;
  const cut = o => ({ w: src.w * (o.r - o.l), h: src.h * (o.b - o.t) }), high = o => { const c = cut(o); return o.w * c.h / c.w * o.k; };
  const turned = (w, h, a) => { const r = a * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)); return { w: w * c + h * s, h: w * s + h * c }; };
  const fit = o => { const b = turned(o.w, high(o), o.a); o.w *= Math.min(1, 1 / b.w, TALL / b.h); return o; };
  const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const params = o => ['l', 't', 'r', 'b', 'k', 'a', 'w'].map(k => +o[k].toFixed(4)).join(',');
  function draw() {
    const s = $('pe-stage'); column = Math.min(s.clientWidth - 44, (s.clientHeight - 74) / TALL);
    $('pe-col').style.cssText = `width:${column}px;height:${column * TALL}px`; $('pe-col').hidden = crop; const box = $('pe-box'), pic = $('pe-img');
    const full = Math.min((s.clientWidth - 44) / src.w, (s.clientHeight - 60) / src.h), W = crop ? src.w * full : e.w * column, H = crop ? src.h * full : high(e) * column;
    box.style.cssText = `width:${W}px;height:${H}px;transform:translate(-50%,-50%) rotate(${crop ? 0 : e.a}deg)`; box.classList.toggle('cropping', crop);
    const o = crop ? { l: 0, t: 0, r: 1, b: 1 } : e, iw = W / (o.r - o.l), ih = H / (o.b - o.t); pic.style.cssText = `width:${iw}px;height:${ih}px;left:${-o.l * iw}px;top:${-o.t * ih}px`;
    const m = $('pe-marks'); m.style.cssText = crop ? `left:${e.l * 100}%;top:${e.t * 100}%;width:${(e.r - e.l) * 100}%;height:${(e.b - e.t) * 100}%` : 'inset:0';
    $('pe-size').hidden = crop; $('pe-cropbox').hidden = !crop; for (const b of document.querySelectorAll('[data-pemode]')) b.setAttribute('aria-pressed', (b.dataset.pemode === 'crop') === crop);
    const put = (id, v, t) => { $(id).value = v; $(id + '-n').textContent = t; };
    put('pe-w', Math.round(e.w * 100), Math.round(e.w * 100) + '% of the page'); put('pe-h', Math.round(high(e) * 100), Math.round(e.k * 100) + '% of natural'); put('pe-a', Math.round(e.a), Math.round(e.a) + '°');
    put('pe-l', Math.round(e.l * 100), Math.round(e.l * 100) + '%'); put('pe-r', Math.round((1 - e.r) * 100), Math.round((1 - e.r) * 100) + '%'); put('pe-t', Math.round(e.t * 100), Math.round(e.t * 100) + '%'); put('pe-b', Math.round((1 - e.b) * 100), Math.round((1 - e.b) * 100) + '%');
  }
  // Cropping keeps the rest of the picture at the size it had
  const recrop = f => { const was = e.r - e.l; f(); e.w = clamp(e.w * (e.r - e.l) / was, .03, 1); fit(e); };
  function drag(ev) {
    const h = ev.target.closest('[data-h]')?.dataset.h || (crop && ev.target.closest('#pe-marks') ? 'move' : ''); if (!h || ev.button) return; ev.preventDefault();
    const s = $('pe-stage'), box = $('pe-box').getBoundingClientRect(), cx = (box.left + box.right) / 2, cy = (box.top + box.bottom) / 2, was = { ...e }, h0 = high(e), x0 = ev.clientX, y0 = ev.clientY; s.setPointerCapture(ev.pointerId);
    const move = m => {
      if (crop) {
        const dx = (m.clientX - x0) / box.width, dy = (m.clientY - y0) / box.height;
        recrop(() => {
          if (h === 'move') { const x = clamp(dx, -was.l, 1 - was.r), y = clamp(dy, -was.t, 1 - was.b); Object.assign(e, { l: was.l + x, r: was.r + x, t: was.t + y, b: was.b + y }); return; }
          if (h.includes('w')) e.l = clamp(was.l + dx, 0, e.r - LEAST); if (h.includes('e')) e.r = clamp(was.r + dx, e.l + LEAST, 1);
          if (h.includes('n')) e.t = clamp(was.t + dy, 0, e.b - LEAST); if (h.includes('s')) e.b = clamp(was.b + dy, e.t + LEAST, 1);
        }); return draw();
      }
      const dx = m.clientX - cx, dy = m.clientY - cy;
      if (h === 'turn') { let a = Math.atan2(dx, -dy) * 180 / Math.PI; const q = Math.round(a / 90) * 90; if (Math.abs(a - q) < 4) a = q; e.a = a <= -180 ? 180 : a; e.w = was.w; fit(e); return draw(); }
      const r = -was.a * Math.PI / 180, x = Math.abs(dx * Math.cos(r) - dy * Math.sin(r)), y = Math.abs(dx * Math.sin(r) + dy * Math.cos(r));
      if (h.length === 2) e.w = clamp(was.w * Math.hypot(dx, dy) / Math.hypot(x0 - cx, y0 - cy), LEAST, 1); // a corner keeps the proportions
      else if (h === 'e' || h === 'w') { e.w = clamp(2 * x / column, LEAST, 1); e.k = was.k * was.w / e.w; }
      else { const n = clamp(2 * y / column, LEAST, TALL); e.w = was.w; e.k = was.k * n / h0; }
      fit(e); draw();
    };
    const up = () => { s.removeEventListener('pointermove', move); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); };
    s.addEventListener('pointermove', move); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
  }
  function slid(id, v) {
    const h0 = high(e), w0 = e.w;
    if (id === 'pe-w') { e.w = v / 100; if (!$('pe-keep').checked) e.k *= w0 / e.w; } else if (id === 'pe-h') { if ($('pe-keep').checked) e.w = w0 * v / 100 / h0; else e.k *= v / 100 / h0; } else if (id === 'pe-a') e.a = v;
    else recrop(() => { const x = v / 100; if (id === 'pe-l') e.l = Math.min(x, e.r - LEAST); if (id === 'pe-r') e.r = Math.max(1 - x, e.l + LEAST); if (id === 'pe-t') e.t = Math.min(x, e.b - LEAST); if (id === 'pe-b') e.b = Math.max(1 - x, e.t + LEAST); });
    e.w = clamp(e.w, .03, 1); fit(e); draw();
  }
  // Draws the finished picture. Corners left empty by turning are white, like the paper.
  function bake() {
    const c = cut(e), hpx = c.h * e.k, box = turned(c.w, hpx, e.a), z = Math.min(1, 2000 / Math.max(box.w, box.h)), sharp = Math.min(img.naturalWidth || src.w, 4000) / src.w, cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(box.w * z)); cv.height = Math.max(1, Math.round(box.h * z)); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high';
    g.translate(cv.width / 2, cv.height / 2); g.rotate(e.a * Math.PI / 180); g.drawImage(img, e.l * src.w * sharp, e.t * src.h * sharp, c.w * sharp, c.h * sharp, -c.w * z / 2, -hpx * z / 2, c.w * z, hpx * z); return cv;
  }
  const plainPic = o => !o.l && !o.t && o.r === 1 && o.b === 1 && Math.abs(o.k - 1) < .001 && !o.a;
  function setup() {
    if ($('picedit')) return; document.body.insertAdjacentHTML('beforeend', `<dialog id="picedit" aria-labelledby="pe-head"><h2 id="pe-head">Edit image</h2>
      <div class="modes"><button type="button" data-pemode="size">Resize and turn</button><button type="button" data-pemode="crop">Crop</button></div>
      <div id="pe-stage"><i id="pe-col"></i><div id="pe-box"><div id="pe-clip"><img id="pe-img" alt="" draggable="false"></div><div id="pe-marks">${HANDLES.map(h => `<i class="grip ${h}" data-h="${h}"></i>`).join('')}<i class="grip turn" data-h="turn"></i></div></div></div>
      <div id="pe-size"><p class="hint">Drag a corner to resize, a side to stretch or squeeze, or the round handle to turn. The dashed box is the space on a page.</p>
        ${[['w', 'Width', 3, 100], ['h', 'Height', 3, 150], ['a', 'Turn', -180, 180]].map(([k, n, a, z]) => `<label for="pe-${k}">${n} <output id="pe-${k}-n"></output><input type="range" id="pe-${k}" min="${a}" max="${z}"></label>`).join('')}
        <label class="tick" for="pe-keep"><input type="checkbox" id="pe-keep" checked><span>Keep proportions when using the sliders</span></label><div class="two"><button type="button" data-pe="left">Turn left 90°</button><button type="button" data-pe="right">Turn right 90°</button></div></div>
      <div id="pe-cropbox"><p class="hint">Drag the edges in to cut parts away, or drag the middle to move the frame.</p><div class="cuts">${[['l', 'Cut from left'], ['r', 'Cut from right'], ['t', 'Cut from top'], ['b', 'Cut from bottom']].map(([k, n]) => `<label for="pe-${k}">${n} <output id="pe-${k}-n"></output><input type="range" id="pe-${k}" min="0" max="96"></label>`).join('')}</div></div>
      <p id="pe-msg" class="bad" role="status"></p><div class="ends"><button type="button" data-pe="reset">Undo all changes</button><button type="button" data-pe="cancel">Cancel</button><button type="button" data-pe="use" class="go">Use this image</button></div></dialog>`);
    const d = $('picedit'); $('pe-stage').addEventListener('pointerdown', drag); d.addEventListener('input', x => { if (x.target.type === 'range') slid(x.target.id, +x.target.value); });
    d.addEventListener('click', async x => {
      const m = x.target.closest('[data-pemode]')?.dataset.pemode, b = x.target.closest('[data-pe]')?.dataset.pe; if (m) { crop = m === 'crop'; draw(); }
      if (b === 'left' || b === 'right') { let a = e.a + (b === 'left' ? -90 : 90); if (a > 180) a -= 360; if (a < -180) a += 360; e.a = a; fit(e); draw(); }
      if (b === 'reset') { e = { ...first }; draw(); } if (b === 'cancel') d.close();
      if (b === 'use') { const o = { ...e, a: Math.round(e.a * 10) / 10 }; e = o; const size = +Math.min(1, turned(o.w, high(o), o.a).w).toFixed(4), use = x.target.closest('button'); use.disabled = true; $('pe-msg').textContent = '';
        try { await done({ canvas: plainPic(o) ? null : bake(), size, params: params(o) }); d.close(); } catch { $('pe-msg').textContent = 'The image could not be saved. Try again.'; } use.disabled = false; }
    });
    addEventListener('resize', () => d.open && draw());
  }
  // p: the picture as kept in the form (id, w, h, and from: the original with its last changes). size: its printed width if never edited.
  return { async open({ url, w, h, size, params: last, use }) {
    setup(); const i = new Image(); i.src = url; await i.decode(); src = { w, h }; img = i; done = use; crop = false; $('pe-img').src = url; $('pe-msg').textContent = '';
    first = fit({ l: 0, t: 0, r: 1, b: 1, k: 1, a: 0, w: size }); e = { ...first }; if (last) { const v = last.split(',').map(Number); if (v.length === 7 && v.every(Number.isFinite) && v[2] > v[0] && v[3] > v[1] && v[4] > 0 && v[6] > 0) e = fit({ l: v[0], t: v[1], r: v[2], b: v[3], k: v[4], a: v[5], w: v[6] }); }
    $('picedit').showModal(); draw();
  } };
})();

// ---- the bulletin as printed and folded. The pages are laid out by the same code as the PDF, then drawn on the screen.
const FoldView = (() => {
  const $ = id => document.getElementById(id), KINDS = [['booklet', 'Booklet'], ['fold18', 'Large print booklet'], ['fold17', 'Large print booklet, 11 × 17 paper']];
  let get, save, r, slots = [], leaf = 0, how = 'book', kind = 'booklet', turn = 0;
  const FACE = { r: '', b: 'bold ', i: 'italic ', d: '' }, rgbOf = c => `rgb(${[c.red, c.green, c.blue].map(v => Math.round(v * 255)).join(',')})`, imgs = new Map();
  const image = id => imgs.get(id) || imgs.set(id, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = r.picURL(id); })).get(id);
  async function paint(cv, no, wide) {
    const z = wide / r.W * Math.min(2, devicePixelRatio || 1) , g = cv.getContext('2d'); cv.width = Math.round(r.W * z); cv.height = Math.round(r.H * z); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); if (!no) return;
    if ('letterSpacing' in g) g.letterSpacing = '0.001px'; // no joined letters, as in the PDF
    for (const [op, a, b] of r.pages[no - 1]) {
      const o = b || a; if (op === 'image') { const i = await image(a).catch(() => null); g.setTransform(z, 0, 0, z, 0, 0); if (i) g.drawImage(i, o.x, r.H - o.y - o.height, o.width, o.height); continue; }
      g.setTransform(z, 0, 0, z, 0, 0);
      if (op === 'text') { g.font = `${FACE[o.face]}${o.size}px ${o.face === 'd' ? 'Fondamento' : '"Garamond Print"'}`; g.fillStyle = rgbOf(o.color); g.fillText(a, o.x, r.H - o.y); }
      if (op === 'rect') { g.strokeStyle = rgbOf(o.borderColor); g.lineWidth = o.borderWidth; g.strokeRect(o.x, r.H - o.y - o.height, o.width, o.height); }
      if (op === 'path') { const s = o.scale || 1; g.translate(o.x, r.H - o.y); g.scale(s, s); const p = new Path2D(a); if (o.color) { g.fillStyle = rgbOf(o.color); g.fill(p); } if (o.borderColor && o.borderWidth) { g.strokeStyle = rgbOf(o.borderColor); g.lineWidth = o.borderWidth; g.stroke(p); } }
    }
  }
  const name = s => { const no = slots[s - 1]; return no ? s === 1 ? 'the front cover' : `page ${s}` : 'a blank page'; };
  function where() {
    const n = slots.length / 2; if (leaf === 0) return 'Front cover'; if (leaf === n) return `Back cover${slots[slots.length - 1] ? '' : ' (blank)'}`; return `Pages ${2 * leaf} and ${2 * leaf + 1}`;
  }
  function size() { const s = $('fv-stage'); return Math.max(120, Math.min((s.clientWidth - 40) / 2, (s.clientHeight - 40) * r.W / r.H)); }
  function pose(now) {
    const n = slots.length / 2, book = $('fv-book'); if (!book) return; book.style.transform = `translateX(${leaf === 0 ? -25 : leaf === n ? 25 : 0}%)`; const w = size(); book.style.width = 2 * w + 'px'; book.style.height = w * r.H / r.W + 'px';
    [...book.children].forEach((el, i) => { const over = i < leaf; el.style.transform = `rotateY(${over ? -180 : 0}deg)`; el.style.zIndex = over ? i + 1 : n - i; el.style.visibility = Math.abs(i - leaf + .5) < 3 ? 'visible' : 'hidden'; if (i === now) el.style.zIndex = n + 2;
      if (Math.abs(i - leaf + .5) < 2.6) el.querySelectorAll('canvas').forEach(c => { if (c.dataset.w && +c.dataset.w >= w * .8) return; c.dataset.w = w; paint(c, +c.dataset.no, w * 1.25); }); });
    $('fv-where').textContent = where(); $('fv-back').disabled = leaf === 0; $('fv-next').disabled = leaf === n; $('fv-book').setAttribute('aria-label', `The folded booklet, open at ${where()}`);
  }
  function go(by) { const n = slots.length / 2, to = Math.max(0, Math.min(n, leaf + by)); if (to === leaf || how !== 'book') return; const now = by > 0 ? leaf : leaf - 1; leaf = to; pose(now); clearTimeout(turn); turn = setTimeout(() => pose(), 720); }
  function book() {
    const cv = s => `<canvas data-no="${slots[s - 1]}"></canvas>`;
    $('fv-stage').innerHTML = `<div id="fv-book" role="img">${Array.from({ length: slots.length / 2 }, (_, i) => `<div class="leaf"><div class="side">${cv(2 * i + 1)}</div><div class="side under">${cv(2 * i + 2)}</div></div>`).join('')}</div>`; pose();
  }
  function sheets() {
    const t = slots.length, cv = s => `<canvas data-no="${slots[s - 1]}" role="img" aria-label="${name(s)}"></canvas>`, side = (n, a, b) => `<figure><div class="flat">${cv(a)}${cv(b)}</div><figcaption>${n}</figcaption></figure>`;
    $('fv-stage').innerHTML = `<div id="fv-sheets">${Array.from({ length: t / 4 }, (_, i) => side(`Sheet ${i + 1}, front`, t - 2 * i, 1 + 2 * i) + side(`Sheet ${i + 1}, back`, 2 + 2 * i, t - 1 - 2 * i)).join('')}</div>`;
    const see = new IntersectionObserver(x => x.forEach(v => { if (v.isIntersecting) { see.unobserve(v.target); paint(v.target, +v.target.dataset.no, v.target.clientWidth || 260); } }), { root: $('fv-stage'), rootMargin: '300px' }); $('fv-stage').querySelectorAll('canvas').forEach(c => see.observe(c));
  }
  function show() { $('foldview').dataset.how = how; for (const b of document.querySelectorAll('[data-how]')) b.setAttribute('aria-pressed', b.dataset.how === how); $('fv-stage').scrollTop = 0; how === 'book' ? book() : sheets();
    const s = slots.length / 4; $('fv-note').textContent = `${s} ${s === 1 ? 'sheet' : 'sheets'} of ${kind === 'fold17' ? '11 × 17 inch' : 'letter'} paper, folded once.`; }
  async function load() {
    $('fv-msg').textContent = 'Laying out the pages…'; $('fv-msg').hidden = false; $('fv-stage').innerHTML = ''; const k = kind;
    try { const x = await get(k); if (k !== kind || !$('foldview').open) return; r = x; imgs.clear(); await Promise.all(['16px "Garamond Print"', 'bold 16px "Garamond Print"', 'italic 16px "Garamond Print"', '16px Fondamento'].map(f => document.fonts.load(f))); slots = foldOrder(r.count, r.back); leaf = Math.min(leaf, slots.length / 2); $('fv-msg').hidden = true; show(); } catch (e) { $('fv-msg').textContent = `The booklet could not be shown. ${e?.message || ''}`; }
  }
  function setup() {
    if ($('foldview')) return; document.body.insertAdjacentHTML('beforeend', `<dialog id="foldview" aria-labelledby="fv-head"><div class="fvtop"><h2 id="fv-head">Printed and folded</h2><div class="modes"><button type="button" data-how="book">Folded booklet</button><button type="button" data-how="sheets">Printed sheets</button></div><select id="fv-kind" aria-label="Which booklet">${KINDS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button type="button" id="fv-close">Close</button></div>
      <p id="fv-msg" role="status"></p><div id="fv-stage"></div>
      <div class="fvend"><div id="fv-turn"><button type="button" id="fv-back">Back</button><b id="fv-where" role="status"></b><button type="button" id="fv-next">Next</button></div><span id="fv-note"></span><button type="button" id="fv-save" class="go">Save this booklet</button></div></dialog>`);
    const d = $('foldview'); d.addEventListener('click', e => { const h = e.target.closest('[data-how]'); if (h && r) { how = h.dataset.how; show(); } });
    $('fv-back').addEventListener('click', () => go(-1)); $('fv-next').addEventListener('click', () => go(1)); $('fv-close').addEventListener('click', () => d.close()); $('fv-save').addEventListener('click', () => { d.close(); save(kind); });
    $('fv-stage').addEventListener('click', e => { const b = $('fv-book'); if (!b || how !== 'book') return; const s = $('fv-stage').getBoundingClientRect(); go(e.clientX > s.left + s.width / 2 ? 1 : -1); });
    $('fv-kind').addEventListener('change', e => { kind = e.target.value; load(); });
    d.addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }); d.addEventListener('close', () => { $('fv-stage').innerHTML = ''; });
    addEventListener('resize', () => d.open && how === 'book' && pose());
  }
  return { open(o) { setup(); get = o.get; save = o.save; leaf = 0; $('fv-save').disabled = !o.canSave; $('foldview').showModal(); load(); } };
})();
