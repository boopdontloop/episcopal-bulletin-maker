// The proofreader. It reads what the person typed and compares it with the calendar, the Hymnal list, the lessons and earlier bulletins.
// Everything runs on this device and needs no connection. Prayer Book rules are in check() in rite.js; this adds the mistakes people make by hand.
// proofread(s, d, { past, today }) gives a list of { level: 'fix' or 'look', x: the message, go: a part of the form, at: a field }.
const Proof = (() => {
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTH = '(January|February|March|April|May|June|July|August|September|October|November|December|(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\\b\\.?)', WDAY = '(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|(?:Sun|Mon|Tues|Tue|Wed|Thurs|Thur|Thu|Fri|Sat)\\b\\.?)s?';
  const LEAD = `(?:\\b${WDAY}(?: (?:morning|afternoon|evening|night))?,? (?:the )?)?`, monthNo = x => MON.findIndex(m => m.startsWith(x.slice(0, 3))) + 1, dayNo = x => WD.findIndex(w => w.startsWith(x.slice(0, 3)));
  const say = n => `${MON[+toISO(n).slice(5, 7) - 1]} ${+toISO(n).slice(8)}`, full = n => niceDate(toISO(n)), cut = (x, n = 60) => x.length > n ? x.slice(0, n).replace(/\s\S*$/, '') + '…' : x;
  const real = (y, m, d) => { const n = dn(y, m, d), iso = toISO(n); return +iso.slice(5, 7) === m && +iso.slice(8) === d ? n : null; };
  const fold = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, ' ').trim();

  // Every date written in a line. n is null for a date that does not exist, such as February 30.
  function datesIn(text, base) {
    const out = [], put = (i, raw, wd, m, d, y) => {
      const year = y && (+y < 100 ? 2000 + +y : +y), by = +toISO(base).slice(0, 4);
      let n = null; if (year) n = real(year, m, d); else for (const q of [by - 1, by, by + 1]) { const v = real(q, m, d); if (v !== null && v - base >= -90 && v - base < 276) n = v; }
      if (n === null && !year && m === 2 && d === 29) return; // a leap day in some other year
      out.push({ i, end: i + raw.length, raw: raw.trim(), core: i + raw.length - raw.replace(new RegExp(`^${LEAD}`), '').length, wd: wd ? dayNo(wd) : -1, n, year, m, d });
    };
    for (const x of text.matchAll(new RegExp(`${LEAD}\\b${MONTH} (\\d{1,2})(?:st|nd|rd|th)?\\b(?!:|\\d)(?:,? ((?:19|20)\\d\\d)\\b)?`, 'g'))) put(x.index, x[0], x[1], monthNo(x[2]), +x[3], x[4]);
    for (const x of text.matchAll(new RegExp(`${LEAD}\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONTH}(?![a-z])(?! \\d{1,2}\\b)(?:,? ((?:19|20)\\d\\d)\\b)?`, 'g'))) if (!out.some(o => x.index < o.end && o.i < x.index + x[0].length)) put(x.index, x[0], x[1], monthNo(x[3]), +x[2], x[4]);
    for (const x of text.matchAll(new RegExp(`${LEAD}\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d\\d))?\\b(?!/)`, 'g'))) if ((x[1] || x[4]) && +x[2] <= 12) put(x.index, x[0], x[1], +x[2], +x[3], x[4]);
    return out.sort((a, b) => a.i - b.i);
  }
  // Holy days and Sundays by name, near a date
  const near = {};
  function calendarNear(base) {
    if (near.base === base) return near.map; const map = new Map();
    for (let n = base - 60; n < base + 300; n++) for (const x of daysFor(toISO(n)).days) { const m = x.title.match(/The (\S+(?: \S+)?) Sunday (?:of|in|after) (?:the )?(Advent|Christmas|Epiphany|Lent|Easter|Pentecost)/); if (m) { const k = `${m[1]} ${m[2]}`.toLowerCase(); if (!map.has(k)) map.set(k, n); } if (!map.has(x.key)) map.set(x.key, n); }
    if (map.has('ash')) map.set('shrove', map.get('ash') - 1); near.base = base; near.map = map; return map;
  }
  const FEASTS = [['ash', 'Ash Wednesday'], ['shrove', 'Shrove Tuesday'], ['palm', 'Palm Sunday'], ['maundy', 'Maundy Thursday|Holy Thursday'], ['goodfriday', 'Good Friday'], ['vigil', '(?:The )?(?:Great )?(?:Easter Vigil|Vigil of Easter)'], ['easter', 'Easter (?:Day|Sunday)'], ['ascension', 'Ascension Day'], ['pentecost', '(?:The )?(?:Day of Pentecost|Pentecost Sunday)'], ['trinity', 'Trinity Sunday'], ['thanksgiving', 'Thanksgiving Day'], ['p29', 'Christ the King(?: Sunday)?']];
  const FIXED = [['Christmas Eve', 12, 24], ['Christmas Day', 12, 25], ['(?:The )?(?:Feast of )?the Epiphany|Epiphany', 1, 6], ['All Saints[’\']? Day', 11, 1], ['New Year[’\']s Eve', 12, 31], ['New Year[’\']s Day', 1, 1]];
  const NTH = 'First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth|Thirteenth|Fourteenth|Fifteenth|Sixteenth|Seventeenth|Eighteenth|Nineteenth|Twentieth|Twenty-(?:first|second|third|fourth|fifth|sixth|seventh)|Last';
  // The named days in a line, each with the day it falls on and where the name ends
  function namesIn(text, base) {
    const map = calendarNear(base), y = +toISO(base).slice(0, 4), out = [], put = (x, n) => { if (n !== undefined) out.push({ i: x.index, end: x.index + x[0].length, name: x[0], n }); };
    for (const [k, r] of FEASTS) for (const x of text.matchAll(new RegExp(`\\b(?:${r})\\b`, 'g'))) put(x, map.get(k));
    for (const [r, m, d] of FIXED) for (const x of text.matchAll(new RegExp(`\\b(?:${r})\\b`, 'gi'))) if (!/Sunday\s*(?:after|of)?\s*$/i.test(text.slice(0, x.index)) && !/^ (?:season|party|pageant|tea|supper)/i.test(text.slice(x.index + x[0].length))) put(x, [y - 1, y, y + 1].map(q => dn(q, m, d)).find(n => n - base >= -60 && n - base < 300));
    for (const x of text.matchAll(new RegExp(`\\b(${NTH}) Sunday (of|in|after) (?:the )?(Advent|Christmas|Epiphany|Lent|Easter|Pentecost)\\b`, 'gi'))) if (!(/after/i.test(x[2]) && /easter/i.test(x[3]))) put(x, map.get(`${x[1]} ${x[3]}`.toLowerCase()));
    return out;
  }

  // ---- names
  const TITLE = /^(?:the|rt|rev|revd|reverend|right|most|very|ven|venerable|fr|father|mother|mtr|mo|dr|canon|deacon|dcn|bishop|archdeacon|mr|mrs|ms|miss|pastor|sister|brother|sr|br)\.?\s+/i, CLERGY = '(?:Fr\\.?|Father|Mother|Mtr\\.?|Pastor|Bishop|Canon|Deacon|Dr\\.?|Reverend|Rev\\.)';
  const bare = x => { let t = x.trim().replace(/\([^)]*\)/g, '').replace(/,? (?:Jr|Sr|II|III|IV)\.?$/, '').trim(); for (let o = ''; o !== t;) { o = t; t = t.replace(TITLE, ''); } return t.trim(); };
  const pieces = x => String(x || '').split(/[,;&\n]|\band\b/).map(bare).filter(Boolean), isName = x => /^\p{Lu}[\p{L}'’.-]*(?: \p{Lu}[\p{L}'’.-]*){1,3}$/u.test(x), people = x => pieces(x).filter(isName);
  const ends = x => { const w = fold(x.replace(/[-’']/g, '')).split(' '); return [w[0], w[w.length - 1]]; };
  function apart(a, b) { // how many letters differ. Two swapped letters count as one.
    if (Math.abs(a.length - b.length) > 2) return 9; const D = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) D[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1); }
    return D[a.length][b.length];
  }
  const close = (a, b) => { const n = Math.min(a.length, b.length), k = a === b ? 0 : apart(a, b); return k > 0 && n >= 3 && k <= (n >= 7 ? 2 : 1); };
  const alike = (a, b) => { const [f, l] = ends(a), [g, m] = ends(b); return l === m && close(f, g) || f === g && close(l, m); };
  const inText = t => { const out = []; for (const x of String(t || '').matchAll(/(?<![\p{L}])(?=(\p{Lu}[\p{Ll}'’-]+(?: \p{Lu}\.)? \p{Lu}[\p{L}'’-]*\p{Ll})(?![\p{L}]))/gu)) if (!TITLE.test(x[1] + ' ')) out.push(x[1]); return out; };

  // ---- does pasted text belong to the lesson it is under? The words are compared with the King James text of the lessons near this day.
  const bags = new Map(), COMMON = new Set('that this with they them their have hath shall will unto upon from which when were your thee thou said saith what there then into also even every because before after come came made make being been would could should those these thing things where whom whose does doth nor not for and the but his her him she you all are was let may our out who'.split(' '));
  const words = t => new Set((t.toLowerCase().match(/[a-z’']+/g) || []).map(w => w.replace(/[’'].*$/, '').replace(/(?:eth|est|ed|ing|es|s)$/, '')).filter(w => w.length > 2 && !COMMON.has(w)));
  const lessonBag = c => { if (!bags.has(c)) { let t = ''; try { t = /^(Psalm|Cant)/.test(c) ? TEXT.psalter ? psalmVerses(c, true).map(v => v[1]).join(' ') : '' : (passage(c, 'kjv', true) || []).join(' '); } catch {} bags.set(c, words(t)); } return bags.get(c); };
  function lessonsNear(base) {
    const out = new Map(); for (let n = base - 35; n <= base + 21; n++) for (const x of daysFor(toISO(n)).days) for (const set of x.key === 'xmas' ? [1, 2, 3] : [1]) { const r = readingsFor(x, set); if (r) for (const l of [r.t1, r.t2]) if (l) for (const c of [...l[0], ...l[1], ...r.ep, ...r.go]) if (c && !out.has(c)) out.set(c, x.title); }
    return out;
  }
  // Whether two lessons share verses, as when one is a longer form of the other
  const shares = (a, b) => { const p = parseCite(a), q = parseCite(b), at = v => v.ch * 1000 + v.v; return !p || !q ? a.split(':')[0] === b.split(':')[0] : p.book === q.book && p.spans.some(x => q.spans.some(y => at(x.a) <= at(y.b) && at(y.a) <= at(x.b))); };
  // The lesson that a text matches better than the one it is printed as, or null
  function betterMatch(text, cite, base) {
    if (!TEXT.kjv) return null; const W = words(text); if (W.size < 12 || !lessonBag(cite).size) return null; const all = lessonsNear(base); all.set(cite, all.get(cite) || '');
    const seen = new Map(), L = [...all.keys()].map(c => [c, lessonBag(c)]).filter(x => x[1].size); for (const [, b] of L) for (const w of b) seen.set(w, (seen.get(w) || 0) + 1);
    const rare = w => Math.log(1 + L.length / seen.get(w)), size = b => Math.sqrt([...b].reduce((t, w) => t + (seen.has(w) ? rare(w) ** 2 : 0), 0)), w0 = size(W) || 1;
    const score = b => { let t = 0; for (const w of b) if (W.has(w)) t += rare(w) ** 2; return t / (w0 * size(b)); }, own = score(lessonBag(cite)); let top = null;
    for (const [c, b] of L) if (!shares(c, cite)) { const v = score(b); if (!top || v > top.v) top = { cite: c, v, day: all.get(c) }; }
    return top && top.v > .22 && top.v > own * 1.6 ? top : null;
  }

  // The bulletin before this one, and others from the last four months, newest first
  const earlier = (s, past) => ownDay(s) ? [] : (past || []).filter(p => p && !p.sample && !ownDay(p) && p.date < s.date && fold(p.church || '') === fold(s.church || '') && fromISO(s.date) - fromISO(p.date) < 120).sort((a, b) => b.date.localeCompare(a.date));

  function proofread(s, d, { past = [], today = '' } = {}) {
    const own = ownDay(s); s = occasionView(s, d);
    const out = [], put = (level, x, go, at) => { if (own) at = { news: 'occNotes', welcome: 'occWelcome' }[at] || at; x = x.replace(/m\.\.(?= |$)/g, 'm.').replace(/(?<!\.m)\.”(?=\.| )/g, '”'); if (!out.some(o => o.x === x)) out.push({ level, x, go, at }); }, base = fromISO(s.date), off = officeOf(s, d), hist = earlier(s, past), prev = hist[0], when = prev && niceDate(prev.date).replace(/, \d{4}$/, '');
    const news = lines(s.news), B = build(s, d), prays = off || usesForms(s, d), same = k => prev && (s[k] || '').trim() && fold(s[k]) === fold(prev[k] || '') && s[k].trim() === (prev[k] || '').trim();
    // each piece of typed text: its words, the name to call it, the part of the form, the field, and whether it speaks about today
    const T = [...news.map(x => [x, `The announcement “${cut(x)}”`, 'news', 'news', false]), ...[['welcome', 'The welcome', 'service', true], ['contact', 'The contact details', 'service', false], ['giving', 'The offering note', 'news', true], ...(['goodfriday', 'holysat'].includes(d.key) || off || !takesCommunion(s, d) ? [] : [['invite', 'The Communion invitation', 'prayers', true]]), ...(prays && !off && s.form === 'own' ? [['ownPrayers', 'Your Prayers of the People', 'rite', true]] : []), ...(prays ? [['prayChurch', 'The list of church leaders', 'prayers', true], ['praySick', 'The list of those in need', 'prayers', true], ['prayDead', 'The list of those who have died', 'prayers', true]] : []), ...(s.greet && designFor(s, d) ? [['greeting', 'The greeting on the cover', 'service', true]] : [])].map(([k, n, go, now]) => [s[k] || '', n, go, k, now])].filter(x => x[0].trim());

    // ---- dates
    if (today && s.date < today) put('look', `This bulletin is for ${full(base)}, which has already passed.`, 'service', 'date');
    for (const [text, who, go, at, now] of T) {
      const D = datesIn(text, base), N = namesIn(text, base);
      D.forEach((x, i) => {
        if (x.n === null) { if (x.d > 31 || x.m < 1 || x.d < 1 || x.year || x.d > 28) put('fix', `${who} gives the date ${x.raw}, which does not exist.`, go, at); return; }
        const paired = new RegExp(`${WDAY}?\\s*(?:and|&|-|–|to|through|or|,)\\s*$`, 'i').test(text.slice(Math.max(0, x.i - 22), x.i)) && /day|\b(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat)/i.test(text.slice(Math.max(0, x.i - 22), x.i)); // “Saturday and Sunday, January 2 and 3”
        const after = !paired && x.wd < 0 && text.slice(x.end).match(new RegExp(`^,? \\(?${WDAY}\\b`)), wd = paired ? -1 : after ? dayNo(after[1]) : x.wd;
        if (wd >= 0 && weekday(x.n) !== wd) { const alt = x.n + [0, 1, -1, 2, -2, 3, -3].find(k => weekday(x.n + k) === wd); put('fix', `${who} says ${after ? `${x.raw} is a ${WD[wd]}` : x.raw}, but ${say(x.n)}, ${toISO(x.n).slice(0, 4)}, is a ${WD[weekday(x.n)]}. The nearest ${WD[wd]} is ${say(alt)}.`, go, at); return; }
        const next = D[i + 1], runs = next && next.n >= base && /^\s*(?:-|–|—|to|through|thru|until|till|and|,|&)\s*$/.test(text.slice(x.end, next.i)), last = text.slice(x.end).match(/^\s*(?:-|–|—|to|through|and|&)\s*(\d{1,2})\b(?!:)/), end = last && +last[1] > x.d ? x.n + +last[1] - x.d : x.n;
        if (end < base && base - end < 200 && !runs && !/\b(?:thank|thanks|died|was|were|since|last|former|born|raised)\b/i.test(text)) put(prev && news.includes(text) && lines(prev.news).includes(text) ? 'fix' : 'look', `${who} gives ${x.raw}, which is before this service. It may be left from an earlier bulletin.`, go, at);
        const just = text.slice(Math.max(0, x.i - 16), x.i); if (/\b(?:today|tonight),? $/i.test(just) && x.n !== base) put('fix', `${who} says today is ${x.raw}, but this bulletin is for ${say(base)}.`, go, at); if (/\btomorrow,? $/i.test(just) && x.n !== base + 1) put('fix', `${who} says tomorrow is ${x.raw}, but the day after this service is ${say(base + 1)}.`, go, at);
        if (weekday(base) === 0 && /\bnext $/i.test(just) && x.wd === 0 && x.n !== base + 7) put('look', `${who} says next ${x.raw}, but the Sunday after this service is ${say(base + 7)}.`, go, at);
      });
      for (const x of N) {
        const link = /^\s*(?:,|is|is on|on|falls on|services?|:|\(|–|-)*\s*(?:on |is )?(?:(?:Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day,? )?$/i, beside = D.find(q => q.n !== null && (q.core >= x.end && link.test(text.slice(x.end, q.core)) || q.end <= x.i && /^\s*(?:,|is|:|\(|–|-|the| )*$/i.test(text.slice(q.end, x.i))));
        if (beside) { if (beside.n !== x.n && Math.abs(beside.n - x.n) < 200) put('fix', `${who} puts ${x.name} on ${say(beside.n)}, but it falls on ${full(x.n)}.`, go, at); }
        else if (now && at !== 'giving' && x.n !== base && /Sunday/i.test(x.name) && x.n - base < 200) put('look', `${who} mentions ${x.name}, but this bulletin is for ${d.title}.`, go, at);
        else if (!now && at === 'news' && x.n < base && !/\b(?:thank|thanks|was|were|last|since|after)\b/i.test(text)) put('look', `${who} mentions ${x.name}, which fell on ${say(x.n)}, before this service.`, go, at);
      }
      for (const [r, ok, n] of [[/(?:merry|happy|blessed) christmas/i, d.season === 'christmas', 'Christmas'], [/happy easter|blessed easter|(?:he|christ) is risen/i, d.season === 'easter', 'Easter'], [/happy new year/i, /^(?:12-2[6-9]|12-3|01-0|01-1[0-5])/.test(s.date.slice(5)), 'New Year']]) if (now && !ok && r.test(text)) put('look', `${who} has a greeting for ${n}, which does not fit ${niceDate(s.date).replace(/, \d{4}$/, '')}.`, go, at);
      for (const x of text.matchAll(/(?<![\d:.])(\d{1,2})(?::(\d\d))?\s?([ap])\.?m\b\.?/gi)) if (+x[1] > 12 || +x[1] === 0 || +(x[2] || 0) > 59) put('fix', `${who} gives the time ${x[0]}, which is not a real time.`, go, at); else if (+x[1] === 12 && /a/i.test(x[3])) put('look', `${who} says ${x[0]}, which means midnight. Noon is 12 p.m.`, go, at);
      const hole = text.match(/_{3,}|\[[^\]\n]*\]|\?{2,}|\bx{3,}\b|\blorem ipsum\b|\bTB[ADC]\b|\bto be (?:announced|determined|added)\b/i) || /^(?:pray|own)/.test(at) && text.match(/(?<![\p{L}.] ?)\bN\.(?=[\s,]|$)/u);
      if (hole) put(/^to be|^tb/i.test(hole[0]) ? 'look' : 'fix', `${who} still has a blank to fill in: “${hole[0]}”.`, go, at);
      const twice = text.match(/(?<![\p{L}’'-])(\p{L}+) (?!that\b|had\b)(\1)(?![\p{L}’'-])/iu); if (twice && twice[2] === twice[2].toLowerCase()) put('fix', `${who} repeats a word: “${twice[0]}”.`, go, at);
    }
    for (const [k, n] of [['church', 'The church name'], ['place', 'The address'], ['priest', 'The priest’s name'], ['bishop', 'The bishop’s name'], ['celebrant', 'The celebrant'], ['preacher', 'The preacher'], ['deacon', 'The deacon'], ['lectors', 'The lectors'], ['intercessor', 'The prayer leader'], ['musician', 'The music line'], ['others', 'The line “Also serving”']]) { const hole = (s[k] || '').match(/_{3,}|\[[^\]\n]*\]|\?{2,}|\bx{3,}\b|\bTB[ADC]\b|\bto be (?:announced|determined|added)\b/i); if (hole) put(/^to be|^tb/i.test(hole[0]) ? 'look' : 'fix', `${n} still has a blank to fill in: “${hole[0]}”.`, ['church', 'place', 'priest', 'bishop'].includes(k) ? 'service' : 'people', k); }

    // ---- service times
    const times = timeList(s), pm = times.filter(x => x.time >= '12:00'), am = times.filter(x => x.time < '12:00'), list = l => andList([...new Set(l.map(x => niceTime(x.time)))]);
    if (off === 'mp' && pm.length) put('look', `Morning Prayer is set for ${list(pm)}.`, 'service'); if (off === 'ep' && am.length) put('look', `Evening Prayer is set for ${list(am)}.`, 'service');
    if (s.date.slice(5) === '12-24') { if (d.key === 'xmas' && !off && am.length) put('look', `The Christmas Eve service is set for ${list(am)}. Christmas services usually begin on the evening of the 24th.`, 'service'); if (d.key === 'adv4' && times.some(x => x.time >= '16:00')) put('look', `This is the bulletin for the Fourth Sunday of Advent, but a service is set for ${list(times.filter(x => x.time >= '16:00'))}. For Christmas Eve, pick it under “This date can be kept as”.`, 'service', 'dayPick'); }
    { const seen = new Set; for (const x of times) { const k = x.time + '|' + x.at; if (seen.has(k)) put('look', `${niceTime(x.time)} is listed twice at the same church.`, 'service'); seen.add(k); } }
    for (const k of ['welcome', 'contact']) for (const l of lines(s[k])) if (weekday(base) === 0 && times.length && /\bSundays?\b/.test(l) && /\b(?:services?|Eucharist|worship|Mass|Communion)\b/i.test(l)) for (const x of l.matchAll(/\b(\d{1,2})(?::(\d\d))?\s?([ap])\.?m\b/gi)) { const h = +x[1] % 12 + (/p/i.test(x[3]) ? 12 : 0), t = `${String(h).padStart(2, '0')}:${x[2] || '00'}`; if (!times.some(q => q.time === t)) put('look', `${k === 'welcome' ? 'The welcome' : 'The contact details'} mention a Sunday service at ${niceTime(t)}, but the cover lists ${list(times)}.`, 'service', k); }

    // ---- names
    const ROLE = [['priest', 'service'], ['bishop', 'service'], ['celebrant', 'people'], ['preacher', 'people'], ['deacon', 'people'], ['lectors', 'people'], ['intercessor', 'people'], ['musician', 'people'], ['others', 'people'], ['praySick', 'prayers'], ['prayDead', 'prayers'], ...({ funeral: [['funName', 'service'], ['funFamily', 'rite'], ['occParty', 'prayers']], wedding: [['wedW', 'service'], ['wedM', 'service'], ['occParty', 'prayers']] }[s.service] || (s.service === 'baptism' || s.baptism && d.key === 'vigil' ? [['bapInfants', 'service'], ['bapAdults', 'service']] : []))].filter(x => prays || !x[0].startsWith('pray'));
    const here = [...ROLE.flatMap(([k, go]) => people(s[k]).map(n => ({ n, go, at: k }))), ...s.times.flatMap(x => people(x.celebrant).map(n => ({ n, go: 'service' })))], all = [...here, ...T.filter(x => !x[3].startsWith('pray')).flatMap(([t, , go, at]) => inText(t).map(n => ({ n, go, at })))], has = n => all.some(x => fold(x.n) === fold(n)), pairs = new Set;
    const spell = (a, b, x, go, at) => { const k = [fold(a), fold(b)].sort().join('|'); if (!pairs.has(k)) { pairs.add(k); put('look', x, go, at); } };
    for (const x of here) for (const y of all) if (alike(x.n, y.n)) spell(x.n, y.n, `Two spellings appear: “${x.n}” and “${y.n}”. If they are the same person, fix one.`, y.go, y.at);
    for (const p of hist.slice(0, 6)) for (const [k] of ROLE) for (const old of people(p[k])) if (!has(old)) for (const x of here) if (alike(old, x.n)) spell(old, x.n, `“${x.n}” was spelled “${old}” in the bulletin for ${niceDate(p.date).replace(/, \d{4}$/, '')}.`, x.go, x.at);
    { const last = ['priest', 'bishop', 'celebrant', 'preacher', 'deacon'].flatMap(k => people(s[k])).map(n => [n, ends(n)[1]]); for (const [t, who, go, at] of T) for (const x of t.matchAll(new RegExp(`\\b${CLERGY} (\\p{Lu}[\\p{L}’'-]+)(?! \\p{Lu})`, 'gu'))) { const w = fold(x[1]); if (last.some(([n, l]) => l === w || ends(n)[0] === w)) continue; const hit = last.find(([, l]) => close(l, w)); if (hit) put('look', `${who} says “${x[0]}”, but the name is “${hit[0]}” elsewhere.`, go, at); } }
    if (prays) {
      const sick = pieces(s.praySick), dead = pieces(s.prayDead), both = sick.filter(x => dead.some(y => fold(x) === fold(y))); for (const x of both) put(isName(x) ? 'fix' : 'look', `“${x}” is on both the list of those in need and the list of those who have died.`, 'prayers', 'praySick');
      for (const [l, n, k] of [[sick, 'those in need', 'praySick'], [dead, 'those who have died', 'prayDead']]) l.forEach((x, i) => { if (isName(x) && l.findIndex(y => fold(y) === fold(x)) < i) put('look', `“${x}” is listed twice among ${n}.`, 'prayers', k); });
      for (const x of sick) if (isName(x) && !both.includes(x)) { const p = hist.find(p => pieces(p.prayDead).some(y => fold(y) === fold(x))); if (p) put('fix', `“${x}” is on the list of those in need, but was listed among those who have died on ${niceDate(p.date).replace(/, \d{4}$/, '')}.`, 'prayers', 'praySick'); }
      const led = s.prayChurch.replace(/presiding bishop/gi, ''), bish = people(s.bishop)[0]; if (bish && /\bbishops?\b/i.test(led) && !ends(bish).some(w => fold(led).split(' ').includes(w))) put('look', `The prayers name a bishop, but not ${bish}, the bishop on the cover.`, 'prayers', 'prayChurch');
      // Michael Curry's term ended October 31, 2024. Sean Rowe's nine years run to 2033.
      if (s.date >= '2024-11-01' && s.date < '2033-11-01' && T.some(x => /\bMichael\b[^;\n]{0,30}presiding bishop|presiding bishop,? michael/i.test(x[0]) && !/\bSean\b/.test(x[0]))) put('fix', 'The prayers name Michael as Presiding Bishop. Sean Rowe has been Presiding Bishop since November 2024.', 'prayers', 'prayChurch');
    }

    // ---- hymns
    const sung = SONGKEYS.filter(k => (s[k] || '').trim() && B.some(b => b.t === 'song' && b.x === s[k].trim() || b.t === 'title' && b.r === s[k + 'Src'] && s[k + 'Show'] === 'only')), seen = new Map(), id = (q, k) => hymnNumber(q[k + 'Src']) || plain(q[k] || '');
    for (const k of sung) {
      const src = (s[k + 'Src'] || '').trim(), m = src.match(/^(?:(?:the )?hymnal(?: 1982)?[ ,#]*|h ?|#)?(\d+)$/i); if (m && !hymnNumber(src)) put('fix', `There is no hymn ${+m[1]} in The Hymnal 1982, which ends at 720. Check the number for “${s[k]}”.`, 'music', k + 'Src');
      const n = id(s, k); if (n && seen.has(n)) put('look', `“${s[k]}” is in the service twice.`, 'music', k); seen.set(n, k);
      if (songShows(s, k, 'words') && (s[k + 'Words'] || '').trim() && plain(s[k])) { const w = plain(s[k + 'Words'].replace(/\n/g, ' ').replace(/ +/g, ' ')), t = plain(s[k]), key = t.split(' ').filter(x => x.length > 3), in1 = key.filter(x => w.includes(x)).length; if (!sameHymn(lines(s[k + 'Words'])[0].replace(/^[\d.\s]+/, ''), s[k]) && !w.includes(t) && in1 < Math.max(1, key.length * .7)) put('look', `The words under “${s[k]}” begin “${cut(lines(s[k + 'Words'])[0], 40)}”. Check that they belong to this hymn.`, 'music', k + 'Words'); }
    }
    if (prev) { const was = new Set(SONGKEYS.map(k => id(prev, k)).filter(Boolean)), again = sung.filter(k => was.has(id(s, k))); if (again.length) put('look', `${again.length > 1 ? 'These titles were' : 'This title was'} also in the bulletin for ${when}: ${andList([...new Set(again.map(k => `“${s[k].trim()}”`))])}.`, 'music', again[0]); }

    // ---- lessons that were pasted in
    const R = chosenReadings(s, d), shown = off ? officeLessons(s, d).map(x => x[1]) : null;
    for (const [k, n, c] of [['firstText', 'First Lesson', R.first], ['psalmText', 'Psalm', R.psalm], ['secondText', 'Second Lesson', R.second], ['gospelText', 'Gospel', R.gospel], ...(d.key === 'palm' && !off ? [['palmText', 'Gospel of the Palms', READINGS[d.year].palms.go[0]]] : [])]) {
      const t = (s[k] || '').trim(); if (!t || !c || shown && k !== 'psalmText' && !shown.includes(c) || k === 'firstText' && d.key === 'vigil') continue;
      const p = prev && hist.find(q => (q[k] || '').trim() === t && q.date !== s.date), old = p && (() => { try { const day0 = daysFor(p.date).days, r = chosenReadings(p, day0[Math.min(+p.dayPick || 0, day0.length - 1)]); return { firstText: r.first, psalmText: r.psalm, secondText: r.second, gospelText: r.gospel }[k]; } catch { return ''; } })();
      if (old && old !== c) { put('fix', `The text pasted for the ${n} is the same as on ${niceDate(p.date).replace(/, \d{4}$/, '')}, when it was ${old}. Today’s is ${c}.`, 'readings', k); continue; }
      const m = betterMatch(t, c, base); if (m) put('fix', `The text pasted for the ${n} reads like ${m.cite}${m.day && m.day !== d.title ? `, from ${m.day.replace(/^The /, 'the ')},` : ''} and not ${c}.`, 'readings', k);
    }
    if (s.bible.trim() && printedLessons(s, d).length) { const o = Object.entries(BIBLES).find(([, b]) => b.line && b.line === s.bible.trim()); if (o && o[0] !== s.trans) put('fix', `The Bible credit line names the ${o[1].name}, but the lessons are set to ${s.trans === 'other' ? 'another translation' : `the ${BIBLES[s.trans].name}`}.`, 'readings', 'bible'); }

    // ---- left over from the last bulletin
    news.forEach((x, i) => { if (news.indexOf(x) < i) put('look', `This announcement is listed twice: “${cut(x)}”.`, 'news', 'news'); });
    if (prev) {
      const old = new Set(lines(prev.news)), kept = [...new Set(news.filter(x => old.has(x)))], REL = /\b(?:today|tonight|tomorrow|this (?:week|morning|afternoon|evening|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)|next (?:week|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday))\b/i, moved = kept.filter(x => REL.test(x)), rest = kept.filter(x => !REL.test(x));
      for (const x of moved) put('look', `This announcement is the same as on ${when} and says “${x.match(REL)[0]}”: “${cut(x)}”. Check that it is still true.`, 'news', 'news');
      if (rest.length) put('look', `${rest.length === 1 ? 'One announcement is' : `${rest.length} announcements are`} the same as on ${when}: ${andList(rest.slice(0, 3).map(x => `“${cut(x, 40)}”`))}${rest.length > 3 ? ', and more' : ''}.`, 'news', 'news');
      const roles = [['lectors', 'lectors'], ['intercessor', 'prayer leader'], ['others', 'line “Also serving”']].filter(x => same(x[0])); if (roles.length) put('look', `The ${andList(roles.map(x => x[1]))} ${roles.length > 1 || roles[0][0] === 'lectors' ? 'are' : 'is'} the same as on ${when}.`, 'people', roles[0][0]);
      const pr = prays ? [['praySick', 'those in need'], ['prayDead', 'those who have died']].filter(x => same(x[0])) : []; if (pr.length) put('look', `The list of ${pr.map(x => x[1]).join(' and the list of ')} ${pr.length > 1 ? 'have' : 'has'} not changed since ${when}.`, 'prayers', pr[0][0]);
      if (prays && !off && s.form === 'own' && same('ownPrayers')) put('look', `Your Prayers of the People are the same as on ${when}.`, 'rite', 'ownPrayers');
    }
    return out;
  }
  // The part of the form that a Prayer Book check is about
  const GO = [[/image section|image replaces|image set for|image that replaces/i, 'images'], [/hymn|song|sheet music|music license|credit or|words for|Alleluia. By custom/i, 'music'], [/^Add the (?:celebrant|officiant|preacher)|A preacher is named/, 'people'], [/service time|church name|title page|cover image|your logo|are samples/i, 'service'], [/prayer list|Communion invitation/i, 'prayers'], [/announcements/i, 'news'], [/Confession|Prayers of the People|Enriching|own prayers|canticle/i, 'rite'], [/lesson|Gospel must|translation|Psalm|Exodus|Baruch|reading|is still loading|did not load/i, 'readings']];
  return { read: proofread, part: x => GO.find(g => g[0].test(x))?.[1] || '', earlier, pasted: s => ['firstText', 'psalmText', 'secondText', 'gospelText', 'palmText'].some(k => (s[k] || '').trim()), betterMatch, datesIn };
})();
