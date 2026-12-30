// Turns a citation such as "Isaiah 58:1-9a (9b-12)" or "Psalm 105:1-11, 45b" into printable text.
// TEXT is filled by loadText from texts/*.json: psalter (Prayer Book psalms and canticles), hymns, and one file for each public domain Bible.
const TEXT = { psalter: null, hymns: null, kjv: null, asv: null, web: null, nrsv: null }, FAILED = {}, waiting = {};
function loadText(name) {
  if (name.startsWith('nrsv')) return Promise.resolve(); // never fetched
  if (name.endsWith('-full') ? TEXT[name.slice(0, 3)]?.full : TEXT[name]) return Promise.resolve();
  return waiting[name] ||= fetch(`texts/${name}.json`).then(r => { if (!r.ok) throw 0; return r.json(); })
    .then(rows => { if (TEXT[name]?.full) return; putText(name.replace('-full', ''), rows); if (name.endsWith('-full')) TEXT[name.slice(0, 3)].full = true; delete FAILED[name]; }, () => { FAILED[name] = true; }).finally(() => { delete waiting[name]; });
}
// Directions and section names that the Prayer Book prints above the verses of some canticles
const CUE = /^(?:(?:This Canticle may be shortened|Especially suitable) .*\n|One or more sections[^]*?Doxology\.\n|(?:I{1,3}|IV)? *(?:Invocation|Doxology|The Cosmic Order|The Earth and its Creatures|The People of God)\n)+/i;
const putText = (name, rows) => { TEXT[name] = new Map(name === 'psalter' ? rows.map(([k, t, v]) => [k, { title: t, verses: k.startsWith('Cant') ? v.map(([n, x]) => [n, x.replace(CUE, '')]) : v }]) : name === 'hymns' ? rows : rows.map(([k, v]) => [k, new Map(v.map(x => [x[0], x]))])); };

// own: the full text is built in. listed: named in Canon II.2 as a translation for the lessons. line: the credit that prints.
const BIBLES = {
  kjv: { name: 'King James Version', own: true, listed: true, line: 'Scripture quotations are from the King James Version of the Bible.' },
  asv: { name: 'American Standard Version (1901)', own: true, listed: true, line: 'Scripture quotations are from the American Standard Version (1901), which is in the public domain.' },
  web: { name: 'World English Bible', own: true, line: 'Scripture quotations are from the World English Bible, which is in the public domain.' },
  // file: the text comes from the person's own PDF (ownbible.js). own is true once it has been read. tag: prints after each citation, as the publisher asks. exact: no changes to the wording.
  nrsv: { name: 'New Revised Standard Version', file: true, get own() { return !!TEXT.nrsv; }, exact: true, tag: 'NRSV', listed: true, line: 'Scripture quotations are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.' },
  nrsvue: { name: 'NRSV Updated Edition', tag: 'NRSVue', listed: true, line: 'Scripture quotations are from the New Revised Standard Version Updated Edition, copyright © 2021 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.' },
  rsv: { name: 'Revised Standard Version', tag: 'RSV', listed: true, line: 'Scripture quotations are from the Revised Standard Version of the Bible, copyright © 1946, 1952, and 1971 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.' },
  ceb: { name: 'Common English Bible', listed: true, line: 'Scripture quotations are from the Common English Bible, copyright © 2011 Common English Bible. Used by permission. All rights reserved.' },
  nasb: { name: 'New American Standard Bible', line: 'Scripture quotations taken from the (NASB®) New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved. lockman.org' },
  nkjv: { name: 'New King James Version', line: 'Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission. All rights reserved.' },
  other: { name: 'Another translation', line: '' },
};

