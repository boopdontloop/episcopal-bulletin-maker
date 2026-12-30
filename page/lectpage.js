// Fills in one day's NRSV lessons from The Lectionary Page (lectionarypage.net), only when the person asks.
// The Windows and Mac program fetches that day's page. A web page may not read another site, so there the person opens the page and pastes it.
const LectPage = (() => {
  const HOST = 'https://www.lectionarypage.net/';
  const HOLYWEEK = { ash: 'YearABC/Lent/AshWed', maundy: 'YearABC_RCL/HolyWk/MaundyTh_RCL', goodfriday: 'YearABC_RCL/HolyWk/GoodFri_RCL', holysat: 'YearABC_RCL/HolyWk/HolySat_RCL', chr1: 'YearABC/Christmas/Christmas1', chr2: 'YearABC/Christmas/Christmas2', holyname: 'YearABC_RCL/Christmas/HolyName_RCL', epiphany: 'YearABC_RCL/Epiphany/Epiph_RCL', presentation: 'YearABC_RCL/HolyDays/Present_RCL', transfiguration: 'YearABC/HolyDays/Transfig' };
  // The address of a day's page, as the site's own index lists it
  function address(d, xmasSet) {
    const k = d.key, Y = d.year, at = (folder, name) => `Year${Y}_RCL/${folder}/${name}_RCL`; let m, p = HOLYWEEK[k];
    if (k === 'xmas') p = `YearABC_RCL/Christmas/ChrsDay${xmasSet}_RCL`;
    else if (k === 'eplast') p = at('Epiphany', `${Y}EpiLast`);
    else if (k === 'palm') p = at({ A: 'HolyWk', B: 'HolyWeek', C: 'HolyDays' }[Y], `${Y}PalmSun`);
    else if (k === 'vigil') p = at('Easter', `${Y}EasVigil`); else if (k === 'easter') p = at('Easter', `${Y}EasterPrin`); else if (k === 'ascension') p = at('Easter', `${Y}Ascension`);
    else if (k === 'pentecost') p = at('Pentecost', `${Y}PentDay`); else if (k === 'trinity') p = at('Pentecost', `${Y}Trinity`);
    else if (k === 'allsaints') p = at('HolyDays', { A: 'AAllSaints', B: 'AllSaints_B', C: 'AllSaintsC' }[Y]); else if (k === 'thanksgiving') p = at('HolyDays', `Thanks_${Y}`);
    else if ((m = k.match(/^adv(\d)$/))) p = at('Advent', `${Y}Adv${m[1]}`); else if ((m = k.match(/^ep(\d)$/))) p = at('Epiphany', `${Y}Epi${m[1]}`);
    else if ((m = k.match(/^lent(\d)$/))) p = at('Lent', `${Y}Lent${m[1]}`); else if ((m = k.match(/^e(\d)$/))) p = at('Easter', `${Y}Easter${m[1]}`);
    else if ((m = k.match(/^p(\d+)$/))) p = at('Pentecost', `${Y}${Y + m[1] === 'A8' ? 'prop' : 'Prop'}${m[1]}`);
    return p ? HOST + p + '.html' : '';
  }

  // ---- reading the page. Only its words are used, never its code.
  const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', mdash: '—', ndash: '–', hellip: '…', shy: '' };
  const plainOf = x => x.replace(/&(#x?[\da-f]+|\w+);/gi, (all, n) => n[0] === '#' ? String.fromCodePoint(Math.min(0x10ffff, /^#x/i.test(n) ? parseInt(n.slice(2), 16) : +n.slice(1)) || 32) : NAMED[n] ?? all);
  // Paragraphs, with a line break only where the page has one
  function fromHTML(h) {
    h = h.replace(/<!--[^]*?-->|<(script|style|head)\b[^]*?<\/\1>/gi, ' ').replace(/\s+/g, ' ');
    h = h.replace(/<span[^>]*(?:lordSmallCaps|small-caps)[^>]*>([^<]*)<\/span>/gi, (_, x) => x.toUpperCase());
    h = h.replace(/ ?<br\b[^>]*> ?/gi, '\n').replace(/<\/?(p|div|h[1-6]|li|ul|ol|table|tbody|tr|td|article|header|footer|section|hr|blockquote|body|html)\b[^>]*>/gi, '\n\n').replace(/<[^>]*>/g, '');
    return plainOf(h);
  }
  const HEAD = /^(?:The )?(Collect|Old Testament|New Testament|(?:First|Second) (?:Lesson|Reading)|Lesson|Reading|Psalm|Response|Canticle|Epistle|Gospel)(?: Lesson| Reading)?$/i;
  const NAME = '(?:[1-4] )?[A-Z][a-z]+(?: (?:of|Of) (?:the )?[A-Z][a-z]+)*', isCite = new RegExp(`^${NAME} \\d[\\d:a-z,;\\- \\[\\]()or]*$`);
  // Gives [{ cite, paras }], the lessons alone. Psalms and collects come from the Prayer Book instead.
  function lessons(text) {
    const out = []; let kind = '', now = null;
    for (const raw of text.replace(/\r/g, '').split(/\n\s*\n/)) {
      const x = raw.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'), one = x.replace(/\n/g, ' ').replace(/[–—]/g, '-').trim(); if (!x || /^or$/i.test(x)) continue;
      if (/^(Optional parts of the readings|The Bible texts of|Return to The Lectionary)/i.test(one)) break;
      const h = one.match(HEAD); if (h) { kind = h[1].toLowerCase(); now = null; continue; }
      if (/^at the (liturgy|eucharist)/i.test(one)) { kind = ''; now = null; continue; }
      if (kind && one.length < 80 && isCite.test(one)) { now = /^(Psalm|Canticle)/.test(one) ? null : { cite: one, paras: [], poem: false }; if (now) out.push(now); continue; }
      if (!now) continue;
      const poem = x.includes('\n'), last = now.paras.length - 1; if (poem && now.poem && last >= 0) now.paras[last] += '\n' + x; else now.paras.push(x); now.poem = poem;
    }
    // the site types straight quotation marks, so each is turned to face the right way
    for (const l of out) l.text = OwnBible.curl(l.paras.join('\n\n').replace(/`/g, "'").replace(/ ?--+ ?/g, '—').replace(/ +([,.;:!?])/g, '$1')).replace(/(^|\s)”(?=\w)/g, '$1“').replace(/([’.!?,]) ?“(?=\s|$)/g, '$1”');
    return out.filter(l => l.text).map(({ cite, text }) => ({ cite, text }));
  }

  // ---- matching the page's citations with ours, which may write the same verses another way
  const ALIAS = { Ecclesiasticus: 'Sirach', 'Song of Songs': 'Song of Solomon', Wisdom: 'Wisdom of Solomon', 'The Acts': 'Acts' };
  function spans(cite) {
    const m = cite.replace(/[–—]/g, '-').match(new RegExp(`^(${NAME}) (.*)$`)); if (!m) return null; let c = 0; const out = [], one = !m[2].includes(':');
    for (const part of m[2].replace(/[[\]()a-z]/g, ' ').split(/[,; ]+/)) {
      const p = part.match(/^(?:(\d+):)?(\d+)(?:-(?:(\d+):)?(\d+))?$/); if (!p) continue; if (one) c = 1; if (p[1]) c = +p[1]; const a = c * 1000 + +p[2]; if (p[3]) c = +p[3]; out.push([a, p[4] ? c * 1000 + +p[4] : a]);
    }
    return { book: ALIAS[m[1]] || m[1], out };
  }
  const size = l => l.reduce((n, [a, b]) => n + (b >= a ? b - a + 1 : 0), 0);
  function alike(a, b) { // the share of verses that two citations have in common
    const x = spans(a), y = spans(b); if (!x || !y || x.book !== y.book) return 0;
    const both = size(x.out.flatMap(([p, q]) => y.out.map(([r, s]) => [Math.max(p, r), Math.min(q, s)]))), all = size(x.out) + size(y.out) - both; return all > 0 ? both / all : 0;
  }
  // Every lesson our lectionary lists for the day, so that a change of track or alternative needs no second visit
  function wanted(s, d) {
    const r = readingsFor(d, s.xmasSet), t = s.xmasSet, L = [...(r.t1?.[0] || []), ...(r.t2?.[0] || []), ...(r.t1?.[1] || []), ...(r.t2?.[1] || []), ...(r.ep || []), ...(r.go || [])];
    if (d.key === 'palm') L.push(...READINGS[d.year].palms.go); if (d.key === 'vigil') L.push(...VLESSONS.map(x => x[2]));
    return [...new Set(L)].filter(c => c && !/^(Psalm|Cant)/.test(c));
  }
  // { our citation: { cite: theirs, text } }
  function match(found, ours) {
    const out = {}; for (const c of ours) { const best = found.map(f => [alike(c, f.cite), f]).sort((a, b) => b[0] - a[0])[0]; if (best && best[0] >= .5) out[c] = { cite: best[1].cite.replace(/(\d+:\d+[a-z]?)-(\d+:)/g, '$1—$2'), text: best[1].text }; }
    return out;
  }
  const read = (text, html, s, d) => { const l = lessons(html ? fromHTML(html) : text); return { count: l.length, got: match(l, wanted(s, d)) }; };
  // What prints. Verses in square brackets are optional.
  function shown(x, longer) {
    const n = c => (x.text.match(c) || []).length, whole = x.cite.replace(/ ?\[([^\]]*)\]/g, ' ($1)').replace(/[,;] ?(?=\()/g, ' ').replace(/\)(?=\d)/g, ') ').replace(/([,;])(?=\S)/g, '$1 ').replace(/ +/g, ' ').trim(), all = x.text.replace(/[[\]]/g, '').split('\n\n');
    if (longer || !whole.includes('(') || !n(/\[/g) || n(/\[/g) !== n(/\]/g)) return { cite: whole, paras: all };
    return { cite: whole.replace(/\([^)]*\)/g, '').replace(/: +/, ':').replace(/ +/g, ' ').replace(/[,; ]+$/, ''), paras: x.text.replace(/\[[^\]]*\]/g, '').split('\n\n').map(p => p.replace(/ {2,}/g, ' ').trim()).filter(Boolean) };
  }
  return { HOST, address, fromHTML, lessons, wanted, match, read, shown, alike };
})();
