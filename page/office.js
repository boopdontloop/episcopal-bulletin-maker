// Morning and Evening Prayer (Book of Common Prayer, pages 37-73 and 75-126), and the choices that Enriching Our Worship 1 adds.
// The Prayer Book texts are in offices.js. The Enriching Our Worship texts are read by eow.js from the person's own copy.
const O = 'Officiant';
// The service being printed: '' is the Holy Eucharist. The Great Vigil has no Office in its place.
const officeOf = (s, d) => d && d.key !== 'vigil' && (s.service === 'mp' || s.service === 'ep') ? s.service : '';
const eowFor = s => s.rite === 'e' ? TEXT.eow : null;
const EP = n => `EOW 1, page${/-/.test(n) ? 's' : ''} ${n}`;
const OFFPAGE = {
  '1mp': { sent: '37-41', confess: 41, open: 42, venite: 44, jubilate: 45, pascha: 46, lessons: 47, creed: 53, pray: 54, suff: 55, day: 56, mission: 57, thanks: 58, chrys: 59, end: 59 },
  '1ep': { sent: '61', confess: 62, open: 63, phos: 64, lessons: 65, creed: 66, pray: 67, suff: 67, day: 69, mission: 70, thanks: 71, chrys: 72, end: 72 },
  '2mp': { sent: '75-78', confess: 79, open: 80, venite: 82, jubilate: 82, pascha: 83, lessons: 84, creed: 96, pray: 97, suff: 97, day: 98, mission: 100, thanks: 101, chrys: 102, end: 102 },
  '2ep': { sent: '115-116', confess: 116, open: 117, phos: 118, lessons: 118, creed: 120, pray: 121, suff: 121, day: 123, mission: 124, thanks: 125, chrys: 126, end: 126 },
};
const COLPAGE = { '1mp': c => /Peace|Grace|Guid/.test(c) ? 57 : 56, '1ep': c => /Perils|Prot|Pres/.test(c) ? 70 : 69, '2mp': c => c === 'Sundays' ? 98 : /Grace|Guid/.test(c) ? 100 : 99, '2ep': c => /Peace|Perils|Prot|Pres/.test(c) ? 124 : 123 };
const officeBook = (s, d) => OFFICES[s.rite === '1' ? 1 : 2][officeOf(s, d)];
const paschal = d => d.season === 'easter' || d.key === 'pentecost'; // Easter Day through the Day of Pentecost
const byIndex = (list, i) => list[Math.min(Math.max(0, +i || 0), list.length - 1)];

