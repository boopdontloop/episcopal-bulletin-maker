{
const $ = id => document.getElementById(id), KEY = 'bulletin-tec-1';
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fits = v => v && typeof v === 'object' && typeof v.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(v.date);
const load = v => {
  const o = { ...BLANK }; for (const k in BLANK) if (k in v && typeof v[k] === typeof BLANK[k]) o[k] = v[k];
  o.sites = Array.isArray(o.sites) ? o.sites.filter(x => x && typeof x === 'object').slice(0, 8).map(x => tidy(x, SITE)) : [];
  if (Array.isArray(v.times)) o.times = o.times.filter(x => x && typeof x === 'object').slice(0, 12).map(x => tidy(x, TIME));
  else { // saved when each place had one time, and announcements printed at the Offertory
    o.times = [{ time: String(v.time ?? '10:30'), at: '0', note: '', celebrant: '' }, ...(Array.isArray(v.sites) ? v.sites : []).slice(0, 8).map((x, i) => ({ time: String(x?.time ?? ''), at: String(i + 1), note: '', celebrant: String(x?.celebrant ?? '') })).filter(x => x.time)]; o.newsAt = 'end';
  }
  o.newsPics = o.newsPics.filter(x => x && typeof x === 'object').slice(0, 40).map(x => tidy(x, NEWSPIC)); o.shots = o.shots.filter(x => x && typeof x === 'object').slice(0, 20).map(x => tidy(x, SHOT));
  o.siteText = Object.fromEntries(Object.entries(o.siteText && !Array.isArray(o.siteText) ? o.siteText : {}).slice(0, 40).filter(([, x]) => typeof x?.cite === 'string' && typeof x.text === 'string').map(([k, x]) => [k, { cite: x.cite, text: x.text }]));
  o.checked = o.checked.filter(x => typeof x === 'string').slice(-200);
  if (!BIBLES[o.trans]) o.trans = 'nrsv'; if (!RITES[o.rite]) o.rite = '2'; if (!ANTHEMS[o.anthem]) o.anthem = '0';
  for (const [k] of SONGS) if (!(k + 'Show' in v) && o[k + 'Words'].trim()) o[k + 'Show'] = 'words'; // saved before this choice existed
  return o;
};
const NEWSPIC = ['at', 'img', 'size'], SHOT = ['place', 'act', 'title', 'img', 'size', 'credit', 'date', 'bare'];
const SITE = ['name', 'place'], TIME = ['time', 'at', 'note', 'celebrant'], tidy = (x, keys) => Object.fromEntries(keys.map(k => [k, String(x[k] ?? '')]));
const ownReady = Promise.all([OwnBible.ready(), Eow.ready()]);
let S, open = new Set(['service']), dl = null, db = null, me = null, saved = [], busy = false, armed = '', store = null;
const today = () => { const d = new Date(); return toISO(dn(d.getFullYear(), d.getMonth() + 1, d.getDate())); };
const nextSunday = () => { const n = fromISO(today()); return toISO(n + (7 - weekday(n)) % 7); };
const cal = () => { try { return daysOf(S); } catch { return { days: [], why: 'Please choose a date.' }; } };
const day = () => { const c = cal().days; return c[Math.min(+S.dayPick || 0, c.length - 1)]; };

// ---- form pieces
const input = (id, label, o = {}) => `<label for="${id}">${label}<input id="${id}" type="${o.type || 'text'}" value="${esc(S[id])}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} autocomplete="off"></label>`;
const area = (id, label, rows = 3, hint = '') => `<label for="${id}">${label}<textarea id="${id}" rows="${rows}">${esc(S[id])}</textarea>${hint ? `<small>${hint}</small>` : ''}</label>`;
const select = (id, label, opts, value = S[id]) => `<label for="${id}">${label}<select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(value) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const tick = (id, label) => `<label class="tick" for="${id}"><input id="${id}" type="checkbox" ${S[id] ? 'checked' : ''}><span>${label}</span></label>`;
const alt = (id, label, list) => list.length > 1 ? select(id, label, list.map((x, i) => [i, x])) : `<p class="cite"><span>${label}</span>${esc(list[0])}</p>`;
const SONGS = [['prelude', 'Prelude'], ['processional', 'Processional hymn'], ['sequence', 'Sequence hymn'], ['offertory', 'Offertory music'], ['fraction', 'Fraction anthem'], ['communion1', 'Communion music 1'], ['communion2', 'Communion music 2'], ['closing', 'Closing hymn'], ['postlude', 'Postlude']];

const PARTS = [
  ['service', 'Date and church', d => `${input('date', 'Date', { type: 'date' })}<div id="dyn-day">${dayBox(d)}</div>${select('holyday', 'Or go to a holiday', [['', 'Choose a holiday'], ...holidays()], '')}
    ${select('service', 'Service', [['eucharist', d && ['ash', 'goodfriday', 'holysat', 'vigil'].includes(d.key) ? 'The service for this day' : 'The Holy Eucharist'], ...(d?.key === 'vigil' ? [] : [['mp', 'Morning Prayer'], ['ep', 'Evening Prayer']]), ['baptism', 'Holy Baptism'], ['wedding', 'Wedding'], ['funeral', 'Funeral']])}${occasionBox(d)}    ${input('church', 'Church name')}${input('place', 'Address or town')}${ownDay(S) ? occasionTime() : timesBox(0)}${select('head', 'At the top of the title page', [['name', 'Church name and address'], ['logo', 'Logo in place of the name, with the address'], ['both', 'Logo above the name and address']])}${S.head === 'name' ? '' : picBox('logoImg', picList(S.logoImg).length ? 'Change the logo' : 'Add your logo (PNG or JPG)', false, 'Logo') + '<p class="hint">The address prints under the logo. Clear the address if your logo already shows it.</p>'}
    ${input('priest', 'Priest')}${input('priestTitle', 'Priest’s title', { ph: 'Priest, Rector or Vicar' })}${input('bishop', 'Bishop')}${ownDay(S) ? '' : sitesBox()}${crossBox()}<div id="dyn-design">${designBox(d)}</div>${ownDay(S) ? area('occWelcome', 'Words on the cover', 3, 'Such as a verse or a welcome from the family. Leave it empty for none.') : area('welcome', 'Welcome on the cover', 3)}${area('contact', 'Contact details on the last page', 3, 'One per line.')}`],
  ['rite', 'Rite and prayer forms', d => {
    if (!d) return ''; if (officeOf(S, d)) return riteBox() + officeForm(d); if (d.occasion || d.key === 'holysat') return riteBox() + occasionForm(d); const one = S.rite === '1', E = eowFor(S), k = d.key, pr = DAYS[k].preface.split(', or of '), eat = eats(d), prays = k !== 'ash' && k !== 'goodfriday', nth = (l, n = 60) => l.map((x, i) => [i, first(x, n)]), after = l => l.map(([i, x]) => [i + 1, x]);
    return `${riteBox()}
    ${E && eat ? select('prayerE', 'Eucharistic Prayer', [['1', 'Eucharistic Prayer 1 (page 57)'], ['2', 'Eucharistic Prayer 2 (page 60)'], ['3', 'Eucharistic Prayer 3 (page 62)']]) + tick('ewFull', 'Print the whole prayer') + (S.prayerE === '1' && DAYS[k].preface ? tick('ewProper', 'Use the Prayer Book’s preface for the day') : '') : ''}${eat && !E ? one ? select('prayer1', 'Eucharistic Prayer', [['I', 'Prayer I (page 333)'], ['II', 'Prayer II (page 340)']]) : select('prayer', 'Eucharistic Prayer', [['A', 'Prayer A'], ['B', 'Prayer B'], ['C', 'Prayer C'], ['D', 'Prayer D']]) : ''}
    ${eat && (E ? S.prayerE === '1' && S.ewProper : one || PRAYERS[S.prayer].preface) && pr.length > 1 ? select('altPreface', 'Preface', pr.map((x, i) => [i, 'Preface of ' + x])) : ''}
    ${prays ? select('form', 'Prayers of the People', [...(one ? [['whole', 'For the whole state of Christ’s Church (page 328)']] : []), ['I', 'Form I'], ['II', 'Form II'], ['III', 'Form III'], ['IV', 'Form IV'], ['V', 'Form V'], ['VI', 'Form VI'], ['own', 'Our own prayers']]) : ''}
    ${prays && S.form === 'own' ? area('ownPrayers', 'Your prayers', 8, 'Leave an empty line between paragraphs. Start a response with “People:”.') : ''}${prays && S.form === 'VI' ? tick('viConfession', 'Use the confession inside Form VI') : ''}
    ${k === 'palm' ? tick('palmShort', 'Leave out the Creed and Confession, as allowed after the Liturgy of the Palms') : ''}${!prays || S.form === 'VI' && S.viConfession || k === 'palm' && S.palmShort ? '' : tick('confess', 'Include the Confession of Sin')}
    ${one && (prays || k === 'goodfriday' && S.reserved) ? select('conf1', 'Confession', [['short', 'Most merciful God (page 331)'], ['long', 'Almighty God, Father of our Lord Jesus Christ (page 331)']]) : ''}
    ${one && hasCreed(d) ? select('creed1', 'Nicene Creed', [['trad', 'Traditional: I believe (page 327)'], ['cont', 'Contemporary: We believe (page 326)']]) : ''}
    ${one || !eat && k !== 'goodfriday' ? '' : select('lord', 'Lord’s Prayer', [['T', 'Traditional (Our Father, who art in heaven)'], ['C', 'Contemporary (Our Father in heaven)']])}
    ${E ? (altCollects(d) ? select('ewCollect', 'Collect', [['0', 'The Collect of the Day, from the Prayer Book'], ...after(nth(E.collects))]) : '') + select('ewReader', 'After each reading', nth(E.reader)) + (eat ? select('ewFraction', 'At the breaking of the bread', [['0', 'Christ our Passover'], ...after(nth(E.fraction))]) + select('ewPost', 'Postcommunion prayer', nth(E.post, 80)) : '') + select('ewBless', 'Blessing', [['0', 'In the priest’s own words'], ...after(nth(E.blessings))]) + (isLent(d) || ['advent', 'easter'].includes(d.season) || ['ash', 'palm'].includes(k) ? '' : select('ewOpen', 'Opening acclamation', nth(E.acclaim.any.map(x => x[0])))) : ''}
    ${one || E || !eat ? '' : select('post', 'Postcommunion prayer', [['1', 'Eternal God, heavenly Father (page 365)'], ['2', 'Almighty and everliving God (page 366)']])}
    ${['palm', 'ash', 'goodfriday', 'vigil'].includes(k) ? '' : tick('purity', 'Include the Collect for Purity') + (one ? tick('law', 'Include the Summary of the Law') : '')}
    ${one && eat ? tick('benedictus', 'Add “Blessed is he that cometh” to the Sanctus') + tick('agnus', 'Include “O Lamb of God”') + tick('humble', 'Include the Prayer of Humble Access') : ''}
    ${HOLY[k] ? `<fieldset><legend>${esc(d.title)}</legend>${HOLY[k]()}</fieldset>` : ''}`; }],
  ['readings', 'Readings and collect', d => {
    if (!d) return ''; const R = chosenReadings(S, d), c = S.rite === '1' ? DAYS[d.key].trad : DAYS[d.key].collects;
    return `${d.key === 'xmas' ? select('xmasSet', 'Christmas readings', [['1', 'Christmas I'], ['2', 'Christmas II'], ['3', 'Christmas III']]) : ''}
    ${R.r.t2 ? select('track', 'Readings after Pentecost', [['1', 'Track 1: Old Testament read in order'], ['2', 'Track 2: chosen to match the Gospel']]) + '<p class="hint">Parishes stay on one track all season. Ask your priest which one you follow.</p>' : ''}
    ${d.key === 'vigil' ? vigilBox() : slotBox('first', R)}${slotBox('psalm', R)}${slotBox('second', R)}${slotBox('gospel', R)}
    ${d.occasion && (d.key === d.occasion || d.key === 'wedding2') ? select('occRead', 'Which are read', Object.entries(OCCREAD)) : ''}${S.service === 'funeral' && S.rite === '1' ? select('funPsalm', 'Psalm wording', [['old', 'The older wording printed in Rite One'], ['kjv', 'The same, with the King James Psalm 23'], ['new', 'The Prayer Book’s own psalms']]) : ''}
    ${c.length > 1 && !(d.occasion === 'funeral' && S.funChild) ? select('altCollect', d.occasion === 'funeral' ? 'Collect' : 'Collect of the Day', c.map((x, i) => [i, x.slice(0, 60) + '…'])) : ''}
    ${select('trans', 'Bible translation', Object.entries(BIBLES).map(([k, b]) => [k, b.name + (b.own ? '' : b.file ? ' (filled in for each day)' : ' (paste the text)')]))}
    <p class="hint">${BIBLES[S.trans].file ? 'Its publisher allows these lessons in a bulletin, but not the whole text in this app. So they are filled in one day at a time.' : BIBLES[S.trans].own ? 'The full text is built in.' : 'This translation is under copyright, so its text is not built in. Paste the lessons below if your parish may print them. Otherwise the references print.'}${S.trans === 'web' ? ' It uses the name Yahweh where most Bibles have “the Lord”.' : ''}</p>${BIBLES[S.trans].file ? siteBox(d) + (window.fetchLessons ? '' : ownBox()) : ''}
    ${BIBLES[S.trans].own || BIBLES[S.trans].file ? tick('fullText', 'Print the lessons in full') : ''}${/^(Psalm|Cant)/.test(R.psalm) ? tick('psalmFull', 'Print the psalm or canticle in full, from the Prayer Book') : ''}
    ${[R.first, R.psalm, R.second, R.gospel].some(x => x.includes('(')) ? tick('longer', 'Include the optional verses, shown in parentheses') : ''}
    ${select('psalmHow', 'How the psalm is read', ['Read together by everyone.', 'Read responsively by whole verse. The People read the even verses.', 'Read responsively by half verse. The People begin after the asterisk.', 'Sung by the choir.', 'Sung by everyone.'].map(x => [x, x]))}
    <details class="inner" id="d-texts" ${open.has('d-texts') ? 'open' : ''}><summary>Paste your own text</summary><p class="hint">Text pasted here prints in place of the built-in text. Leave an empty line between paragraphs.</p>
    ${d.key === 'palm' ? area('palmText', 'Gospel of the Palms') : ''}${d.key === 'vigil' ? '' : area('firstText', 'First lesson text')}${area('psalmText', 'Psalm text')}${area('secondText', 'Second lesson text')}${area('gospelText', 'Gospel text')}${area('bible', 'Bible credit line', 4)}</details>`; }],
  ['music', 'Music', d => {
    if (!d) return ''; if (d.key === 'holysat') return '<p class="hint gap">The Prayer Book appoints no hymns for the Holy Saturday service.</p>'; const pz = praiseFor(S, d);
    return tick('autoMusic', 'Choose new hymns when the date changes') + `<p class="hint">The hymns are suggestions that fit the season or the Gospel. Tap a title to see others or to search. Leave a title empty and that item is left out.</p><button type="button" class="back" data-suggest>Suggest hymns for this day again</button>` + SONGS.filter(([k]) => songFits(k, d)).map(([k, n]) => `<details class="inner song" id="d-${k}" ${open.has('d-' + k) ? 'open' : ''}><summary><b>${songName(k, n, d)}</b><span id="sum-${k}">${esc(S[k])}</span></summary><div class="combo" data-song="${k}"><label for="${k}">Title<input id="${k}" type="search" value="${esc(S[k])}" placeholder="Hymn number, or words of the title" autocomplete="off"></label><ul class="hits drop" id="hits-${k}"></ul></div><label for="${k}Src">Hymnal number or composer<input id="${k}Src" type="text" value="${esc(S[k + 'Src'])}" placeholder="390" autocomplete="off"></label>${songBox(k)}</details>`).join('')
    + (officeOf(S, d) || d.occasion || ['palm', 'ash', 'goodfriday', 'holysat'].includes(d.key) ? '' : select('praise', 'Gloria, Kyrie or Trisagion', praiseChoices(d, S), pz) + `<p class="hint">${{ barred: 'The Prayer Book leaves out the Gloria in Advent and Lent.', required: 'The Prayer Book calls for the Gloria, or a song used in its place, in this season.', optional: 'Any of these may be used today.' }[gloriaRule(d)]}</p>` + (pz === 'song' ? input('praiseSong', 'Title of the song of praise') : '') + input('praiseSrc', 'Setting', { ph: 'Hymnal 1982, S 280' }))
    + (eats(d) ? input('sanctusSrc', 'Sanctus setting', { ph: 'Hymnal 1982, S 130' }) : '') + input('license', 'Music license line', { ph: 'OneLicense #A-123456' }); }],
  ['prayers', 'Names and Communion', d => {
    if (!d) return ''; const names = () => area('prayChurch', 'Church leaders to name', 2) + area('praySick', 'Those in need of prayer', 2) + area('prayDead', 'Those who have died', 2); if (officeOf(S, d)) return names() + (paschal(d) ? tick('dismissAl', 'Add Alleluia, alleluia to the dismissal') : ''); if (d.occasion || d.key === 'holysat') return occasionNames(d, names);
    const gf = d.key === 'goodfriday', prays = !gf && d.key !== 'ash', takes = eats(d) || gf && S.reserved;
    return `${prays ? names() : ''}
    ${takes ? area('invite', 'Who may receive Communion, and how', 4) : ''}${eats(d) ? `${isLent(d) || d.season === 'easter' ? '' : tick('fractionAl', 'Say Alleluia at the breaking of the bread')}${tick('takeThem', 'Print the longer invitation, “Take them in remembrance…”')}` : ''}
    ${gf ? '<p class="hint">Good Friday has no blessing or dismissal.</p>' : (d.key === 'maundy' && S.strip ? '<p class="hint">The blessing and dismissal are left out because the altar is stripped.</p>' : select('dismiss', 'Dismissal', DISMISS.map((x, i) => [i, x])) + (d.season === 'easter' ? tick('dismissAl', 'Add Alleluia, alleluia to the dismissal') : '') + tick('blessing', 'Include a blessing'))}`; }],
  ['people', 'People serving', d => input('celebrant', officeOf(S, d) ? 'Officiant' : 'Celebrant') + input('preacher', 'Preacher') + input('deacon', 'Deacon') + input('lectors', 'Lectors') + input('intercessor', 'Prayer leader') + input('musician', 'Music') + input('others', 'Also serving')],
  ['news', 'Announcements', d => ownDay(S) ? area('occNotes', S.service === 'funeral' ? 'Notes from the family' : 'Notes from the couple', 7, 'One per line. These print on the back, such as thanks, the reception or memorial gifts. Sunday’s announcements are kept, but do not print here.') : area('news', 'Announcements', 7, 'One per line.') + '<div id="newspics">' + newsPicBox() + '</div>' + select('newsAt', 'Where they go', [['end', 'At the back of the bulletin'], ['start', 'Before the service'], ['offertory', d && officeOf(S, d) ? 'After the Collects' : 'After the Peace, before the Offertory']]) + area('giving', 'Offering note', 2)],
  ['images', 'Images and added sections', d => shotBox(d)],
];
// ---- funerals, weddings, baptisms and Holy Saturday (occasion.js)
const dayField = (id, label) => input(id, label, { type: 'date' });
const candidates = () => area('bapInfants', 'Infants and younger children to be baptized', 3, 'One per line. You can add who presents them, such as “Clara Jane Ellis, presented by Maria and David Ellis”.') + area('bapAdults', 'Adults and older children to be baptized', 3, 'One per line.');
// Who the service is for, right under the choice of service
function occasionBox(d) {
  if (S.service === 'funeral') return `<fieldset><legend>The person who died</legend>${input('funName', 'Full name')}${input('funKnown', 'Name used in the prayers', { ph: firstName(S.funName) || 'First name' })}${select('funWho', 'Words in the prayers', [['he', 'he, him, our brother'], ['she', 'she, her, our sister'], ['they', 'they, them, and the name alone']])}${dayField('funBorn', 'Date of birth')}${dayField('funDied', 'Date of death')}<p class="hint">For a photo on the cover, pick “Your own image” under Cover design.</p></fieldset>`;
  if (S.service === 'wedding') {
    const two = isTwo(S), as = (id, who) => two ? select(id, `${who} is called`, [['wife', 'wife (her)'], ['husband', 'husband (him)'], ['spouse', 'spouse (them)']]) : '', [a, b] = two ? ['First person’s full name', 'Second person’s full name'] : ['The woman’s full name', 'The man’s full name'];
    return `<fieldset><legend>The couple</legend>${select('wedKind', 'Kind of service', [['marriage', 'Marriage: the Prayer Book service for a woman and a man'], ['marriage2', 'Marriage II: for any couple'], ['civil', 'Blessing of a Civil Marriage: for a woman and a man'], ['civil2', 'Blessing of a Civil Marriage II: for any couple']])}${two ? '<p class="hint">Authorized for trial use by General Convention.</p>' : ''}${input('wedW', a)}${input('wedWk', 'Name used in the vows', { ph: firstName(S.wedW) || 'First name' })}${as('wedWas', firstName(S.wedW) || 'The first person')}${input('wedM', b)}${input('wedMk', 'Name used in the vows', { ph: firstName(S.wedM) || 'First name' })}${as('wedMas', firstName(S.wedM) || 'The second person')}</fieldset>`;
  }
  return S.service === 'baptism' && d ? `<fieldset><legend>Those to be baptized</legend>${candidates()}</fieldset>` : '';
}
const occasionTime = () => input('occTime', 'Service time', { type: 'time' }) + (S.sites.some(x => x.name || x.place) ? select('occAt', 'Where', [['0', S.church || 'The church'], ...S.sites.map((x, i) => [i + 1, x.name || x.place]).filter(x => x[1])]) : '') + '<p class="hint">Sunday’s service times are kept, but do not print here.</p>';
const lordBox = () => S.rite === '1' ? '' : select('lord', 'Lord’s Prayer', [['T', 'Traditional (Our Father, who art in heaven)'], ['C', 'Contemporary (Our Father in heaven)']]);
const formsBox = () => select('form', 'Prayers of the People', [...(S.rite === '1' ? [['whole', 'For the whole state of Christ’s Church (page 328)']] : []), ...['I', 'II', 'III', 'IV', 'V', 'VI'].map(x => [x, 'Form ' + x]), ['own', 'Our own prayers']]) + (S.form === 'own' ? area('ownPrayers', 'Your prayers', 8, 'Leave an empty line between paragraphs. Start a response with “People:”.') : '');
// The choices at Communion that these services share with Sunday
function mealBox() {
  const one = S.rite === '1', E = eowFor(S);
  return (E ? select('prayerE', 'Eucharistic Prayer', [1, 2, 3].map(n => [n, 'Eucharistic Prayer ' + n])) + tick('ewFull', 'Print the whole prayer') : one ? select('prayer1', 'Eucharistic Prayer', [['I', 'Prayer I (page 333)'], ['II', 'Prayer II (page 340)']]) : select('prayer', 'Eucharistic Prayer', ['A', 'B', 'C', 'D'].map(x => [x, 'Prayer ' + x])))
    + (one ? tick('benedictus', 'Add “Blessed is he that cometh” to the Sanctus') + tick('agnus', 'Include “O Lamb of God”') + tick('humble', 'Include the Prayer of Humble Access') : '');
}
function occasionForm(d) {
  const one = S.rite === '1', B = BURIAL[one ? 1 : 2], full = tick('leaderText', 'Print the ministers’ longer prayers in full'), nth = (l, n = 60) => l.map((x, i) => [i, first(x.replace(/\{([^}]+)\}/g, (a, k) => funeralWords(S)[k] ?? a), n)]);
  if (d.key === 'holysat') return lordBox() + '<p class="hint">This is the short daytime service. A homily prints when a preacher is named under People serving.</p>';
  if (d.occasion === 'funeral') return `${tick('funChild', 'This is the burial of a child')}${select('funOpen', 'At the start', [['all', 'All the opening anthems'], ['first', 'Only the first anthem'], ...(one ? [] : [['midst', 'The anthem “In the midst of life”']]), ['hymn', 'The opening hymn alone']])}
    ${one ? '' : input('funFamily', 'Family to name in the prayer for those who mourn', { ph: 'Leave empty to leave out this prayer' })}${tick('funCreed', 'Include the Apostles’ Creed')}
    ${one ? '' : select('funPray', 'Prayers of the People', [['own', 'Rite Two (page 497)'], ['trad', 'Rite One (page 480)']])}${!one && S.funPray !== 'trad' ? tick('funFed', 'The person was baptized and received Communion') + select('funEnd', 'Prayer at the end', [['0', 'Lord Jesus Christ, we commend to you…'], ['1', 'Father of all, we pray to you…']]) : ''}
    ${select('funMore', 'An added prayer', [['0', 'None'], ...nth([...(one ? [B.spirits] : []), ...B.more], 70).map(([i, x]) => [i + 1, x])])}
    ${tick('funCommunion', 'Include Holy Communion')}${S.funCommunion ? mealBox() : ''}${lordBox()}
    ${tick('funPresent', 'The body or ashes are in the church')}${select('funCommit', 'The Committal', [['none', 'Not in this bulletin'], ['grave', 'At the grave, after the service'], ['church', 'In the church, in place of the Commendation']])}
    ${S.funCommit === 'none' ? '' : select('funPlace', 'Committed to', Object.entries(GROUND)) + (one ? select('funAnthem', 'Anthem at the Committal', [['all', 'All that the Father giveth me'], ['midst', 'In the midst of life']]) : select('funBye', 'Dismissal at the Committal', [['risen', 'Alleluia. Christ is risen.'], ['peace', 'The God of peace…']]))}${full}`;
  if (d.occasion === 'wedding') return `${isCivil(S) ? '' : select('wedGive', 'Giving or presenting', isTwo(S) ? [['none', 'Left out'], ['presents', 'Who presents these two people…'], ['gives', 'Who gives these two people…']] : [['none', 'Left out'], ['both', 'Who presents this woman and this man…'], ['presents', 'Who presents this woman…'], ['gives', 'Who gives this woman…']])}${select('wedRings', 'Rings', [['2', 'Two rings'], ['1', 'One ring'], ['0', 'No rings']])}${tick('wedCreed', 'Include the Apostles’ Creed')}${tick('wedChildren', 'Include the prayer for children')}
    ${select('wedBless', 'Blessing of the marriage', [['0', 'Most gracious God, we give you thanks…'], ['1', 'O God, you have so consecrated…']])}${tick('wedCommunion', 'Include Holy Communion')}${S.wedCommunion ? mealBox() : ''}${lordBox()}${full}`;
  return `${daysFor(S.date).days.length ? tick('bapProper', 'Use the lessons for baptism in place of the day’s own') : ''}${isLent(d) || d.season === 'advent' ? '' : tick('bapGloria', 'Include the Gloria')}${tick('bapChrism', 'A bishop consecrates the Chrism')}${tick('bapCandle', 'Give a candle to the newly baptized')}
    ${tick('bapCommunion', 'Include Holy Communion')}${S.bapCommunion ? tick('bapPrayers', 'Add the Prayers of the People') + (S.bapPrayers ? formsBox() : '') + mealBox() : ''}${lordBox()}${full}`;
}
function occasionNames(d, names) {
  if (d.key === 'holysat') return '<p class="hint gap">This service has no prayer list, Communion or dismissal.</p>'; const E = eats(d), al = d.season === 'easter';
  return `${d.occasion === 'baptism' ? (E && S.bapPrayers ? names() : '') : area('occParty', d.occasion === 'funeral' ? 'Pallbearers and ushers' : 'The wedding party', 6, 'One per line, such as “Honor attendant: Grace Hall”.')}
    ${E ? area('invite', 'Who may receive Communion, and how', 4) + (isLent(d) || al ? '' : tick('fractionAl', 'Say Alleluia at the breaking of the bread')) + tick('takeThem', 'Print the longer invitation, “Take them in remembrance…”') : ''}
    ${E && d.occasion !== 'funeral' ? select('dismiss', 'Dismissal', DISMISS.map((x, i) => [i, x])) + (al ? tick('dismissAl', 'Add Alleluia, alleluia to the dismissal') : '') : ''}${d.occasion === 'funeral' && S.funCommit !== 'church' || d.occasion === 'baptism' && E ? tick('blessing', 'Include a blessing') : ''}`;
}
// Choices that belong to one holy day
const leader = () => tick('leaderText', 'Print the ministers’ longer prayers in full');
const HOLY = {
  ash: () => tick('ashes', 'Impose ashes') + tick('communion', 'Continue with Holy Communion') + leader(),
  maundy: () => tick('washing', 'Include the washing of feet') + tick('strip', 'End by stripping the altar') + '<p class="hint">Stripping the altar is a custom. The Prayer Book does not describe it.</p>',
  goodfriday: () => tick('cross2', 'Include devotions before the cross') + (S.cross2 ? select('anthem', 'Anthem', ANTHEMS.map((x, i) => [i, x.name])) : '') + tick('reserved', 'Give Communion from the reserved Sacrament') + leader(),
  vigil: () => tick('exsultet', 'Print the Exsultet in full') + tick('baptism', 'Holy Baptism takes place') + (S.baptism || S.service === 'baptism' ? candidates() : '') + '<p class="hint">With baptisms, the Baptismal Covenant takes the place of the renewal of vows.</p>' + leader(),
};
const eats = d => !officeOf(S, d) && d.key !== 'goodfriday' && d.key !== 'holysat' && (d.key !== 'ash' || S.communion) && takesCommunion(S, d);
const songName = (k, n, d) => officeOf(S, d) ? { processional: 'Opening hymn', offertory: 'Hymn or anthem after the Collects' }[k] || n : ({ 'palm processional': 'Procession hymn', 'goodfriday processional': 'Hymn after the sermon', 'goodfriday closing': 'Hymn of the cross', 'vigil processional': 'Hymn as the Eucharist begins', 'maundy fraction': S.washing ? 'Anthem at the washing of feet' : n, 'wedding processional': 'Processional', 'wedding closing': 'Music as the wedding party leaves', 'funeral processional': 'Opening hymn', 'funeral closing': 'Hymn as the procession leaves' })[`${d.occasion && d.key === 'wedding2' ? 'wedding' : d.key} ${k}`] || n;
const songFits = (k, d) => officeOf(S, d) ? OFFICESONGS.includes(k) : occasionSongs(S, d) ? occasionSongs(S, d).includes(k) : d.key === 'goodfriday' ? ['processional', 'sequence', 'closing', ...(S.reserved ? ['communion1', 'communion2'] : [])].includes(k) : d.key === 'vigil' ? k !== 'prelude' : d.key === 'ash' && !S.communion ? !['offertory', 'fraction', 'communion1', 'communion2'].includes(k) : d.key === 'maundy' && S.strip ? k !== 'postlude' : true;
// The next year's holidays, for the jump list
function holidays() {
  const out = [], n = fromISO(today()), want = ['xmas', 'epiphany', 'ash', 'palm', 'maundy', 'goodfriday', 'holysat', 'vigil', 'easter', 'ascension', 'pentecost', 'trinity', 'allsaints', 'thanksgiving', 'adv1'];
  for (let i = 0; i < 366; i++) { const iso = toISO(n + i); daysFor(iso).days.forEach((x, k) => { if (want.includes(x.key) && !/Sunday$/.test(x.key === 'allsaints' ? x.title : '')) out.push([`${iso}|${k}`, `${x.title.replace(/^The Nativity of Our Lord: |^The Sunday of the (Passion|Resurrection): /, '')}, ${new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`]); }); }
  return out;
}
// The person's own NRSV file. It is read here and stays on this device.
const ownBox = () => TEXT.nrsv ? `<div class="site"><p class="cut"><b>Your file:</b> ${esc(TEXT.nrsv.from)}</p><p class="hint gap">${TEXT.nrsv.kept ? 'Its text is kept only on this device. It is not sent anywhere or saved with your bulletins.' : 'This view cannot keep it, so open the file again next time.'}</p><button type="button" data-forget="">Remove it from this device</button></div>`
  : `<div class="site"><label class="pick" for="ownpdf">Open your NRSV PDF<input type="file" id="ownpdf" accept="application/pdf,.pdf"><small>It is read on this device and is not sent anywhere. You only do this once on each device. Until then, the references print.</small></label><p id="owntell" role="status"></p></div>`;
async function openOwn(el) {
  const f = el.files[0]; if (!f) return; el.disabled = true; const tell = t => { if ($('owntell')) { $('owntell').className = ''; $('owntell').textContent = t; } }; tell('Opening the file…');
  try { const r = await OwnBible.read(f, n => tell(`Reading your file: ${n}%`)); S.trans = 'nrsv'; drawForm(); say(`Your NRSV is ready.${r.kept ? '' : ' This view cannot keep it, so you will need to open it again next time.'}`); soon(); document.querySelector('[data-forget]')?.focus(); }
  catch (e) { if ($('owntell')) { $('owntell').className = 'bad'; $('owntell').textContent = e?.plain ? e.message : 'The file could not be read. Check your connection and try again.'; } el.disabled = false; el.value = ''; }
}
// Enriching Our Worship 1. Its texts come from the Episcopal Church's free PDF of the book, and stay on this device.
const riteBox = () => select('rite', 'Rite', [['2', 'Rite Two (contemporary language)'], ['1', 'Rite One (traditional language)'], ['e', 'Enriching Our Worship 1']]) + (S.rite === 'e' ? eowBox() : '');
const eowBox = () => TEXT.eow ? `<div class="site"><p class="hint gap">The texts of Enriching Our Worship 1 are ready. ${TEXT.eow.kept ? 'They are kept only on this device.' : 'This view cannot keep them, so add the book again next time.'} A congregation may print them for its own services.</p><button type="button" data-noeow="">Remove them from this device</button></div>`
  : `<div class="site"><p class="hint gap">This book is under copyright, so its texts are not built in. The Episcopal Church offers it as a free PDF, and a congregation may print from it for its own services. Until it is added, Rite Two prints.</p>${window.fetchEow ? (eowTrip ? '' : '<button type="button" data-eow="">Try again</button>') : `<p class="hint gap"><span>1. <a href="${Eow.LINK}" target="_blank" rel="noopener">Open the free PDF</a> and save it.</span></p><label class="pick" for="eowpdf">2. Open the PDF you saved<input type="file" id="eowpdf" accept="application/pdf,.pdf"><small>It is read on this device and is not sent anywhere.</small></label>`}<p id="eowtell" role="status"${eowFail ? ' class="bad"' : ''}>${eowTrip ? 'Getting the book from the Episcopal Church’s site…' : esc(eowFail)}</p></div>`;
let eowTrip = null, eowFail = ''; // the book on its way, and why it did not arrive
// Only the rite part is drawn again, so that nobody typing elsewhere loses their place
const drawRite = () => { const id = document.activeElement?.closest?.('#body-rite') ? document.activeElement.id : ''; $('body-rite').innerHTML = PARTS.find(x => x[0] === 'rite')[2](day()); if (id) $(id)?.focus(); };
async function readEow(get) {
  try { const x = await Eow.read(await get()); eowFail = ''; say(`Enriching Our Worship 1 is ready.${x.kept ? '' : ' This view cannot keep it, so you will need to add it again next time.'}`); }
  catch (e) { eowFail = e?.plain ? e.message : 'The book could not be read. Try again.'; }
}
async function openEow(b) { b.disabled = true; $('eowtell').className = ''; $('eowtell').textContent = 'Getting the book ready…'; await readEow(() => b.files[0].arrayBuffer()); drawRite(); draw(); }
// Windows and Mac programs get the book by themselves as soon as a bulletin uses it. After a failure they wait to be asked again.
async function autoEow() {
  await ownReady; if (S.rite !== 'e' || TEXT.eow || !window.fetchEow || eowTrip || eowFail) return;
  eowTrip = readEow(window.fetchEow); drawRite(); await eowTrip; eowTrip = null; drawRite(); draw();
}
const first = (x, n) => { const t = String(x).replace(/\n/g, ' '); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t; };
function officeForm(d) {
  const off = officeOf(S, d), one = S.rite === '1', E = eowFor(S), B = officeBook(S, d), num = l => l.map((x, i) => [i, x]), due = suggestedCanticles(S, d), all = canticleList(S), nameOf = c => all.find(x => x[0] === c)?.[1] || c, n = officeLessons(S, d).length;
  const cant = (id, l, i) => select(id, l, [['', `Suggested: ${nameOf(due[i])}`], ...all], all.some(x => x[0] === S[id]) ? S[id] : '');
  return `${select('ofSentence', 'Opening sentence', num(sentencesFor(S, d).map(([x, c]) => x ? `${first(x, 60)} (${c})` : 'Alleluia! Christ is risen.')))}
    ${tick('confess', 'Include the Confession of Sin')}${S.confess && !E ? tick('ofBid', 'Use the longer invitation to confession') : ''}
    ${select('ofInv', off === 'mp' ? 'Invitatory' : 'Opening of the evening', invitatories(S, d), invitatoryOf(S, d))}
    ${select('ofRead', 'Readings', Object.entries(OFREAD))}${cant('ofCant1', 'Canticle after the first reading', 0)}${n > 1 ? cant('ofCant2', 'Canticle after the second reading', 1) : ''}${E ? select('ewReader', 'After each reading', num(E.reader)) : ''}
    ${select('ofSermon', 'Sermon', [['readings', 'After the readings'], ['collects', 'After the Collects'], ['end', 'After the prayers'], ['none', 'No sermon']])}
    ${one ? '' : select('lord', 'Lord’s Prayer', [['T', 'Traditional (Our Father, who art in heaven)'], ['C', 'Contemporary (Our Father in heaven)']])}
    ${E ? select('ewSalute', 'Greeting before the prayers', num(E.salute.map(x => x[0]))) : ''}${select('ofSuff', 'Suffrages', [['A', 'Suffrages A'], ['B', 'Suffrages B'], ...(E ? [['E', 'Enriching Our Worship']] : [])])}
    ${tick('ofSecond', 'Add a second collect')}${S.ofSecond ? select('ofCollect', 'Second collect', Object.keys(B.collects).map(x => [x, `A Collect for ${x}`]), daysCollect(S, d)) : ''}${select('ofMission', 'Prayer for mission', num(B.mission.map(x => first(x, 60))))}
    ${tick('ofThanks', 'Include the General Thanksgiving')}${tick('ofChrys', 'Include the Prayer of St. Chrysostom')}${select('ofGrace', 'Closing words', [...num(B.grace.map(x => first(x[0], 50) + ` (${x[1]})`)), ...(E ? [['E', first(E.concluding[0], 50) + ' (Enriching Our Worship)']] : [])])}`;
}
// ---- the day's NRSV lessons from The Lectionary Page, asked for one day at a time
const siteBox = d => {
  const url = LectPage.address(d, S.xmasSet), all = LectPage.wanted(S, d), R = chosenReadings(S, d), now = [...new Set([...(d.key === 'vigil' ? vigilPicks(S).map(x => x[2]) : [R.first]), R.second, R.gospel])].filter(c => c && !/^(Psalm|Cant)/.test(c)), got = now.filter(c => S.siteText[c]), miss = now.filter(c => !S.siteText[c] && all.includes(c));
  const state = got.length ? `<p class="hint gap">Filled in from the site: ${esc(andList(got))}.${miss.length ? ` Not found there: ${esc(andList(miss))}.` : ''}</p>` : '';
  return `<div class="site"><p><b>The Lectionary Page</b></p>${!url ? '<p class="hint gap">The site has no page for this day.</p>' : window.fetchLessons ? `<button type="button" data-site="">${got.length ? 'Get this day’s lessons again' : 'Get this day’s lessons'}</button><p class="hint">This opens one page of lectionarypage.net and fills in the lessons for this day only.</p>`
    : `<p class="hint gap"><span>1. <a href="${url}" target="_blank" rel="noopener">Open this day’s page</a>. Select everything on it and copy it.</span></p><label for="lpaste">2. Paste it here<textarea id="lpaste" rows="2" placeholder="Paste the whole page"></textarea></label>`}${state}<p id="sitetell" role="status"></p></div>`;
};
function useSite(text, html) {
  const d = day(), r = LectPage.read(text, html, S, d), n = Object.keys(r.got).length, tell = t => { $('sitetell').className = 'bad'; $('sitetell').textContent = t; };
  if (!n) { tell(r.count ? `Those lessons are not the ones for ${d.title}. Check that it is the page for this day.` : 'No lessons were found there. Copy the whole page and try again.'); return false; }
  S.siteText = r.got; S.fullText = true; drawForm(); say(`The lessons for ${d.title} are filled in.`); soon(); return true;
}
async function getSite(b) {
  const d = day(), date = S.date; b.disabled = true; $('sitetell').className = ''; $('sitetell').textContent = 'Getting the lessons…'; let html;
  try { html = await window.fetchLessons(LectPage.address(d, S.xmasSet)); } catch { html = ''; }
  if (S.date !== date || !$('sitetell')) return; if (!html) { $('sitetell').className = 'bad'; $('sitetell').textContent = 'That page did not open. Check your connection, or try again later.'; b.disabled = false; return; }
  if (useSite('', html)) document.querySelector('[data-site]')?.focus(); else b.disabled = false;
}
const vigilBox = () => `<fieldset><legend>Lessons at the Vigil</legend><p class="hint">Pick at least two. The Exodus lesson is always read.</p>${VLESSONS.map(([k, n, c]) => `<label class="tick" for="vg-${k}"><input id="vg-${k}" type="checkbox" data-vigil="${k}" ${S.vigil.split(',').includes(k) ? 'checked' : ''}><span>${n} (${c})</span></label>`).join('')}</fieldset>`;

// ---- a different lesson, found by reference or by words
const SLOTS = { first: ['First', 'First lesson', 'Isaiah 40:1-11'], psalm: ['Psalm', 'Psalm', 'Psalm 23'], second: ['Second', 'Second lesson', 'Romans 8:31-39'], gospel: ['Gospel', 'Gospel', 'John 3:1-17'] }, asked = {};
const findIn = () => BIBLES[S.trans].own ? S.trans : 'kjv';
const slotBox = (k, R) => {
  const [K, n, ph] = SLOTS[k], own = S['own' + K], due = pick(R.lists[k], S['alt' + K]), many = R.lists[k].length > 1;
  return `<div class="combo" data-slot="${k}"><label for="find-${k}">${n}<input id="find-${k}" type="search" role="combobox" aria-expanded="false" aria-controls="found-${k}" value="${esc(own || due)}" data-now="${esc(own || due)}" placeholder="${ph}, or words to look for" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><div class="drop" id="found-${k}" aria-live="polite" hidden></div>${own ? `<p class="hint">Your choice. The Prayer Book appoints ${esc(due)}.</p>` : many ? `<p class="hint">${R.lists[k].length} choices are appointed. Tap the box to see them.</p>` : ''}</div>`;
};
// Before anything is typed, the box offers what the Prayer Book appoints
function offer(k) {
  const R = chosenReadings(S, day()), now = $('find-' + k).dataset.now;
  $('found-' + k).innerHTML = `<p class="hint gap">Appointed for this day</p><ul class="hits">${R.lists[k].map((x, i) => `<li><button type="button" data-due="${k}|${i}" ${x === now ? 'aria-current="true"' : ''}>${esc(x)}</button></li>`).join('')}</ul><p class="hint gap">To use something else, type verses such as ${SLOTS[k][2]}, or words to look for.</p>`;
}
const drop = (k, on) => { const b = $('found-' + k), f = $('find-' + k); if (!b) return; b.hidden = !on; f.setAttribute('aria-expanded', on); };
const found = {}; // the results now showing, by slot
async function find(k) {
  const q = (asked[k] || '').trim(), box = () => $('found-' + k); if (!box()) return;
  if (q.length < 2) return offer(k);
  let b = findIn(); const needs = k === 'psalm' ? ['psalter', b + '-full'] : [b + '-full'];
  if (needs.some(x => x === 'psalter' ? !TEXT.psalter : !TEXT[b]?.full)) { box().innerHTML = '<p class="hint gap">Loading the whole Bible. This takes a moment the first time.</p>'; await Promise.all(needs.map(loadText)); }
  if ((asked[k] || '').trim() !== q || !box()) return;
  if (!TEXT[b]?.full) { box().innerHTML = '<p class="warn">The Bible did not load. Check your connection and type again.</p>'; return; }
  let c = tidyCite(q, b);
  if (!c && b !== 'kjv' && /\d/.test(q)) { await loadText('kjv-full'); if (TEXT.kjv?.full) c = tidyCite(q, 'kjv'); if ((asked[k] || '').trim() !== q || !box()) return; if (c) b = 'kjv'; }
  if (c?.cite && k === 'gospel' && !/^(Matthew|Mark|Luke|John) /.test(c.cite)) c = { error: 'The Gospel must come from Matthew, Mark, Luke or John.' };
  if (c?.cite) {
    const ps = /^(Psalm|Cant)/.test(c.cite), text = ps ? psalmVerses(c.cite).map(v => v[1]).join(' ') : (passage(c.cite, b, false) || []).join(' ');
    found[k] = [c.cite]; const t = text.replace(/\s+/g, ' ');
    box().innerHTML = `<p class="peek"><b>${esc(c.cite)}</b> ${esc(t.length > 260 ? t.slice(0, 260).replace(/\s\S*$/, '') + ' …' : t)}</p><button type="button" data-use="${k}|0">Use ${esc(c.cite)}</button>`; return;
  }
  if (c?.error && (/\d/.test(q) || findVerses(q, k, b).length === 0)) { box().innerHTML = `<p class="warn">${esc(c.error)}</p>`; return; }
  const all = findVerses(q, k, b), top = all.slice(0, 25); found[k] = top.map(x => x.cite);
  box().innerHTML = all.length ? `<p class="hint gap">${all.length === 1 ? 'One verse' : all.length > 25 ? `First 25 of ${all.length} verses` : `${all.length} verses`} in the ${k === 'psalm' ? 'Prayer Book Psalms' : BIBLES[b].name}. Tap one to set where the lesson starts and ends.</p><ul class="hits">${top.map((x, i) => `<li><button type="button" data-verse="${k}|${i}"><b>${esc(x.cite)}</b> ${esc(x.x)}</button></li>`).join('')}</ul>` : `<p class="hint gap">No verse has those words. Try fewer words, or type the verses, such as ${SLOTS[k][2]}.</p>`;
}
const hymnRow = (k, [n, t]) => `<li><button type="button" data-hymn="${k}|${n}"><b>${n}</b> ${esc(t)}</button></li>`;
function hymnHits(k, q) {
  const box = $('hits-' + k); if (!box || !TEXT.hymns) return; const idle = q.trim().length < 2, all = idle ? hymnIdeas(k, day(), S) : findHymns(q), top = all.slice(0, idle ? 60 : 12);
  box.innerHTML = `<li class="hint">${idle ? 'Suggested for this day. Type to search for another hymn.' : all.length ? `${all.length} ${all.length === 1 ? 'hymn' : 'hymns'}${all.length > 12 ? ', first 12 shown' : ''}` : 'No Hymnal title has those words. What you typed prints as the title.'}</li>` + top.map(h => hymnRow(k, h)).join('');
}

const row = (kind, i, k, l, x, type = 'text', ph = '') => `<label for="${kind}-${i}-${k}">${l}<input id="${kind}-${i}-${k}" type="${type}" value="${esc(x[k])}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
// Each church or chapel holds its own times. at: 0 is the church itself, 1 and up are the other locations.
const timesBox = at => S.times.map((x, i) => +x.at !== at ? '' : `<div class="time">${row('time', i, 'time', 'Service time', x, 'time')}${row('time', i, 'note', 'Note', x, 'text', 'Optional, such as With choir')}${row('time', i, 'celebrant', `${day() && officeOf(S, day()) ? 'Officiant' : 'Celebrant'}, if different`, x)}<button type="button" data-rmtime="${i}">Remove this time</button></div>`).join('') + (S.times.length < 12 ? `<button type="button" class="addtime" data-addtime="${at}">${S.times.some(x => +x.at === at) ? 'Add another service time' : 'Add a service time'}</button>` : '');
const sitesBox = () => `<fieldset><legend>Other locations</legend><p class="hint">Add each church or chapel that shares this bulletin. Each prints on the cover with its own times.</p>${S.sites.map((x, i) => `<div class="site"><p><b>Location ${i + 2}</b><button type="button" data-rm="${i}">Remove</button></p>${row('site', i, 'name', 'Name', x)}${row('site', i, 'place', 'Address or town', x)}${timesBox(i + 1)}</div>`).join('')}${S.sites.length < 8 ? '<button type="button" data-add>Add a location</button>' : ''}</fieldset>`;
const mark = c => `<svg viewBox="0 0 ${c.w} ${c.h}" aria-hidden="true"><path d="${c.d}"/></svg>`;
const crossBox = () => `<fieldset><legend>Cover design</legend><div class="crosses">${Object.entries(CROSSES).map(([k, c]) => [k, c.name, mark(c)]).concat([['own', 'Your own image', '<span>Image</span>'], ['none', 'No cross', '<span>None</span>']]).map(([k, n, m]) => `<button type="button" data-cross="${k}" aria-label="${n}" title="${n}" aria-pressed="${S.cross === k}">${m}</button>`).join('')}</div><p class="hint">${S.cross === 'own' ? 'Your own image' : CROSSES[S.cross]?.name || 'No cross'}</p>${S.cross === 'own' ? picBox('crossImg', 'Add an image', false) : ''}</fieldset>`;
const designBox = d => { const k = d && designFor(S, d); return `${select('design', 'Season and holiday design', [['auto', 'Automatic for the season'], ...Object.entries(DESIGNS).map(([v, x]) => [v, x.name]), ['none', 'No design']])}<p class="hint">Automatic adds a design on the Sundays of Advent and Lent, Ash Wednesday, the Day of Pentecost and All Saints, from Christmas Eve to January 5, and from the Easter Vigil until Ascension Day and on the Sunday after it. Advent is purple, or blue if you print headings in the color of the day and pick blue.</p>${k ? tick('designColor', 'Print the design in color') + tick('greet', 'Print a greeting on the cover') + (S.greet ? `<label for="greeting">Greeting<input id="greeting" type="text" value="${esc(S.greeting)}" placeholder="${esc(designLine({ ...S, greeting: '' }, d))}" autocomplete="off"></label>` : '') : ''}`; };
// Where a list of images is kept: a field of the form, a picture under one announcement, or an image section
const picHome = id => { const m = id.match(/^(shot|newspic)-(\d+)$/); return m ? { get: () => m[1] === 'shot' ? S.shots[m[2]]?.img || '' : S.newsPics.find(x => x.at === m[2])?.img || '', set: v => { if (m[1] === 'shot') { if (S.shots[m[2]]) S.shots[m[2]].img = v; return; } const x = S.newsPics.find(q => q.at === m[2]); if (!v) S.newsPics = S.newsPics.filter(q => q !== x); else if (x) x.img = v; else S.newsPics.push({ at: m[2], img: v, size: 'medium' }); } } : { get: () => S[id] || '', set: v => { S[id] = v; } }; };
const SIZE = [['full', 'Full width'], ['medium', 'Medium'], ['small', 'Small']];
// An image resized in the editor shows its own size until one of these is picked
const sizeBox = (id, x) => { const own = picList(x.img).find(p => p.scale)?.scale; return select(id, 'Size', own ? [['', `Your own size (${Math.round(own * 100)}% of the page width)`], ...SIZE] : SIZE, own ? '' : x.size); };
const newsPicBox = () => { const l = lines(S.news); return !l.length ? '' : `<fieldset><legend>Pictures for announcements</legend><p class="hint">A picture prints right under its announcement.</p>${l.map((x, i) => { const p = S.newsPics.find(q => +q.at === i); return `<div class="site"><p class="cut">${esc(x)}</p>${picBox('newspic-' + i, p ? 'Change the picture' : 'Add a picture', false, 'Picture')}${p ? sizeBox(`np-${i}-size`, p) : ''}</div>`; }).join('')}</fieldset>`; };
const shotBox = d => {
  const parts = d ? partsOf(buildService(S, d)) : [], many = n => parts.filter(p => p.name === n).length > 1, opts = parts.map(p => [p.key, p.name + (many(p.name) ? ` (${p.n})` : '')]);
  return `<p class="hint">Print your own image in place of a part of the service, such as the verses of a hymn, or add an image as a new section.</p>${S.shots.map((x, i) => {
    const on = shotOn(S, x), sel = (k, label, list) => select(`shot-${i}-${k}`, label, list, x[k]), gone = !opts.some(o => o[0] === x.place);
    return `<div class="site"><p><b>Image section ${i + 1}</b><button type="button" data-rmshot="${i}">Remove</button></p>${on ? '' : `<p class="warn">This was made for ${esc(niceDate(x.date))}, so it does not print today. <button type="button" data-shotnow="${i}">Use it today</button></p>`}
      ${sel('act', 'What to do', [['replace', 'Replace a part of the service'], ['after', 'Add a section after'], ['before', 'Add a section before']])}${sel('place', 'Which part', gone ? [[x.place, x.place.split('#')[0] + ' (not in this service)'], ...opts] : opts)}
      ${x.act === 'replace' ? `<label class="tick" for="shot-${i}-bare"><input id="shot-${i}-bare" type="checkbox" ${x.bare ? '' : 'checked'}><span>Keep the heading above the image</span></label>` : row('shot', i, 'title', 'Heading', x, 'text', 'Optional')}
      ${picBox('shot-' + i, picList(x.img).length ? 'Add another image' : 'Add an image (PNG or JPG)', true, 'Image')}${sizeBox(`shot-${i}-size`, x)}${row('shot', i, 'credit', 'Credit line', x, 'text', 'Writer and copyright owner, or Public domain')}
      <label class="tick" for="shot-${i}-date"><input id="shot-${i}-date" type="checkbox" ${x.date ? '' : 'checked'}><span>Use it on every date</span></label></div>`; }).join('')}${S.shots.length < 20 && d ? '<div class="two"><button type="button" data-addshot="replace">Replace a part with an image</button><button type="button" data-addshot="after">Add an image section</button></div>' : ''}`;
};
// Keeps each picture with its announcement while the lines above it are edited. One whose line is cleared comes back if the line does.
let newsWas = [], strays = [];
function followNews() {
  const now = lines(S.news), was = newsWas; newsWas = now; if (was.join('\n') === now.join('\n')) return;
  let a = 0, z = 0; while (a < was.length && a < now.length && was[a] === now[a]) a++; while (z < was.length - a && z < now.length - a && was[was.length - 1 - z] === now[now.length - 1 - z]) z++;
  const keep = []; for (const x of S.newsPics) { const i = +x.at, to = i < a ? i : i >= was.length - z ? i + now.length - was.length : i < now.length - z ? i : -1; if (to < 0) strays.push({ ...x, line: was[i] }); else keep.push({ ...x, at: String(to) }); }
  S.newsPics = keep; strays = strays.filter(x => { const i = now.indexOf(x.line); if (i < 0 || S.newsPics.some(q => +q.at === i)) return true; S.newsPics.push({ at: String(i), img: x.img, size: x.size }); return false; });
  $('newspics').innerHTML = newsPicBox();
}
const picBox = (id, label, many, name = 'Cover image') => `<div class="pics">${picList(picHome(id).get()).map((p, i) => `<figure><img src="${esc(picURL(p.id))}" alt="${many ? `Page ${i + 1}` : name}"><div class="two"><button type="button" data-edpic="${id}|${i}">Edit image</button><button type="button" data-unpic="${id}|${i}">Remove</button></div></figure>`).join('')}<label class="pick">${label}<input type="file" data-pic="${id}" accept="image/*" ${many ? 'multiple' : ''}></label></div>${store ? '' : '<p class="hint">Images cannot be saved in this view. They last until you close the page.</p>'}`;
const songBox = k => `${select(k + 'Show', 'What to print', [['title', 'Title only'], ['words', 'Words'], ['music', 'Sheet music'], ['both', 'Sheet music and words'], ['only', 'An image in place of the title']])}${songShows(S, k, 'music') ? picBox(k + 'Img', S[k + 'Show'] === 'only' ? 'Add an image (PNG or JPG)' : 'Add a page of music (PNG or JPG)', true) : ''}${songShows(S, k, 'words') ? area(k + 'Words', 'Words', 6) : ''}${S[k + 'Show'] === 'title' ? '' : area(k + 'Credit', 'Credit line', 2, 'Name the writer and copyright owner, or put “Public domain”.')}`;
const dayBox = d => { const c = cal(); return !d ? `<p class="warn">${esc(c.why)}</p>` : c.days.length > 1 ? select('dayPick', 'This date can be kept as', c.days.map((x, i) => [i, x.title])) : ''; };
function drawForm(skip) {
  const d = day();
  newsWas = lines(S.news);
  for (const [id, , f] of PARTS) { if (id === skip) { $('dyn-day').innerHTML = dayBox(d); $('dyn-design').innerHTML = designBox(d); continue; } $('body-' + id).innerHTML = f(d); }
}

// ---- preview
const br = x => esc(x).replace(/\n/g, '<br>');
const wide = p => p.scale ? ` style="width:${p.scale * 100}%;max-width:none;max-height:none"` : '';
const coverArt = b => b.pic ? `<img class="art"${wide(b.pic)} src="${esc(picURL(b.pic.id))}" alt="Cover image">` : CROSSES[b.cross] ? `<i class="cross">${mark(CROSSES[b.cross])}</i>` : '<i class="cross"></i>';
const coverDay = b => { const [a, z] = splitTitle(b.day); return b.design ? `${b.line ? `<p class="line">${esc(b.line)}</p>` : ''}${a ? `<p class="over">${esc(a)}</p>` : ''}<h3>${esc(z)}</h3>` : `<h3>${esc(b.day)}</h3>`; };
const VIEW = {
  cover: b => `<header class="cover${b.design ? ' fest' : ''}">${b.logo ? `<img class="logo"${wide(b.logo)} src="${esc(picURL(b.logo.id))}" alt="${esc(b.church || 'Church')} logo">` : ''}${b.named ? `<h2>${esc(b.church || 'Church name')}</h2>` : ''}${b.place || b.mainWhen ? `<p>${[b.place, b.mainWhen].filter(Boolean).map(esc).join('<br>')}</p>` : ''}${b.sites.map(x => `<p class="site2"><b>${esc(x.name || x.place)}</b><br>${[x.name ? x.place : '', x.when].filter(Boolean).map(esc).join('<br>')}</p>`).join('')}${coverArt(b)}${coverDay(b)}<p><em>${esc(b.sub)}</em></p><p>${br(b.when)}</p><p>${esc(b.rite)}</p>${b.clergy.length ? `<p class="clergy">${b.clergy.map(esc).join('<br>')}</p>` : ''}${b.welcome.map(x => `<p class="wel">${br(x)}</p>`).join('')}</header>`,
  note: b => `<p class="rub plain">${esc(b.x)}</p>`, section: b => { const k = $('paper').dataset.fest; return `<h3 class="sec">${k ? artSVG(ART.sprig(k, mono(day()), false), 26, 14) : ''}<span>${esc(b.x)}</span>${k ? artSVG(ART.sprig(k, mono(day()), true), 26, 14) : ''}</h3>`; },
  title: b => `<h4><span>${esc(b.l)}</span><em>${esc(b.r)}</em></h4>`, rubric: b => `<p class="rub">${esc(b.x)}</p>`,
  text: b => `<p>${br(b.x)}</p>`, people: b => `<p class="ppl">${br(b.x)}</p>`, words: b => `<p class="ind">${br(b.x)}</p>`, song: b => `<p class="ind">${esc(b.x)}</p>`,
  back: () => '<hr class="back">',
  small: b => `<p class="sm">${esc(b.x)}</p>`, center: b => `<p class="mid">${esc(b.x)}</p>`, list: b => `<ul>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`,
  image: b => `<img class="score"${b.size && b.size < 1 ? ` style="width:${b.size * 100}%"` : ''} src="${esc(picURL(b.id))}" alt="${esc(b.alt)}">`,
  verses: b => `<div class="psalm">${b.items.map(v => `<span>${v.n}</span><p class="${v.b || v.head ? 'say' : ''}">${br(v.x)}</p>`).join('')}</div>`,
  rows: b => `<dl>${b.rows.map(([a, x]) => a ? `<dt>${esc(a)}</dt><dd class="${a === 'People' ? 'say' : ''}">${br(x)}</dd>` : `<dd class="rub only">${esc(x)}</dd>`).join('')}</dl>`,
};
VIEW.names = VIEW.table = b => VIEW.rows(b).replace('<dl>', '<dl class="wide">');
// One color for the design when it is not printed in color, as for a black and white copier
const inkColor = d => ink === 'day' && d ? HUES[hueOf(S, d)][1] : ink === 'red' ? '#b3142b' : '#111111';
const mono = d => S.designColor ? '' : inkColor(d);
// The color of the day wins over the holiday design's own title color. The border keeps the design's colors.
const headColor = (d, fest) => fest && ink !== 'day' ? mono(d) || DESIGNS[fest].main : inkColor(d);
function frame() { // the border is drawn to fit the cover as it is laid out
  const c = document.querySelector('.cover.fest'); if (!c) return; c.querySelector('.frame')?.remove(); if (!c.offsetWidth) return;
  const z = Math.max(.8, Math.min(1.25, c.offsetWidth / 396)), w = c.offsetWidth / z, h = c.offsetHeight / z; c.insertAdjacentHTML('afterbegin', artSVG(ART.border($('paper').dataset.fest, w, h, mono(day())), w, h, 'class="frame"'));
}
function draw() {
  const d = day(), fest = d ? designFor(S, d) : ''; $('paper').dataset.fest = fest; for (const v of ['--fest', '--head']) $('paper').style.setProperty(v, headColor(d, fest));
  $('huebox').hidden = ink !== 'day' || !d;
  if (d) { $('hue').innerHTML = Object.entries(HUES).map(([k, [n]]) => `<option value="${k}">${n}${k === d.color ? ' (customary)' : ''}</option>`).join(''); $('hue').value = hueOf(S, d); }
  document.body.dataset.color = d ? d.color : 'none'; document.body.dataset.ink = ink;
  $('dayname').textContent = d ? d.title : 'No service for this date';
  $('dayline').textContent = d ? `${niceDate(S.date)}. Year ${d.year}${d.proper ? `, Proper ${d.proper}` : ''}. ${{ purple: 'Purple or blue', white: 'White or gold', green: 'Green', red: 'Red' }[d.color]} is customary.` : cal().why;
  $('paper').innerHTML = d ? build(S, d).map(b => VIEW[b.t](b)).join('') : `<p class="empty">${esc(cal().why)}</p>`;
  frame();
  drawChecks(d);
  for (const b of document.querySelectorAll('[data-file]')) b.disabled = !dl || !d || busy;
  $('fold').disabled = !d;
  $('mine').hidden = !S.sample;
  for (const [k] of SONGS) if ($('sum-' + k)) $('sum-' + k).textContent = S[k];
}
// ---- the proofreader: Prayer Book rules from check(), and typing mistakes from proof.js. Both run on this device.
// Bulletins already made are kept on this device, so the next one can be compared with them even with no saved copies.
const past = () => { const l = read(KEY + '-past'), all = new Map(saved.map(x => [x.state.date + '|' + x.state.church, x.state])); for (const x of Array.isArray(l) ? l : []) if (fits(x)) all.set(x.date + '|' + x.church, x); return [...all.values()].map(load); };
const remember = () => { if (S.sample || !day()) return; const { siteText, shots, newsPics, checked, ...x } = S, l = read(KEY + '-past'); write(KEY + '-past', [x, ...(Array.isArray(l) ? l : []).filter(p => fits(p) && (p.date !== S.date || p.church !== S.church))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)); };
const mark1 = x => `${S.date}|${x.x}`; // a tick belongs to one message on one date
let findings = [];
function proofed(d) {
  let mine; try { mine = Proof.read(S, d, { past: past(), today: today() }); } catch (e) { console.error(e); mine = [{ level: 'fix', x: 'The proofreader could not finish reading this bulletin, so check the dates, names and hymns yourself.' }]; }
  const all = [...mine.map(x => ({ ...x, mine: true })), ...check(S, d).map(x => ({ ...x, go: x.level === 'ok' ? '' : Proof.part(x.x) }))].map(x => ({ ...x, seen: x.level === 'look' && S.checked.includes(mark1(x)) }));
  const rank = x => x.level === 'fix' ? 0 : x.level === 'look' ? x.seen ? 2 : 1 : 3; return all.sort((a, b) => rank(a) - rank(b));
}
const checkRow = (x, i, short) => `<li class="${x.seen ? 'ok' : x.level}"><b>${x.seen ? 'Checked' : { fix: 'To fix', look: 'Please look', ok: 'Done' }[x.level]}</b><div><span>${esc(x.x)}${x.ref ? ` <em>${esc(x.ref)}</em>` : ''}</span>${x.go || x.level === 'look' && !short ? `<p>${x.go ? `<button type="button" data-see="${i}">Show me</button>` : ''}${x.level === 'look' && !short ? `<button type="button" data-okay="${i}">${x.seen ? 'Undo' : 'It’s right'}</button>` : ''}</p>` : ''}</div></li>`;
function drawChecks(d) {
  findings = d ? proofed(d) : []; if (Proof.pasted(S) && !TEXT.kjv && !FAILED.kjv && !waiting.kjv) loadText('kjv').then(() => drawChecks(day())); // pasted lessons are compared with it
  const c = findings, fix = c.filter(x => x.level === 'fix').length, look = c.filter(x => x.level === 'look' && !x.seen).length, on = document.activeElement?.closest?.('#checks [data-okay], #checks [data-see]'), was = on && Object.entries(on.dataset)[0];
  $('checks').innerHTML = c.map((x, i) => checkRow(x, i)).join(''); if (was) $('checks').querySelector(`[data-${was[0]}="${was[1]}"]`)?.focus({ preventScroll: true });
  $('tally').textContent = !d ? '' : fix ? `${fix} to fix${look ? `, ${look} to look at` : ''}` : look ? `Nothing to fix, ${look} to look at` : 'Nothing to fix';
  $('tally').className = fix ? 'bad' : '';
  const p = d && !S.sample && Proof.earlier(S, past())[0]; $('against').textContent = !d || S.sample ? '' : p ? `Compared with your bulletin for ${niceDate(p.date)}.` : 'There is no earlier bulletin to compare with yet. Once you make or save one, the next is checked for anything left over.';
}
function checksClicked(e) {
  const b = e.target.closest('[data-see], [data-okay]'), x = b && findings[b.dataset.see ?? b.dataset.okay]; if (!x) return;
  if (b.dataset.see) return showMe(x);
  const k = mark1(x); S.checked = x.seen ? S.checked.filter(q => q !== k) : [...S.checked.filter(q => q.startsWith(S.date)), k]; drawChecks(day()); write(KEY, S);
}
// Opens the part of the form that a message is about, with the cursor in the field
function showMe(x) { goTo(x.go); const f = x.at && $(x.at); if (!f) return; for (let p = f.closest('details'); p; p = p.parentElement.closest('details')) p.open = true; f.scrollIntoView({ block: 'center' }); quiet = true; f.focus({ preventScroll: true }); quiet = false; }
// Before a file is made, what is still open is shown once. The person decides.
function askFirst() {
  const d = day(); drawChecks(d); const c = findings.map((x, i) => [x, i]).filter(([x]) => x.level === 'fix' || x.mine && x.level === 'look' && !x.seen); if (!c.length) return Promise.resolve(true);
  if (!$('proof')) document.body.insertAdjacentHTML('beforeend', '<dialog id="proof" aria-labelledby="proof-head"><h2 id="proof-head">Before you print</h2><p id="proof-say"></p><ul class="checks" id="proof-list"></ul><div class="ends"><button type="button" data-end="yes">Make the file anyway</button><button type="button" class="go" data-end="no">Go back and fix</button></div></dialog>');
  const box = $('proof'), n = c.filter(([x]) => x.level === 'fix').length, l = c.length - n; $('proof-say').textContent = `The proofreader found ${[n && `${n} to fix`, l && `${l} to look at`].filter(Boolean).join(' and ')}.`; $('proof-list').innerHTML = c.map(([x, i]) => checkRow(x, i, true)).join('');
  return new Promise(done => {
    let yes = false, see = null; const press = e => { const b = e.target.closest('[data-end], [data-see]'); if (!b) return; yes = b.dataset.end === 'yes'; see = b.dataset.see ? findings[b.dataset.see] : null; box.close(); };
    box.addEventListener('click', press); box.addEventListener('close', () => { box.removeEventListener('click', press); if (see) showMe(see); done(yes); }, { once: true }); box.showModal(); box.scrollTop = 0; box.querySelector('[data-end=no]').focus({ preventScroll: true });
  });
}
// A Hymnal number fills in its title, and a title picked from the list fills in its number
function hymnFill(id) {
  const k = id.replace(/Src$/, ''); if (!TEXT.hymns || !SONGS.some(x => x[0] === k)) return;
  const set = (f, v) => { S[f] = v; $(f).value = v; }, titles = [...TEXT.hymns.values()];
  if (id !== k) { const n = hymnNumber($(id).value); if (!n) return; set(id, `Hymnal 1982, ${n}`); if (!S[k].trim() || titles.includes(S[k].trim())) set(k, TEXT.hymns.get(n)); }
  else { const v = $(k).value.trim(), hit = [...TEXT.hymns].filter(x => x[1] === v).map(x => x[0]); if (hit.length && (!S[k + 'Src'].trim() || hymnNumber(S[k + 'Src']) && !hit.includes(hymnNumber(S[k + 'Src'])))) set(k + 'Src', `Hymnal 1982, ${hit[0]}`); }
  soon();
}
const needTexts = async () => { const need = ['psalter', 'hymns']; if (BIBLES[S.trans].own) need.push(S.trans, 'kjv'); await Promise.all(need.map(x => loadText(x)));
  const own = OWN.map(k => S[k]).filter(x => x && !/^(Psalm|Cant)/.test(x)); if (!own.length || !BIBLES[S.trans].own) return;
  await loadText(S.trans + '-full'); if (own.some(c => !canRead(c, S.trans))) await loadText('kjv-full'); // books only the King James file has
};

// ---- images: shrunk here, then kept with the page's files, so a bulletin only stores their ids
const PICS = new Map(), picURL = id => PICS.get(id)?.url || (/^[\w-]+$/.test(id) && !id.startsWith('local') ? '/_blob/' + id : 'data:,');
const toImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function toPNG(src, cover) {
  const i = await toImage(src), w0 = i.naturalWidth || 600, h0 = i.naturalHeight || 600, z = Math.min(1, (cover ? 1200 : 2000) / Math.max(w0, h0 * (cover ? 1 : .7)));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * z)); c.height = Math.max(1, Math.round(h0 * z));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
  return packed(c);
}
async function packed(c) { const blob = (t, q) => new Promise(r => c.toBlob(r, t, q)); let b = await blob('image/png'); if (b.size > 1.5e6) b = await blob('image/jpeg', .88); return { b, w: c.width, h: c.height }; }
// Keeps a finished picture and gives its id
async function keepPic(b) {
  let key; if (store) { const r = await store.upload(b); key = r.id; PICS.set(key, { url: r.url }); } else { key = 'local' + Math.random().toString(36).slice(2); PICS.set(key, { url: URL.createObjectURL(b) }); }
  Object.assign(PICS.get(key), { bytes: new Uint8Array(await b.arrayBuffer()), type: b.type }); return key;
}
// Drops the printed size set in the editor, and keeps the crop and the turn
const unscaled = v => v.split('\n').map(l => { const p = l.split('|'); if (p.length > 3) p[3] = ''; return p.join('|'); }).join('\n');
async function editPic(id, i) {
  const home = picHome(id), p = picList(home.get())[i]; if (!p) return; const o = p.from || p, line = home.get().split('\n')[i];
  const cap = (w, h, box) => Math.min(w, h / box * p.w / p.h), x = id.startsWith('shot-') ? S.shots[id.slice(5)] : id.startsWith('newspic-') ? S.newsPics.find(q => q.at === id.slice(8)) : null;
  const size = p.scale || (id === 'crossImg' ? cap(.8, 130, 320) : id === 'logoImg' ? cap(.85, 92, 320) : x ? SIZES[x.size] || 1 : 1);
  try {
    await PicEdit.open({ url: picURL(o.id), w: o.w, h: o.h, size, params: p.from?.changes, use: async r => {
      let k = { id: o.id, w: o.w, h: o.h }; if (r.canvas) { const { b, w, h } = await packed(r.canvas); k = { id: await keepPic(b), w, h }; }
      const all = home.get().split('\n'); if (all[i] !== line) throw new Error('changed'); all[i] = [k.id, k.w, k.h, r.size, o.id, o.w, o.h, r.params].join('|'); home.set(all.join('\n')); drawForm(); document.querySelector(`[data-edpic="${id}|${i}"]`)?.focus(); say('Image changed.'); soon();
    } });
  } catch { say('The image did not load, so it cannot be edited. Remove it and add it again.', true); }
}
async function addPics(el) {
  const id = el.dataset.pic, home = picHome(id), cover = id === 'crossImg' || id === 'logoImg' || id.startsWith('newspic-'), files = [...el.files]; if (!files.length) return; say('Adding your image…'); el.disabled = true; let bad = 0;
  for (const f of files) {
    const url = URL.createObjectURL(f);
    try {
      const { b, w, h } = await toPNG(url, cover), key = await keepPic(b);
      home.set((cover ? '' : home.get() ? home.get() + '\n' : '') + `${key}|${w}|${h}`);
    } catch (e) { bad++; }
    URL.revokeObjectURL(url);
  }
  say(bad ? `${bad === 1 ? 'One image' : bad + ' images'} could not be added. Use a PNG or JPG file.` : 'Image added.', !!bad); drawForm(); soon();
}
async function loadPics(blocks) {
  for (const p of blocks.flatMap(b => b.t === 'image' ? [b] : b.t === 'cover' ? [b.pic, b.logo].filter(Boolean) : [])) {
    if (PICS.get(p.id)?.bytes) continue;
    try { const { b } = await toPNG(picURL(p.id), false); PICS.set(p.id, { ...PICS.get(p.id), bytes: new Uint8Array(await b.arrayBuffer()), type: b.type }); } catch { throw new Error('An image did not load. Remove it and add it again.'); }
  }
  return new Map([...PICS].filter(x => x[1].bytes));
}
// A lesson has been picked: close the list, keep the keyboard where it was
let quiet = false;
function settle(k) { asked[k] = ''; clearTimeout(finding); $('find-' + k).value = ''; say(`${SLOTS[k][1]}: ${chosenReadings(S, day())[k]}.`); drawForm(); needTexts().then(draw); refocus('find-' + k); }
const refocus = id => { if (matchMedia('(pointer: coarse)').matches) return; quiet = true; $(id)?.focus(); quiet = false; }; // not on a phone, where it would bring the keyboard back
function focused(e) {
  const c = e.target.closest('.combo'); if (!c || quiet || e.target.tagName !== 'INPUT') return; const k = c.dataset.slot;
  if (k) { if (!$('found-' + k).hidden) return; asked[k] = ''; e.target.select(); offer(k); drop(k, true); } else if (e.target.id === c.dataset.song && !$('hits-' + c.dataset.song).innerHTML) { e.target.select(); hymnHits(c.dataset.song, ''); }
}
function left(e) { // leaving a box without picking anything puts back what it held
  const c = e.target.closest('.combo'); if (!c || c.contains(e.relatedTarget)) return; const k = c.dataset.slot;
  if (k) { clearTimeout(finding); asked[k] = ''; const f = $('find-' + k); if (f) f.value = f.dataset.now; drop(k, false); } else { const h = $('hits-' + c.dataset.song); if (h) h.innerHTML = ''; }
}
function keyed(e) {
  const c = e.target.closest('.combo'); if (!c) return; const box = c.querySelector('.drop'), list = [...box.querySelectorAll('button')], at = list.indexOf(document.activeElement);
  if (e.key === 'Escape') { quiet = true; c.querySelector('input').focus(); quiet = false; const k = c.dataset.slot; if (k) { asked[k] = ''; $('find-' + k).value = $('find-' + k).dataset.now; drop(k, false); } else box.innerHTML = ''; e.preventDefault(); }
  if (e.key === 'ArrowDown' && list.length) { list[Math.min(at + 1, list.length - 1)].focus(); e.preventDefault(); }
  if (e.key === 'ArrowUp' && at >= 0) { if (at) list[at - 1].focus(); else { quiet = true; c.querySelector('input').focus(); quiet = false; } e.preventDefault(); }
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (c.dataset.slot && (asked[c.dataset.slot] || '').trim()) list[0]?.click(); }
}

