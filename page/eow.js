// Reads Enriching Our Worship 1 (Church Publishing, 1998) from the Episcopal Church's own free PDF of the book.
// Its publisher lets a congregation reprint the texts for its own worship, but not the book as a whole. So the texts are not part of this app: they are read from the PDF, and kept only on this device.
const Eow = (() => {
  const LINK = 'https://www.episcopalcommonprayer.org/uploads/1/2/9/8/129843103/enriching_our_worship_1.pdf';
  const say = m => Object.assign(new Error(m), { plain: true });
  const tidy = t => t.replace(/\b([LG]) ?(ORD|OD)\b ?(?=[.,;:!?’”])/g, '$1$2').replace(/\b([LG]) (ORD|OD)\b/g, '$1$2').replace(/\bLORD\b/g, 'Lord').replace(/\bGOD\b/g, 'God').replace(/\s+/g, ' ').replace(/,\*$/, ', *').trim();
  // Lines of a page, top to bottom: { t: text, x: left edge }. Page numbers are left out.
  function linesOf(items) {
    const out = [];
    for (const i of items) { const x = i.transform[4], y = i.transform[5]; if (y < 80) continue; let l = out[out.length - 1]; if (!l || Math.abs(l.y - y) > 3) { if (!i.str.trim()) continue; out.push(l = { x, y, t: '' }); } l.t += i.str; }
    return out.map(l => ({ x: l.x, y: l.y, t: tidy(l.t) }));
  }
  const REF = /^(.*?)\s*((?:[1-3] )?[A-Z][a-z]+ \d+:[\d,:\- ab–]+)(?:, ?NRSV)?$/;
  function parse(pages) {
    const P = pages.map((x, p) => linesOf(x).map(l => ({ ...l, p }))), fail = w => { throw say(`That PDF is not laid out like the Episcopal Church’s copy of Enriching Our Worship 1, so it cannot be used. (${w})`); };
    // Lines on pages a to b, after the line that matches from, up to the line that matches to
    const cut = (a, b, from, to) => {
      const L = P.slice(a - 1, b).flat(), i = from ? L.findIndex(l => from.test(l.t)) : -1; if (from && i < 0) fail(from.source); const rest = L.slice(i + 1), j = to ? rest.findIndex(l => to.test(l.t)) : -1; if (to && j < 0) fail(to.source);
      const got = to ? rest.slice(0, j) : rest; if (!got.length) fail((from || to).source); return got;
    };
    const flow = L => L.map(l => l.t).join(' '), poem = L => L.map(l => l.t).join('\n'), after = (l, who) => l.t.replace(new RegExp(`^${who}\\s*`), '');
    const cites = L => { const m = flow(L).match(REF); return m ? [m[1], m[2].replace(/,(?=\d)/g, ', ')] : fail('a sentence of Scripture'); };
    // Verses begin at the left edge, after a line that was set in
    const verses = L => { const edges = {}, out = []; for (const l of L) edges[l.p] = Math.min(edges[l.p] ?? 999, l.x); L = L.map(l => ({ ...l, x: l.x - edges[l.p] })); let cur = []; for (const l of L) { const z = cur[cur.length - 1]; if (z && l.t === '*') { z.t += ' *'; continue; } if (z && (/[a-z]-$/.test(z.t) || /\bto the$/.test(z.t)) && l.x < 5) { z.t = z.t.endsWith('-') ? z.t.slice(0, -1) + l.t : z.t + ' ' + l.t; continue; } if (cur.some(c => c.t.endsWith('*')) && l.x < 5 && (cur[cur.length - 1].x > 5 || l.t.endsWith('*'))) { out.push(poem(cur)); cur = []; } cur.push(l); } out.push(poem(cur)); return out; };
    const pair = (L, a, b) => { const i = L.findIndex(l => l.t.startsWith(a)), j = L.findIndex((l, n) => n > i && l.t.startsWith(b)); return i < 0 || j < 0 ? fail(a) : [after(L[i], a), after(L[j], b)]; };
    const o = { v: 1 };
    { const L = cut(18, 19, /^Opening Sentences$/, /^Confession$/), H = { Advent: 'advent', Christmas: 'christmas', Lent: 'lent', 'Holy Week': 'holyweek', Easter: 'easter', 'Occasions of Thanksgiving': 'thanks', 'All Saints and Major Saints’ Days': 'saints', 'At Any Time': 'any' }; o.sentences = {}; let k = '', cur = [];
      const end = () => { if (cur.length) (o.sentences[k] ||= []).push(cites(cur)); cur = []; }; for (const l of L) if (H[l.t]) { end(); k = H[l.t]; } else cur.push(l); end(); if (Object.keys(o.sentences).length !== 8) fail('sentences'); }
    const conf = cut(19, 19, /^The Deacon or Celebrant says$/, null); o.bid = conf[0].t; o.confession = poem(conf.slice(conf.findIndex(l => l.t === 'Minister and People') + 1));
    o.open = { mp: pair(cut(20, 20, /^Morning Prayer$/), 'Officiant', 'People'), ep: pair(cut(20, 20, /^Evening Prayer$/), 'Officiant', 'People') }; o.glory = flow(cut(20, 20, /^Doxology$/, /^Except in Lent/));
    { const L = cut(20, 21, /^Antiphons on Venite/, /^Invitatory Psalms$/), M = [['advent', /^In Advent$/], ['epiphany', /^From the Epiphany/], ['lent', /^In Lent$/], ['easter', /^From Easter Day/], ['trinity', /^On Trinity/], ['sunday', /^On other Sundays$/], ['any', /^On other Sundays and Weekdays/], ['saints', /^On All Saints/]]; o.antiphons = {}; let k = '', cur = [];
      const end = () => { if (k && cur.length) (o.antiphons[k] ||= []).push(flow(cur)); cur = []; }; for (const l of L) { const m = M.find(x => x[1].test(l.t)); if (m) { end(); k = m[0]; } else if (l.t === 'or this') end(); else if (!/^(Feasts of the|The bracketed)/.test(l.t)) cur.push(l); } end(); if (Object.keys(o.antiphons).length !== 8) fail('antiphons'); }
    o.venite = verses(cut(21, 22, /^Venite Psalm 95/, /^The following verses are added/)); o.psalm63 = verses(cut(22, 23, /^Psalm 63:1/, /^Psalm 67:1/)); o.psalm67 = verses(cut(23, 23, /^Psalm 67:1/, /^Evening Psalms$/));
    o.phos = poem(cut(23, 23, /^Light of the World Phos/)); o.psalm134 = verses(cut(24, 24, /^Psalm 134/, /^Psalm 141:1/)); o.psalm141 = verses(cut(24, 24, /^Psalm 141:1/, /^Antiphons for/));
    const ps = (a, b) => { const L = cut(24, 24, /^Antiphons for/), i = L.findIndex(l => l.t === a), j = b ? L.findIndex(l => l.t === b) : L.length; const r = L.slice(i + 1, j), k = r.findIndex(l => l.t === 'or'); return flow(k < 0 ? r : r.slice(0, k)); };
    o.psAnt = { psalm63: ps('On Psalm 63', 'On Psalm 67'), psalm67: ps('On Psalm 67', 'On Psalm 134'), psalm134: ps('On Psalm 134', 'On Psalm 141'), psalm141: ps('On Psalm 141') };
    o.reader = [cut(25, 25, /^The Lessons$/).find(l => /God’s people/.test(l.t)), cut(25, 25, /^The Lessons$/).find(l => /the Churches/.test(l.t))].map(l => l ? l.t : fail('reader'));
    o.canticles = {};
    { const L = cut(25, 41, /^People Thanks be to God/, /^The Apostles’ Creed$/); let c = null; const all = [];
      for (const l of L) { const m = l.t.match(/^Canticle ([A-S]|\d+)$/); if (m) all.push(c = { id: m[1], L: [] }); else if (c) c.L.push(l); }
      for (const { id, L: q } of all) {
        const title = q.shift().t.match(/^((?:A |The |We )[^]*?)(?: (Benedicite|Magnificat|Benedictus|Dignus|Te Deum|Sapientia|Priusquam).*)?$/); let ref = '';
        while (q.length && !/[*]$/.test(q[0].t) && (/^(\(?(?:[1-3] )?[A-Z][a-z]+(?: of [A-Za-z ,]+)? ?[\d:,;\-–ab ]+\d|Song of the Three|Julian|Anselm|\(?from )/i.test(q[0].t))) ref = (ref ? ref + ' ' : '') + q.shift().t;
        const body = q.filter(l => !/^(One or more sections|selection, it begins|Invocation$|Doxology$|I{1,3}\. )/.test(l.t)); o.canticles[id] = { title: title ? title[1] : fail('canticle ' + id), ref, verses: id === '21' ? [poem(body)] : verses(body) };
      } if (all.length !== 24) fail('canticles'); }
    o.apostles = poem(cut(41, 41, /^The Apostles’ Creed$/));
    { const L = cut(42, 42, /^Alternative to the Salutation$/, /^Suffrages/), f = a => L.filter(l => l.t.startsWith(a)).map(l => after(l, a)); const a = f('Officiant').filter(x => !/^Let us/.test(x)), b = f('People'); if (a.length !== 2 || b.length !== 2) fail('salutation'); o.salute = a.map((x, i) => [x, b[i]]); }
    o.suffrages = cut(42, 42, /^Suffrages/, /^Concluding/).map(l => [l.t[0], l.t.slice(2).trim()]); o.concluding = cites(cut(42, 42, /^Concluding Sentence$/));
    { const L = cut(50, 50, /^Opening Acclamations$/), C = L.filter(l => /^Celebrant/.test(l.t)).map(l => after(l, 'Celebrant')), Q = L.filter(l => /^People/.test(l.t)).map(l => after(l, 'People')); if (C.length !== 5 || Q.length !== 5) fail('acclamations'); const p = C.map((x, i) => [x, Q[i]]); o.acclaim = { any: [p[0], p[1]], advent: p[2], easter: p[3], lent: p[4] }; }
    o.greet = pair(cut(51, 51, /^Salutation$/), 'Celebrant', 'People');
    { const L = cut(51, 52, /^collects may be used instead/), out = []; let cur = [], skip = false; for (const l of L) { if (/^\((source|a prayer)/.test(l.t)) { skip = !/\)$/.test(l.t); continue; } if (skip) { skip = !/\)$/.test(l.t); continue; } cur.push(l); if (/Amen\.$/.test(l.t)) { out.push(flow(cur)); cur = []; } } if (out.length !== 10) fail('collects'); o.collects = out; }
    o.gospel = flow(cut(53, 53, /^Gospel Announcement$/, /^Nicene Creed$/)).replace(/ according to.*$/, ''); o.nicene = poem(cut(53, 54, /^Nicene Creed$/, /^Prayers of the People$/)); o.peace = pair(cut(56, 56, /^The Peace$/), 'Celebrant', 'People');
    const amen = t => t.replace(/AMEN\./, 'Amen.');
    const sanctus = (p, a, b) => poem(cut(p, p, a, b)); const heart = (p, who) => { const L = cut(p, p, /^Eucharistic Prayer \d$/), g = L.filter(l => l.t.startsWith(who)).map(l => after(l, who)), r = L.filter(l => l.t.startsWith('People')).map(l => after(l, 'People')); return [0, 1, 2].flatMap(i => [g[i], r[i]]); };
    const cel = L => L.filter(l => l.t !== 'Celebrant' && l.t !== 'Presider').map(l => ({ ...l, t: l.t.replace(/^(Celebrant|Presider) (?=It is truly)/, '') })), RUB = /^(At the following words|hand upon it|the cup and any|or lay a hand|place a hand upon|consecrated\.)/, prose = L => poem(L.filter(l => !RUB.test(l.t)));
    o.prayers = {
      1: { hearts: heart(57, 'Celebrant'), pre: prose(cel(cut(57, 57, /give our thanks and praise/, /^The following Preface/))), preface: prose(cut(57, 57, /^The following Preface/, /^In place of the preceding/)), lead: prose(cut(57, 57, /^may be used\.$/, /^Celebrant and People$/)), sanctus: sanctus(57, /^Celebrant and People$/, /^The Celebrant continues$/), body: prose(cut(57, 59, /^The Celebrant continues$/, /^Therefore we proclaim/)), call: 'Therefore we proclaim the mystery of faith:', cry: poem(cut(59, 59, /^Celebrant and People$/, /^The Celebrant continues$/)), rest: amen(prose(cut(59, 59, /^The Celebrant continues$/))) },
      2: { hearts: heart(60, 'Celebrant'), pre: prose(cel(cut(60, 60, /give our thanks and praise/, /^Celebrant and People$/))), sanctus: sanctus(60, /^Celebrant and People$/), body: amen(prose(cut(61, 62, /^The Celebrant continues$/, /^Eucharistic Prayer 3$/))) },
      3: { hearts: heart(62, 'Presider'), pre: prose(cel(cut(62, 63, /^People It is right to give our/, /^Presider and People/))), sanctus: '', body: prose(cut(63, 64, /^The Presider continues$/, /^Presider and People$/)), cry: poem(cut(64, 64, /^Presider and People$/, /^The Presider continues$/)), rest: prose(cut(64, 65, /^The Presider continues$/, /^Presider and People$/)), end: amen(poem(cut(65, 65, /^Presider and People$/, /^Forms for/))) },
    };
    o.prayers[3].sanctus = o.prayers[2].sanctus; // the same words, set there in two columns
    { const L = cut(69, 69, /^may be said or sung in place/, /^Postcommunion/), at = L.map((l, i) => i && /^(God of promise|This is the true bread|Lamb of God)/.test(l.t) && !/^have mercy/.test(L[i - 1].t) ? i : 0).filter(Boolean); if (at.length !== 3) fail('fraction anthems'); o.fraction = [0, ...at].map((i, n, a) => poem(L.slice(i, a[n + 1]))); }
    o.post = [poem(cut(69, 69, /^Postcommunion Prayer$/)), poem(cut(70, 70, /^or$/, /^Blessings$/))];
    { const L = cut(70, 71, /^Blessings$/).filter(l => !/^\(source/.test(l.t)), out = []; let cur = []; for (const l of L) { cur.push(l); if (/Amen\.$/.test(l.t)) { out.push(cur); cur = []; } } if (out.length !== 5) fail('blessings'); o.blessings = out.map((q, i) => i === 1 || i === 4 ? flow(q) : poem(q)); }
    return o;
  }
  const use = x => { TEXT.eow = x; };
  async function read(bytes) {
    let doc, pages = []; const lib = await OwnBible.pdfReader();
    try { doc = await lib.getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, disableFontFace: true, useSystemFonts: true, verbosity: 0 }).promise; } catch { throw say('That file could not be opened. Choose the PDF of Enriching Our Worship 1.'); }
    try { if (doc.numPages < 80 || doc.numPages > 100) throw say('That PDF is not Enriching Our Worship 1.'); for (let p = 1; p <= doc.numPages; p++) { const g = await doc.getPage(p); pages.push((await g.getTextContent()).items); g.cleanup(); } } finally { doc.destroy(); }
    if (!pages.slice(0, 2).flat().map(i => i.str).join(' ').replace(/\s+/g, ' ').includes('Enriching')) throw say('That PDF is not Enriching Our Worship 1.');
    const x = parse(pages); use(x); try { await OwnBible.run('readwrite', s => s.put(x, 'eow')); x.kept = true; } catch { x.kept = false; } return x;
  }
  const ready = async () => { try { const x = await OwnBible.run('readonly', s => s.get('eow')); if (x?.v === 1 && !TEXT.eow) { x.kept = true; use(x); } } catch { /* nothing can be kept in this view */ } };
  const forget = async () => { TEXT.eow = null; try { await OwnBible.run('readwrite', s => s.delete('eow')); } catch { /* it was never kept */ } };
  return { LINK, parse, read, ready, forget };
})();
