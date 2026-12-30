// The Holy Eucharist: Rite Two, Book of Common Prayer (1979), pages 355-409. Public domain text.
// build() turns the form into a list of blocks. The preview, the PDF and the Word file all draw the same blocks.
const T = {
  purity: 'Almighty God, to you all hearts are open, all desires known, and from you no secrets are hid: Cleanse the thoughts of our hearts by the inspiration of your Holy Spirit, that we may perfectly love you, and worthily magnify your holy Name; through Christ our Lord. Amen.',
  gloria: `Glory to God in the highest,
and peace to his people on earth.

Lord God, heavenly King,
almighty God and Father,
we worship you, we give you thanks,
we praise you for your glory.

Lord Jesus Christ, only Son of the Father,
Lord God, Lamb of God,
you take away the sin of the world:
have mercy on us;
you are seated at the right hand of the Father:
receive our prayer.

For you alone are the Holy One,
you alone are the Lord,
you alone are the Most High,
Jesus Christ,
with the Holy Spirit,
in the glory of God the Father. Amen.`,
  trisagion: 'Holy God,\nHoly and Mighty,\nHoly Immortal One,\nHave mercy upon us.',
  creed: `We believe in one God,
the Father, the Almighty,
maker of heaven and earth,
of all that is, seen and unseen.

We believe in one Lord, Jesus Christ,
the only Son of God,
eternally begotten of the Father,
God from God, Light from Light,
true God from true God,
begotten, not made,
of one Being with the Father.
Through him all things were made.
For us and for our salvation
he came down from heaven:
by the power of the Holy Spirit
he became incarnate from the Virgin Mary,
and was made man.
For our sake he was crucified under Pontius Pilate;
he suffered death and was buried.
On the third day he rose again
in accordance with the Scriptures;
he ascended into heaven
and is seated at the right hand of the Father.
He will come again in glory to judge the living and the dead,
and his kingdom will have no end.

We believe in the Holy Spirit, the Lord, the giver of life,
who proceeds from the Father and the Son.
With the Father and the Son he is worshiped and glorified.
He has spoken through the Prophets.
We believe in one holy catholic and apostolic Church.
We acknowledge one baptism for the forgiveness of sins.
We look for the resurrection of the dead,
and the life of the world to come. Amen.`,
  confession: `Most merciful God,
we confess that we have sinned against you
in thought, word, and deed,
by what we have done,
and by what we have left undone.
We have not loved you with our whole heart;
we have not loved our neighbors as ourselves.
We are truly sorry and we humbly repent.
For the sake of your Son Jesus Christ,
have mercy on us and forgive us;
that we may delight in your will,
and walk in your ways,
to the glory of your Name. Amen.`,
  sanctus: `Holy, Holy, Holy Lord, God of power and might,
heaven and earth are full of your glory.
Hosanna in the highest.
Blessed is he who comes in the name of the Lord.
Hosanna in the highest.`,
  lordT: `Our Father, who art in heaven,
hallowed be thy Name,
thy kingdom come,
thy will be done,
on earth as it is in heaven.
Give us this day our daily bread.
And forgive us our trespasses,
as we forgive those who trespass against us.
And lead us not into temptation,
but deliver us from evil.
For thine is the kingdom,
and the power, and the glory,
for ever and ever. Amen.`,
  lordC: `Our Father in heaven,
hallowed be your Name,
your kingdom come,
your will be done,
on earth as in heaven.
Give us today our daily bread.
Forgive us our sins
as we forgive those who sin against us.
Save us from the time of trial,
and deliver us from evil.
For the kingdom, the power,
and the glory are yours,
now and for ever. Amen.`,
  post1: `Eternal God, heavenly Father,
you have graciously accepted us as living members
of your Son our Savior Jesus Christ,
and you have fed us with spiritual food
in the Sacrament of his Body and Blood.
Send us now into the world in peace,
and grant us strength and courage
to love and serve you
with gladness and singleness of heart;
through Christ our Lord. Amen.`,
  post2: `Almighty and everliving God,
we thank you for feeding us with the spiritual food
of the most precious Body and Blood
of your Son our Savior Jesus Christ;
and for assuring us in these holy mysteries
that we are living members of the Body of your Son,
and heirs of your eternal kingdom.
And now, Father, send us out
to do the work you have given us to do,
to love and serve you
as faithful witnesses of Christ our Lord.
To him, to you, and to the Holy Spirit,
be honor and glory, now and for ever. Amen.`,
  mercyVI: `Have mercy upon us, most merciful Father;
in your compassion forgive us our sins,
known and unknown,
things done and left undone;
and so uphold us by your Spirit
that we may live and serve you in newness of life,
to the honor and glory of your Name;
through Jesus Christ our Lord. Amen.`,
};
// Prayers of the People. L = leader, P = people. Forms I, II and V are long litanies, so only the responses are printed.
const SONGKEYS = ['prelude', 'processional', 'sequence', 'offertory', 'fraction', 'communion1', 'communion2', 'closing', 'postlude'];
const L = 'Leader', P = 'People';
const FORMS = {
  I: { page: 383, rows: [[L, 'With all our heart and with all our mind, let us pray to the Lord, saying, “Lord, have mercy.”'], [L, 'After each petition: … let us pray to the Lord.'], [P, 'Lord, have mercy.'], [L, 'At the end: … let us commend ourselves, and one another, and all our life, to Christ our God.'], [P, 'To thee, O Lord our God.']] },
  II: { page: 385, note: 'After each bidding, the People pray in silence, or offer their own prayers aloud.', rows: [[L, 'Pray for the Church.'], [L, 'Pray for justice and peace.'], [L, 'Pray for those in any need or trouble.'], [L, 'Pray that they may find and be found by him.'], [L, 'Pray for those who have died.'], [L, 'Pray that we may have grace to glorify Christ in our own day.']] },
  III: { page: 387, rows: [[L, 'Father, we pray for your holy Catholic Church;'], [P, 'That we all may be one.'], [L, 'Grant that every member of the Church may truly and humbly serve you;'], [P, 'That your Name may be glorified by all people.'], [L, 'We pray for all bishops, priests, and deacons;'], [P, 'That they may be faithful ministers of your Word and Sacraments.'], [L, 'We pray for all who govern and hold authority in the nations of the world;'], [P, 'That there may be justice and peace on the earth.'], [L, 'Give us grace to do your will in all that we undertake;'], [P, 'That our works may find favor in your sight.'], [L, 'Have compassion on those who suffer from any grief or trouble;'], [P, 'That they may be delivered from their distress.'], [L, 'Give to the departed eternal rest;'], [P, 'Let light perpetual shine upon them.'], [L, 'We praise you for your saints who have entered into joy;'], [P, 'May we also come to share in your heavenly kingdom.'], [L, 'Let us pray for our own needs and those of others.']] },
  IV: { page: 388, note: 'Silence is kept after each petition.', rows: [[L, 'Let us pray for the Church and for the world. Grant, Almighty God, that all who confess your Name may be united in your truth, live together in your love, and reveal your glory in the world.'], [L, 'Lord, in your mercy'], [P, 'Hear our prayer.'], [L, 'Guide the people of this land, and of all the nations, in the ways of justice and peace; that we may honor one another and serve the common good. Lord, in your mercy'], [P, 'Hear our prayer.'], [L, 'Give us all a reverence for the earth as your own creation, that we may use its resources rightly in the service of others and to your honor and glory. Lord, in your mercy'], [P, 'Hear our prayer.'], [L, 'Bless all whose lives are closely linked with ours, and grant that we may serve Christ in them, and love one another as he loves us. Lord, in your mercy'], [P, 'Hear our prayer.'], [L, 'Comfort and heal all those who suffer in body, mind, or spirit; give them courage and hope in their troubles, and bring them the joy of your salvation. Lord, in your mercy'], [P, 'Hear our prayer.'], [L, 'We commend to your mercy all who have died, that your will for them may be fulfilled; and we pray that we may share with all your saints in your eternal kingdom. Lord, in your mercy'], [P, 'Hear our prayer.']] },
  V: { page: 389, rows: [[L, 'In peace, let us pray to the Lord, saying, “Lord, have mercy.”'], [L, 'After each petition: … we pray to you, O Lord.'], [P, 'Lord, have mercy.'], [L, 'At the end: … let us commend ourselves, and one another, and all our life to Christ our God.'], [P, 'To you, O Lord our God.']] },
  VI: { page: 392, rows: [[L, 'In peace, we pray to you, Lord God.'], ['', 'Silence'], [L, 'For all people in their daily life and work;'], [P, 'For our families, friends, and neighbors, and for those who are alone.'], [L, 'For this community, the nation, and the world;'], [P, 'For all who work for justice, freedom, and peace.'], [L, 'For the just and proper use of your creation;'], [P, 'For the victims of hunger, fear, injustice, and oppression.'], [L, 'For all who are in danger, sorrow, or any kind of trouble;'], [P, 'For those who minister to the sick, the friendless, and the needy.'], [L, 'For the peace and unity of the Church of God;'], [P, 'For all who proclaim the Gospel, and all who seek the Truth.'], [L, 'For our Presiding Bishop, and our Bishop; and for all bishops and other ministers;'], [P, 'For all who serve God in his Church.'], [L, 'For the special needs and concerns of this congregation.'], ['', 'Silence. The People may add their own petitions.'], [L, 'Hear us, Lord;'], [P, 'For your mercy is great.'], [L, 'We thank you, Lord, for all the blessings of this life.'], ['', 'Silence. The People may add their own thanksgivings.'], [L, 'We will exalt you, O God our King;'], [P, 'And praise your Name for ever and ever.'], [L, 'We pray for all who have died, that they may have a place in your eternal kingdom.'], ['', 'Silence. The People may add their own petitions.'], [L, 'Lord, let your loving-kindness be upon them;'], [P, 'Who put their trust in you.']] },
};
const C = 'Celebrant';
const PRAYERS = {
  A: { page: 361, preface: true, rows: [[C, 'Therefore we proclaim the mystery of faith:'], [P, 'Christ has died.\nChrist is risen.\nChrist will come again.']] },
  B: { page: 367, preface: true, rows: [[C, 'Therefore, according to his command, O Father,'], [P, 'We remember his death,\nWe proclaim his resurrection,\nWe await his coming in glory;']] },
  C: { page: 369, before: [[C, 'God of all power, Ruler of the Universe, you are worthy of glory and praise.'], [P, 'Glory to you for ever and ever.'], [C, '… and this fragile earth, our island home.'], [P, 'By your will they were created and have their being.'], [C, '… and we turned against one another.'], [P, 'Have mercy, Lord, for we are sinners in your sight.'], [C, '… to open for us the way of freedom and peace.'], [P, 'By his blood, he reconciled us.\nBy his wounds, we are healed.']], rows: [[C, 'Remembering now his work of redemption, and offering to you this sacrifice of thanksgiving,'], [P, 'We celebrate his death and resurrection,\nas we await the day of his coming.'], [C, '… that we may worthily serve the world in his name.'], [P, 'Risen Lord, be known to us in the breaking of the Bread.']] },
  D: { page: 372, rows: [[C, '… we praise you and we bless you.'], [P, 'We praise you, we bless you,\nwe give thanks to you,\nand we pray to you, Lord our God.']] },
};