// ---- music that follows the date. Words and sheet music a person added are kept on this device by title, and come back with the hymn.
const songbook = () => read(KEY + '-songs') || {};
function putSong(k, n, title = n ? TEXT.hymns.get(n) || '' : '') {
  if (n && plain(title) === plain(S[k])) { S[k] = title; S[k + 'Src'] = `Hymnal 1982, ${n}`; return; }
  const book = songbook(), parts = ['Words', 'Credit', 'Img', 'Show']; if (S[k].trim() && (S[k + 'Words'].trim() || S[k + 'Img'])) { book[plain(S[k])] = parts.map(p => S[k + p]); write(KEY + '-songs', book); }
  const had = title && book[plain(title)]; S[k] = title; S[k + 'Src'] = n ? `Hymnal 1982, ${n}` : ''; parts.forEach((p, i) => { S[k + p] = had ? had[i] : BLANK[k + p]; });
}
async function fillMusic(asked) {
  if (!asked && !S.autoMusic) return; const date = S.date; await loadText('hymns'); const d = day(); if (!d || S.date !== date) return;
  if (!TEXT.hymns) return say('The hymn list did not load, so the music was not changed.', true);
  const m = musicFor(d, S); for (const [k] of SONGS) putSong(k, (songFits(k, d) || officeOf(S, d)) && m[k] || 0); drawForm(); soon(); if (asked) say(`Hymns suggested for ${d.title}.`);
}
function clicked(e) {
  const b = e.target.closest('button'); if (!b) return; const x = b.dataset;
  if ('add' in x) { S.sites.push({ name: '', place: '' }); if (S.times.length < 12) S.times.push({ time: '', at: String(S.sites.length), note: '', celebrant: '' }); drawForm(); $(`site-${S.sites.length - 1}-name`).focus(); }
  else if (x.rm) { // its times go with it, and later locations move up one
    const n = +x.rm + 1; S.sites.splice(n - 1, 1); S.times = S.times.filter(t => +t.at !== n); for (const t of S.times) if (+t.at > n) t.at = String(+t.at - 1); drawForm();
  }
  else if ('addtime' in x) { S.times.push({ time: '', at: x.addtime, note: '', celebrant: '' }); drawForm(); $(`time-${S.times.length - 1}-time`).focus(); }
  else if (x.rmtime) { S.times.splice(+x.rmtime, 1); drawForm(); }
  else if (x.cross) { S.cross = x.cross; drawForm(); document.querySelector(`[data-cross="${x.cross}"]`)?.focus(); }
  else if ('forget' in x) { OwnBible.forget().then(() => { drawForm(); draw(); say('Your NRSV file was removed from this device.'); }); return; }
  else if ('noeow' in x) { Eow.forget().then(() => { if (S.rite === 'e') { S.rite = '2'; anew(); } drawForm(); soon(); say('Enriching Our Worship 1 was removed from this device, and this bulletin is back to Rite Two.'); }); return; }
  else if ('eow' in x) { eowFail = ''; autoEow(); return; }
  else if ('site' in x) { getSite(b); return; }
  else if (x.edpic) { const [id, i] = x.edpic.split('|'); editPic(id, +i); return; }
  else if (x.unpic) { const [id, i] = x.unpic.split('|'); const h = picHome(id); h.set(h.get().split('\n').filter((_, n) => n !== +i).join('\n')); drawForm(); }
  else if (x.addshot) { const p = partsOf(buildService(S, day())); S.shots.push({ place: (x.addshot === 'replace' && p.find(q => q.song) || p[0]).key, act: x.addshot, title: '', img: '', size: 'full', credit: '', date: S.date, bare: '' }); drawForm(); $(`shot-${S.shots.length - 1}-act`).focus(); }
  else if (x.rmshot) { S.shots.splice(+x.rmshot, 1); drawForm(); }
  else if (x.shotnow) { S.shots[x.shotnow].date = S.date; drawForm(); }
  else if (x.use) { const [k, i] = x.use.split('|'); const R = chosenReadings(S, day()), at = R.lists[k].indexOf(found[k][+i]); S['own' + SLOTS[k][0]] = at < 0 ? found[k][+i] : ''; if (at >= 0) S['alt' + SLOTS[k][0]] = String(at); settle(k); }
  else if (x.verse) { const [k, i] = x.verse.split('|'); asked[k] = found[k][+i]; $('find-' + k).value = asked[k]; find(k); $('find-' + k).focus(); }
  else if (x.due) { const [k, i] = x.due.split('|'); S['own' + SLOTS[k][0]] = ''; S['alt' + SLOTS[k][0]] = i; settle(k); }
  else if ('suggest' in x) return fillMusic(true);
  else if (x.hymn) { const [k, n] = x.hymn.split('|'); putSong(k, +n); $(k).value = S[k]; drawForm(); refocus(k); } // the box is set first, or its half-typed words would be saved as it closes
  else return;
  soon();
}
// A new day starts from its own appointed lessons
const fresh = () => { for (const k of ['altFirst', 'altPsalm', 'altSecond', 'altGospel', 'altCollect', 'altPreface']) S[k] = '0'; for (const k of OWN) S[k] = ''; anew(); };
// The Office's own choices follow the day, the rite, and the time of day
const anew = () => { S.ofSentence = '0'; S.ofInv = S.ofCant1 = S.ofCant2 = ''; };
let timer, finding; const soon = () => { clearTimeout(timer); timer = setTimeout(() => { draw(); write(KEY, S); }, 150); };
const RESHAPE = ['baptism', 'funChild', 'funPray', 'funCommunion', 'funCommit', 'wedKind', 'wedCommunion', 'bapProper', 'bapCommunion', 'bapPrayers', 'service', 'prayerE', 'ewProper', 'confess', 'ofRead', 'ofSecond', 'head', 'autoMusic', 'design', 'greet', 'rite', 'communion', 'washing', 'strip', 'cross2', 'reserved', 'date', 'dayPick', 'track', 'xmasSet', 'form', 'praise', 'prayer', 'viConfession', 'palmShort', 'trans', ...SONGS.map(x => x[0] + 'Show')];
function changed(e) {
  const id = e.target.id, at = id.match(/^(site|time)-(\d+)-(\w+)$/);
  if (id === 'eowpdf') { const f = e.target.files[0]; if (e.type === 'change' && f) openEow(e.target); return; }
  if (id === 'lpaste') { if (e.type === 'change' && e.target.value.trim()) useSite(e.target.value, ''); return; }
  if (id === 'ownpdf') { if (e.type === 'change') openOwn(e.target); return; }
  if (e.target.dataset.pic) { if (e.type === 'change') addPics(e.target); return; }
  if (at) {
    const list = at[1] === 'site' ? S.sites : S.times; if (!list[at[2]] || !(at[1] === 'site' ? SITE : TIME).includes(at[3])) return; list[at[2]][at[3]] = e.target.value;
    return soon();
  }
  const im = id.match(/^(shot|np)-(\d+)-(\w+)$/);
  if (im) {
    const [, kind, n, k] = im, x = kind === 'shot' ? S.shots[n] : S.newsPics.find(q => q.at === n); if (!x || !(kind === 'shot' ? SHOT : NEWSPIC).includes(k)) return;
    const v = k === 'bare' ? (e.target.checked ? '' : '1') : k === 'date' ? (e.target.checked ? '' : S.date) : e.target.value; if (k === 'size') { if (!v) return; const own = picList(x.img).some(p => p.scale); x.size = v; if (own) { x.img = unscaled(x.img); drawForm(); $(id)?.focus(); } return soon(); }
    if (x[k] === v) return; x[k] = v;
    if (k === 'act') { drawForm(); $(id)?.focus(); } return soon();
  }
  if (id === 'holyday') { if (!e.target.value) return; const [iso, i] = e.target.value.split('|'); if (Object.hasOwn(OCCASIONS, S.service)) S.service = 'eucharist'; S.date = iso; S.dayPick = +i; fresh(); fillMusic(); drawForm(); $('holyday').focus(); say(`Moved to ${day().title}, ${niceDate(iso)}.`); return soon(); }
  if (id.startsWith('find-')) { const k = id.slice(5); if (asked[k] === e.target.value) return; asked[k] = e.target.value; drop(k, true); clearTimeout(finding); finding = setTimeout(() => find(k), 300); return; }
  if (e.target.dataset.vigil) { const on = new Set(S.vigil.split(',')); on[e.target.checked ? 'add' : 'delete'](e.target.dataset.vigil); S.vigil = VLESSONS.map(x => x[0]).filter(x => on.has(x)).join(','); return soon(); }
  if (e.type === 'input' && SONGS.some(x => x[0] === id)) hymnHits(id, e.target.value);
  if (!(id in BLANK)) return;
  const v = e.target.type === 'checkbox' ? e.target.checked : typeof BLANK[id] === 'number' ? +e.target.value : e.target.value;
  if (e.type === 'change' && SONGS.some(x => id === x[0] || id === x[0] + 'Src')) { if (S[id] !== v || id.endsWith('Src')) { S[id] = v; } hymnFill(id); return soon(); }
  const was = S[id]; if (was === v) return; S[id] = v; if (id === 'news') followNews();
  if (id === 'wedKind' && /2$/.test(was) !== /2$/.test(v)) { if (S.wedGive === 'both') S.wedGive = 'presents'; fresh(); } // the two services list different lessons
  if (id === 'bapProper' || id === 'service' && (Object.hasOwn(OCCASIONS, was) || Object.hasOwn(OCCASIONS, v))) { S.dayPick = 0; fresh(); if (day()) fillMusic(); } // its own lessons and hymns
  if (id === 'trans') { if (!S.bible.trim() || Object.values(BIBLES).some(b => b.line === S.bible.trim())) S.bible = BIBLES[v].line; }
  if (id === 'rite' || id === 'service') anew();
  if (id === 'rite') { eowFail = ''; autoEow(); }
  if (id === 'rite') { if (v === '1' && S.form === 'III') S.form = 'whole'; if (v !== '1' && S.form === 'whole') S.form = 'III'; }
  if (['date', 'dayPick', 'track', 'xmasSet'].includes(id)) { if (id === 'date') S.dayPick = 0; if (!ownDay(S)) { fresh(); if (id !== 'track' && day()) fillMusic(); } } // a funeral or wedding keeps its lessons and hymns when it moves
  if (RESHAPE.includes(id)) { drawForm(id === 'date' ? 'service' : ''); if (id !== 'date') $(id)?.focus(); }
  if (id === 'trans') needTexts().then(draw);
  soon();
}
function show(state) { S = load(state); needTexts().then(() => { draw(); }); if (!fits(S)) S.date = nextSunday(); drawForm(); $('ink').value = ink; draw(); write(KEY, S); eowFail = ''; autoEow(); }

