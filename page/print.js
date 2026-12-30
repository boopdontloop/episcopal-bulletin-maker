// Draws the blocks from rite.js as a PDF (pdf-lib) or a Word file (docx). Libraries load only when a file is asked for.
const LIBS = {
  pdf: ['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js', 'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js'],
  read: ['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'],
  docx: ['https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'],
};
const loaded = {};
const loadScript = src => loaded[src] ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.onload = ok;
  s.onerror = () => { delete loaded[src]; no(new Error('A file the page needs did not load. Check your connection and try again.')); };
  document.head.append(s);
});

// size: 'half' = 5.5 x 8.5 in pages, 'half18' = the same page in 18 point type, 'large' = letter pages in 18 point type
async function pagesPDF(blocks, opt) {
  const { PDFDocument, rgb } = PDFLib, doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const face = async (f, name = `garamond-${f}`) => { const r = await fetch(`fonts/${name}.ttf`); if (!r.ok) throw new Error('A font did not load. Try again.'); return doc.embedFont(await r.arrayBuffer(), { subset: true, features: { liga: false } }); };
  const F = { r: await face('regular'), b: await face('bold'), i: await face('italic') }, fest = opt.design || '';
  if (fest) F.d = await face('', 'fondamento');
  // The viewer lays out the same pages, but notes what is drawn instead of making a PDF
  const views = [], page0 = () => { if (!opt.view) return doc.addPage([W, H]); const v = []; views.push(v); const add = (op, a, b) => { v.push([op, a, b]); }; return { drawText: (t, o) => add('text', t, { ...o, face: Object.keys(F).find(k => F[k] === o.font) }), drawImage: (e, o) => add('image', e, o), drawSvgPath: (d, o) => add('path', d, o), drawRectangle: o => add('rect', o) }; };
  const big = opt.size === 'large', W = big ? 612 : 396, H = big ? 792 : 612, M = big ? 54 : 38, tight = opt.size === 'half18', base = big || tight ? 18 : 11.5 * (opt.scale || 1), k = tight ? 1.2 : base / 11.5;
  const width = W - 2 * M, bottom = M + 14 * k, black = rgb(0, 0, 0), accent = opt.ink === 'red' ? rgb(.70, .08, .17) : black;
  const hex = c => rgb(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)), head = hex(opt.head);
  const art = (p, shapes, x, y, z) => shapes.forEach(s => p.drawSvgPath(s.d, { x, y, scale: z, ...(s.fill ? { color: hex(s.fill) } : {}), ...(s.stroke ? { borderColor: hex(s.stroke), borderWidth: s.sw } : {}) }));
  const known = new Set(F.r.getCharacterSet()), missing = new Set();
  const clean = t => [...String(t).normalize('NFC').replace(/\t/g, ' ')].map(c => known.has(c.codePointAt(0)) || c === '\n' ? c : (missing.add(c), '?')).join('');
  // The display face for holiday titles. A title with a letter it lacks prints in bold Garamond instead.
  const shown = fest ? new Set(F.d.getCharacterSet()) : null, disp = t => fest && [...String(t).normalize('NFC')].every(c => shown.has(c.codePointAt(0))) ? 'd' : 'b';
  const memo = new Map(), w = (t, f, s) => { const id = f + s + '|' + t; let v = memo.get(id); if (v === undefined) memo.set(id, v = F[f].widthOfTextAtSize(t, s)); return v; };
  const wrap = (t, f, s, max) => {
    const out = [], space = w(' ', f, s);
    for (const para of clean(t).split('\n')) {
      let line = '', lw = 0;
      for (let word of para.split(/ +/)) {
        while (w(word, f, s) > max) { let n = word.length - 1; while (n > 1 && w(word.slice(0, n), f, s) > max) n--; if (line) { out.push(line); line = ''; lw = 0; } out.push(word.slice(0, n)); word = word.slice(n); }
        const ww = w(word, f, s);
        if (line && lw + space + ww > max) { out.push(line); line = word; lw = ww; } else { lw += (line ? space : 0) + ww; line = line ? line + ' ' + word : word; }
      }
      out.push(line);
    }
    return out;
  };
  // Every item is one printed line: height, what to draw, and whether it must stay with the next line
  const items = [], put = (h, draw, keep) => items.push({ h, draw, keep }), gap = h => items.push({ h: h * k, gap: true });
  const T1 = (t, x, y, f, s, c) => (p => p.drawText(t, { x, y, font: F[f], size: s, color: c || black }));
  const par = (t, { f = 'r', s = base, x = M, max = width, lead = 1.24, color, center, keepAll, stanza } = {}) => {
    const ls = wrap(t, f, s, max);
    ls.forEach((l, i) => l ? put(s * lead, (p, y) => T1(l, center ? (W - w(l, f, s)) / 2 : x, y, f, s, color)(p), keepAll || (stanza ? !!ls[i + 1] : ls.length > 1 && (i === 0 || i === ls.length - 2))) : gap(s * .5 / k));
  };
  const embedded = {}, pic = async id => { if (opt.view) return id; const a = opt.pics?.get(id); return a ? embedded[id] ||= await (a.type === 'image/png' ? doc.embedPng(a.bytes) : doc.embedJpg(a.bytes)) : null; };
  let cover = null;
  for (const [bi, b] of blocks.entries()) {
    const from = items.length, next = blocks[bi + 1];
    if (b.t === 'cover') { cover = b; continue; }
    if (b.t === 'back') items.push({ h: 0, brk: true, gap: true });
    if (b.t === 'note') { par(b.x, { f: 'i', s: base * .9 }); gap(4); }
    if (b.t === 'section') { gap(12); const f = disp(b.x), s = base * (f === 'd' ? 1.6 : 1.4), first = items.length; par(b.x, { f, s, center: true, color: head, keepAll: true });
      const tw = w(clean(b.x), f, s), z = 1.05 * k; if (fest && items.length === first + 1 && tw + 72 * k < width) { const it = items[first], d = it.draw; it.draw = (p, y) => { d(p, y); const up = y + s * .3 + 7 * z; art(p, ART.sprig(fest, opt.mono, false), (W - tw) / 2 - 8 * k - 26 * z, up, z); art(p, ART.sprig(fest, opt.mono, true), (W + tw) / 2 + 8 * k, up, z); }; }
      items.push({ h: 5 * k, keep: true, draw() {} }); }
    if (b.t === 'title') {
      const held = items[items.length - 1]?.keep; gap(8); if (held) items[items.length - 1].keep = true; // a section heading stays on the page with the title under it
      const s = base * 1.06, r = clean(b.r || ''), rs = base * .92, rw = r ? w(r, 'i', rs) : 0, inline = rw < width * .55, ls = wrap(b.l, 'b', s, inline ? width - rw - 10 : width);
      if (inline && r && w(ls[ls.length - 1], 'b', s) + rw + 10 <= width) ls.forEach((l, i) => put(s * 1.28, (p, y) => { T1(l, M, y, 'b', s, head)(p); if (i === ls.length - 1) T1(r, W - M - rw, y, 'i', rs)(p); }, true));
      else { ls.forEach(l => put(s * 1.28, (p, y) => T1(l, M, y, 'b', s, head)(p), true)); if (r) par(r, { f: 'i', s: rs, keepAll: true }); }
    }
    if (b.t === 'rubric') { par(b.x, { f: 'i', s: base * .9, color: accent }); gap(1.5); }
    if (b.t === 'text') { par(b.x); gap(3); }
    if (b.t === 'people') { par(b.x, { f: 'b', x: M + 12 * k, max: width - 12 * k, stanza: true }); gap(3); }
    if (b.t === 'verses') for (const v of b.items) {
      if (v.head) { gap(4); par(v.x, { f: 'b', keepAll: true }); continue; }
      const first = items.length, ind = tight ? 24 : 17 * k; par(v.x, { f: v.b ? 'b' : 'r', x: M + ind, max: width - ind, stanza: true });
      if (v.n) { const it = items[first], d = it.draw; it.draw = (p, y) => { T1(String(v.n), M, y, 'r', base * .8)(p); d(p, y); }; }
      gap(1.5);
    }
    if (b.t === 'image') {
      const e = await pic(b.id), room = H - M - bottom - 40 * k; if (!e) { par('[The image could not be loaded.]', { f: 'i' }); continue; }
      const z = Math.min(width * (b.size || 1) / b.w, room / b.h), iw = b.w * z, ih = b.h * z; put(ih + 4 * k, (p, y) => p.drawImage(e, { x: (W - iw) / 2, y: y - (ih + 4 * k) * .24 + 2 * k, width: iw, height: ih })); gap(3);
    }
    if (b.t === 'words') { par(b.x, { x: M + 12 * k, max: width - 12 * k }); gap(3); }
    if (b.t === 'song') { par(b.x, { x: M + 12 * k, max: width - 12 * k }); }
    if (b.t === 'small') { par(b.x, { s: base * .8 }); gap(2); }
    if (b.t === 'center') par(b.x, { center: true });
    if (b.t === 'list') b.items.forEach(x => { const first = items.length; par(x, { x: M + 11 * k, max: width - 11 * k }); const it = items[first], d = it.draw; it.draw = (p, y) => { T1('•', M, y, 'r', base)(p); d(p, y); }; gap(2.5); });
    if (b.t === 'rows' || b.t === 'names' || b.t === 'table') {
      const lab = tight ? (b.t === 'rows' ? 68 : 104) : b.t === 'rows' ? 52 * k : 92 * k;
      for (const [r, [who, x]] of b.rows.entries()) {
        if (!who) { par(x, { f: 'i', s: base * .9, x: M + lab, max: width - lab, color: accent }); continue; }
        const first = items.length; par(x, { f: who === 'People' ? 'b' : 'r', x: M + lab, max: width - lab });
        const tag = wrap(who, 'i', base * .88, lab - 4), it = items[first], d = it.draw;
        it.draw = (p, y) => { T1(tag[0], M, y, 'i', base * .88)(p); d(p, y); };
        if (tag[1]) { if (items[first + 1] && items[first + 1].draw && !items[first + 1].gap) { const n = items[first + 1], e = n.draw; n.draw = (p, y) => { T1(tag[1], M, y, 'i', base * .88)(p); e(p, y); }; } else put(base * 1.24, (p, y) => T1(tag[1], M, y, 'i', base * .88)(p)); }
        // A leader's line stays on the page with the response that follows it
        if (b.t === 'rows' && who !== 'People' && b.rows[r + 1]?.[0] === 'People') items.slice(first).forEach(v => { v.keep = true; });
        gap(1.5); if (items[items.length - 2].keep) items[items.length - 1].keep = true;
      }
      gap(2);
    }
    // Cues such as "Please stand", and a leader's words before a prayer said by all, stay with what they introduce
    const cue = b.t === 'rubric' && (/^(After the sermon, )?please (stand|be seated)|:$/i.test(b.x) || ['people', 'verses'].includes(next?.t) || blocks[bi - 1]?.t === 'section'), lead = b.t === 'list' && next?.t === 'image' || b.t === 'rows' && b.rows[b.rows.length - 1][0] !== 'People' && (next?.t === 'people' || next?.t === 'rubric' && blocks[bi + 2]?.t === 'people');
    if (next && (cue || lead)) for (let q = items.length - 1; q >= from && (cue || items.length - q < 5); q--) items[q].keep = true;
  }
  // Cover page
  let page = page0();
  // Draws the cover at scale k and says whether everything fitted
  const paint = async (page, k) => { let whole = true;
    const room0 = fest ? W - 112 * (W / 396) : width, mid = (t, f, s, y, c) => { for (const l of wrap(t, f, s, room0)) { T1(l, (W - w(l, f, s)) / 2, y, f, s, c)(page); y -= s * 1.2; } return y; };
    if (fest) art(page, ART.border(fest, W / (W / 396), H / (W / 396), opt.mono), 0, H, W / 396);
    else page.drawRectangle({ x: M * .7, y: M * .7, width: W - M * 1.4, height: H - M * 1.4, borderColor: head, borderWidth: 1.2 });
    let y = H - M - (fest ? 52 : 40) * k;
    if (cover.logo) { const a = await pic(cover.logo.id), z = cover.logo.scale ? Math.min(room0 * cover.logo.scale / cover.logo.w, H * .3 / cover.logo.h) : Math.min(room0 * .85 / cover.logo.w, 92 * k / cover.logo.h), lw = cover.logo.w * z, lh = cover.logo.h * z; y += 20 * k; if (a) page.drawImage(a, { x: (W - lw) / 2, y: y - lh, width: lw, height: lh }); y -= lh + (cover.named ? 26 : 16) * k; }
    if (cover.named) { y = mid(cover.church || 'Church name', disp(cover.church || 'C'), 23 * k * (big ? .85 : 1), y, fest ? head : black); y -= 2; }
    if (cover.place) y = mid(cover.place, 'r', 11 * k, y);
    if (cover.mainWhen) y = mid(cover.mainWhen, 'r', 11 * k, y);
    for (const x of cover.sites) { y = mid(x.name || x.place, 'b', 11 * k, y - 4 * k); if (x.name && x.place) y = mid(x.place, 'r', 10.5 * k, y + 1 * k); if (x.when) y = mid(x.when, 'r', 10.5 * k, y + 1 * k); }
    const [over, name] = fest ? splitTitle(cover.day) : ['', cover.day], big28 = 28 * k * (big ? .85 : 1), tall = (t, f, z) => wrap(t, f, z, room0).length * z * 1.2, foot = fest ? 44 * W / 396 : M,
      // Everything under the cross is measured first, so a long title or welcome moves the cross up instead of running off the page
      need = (fest ? (cover.line ? tall(cover.line, disp(cover.line), 14 * k) + 5 * k : 0) + (over ? tall(over, 'r', 12 * k) : 0) + tall(name, disp(name), big28) + big28 * .32 : tall(name, 'b', 18 * k * (big ? .9 : 1)))
        + tall(cover.sub, 'i', 11.5 * k) + tall(cover.when, 'r', 12 * k) + tall(cover.rite, 'r', 12 * k) + 14 * k + (cover.clergy.length ? 6 * k + cover.clergy.reduce((n, x) => n + tall(x, 'r', 11.5 * k), 0) : 0) + cover.welcome.reduce((n, x) => n + tall(x, 'i', 11 * k) + 3, 0),
      low = Math.max(H * .55 - 80 * k, foot + need), room = Math.max(40 * k, Math.min((y + 6 * k) - (low + 22 * k), cover.pic?.scale ? H : 130 * k)), C = CROSSES[cover.cross], photo = cover.pic ? await pic(cover.pic.id) : null;
    const size = cover.pic || C, z = size ? Math.min(Math.min(room, cover.pic ? (cover.pic.scale ? H : 130 * k) : 78 * k) / size.h, (cover.pic ? room0 * (cover.pic.scale || .8) : 78 * k) / size.w) : 0, mh = size ? size.h * z : 0, top = Math.min(y - 8 * k, low + 22 * k + (Math.max(y - low - 22 * k, mh) + mh) / 2);
    if (photo) page.drawImage(photo, { x: (W - size.w * z) / 2, y: top - mh, width: size.w * z, height: mh });
    else if (C && !cover.pic) page.drawSvgPath(C.d, { x: (W - C.w * z) / 2, y: top, scale: z, color: head, borderWidth: 0 });
    y = Math.min(low, top - mh - 26 * k);
    if (fest && cover.line) y = mid(cover.line, disp(cover.line), 14 * k, y, head) - 5 * k;
    if (over) y = mid(over, 'r', 12 * k, y);
    if (fest) { const f = disp(name), s = big28; y = mid(name, f, s, y - s * .62, head) + s * .3; } else y = mid(name, 'b', 18 * k * (big ? .9 : 1), y, head);
    y = mid(cover.sub, 'i', 11.5 * k, y); y = mid(cover.when, 'r', 12 * k, y - 4 * k); y = mid(cover.rite, 'r', 12 * k, y - 2 * k); if (cover.clergy.length) { y -= 6 * k; for (const x of cover.clergy) y = mid(x, 'r', 11.5 * k, y); } y -= 8 * k;
    for (const x of cover.welcome) if (y - tall(x, 'i', 11 * k) > foot - 14 * k) y = mid(x, 'i', 11 * k, y) - 3; else whole = false;
    return whole && y > foot - 14 * k;
  };
  if (cover) { // a full cover is drawn a little smaller until it fits
    const blank = { drawText() {}, drawImage() {}, drawSvgPath() {}, drawRectangle() {} }; let z = 1; while (z > .7 && !await paint(blank, k * z)) z -= .05;
    await paint(page, k * z);
  }
  // Flow the lines onto pages, keeping headings with what follows
  let n = 1, y = 0, back = 0; const fresh = () => { page = page0(); n++; y = H - M; const t = back ? '' : String(n); if (t) T1(t, (W - w(t, 'r', base * .85)) / 2, M * .62, 'r', base * .85)(page); };
  fresh();
  for (let i = 0; i < items.length;) {
    let j = i; while (items[j].keep && j < items.length - 1) j++;
    const group = items.slice(i, j + 1), h = group.reduce((a, x) => a + x.h, 0), fits = y - h >= bottom - 14 * k;
    if (!fits && h < H - M - bottom) { if (y < H - M) fresh(); }
    for (const it of group) {
      if (it.brk) { back = n + 1; fresh(); continue; } // the back page starts here and has no number
      if (it.gap) { if (y < H - M) y -= it.h; continue; }
      if (y - it.h < bottom - 14 * k) fresh();
      y -= it.h; it.draw(page, y + it.h * .24);
    }
    i = j + 1;
  }
  doc.setTitle(opt.title); doc.setLanguage('en-US');
  return { doc, W, H, pages: views, count: n, back, missing: [...missing] };
}
// The printed page at each place in the folded booklet, or 0 where it is blank. Blank pages go before the back page, so the announcements land on the outside
const foldOrder = (count, back) => { const total = Math.ceil(count / 4) * 4, first = back ? back + total - count : total + 1; return Array.from({ length: total }, (_, i) => i + 1).map(slot => { const no = slot >= first ? slot - total + count : back && slot >= back ? 0 : slot; return no <= count ? no : 0; }); };
// Two pages on each side of a sheet, in folding order. The sheet is twice as wide as a page.
async function booklet(src, count, back, title, W = 396, H = 612) {
  const { PDFDocument } = PDFLib, out = await PDFDocument.create(), total = Math.ceil(count / 4) * 4;
  const emb = await out.embedPdf(await src.save(), Array.from({ length: count }, (_, i) => i));
  const order = foldOrder(count, back), at = (pg, slot, x) => { const no = order[slot - 1]; if (no) pg.drawPage(emb[no - 1], { x, y: 0 }); };
  for (let i = 0; i < total / 4; i++) {
    const front = out.addPage([2 * W, H]); at(front, total - 2 * i, 0); at(front, 1 + 2 * i, W);
    const back = out.addPage([2 * W, H]); at(back, 2 + 2 * i, 0); at(back, total - 1 - 2 * i, W);
  }
  out.setTitle(title); out.setLanguage('en-US');
  return { doc: out, sheets: total / 4 };
}
async function layPages(blocks, kind, opt) {
  for (const s of LIBS.pdf) await loadScript(s);
  const wide = kind === 'fold17';
  let r = await pagesPDF(blocks, { ...opt, size: wide || kind === 'large' ? 'large' : kind === 'fold18' ? 'half18' : 'half' });
  // A booklet fills whole sheets of four pages. If slightly smaller type saves a sheet, use it (never under 10.5 point)
  if (kind === 'booklet' && r.count % 4) for (const scale of [.97, .94, .915]) {
    const t = await pagesPDF(blocks, { ...opt, size: 'half', scale });
    if (Math.ceil(t.count / 4) < Math.ceil(r.count / 4)) { r = t; break; }
  }
  return r;
}
async function makePDF(blocks, kind, opt) {
  const r = await layPages(blocks, kind, opt), wide = kind === 'fold17';
  if (!wide && kind !== 'booklet' && kind !== 'fold18') return { bytes: await r.doc.save(), missing: r.missing, note: `${r.count} pages` };
  const b = await booklet(r.doc, r.count, r.back, opt.title, ...(wide ? [612, 792] : []));
  return { bytes: await b.doc.save(), missing: r.missing, note: `${r.count} pages on ${b.sheets} ${b.sheets === 1 ? 'sheet' : 'sheets'} of ${wide ? '11 × 17 inch' : 'letter'} paper. Print on both sides, flip on the short edge, then fold` };
}