const BOOK = { Ecclesiasticus: 'Sirach' };
function parseCite(cite) {
  const m = cite.match(/^((?:[1-3] )?[A-Za-z ]+?)(?: (\(?\d.*))?$/); if (!m || !m[2]) return null;
  const out = []; let ch = 0, opt = false;
  for (const tok of m[2].match(/\(|\)|[^(),;\s]+/g)) {
    if (tok === '(' || tok === ')') { opt = tok === '('; continue; }
    if (/^\d+:$/.test(tok)) { ch = parseInt(tok); continue; }
    const x = tok.match(/^(?:(\d+):)?(\d+)([a-c]?)(?:[-–](\d+)([a-c]?)|—(\d+):(\d+)([a-c]?))?$/); if (!x) return null;
    if (x[1]) ch = +x[1]; ch ||= 1;
    const a = { ch, v: +x[2], part: x[3] }, b = x[4] ? { ch, v: +x[4], part: x[5] } : x[6] ? { ch: +x[6], v: +x[7], part: x[8] } : { ...a };
    ch = b.ch; out.push({ a, b, opt });
  }
  return { book: BOOK[m[1]] || m[1], spans: out };
}
// The citation as it is read: with the verses in parentheses joined in, or left out
function readCite(cite, longer) {
  if (!cite.includes('(')) return cite;
  let c = longer ? cite.replace(/\) (?=\d)/g, ', ').replace(/(\d[a-c]?) \(/g, '$1, ').replace(/[()]/g, '') : cite.replace(/\([^)]*\)/g, '').replace(/: +/, ':').replace(/ +/g, ' ').trim().replace(/(\d[a-c]?) (?=\d)/g, (m, a, i, s) => i < s.indexOf(':') ? m : a + ', ');
  c = c.replace(/, (?=\d+:)/g, '; ');
  for (let old = ''; old !== c;) { old = c; c = c.replace(/(\d+)([a-c]?)-(\d+)([a-c]?), (\d+)([a-c]?)-/, (m, p, q, e, f, g, h) => +g === +e + 1 && !f || g === e && f === 'a' && h === 'b' ? `${p}${q}-` : m).replace(/-(\d+), (\d+)(?![-—:\da-c])/, (m, e, g) => +g === +e + 1 ? `-${g}` : m).replace(/—(\d+):(\d+), (\d+)-(?=\d+$)/, (m, h, e, g) => +g === +e + 1 ? `—${h}:` : m); }
  return c;
}
const canRead = (cite, bible) => { const p = parseCite(cite), t = TEXT[bible]; return !!(p && t && t.has(`${p.book} ${p.spans[0].a.ch}`)); };
// Paragraphs of a lesson. The parts of a verse marked a and b were set by hand for each translation.
function passage(cite, bible, longer) {
  const p = parseCite(cite), T = TEXT[bible]; if (!p || !T) return null;
  const paras = []; let last = null, hang = false; // hang: a half verse such as “and said unto them,” that leads into the next verse read
  const exact = BIBLES[bible].exact, soften = exact ? x => x : x => x.replace(/[,;:](?=[’”]*$)/, '.').replace(/([a-z])$/i, '$1.');
  for (const { a, b, opt } of p.spans) {
    if (opt && !longer) continue;
    for (let ch = a.ch; ch <= b.ch; ch++) {
      const C = T.get(`${p.book} ${ch}`); if (!C) return null;
      for (const [v, flag, whole, cut] of C.values()) {
        const first = ch === a.ch && v === a.v, end = ch === b.ch && v === b.v;
        if (ch === a.ch && v < a.v || ch === b.ch && v > b.v) continue;
        let x = whole, tail = false, half = false, para = flag === 1;
        if (cut !== undefined) {
          if (first && a.part && a.part !== 'a') { x = whole.slice(cut).trim(); tail = true; para = whole.startsWith('\n\n', cut) || /\n\n$/.test(whole.slice(0, cut)); }
          else if (end && b.part && (b.part === 'a' || b.part === 'c') || first && end && a.part === 'a') { x = whole.slice(0, cut).trim(); half = x.endsWith(','); }
        }
        const follows = last && (last.ch === ch && (v === last.v + 1 || v === last.v && tail) || last.ch + 1 === ch && v === 1);
        if (last && !follows && !hang) paras[paras.length - 1] = soften(paras[paras.length - 1]);
        const [head, ...rest] = x.split('\n\n');
        if (!paras.length || (para || !follows) && !hang) paras.push(!follows && !exact ? cap(head) : head);
        else paras[paras.length - 1] += (flag === 2 ? '\n' : ' ') + head;
        paras.push(...rest); last = { ch, v }; hang = half;
      }
    }
  }
  if (!paras.length) return null;
  if (exact) return paras; // its publisher asks that nothing be changed
  const n = paras.length - 1; paras[n] = soften(paras[n]);
  paras[0] = paras[0].replace(/^([“‘]*)And (?!Amen)(\w)/, (m, q, l) => q + l.toUpperCase()); // page 888: the Reader omits an opening conjunction
  // A lesson can start or stop inside a speech, so close the quotation marks
  const o = paras[0].indexOf('“'), c = paras[0].indexOf('”'); if (c >= 0 && (o < 0 || c < o)) paras[0] = '“' + paras[0];
  if (paras[n].lastIndexOf('“') > paras[n].lastIndexOf('”')) paras[n] += '”';
  return paras;
}
const cap = x => x.replace(/^([“‘]*)([a-z])/, (m, q, l) => q + l.toUpperCase());