// ---- files
let ink = ['red', 'day'].includes(read(KEY + '-ink')) ? read(KEY + '-ink') : 'black';
const say = (t, bad) => { for (const id of ['msg', 'note']) { $(id).textContent = t; $(id).className = bad ? 'bad' : ''; } };
const looks = d => ({ ink, design: designFor(S, d), mono: mono(d), head: headColor(d, designFor(S, d)), title: `${S.church || 'Bulletin'}, ${d.title}`, church: S.church });
const allTexts = async () => { await ownReady; await eowTrip; await needTexts(); if (BIBLES[S.trans].own && S.fullText && !TEXT[S.trans] || S.psalmFull && !TEXT.psalter || S.fullText && BIBLES[S.trans].own && !TEXT[S.trans].full && OWN.some(k => S[k] && !/^(Psalm|Cant)/.test(S[k]))) throw new Error('The Bible or psalm text did not load. Check your connection and try again.'); };
async function file(kind) {
  if (!day() || busy || !dl || $('proof')?.open) return; try { await allTexts(); } catch { /* said again below */ } if (busy || !await askFirst()) return;
  const d = day(); if (!d || busy) return; busy = true; draw(); say('Making your file…');
  try {
    await allTexts();
    const blocks = build(S, d), opt = { ...looks(d), pics: await loadPics(blocks) };
    const r = kind === 'word' ? await makeDOCX(blocks, opt) : await makePDF(blocks, kind, opt);
    const name = `bulletin-${S.date}${Object.hasOwn(OCCASIONS, S.service) ? '-' + S.service : day()?.key === 'holysat' ? '-holy-saturday' : ''}${{ booklet: '-booklet', pages: '', large: '-large-print', fold18: '-large-print-booklet', fold17: '-large-print-booklet-11x17', word: '' }[kind]}.${kind === 'word' ? 'docx' : 'pdf'}`;
    const data = r.bytes instanceof Blob ? r.bytes : new Blob([r.bytes], { type: 'application/pdf' });
    await dl.save({ filename: name, data }); remember();
    say(`${r.note}.${r.missing.length ? ` These characters are not in the font and print as “?”: ${r.missing.join(' ')}` : ''}`, r.missing.length);
  } catch (e) { say(e?.code === 'declined' ? 'The file was not saved.' : e?.code === 'host_unavailable' ? 'This app cannot save files. Open the page in a web browser instead.' : `The file could not be made. ${e?.message || ''}`, e?.code !== 'declined'); }
  busy = false; draw();
}

