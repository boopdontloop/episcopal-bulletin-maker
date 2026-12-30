// Designs for the seasons: a border for the cover, a display face and colors for the titles.
// The preview, the PDF and the Word file all draw the same shapes, so a new design is added here once.
const DESIGNS = {
  christmas: { name: 'Christmas: holly and berries', main: '#1d5a38', second: '#b3142b', third: '#1d5a38', line: 'Glory to God in the highest' },
  easter: { name: 'Easter: lilies', main: '#85600d', second: '#c08a12', third: '#3f7347', line: 'Alleluia. Christ is risen.' },
  advent: { name: 'Advent: evergreen and stars, purple', art: 'advent', main: '#5b2a86', second: '#c08a12', third: '#2f5d46', line: 'Come, Lord Jesus' },
  adventblue: { name: 'Advent: evergreen and stars, blue', art: 'advent', main: '#1f4e8c', second: '#c08a12', third: '#2f5d46', line: 'Come, Lord Jesus' },
  lent: { name: 'Lent: crown of thorns', art: 'lent', main: '#5b2a86', second: '#5b2a86', third: '#6a5646', line: 'Return to the Lord your God' },
  pentecost: { name: 'Pentecost: flames and dove', art: 'pentecost', main: '#b3142b', second: '#e9a21b', third: '#b3142b', line: 'Come, Holy Spirit' },
  allsaints: { name: 'All Saints: crowns and palms', art: 'allsaints', main: '#85600d', second: '#c08a12', third: '#5d6b2c', line: 'For all the saints' },
};
// Automatic: Christmas Eve to January 5, the Easter Vigil through the Easter season, the Sundays of Advent and Lent,
// Ash Wednesday, the Day of Pentecost and All Saints. Holy Week stays plain. Advent follows the parish's purple or blue.
const designFor = (s, d) => {
  if (s.design !== 'auto') return DESIGNS[s.design] ? s.design : '';
  return ['xmas', 'chr1', 'chr2', 'holyname'].includes(d.key) ? 'christmas' : ['vigil', 'easter'].includes(d.key) || /^e[2-7]$/.test(d.key) ? 'easter'
    : /^adv\d$/.test(d.key) ? (hueOf(s, d) === 'blue' ? 'adventblue' : 'advent') : d.key === 'ash' || /^lent\d$/.test(d.key) ? 'lent' : ['pentecost', 'allsaints'].includes(d.key) ? d.key : '';
};
const designLine = (s, d) => { const k = designFor(s, d); return !k || !s.greet ? '' : s.greeting.trim() || (d.key === 'vigil' ? 'The light of Christ' : DESIGNS[k].line); };
// "The Nativity of Our Lord: Christmas Eve" prints as a small line over a large one
// Pentecost is known by its first name, so that one prints large
const splitTitle = t => { if (t === 'The Day of Pentecost: Whitsunday') return ['Whitsunday', 'The Day of Pentecost']; const i = t.indexOf(': '); return i < 0 ? ['', t] : [t.slice(0, i), t.slice(i + 2)]; };

// Heading colors that follow the church year. White does not show on paper, so white days print in gold.
const HUES = { purple: ['Purple', '#5b2a86'], blue: ['Blue', '#1f4e8c'], rose: ['Rose', '#a8406a'], white: ['Gold, for white', '#85600d'], green: ['Green', '#1d6b3a'], red: ['Red', '#b3142b'], black: ['Black', '#111111'] };
// A parish's own choice is kept for the season, so blue lasts all Advent. Rose and black are kept for the one day only.
const hueList = s => Object.fromEntries(String(s.hues || '').split(';').map(x => x.split('=')).filter(([k, v]) => k && Object.hasOwn(HUES, v)));
const hueOf = (s, d) => { const h = hueList(s); return h[d.key] || h[`${d.season}|${d.color}`] || d.color; };
function setHue(s, d, v) {
  const h = hueList(s); delete h[d.key];
  if (v === 'rose' || v === 'black') h[d.key] = v; else if (v === d.color) delete h[`${d.season}|${d.color}`]; else h[`${d.season}|${d.color}`] = v;
  s.hues = Object.entries(h).map(x => x.join('=')).join(';');
}