async function crossPNG(C, color) {
  const c = document.createElement('canvas'), z = 5; c.width = C.w * z; c.height = C.h * z;
  const g = c.getContext('2d'); g.scale(z, z); g.fillStyle = color; g.fill(new Path2D(C.d));
  return { bytes: new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()) };
}
async function borderPNG(kind, mono) { // the cover border for Word, 5.5 by 8.5 inches
  const c = document.createElement('canvas'), z = 3; c.width = 396 * z; c.height = 612 * z; const g = c.getContext('2d'); g.scale(z, z); g.lineCap = 'round';
  for (const s of ART.border(kind, 396, 612, mono)) { const p = new Path2D(s.d); if (s.fill) { g.fillStyle = s.fill; g.fill(p); } if (s.stroke) { g.strokeStyle = s.stroke; g.lineWidth = s.sw; g.stroke(p); } }
  return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer());
}
async function makeDOCX(blocks, opt) {
  for (const s of LIBS.docx) await loadScript(s);
  const D = docx, font = 'Garamond', accent = opt.ink === 'red' ? 'B3142B' : '000000', fest = opt.design || '', head = opt.head.slice(1), kids = [];
  const runs = (t, o = {}) => String(t).split('\n').map((x, i) => new D.TextRun({ text: x, font, size: 23, ...o, break: i ? 1 : 0 }));
  const p = (children, o = {}) => kids.push(new D.Paragraph({ children, spacing: { after: 60 }, ...o }));
  const mid = (t, o, s = {}) => p(runs(t, o), { alignment: D.AlignmentType.CENTER, spacing: { after: 120, ...s } });
  const tabs = [{ type: D.TabStopType.RIGHT, position: 6400 }];
  for (const b of blocks) {
    if (b.t === 'cover') {
      if (fest) kids.push(new D.Paragraph({ spacing: { after: 0, line: 20, lineRule: 'exact' }, children: [new D.ImageRun({ data: await borderPNG(fest, opt.mono), transformation: { width: 528, height: 816 }, floating: { horizontalPosition: { relative: D.HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: D.VerticalPositionRelativeFrom.PAGE, offset: 0 }, behindDocument: true, wrap: { type: D.TextWrappingType.NONE } } })] }));
      if (b.logo) { const a = opt.pics?.get(b.logo.id), z = b.logo.scale ? Math.min(426 * b.logo.scale / b.logo.w, 240 / b.logo.h) : Math.min(300 / b.logo.w, 120 / b.logo.h); if (a) kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before: 700, after: 160 }, children: [new D.ImageRun({ data: a.bytes, transformation: { width: Math.round(b.logo.w * z), height: Math.round(b.logo.h * z) } })] })); }
      if (b.named) { mid(b.church || 'Church name', { bold: true, size: fest ? 42 : 48, color: head }, { before: b.logo ? 0 : 900 }); }
      if (b.place || b.mainWhen) mid([b.place, b.mainWhen].filter(Boolean).join('\n'));
      for (const x of b.sites) mid([x.name, x.place, x.when].filter(Boolean).join('\n'), { size: 21 });
      const C = CROSSES[b.cross], a = b.pic ? opt.pics?.get(b.pic.id) : C ? await crossPNG(C, '#' + head) : null, q = b.pic || C, z = !q ? 0 : b.pic?.scale ? Math.min(300 / q.h, 426 * b.pic.scale / q.w) : Math.min(130 / q.h, 220 / q.w);
      if (a) kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before: 500, after: 300 }, children: [new D.ImageRun({ data: a.bytes, transformation: { width: Math.round(q.w * z), height: Math.round(q.h * z) } })] }));
      const [over, name] = fest ? splitTitle(b.day) : ['', b.day];
      if (fest && b.line) mid(b.line, { italics: true, size: 28, color: head }, { before: a ? 100 : 1600 }); if (over) mid(over, {}, { after: 0 });
      mid(name, { bold: true, size: fest ? 46 : 36, color: head }, { before: fest ? 60 : a ? 200 : 2000 }); mid(b.sub, { italics: true }); mid(b.when); mid(b.rite); if (b.clergy.length) mid(b.clergy.join('\n'));
      b.welcome.forEach(x => mid(x, { italics: true })); p([new D.PageBreak()]);
    }
    if (b.t === 'back') p([new D.PageBreak()]);
    if (b.t === 'section') p(runs(b.x, { bold: true, size: 32, color: head }), { heading: D.HeadingLevel.HEADING_1, alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { before: 260, after: 100 } });
    if (b.t === 'title') p([...runs(b.l, { bold: true, size: 24, color: head }), ...(b.r ? [new D.TextRun({ text: '\t' + b.r, font, italics: true, size: 21, color: '000000' })] : [])], { heading: D.HeadingLevel.HEADING_2, tabStops: tabs, keepNext: true, spacing: { before: 160, after: 40 } });
    if (b.t === 'rubric' || b.t === 'note') p(runs(b.x, { italics: true, size: 21, color: b.t === 'note' ? '000000' : accent }));
    if (b.t === 'verses') b.items.forEach(v => p([new D.TextRun({ text: v.n + '\t', font, size: 18 }), ...runs(v.x, { bold: !!v.b || !!v.head })], { indent: { left: 380, hanging: 380 }, keepLines: true, tabStops: [{ type: D.TabStopType.LEFT, position: 380 }] }));
    if (b.t === 'image') { const a = opt.pics?.get(b.id), z = Math.min(426 * (b.size || 1) / b.w, 620 / b.h); if (a) kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 80 }, children: [new D.ImageRun({ data: a.bytes, transformation: { width: Math.round(b.w * z), height: Math.round(b.h * z) } })] })); else p(runs('[The image could not be loaded.]', { italics: true })); }
    if (b.t === 'text') p(runs(b.x));
    if (b.t === 'people') p(runs(b.x, { bold: true }), { indent: { left: 240 } });
    if (b.t === 'song' || b.t === 'words') p(runs(b.x), { indent: { left: 240 } });
    if (b.t === 'small') p(runs(b.x, { size: 18 }));
    if (b.t === 'center') mid(b.x, {}, { after: 40 });
    if (b.t === 'list') b.items.forEach(x => p(runs(x), { bullet: { level: 0 } }));
    if (b.t === 'rows' || b.t === 'names' || b.t === 'table') { const left = b.t === 'rows' ? 1160 : 1900; b.rows.forEach(([who, x]) => p(who ? [new D.TextRun({ text: who + '\t', font, italics: true, size: 20 }), ...runs(x, { bold: who === 'People' })] : runs(x, { italics: true, size: 21, color: accent }), { indent: { left, hanging: who ? left : 0 }, tabStops: [{ type: D.TabStopType.LEFT, position: left }] })); }
  }
  const doc = new D.Document({ title: opt.title, creator: opt.church || 'Bulletin maker', styles: { default: { document: { run: { font, size: 23 } } } }, sections: [{ properties: { page: { size: { width: 7920, height: 12240 }, margin: { top: 720, bottom: 720, left: 760, right: 760 } } }, children: kids }] });
  return { bytes: await D.Packer.toBlob(doc), missing: [], note: 'You can edit it in Word, Pages or Google Docs' };
}