// The bulletin printed and folded, on the screen
const seeFolded = () => { const d = day(); if (d) FoldView.open({ canSave: !!dl, save: file, get: async kind => { await allTexts(); const r = await layPages(build(S, d), kind, { ...looks(d), view: true }); return { ...r, picURL }; } }); };

// ---- saved bulletins (kept with the person's account, private to them)
const col = () => db.collection('data/users/' + me);
const savedName = s => ({ funeral: `Funeral: ${s.funName || 'no name yet'}`, wedding: `Wedding: ${[s.wedW, s.wedM].filter(Boolean).join(' and ') || 'no names yet'}`, baptism: `Holy Baptism, ${s.church || 'No church name'}` })[s.service] || s.church || 'No church name';
function drawSaved() {
  $('savebox').hidden = !db; document.querySelector('[data-go=saved]').hidden = !db;
  $('saved').innerHTML = saved.length ? saved.map(x => `<li><button type="button" data-open="${esc(x.id)}"><b>${esc(niceDate(x.state.date))}</b> ${esc(savedName(x.state))}</button><button type="button" class="del" data-del="${esc(x.id)}">${armed === x.id ? 'Tap again to delete' : 'Delete'}</button></li>`).join('') : '<li class="none">Nothing saved yet.</li>';
}
// The bulletin folder, only in the Windows and Mac program
async function drawWhere() {
  const f = window.bulletinFolder; if (!f) return; const w = await f.where(); $('where').hidden = false;
  $('where').innerHTML = `<p>${w.ok ? 'Bulletin folder:' : '<span class="bad">This folder was not found or cannot be used:</span>'} <b>${esc(w.path)}</b></p>${w.ok ? '' : '<p>If it is on a drive, plug the drive in and reopen the program. Or choose another folder.</p>'}<div><button type="button" data-folder="">Change folder…</button>${w.usual ? '' : '<button type="button" data-folder="usual">Use Documents</button>'}</div>`;
}
async function changeFolder(back) {
  try { const to = await window.bulletinFolder.change(back); if (to) say(`Your bulletins are now kept in ${to}.`); } catch { say('That folder could not be used. Your bulletins are still where they were.', true); }
  drawWhere();
}
async function save() {
  $('save').disabled = true;
  try { await col().doc('b-' + S.date + (ownDay(S) ? '-' + S.service : day()?.key === 'holysat' ? '-holysat' : '')).set({ state: JSON.parse(JSON.stringify(S)), savedAt: Date.now() }); say(`Saved the bulletin for ${niceDate(S.date)}.`); } catch { say('It could not be saved. Try again.', true); }
  $('save').disabled = false;
}

