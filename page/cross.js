// Cross designs for the cover, as single paths filled in one color. The preview, PDF and Word file all draw the same path.
const CROSSES = (() => {
  const box = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
  const disc = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`, hole = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
  const turn = (pts, a) => pts.map(([x, y]) => { const c = Math.cos(a), s = Math.sin(a); return [+(x * c - y * s).toFixed(2), +(x * s + y * c).toFixed(2)]; });
  const poly = (pts, ox, oy) => 'M' + pts.map(([x, y]) => `${+(x + ox).toFixed(2)} ${+(y + oy).toFixed(2)}`).join('L') + 'Z';
  const four = (pts, o) => [0, 1, 2, 3].map(i => poly(turn(pts, i * Math.PI / 2), o, o)).join('');
  const potent = (x, y, r, t) => box(x - r, y - t / 2, 2 * r, t) + box(x - t / 2, y - r, t, 2 * r);
  const curved = (o, n, m, w) => [0, 1, 2, 3].map(i => { // an arm that widens in a curve, with a rounded outer edge
    const p = turn([[-n, -n], [-n - 3, -m * .62], [-w, -m], [0, -m - 7], [w, -m], [n + 3, -m * .62], [n, -n]], i * Math.PI / 2).map(([x, y]) => `${+(x + o).toFixed(2)} ${+(y + o).toFixed(2)}`);
    return `M${p[0]}Q${p[1]} ${p[2]}Q${p[3]} ${p[4]}Q${p[5]} ${p[6]}Z`; }).join('');
  return {
    latin: { name: 'Latin cross', w: 74, h: 110, d: box(31, 0, 12, 110) + box(0, 28, 74, 12) },
    greek: { name: 'Greek cross', w: 90, h: 90, d: box(35, 0, 20, 90) + box(0, 35, 90, 20) },
    celtic: { name: 'Celtic cross', w: 80, h: 120, d: box(33, 0, 14, 120) + box(0, 33, 80, 14) + disc(40, 40, 29) + hole(40, 40, 21) + box(33, 15, 14, 50) + box(15, 33, 50, 14) },
    canterbury: { name: 'Canterbury cross', w: 100, h: 100, d: curved(50, 7, 42, 25) + box(41, 41, 18, 18) },
    jerusalem: { name: 'Jerusalem cross', w: 100, h: 100, d: box(45, 0, 10, 100) + box(0, 45, 100, 10) + box(32, 0, 36, 9) + box(32, 91, 36, 9) + box(0, 32, 9, 36) + box(91, 32, 9, 36) + [[25, 25], [75, 25], [25, 75], [75, 75]].map(([x, y]) => potent(x, y, 10, 6)).join('') },
    budded: { name: 'Budded cross', w: 84, h: 116, d: box(37, 12, 10, 92) + box(12, 37, 60, 10) + [[42, 8], [34, 16], [50, 16], [42, 108], [34, 100], [50, 100], [8, 42], [16, 34], [16, 50], [76, 42], [68, 34], [68, 50]].map(([x, y]) => disc(x, y, 7.5)).join('') },
    pattee: { name: 'Cross pattée', w: 100, h: 100, d: four([[-6, 0], [-22, -50], [22, -50], [6, 0]], 50) },
    maltese: { name: 'Maltese cross', w: 100, h: 100, d: four([[0, 0], [-19, -50], [0, -38], [19, -50]], 50) },
    andrew: { name: 'Saint Andrew’s cross', w: 90, h: 100, d: 'M0 0L16 0L45 40L74 0L90 0L53 50L90 100L74 100L45 60L16 100L0 100L37 50Z' },
    chirho: { name: 'Chi Rho', w: 100, h: 120, d: 'M45 0L62 0A24 24 0 0 1 62 48L55 48L55 120L45 120ZM55 10L55 38L62 38A14 14 0 0 0 62 10Z' + poly([[8, 42], [18, 42], [92, 112], [82, 112]], 0, 0) + poly([[82, 42], [92, 42], [18, 112], [8, 112]], 0, 0) },
  };
})();