// ---- what may be chosen on a day. The first of each list is used until the person picks another.
function sentencesFor(s, d) {
  const B = officeBook(s, d).sentences, E = eowFor(s)?.sentences, at = d.key === 'trinity' ? 'trinity' : d.key === 'allsaints' ? 'saints' : d.key === 'thanksgiving' ? 'thanks' : d.key === 'pentecost' ? 'easter' : d.season;
  const own = o => o ? [...(o[at] || []), ...(at === 'any' ? [] : o.any || [])] : [], easter = paschal(d) && officeOf(s, d) === 'mp' && !E;
  return [...(easter ? [['', '']] : []), ...own(E), ...own(B)]; // the empty one stands for “Alleluia! Christ is risen.”
}
const PSALM95 = { venite: 'Venite', jubilate: 'Jubilate', pascha: 'Christ our Passover' };
function invitatories(s, d) {
  if (officeOf(s, d) === 'ep') return [['phos', 'O Gracious Light (Phos hilaron)'], ...(eowFor(s) ? [['ephos', 'Light of the World (Enriching Our Worship)'], ['psalm134', 'Psalm 134 (Enriching Our Worship)'], ['psalm141', 'Psalm 141 (Enriching Our Worship)']] : [])];
  const l = [['venite', 'Venite (Psalm 95)'], ['jubilate', 'Jubilate (Psalm 100)'], ...(paschal(d) ? [['pascha', 'Christ our Passover']] : []), ...(eowFor(s) ? [['psalm63', 'Psalm 63 (Enriching Our Worship)'], ['psalm67', 'Psalm 67 (Enriching Our Worship)']] : [])];
  return paschal(d) ? [l[2], l[0], l[1], ...l.slice(3)] : l;
}
const invitatoryOf = (s, d) => { const l = invitatories(s, d).map(x => x[0]); return l.includes(s.ofInv) ? s.ofInv : eowFor(s) && l[0] === 'phos' ? 'ephos' : l[0]; };
function antiphonFor(s, d) {
  const A = eowFor(s)?.antiphons, B = officeBook(s, d).antiphons, k = d.key;
  const at = ['epiphany', 'ep1', 'transfiguration'].includes(k) ? 'epiphany' : k === 'trinity' ? 'trinity' : k === 'allsaints' ? 'saints' : k === 'presentation' || k === 'holyname' ? 'feast' : k === 'ascension' || k === 'e7' ? 'ascension' : k === 'pentecost' ? 'pentecost' : isLent(d) ? 'lent' : ['advent', 'christmas', 'easter'].includes(d.season) ? d.season : 'any';
  const x = (A && (A[at] || (at === 'any' && A.sunday)) || B[at] || B.any)[0]; return paschal(d) ? x.replace(/[[\]]/g, '') : x.replace(/ ?\[Alleluia\.\] ?/g, '');
}
// The canticles that the Prayer Book's table (pages 144 and 145) and Enriching Our Worship suggest for the day, after the first and second Readings
function suggestedCanticles(s, d) {
  const one = s.rite === '1', E = eowFor(s), when = isLent(d) ? 'lent' : paschal(d) ? 'easter' : d.season, feast = ['xmas', 'epiphany', 'holyname', 'presentation', 'ascension', 'transfiguration', 'allsaints', 'trinity', 'pentecost', 'easter'].includes(d.key);
  if (officeOf(s, d) === 'ep') return E ? ['E:15', 'Canticle 17'] : one ? ['Canticle 3', 'Canticle 5'] : ['Canticle 15', 'Canticle 17'];
  if (E) return { advent: ['E:D', 'E:P'], christmas: ['E:C', 'E:N'], lent: ['E:H', 'E:L'], easter: ['E:A', 'E:M'] }[when] || ['E:E', 'E:K'];
  const Z = one ? 'Canticle 4' : 'Canticle 16', T = one ? 'Canticle 7' : 'Canticle 21'; if (feast) return [Z, T];
  return { advent: ['Canticle 11', Z], lent: ['Canticle 14', Z], easter: ['Canticle 8', T] }[when] || [Z, T];
}
function canticleList(s) {
  const E = eowFor(s); return [...(E ? Object.entries(E.canticles).map(([k, c]) => [`E:${k}`, `${k}: ${c.title} (Enriching Our Worship)`]) : []), ...[...(TEXT.psalter || [])].filter(([k]) => /^Cant/.test(k)).map(([k, c]) => [k, `${k.slice(9)}: ${c.title.split(' |')[0]}`])];
}
// The one or two canticles printed. One the person picked stays only while its book is open.
function canticlesOf(s, d) { const due = suggestedCanticles(s, d), ok = c => c && (/^E:/.test(c) ? eowFor(s)?.canticles[c.slice(2)] : /^Canticle \d+$/.test(c)); return [ok(s.ofCant1) ? s.ofCant1 : due[0], ok(s.ofCant2) ? s.ofCant2 : due[1]]; }
// Which lessons are read: the first letter of each
const OFREAD = { fsg: 'All three lessons', fg: 'First lesson and Gospel', sg: 'Second lesson and Gospel', fs: 'First and second lessons', g: 'The Gospel only' };
const officeLessons = (s, d) => { const R = chosenReadings(s, d); return (OFREAD[s.ofRead] ? s.ofRead : 'fsg').split('').map(k => ({ f: ['The First Lesson', R.first, s.firstText], s: ['The Second Lesson', R.second, s.secondText], g: ['The Gospel', R.gospel, s.gospelText] })[k]).filter(x => x[1]); };
const daysCollect = (s, d) => { const n = Object.keys(officeBook(s, d).collects); return n.includes(s.ofCollect) ? s.ofCollect : 'Sundays'; };
const sermonAt = s => ['readings', 'collects', 'end', 'none'].includes(s.ofSermon) ? s.ofSermon : 'readings';