const isLent = d => d.season === 'lent' || d.season === 'holyweek';
// Additional Directions, page 406
function gloriaRule(d) {
  if (d.key === 'maundy') return 'optional'; // not an ordinary weekday of Lent
  if (d.season === 'advent' || isLent(d)) return 'barred';
  if (d.season === 'christmas' || d.season === 'easter') return 'required';
  return 'optional';
}
function praiseChoices(d, s) {
  const all = { gloria: 'Gloria in excelsis', song: 'Another song of praise', kyrie: 'Kyrie (Lord, have mercy)', trisagion: 'Trisagion (Holy God)', ...(s?.rite === '1' ? { both: 'Kyrie and Gloria' } : {}) }, r = gloriaRule(d);
  return Object.entries(all).filter(([k]) => r === 'barred' ? k === 'kyrie' || k === 'trisagion' : r === 'required' ? k === 'gloria' || k === 'song' || k === 'both' : true);
}
const praiseFor = (s, d) => { const c = praiseChoices(d, s).map(x => x[0]); return c.includes(s.praise) ? s.praise : c[0]; };
const niceDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const niceTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
const pick = (list, i) => list && list.length ? list[Math.min(+i || 0, list.length - 1)] : '';
const lines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean);
const paras = t => (t || '').trim().split(/\n\s*\n/).filter(Boolean);

function chosenReadings(s, d) {
  const r = readingsFor(d, s.xmasSet), two = s.track === '2' && r.t2;
  const [ot, ps] = two ? r.t2 : r.t1;
  return { r, first: s.ownFirst || pick(ot, s.altFirst), psalm: s.ownPsalm || pick(ps, s.altPsalm), second: s.ownSecond || pick(r.ep, s.altSecond), gospel: s.ownGospel || pick(r.go, s.altGospel), lists: { first: ot, psalm: ps, second: r.ep, gospel: r.go } };
}

// Images are kept in the form as "id|width|height", one per line. An edited one adds "|printed width|original id|its width|its height|changes"
const picList = x => (x || '').split('\n').map(l => l.split('|')).filter(p => p[0] && +p[1] > 0 && +p[2] > 0).map(([id, w, h, z, oid, ow, oh, changes]) => ({ id, w: +w, h: +h, ...(+z > 0 ? { scale: Math.min(1, +z) } : {}), ...(oid && +ow > 0 && +oh > 0 ? { from: { id: oid, w: +ow, h: +oh, changes: changes || '' } } : {}) }));
const songShows = (s, k, what) => { const v = s[k + 'Show']; return v === what || v === 'both' || v === 'only' && what === 'music'; }; // only: an image in place of the title line
const SIZES = { full: 1, medium: .6, small: .35 };
// Pictures under single announcements. at is the number of the announcement, counted from 0.
const newsPic = (s, i) => s.newsPics.find(x => +x.at === i && picList(x.img).length);
const newsBlocks = s => { const out = []; lines(s.news).forEach((x, i) => { const p = newsPic(s, i), last = out[out.length - 1]; last?.t === 'list' ? last.items.push(x) : out.push({ t: 'list', items: [x] }); if (p) out.push({ t: 'image', ...picList(p.img)[0], size: picList(p.img)[0].scale || SIZES[p.size] || 1, alt: `Picture for: ${x}` }); }); return out; };