// Verses of a psalm or canticle from the Prayer Book: [{ n: verse number, x: text with its asterisk }]
function psalmVerses(cite, longer) {
  const P = TEXT.psalter; if (!P) return null;
  if (/^Canticle/.test(cite)) return P.get(cite)?.verses.map(([, x]) => ({ n: '', x })) || null;
  const both = cite.match(/^Psalms (\d+) and (\d+)$/); if (both) return [...psalmVerses('Psalm ' + both[1]), { head: 'Psalm ' + both[2] }, ...psalmVerses('Psalm ' + both[2])];
  const m = cite.match(/^Psalm (\d+)(:.*)?$/), all = m && P.get('Psalm ' + m[1])?.verses; if (!all) return null;
  if (!m[2]) return all.map(([n, x]) => ({ n, x }));
  const p = parseCite(cite), out = []; if (!p) return null;
  for (const { a, b, opt } of p.spans) if (!opt || longer) for (const [n, x] of all) if (n >= a.v && n <= b.v) {
    const part = n === a.v && a.part || n === b.v && b.part, hal = /\nHallelujah!$/.test(x), i = x.indexOf('*');
    out.push({ n, x: !part ? x : part === 'a' ? x.slice(0, i).trim() : hal ? 'Hallelujah!' : x.slice(i + 1).trim() });
  }
  return out;
}
// Marks what the People say in bold, for the way the psalm is read
function psalmLines(verses, how) {
  const out = []; let k = 0;
  for (const v of verses) {
    if (v.head) { out.push({ n: '', x: v.head, head: true }); k = 0; continue; }
    if (/half verse/.test(how)) { const i = v.x.indexOf('*'); if (i < 0) out.push({ n: v.n, x: v.x, b: true }); else out.push({ n: v.n, x: v.x.slice(0, i + 1) }, { n: '', x: v.x.slice(i + 1).trim(), b: true }); }
    else out.push({ n: v.n, x: v.x, b: /whole verse/.test(how) ? k % 2 === 1 : !/choir/.test(how) });
    k++;
  }
  out.forEach(v => { v.x = v.x.replace(/ \*/g, '\u00a0*'); }); // the asterisk never starts a line
  return out;
}