// ---- the service, as blocks. k holds the pieces that rite.js shares with the Eucharist.
function officeBlocks(s, d, k) {
  const { title, rub, rows, say, text, section, song, add, news } = k, off = officeOf(s, d), one = s.rite === '1', B = officeBook(s, d), E = eowFor(s), pg = OFFPAGE[(one ? 1 : 2) + off], lent = isLent(d), stand = 'Please stand as you are able.', sit = 'Please be seated.';
  const together = list => add('verses', { items: psalmLines(list.map(x => ({ n: '', x })), 'Read together by everyone.') });
  const sermon = () => { title('The Sermon', s.preacher); rub('Please be seated for the sermon.'); };
  const gloria = () => say(E ? E.glory : B.glory);
  song('prelude', 'Prelude');
  section(off === 'mp' ? 'Morning Prayer' : 'Evening Prayer'); rub(stand); song('processional', 'Opening Hymn');
  { const [x, cite] = byIndex(sentencesFor(s, d), s.ofSentence), mine = E && Object.values(E.sentences).some(l => l.some(q => q[0] === x)); title('The Opening Sentence', mine ? EP('18-19') : `BCP ${pg.sent}`);
    if (x) { rows([[O, x]]); add('small', { x: cite }); } else rows([[O, B.easterCall[0]], [P, B.easterCall[1]]]); }
  if (s.confess) {
    title('The Confession of Sin', E ? EP(19) : pg.confess); rows([[O, E ? E.bid : B.bid[s.ofBid ? 0 : 1]]]); rub('Silence may be kept. The People may kneel.'); say(E ? E.confession : B.confess);
    rub('The Priest stands and gives the absolution, and the People answer Amen.');
  }
  section('The Invitatory and Psalter'); rub(stand); title('The Opening Versicle', E ? EP(20) : pg.open);
  { const o = E ? E.open[off] : B.open; rows([[O, o[0]], [P, o[1]]]); gloria(); if (!lent) say('Alleluia.'); }
  const inv = invitatoryOf(s, d);
  if (inv === 'phos') { title('O Gracious Light', pg.phos); say(B.phos); }
  else if (inv === 'ephos') { title('Light of the World', EP(23)); say(E.phos); }
  else {
    const mine = E && (inv === 'venite' || /^psalm/.test(inv)), ant = off === 'mp' && inv !== 'pascha' && !/^psalm/.test(inv) ? antiphonFor(s, d) : E?.psAnt[inv];
    title(PSALM95[inv] || inv.replace('psalm', 'Psalm '), mine ? EP({ venite: 21, psalm63: 22, psalm67: 23 }[inv] || 24) : pg[inv]); if (ant) say(ant); together((mine ? E : B)[inv]); if (ant) say(ant);
  }
  rub(sit); k.psalm(k.R.psalm, s.psalmText); gloria();
  section('The Lessons'); const L = officeLessons(s, d), C2 = canticlesOf(s, d), end = E ? [byIndex(E.reader, s.ewReader), 'Thanks be to God.'] : ['The Word of the Lord.', 'Thanks be to God.'];
  L.forEach(([label, cite, body], i) => {
    if (i) rub(sit); title(label, lessonText(s, cite, body).cite); k.lesson(cite, body); rows([['Reader', end[0]], [P, end[1]]]); if (i > 1) return; // a Gospel read third follows the second canticle, and the Creed follows it
    rub(stand); const c = C2[i];
    if (/^E:/.test(c)) { const q = E.canticles[c.slice(2)]; title('The Canticle', `${q.title}, EOW 1 Canticle ${c.slice(2)}`); q.verses.length > 1 ? together(q.verses) : say(q.verses[0]); }
    else k.psalm(c, '');
  });
  if (sermonAt(s) === 'readings') { sermon(); rub('After the sermon, please stand as you are able.'); } else rub(stand);
  title('The Apostles’ Creed', E ? EP(41) : pg.creed); say(E ? E.apostles : B.creed);
  section('The Prayers'); rub('The People stand or kneel.');
  { const g = E ? byIndex(E.salute, s.ewSalute) : ['The Lord be with you.', one ? 'And with thy spirit.' : 'And also with you.']; rows([[O, g[0]], [P, g[1]], [O, 'Let us pray.']]); }
  title('The Lord’s Prayer', pg.pray); say(one || s.lord === 'T' ? T.lordT : T.lordC);
  { const e = E && s.ofSuff === 'E', q = e ? E.suffrages : B.suffrages[s.ofSuff === 'B' ? 'B' : 'A']; title('Suffrages', e ? EP(42) : pg.suff); rows(q.map(([w, x]) => [w === 'V' ? O : P, x.replace(/\[_+ and\] /, '')])); }
  const col = daysCollect(s, d); k.dayCollect(); if (s.ofSecond) { title(`A Collect for ${col}`, COLPAGE[(one ? 1 : 2) + off](col)); text(B.collects[col]); }
  title('A Prayer for Mission', pg.mission); text(byIndex(B.mission, s.ofMission));
  rub(sit); if (s.newsAt === 'offertory') news(); if (s.giving.trim()) { title('The Offering'); text(s.giving.trim()); } song('offertory', 'Hymn or Anthem'); if (sermonAt(s) === 'collects') sermon();
  { const names = [['For the Church', s.prayChurch], ['For those in need', s.praySick], ['For those who have died', s.prayDead]].filter(x => (x[1] || '').trim()); title('Intercessions and Thanksgivings'); rub('The People may offer their own prayers, silently or aloud.'); if (names.length) add('names', { rows: names }); }
  if (s.ofThanks) { title('The General Thanksgiving', pg.thanks); say(B.thanks); }
  if (s.ofChrys) { title('A Prayer of St. Chrysostom', pg.chrys); text(B.chrysostom); }
  if (sermonAt(s) === 'end') sermon();
  rub(stand); song('closing', 'Closing Hymn');
  { const al = paschal(d) && s.dismissAl ? ' Alleluia, alleluia.' : ''; title('The Dismissal', pg.end); rows([[O, 'Let us bless the Lord.' + al], [P, 'Thanks be to God.' + al]]); }
  const g = E && s.ofGrace === 'E' ? E.concluding : byIndex(B.grace, s.ofGrace); text(g[0]); add('small', { x: g[1] }); song('postlude', 'Postlude');
}