// ---- how the page is set out, kept on this device. tabs: whether they stay at the top. side: whether the form shows beside the preview.
const look = { tabs: 'on', side: 'on', ...(read(KEY + '-look') || {}) }, roomy = () => innerWidth > 860;
function setLook(k, v) {
  const spot = k === 'side' && [...$('paper').children].find(e => e.getBoundingClientRect().bottom > 80); if (k) { look[k] = v; write(KEY + '-look', look); } document.body.dataset.tabs = look.tabs; document.body.dataset.side = look.side;
  const t = $('pin'), s = $('side'), on = look.tabs !== 'off', here = look.side !== 'off'; t.setAttribute('aria-pressed', on); t.title = on ? 'Let the tabs scroll away with the page' : 'Keep the tabs at the top'; t.querySelector('span').textContent = on ? 'Unstick tabs' : 'Stick tabs';
  s.setAttribute('aria-expanded', here); s.textContent = here ? 'Hide form' : 'Show form'; s.title = here ? 'Hide the form and show only the bulletin' : 'Show the form beside the bulletin';
  if (k) { frame(); if (spot && scrollY > $('top').offsetHeight) spot.scrollIntoView({ block: 'start' }); } marks();
}

// ---- quick tabs along the top. The Windows and Mac program has the same list in its Sections menu.
const QUICK = [['service', 'Church'], ['rite', 'Rite'], ['readings', 'Readings'], ['music', 'Music'], ['prayers', 'Names'], ['people', 'People'], ['news', 'Announcements'], ['images', 'Images'], ['print', 'Print'], ['saved', 'Saved']];
let held = 0, chosen = '';
function goTo(id) {
  if (!QUICK.some(x => x[0] === id)) return;
  const far = id === 'print' || id === 'saved'; if (!far && look.side === 'off') setLook('side', 'on'); const tab = document.querySelector(`[data-tab=${far ? 'files' : 'edit'}]`); if (document.body.dataset.view !== tab.dataset.tab) tab.click();
  const el = far ? id === 'saved' ? $('savebox') : document.querySelector('.tools h2') : $('part-' + id); if (!far) el.open = true;
  chosen = id; held = Date.now() + 250; if (far || !roomy()) el.scrollIntoView({ block: 'start' }); else $('edit').scrollTop += el.getBoundingClientRect().top - $('edit').getBoundingClientRect().top; marks();
  const f = far ? el.parentElement.querySelector(id === 'saved' ? '#save' : '[data-file]') : el.querySelector('summary'); f?.focus({ preventScroll: true });
}
// Marks the tab of the section at the top of the window. A tab just pressed keeps its mark until the person scrolls.
function marks() {
  const under = Math.max(0, $('bar').getBoundingClientRect().bottom), line = under + 24; $('edit').style.height = roomy() ? innerHeight - under + 'px' : ''; if (look.side === 'off' && roomy()) { $('quick').querySelector('[aria-current]')?.removeAttribute('aria-current'); return; }
   if (Date.now() > held) chosen = '';
  const now = chosen || PARTS.map(x => x[0]).filter(id => $('part-' + id).getBoundingClientRect().top <= line).pop() || 'service';
  for (const b of $('quick').children) if (b.dataset.go && (b.dataset.go === now) !== b.hasAttribute('aria-current')) { b.toggleAttribute('aria-current', b.dataset.go === now); if (b.dataset.go === now) { b.setAttribute('aria-current', 'true'); const q = $('quick'); q.scrollLeft = b.offsetLeft - (q.clientWidth - b.offsetWidth) / 2; } }
}