const ART = (() => {
  const f = n => +n.toFixed(2);
  // Moves a shape drawn around 0,0 to its place, turned by a (radians) and sized by z
  const place = (cmds, x, y, a, z) => cmds.map(([c, ...p]) => { let o = c; for (let i = 0; i < p.length; i += 2) { const u = p[i] * z, v = p[i + 1] * z; o += `${i ? ' ' : ''}${f(x + u * Math.cos(a) - v * Math.sin(a))} ${f(y + u * Math.sin(a) + v * Math.cos(a))}`; } return o; }).join('');
  const dot = (x, y, r) => `M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x - r)} ${f(y)}Z`;
  const top = [[0, 0], [.24, -.21], [.5, -.25], [.76, -.18], [1, 0]], holly = [['M', 0, 0]];
  const edge = pts => pts.slice(1).forEach(([x, y], i) => { const [a, b] = pts[i]; holly.push(['Q', (a + x) / 2, (b + y) / 2 * .36, x, y]); });
  edge(top); edge(top.map(([x, y]) => [x, -y]).reverse());
  const rib = [['M', .08, 0], ['L', .86, 0]], leaf = [['M', 0, 0], ['Q', .45, -.34, 1, 0], ['Q', .45, .34, 0, 0]];
  const petal = [['M', 0, 0], ['C', .22, -.34, .62, -.3, 1, 0], ['C', .62, .3, .22, .34, 0, 0]], vein = [['M', .24, 0], ['L', .72, 0]];
  const pen = () => { const L = { second: '', third: '', rib: '', petal: [], leaves: [], stem: '' }; return {
    L,
    holly(x, y, a, z) { L.leaves.push(place(holly, x, y, a, z)); L.rib += place(rib, x, y, a, z); },
    leaf(x, y, a, z) { L.third += place(leaf, x, y, a, z); },
    berry(x, y, r) { L.second += dot(x, y, r); },
    lily(x, y, a, z) { // three petals behind, three in front, then the stamens
      for (const h of [Math.PI / 3, 0]) for (let i = 0; i < 3; i++) L.petal.push([place(petal, x, y, a + h + i * Math.PI * 2 / 3, z), place(vein, x, y, a + h + i * Math.PI * 2 / 3, z)]);
      for (let i = 0; i < 6; i++) { const t = a + Math.PI / 6 + i * Math.PI / 3; L.second += dot(x + Math.cos(t) * z * .26, y + Math.sin(t) * z * .26, z * .055); } L.second += dot(x, y, z * .08);
    } }; };
  // Turns the pen's work into a list of shapes: fill, stroke and width
  const list = ({ L }, C, mono, k = 1) => { const c = k => mono || C[k]; return [
    L.stem && { d: L.stem, stroke: c('third'), sw: 1.1 }, L.third && { d: L.third, fill: c('third') }, ...L.leaves.map(d => ({ d, fill: c('main'), stroke: '#ffffff', sw: .8 * k })), L.rib && { d: L.rib, stroke: '#ffffff', sw: .7 * k },
    ...L.petal.flatMap(([p, v]) => [{ d: p, fill: '#ffffff', stroke: c('main'), sw: .9 * k }, { d: v, stroke: c('main'), sw: .5 * k }]), L.second && { d: L.second, fill: c('second') }].filter(Boolean); };
  // Advent, Lent, Pentecost and All Saints. Each has a repeat for the sides, a corner piece, and a sprig for titles.
  const PI = Math.PI;
  const flame = [['M', 0, 0], ['C', -.03, -.2, .14, -.33, .36, -.25], ['C', .58, -.17, .72, -.16, 1, .08], ['C', .82, .02, .72, .06, .6, .15], ['C', .42, .3, .03, .24, 0, 0]], blade = [['M', 0, 0], ['Q', .4, -.17, 1, 0], ['Q', .4, .17, 0, 0]];
  const heart = [['M', .06, .01], ['C', .05, -.1, .16, -.17, .28, -.13], ['C', .42, -.08, .5, -.06, .64, .02], ['C', .54, .02, .46, .06, .38, .1], ['C', .25, .16, .07, .13, .06, .01]];
  // A dove coming down, seen from the front: beak, right wing, tail, then the left side as its mirror
  const half = [[0, .66], [.03, .57, .1, .53, .1, .43], [.1, .34, .06, .32, .11, .24], [.3, .3, .46, .02, .64, -.12], [.78, -.24, .9, -.34, 1, -.56], [.93, -.53, .88, -.52, .83, -.53], [.79, -.46, .73, -.43, .67, -.44], [.62, -.36, .56, -.32, .5, -.33], [.44, -.24, .37, -.2, .31, -.21], [.25, -.14, .18, -.12, .12, -.14], [.12, -.3, .17, -.46, .25, -.62], [.2, -.68, .15, -.69, .1, -.66], [.07, -.73, .03, -.75, 0, -.75]];
  const dove = (() => { const o = [['M', ...half[0]], ...half.slice(1).map(p => ['C', ...p])], n = half.length; for (let i = n - 1; i > 0; i--) { const [a, b, c, d] = half[i], e = half[i - 1].slice(-2); o.push(['C', -c, d, -a, b, -e[0], e[1]]); } return o; })();
  const plume = [1, -1].flatMap(s => [['M', .16 * s, .06], ['C', .4 * s, .04, .6 * s, -.18, .8 * s, -.4], ['M', .15 * s, -.02], ['C', .32 * s, -.04, .46 * s, -.14, .6 * s, -.28], ['M', .05 * s, -.3], ['L', .09 * s, -.6]]);
  const crown = [['M', -.5, .32], ['L', -.62, -.3], ['L', -.3, .0], ['L', 0, -.46], ['L', .3, .0], ['L', .62, -.3], ['L', .5, .32], ['Q', 0, .44, -.5, .32], ['Z']];
  const brush = () => { const all = []; let last = ''; return { all,
    // Shapes of the same look that follow each other are joined into one path
    add(d, fill, stroke, sw) { const k = [fill, stroke, sw].join(); if (k === last) all[all.length - 1].d += d; else all.push({ d, fill, stroke, sw }); last = k; },
    fir(x, y, a, z, n = 7) { let d = ''; const at = (u, v) => `${f(x + u * Math.cos(a) - v * Math.sin(a))} ${f(y + u * Math.sin(a) + v * Math.cos(a))}`; d += `M${at(0, 0)}L${at(z, 0)}`; for (let i = 1; i <= n; i++) { const t = z * i / (n + .6), r = z * .36 * (1 - .5 * i / n); for (const s of [-1, 1]) d += `M${at(t, 0)}L${at(t + r * .72, s * r * .72)}`; } this.add(d, 0, 'third', 1.15); },
    star(x, y, r, n = 4, inner = .3, a = -PI / 2, facet = true) { // each point is half filled and half paper, as in an old compass star
      let whole = '', dark = ''; const p = (q, t) => `${f(x + q * Math.cos(t))} ${f(y + q * Math.sin(t))}`; for (let i = 0; i < n; i++) { const t = a + i * 2 * PI / n, h = PI / n; whole += `${i ? 'L' : 'M'}${p(r, t)}L${p(r * inner, t + h)}`; dark += `M${f(x)} ${f(y)}L${p(r, t)}L${p(r * inner, t + h)}Z`; }
      return [whole + 'Z', facet ? dark : '']; },
    thorn(x, y, a, z) { this.add(place([['M', -.26, 0], ['Q', .02, -.3, .1, -1], ['Q', .2, -.34, .34, 0], ['Z']], x, y, a, z), 'third'); },
    palm(x, y, a, z, n = 9) { const at = u => [x + u * Math.cos(a), y + u * Math.sin(a)]; let d = ''; for (let i = 0; i < n; i++) { const u = i / (n - 1), t = .2 + .68 * u, l = z * .4 * Math.sin(PI * (.3 + .5 * u)); for (const s of [-1, 1]) d += place(blade, ...at(z * t), a + s * (.95 - .5 * u), l); } this.add(d + place(blade, ...at(z * .86), a, z * .24), 'third'); this.add(`M${at(0).map(f).join(' ')}L${at(z * .9).map(f).join(' ')}`, 0, 'third', 1); },
    crown(x, y, z) { this.add(place(crown, x, y, 0, z), 'second', '#ffffff', .9); let d = ''; for (const [u, v] of [[-.62, -.36], [0, -.53], [.62, -.36]]) d += dot(x + u * z, y + v * z, z * .1); this.add(d, 'main'); this.add(place([['M', -.44, .16], ['Q', 0, .27, .44, .16]], x, y, 0, z), 0, '#ffffff', z * .06); },
    flame(x, y, a, z, flip) { const t = s => flip ? s.map(([c, ...p]) => [c, ...p.map((v, i) => i % 2 ? -v : v)]) : s; this.add(place(t(flame), x, y, a, z), 'main', '#ffffff', .6); this.add(place(t(heart), x, y, a, z), 'glow'); },
  }; };
  const wave = (at, t0, len, amp, n, from = 1) => { let d = `M${at(t0, 0)}`, s = from; const q = len / n; for (let i = 0; i < n; i++, s = -s) d += `Q${at(t0 + (i + .5) * q, s * amp * 2)} ${at(t0 + (i + 1) * q, 0)}`; return d; };
  const SEASONS = {
    advent: { clear: 50, step: 40,
      side(B, at, txt, a, t0, n, q) { B.add(`M${txt(t0 - 14, 0)}L${txt(t0 + n * q + 14, 0)}`, 0, 'third', 1.2);
        // the boughs on each side grow toward the middle, where a star hangs
        for (let i = 0; i < n; i++) { const one = i < n / 2, s = one ? 1 : -1, t = one ? t0 + i * q : t0 + (i + 1) * q, dir = one ? a : a + PI; for (const v of [-1, 1]) B.fir(...at(t + s * 3, 0), dir + v * .42, 22, 6); B.fir(...at(t + s * 14, 0), dir, 24, 7); }
        for (let i = 0; i <= n; i++) { const [x, y] = at(t0 + i * q, 0), [w, d] = B.star(x, y, 6.2, 4, .34, a - PI / 2); B.add(w, '#ffffff', '#ffffff', 3); B.add(w, 'second', 0); } },
      corner(B, at, a) { for (const [t, z] of [[-.3, 40], [.3, 46]]) { B.fir(...at(4, 4), a + t, z, 10); B.fir(...at(4, 4), a + PI / 2 - t, z, 10); } B.fir(...at(6, 6), a + PI / 4, 28, 8);
        const [x, y] = at(6, 6), [w1] = B.star(x, y, 13, 4, .4, PI / 4, false), [w, d] = B.star(x, y, 19.5, 4, .3); B.add(w1 + w, '#ffffff', '#ffffff', 3.4); B.add(w1, 'second'); B.add(w, '#ffffff', 'main', .9); B.add(d, 'main'); },
      sprig(B, x, a) { for (const t of [-.34, 0, .34]) B.fir(x(17), 7, a(PI + t), t ? 15 : 17, 6); const [w, d] = B.star(x(18.5), 7, 7, 4, .32); B.add(w, '#ffffff', '#ffffff', 2); B.add(w, '#ffffff', 'main', .6); B.add(d, 'main'); } },
    lent: { clear: 37, step: 44,
      side(B, at, txt, a, t0, n, q) { const A = t0 - 8, Z = n * q + 16, m = 2 * n;
        const u = Z / m; B.add(wave(txt, A, Z, 3.4, m, 1), 0, 'third', 2.3); B.add(wave(txt, A, Z, 4.4, m, -1), 0, 'third', 1.5); B.add(wave(txt, A, Z, 2.2, Math.round(m * .7), 1), 0, 'third', 1.1);
        for (let i = 0; i < m; i++) { const s = i % 2 ? -1 : 1, c = A + (i + .5) * u; B.thorn(...at(c - 3, -3.4), a - .35, 8.5); B.thorn(...at(c + 4, 3.4), a + PI - .35, 8.5); } },
      corner(B, at, a) { const [x, y] = at(6, 6), R = 14; let ring = ''; // a crown of thorns: three wound strands around a plain cross
        B.add(dot(x, y, R + 5), '#ffffff'); for (let j = 0; j < 3; j++) { for (let i = 0; i <= 60; i++) { const t = i * 2 * PI / 60, r = R + 2.7 * Math.sin(5 * t + j * 2 * PI / 3); ring += `${i ? 'L' : 'M'}${f(x + r * Math.cos(t))} ${f(y + r * Math.sin(t))}`; } ring += 'Z'; } B.add(ring, 0, 'third', 1.4);
        for (let i = 0; i < 12; i++) { const t = i * PI / 6 + .2, o = i % 2 ? 1 : 0, r = o ? R - 1.5 : R + 1.5; B.thorn(x + r * Math.cos(t), y + r * Math.sin(t), t + (o ? -PI / 2 : PI / 2) + .35, o ? 6 : 8.5); }
        const c = 1.8, l = 7.2; B.add(`M${f(x - c)} ${f(y - l)}L${f(x + c)} ${f(y - l)}L${f(x + c)} ${f(y - c)}L${f(x + l)} ${f(y - c)}L${f(x + l)} ${f(y + c)}L${f(x + c)} ${f(y + c)}L${f(x + c)} ${f(y + l)}L${f(x - c)} ${f(y + l)}L${f(x - c)} ${f(y + c)}L${f(x - l)} ${f(y + c)}L${f(x - l)} ${f(y - c)}L${f(x - c)} ${f(y - c)}Z`, 'main'); },
      sprig(B, x) { const p = (u, v) => `${f(x(u))} ${f(7 + v)}`; for (const s of [1, -1]) B.add(`M${p(1, 0)}Q${p(5, 4 * s)} ${p(9, 0)}Q${p(13, -4 * s)} ${p(17, 0)}Q${p(21, 4 * s)} ${p(25, 0)}`, 0, 'third', s > 0 ? 1.3 : .9); for (const u of [5, 13, 21]) { B.thorn(x(u - 1.5), 5.4, -.3, 4.4); B.thorn(x(u + 1.5), 8.6, PI - .3, 4.4); } } },
    pentecost: { clear: 40, step: 24, gap: 34,
      side(B, at, txt, a, t0, n, q) { const up = Math.abs(Math.sin(a)) > .5; // every flame burns upward, whichever side it is on
        for (let i = 0; i < n; i++) { const big = i % 2, [x, y] = at(t0 + (i + .5) * q, 0), m = big; if (up) { B.flame(x + (big ? 3 : -3), y + 11, -PI / 2, 23, big); B.flame(x + (big ? -5 : 5), y + 10, -PI / 2, 12, !big); } else { B.flame(x, y + 10, -PI / 2, 22, m); if (i < n - 1) B.flame(x + q / 2 * Math.cos(a), y + 10, -PI / 2, 12, !m); } } },
      corner(B, at) { const [x, y] = at(6, 6); for (const [u, l, t, fl] of [[-8, 19, -.4, 1], [8, 19, .4, 0], [-4.5, 27, -.16, 1], [5, 26, .18, 0], [0, 35, 0, 0]]) B.flame(x + u, y + 19, -PI / 2 + t, l, !!fl); },
      top(B, x, y) { B.add(place(dove, x, y, 0, 31), '#ffffff', 'main', 1.1); B.add(place(plume, x, y, 0, 31), 0, 'main', .7); B.add(dot(x - 1.3, y + 14.4, .6) + dot(x + 1.3, y + 14.4, .6), 'main'); },
      sprig(B, x) { const m = x(0) > 0; B.flame(x(9.5), 13.4, -PI / 2 + (m ? .3 : -.3), 9, !m); B.flame(x(20.5), 13.4, -PI / 2 + (m ? -.3 : .3), 9, m); B.flame(x(15), 13.8, -PI / 2, 14, m); } },
    allsaints: { clear: 66, step: 44,
      side(B, at, txt, a, t0, n, q) { B.add(`M${txt(t0 - 8, 0)}L${txt(t0 + n * q + 8, 0)}`, 0, 'third', 1.1);
        for (let i = 0; i < n; i++) { const one = i < n / 2, s = one ? 1 : -1, t = one ? t0 + i * q : t0 + (i + 1) * q, dir = one ? a : a + PI; for (const [u, z] of [[.08, 12.5], [.29, 12.5], [.5, 11.5], [.71, 10]]) for (const v of [-1, 1]) B.leaf(...at(t + s * u * q, 0), dir + v * .62, z); }
        for (let i = 0; i <= n; i++) { const [x, y] = at(t0 + i * q, 0); B.add(dot(x, y, 2.7), 'second', '#ffffff', 1); } },
      corner(B, at, a) { B.palm(...at(4, 3), a + .06, 58, 9); B.palm(...at(3, 4), a + PI / 2 - .06, 58, 9); B.palm(...at(4, 4), a + PI / 4, 31, 7); const [x, y] = at(3, 3); B.add(dot(x, y, 17), '#ffffff'); B.crown(x, y + 2, 21); },
      sprig(B, x, a) { B.palm(x(15), 7, a(PI), 16, 7); B.crown(x(19.5), 7.4, 7.5); } },
  };
  const brushOf = () => { const B = brush(); B.leaf = (x, y, a, z) => B.add(place(leaf, x, y, a, z), 'third'); return B; };
  const inked = (B, kind, mono, k = 1) => { const C = DESIGNS[kind], c = v => !v || v[0] === '#' ? v : v === 'glow' ? (mono ? '#ffffff' : C.second) : mono || C[v]; return B.all.map(s => ({ d: s.d, ...(s.fill ? { fill: c(s.fill) } : {}), ...(s.stroke ? { stroke: c(s.stroke), sw: s.sw * k } : {}) })); };
  function seasonBorder(kind, w, h, mono) {
    const K = SEASONS[DESIGNS[kind].art], B = brushOf(), m = 29, W2 = w - 2 * m, H2 = h - 2 * m;
    [[m, m, W2], [w - m, m, H2], [w - m, h - m, W2], [m, h - m, H2]].forEach(([x0, y0, len], i) => {
      const a = i * PI / 2, at = (t, v) => [x0 + t * Math.cos(a) - v * Math.sin(a), y0 + t * Math.sin(a) + v * Math.cos(a)], txt = (t, v) => at(t, v).map(f).join(' ');
      const run = (from, to) => { const n = Math.max(2, 2 * Math.round((to - from) / K.step / 2)); K.side(B, at, txt, a, from, n, (to - from) / n); };
      if (!i && K.gap) { run(K.clear, len / 2 - K.gap); run(len / 2 + K.gap, len - K.clear); } else run(K.clear, len - K.clear);
    });
    [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].forEach(([x, y], i) => { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a); K.corner(B, (u, v) => [x + u * c - v * s, y + u * s + v * c], a); });
    K.top?.(B, w / 2, m + 10);
    return inked(B, kind, mono);
  }
  function seasonSprig(kind, mono, flip) { const B = brushOf(); SEASONS[DESIGNS[kind].art].sprig(B, u => flip ? 26 - u : u, t => flip ? PI - t : t); return inked(B, kind, mono, .5); }
  // A vine that winds along the frame, with leaves on both sides and corner pieces. w and h are in points.
  function border(kind, w, h, mono) {
    if (DESIGNS[kind].art) return seasonBorder(kind, w, h, mono);
    const P = pen(), C = DESIGNS[kind], m = 29, amp = 4.2, xm = kind === 'christmas', clear = xm ? 46 : 38;
    const side = (x0, y0, len, a) => {
      const n = Math.max(2, Math.round((len - 2 * clear) / 46)), step = (len - 2 * clear) / n, at = (t, v) => [x0 + t * Math.cos(a) - v * Math.sin(a), y0 + t * Math.sin(a) + v * Math.cos(a)], p = (t, v) => at(t, v).map(f).join(' ');
      P.L.stem += `M${p(clear - 12, 0)}L${p(clear, 0)}`;
      for (let i = 0; i < n; i++) {
        const t = clear + i * step, q = step / 4; P.L.stem += `Q${p(t + q, -amp * 2)} ${p(t + 2 * q, 0)}Q${p(t + 3 * q, amp * 2)} ${p(t + 4 * q, 0)}`;
        for (const [o, s] of [[1, -1], [3, 1]]) {
          const [x, y] = at(t + o * q, s * amp), z = xm ? 10 : 11.5; P.leaf(x, y, a + s * .75, z); P.leaf(x, y, a + Math.PI - s * .75, z * .8);
        }
        if (xm) for (const u of [2 * q, 0]) if (u || i) P.berry(...at(t + u, 0), 2);
        if (!xm && i < n - 1) { const [x, y] = at(t + step, 0); for (let j = 0; j < 5; j++) { const u = j * Math.PI * .4 - Math.PI / 2; P.L.petal.push([place(petal, x, y, u, 5.6), 'M0 0']); } P.berry(x, y, 1.5); }
      }
      P.L.stem += `L${p(len - clear + 12, 0)}`;
    };
    const W2 = w - 2 * m, H2 = h - 2 * m; side(m, m, W2, 0); side(w - m, m, H2, Math.PI / 2); side(w - m, h - m, W2, Math.PI); side(m, h - m, H2, -Math.PI / 2);
    [[m, m, 0], [w - m, m, 1], [w - m, h - m, 2], [m, h - m, 3]].forEach(([x, y, i]) => {
      const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      if (xm) { P.holly(...at(3, 3), a + Math.PI / 4, 34); P.holly(...at(2, 1), a - .02, 45); P.holly(...at(1, 2), a + Math.PI / 2 + .02, 45); for (const [u, v] of [[0, 1], [6.6, -1.2], [-1.2, 6.6]]) P.berry(...at(u, v), 4); }
      else { P.leaf(...at(4, 4), a + .02, 40); P.leaf(...at(4, 4), a + Math.PI / 2 - .02, 40); P.lily(...at(5, 5), a + Math.PI / 4, 21); }
    });
    return list(P, C, mono);
  }
  // The small piece on each side of a section title, drawn in a box 26 wide and 14 high. It points away from the title.
  function sprig(kind, mono, flip) {
    if (DESIGNS[kind].art) return seasonSprig(kind, mono, flip);
    const P = pen(), x = u => flip ? 26 - u : u, a = t => flip ? Math.PI - t : t;
    if (kind === 'christmas') { P.holly(x(20), 7, a(Math.PI - .3), 16); P.holly(x(20), 7, a(Math.PI + .3), 16); P.berry(x(21), 5.4, 2.2); P.berry(x(23.6), 8.6, 2.2); P.berry(x(20), 9.6, 2.2); }
    else { P.leaf(x(17), 7, a(Math.PI - .32), 17); P.leaf(x(17), 7, a(Math.PI + .32), 17); P.lily(x(18.5), 7, a(0), 7); }
    return list(P, DESIGNS[kind], mono, .5);
  }
  return { border, sprig };
})();
const artSVG = (shapes, w, h, attrs = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${attrs}>${shapes.map(x => `<path d="${x.d}" fill="${x.fill || 'none'}"${x.stroke ? ` stroke="${x.stroke}" stroke-width="${x.sw}"` : ''}/>`).join('')}</svg>`;
