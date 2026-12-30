// Funerals, weddings, baptisms and the Holy Saturday service, from the Book of Common Prayer (1979): pages 283, 299-314, 423-438 and 469-507.
// The Prayer Book texts are in occasions.js. A funeral or wedding may fall on any date, so it brings its own day instead of the calendar's.
const OCCASIONS = { funeral: 'The Burial of the Dead', wedding: 'The Celebration and Blessing of a Marriage', baptism: 'Holy Baptism' };
const ownDay = s => s.service === 'funeral' || s.service === 'wedding';
Object.assign(DAYS, {
  holysat: { collects: [SATURDAY.collect], trad: [SATURDAY.trad], page: 283, tradPage: 170, preface: '' },
  funeral: { collects: BURIAL[2].collects, trad: BURIAL[1].collects, page: 493, tradPage: 470, preface: 'the Commemoration of the Dead' },
  wedding: { collects: [WEDDING.collect], trad: [WEDDING.collect], page: 425, tradPage: 425, preface: 'Marriage' },
  wedding2: { collects: [WEDDING.collect], trad: [WEDDING.collect], page: 425, tradPage: 425, preface: 'Marriage' },
  baptism: { collects: [BAPTISM.collect], trad: [BAPTISM.trad], page: 254, tradPage: 203, preface: 'Baptism' },
});
for (const Y of 'ABC') Object.assign(READINGS[Y], {
  holysat: { t1: [['Job 14:1-14'], ['Psalm 130', 'Psalm 31:1-5']], ep: ['1 Peter 4:1-8'], go: ['Matthew 27:57-66', 'John 19:38-42'] },
  funeral: { t1: [['Isaiah 25:6-9', 'Isaiah 61:1-3', 'Lamentations 3:22-26, 31-33', 'Wisdom of Solomon 3:1-5, 9', 'Job 19:21-27a'], ['Psalm 23', 'Psalm 27', 'Psalm 42:1-7', 'Psalm 46', 'Psalm 90:1-12', 'Psalm 106:1-5', 'Psalm 116', 'Psalm 121', 'Psalm 130', 'Psalm 139:1-11']], ep: ['Romans 8:14-19, 34-35, 37-39', '1 Corinthians 15:20-26, 35-38, 42-44, 53-58', '2 Corinthians 4:16—5:9', '1 John 3:1-2', 'Revelation 7:9-17', 'Revelation 21:2-7'], go: ['John 14:1-6', 'John 5:24-27', 'John 6:37-40', 'John 10:11-16', 'John 11:21-27'] },
  wedding: { t1: [['Song of Solomon 2:10-13; 8:6-7', 'Genesis 1:26-28', 'Genesis 2:4-9, 15-24', 'Tobit 8:5b-8'], ['Psalm 67', 'Psalm 127', 'Psalm 128']], ep: ['1 Corinthians 13:1-13', 'Ephesians 3:14-19', 'Ephesians 5:1-2, 21-33', 'Colossians 3:12-17', '1 John 4:7-16'], go: ['John 15:9-12', 'Matthew 5:1-10', 'Matthew 5:13-16', 'Matthew 7:21, 24-29', 'Mark 10:6-9, 13-16'] },
  wedding2: { t1: [['Song of Solomon 2:10-13; 8:6-7', 'Genesis 1:26-28', 'Tobit 8:5b-8'], ['Psalm 67', 'Psalm 127', 'Psalm 128']], ep: ['1 Corinthians 13:1-13', 'Ephesians 3:14-19', 'Ephesians 5:1-2', 'Colossians 3:12-17', '1 John 4:7-16'], go: ['John 15:9-12', 'Matthew 5:1-10', 'Matthew 5:13-16', 'Matthew 7:21, 24-29'] },
  baptism: { t1: [['Ezekiel 36:24-28'], ['Psalm 23', 'Psalm 15', 'Psalm 27', 'Psalm 42:1-7', 'Psalm 84', 'Canticle 9']], ep: ['Romans 6:3-5', 'Romans 8:14-17', '2 Corinthians 5:17-20'], go: ['Mark 1:9-11', 'Mark 10:13-16', 'John 3:1-6'] },
});
Object.assign(HYMNPLAN, { funeral: ['680 645 671 335 487 287'], wedding: ['376 353 581 304 487 410'], wedding2: ['376 353 581 304 487 410'], baptism: ['295 296 298 302 294 473'], holysat: ['0 0 0 0 0 0'] });
const OCCHYMNS = { funeral: [354, 355, 356, 357, 358, 680, 645, 663, 664, 671, 690, 335, 287, 618, 620, 208, 636, 687, 692, 482, 487], wedding: [350, 351, 352, 353, 376, 390, 410, 388, 581, 487, 482, 593, 304, 516, 707], baptism: [294, 295, 296, 297, 298, 299, 302, 473, 516, 636, 707] };