const start = data => {
  document.querySelector('#fields').innerHTML = PARTS.map(([id, t]) => `<details class="part" id="part-${id}" ${open.has(id) ? 'open' : ''}><summary>${t}</summary><div id="body-${id}"></div></details>`).join('');
  show(fits(data?.S) ? data.S : fits(read(KEY)) ? read(KEY) : SAMPLE);
  $('fields').addEventListener('input', changed); $('fields').addEventListener('change', changed); $('fields').addEventListener('click', clicked);
  $('fields').addEventListener('paste', e => { if (e.target.id !== 'lpaste') return; const c = e.clipboardData, text = c?.getData('text/plain') || '', html = c?.getData('text/html') || ''; if (!text && !html) return; e.preventDefault(); if (!useSite(text, html)) e.target.value = ''; });
  $('fields').addEventListener('focusin', focused); $('fields').addEventListener('click', focused); // the click opens a box that already has the cursor
  $('fields').addEventListener('focusout', left); $('fields').addEventListener('keydown', keyed);
  $('fields').addEventListener('mousedown', e => { if (e.target.closest('.drop')) e.preventDefault(); }); // a tap in a list keeps the box open
  $('fields').addEventListener('toggle', e => { const id = e.target.id.replace('part-', ''); e.target.open ? open.add(id) : open.delete(id); }, true);
  $('ink').addEventListener('change', e => { ink = e.target.value; write(KEY + '-ink', ink); draw(); });
  $('hue').addEventListener('change', e => { const d = day(); if (!d) return; setHue(S, d, e.target.value); soon(); });
  $('mine').addEventListener('click', () => { show({ ...BLANK, date: nextSunday() }); fillMusic(); say('The form is empty and set to next Sunday.'); });
  $('next').addEventListener('click', () => { remember(); const n = fromISO(fits(S) ? S.date : today()); show({ ...S, ...(Object.hasOwn(OCCASIONS, S.service) ? { service: 'eucharist', occRead: 'fsg', bapInfants: '', bapAdults: '' } : {}), baptism: false, date: toISO(n + 7 - weekday(n)), dayPick: 0, firstText: '', psalmText: '', secondText: '', gospelText: '', siteText: {}, ofSentence: '0', ofInv: '', ofCant1: '', ofCant2: '', palmText: '', altFirst: '0', altPsalm: '0', altSecond: '0', altGospel: '0', altCollect: '0', altPreface: '0', ownFirst: '', ownPsalm: '', ownSecond: '', ownGospel: '' }); fillMusic(); say(`Moved to ${niceDate(S.date)}. The readings${S.autoMusic ? ' and hymns' : ''} are new. Update the people and announcements${S.autoMusic ? '' : ', and the music'}.`); });
  document.querySelectorAll('[data-file]').forEach(b => b.addEventListener('click', () => file(b.dataset.file)));
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { document.body.dataset.view = b.dataset.tab; frame(); document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b)); scrollTo({ top: Math.min(scrollY, $('top').offsetHeight) }); marks(); }));
  $('quick').innerHTML = QUICK.map(([id, t]) => `<button type="button" data-go="${id}"${id === 'print' ? ' class="far"' : id === 'saved' ? ' class="far2"' : ''}>${t}</button>${id === 'print' && window.showFolder ? '<button type="button" id="folder" title="Show my saved bulletins folder" aria-label="Show my saved bulletins folder"><svg width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M2 16.5v-13A1.5 1.5 0 0 1 3.500 2H8l2.200 2.800h8.300A1.500 1.500 0 0 1 20 6.300v10.200a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 2 16.500z"/></svg></button>' : ''}`).join('');
  $('quick').insertAdjacentHTML('beforeend', `<button type="button" id="side" aria-controls="edit"></button><button type="button" id="pin"><svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 1.500h6M6 1.500v5L3 10h10l-3-3.500v-5M8 10v6.500"/></svg><span></span></button>`);
  $('pin').addEventListener('click', () => setLook('tabs', look.tabs === 'off' ? 'on' : 'off')); $('side').addEventListener('click', () => setLook('side', look.side === 'off' ? 'on' : 'off')); $('fold').addEventListener('click', seeFolded);
  $('folder')?.addEventListener('click', () => window.showFolder().catch(() => { goTo('saved'); say('The bulletin folder was not found. Choose another under Saved bulletins.', true); })); // only in the Windows and Mac program, which keeps bulletins as files
  $('quick').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goTo(b.dataset.go); });
  addEventListener('goto', e => goTo(e.detail)); // from the menu of the Windows and Mac program
  addEventListener('scroll', marks, { passive: true }); $('edit').addEventListener('scroll', marks, { passive: true }); addEventListener('resize', marks); setLook();
  new ResizeObserver(frame).observe($('paper'));
  $('checks').addEventListener('click', checksClicked); $('save').addEventListener('click', save); drawWhere();
  $('where').addEventListener('click', e => { const b = e.target.closest('[data-folder]'); if (b) changeFolder(b.dataset.folder === 'usual'); });
  $('saved').addEventListener('click', async e => {
    const o = e.target.closest('[data-open]'), x = e.target.closest('[data-del]');
    if (o) { const s = saved.find(v => v.id === o.dataset.open); if (s) { show(s.state); say(`Opened the bulletin for ${niceDate(s.state.date)}.`); } }
    if (x) { if (armed !== x.dataset.del) { armed = x.dataset.del; return drawSaved(); } armed = ''; try { await col().doc(x.dataset.del).delete(); } catch { say('It could not be deleted. Try again.', true); } }
  });
  window.claude?.hot?.snapshot?.(() => ({ S }));
  ownReady.then(() => { if (TEXT.nrsv || TEXT.eow) { drawForm(); draw(); } autoEow(); });
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('downloads').then(x => { dl = x; $('nodl').hidden = !!x; $('nodl').textContent = 'Downloads are not available in this view. Open the page on claude.ai while signed in.'; draw(); });
  use('assets').then(x => { store = x; if (x) drawForm(); });
  Promise.all([use('db'), use('user')]).then(async ([a, u]) => {
    if (!a || !u) return; me = await u.id(); if (!me) return; db = a;
    col().onSnapshot(q => { saved = q.docs.map(x => ({ id: x.id, state: x.data()?.state })).filter(x => fits(x.state)).sort((p, r) => r.state.date.localeCompare(p.state.date)); drawSaved(); drawChecks(day()); }, () => say('Saved bulletins could not be loaded.', true)); drawSaved();
  }).catch(() => {});
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