// ---- Enriching Our Worship at the Eucharist. Its three prayers print with the People's parts in bold.
const EOWPAGE = { 1: 57, 2: 60, 3: 62 };
function eowThanksgiving(s, d, k) {
  const { title, rub, rows, say, text } = k, E = TEXT.eow, n = EOWPAGE[s.prayerE] ? s.prayerE : '1', q = E.prayers[n], who = n === '3' ? 'Presider' : C, clean = x => x.replace(/\[ ?(blessed )?_+,? ?and\] ?/g, '').replace(' (say):', ':');
  const [body, amen] = (x => x.endsWith('Amen.') ? [x.slice(0, -5).trim(), 'Amen.'] : [x, ''])(clean(q.rest || q.body)), full = s.ewFull;
  title('The Great Thanksgiving', `Eucharistic Prayer ${n}, ${EP(EOWPAGE[n])}`); rows(q.hearts.map((x, i) => [i % 2 ? P : who, x]));
  const own = n === '1' && !s.ewProper; // Prayer 1 may use the Proper Preface of the day in place of its own
  if (full) { text(clean(q.pre)); if (n === '1') { if (own) text(clean(q.preface)); else rub(`The Celebrant continues with the Preface of ${pick((k.preface || DAYS[d.key].preface || '').split(', or of '), s.altPreface)}.`); text(clean(q.lead)); } } else rub(`The ${who} continues${n === '1' && !own ? ` with the Preface of ${pick((k.preface || DAYS[d.key].preface || '').split(', or of '), s.altPreface)}` : ''}.`);
  title('Sanctus', s.sanctusSrc); say(q.sanctus); rub(`The People stand or kneel. The ${who} continues the prayer.`);
  if (q.cry) { if (full) text(clean(q.body)); if (q.call) rows([[who, q.call], [P, q.cry]]); else say(q.cry); if (full) text(body); } else if (full) text(body);
  if (q.end) { rub('All say together:'); say(q.end); } else { rub('At the end of the prayer, all say with a full voice:'); say(amen || 'Amen.'); }
}

// ---- checks that belong to the Office and to Enriching Our Worship
function officeChecks(s, d, push) {
  const off = officeOf(s, d), R = s.rite === '1' ? 1 : 2, pg = off && OFFPAGE[R + off];
  if (s.rite === 'e') {
    if (!TEXT.eow) push('fix', 'Enriching Our Worship 1 is not on this device yet. Look under Rite and prayer forms. Until it is added, this prints as Rite Two.');
    else push('look', 'General Convention approved Enriching Our Worship for use without asking the bishop in 2018, but the book itself still says to ask. Check with your priest about your diocese.');
  }
  if (!off) return;
  const n = off === 'mp' ? 'Morning Prayer' : 'Evening Prayer';
  if (weekday(fromISO(s.date)) === 0) push('look', `The Prayer Book makes the Holy Eucharist the principal service on Sundays. Ask your priest whether ${n} is the main service or an added one.`, 'BCP 13');
  if (['ash', 'goodfriday', 'palm', 'maundy'].includes(d.key)) push('look', `This day has its own service in the Prayer Book. ${n} is usually an added service today.`);
  if (sermonAt(s) === 'none' && s.preacher.trim()) push('look', 'A preacher is named, but the service has no sermon.');
  if (s.confess) push('look', `If no priest is present, a deacon or lay leader changes the absolution as the Prayer Book directs.`, `BCP ${pg.confess + 1}`);
  else push('ok', 'The Confession is left out, which the Office allows.', `BCP ${pg.confess}`);
  push('ok', isLent(d) ? 'Alleluia is left out of the opening, as it must be in Lent.' : 'Alleluia follows the opening versicle.', `BCP ${pg.open}`);
  { const c = canticlesOf(s, d), due = suggestedCanticles(s, d); if (c.join() === due.join()) push('ok', 'The canticles are the ones suggested for the day.', eowFor(s) ? 'EOW 1' : 'BCP 144'); }
}
const OFFICESONGS = ['prelude', 'processional', 'offertory', 'closing', 'postlude'];
// The other collects of Enriching Our Worship may take the place of the day's only in the green seasons (its page 51)
const altCollects = d => /^(ep[2-8]|p(?!29$)\d+)$/.test(d.key);