// The season of any date, for days the calendar does not name
function seasonOf(iso) {
  const n = fromISO(iso), y = +iso.slice(0, 4), E = easter(y), at = (m, d) => dn(y, m, d);
  return n <= at(1, 6) || n >= at(12, 25) ? 'christmas' : n >= adventOne(y) ? 'advent' : n < E - 46 ? 'epiphany' : n < E - 7 ? 'lent' : n < E ? 'holyweek' : n <= E + 49 ? 'easter' : 'pentecost';
}
const occasionDay = (kind, iso) => { const n = fromISO(iso); return { key: kind, title: OCCASIONS[kind], season: seasonOf(iso), color: 'white', year: lectionaryYear(n), sunday: weekday(n) === 0, occasion: kind }; };
// The days a bulletin's date can be kept as. Baptism on a Sunday or feast keeps that day's collect and lessons (page 300).
function daysOf(s) {
  const c = daysFor(s.date); if (!Object.hasOwn(OCCASIONS, s.service) || !/^\d{4}-\d\d-\d\d$/.test(s.date)) return c;
  if (ownDay(s)) return { days: [{ ...occasionDay(s.service, s.date), ...(s.service === 'wedding' && isTwo(s) ? { key: 'wedding2' } : {}) }] };
  const keep = c.days.filter(d => !['ash', 'maundy', 'goodfriday', 'holysat', 'palm'].includes(d.key)); // these days have their own services
  if (!keep.length || s.bapProper && !keep.some(d => d.key === 'vigil')) return { days: [occasionDay('baptism', s.date)] };
  return { days: keep.map(d => d.key === 'vigil' ? d : { ...d, occasion: 'baptism' }) };
}
const takesCommunion = (s, d) => d.occasion === 'funeral' ? s.funCommunion : d.occasion === 'wedding' ? s.wedCommunion : d.occasion === 'baptism' ? s.bapCommunion : true;
const usesForms = (s, d) => d.occasion ? d.occasion === 'baptism' && s.bapPrayers : !['ash', 'goodfriday', 'holysat'].includes(d.key);
const occasionSongs = (s, d) => d.key === 'holysat' ? [] : d.occasion ? SONGKEYS.filter(k => takesCommunion(s, d) || !['offertory', 'fraction', 'communion1', 'communion2'].includes(k)) : null;
// A funeral or wedding does not print Sunday's welcome, announcements, prayer list or offering note
// These keep a time and place of their own, so Sunday's times never print on them
const occasionPlace = s => { const x = +s.occAt && s.sites[s.occAt - 1]; return x ? [x.name, x.place].map(q => (q || '').trim()).filter(Boolean).join(', ') || s.place : s.place; };
const occasionView = (s, d) => d.occasion === 'funeral' || d.occasion === 'wedding' ? { ...s, welcome: s.occWelcome, news: s.occNotes, newsPics: [], newsAt: 'end', prayChurch: '', praySick: '', prayDead: '', giving: '', place: occasionPlace(s), sites: [], times: s.occTime ? [{ time: s.occTime, at: '0', note: '', celebrant: '' }] : [] } : s;