// ---- the person's own image sections. Each one replaces a part of the service, or goes before or after it.
const isHead = b => ['section', 'title', 'back'].includes(b.t), cueLine = b => b.t === 'rubric' && /please (stand|be seated|kneel)/i.test(b.x);
// Every part that can be named: its heading, its number among parts of the same name, and the blocks it covers
function partsOf(blocks) {
  const out = [], seen = {}, end = blocks[blocks.length - 1]?.t === 'small' ? blocks.length - 1 : blocks.length; // the credits always stay
  for (let i = 0; i < end; i++) if (blocks[i].t === 'title' || blocks[i].t === 'section') {
    let j = i + 1; while (j < end && !isHead(blocks[j])) j++;
    if (blocks[i].t === 'section' && j === i + 1) continue; // a heading over other parts, such as The Word of God
    const name = blocks[i].l || blocks[i].x, n = seen[name] = (seen[name] || 0) + 1; out.push({ key: `${name}#${n}`, name, n, from: i, to: j, song: blocks[i + 1]?.t === 'song' });
  }
  return out;
}
const shotOn = (s, x) => !x.date || x.date === s.date, shotPart = (parts, x) => parts.find(p => p.key === x.place);
function placeShots(s, blocks) {
  const parts = partsOf(blocks), before = {}, after = {}, swap = {}, put = (o, k, v) => (o[k] ||= []).push(...v);
  for (const x of s.shots) {
    const pics = picList(x.img), p = shotPart(parts, x); if (!shotOn(s, x) || !p || !pics.length) continue;
    const body = [...pics.map(q => ({ t: 'image', ...q, size: q.scale || SIZES[x.size] || 1, alt: x.title.trim() || p.name })), ...(x.credit.trim() ? [{ t: 'small', x: x.credit.trim() }] : [])], own = x.title.trim() ? [{ t: 'title', l: x.title.trim(), r: '' }] : [];
    if (x.act === 'replace') { if (!swap[p.from]) swap[p.from] = { p, bare: !!x.bare, body: [] }; swap[p.from].body.push(...body); } else if (x.act === 'before') put(before, p.from, [...own, ...body]); else put(after, p.from, [...own, ...body]);
  }
  const out = []; let i = 0;
  while (i < blocks.length) {
    const p = parts.find(q => q.from === i); if (!p || !(before[i] || after[i] || swap[i])) { out.push(blocks[i++]); continue; }
    let part = blocks.slice(p.from + 1, p.to), a = 0, z = part.length; while (z > 0 && cueLine(part[z - 1])) z--; while (a < z && cueLine(part[a])) a++;
    if (z === 0 && part.length > 1) a = z = 1; // only cues, as at the Sermon: the first belongs to it, the last to what follows
    const w = swap[i], lead = part.slice(0, a), tail = part.slice(z), mid = w ? w.body : part.slice(a, z);
    out.push(...(before[i] || []), ...(w?.bare ? [] : [blocks[i]]), ...lead, ...mid, ...(after[i] || []), ...tail); i = p.to;
  }
  return out;
}
const build = (s, d) => placeShots(s, buildService(s, d));
// Locations: 0 is the church itself, 1 and up are the others in the order they were added
const siteList = s => s.sites.map((x, i) => ({ at: i + 1, name: (x.name || '').trim(), place: (x.place || '').trim() })).filter(x => x.name || x.place);
const timeList = s => s.times.filter(x => x.time).map(x => ({ time: x.time, at: +x.at || 0, note: (x.note || '').trim(), celebrant: (x.celebrant || '').trim() })).sort((a, b) => a.time.localeCompare(b.time));
const andList = l => l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}`;
const timesAt = (s, at) => andList(timeList(s).filter(x => x.at === at).map(x => niceTime(x.time) + (x.note ? ` (${x.note})` : '')));
const sameHymn = (a, b) => { const x = plain(a), y = plain(b); return x.startsWith(y) || y.startsWith(x) || x.split(' ').slice(0, 3).join(' ') === y.split(' ').slice(0, 3).join(' '); };
// What prints for one lesson: pasted text first, then the built-in translation, or the reference alone
function lessonText(s, cite, body) {
  const tag = BIBLES[s.trans]?.tag ? `, ${BIBLES[s.trans].tag}` : ''; // some publishers ask for the initials after each quotation
  if ((body || '').trim()) return { cite: cite + tag, paras: paras(body), from: 'pasted' };
  if (s.trans === 'nrsv' && s.fullText && s.siteText[cite]) { const x = LectPage.shown(s.siteText[cite], s.longer); return { cite: x.cite + tag, paras: x.paras, from: 'site' }; } // fetched from The Lectionary Page
  if (!s.fullText || !BIBLES[s.trans]?.own) return { cite, paras: null };
  if (OWN.some(k => s[k] === cite) && !TEXT[s.trans]?.full) return { cite, paras: null }; // a lesson the user chose needs the complete Bible
  const fill = TEXT[s.trans] && !canRead(cite, s.trans) && canRead(cite, 'kjv'), p = passage(cite, fill ? 'kjv' : s.trans, s.longer);
  return p ? { cite: readCite(cite, s.longer) + (fill ? '' : tag), paras: p, from: fill ? 'kjv-fill' : s.trans } : { cite, paras: null };
}
const OWN = ['ownFirst', 'ownPsalm', 'ownSecond', 'ownGospel'];
function printedLessons(s, d) {
  if (officeOf(s, d) || d.occasion) { const R = chosenReadings(s, d); return [...(d.occasion ? occasionLessons : officeLessons)(s, d).map(x => [x[1], x[2]]), ...(/^(Psalm|Cant)/.test(R.psalm) ? [] : [[R.psalm, s.psalmText]])].map(([c, b]) => lessonText(s, c, b)).filter(x => x.paras); }
  const R = chosenReadings(s, d), L = [...(R.first ? [[R.first, s.firstText]] : []), ...(d.key === 'vigil' ? vigilPicks(s).map(x => [x[2], '']) : []), [R.second, s.secondText], [R.gospel, s.gospelText]];
  if (d.key === 'palm') L.push([READINGS[d.year].palms.go[0], s.palmText]); if (!/^(Psalm|Cant)/.test(R.psalm)) L.push([R.psalm, s.psalmText]);
  return L.map(([c, b]) => lessonText(s, c, b)).filter(x => x.paras);
}

// The words that differ between Rite One and Rite Two, with their Prayer Book pages
const RITES = {
  2: { name: 'Rite Two', reply: 'And also with you.', lent: ['Bless the Lord who forgives all our sins;', 'His mercy endures for ever.'], gospel: ['Glory to you, Lord Christ.', 'Praise to you, Lord Christ.'], hearts: ['Lift up your hearts.', 'We lift them to the Lord.'], thanks: ['Let us give thanks to the Lord our God.', 'It is right to give him thanks and praise.'],
    kyrie: ['Lord, have mercy.', 'Christ, have mercy.', 'Lord, have mercy.'], pg: { open: 355, praise: 356, creed: 358, confess: 360, peace: 360, offer: 361, lord: 364, bread: 364, bless: 366, go: 366 } },
  e: { name: 'Enriching Our Worship 1' },
  1: { name: 'Rite One', reply: 'And with thy spirit.', lent: ['Bless the Lord who forgiveth all our sins.', 'His mercy endureth for ever.'], gospel: ['Glory be to thee, O Lord.', 'Praise be to thee, O Christ.'], hearts: ['Lift up your hearts.', 'We lift them up unto the Lord.'], thanks: ['Let us give thanks unto our Lord God.', 'It is meet and right so to do.'],
    kyrie: ['Lord, have mercy upon us.', 'Christ, have mercy upon us.', 'Lord, have mercy upon us.'], pg: { open: 323, praise: 324, creed: 326, confess: 331, peace: 332, offer: 333, lord: 336, bread: 337, bless: 339, go: 339 } },
};
// Lessons at the Easter Vigil, Prayer Book page 893, with the collects of pages 288 to 291
const VLESSONS = [
  ['creation', 'The Story of Creation', 'Genesis 1:1—2:4a', 'Psalm 136:1-9, 23-26', 'creation'], ['flood', 'The Flood', 'Genesis 7:1-5, 11-18; 8:6-18; 9:8-13', 'Psalm 46', 'flood'],
  ['isaac', 'Abraham’s Sacrifice of Isaac', 'Genesis 22:1-18', 'Psalm 16', 'isaac'], ['sea', 'Israel’s Deliverance at the Red Sea', 'Exodus 14:10-31; 15:20-21', 'Canticle 8', 'sea'],
  ['salvation', 'Salvation Offered Freely to All', 'Isaiah 55:1-11', 'Canticle 9', 'salvation'], ['baruch', 'Learn Wisdom and Live', 'Baruch 3:9-15, 32—4:4', 'Psalm 19', 'presence'], ['proverbs', 'Learn Wisdom and Live', 'Proverbs 8:1-8, 19-21; 9:4b-6', 'Psalm 19', 'presence'],
  ['heart', 'A New Heart and a New Spirit', 'Ezekiel 36:24-28', 'Psalms 42 and 43', 'heart'], ['bones', 'The Valley of Dry Bones', 'Ezekiel 37:1-14', 'Psalm 143', 'bones'], ['gather', 'The Gathering of God’s People', 'Zephaniah 3:14-20', 'Psalm 98', 'gather'],
];
const vigilPicks = s => VLESSONS.filter(x => s.vigil.split(',').includes(x[0]));
const ANTHEMS = [
  { name: 'We glory in your cross, O Lord', rows: [['', 'We glory in your cross, O Lord,', 'and praise and glorify your holy resurrection;\nfor by virtue of your cross\njoy has come to the whole world.'], ['', 'May God be merciful to us and bless us,\nshow us the light of his countenance, and come to us.', 'Let your ways be known upon earth,\nyour saving health among all nations.'], ['', 'Let the peoples praise you, O God;\nlet all the peoples praise you.', 'We glory in your cross, O Lord,\nand praise and glorify your holy resurrection;\nfor by virtue of your cross\njoy has come to the whole world.']] },
  { name: 'We adore you, O Christ, and we bless you', rows: [['', 'We adore you, O Christ, and we bless you,', 'because by your holy cross you have redeemed the world.'], ['', 'If we have died with him, we shall also live with him;\nif we endure, we shall also reign with him.', 'We adore you, O Christ, and we bless you,\nbecause by your holy cross you have redeemed the world.']] },
  { name: 'O Savior of the world', rows: [['', 'O Savior of the world,\nwho by thy cross and precious blood hast redeemed us:', 'Save us and help us, we humbly beseech thee, O Lord.']] },
];
const hasCreed = d => !['ash', 'maundy', 'goodfriday', 'holysat', 'vigil'].includes(d.key);

function buildService(s, d) {
  s = occasionView(s, d);
  const b = [], add = (t, o) => b.push({ t, ...o });
  const title = (l, r) => add('title', { l, r: r ? (typeof r === 'number' ? `BCP ${r}` : r) : '' });
  const rub = x => add('rubric', { x }), rows = x => add('rows', { rows: x }), say = x => add('people', { x }), text = x => add('text', { x }), section = x => add('section', { x });
  const off = officeOf(s, d), E1 = eowFor(s); // E1: the Enriching Our Worship texts, when that rite is chosen and its book has been added
  const one = s.rite === '1', W = RITES[one ? 1 : 2], pg = W.pg, lent = isLent(d), eas = d.season === 'easter', key = d.key, palm = key === 'palm', day = DAYS[key], R = chosenReadings(s, d);
  const song = (id, label) => {
    const name = (s[id] || '').trim(); if (!name) return false;
    title(label, s[id + 'Src']); if (s[id + 'Show'] !== 'only' || !picList(s[id + 'Img']).length) add('song', { x: name });
    if (songShows(s, id, 'music')) picList(s[id + 'Img']).forEach(p => add('image', { ...p, size: p.scale || 1, alt: `Sheet music for ${name}` }));
    if (songShows(s, id, 'words') && (s[id + 'Words'] || '').trim()) add('words', { x: s[id + 'Words'].trim() });
    if (s[id + 'Show'] !== 'title' && (s[id + 'Credit'] || '').trim()) add('small', { x: s[id + 'Credit'].trim() });
    return true;
  };
  const stand = 'Please stand as you are able.', greet = E1 ? [[C, E1.greet[0]], [P, E1.greet[1]]] : [[C, 'The Lord be with you.'], [P, W.reply]];
  const news = () => { if (lines(s.news).length) { title('Announcements'); b.push(...newsBlocks(s)); } };
  const lesson = (cite, body) => (lessonText(s, cite, body).paras || []).forEach(text);
  const reading = (label, cite, body) => { title(label, lessonText(s, cite, body).cite); lesson(cite, body); rows([['Reader', E1 ? byIndex(E1.reader, s.ewReader) : 'The Word of the Lord.'], [P, 'Thanks be to God.']]); };
  const psalm = (cite, pasted, label) => {
    const own150 = /^(Psalm|Cant)/.test(cite), sung = own150 && !pasted.trim() && s.psalmFull ? olderPsalm(s, d, cite) || psalmVerses(cite, s.longer) : null, canticle = own150 ? null : lessonText(s, cite, pasted), cant = /^Cant/.test(cite) && TEXT.psalter?.get(cite);
    title(label || (own150 && !cant ? 'The Psalm' : 'The Canticle'), (sung ? readCite(cite, s.longer) : canticle ? canticle.cite : cite) + (cant ? `, ${cant.title.split(' |')[0]}` : ''));
    rub((sung ? s.psalmHow.replace('read the even verses', 'read the verses in bold').replace('after the asterisk', 'after the asterisk, in bold') : s.psalmHow) + (pasted.trim() || sung || canticle?.paras ? '' : /^Psalm/.test(cite) ? ' The Psalms begin on page 585 of the Prayer Book.' : cant || /^Cant/.test(cite) ? ` The Canticles begin on page ${parseInt(cite.slice(9)) < 8 ? 47 : 85} of the Prayer Book.` : ''));
    if (pasted.trim()) say(pasted.trim());
    else if (sung) add('verses', { items: psalmLines(sung, s.psalmHow) });
    else if (canticle?.paras) canticle.paras.forEach(/choir/.test(s.psalmHow) ? text : say);
  };
  const dayCollect = () => { title('The Collect of the Day', one ? day.tradPage : day.page); text(pick(one ? day.trad : day.collects, s.altCollect).replace('[this day]', 'this day')); };
  const collectOfDay = () => { if (E1 && altCollects(d) && E1.collects[+s.ewCollect - 1]) { title('The Collect', EP('51-52')); rows([...greet, [C, 'Let us pray.']]); text(E1.collects[+s.ewCollect - 1]); return; } title('The Collect of the Day', one ? day.tradPage : day.page); rows([...greet, [C, 'Let us pray.']]); text(pick(one ? day.trad : day.collects, s.altCollect).replace('[this day]', 'this day')); };
  const praise = () => {
    const pz = praiseFor(s, d), set = s.praiseSrc || (key === 'vigil' ? 294 : pg.praise);
    if (pz === 'kyrie' || pz === 'both') { title('Kyrie', pz === 'both' ? pg.praise : set); rows([[C, W.kyrie[0]], [P, W.kyrie[1]], [C, W.kyrie[2]]]); }
    if (pz === 'trisagion') { title('Trisagion', set); say(one ? R1.trisagion : T.trisagion); }
    if (pz === 'gloria' || pz === 'both') { title('Gloria in excelsis', set); say(one ? R1.gloria : T.gloria); }
    if (pz === 'song') { title('Song of Praise', s.praiseSrc); add('song', { x: s.praiseSong || 'Song title to be added' }); }
  };
  const gospel = () => {
    const W = one && d.occasion !== 'wedding' && d.occasion !== 'baptism' ? RITES[1] : RITES[2];
    const ev = R.gospel.split(' ')[0], passion = palm || key === 'goodfriday';
    title(passion ? 'The Passion Gospel' : 'The Holy Gospel', lessonText(s, R.gospel, s.gospelText).cite);
    if (passion) rows([['Deacon', `The Passion of our Lord Jesus Christ according to ${ev}.`]]);
    else rows([['Deacon', `${E1 ? E1.gospel : 'The Holy Gospel of our Lord Jesus Christ'} according to ${ev}.`], [P, W.gospel[0]]]);
    lesson(R.gospel, s.gospelText);
    if (passion) rub('The customary responses before and after the Gospel are left out.');
    else rows([['Deacon', 'The Gospel of the Lord.'], [P, W.gospel[1]]]);
  };
  const confession = () => {
    title('The Confession of Sin', E1 ? EP(56) : pg.confess);
    rows([['Deacon', E1 ? E1.bid : one ? 'Let us humbly confess our sins unto Almighty God.' : 'Let us confess our sins against God and our neighbor.']]); rub('Silence may be kept.'); say(E1 ? E1.confession : one ? R1[s.conf1] : T.confession);
    rub('The Priest gives the absolution, and the People answer Amen.');
  };
  const lordsPrayer = () => {
    title('The Lord’s Prayer', pg.lord); const trad = one || s.lord === 'T';
    rows([[C, one ? 'And now, as our Savior Christ hath taught us, we are bold to say,' : trad ? 'And now, as our Savior Christ has taught us, we are bold to say,' : 'As our Savior Christ has taught us, we now pray,']]);
    say(trad ? T.lordT : T.lordC);
  };
  const receive = () => {
    rows([[C, 'The Gifts of God for the People of God.' + (s.takeThem ? ' Take them in remembrance that Christ died for you, and feed on him in your hearts by faith, with thanksgiving.' : '')]]);
    title('The Communion'); paras(s.invite).forEach(text); song('communion1', 'Communion Music'); song('communion2', 'Communion Music');
  };
  const finish = () => {
    const sites = siteList(s), where = x => [niceTime(x.time), x.at ? (y => y && (y.name || y.place))(sites.find(y => y.at === x.at)) : ''].filter(Boolean).join(', ');
    const lead = off ? O : 'Celebrant', serve = [[lead, s.celebrant], ...timeList(s).filter(x => x.celebrant).map(x => [lead, `${x.celebrant} (${where(x)})`]), ['Preacher', s.preacher], ['Deacon', s.deacon], ['Lectors', s.lectors], ['Prayers', s.intercessor], ['Music', s.musician], ['Also serving', s.others]].filter(x => (x[1] || '').trim());
    if (serve.length) { section('Serving today'); add('table', { rows: serve }); }
    if (s.newsAt === 'end' && lines(s.news).length) { add('back'); section({ funeral: 'Notes from the Family', wedding: 'Notes from the Couple' }[d.occasion] || 'Announcements'); b.push(...newsBlocks(s)); }
    if (lines(s.contact).length) { section(s.church || 'Contact'); lines(s.contact).forEach(x => add('center', { x })); }
    const cr = [`Liturgy and collects from The Book of Common Prayer (1979), which is in the public domain.${d.key === 'wedding2' ? ` ${isCivil(s) ? 'The Blessing of a Civil Marriage II' : 'The Celebration and Blessing of a Marriage II'} is authorized for trial use by the General Convention of the Episcopal Church.` : ''}`], used = printedLessons(s, d), fill = used.filter(x => x.from === 'kjv-fill');
    if (used.length > fill.length && s.bible.trim()) cr.push(s.bible.trim());
    if (fill.length) cr.push(`${fill.map(x => x.cite).join(' and ')} is from the King James Version, because the ${BIBLES[s.trans].name} used here has no Apocrypha.`);
    if (used.some(x => x.from === 'site')) cr.push('Lessons as printed at The Lectionary Page (lectionarypage.net).');
    if (E1) cr.push('Texts marked EOW 1 are from Enriching Our Worship 1, copyright © 1998 by The Church Pension Fund, and are printed here for this congregation’s own use.');
    if (s.license.trim()) cr.push(s.license.trim());
    add('small', { x: cr.join(' ') });
    return b;
  };

  // Pieces that funerals, weddings and baptisms share with the Eucharist
  const acclaim = page => {
      title('The Opening Acclamation', page || (E1 ? EP(50) : pg.open));
      if (E1) { const a = E1.acclaim, x = eas ? a.easter : lent ? a.lent : d.season === 'advent' ? a.advent : byIndex(a.any, s.ewOpen); rows([[C, x[0]], [P, x[1]]]); }
      else if (eas) rows([[C, 'Alleluia. Christ is risen.'], [P, 'The Lord is risen indeed. Alleluia.']]);
      else if (lent) rows([[C, W.lent[0]], [P, W.lent[1]]]);
      else rows([[C, 'Blessed be God: Father, Son, and Holy Spirit.'], [P, 'And blessed be his kingdom, now and for ever. Amen.']]);
  };
  const peoplePrayers = () => {
    const own = s.form === 'own', whole = s.form === 'whole', F = FORMS[s.form];
    if (!hasCreed(d) || palm && s.palmShort) rub(key === 'maundy' && s.washing ? stand : 'After the sermon, please stand as you are able.'); // the Creed has already brought everyone to their feet on other days
    title('The Prayers of the People', own ? '' : whole ? 328 : `Form ${s.form}, BCP ${F.page}`);
    if (own) paras(s.ownPrayers).forEach(p => { const m = p.match(/^People:\s*(.*)$/s); m ? rows([[P, m[1]]]) : text(p); });
    else if (whole) { rows([[L, R1.bidding]]); R1.whole.forEach(text); }
    else { if (F.note) rub(F.note); rows(F.rows); }
    if (s.form === 'VI' && s.viConfession) { rows([[L, 'We pray to you also for the forgiveness of our sins.']]); rub('Silence may be kept.'); say(T.mercyVI); }
    const names = [['For the Church', s.prayChurch], ['For those in need', s.praySick], ['For those who have died', s.prayDead]].filter(x => (x[1] || '').trim());
    if (names.length) add('names', { rows: names });
    if (!whole) rub(s.form === 'VI' && s.viConfession ? 'The Celebrant concludes with an absolution or a suitable Collect.' : 'The Celebrant adds a concluding Collect.');
    if (showConfession(s, d)) confession();
  };
  const peace = () => {
  title('The Peace', E1 ? EP(56) : pg.peace); rub('All stand.');
  rows(E1 ? [[C, E1.peace[0]], [P, E1.peace[1]]] : [[C, 'The peace of the Lord be always with you.'], [P, W.reply]]);
  rub('The Ministers and People may greet one another in the name of the Lord.');
  if (s.newsAt === 'offertory') { rub('Please be seated.'); news(); }
  };
  const holyCommunion = (o = {}) => { // o: the preface, and the postcommunion prayer with its page, when the service has its own
    const preface = o.preface || day.preface;
    section('The Holy Communion');
    title('The Offertory', pg.offer); if (s.giving.trim()) text(s.giving.trim());
    song('offertory', 'Offertory Music');
    rub('The People stand while the offerings are presented and placed on the Altar.');
    if (E1) eowThanksgiving(s, d, { title, rub, rows, say, text, preface: o.preface });
    else {
    const E = one ? { page: s.prayer1 === 'II' ? 340 : 333, preface: true } : PRAYERS[s.prayer];
    title('The Great Thanksgiving', `Eucharistic Prayer ${one ? s.prayer1 : s.prayer}, BCP ${E.page}`);
    rows([...greet, [C, W.hearts[0]], [P, W.hearts[1]], [C, W.thanks[0]], [P, W.thanks[1]]]);
    if (E.before) rows(E.before);
    else if (E.preface && preface) rub(`The Celebrant continues with the Preface of ${pick(preface.split(', or of '), s.altPreface)}.`);
    else rub('The Celebrant continues.');
    title('Sanctus', s.sanctusSrc); say(one ? R1.sanctus + (s.benedictus ? '\n\n' + R1.benedictus : '') : T.sanctus);
    rub('The People stand or kneel. The Celebrant continues the prayer.');
    if (E.rows) rows(E.rows); rub('At the end of the prayer, all say with a full voice:'); say('Amen.');
    }
    lordsPrayer();
    const fr = E1 && E1.fraction[+s.ewFraction - 1];
    title('The Breaking of the Bread', fr ? EP(69) : pg.bread); rub('The Celebrant breaks the consecrated Bread. A period of silence is kept.');
    const al = !lent && (eas || s.fractionAl);
    if (fr) say(fr); else rows([[C, (al ? 'Alleluia. ' : '') + 'Christ our Passover is sacrificed for us;'], [P, 'Therefore let us keep the feast.' + (al ? ' Alleluia.' : '')]]);
    if (key !== 'maundy' || !s.washing) song('fraction', 'Fraction Anthem');
    if (one && s.agnus) { title('Agnus Dei', 337); say(R1.agnus); }
    if (one && s.humble) { title('The Prayer of Humble Access', 337); say(R1.humble); }
    receive();
    if (o.post) { title('The Postcommunion Prayer', o.page); rub('Please stand or kneel.'); rows([[C, 'Let us pray.']]); say(o.post); return; }
    title('The Postcommunion Prayer', E1 ? EP(s.ewPost === '1' ? 70 : 69) : one ? 339 : s.post === '1' ? 365 : 366); rub('Please stand or kneel.'); rows([[C, 'Let us pray.']]); say(E1 ? byIndex(E1.post, s.ewPost) : one ? R1.post : s.post === '1' ? T.post1 : T.post2);
  };
  const dismissal = () => { title('The Dismissal', pg.go); const al = eas && s.dismissAl ? ' Alleluia, alleluia.' : ''; rows([['Deacon', DISMISS[s.dismiss] + al], [P, 'Thanks be to God.' + al]]); };
  const kit = { title, rub, rows, say, text, section, song, add, psalm, reading, gospel, greet, acclaim, peoplePrayers, peace, dismissal, communion: holyCommunion, R };

  const service = off ? `${off === 'mp' ? 'Morning' : 'Evening'} Prayer: ${E1 ? RITES.e.name : W.name}` : { ash: 'The Proper Liturgy for Ash Wednesday', goodfriday: 'The Good Friday Liturgy', holysat: 'The Liturgy of the Word for Holy Saturday', vigil: `The Great Vigil of Easter with the Holy Eucharist: ${W.name}` }[key] || `The Holy Eucharist: ${E1 ? RITES.e.name : W.name}`;
  add('cover', { church: s.church, place: s.place, logo: s.head === 'name' ? undefined : picList(s.logoImg)[0], named: s.head !== 'logo' || !picList(s.logoImg).length, mainWhen: timesAt(s, 0),
    clergy: [[s.bishop, 'Bishop'], [s.priest, s.priestTitle.trim() || 'Priest']].filter(x => x[0].trim()).map(([a, b]) => `${a.trim()}, ${b}`), cross: s.cross, pic: s.cross === 'own' ? picList(s.crossImg)[0] : undefined, sites: siteList(s).map(x => ({ ...x, when: timesAt(s, x.at) })), day: d.title, sub: d.proper ? `Proper ${d.proper}, Year ${d.year}` : `Year ${d.year}`, when: niceDate(s.date), rite: service, design: designFor(s, d), line: designLine(s, d), welcome: paras(s.welcome), ...occasionCover(s, d) });
  add('note', { x: `Page numbers marked BCP refer to The Book of Common Prayer${E1 ? ', and pages marked EOW 1 to Enriching Our Worship 1' : ''}. Words in bold are said or sung by everyone. Stand, sit or kneel as you are able.` });
  if (s.newsAt === 'start') news();

  if (off) { officeBlocks(s, d, { title, rub, rows, say, text, section, song, add, news, psalm, lesson, dayCollect, R }); return finish(); }
  if (d.occasion || key === 'holysat') { occasionBlocks(s, d, kit); return finish(); }

  // Good Friday, pages 276 to 282: no opening hymn, no Eucharist, no blessing or dismissal
  if (key === 'goodfriday') {
    section('The Liturgy of the Word'); rub('The ministers enter in silence. All then kneel for silent prayer.');
    title('The Collect of the Day', one ? day.tradPage : day.page); rub(stand);
    rows([[C, 'Blessed be our God,'], [P, 'For ever and ever. Amen.'], [C, 'Let us pray.']]); text((one ? day.trad : day.collects)[0]); rub('Please be seated.');
    reading('The First Lesson', R.first, s.firstText); psalm(R.psalm, s.psalmText); reading('The Second Lesson', R.second, s.secondText);
    song('sequence', 'Sequence Hymn');
    rub('The congregation may be seated for the first part of the Passion, and stands when the arrival at Golgotha is mentioned.'); gospel();
    title('The Sermon', s.preacher); rub('Please be seated for the sermon.'); song('processional', 'Hymn after the Sermon');
    section('The Solemn Collects'); rub('All stand. The People may be directed to stand or kneel.'); title('The Bidding', 277);
    if (s.leaderText) GOODFRI.bid.forEach(text);
    GOODFRI.solemn.forEach((c, i) => {
      title(`For ${c.name}`, [278, 278, 279, 279, 280][i]); text(c.bid);
      if (s.leaderText && c.petitions.length) { add('list', { items: c.petitions }); text(c.that); }
      rub('Silence'); if (s.leaderText) text(c.collect); else rub('The Celebrant says the Collect, and the People answer Amen.');
    });
    if (s.cross2) {
      section('Devotions before the Cross'); rub('A wooden cross may be brought into the church and placed in the sight of the people.');
      const a = ANTHEMS[s.anthem]; title(a.name, [281, 281, 282][s.anthem]); a.rows.forEach(([, x, y]) => { text(x); say(y); });
    }
    song('closing', 'Hymn of the Cross') || (s.cross2 && rub('A hymn on the glory of the cross is sung, such as “Sing, my tongue, the glorious battle” (Hymnal 1982, 165 or 166).'));
    if (s.reserved) { section('Communion from the Reserved Sacrament'); confession(); lordsPrayer(); title('The Communion'); paras(s.invite).forEach(text); song('communion1', 'Communion Music'); song('communion2', 'Communion Music'); }
    else lordsPrayer();
    title('The Final Prayer', 282); text(GOODFRI.final); rub('No blessing or dismissal is added. All leave in silence.');
    return finish();
  }

  // How each service begins
  if (key !== 'vigil') song('prelude', 'Prelude');
  if (palm) {
    section('The Liturgy of the Palms'); rub(stand);
    rows([[C, 'Blessed is the King who comes in the name of the Lord:'], [P, 'Peace in heaven and glory in the highest.']]);
    title('The Collect', 270); rub('The Celebrant prays, and the People answer Amen.');
    const pc = READINGS[d.year].palms.go[0]; title('The Gospel of the Palms', lessonText(s, pc, s.palmText).cite); lesson(pc, s.palmText);
    title('The Blessing of the Palms', 271);
    rows([[C, 'The Lord be with you.'], [P, 'And also with you.'], [C, 'Let us give thanks to the Lord our God.'], [P, 'It is right to give him thanks and praise.']]);
    rub('The Celebrant blesses the branches.');
    rows([[C, 'Blessed is he who comes in the name of the Lord.'], [P, 'Hosanna in the highest.']]);
    title('The Procession', 271);
    rows([['Deacon', 'Let us go forth in peace;'], [P, 'In the name of Christ. Amen.']]);
    song('processional', 'Procession Hymn') || rub('Hymns or psalms are sung in procession, such as Psalm 118:19-29.');
    section('At the Eucharist');
  } else if (key === 'vigil') {
    section('The Lighting of the Paschal Candle'); rub('In the darkness, fire is kindled.');
    title('The Kindling of the Fire', 285); if (s.leaderText) { text(VIGIL.address); rows([[C, 'Let us pray.']]); text(VIGIL.fire); } else rub('The Celebrant addresses the People and blesses the fire, and the People answer Amen.');
    title('The Procession of the Candle', 285); rub('The Deacon leads the procession, pausing three times. The People’s candles are lighted from the Paschal Candle.');
    rows([['Deacon', 'The light of Christ.'], [P, 'Thanks be to God.']]);
    title('The Exsultet', 286);
    if (s.exsultet) VIGIL.exsultet.forEach(text); else rub('The Deacon sings the Exsultet, which begins, “Rejoice now, heavenly hosts and choirs of angels.”');
    rows([['Deacon', 'The Lord be with you.'], [P, 'And also with you.'], ['Deacon', 'Let us give thanks to the Lord our God.'], [P, 'It is right to give him thanks and praise.']]);
    if (s.exsultet) VIGIL.exsultet2.forEach(text); else rub('The Deacon continues, and the People answer Amen.');
    section('The Liturgy of the Word'); if (s.leaderText) rows([[C, VIGIL.word]]); rub('Please be seated.');
    for (const [, name, cite, ps, col] of vigilPicks(s)) {
      reading(name, cite, ''); psalm(ps, ''); rows([[C, 'Let us pray.']]); rub('Silence');
      if (s.leaderText) text(VIGIL.collects[col]); else rub('The Celebrant says the Collect, and the People answer Amen.');
    }
    if (s.baptism || s.service === 'baptism') { baptismBlocks(s, d, kit); }
    else { section('The Renewal of Baptismal Vows'); rub(stand); title('The Renewal of Vows', 292); if (s.leaderText) rows([[C, VIGIL.vows]]); rows(VIGIL.renewal); if (s.leaderText) rows([[C, VIGIL.seal]]); else rub('The Celebrant concludes with a prayer, and the People answer Amen.'); }
    section('At the Eucharist'); rub('The candles at the Altar are lighted from the Paschal Candle. Please stand as you are able.');
    song('processional', 'Hymn'); rows([[C, 'Alleluia. Christ is risen.'], [P, 'The Lord is risen indeed. Alleluia.']]); praise();
  } else {
    section('The Word of God'); rub(stand); song('processional', 'Processional Hymn');
    if (key !== 'ash') {
      acclaim();
      if (s.purity) { title('The Collect for Purity', pg.open); text(one ? R1.purity : T.purity); }
      if (one && s.law) { title('The Summary of the Law', 324); text(R1.law); }
      praise();
    }
  }
  collectOfDay(); rub('Please be seated.');
  if (key === 'vigil') { reading('The Epistle', R.second, s.secondText); rub('Please stand as you are able. “Alleluia” may be sung and repeated.'); psalm(R.psalm, s.psalmText); }
  else {
    reading('The First Lesson', R.first, s.firstText); psalm(R.psalm, s.psalmText); reading('The Second Lesson', R.second, s.secondText);
    rub(palm ? 'The congregation may be seated for the first part of the Passion, and stands when the arrival at Golgotha is mentioned.' : stand);
  }
  song('sequence', 'Sequence Hymn'); gospel();
  title('The Sermon', s.preacher); rub('Please be seated for the sermon.');

  if (key === 'ash') {
    section('The Observance of a Holy Lent'); rub('All stand. The Celebrant invites the People to the observance of a holy Lent.');
    title('The Invitation', 264); if (s.leaderText) ASH.invite.forEach(text); rub('Silence is kept for a time, all kneeling.');
    if (s.ashes) { title('The Imposition of Ashes', 265); if (s.leaderText) text(ASH.ashes); else rub('The Celebrant prays over the ashes, and the People answer Amen.'); rub('The ashes are imposed with these words:'); rows([['Minister', ASH.words]]); }
    psalm('Psalm 51:1-18', '', 'Psalm 51'); title('The Litany of Penitence', 267); rub('All kneel. The Celebrant and People say together:'); say(ASH.open);
    rub('The Celebrant continues.'); rows(ASH.litany.map((x, i) => [i % 2 ? P : C, x]));
    rub('The Bishop or Priest stands and gives the absolution, and the People answer Amen.');
  }
  if (key === 'maundy' && s.washing) { title('The Washing of Feet', 274); rub('These or other anthems may be sung or said during the washing of feet.'); song('fraction', 'Anthem'); [0, 1, 2, 1, 3].forEach(i => text(MAUNDY.wash[i])); }
  if (hasCreed(d) && !(palm && s.palmShort)) { rub('After the sermon, please stand as you are able.'); title('The Nicene Creed', E1 ? EP(53) : one && s.creed1 === 'trad' ? 327 : pg.creed); say(E1 ? E1.nicene : one && s.creed1 === 'trad' ? R1.creed : T.creed); }

  // Prayers of the People, page 383. The Litany of Penitence takes their place on Ash Wednesday.
  if (key !== 'ash') {
    peoplePrayers();
  }
  peace();

  if (key !== 'ash' || s.communion) {
    holyCommunion();
  }
  const strip = key === 'maundy' && s.strip;
  if (s.blessing && !strip && E1?.blessings[+s.ewBless - 1]) { title('The Blessing', EP('70-71')); text(E1.blessings[+s.ewBless - 1]); }
  else if (s.blessing && !strip) { title('The Blessing', pg.bless); rub('The Bishop when present, or the Priest, blesses the People, and they answer Amen.'); }
  song('closing', 'Closing Hymn');
  if (strip) { title('The Stripping of the Altar'); rub('The Altar is stripped, and all leave in silence.'); }
  else {
    title('The Dismissal', pg.go);
    const a2 = eas && s.dismissAl ? (x => x.replace(/\.$/, '. Alleluia, alleluia.')) : x => x;
    rows([['Deacon', a2(DISMISS[s.dismiss])], [P, a2('Thanks be to God.')]]);
    song('postlude', 'Postlude');
  }
  return finish();
}
const DISMISS = ['Let us go forth in the name of Christ.', 'Go in peace to love and serve the Lord.', 'Let us go forth into the world, rejoicing in the power of the Spirit.', 'Let us bless the Lord.'];
const showConfession = (s, d) => s.confess && !d.occasion && d.key !== 'holysat' && d.key !== 'ash' && d.key !== 'goodfriday' && !(s.form === 'VI' && s.viConfession) && !(d.key === 'palm' && s.palmShort);

// Checks. level: fix = breaks a Prayer Book direction or leaves a hole, look = needs a person's judgment, ok = handled
function check(s, d) {
  s = occasionView(s, d);
  const out = [], push = (level, x, ref) => out.push({ level, x, ref: ref || '' }), lent = isLent(d);
  const songs = officeOf(s, d) ? OFFICESONGS : occasionSongs(s, d) || SONGKEYS, special = d.occasion || d.key === 'holysat'; // special: these have checks of their own in occasion.js
  for (const [k, n] of [['church', 'the church name'], ['celebrant', officeOf(s, d) ? 'the officiant' : 'the celebrant'], ...(officeOf(s, d) && sermonAt(s) === 'none' || d.key === 'holysat' || ownDay(s) ? [] : [['preacher', 'the preacher']])]) if (!(s[k] || '').trim()) push('fix', `Add ${n}.`);
  const off = officeOf(s, d), eats = !off && !['goodfriday', 'holysat'].includes(d.key) && (d.key !== 'ash' || s.communion) && takesCommunion(s, d), sings = !off && !special && !['ash', 'goodfriday'].includes(d.key); officeChecks(s, d, push); occasionChecks(s, d, push);
  if (sings && praiseFor(s, d) === 'song' && !s.praiseSong.trim()) push('fix', 'Add the title of the song of praise.');
  if (!off && s.form === 'own' && usesForms(s, d)) {
    if (!s.ownPrayers.trim()) push('fix', 'Add your own Prayers of the People, or pick a form.', 'BCP 383');
    else push('look', 'Your own prayers must cover the Church, its members and mission; the nation and all in authority; the welfare of the world; the local community; those who suffer; and the departed.', 'BCP 383');
  }
  if ((eats || !off && d.key === 'goodfriday' && s.reserved) && !/bapti[sz]/i.test(s.invite)) push('look', 'The Communion invitation does not mention baptism. Church law limits Communion to the baptized, so ask your priest about the wording.', 'Canon I.17.7');
  if (lent && d.occasion !== 'funeral') for (const k of songs) if (/allelu|hallelu/i.test((s[k] || '') + (s[k + 'Words'] || ''))) push('look', `“${s[k]}” has an Alleluia. By custom churches do not sing it in Lent.`);
  const shown = k => (s[k] || '').trim() && (songShows(s, k, 'words') && (s[k + 'Words'] || '').trim() || songShows(s, k, 'music') && picList(s[k + 'Img']).length);
  for (const k of songs) if (shown(k) && !(s[k + 'Credit'] || '').trim()) push('fix', `Add a credit or “public domain” under the words or music of “${s[k] || 'the untitled song'}”.`);
  for (const k of songs) if (((s[k + 'Words'] || '').trim() || s[k + 'Img']) && !(s[k] || '').trim()) push('fix', 'Some song words or music have no title, so they will not print.');
  if (songs.some(k => shown(k) && !/public domain/i.test(s[k + 'Credit'] || '')) && !s.license.trim()) push('fix', 'Add your music license number, since words or music are printed that are not marked public domain.');
  if (printedLessons(s, d).length && !s.bible.trim()) push('fix', 'Add the Bible translation’s copyright line, since a reading is printed in full.');
  if ((s.praySick + s.prayDead).trim()) push('look', 'Make sure each person on the prayer list, or their family, agreed to be named.');
  if (!off && !special && !showConfession(s, d) && !(s.form === 'VI' && s.viConfession) && !['palm', 'ash', 'goodfriday', 'vigil'].includes(d.key)) push('look', 'The Confession is left out. The Prayer Book allows that on occasion, not every week.', s.rite === '1' ? 'BCP 330' : 'BCP 359');
  if (!off && !special && ['ep1', 'pentecost', 'allsaints'].includes(d.key)) push('look', 'This is a baptismal feast. If no one is baptized, the Renewal of Baptismal Vows may take the place of the Creed.', 'BCP 312');
  if (d.key === 'vigil') { const v = vigilPicks(s).map(x => x[0]); if (!v.includes('sea')) push('fix', 'Add the lesson from Exodus. The Vigil always includes it.', 'BCP 893'); if (v.length < 2) push('fix', 'Pick at least two lessons for the Vigil.', 'BCP 893'); if (v.includes('baruch') && v.includes('proverbs')) push('look', 'Baruch and Proverbs are alternatives, so most churches read only one.', 'BCP 893'); }
  if (!off && d.key === 'goodfriday') push('look', 'Ask your priest who reads the parts of the Passion, and whether Communion is given from the reserved Sacrament.', 'BCP 277');
  if (!timeList(s).length) push('fix', 'Add a service time.');
  { const off = d.key === 'vigil' ? timeList(s).filter(x => x.time > '06:30' && x.time < '18:00') : []; if (off.length) push('fix', `Change the service time. The Vigil is kept between sunset on Saturday and sunrise on Easter morning, and yours says ${andList(off.map(x => niceTime(x.time)))}`.replace(/\.$/, '') + '.', 'BCP 284'); }
  { const no = [!s.priest.trim() && 'priest', !s.bishop.trim() && 'bishop'].filter(Boolean); if (no.length) push('look', `Add your ${no.join(' and ')} to list them on the title page.`); }
  if (s.head !== 'name' && !picList(s.logoImg).length) push('fix', 'Add your logo, or show the church name and address. The name prints until a logo is added.');
  if (!off && d.key === 'goodfriday' && lines(s.news).length && s.newsAt === 'offertory') push('look', 'Good Friday has no Offertory, so your announcements do not print. Move them to the start or the end if you want them.');
  { const mine = TEXT.hymns ? Object.values(musicFor(d, s)) : [], at = { advent: 'advent', christmas: 'christmas epiphany', lent: 'lent holyweek', holyweek: 'lent holyweek', easter: 'easter pentecost epiphany christmas' }, odd = [];
    for (const k of SONGKEYS.filter(k => off ? OFFICESONGS.includes(k) : eats || ['processional', 'sequence', 'closing'].includes(k))) { const n = s[k].trim() && hymnNumber(s[k + 'Src']), h = n && HYMNSETS.find(x => n >= x[2] && n <= x[3]); if (h && !mine.includes(n) && at[h[0]] && !at[h[0]].split(' ').includes(d.season)) odd.push(`${n} (${h[1]})`); }
    if (odd.length && !ownDay(s) && d.key !== 'holysat') push('look', `${odd.length > 1 ? 'These hymns are' : 'This hymn is'} listed for another season in the Hymnal: ${odd.join(', ')}.`); }
  if (TEXT.hymns) { const m = musicFor(d, s); if (HYMNSLOTS.some(k => m[k] && s[k + 'Src'] === `Hymnal 1982, ${m[k]}`)) push('look', 'Some hymns are suggestions from this page, not a list from the Episcopal Church. Go over them with your priest or musician.'); }
  if (!off && d.key === 'maundy') push('ok', 'The Creed is left out, since this is not a Sunday or Major Feast.', s.rite === '1' ? 'BCP 326' : 'BCP 358');
  if (d.key === 'vigil') push('ok', 'The Nicene Creed is left out, as the Vigil directs.', 'BCP 295');
  if (!off && d.key === 'ash') push('ok', 'The service opens with the Collect, and the Litany of Penitence takes the place of the Prayers and Confession.', 'BCP 264');
  if (!off && d.key === 'goodfriday') push('ok', 'There is no Eucharist, blessing or dismissal, as the Prayer Book directs.', 'BCP 282');
  if (s.rite === '1' && ['ash', 'maundy', 'goodfriday', 'vigil', 'palm'].includes(d.key)) push('look', 'The Prayer Book prints this day’s special parts only in contemporary language. A Rite One parish may put them into traditional language.', 'BCP 14');
  { const A = chosenReadings({ ...s, ownFirst: '', ownPsalm: '', ownSecond: '', ownGospel: '' }, d);
    for (const [k, f, n, t] of [['ownFirst', 'first', 'First Lesson', 'firstText'], ['ownPsalm', 'psalm', 'Psalm', 'psalmText'], ['ownSecond', 'second', 'Second Lesson', 'secondText'], ['ownGospel', 'gospel', 'Gospel', 'gospelText']]) if (s[k]) {
      push('look', `You changed the ${n} to ${s[k]}. The Prayer Book appoints ${A[f] || 'none'}, so ask your priest.`, 'BCP 888');
      if (s[t].trim()) push('look', `Pasted text prints for the ${n}. Make sure it is ${s[k]}.`);
    } }
  if (s.ownGospel && !/^(Matthew|Mark|Luke|John) /.test(s.ownGospel)) push('fix', 'The Gospel must come from Matthew, Mark, Luke or John.');
  if (OWN.some(k => s[k] && !(k === 'ownPsalm' && /^(Psalm|Cant)/.test(s[k]))) && BIBLES[s.trans].own && s.fullText && !TEXT[s.trans]?.full) push('fix', FAILED[s.trans + '-full'] ? 'The complete Bible did not load, so the lesson you chose prints as a reference.' : 'The lesson you chose is still loading.');
  if (!off && d.key === 'palm') push('look', 'Ask your priest who reads the parts of the Passion. The collect and blessing of the palms are on the pages shown.', 'BCP 270');
  const B = BIBLES[s.trans] || BIBLES.other;
  if (!B.listed) push('look', s.trans === 'other' ? 'Church law lists the Bible translations that may be read at services. Ask your priest whether yours is on the list or has the bishop’s permission.' : `The ${B.name} is not on the Episcopal Church’s list of translations for the lessons. Ask your priest whether your bishop has authorized it.`, 'Canon II.2');
  if (B.own && s.fullText && !TEXT[s.trans]) push('fix', FAILED[s.trans] ? `The ${B.name} did not load. Check your connection and open the page again.` : `The ${B.name} is still loading.`);
  if (s.psalmFull && !TEXT.psalter) push('fix', FAILED.psalter ? 'The Psalms did not load. Check your connection and open the page again.' : 'The Psalms are still loading.');
  if (!B.own) { const R = chosenReadings(s, d), got = (off ? officeLessons(s, d) : d.occasion ? occasionLessons(s, d) : [['First Lesson', R.first, s.firstText], ['Second Lesson', R.second, s.secondText], ['Gospel', R.gospel, s.gospelText]]).filter(x => x[1]).map(([n, c, t]) => [n.replace('The ', ''), lessonText(s, c, t).paras]), none = got.filter(x => !x[1]); if (none.length && none.length < got.length) push('look', `The ${none.map(x => x[0]).join(' and ')} ${none.length > 1 ? 'print as references' : 'prints as a reference'}, while other lessons print in full.`); }
  for (const k of songs) {
    const t = (s[k] || '').trim(), n = hymnNumber(s[k + 'Src']), h = n && TEXT.hymns?.get(n);
    if (t && h && !sameHymn(t, h)) push('look', `Hymn ${n} in The Hymnal 1982 is “${h}”, but the title says “${t}”.`);
    if (t && songShows(s, k, 'music') && !picList(s[k + 'Img']).length) push('fix', `Add the sheet music for “${t}”, or show the title only.`);
    if (t && songShows(s, k, 'words') && !(s[k + 'Words'] || '').trim()) push('fix', `Add the words for “${t}”, or show the title only.`);
  }
  for (const x of siteList(s)) if (!timesAt(s, x.at)) push('look', `${x.name || x.place} has no service time.`);
  if (s.cross === 'own' && !picList(s.crossImg).length) push('fix', 'Add your cover image, or pick one of the crosses.');
  if (printedLessons(s, d).some(x => x.from === 'site')) push('look', 'The Lectionary Page trims and lightly edits the lessons for reading aloud. Read them over before you print.');
  if (s.shots.length) {
    const parts = partsOf(buildService(s, d)), short = x => x.place.split('#')[0];
    for (const x of s.shots) {
      if (!shotOn(s, x)) continue; const p = shotPart(parts, x), n = picList(x.img).length;
      if (!n) push('fix', `Add the image for “${x.title.trim() || short(x)}”, or remove that image section.`);
      else if (!p) push('look', `“${short(x)}” is not in this service, so the image set for it does not print.`);
      else {
        if (x.act === 'replace' && !p.song) push('look', `Your image replaces “${p.name}”. Check that it has every word people need.`);
        if (p.song && x.act === 'replace' && !x.credit.trim()) push('fix', `Add a credit or “public domain” under the image that replaces “${p.name}”.`);
        if (p.song && x.act === 'replace' && x.credit.trim() && !/public domain/i.test(x.credit) && !s.license.trim()) push('fix', 'Add your music license number, since music is printed that is not marked public domain.');
      }
    }
    if (s.shots.some(x => !shotOn(s, x))) push('look', 'Some image sections were made for another date and do not print today. See Images and added sections.');
  }
  if (s.sample) push('look', 'The church, people and announcements shown are samples. Replace them, or tap Start my own.');
  const g = gloriaRule(d), one = s.rite === '1';
  if (sings) push('ok', g === 'barred' ? 'The Gloria is left out, as it must be in Advent and Lent.' : g === 'required' ? 'The Gloria or another song of praise is included, as this season asks.' : 'The Gloria, Kyrie or Trisagion may each be used today.', 'BCP 406');
  if (sings) push('ok', d.season === 'easter' ? 'The Easter opening is used, and Alleluia is said at the breaking of the bread.' : lent ? 'The Lenten opening is used, and Alleluia is left out at the breaking of the bread.' : 'The general opening acclamation is used.', one ? 'BCP 323' : 'BCP 355');
  if (!d.occasion) push('ok', `The collect and ${d.key === 'holysat' ? '' : `Year ${d.year} `}readings for the day are filled in.`, 'BCP ' + (one ? DAYS[d.key].tradPage : DAYS[d.key].page));
  if (!one && !eowFor(s) && eats && (s.prayer === 'C' || s.prayer === 'D')) push('ok', `Prayer ${s.prayer} has its own opening, so no seasonal preface is printed.`, 'BCP ' + PRAYERS[s.prayer].page);
  return out;
}

const BLANK = {
  checked: [], sample: false, date: '', dayPick: 0, times: [{ time: '10:30', at: '0', note: '', celebrant: '' }], church: '', place: '', priest: '', priestTitle: 'Priest', bishop: '', head: 'name', logoImg: '', welcome: 'Welcome. We are glad you are here.', contact: '',
  track: '1', xmasSet: '1', altFirst: '0', altPsalm: '0', altSecond: '0', altGospel: '0', altCollect: '0', altPreface: '0',
  rite: '2', prayer1: 'I', creed1: 'trad', conf1: 'short', law: true, benedictus: true, agnus: true, humble: true,
  leaderText: true, communion: true, ashes: true, washing: true, strip: false, cross2: true, anthem: '0', reserved: false, exsultet: false, baptism: false, vigil: 'creation,sea,bones,gather',
  ownFirst: '', ownPsalm: '', ownSecond: '', ownGospel: '',
  design: 'auto', hues: '', designColor: true, greet: true, greeting: '',
  autoMusic: true, siteText: {},
  occTime: '', occAt: '0', occNotes: '', occWelcome: '', occParty: '', occRead: 'fsg',
  funName: '', funKnown: '', funBorn: '', funDied: '', funWho: 'he', funChild: false, funFed: true, funFamily: '', funOpen: 'all', funPsalm: 'old', funCreed: true, funPray: 'own', funEnd: '0', funMore: '0', funCommunion: true, funPresent: true, funCommit: 'none', funPlace: 'ground', funAnthem: 'all', funBye: 'risen',
  wedKind: 'marriage', wedWas: 'spouse', wedMas: 'spouse', wedW: '', wedWk: '', wedM: '', wedMk: '', wedGive: 'none', wedRings: '2', wedCreed: false, wedChildren: true, wedBless: '0', wedCommunion: false,
  bapInfants: '', bapAdults: '', bapProper: false, bapGloria: false, bapPrayers: false, bapChrism: false, bapCandle: true, bapCommunion: true,
  service: 'eucharist', ofSentence: '0', ofBid: false, ofInv: '', ofRead: 'fsg', ofCant1: '', ofCant2: '', ofSermon: 'readings', ofSuff: 'A', ofSecond: true, ofCollect: 'Sundays', ofMission: '0', ofThanks: true, ofChrys: false, ofGrace: '0',
  prayerE: '1', ewFull: true, ewProper: false, ewOpen: '0', ewCollect: '0', ewReader: '0', ewFraction: '0', ewPost: '0', ewBless: '1', ewSalute: '0',
  trans: 'nrsv', fullText: true, psalmFull: true, longer: false, cross: 'latin', crossImg: '', sites: [],
  firstText: '', psalmText: '', secondText: '', gospelText: '', palmText: '', psalmHow: 'Read together by everyone.',
  bible: 'Scripture quotations are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.',
  praise: 'gloria', praiseSrc: '', praiseSong: '', sanctusSrc: '', license: '',
  purity: true, form: 'III', ownPrayers: '', viConfession: true, prayChurch: '', praySick: '', prayDead: '', confess: true, palmShort: true,
  prayer: 'A', lord: 'T', fractionAl: true, takeThem: true, post: '1', blessing: true, dismiss: '1', dismissAl: true,
  invite: 'All baptized Christians are welcome to receive Holy Communion. If you would prefer a blessing, please come forward and cross your arms over your chest.',
  giving: '', news: '', newsPics: [], shots: [], newsAt: 'end', celebrant: '', preacher: '', deacon: '', lectors: '', intercessor: '', musician: '', others: '',
};
for (const k of SONGKEYS) { for (const x of ['', 'Src', 'Words', 'Credit', 'Img']) BLANK[k + x] = ''; BLANK[k + 'Show'] = 'title'; }
const SAMPLE = { ...BLANK, sample: true, trans: 'kjv', bible: BIBLES.kjv.line, sites: [{ name: 'Saint Aidan’s Chapel', place: '20 Lake Road, Anytown' }], times: [['08:00', '0'], ['10:30', '0'], ['17:00', '1']].map(([time, at]) => ({ time, at, note: '', celebrant: '' })), priest: 'The Rev. Anna Reed', bishop: 'The Rt. Rev. Samuel Ellis', date: '2026-12-27', church: 'Saint Aidan’s Episcopal Church', place: '100 Church Street, Anytown', contact: '100 Church Street, Anytown\nOffice hours: Tuesday to Friday, 9 a.m. to 1 p.m.',
  welcome: 'Welcome to Saint Aidan’s. If you are visiting, please sign the guest book by the door so we can greet you by name.',
  celebrant: 'The Rev. Anna Reed', preacher: 'The Rev. Anna Reed', lectors: 'James Ortiz, Ruth Kim', intercessor: 'Helen Brooks', musician: 'Peter Lang, organist',
  prelude: 'In dulci jubilo', preludeSrc: 'J. S. Bach', processional: 'Hark! the herald angels sing', processionalSrc: 'Hymnal 1982, 87', sequence: 'In the bleak midwinter', sequenceSrc: 'Hymnal 1982, 112', offertory: 'Good Christian friends, rejoice', offertorySrc: 'Hymnal 1982, 107', communion1: 'Once in royal David’s city', communion1Src: 'Hymnal 1982, 102', closing: 'Joy to the world! the Lord is come', closingSrc: 'Hymnal 1982, 100',
  praiseSrc: 'Hymnal 1982, S 280', sanctusSrc: 'Hymnal 1982, S 130', giving: 'Your gifts support the worship and outreach of this parish. Thank you.',
  news: 'Coffee hour follows the service in the parish hall. Everyone is welcome.\nThe Feast of the Epiphany will be kept on Wednesday, January 6, at 6:30 p.m.\nPlease bring canned goods for the food pantry next Sunday.' };