const hymnNumber = src => { const m = String(src || '').trim().match(/^(?:(?:the )?hymnal(?: 1982)?[ ,#]*|h ?|#)?(\d{1,3})$/i), n = m && +m[1]; return n >= 1 && n <= 720 ? n : 0; };
const plain = x => x.toLowerCase().normalize('NFD').replace(/\([^)]*\)|[^a-z ]/g, '').replace(/\bo\b|\boh\b/g, 'o').replace(/ +/g, ' ').trim();

// ---- finding a lesson by its reference or by its words
const ABBR = { gen: 'Genesis', ex: 'Exodus', exod: 'Exodus', lev: 'Leviticus', num: 'Numbers', deut: 'Deuteronomy', dt: 'Deuteronomy', josh: 'Joshua', judg: 'Judges', '1sam': '1 Samuel', '2sam': '2 Samuel', '1kgs': '1 Kings', '2kgs': '2 Kings', '1chr': '1 Chronicles', '2chr': '2 Chronicles', neh: 'Nehemiah', esth: 'Esther', jb: 'Job', prov: 'Proverbs', eccl: 'Ecclesiastes', qoheleth: 'Ecclesiastes', song: 'Song of Solomon', songofsongs: 'Song of Solomon', sos: 'Song of Solomon', isa: 'Isaiah', jer: 'Jeremiah', lam: 'Lamentations', ezek: 'Ezekiel', dan: 'Daniel', hos: 'Hosea', ob: 'Obadiah', mic: 'Micah', hab: 'Habakkuk', zeph: 'Zephaniah', hag: 'Haggai', zech: 'Zechariah', mal: 'Malachi', wis: 'Wisdom of Solomon', wisdom: 'Wisdom of Solomon', ecclesiasticus: 'Sirach', sir: 'Sirach', mt: 'Matthew', matt: 'Matthew', mk: 'Mark', lk: 'Luke', jn: 'John', jhn: 'John', rom: 'Romans', '1cor': '1 Corinthians', '2cor': '2 Corinthians', gal: 'Galatians', eph: 'Ephesians', phil: 'Philippians', php: 'Philippians', philem: 'Philemon', phlm: 'Philemon', col: 'Colossians', '1thess': '1 Thessalonians', '2thess': '2 Thessalonians', '1tim': '1 Timothy', '2tim': '2 Timothy', tit: 'Titus', heb: 'Hebrews', jas: 'James', jm: 'James', '1pet': '1 Peter', '2pet': '2 Peter', '1jn': '1 John', '2jn': '2 John', '3jn': '3 John', rev: 'Revelation', revelations: 'Revelation', ps: 'Psalm', pss: 'Psalm', psa: 'Psalm', psalms: 'Psalm', cant: 'Canticle' };
const squash = x => x.toLowerCase().replace(/^(first|1st|i(?=\s)) */, '1').replace(/^(second|2nd|ii(?=\s)) */, '2').replace(/^(third|3rd|iii(?=\s)) */, '3').replace(/[^a-z0-9]/g, '');
// Returns { cite } in the form the page prints, { error }, or null when the text is not a reference
function tidyCite(input, bible) {
  const m = input.trim().match(/^((?:[1-3] ?|i{1,3} |first |second |third |1st |2nd |3rd )?[a-z][a-z .]*?)\.? *(\d[\d\s:;,.–—()a-c-]*)?$/i); if (!m) return null;
  const T = TEXT[bible], books = [...new Set([...T.keys()].map(k => k.replace(/ \d+$/, '')))], q = squash(m[1]);
  const start = books.filter(b => squash(b).startsWith(q)), book = books.find(b => squash(b) === q) || ABBR[q] || (q.length > 2 && start.length === 1 ? start[0] : 'psalm canticle'.split(' ').includes(q) ? q[0].toUpperCase() + q.slice(1) : '');
  if (!book) return null;
  if (!m[2]) return { error: `Add a chapter and verses, such as ${book} ${book === 'Psalm' ? '23' : '3:1-10'}.` };
  let r = m[2].trim().replace(/[.,;:–—-]+$/, '').replace(/(\d)\.(\d)/g, '$1:$2').replace(/ *[–—-] */g, '-').replace(/ *: */g, ':').replace(/ *([,;]) */g, '$1 ').replace(/ +/g, ' ');
  if (book === 'Psalm' || book === 'Canticle') {
    const cite = `${book} ${r}`, all = TEXT.psalter?.get(`${book} ${parseInt(r)}`)?.verses; if (!all) return { error: `There is no ${book} ${parseInt(r)} in the Prayer Book.` };
    if (r.includes(':') && (book === 'Canticle' || !parseCite(cite) || parseCite(cite).spans.some(({ a, b }) => a.v > b.v || b.v > all.length || a.ch !== parseInt(r)))) return { error: `Check the verses. ${book} ${parseInt(r)} has ${all.length} verses.` };
    return psalmVerses(cite) ? { cite } : { error: 'Check the reference, such as Psalm 23 or Psalm 34:1-8.' };
  }
  const last = h => { const c = T.get(`${book} ${h}`); return c ? Math.max(...c.keys()) : 0; }, single = !T.has(`${book} 2`);
  if (!r.includes(':')) { const [a, z] = r.split('-').map(x => parseInt(x)); r = single ? (r === '1' ? `1-${last(1)}` : r) : z ? `${a}:1—${z}:${last(z)}` : `${a}:1-${last(a)}`; }
  r = r.replace(/-(?=\d+:)/g, '—'); const cite = `${book} ${r}`, p = parseCite(cite);
  if (!p) return { error: 'Check the reference, such as John 3:1-17 or Isaiah 40:1-11.' };
  for (const { a, b } of p.spans) {
    for (const x of [a, b]) if (!last(x.ch)) return { error: `${book} has no chapter ${x.ch}${BIBLES[bible].own ? ` in the ${BIBLES[bible].name}` : ''}.` }; else if (x.v < 1 || x.v > last(x.ch)) return { error: `${book} ${x.ch} has ${last(x.ch)} verses.` };
    if (a.ch > b.ch || a.ch === b.ch && a.v > b.v) return { error: 'The first verse must come before the last.' };
  }
  return { cite };
}
const wordsOf = x => x.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// Verses that hold every word typed, exact phrases first
function findVerses(input, slot, bible) {
  const q = wordsOf(input), all = q.split(' ').filter(Boolean), exact = [], rest = []; if (!all.length || q.length < 3) return [];
  const tests = all.map(w => new RegExp(`\\b${w}`)), look = (cite, x) => { const t = wordsOf(x); if (tests.every(r => r.test(t))) (t.includes(q) ? exact : rest).push({ cite, x: x.replace(/\s+/g, ' ') }); };
  if (slot === 'psalm') { for (const [k, v] of TEXT.psalter) if (k.startsWith('Psalm')) for (const [n, x] of v.verses) look(`${k}:${n}`, x); }
  else for (const [k, c] of TEXT[bible]) { if (slot === 'gospel' && !/^(Matthew|Mark|Luke|John) /.test(k)) continue; for (const [n, , x] of c.values()) look(`${k}:${n}`, x); }
  return [...exact, ...rest];
}
function findHymns(input) {
  const q = plain(input), n = parseInt(input), out = []; if (!TEXT.hymns || q.length < 2 && !n) return [];
  if (/^\s*\d+\s*$/.test(input)) return TEXT.hymns.has(n) ? [[n, TEXT.hymns.get(n)]] : [];
  const w = q.split(' '); for (const [k, t] of TEXT.hymns) { const p = ' ' + plain(t); if (w.every(x => p.includes(' ' + x))) out.push([k, t]); }
  return out.sort((a, b) => plain(b[1]).startsWith(q) - plain(a[1]).startsWith(q));
}
// The Hymnal 1982 groups its seasonal hymns by number
const HYMNSETS = [['advent', 'Advent', 53, 76], ['christmas', 'Christmas', 77, 115], ['epiphany', 'Epiphany', 116, 139], ['lent', 'Lent', 140, 152], ['holyweek', 'Holy Week', 153, 173], ['easter', 'Easter', 174, 213], ['ascension', 'Ascension', 214, 222], ['pentday', 'Pentecost', 223, 230]];
const hymnSet = d => HYMNSETS.find(x => x[0] === (d.key === 'epiphany' ? 'epiphany' : d.key === 'ascension' || d.key === 'e7' ? 'ascension' : d.key === 'pentecost' ? 'pentday' : d.season));