// ---- the words that change with the person
const firstName = x => x.trim().replace(/^(?:(?:the|rev|rt|very|most|dr|mr|mrs|ms|miss|fr|mother|father|deacon|canon)\.? +)+/i, '').split(/\s+/)[0] || '';
const funeralName = s => s.funKnown.trim() || firstName(s.funName) || 'N.';
const coupleNames = s => ({ W: s.wedW.trim() || 'N.N.', M: s.wedM.trim() || 'N.N.', w: s.wedWk.trim() || firstName(s.wedW) || 'N.', m: s.wedMk.trim() || firstName(s.wedM) || 'N.' });
const GROUND = { ground: 'the ground', deep: 'the deep', elements: 'the elements', place: 'its resting place' };
const fillWords = (x, m) => x.replace(/\{([^}]+)\}/g, (all, k) => m[k] ?? all).replace(/\.\.(?!\.)/g, '.').replace(/N\.([;:])/g, 'N.$1');
function funeralWords(s) {
  const N = funeralName(s), who = ['he', 'she', 'they'].includes(s.funWho) ? s.funWho : 'they', [he, him, his] = { he: ['he', 'him', 'his'], she: ['she', 'her', 'her'], they: ['they', 'them', 'their'] }[who], b = { he: 'brother', she: 'sister' }[who];
  return { N, he, him, his, brother: b ? `our ${b} ${N}` : N, sibling: b ? `our ${b}` : N, Sibling: b ? `Our ${b}` : N, 'He was': who === 'they' ? 'They were' : who === 'she' ? 'She was' : 'He was', dear: b ? `our dear ${b}` : 'our dear friend', family: s.funFamily.trim() || 'NN.', ground: GROUND[s.funPlace] || GROUND.ground };
}
const longDate = iso => /^\d{4}-\d\d-\d\d$/.test(iso || '') ? new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
const isCivil = s => s.wedKind === 'civil' || s.wedKind === 'civil2';
// The Church's second marriage rites, for any couple: The Celebration and Blessing of a Marriage II and The Blessing of a Civil Marriage II.
// Authorized for trial use by General Convention (2018-B012, 2024-A116). Text: Standing Commission on Liturgy and Music, episcopalcommonprayer.org. Only what differs from the 1979 service is here.
const MARRIAGE2 = { ...WEDDING,
  beloved: ['Dearly beloved: We have come together in the presence of God to witness and bless the joining together of {w} and {m} in Holy Matrimony. The joining of two people in a life of mutual fidelity signifies to us the mystery of the union between Christ and his Church, and so it is worthy of being honored among all people. The union of two people in heart, body, and mind is intended by God for their mutual joy; for the help and comfort given one another in prosperity and adversity; and, when it is God’s will, for the gift of children and their nurture in the knowledge and love of the Lord. Therefore marriage is not to be entered into unadvisedly or lightly, but reverently, deliberately, and in accordance with the purposes for which it was instituted by God.', WEDDING.beloved[1]],
  charge: WEDDING.charge.replace('either of you know any', 'either of you knows any'),
  ask: '{a}, will you have this {person} to be your {spouse}; to live together in the covenant of marriage? Will you love {them}, comfort {them}, honor and keep {them}, in sickness and in health, and, forsaking all others, be faithful to {them} as long as you both shall live?',
  collect: WEDDING.collect.replace('created us male and female in your image: Look mercifully upon this man and this woman who', 'created humankind in your image: Look mercifully upon {w} and {m} who'),
  vow: 'In the Name of God, I, {a}, take you, {b}, to be my {spouse}, to have and to hold from this day forward, for better for worse, for richer for poorer, in sickness and in health, to love and to cherish, until we are parted by death. This is my solemn vow.',
  ring: 'Bless, O Lord, this ring to be a sign of the vows by which {w} and {m} have bound themselves to each other; through Jesus Christ our Lord. Amen.',
  now: WEDDING.now.replace('they are husband and wife', 'they are wed to one another'),
  prayers: WEDDING.prayers.map((x, i) => i ? x : x.replace('this man and this woman', '{w} and {m}')),
  bless: [WEDDING.bless[0].replace('the union of man and woman in his Name', 'the union of two people in his Name').replace('upon this man and this woman.', 'upon {w} and {m}.'), WEDDING.bless[1]],
  civilAsk: '{a}, you have taken {b} to be your {spouse}. Do you promise to love {them}, comfort {them}, honor and keep {them}, in sickness and in health, and, forsaking all others, to be faithful to {them} as long as you both shall live?',
};
const isTwo = s => s.wedKind === 'marriage2' || s.wedKind === 'civil2';
const SPOUSE = { wife: ['woman', 'her'], husband: ['man', 'him'], spouse: ['person', 'them'] };
const asSpouse = x => { const k = Object.hasOwn(SPOUSE, x) ? x : 'spouse'; return { spouse: k, person: SPOUSE[k][0], them: SPOUSE[k][1] }; };
function occasionCover(s, d) {
  const mass = takesCommunion(s, d) ? ' with the Holy Eucharist' : '', rite = RITES[s.rite === '1' ? 1 : 2].name, eu = eowFor(s) ? RITES.e.name : rite;
  if (d.occasion === 'funeral') { const life = [longDate(s.funBorn), longDate(s.funDied)].filter(Boolean).join(' – '); return s.funName.trim() ? { day: s.funName.trim(), sub: life || 'In thanksgiving for a life', rite: `The Burial of the Dead${mass}: ${rite}` } : { day: d.title, sub: 'The name prints here', rite: `The Burial of the Dead${mass}: ${rite}` }; }
  if (d.occasion === 'wedding') { const n = [s.wedW, s.wedM].map(x => x.trim()).filter(Boolean).join(' and '), t = isCivil(s) ? 'The Blessing of a Civil Marriage' : d.title; return { day: n || t, sub: n ? t : 'The names print here', rite: mass ? `With the Holy Eucharist: ${eu}` : isTwo(s) ? 'The Episcopal Church' : 'The Book of Common Prayer' }; }
  if (d.occasion === 'baptism') return { rite: `Holy Baptism${mass ? `${mass}: ${eu}` : ''}`, ...(d.key === 'baptism' ? { sub: lines(s.bapInfants + '\n' + s.bapAdults).length === 1 ? candidateName(lines(s.bapInfants + '\n' + s.bapAdults)[0]) : 'The Book of Common Prayer' } : {}) };
  return {};
}
const candidateName = x => x.split(/,|;| \(/)[0].trim();

// Which lessons are read
const occasionLessons = (s, d) => d.key !== d.occasion ? officeLessons({ ...s, ofRead: 'fsg' }, d) : officeLessons({ ...s, ofRead: OCCREAD[s.occRead] ? s.occRead : 'fsg' }, d);
const OCCREAD = { fsg: 'Old Testament, New Testament and Gospel', fg: 'Old Testament and Gospel', sg: 'New Testament and Gospel', g: 'The Gospel only', fs: 'Old Testament and New Testament', f: 'Old Testament only', s: 'New Testament only' };
// Rite One prints its burial psalms in an older translation, pages 471 to 479
const olderPsalm = (s, d, cite) => { if (d.occasion !== 'funeral' || s.rite !== '1' || s.funPsalm === 'new') return null; const v = BURIALPSALMS[cite === 'Psalm 23' && s.funPsalm === 'kjv' ? 'KJV23' : cite]; return v ? v.map(x => ({ n: '', x })) : null; };

// ---- Holy Baptism from the Presentation to the welcome, pages 301 to 308. The Easter Vigil uses it too.
function baptismBlocks(s, d, k) {
  const { title, rub, rows, say, text, section, add } = k, P = 'People', C = 'Celebrant', full = s.leaderText, big = lines(s.bapAdults), small = lines(s.bapInfants), one = big.length + small.length === 1, some = big.length + small.length > 0;
  section('The Presentation of the Candidates'); rub('Please be seated.'); title('Presentation and Examination', 301); rows([[C, one ? 'The Candidate for Holy Baptism will now be presented.' : 'The Candidates for Holy Baptism will now be presented.']]);
  if (big.length || !some) { if (small.length || big.length) title('Adults and Older Children', 301); big.length && add('list', { items: big }); rows([['Sponsor', 'I present N. to receive the Sacrament of Baptism.'], [C, 'Do you desire to be baptized?'], ['Candidate', 'I do.']]); }
  if (small.length || !some) { title('Infants and Younger Children', 301); small.length && add('list', { items: small }); rub('Parents and godparents answer together.'); const q = BAPTISM.parents; rows([['Parents', 'I present N. to receive the Sacrament of Baptism.'], [C, q[0]], ['Parents', q[1]], [C, q[2]], ['Parents', q[3]]]); }
  title('The Renunciations and Promises', 302); rub(small.length || !some ? 'The candidates who can speak for themselves answer, and the parents and godparents answer for the children.' : 'The candidates answer.'); rows(BAPTISM.renounce);
  rub('Please stand as you are able. The Celebrant speaks to the congregation.'); rows([[C, one ? BAPTISM.witness.replace('these persons in their life', 'this person in their life') : BAPTISM.witness], [P, 'We will.']]);
  title('The Baptismal Covenant', 304); rows([[C, BAPTISM.join], ...BAPTISM.covenant]);
  title('Prayers for the Candidates', 305); rows([[C, one ? 'Let us now pray for this person who is to receive the Sacrament of new birth.' : 'Let us now pray for these persons who are to receive the Sacrament of new birth.'], ...BAPTISM.petitions]);
  if (full) text(BAPTISM.grant); else rub('The Celebrant concludes with a prayer, and the People answer Amen.');
  section('Holy Baptism'); title('Thanksgiving over the Water', 306); rows([[C, 'The Lord be with you.'], [P, 'And also with you.'], [C, 'Let us give thanks to the Lord our God.'], [P, 'It is right to give him thanks and praise.']]);
  if (full) BAPTISM.water.forEach(text); else rub('The Celebrant gives thanks over the water, and the People answer Amen.');
  if (s.bapChrism) { title('Consecration of the Chrism', 307); if (full) text(BAPTISM.chrism); else rub('The Bishop consecrates the oil of Chrism, and the People answer Amen.'); }
  title('The Baptism', 307); rub('Each candidate is presented by name, and is baptized with these words:'); text('N., I baptize you in the Name of the Father, and of the Son, and of the Holy Spirit. Amen.');
  if (full) { rows([[C, 'Let us pray.']]); text(fillWords(BAPTISM.after, { servants: one ? 'this your servant' : 'these your servants' })); } else rub(`The Celebrant prays over the newly baptized, and the People answer Amen.`);
  rub('The sign of the cross is marked on the forehead of each one, with these words:'); text(BAPTISM.seal); if (s.bapCandle) rub('A candle, lighted from the Paschal Candle, is given to each of the newly baptized or to a godparent.');
  title('The Welcome', 308); rows([[C, 'Let us welcome the newly baptized.']]); say(BAPTISM.receive);
}

// ---- the whole service, as blocks. k holds the pieces that rite.js shares with the Eucharist.
function occasionBlocks(s, d, k) {
  const { title, rub, rows, say, text, section, song, add } = k, P = 'People', C = 'Celebrant', one = s.rite === '1', kind = d.occasion, full = s.leaderText, eat = takesCommunion(s, d), stand = 'Please stand as you are able.', sit = 'Please be seated.', R2 = [[C, 'The Lord be with you.'], [P, 'And also with you.']];
  const homily = () => { if (!s.preacher.trim()) return; title(kind === 'baptism' ? 'The Sermon' : 'The Homily', s.preacher); rub(`Please be seated for the ${kind === 'baptism' ? 'sermon' : 'homily'}.`); };
  const pray = (x, short) => full ? text(x) : rub(short), lord = page => { title('The Lord’s Prayer', page); };
  const ourFather = () => say(one || s.lord === 'T' ? T.lordT : T.lordC), apostles = page => { title('The Apostles’ Creed', page); };
  const lessons = () => {
    const L = occasionLessons(s, d); rub(sit); const sung = L.length === 1 && L[0][0] === 'The Gospel'; if (sung) k.psalm(k.R.psalm, s.psalmText);
    L.forEach(([label, cite, body], i) => { if (label === 'The Gospel') { rub(stand); song('sequence', 'Sequence Hymn'); k.gospel(); return; } k.reading(L[1]?.[0] === 'The Second Lesson' || kind === 'baptism' ? label : 'The Lesson', cite, body); if (!i) k.psalm(k.R.psalm, s.psalmText); });
    if (!L.some(x => x[0] === 'The Gospel')) song('sequence', 'Hymn'); homily();
  };
  const dismissal = (page, words) => { title('The Dismissal', page); rows([['Deacon', words], [P, 'Thanks be to God.']]); }, blessing = page => { if (s.blessing) { title('The Blessing', page); rub('The Bishop when present, or the Priest, blesses the People, and they answer Amen.'); } };

  // Holy Saturday, page 283: no Eucharist, no hymns appointed, and no dismissal
  if (d.key === 'holysat') {
    section('The Liturgy of the Word'); rub(stand); title('The Collect of the Day', one ? 170 : 283); rows([[C, 'Let us pray.']]); text(one ? SATURDAY.trad : SATURDAY.collect); rub(sit);
    k.reading('The First Lesson', k.R.first, s.firstText); k.psalm(k.R.psalm, s.psalmText); k.reading('The Epistle', k.R.second, s.secondText); rub(stand); k.gospel(); homily();
    rub(s.preacher.trim() ? 'After the homily, please stand as you are able.' : 'Remain standing.'); title('In the Midst of Life', one ? 484 : 492); midst(one).forEach(text);
    lord(one ? 336 : 364); ourFather(); title('The Grace', one ? 59 : 102); text(OFFICES[one ? 1 : 2].mp.grace[0][0]); rub('All leave in silence.'); return;
  }
  song('prelude', 'Prelude');

  if (kind === 'funeral') {
    const B = BURIAL[one ? 1 : 2], w = funeralWords(s), f = x => fillWords(x, w), pg = one ? { open: 469, collect: 470, creed: 480, lord: 480, pray: 480, post: 482, commend: 482, bless: 483, go: 483, out: 483, commit: 484, clord: 485, end: 486, more: 487 } : { open: 491, collect: 493, creed: 496, lord: 496, pray: 497, post: 498, commend: 499, bless: 500, go: 500, out: 500, commit: 501, clord: 501, end: 502, more: 503 }, body = s.funPresent, church = s.funCommit === 'church', grave = s.funCommit === 'grave';
    section('The Burial of the Dead'); rub(stand); song('processional', 'Opening Hymn');
    if (s.funOpen === 'midst' && !one) { title('The Opening Anthem', 492); midst(false).forEach(text); } else if (s.funOpen !== 'hymn') { title(s.funOpen === 'first' ? 'The Opening Anthem' : 'The Opening Anthems', pg.open); (s.funOpen === 'first' ? B.open.slice(0, 1) : B.open).forEach(text); }
    title('The Collect', s.funChild && !one ? 494 : pg.collect); rows([...k.greet, [C, 'Let us pray.']]); text(f(s.funChild ? B.child : byIndex(B.collects, s.altCollect))); if (!one && s.funFamily.trim()) text(f(B.grief));
    section('The Liturgy of the Word'); lessons();
    if (s.funCreed) { rub(stand); apostles(pg.creed); if (!one) rows([[C, B.creed]]); say(OFFICES[one ? 1 : 2].mp.creed); }
    if (!eat) { if (!s.funCreed) rub(stand); lord(pg.lord); ourFather(); }
    const own = !one && s.funPray !== 'trad'; title('The Prayers of the People', own ? 497 : 480); if (eat && !s.funCreed) rub(stand);
    if (own) {
      const q = s.funFed && !s.funChild ? B.prayers : B.prayers.filter(x => !/Baptism|Body and Blood/.test(x)); rows(q.flatMap((x, i) => i && i < q.length - 1 ? [[L, f(x)], [P, B.answer]] : [[L, f(x)]])); rub('Silence may be kept.');
      pray(f(B.conclude[s.funEnd === '0' && s.funFed ? 0 : 1]), 'The Celebrant concludes with a prayer, and the People answer Amen.');
    } else { const Q = BURIAL[1].prayers; rows([[L, 'In peace, let us pray to the Lord.'], ...Q.flatMap(x => [[L, f(x).replace(/ Amen\.$/, '')], [P, 'Amen.']])]); }
    const more = [...(one ? [B.spirits] : []), ...B.more][+s.funMore - 1], extra = () => { if (more) { title('A Prayer', one && s.funMore === '1' ? 486 : `BCP ${pg.more}-${one ? 489 : 505}`); text(f(more)); } }; if (!church && !grave) extra();
    if (eat) { k.peace(); k.communion({ preface: DAYS.funeral.preface, post: B.post, page: pg.post }); }
    if (body && !church) {
      section('The Commendation'); rub('Please stand as you are able. The Celebrant and other ministers take their places at the body.'); title('Give Rest, O Christ', pg.commend); [0, 1, 0].forEach(i => text(B.rest[i]));
      title('The Commendation', pg.commend); text(f(B.commend));
    }
    if (!church) { blessing(pg.bless); dismissal(pg.go, 'Let us go forth in the name of Christ.'); if (!song('closing', body ? 'Hymn as the Procession Leaves' : 'Closing Hymn') && body) { title('Anthems as the Procession Leaves', pg.out); B.procession.forEach(text); } song('postlude', 'Postlude'); }
    if (church || grave) {
      section('The Committal'); rub(grave ? 'The Committal takes place at the grave.' : 'The Committal takes place here in the church. Please stand as you are able.'); title('The Anthem', pg.commit); (one && s.funAnthem === 'midst' ? midst(true) : B.anthem).forEach(text);
      title('The Committal', one ? 485 : 501); if (s.funPlace === 'ground') rub('Earth is cast upon the coffin.'); text(f(B.committal)); rows([...k.greet, [C, 'Let us pray.']]); lord(pg.clord); ourFather(); extra();
      title('Rest Eternal', pg.end); rows([[C, f(B.eternal[0])], [P, f(B.eternal[1])], [C, f(B.eternal[2])], [P, 'Amen.']]);
      title('The Dismissal', one ? 486 : 502); if (one || s.funBye === 'peace') text(B.peace); else rows([[C, 'Alleluia. Christ is risen.'], [P, 'The Lord is risen indeed. Alleluia.'], [C, 'Let us go forth in the name of Christ.'], [P, 'Thanks be to God.']]);
      if (church) { song('closing', 'Closing Hymn'); song('postlude', 'Postlude'); }
    }
    party(s, 'Pallbearers and Ushers', k); return;
  }

  if (kind === 'wedding') {
    const w = coupleNames(s), f = x => fillWords(x, w), II = isTwo(s), W = II ? MARRIAGE2 : WEDDING, at = (bcp, own) => II ? `Marriage II, page ${own}` : bcp, two = s.wedRings === '2', ringed = x => !two ? x : x.replace('this ring to be a sign', II ? 'these rings to be signs' : 'these rings to be a sign').replace('receiving of a ring', 'receiving of rings'), civil = isCivil(s), each = (x, i) => fillWords(x, { a: i ? w.m : w.w, b: i ? w.w : w.m, ...asSpouse(i ? s.wedWas : s.wedMas) }); // what each one promises names the other
    const rings = page => { if (s.wedRings === '0') return; title(two ? 'The Blessing of the Rings' : 'The Blessing of the Ring', page); pray(f(ringed(W.ring)), `The Priest asks God’s blessing on the ${two ? 'rings' : 'ring'}, and the People answer Amen.`); if (!civil) { rub(two ? 'Each one places the ring on the other’s hand, saying:' : 'The giver places the ring on the other’s hand, saying:'); text(W.give); } };
    const word = () => { title('The Collect', at(425, 27)); rows([...R2, [C, 'Let us pray.']]); text(f(W.collect)); lessons(); if (s.wedCreed) { rub(stand); apostles(at(437, 38)); say(OFFICES[one ? 1 : 2].mp.creed); } };
    if (civil) {
      section('The Word of God'); song('processional', 'Processional'); rub(stand); k.acclaim(); word();
      section('The Blessing of a Civil Marriage'); rub(`Please stand as you are able. The ${II ? 'couple' : 'husband and wife'} stand before the Celebrant.`); title('The Promises', at(433, 34)); rows([[C, f(W.civil)], ...(II ? [[C, each(W.civilAsk, 0)], ['Answer', 'I do.'], [C, each(W.civilAsk, 1)], ['Answer', 'I do.']] : [[C, f(W.civilM)], ['Husband', 'I do.'], [C, f(W.civilW)], ['Wife', 'I do.']]), [C, W.civilUphold], [P, 'We will.']]);
      rings(at(434, 35)); title('The Joining of Hands', at(434, 35)); rows([[C, W.joined], [P, 'Amen.']]);
    } else {
      section('The Entrance'); song('processional', 'Processional'); rub(stand); title('The Opening Address', at(423, 25)); if (full) { text(f(W.beloved[0])); text(f(W.beloved[1])); text(W.charge); } else rub('The Celebrant speaks to the congregation, and then to the couple.');
      title('The Declaration of Consent', at(424, 26)); rows([...(II ? [[C, each(W.ask, 0)], ['Answer', 'I will.'], [C, each(W.ask, 1)], ['Answer', 'I will.']] : [[C, f(W.askW)], ['Woman', 'I will.'], [C, f(W.askM)], ['Man', 'I will.']]), [C, W.uphold], [P, 'We will.']]);
      if (['gives', 'presents', 'both'].includes(s.wedGive)) { title('The Presentation', at(437, 38)); rows([[C, II ? `Who ${s.wedGive === 'gives' ? 'gives' : 'presents'} these two people to be married to each other?` : s.wedGive === 'both' ? 'Who presents this woman and this man to be married to each other?' : `Who ${s.wedGive} this woman to be married to this man?`], ['Answer', 'I do.']]); }
      section('The Ministry of the Word'); word();
      section('The Marriage'); rub(stand); title('The Vows', at(427, 28)); if (!full) rub(II ? 'The couple take each other’s hands and exchange their vows.' : 'The Man and the Woman take each other’s hands and exchange their vows.'); else if (II) for (const i of [0, 1]) { rub(`${i ? w.m : w.w} says:`); text(each(W.vow, i)); } else rows([['Man', f(W.vowM)], ['Woman', f(W.vowW)]]);
      rings(at(427, 28)); title('The Pronouncement', at(428, 29)); rows([[C, f(s.wedRings === '0' ? W.now.replace('the joining of hands and the giving and receiving of a ring', 'the joining of hands') : ringed(W.now))], [C, W.joined], [P, 'Amen.']]);
    }
    section('The Prayers'); rub(stand); if (!eat) { rows([[C, 'Let us pray together in the words our Savior taught us.']]); lord(at(428, 29)); ourFather(); }
    title('Prayers for the Marriage', at(429, 30)); rows([[L, 'Let us pray.'], ...W.prayers.filter((x, i) => i !== 5 || s.wedChildren).flatMap(x => [[L, f(x).replace(/ Amen\.$/, '')], [P, 'Amen.']])]);
    title('The Blessing of the Marriage', at(430, 31)); rub(`The People remain standing. The ${II ? 'couple' : 'husband and wife'} kneel.`); if (full) text(f(byIndex(W.bless, s.wedBless))); text(W.nuptial);
    k.peace(); if (eat) { k.communion({ preface: DAYS.wedding.preface, post: f(W.post), page: at(432, 33) }); k.dismissal(); }
    song('closing', 'Music as the Wedding Party Leaves'); song('postlude', 'Postlude'); party(s, 'The Wedding Party', k); return;
  }

  // Holy Baptism, page 299
  section('The Word of God'); rub(stand); song('processional', 'Processional Hymn'); k.acclaim(299); rows(BAPTISM.verses); if (s.bapGloria && !isLent(d) && d.season !== 'advent') { title('Gloria in excelsis', 356); say(T.gloria); }
  if (d.key === 'baptism') { title('The Collect', one ? 203 : 254); rows([...R2, [C, 'Let us pray.']]); text(one ? BAPTISM.trad : BAPTISM.collect); } else { title('The Collect of the Day', one ? DAYS[d.key].tradPage : DAYS[d.key].page); rows([...R2, [C, 'Let us pray.']]); text(pick(one ? DAYS[d.key].trad : DAYS[d.key].collects, s.altCollect).replace('[this day]', 'this day')); }
  lessons(); baptismBlocks(s, d, k); if (s.bapPrayers && eat) k.peoplePrayers(); k.peace();
  if (eat) { k.communion({ preface: PRINCIPAL.includes(d.key) ? '' : 'Baptism' }); blessing(one ? 339 : 366); song('closing', 'Closing Hymn'); k.dismissal(); }
  else { lord(311); ourFather(); pray(BAPTISM.praise, 'The Celebrant gives thanks, and the People answer Amen.'); if (s.giving.trim()) { title('The Offering'); text(s.giving.trim()); } title('The Concluding Prayer', 311); text(BAPTISM.last); song('closing', 'Closing Hymn'); }
  song('postlude', 'Postlude');
}
const PRINCIPAL = ['easter', 'ascension', 'pentecost', 'trinity', 'allsaints', 'xmas', 'epiphany'];
const midst = one => { const m = BURIAL[one ? 1 : 2].midst; return one ? m : [m[0], m[1], m[2], m[1], m[3], m[1]]; };
const party = (s, name, k) => { const l = lines(s.occParty); if (l.length) { k.section(name); l.forEach(x => k.add('center', { x })); } };

// ---- checks that belong to these services
function occasionChecks(s, d, push) {
  const kind = d.occasion, sat = d.key === 'holysat', eat = takesCommunion(s, d), L = kind ? occasionLessons(s, d).map(x => x[0]) : [];
  if (sat) { push('ok', 'There is no Eucharist on Holy Saturday, and “In the midst of life” takes the place of the Prayers of the People.', 'BCP 283'); push('look', 'Hymns are not appointed for this service, so none print. The evening service is the Great Vigil of Easter.', 'BCP 283'); return; }
  if (!kind) { if (d.key === 'vigil' && s.baptism && !lines(s.bapAdults + '\n' + s.bapInfants).length) push('fix', 'Add the names of those to be baptized.', 'BCP 301'); return; }
  const real = daysFor(s.date).days[0]?.key; if (eat && ownDay(s) && (real === 'goodfriday' || daysFor(s.date).days.some(x => x.key === 'holysat'))) push('fix', 'Take out Communion or change the date. The Eucharist is not celebrated on Good Friday, or on Holy Saturday before the Vigil.', real === 'goodfriday' ? 'BCP 282' : 'BCP 283');
  if (eat && !L.includes('The Gospel')) push('fix', 'Add a Gospel reading. When there is Communion, a Gospel always ends the readings.', kind === 'funeral' ? s.rite === '1' ? 'BCP 470' : 'BCP 494' : 'BCP 426');
  if (kind !== 'baptism' && !s.preacher.trim()) push('look', 'No preacher is named, so no homily prints. The Prayer Book leaves the homily to you.', kind === 'funeral' ? s.rite === '1' ? 'BCP 480' : 'BCP 495' : 'BCP 426');
  if (ownDay(s) && s.news.trim() && !s.occNotes.trim()) push('ok', 'Sunday’s announcements, welcome and prayer list are kept, but do not print in this bulletin.');
  if (kind === 'funeral') {
    if (!s.funName.trim()) push('fix', 'Add the name of the person who died.'); if (!s.funBorn || !s.funDied) push('look', 'Add the dates of birth and death to print them on the cover.');
    if (s.funBorn && s.funDied && s.funBorn > s.funDied) push('fix', 'Check the dates. The date of birth is after the date of death.'); if (s.funDied && s.funDied > s.date) push('fix', 'Check the dates. The service is before the date of death.');
    if (s.funName.trim()) push('look', `The prayers call this person “${funeralName(s)}” and “${{ he: 'he', she: 'she' }[s.funWho] || 'they'}”. Check with the family.`);
    if (s.funChild && !(['Lamentations 3:22-26, 31-33'].includes(chosenReadings(s, d).first) || ['1 John 3:1-2'].includes(chosenReadings(s, d).second) || chosenReadings(s, d).gospel === 'John 6:37-40')) push('look', 'For a child, the Prayer Book recommends Lamentations 3, 1 John 3 and John 6, with Psalm 23.', s.rite === '1' ? 'BCP 468' : 'BCP 490');
    if (!s.funPresent && s.funCommit === 'none') push('ok', 'The Commendation is left out, because the body or ashes are not in the church.', s.rite === '1' ? 'BCP 482' : 'BCP 499'); else if (s.funCommit === 'church') push('ok', 'The Committal takes the place of the Commendation, because it follows in the church.', s.rite === '1' ? 'BCP 482' : 'BCP 499'); else if (s.funPresent) push('ok', 'The Commendation follows the prayers or Communion.', s.rite === '1' ? 'BCP 482' : 'BCP 499');
    if (s.rite === 'e') push('look', 'Enriching Our Worship 1 has no burial service, so the Prayer Book’s Rite Two prints. Your choices from it apply to Communion.');
    push('look', 'Read this over with your priest and the family before you print it.');
  }
  if (kind === 'wedding') {
    if (!s.wedW.trim() || !s.wedM.trim()) push('fix', 'Add the full names of the couple.', 'BCP 422'); if (d.season === 'lent' || d.season === 'holyweek') push('look', 'This date is in Lent. Many parishes do not hold weddings then, so ask your priest.');
    push('look', 'Church law asks for at least 30 days’ notice, two witnesses, and at least one baptized partner. Your priest can confirm these.', 'Canon I.18');
    if (isTwo(s)) push('look', 'General Convention authorized this service for trial use, for any couple. Your bishop may give directions for it, so ask your priest.', 'Resolutions 2018-B012 and 2024-A116');
    if (isTwo(s) && [s.wedWas, s.wedMas].includes('spouse')) push('look', 'The printed service offers only “her” or “him”. With “spouse”, this bulletin says “them”. Check the wording with the couple and your priest.');
    if (eat && !s.wedChildren) push('look', 'You left out the prayer for children. The service allows prayers to be left out only when there is no Communion, so ask your priest.', isTwo(s) ? '' : 'BCP 429');
    push('ok', eat ? 'The Lord’s Prayer is said at Communion, so it is left out of the marriage prayers.' : 'The Lord’s Prayer opens the marriage prayers, since there is no Communion.', isTwo(s) ? '' : 'BCP 428');
  }
  if (kind === 'baptism') {
    if (!lines(s.bapAdults + '\n' + s.bapInfants).length) push('fix', 'Add the names of those to be baptized.', 'BCP 301');
    if (!['vigil', 'pentecost', 'allsaints', 'ep1'].includes(d.key)) push('look', 'The Prayer Book recommends keeping baptisms, as far as possible, for the Easter Vigil, Pentecost, All Saints, the Baptism of our Lord, or a bishop’s visit.', 'BCP 312');
    push('ok', 'The Baptismal Covenant takes the place of the Nicene Creed.', 'BCP 312'); push('ok', d.key === 'baptism' ? 'The collect and lessons are the ones for baptism.' : 'The collect and lessons are the ones for the day.', 'BCP 300');
    if (s.bapProper && daysFor(s.date).days.length) push('look', 'The lessons for baptism replace the day’s own. The Prayer Book allows this when a bishop is present, or for sufficient reason.', 'BCP 312');
    if (s.bapChrism) push('look', 'Only a bishop consecrates the Chrism.', 'BCP 307'); if (!eat && s.bapPrayers) push('look', 'The Prayers of the People do not print, because there is no Communion.', 'BCP 311');
  }
  if (s.rite === '1' && kind !== 'funeral') push('look', 'The Prayer Book prints this service only in contemporary language. Your Rite One choice applies to the collect and Communion.', 'BCP 14');
}
