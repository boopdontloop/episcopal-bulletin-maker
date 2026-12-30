// Church calendar of the Book of Common Prayer (1979), pages 15-18 and 158.
// Dates are handled as whole-day numbers in UTC so time zones never shift a Sunday.
const DAY = 864e5;
const dn = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return dn(y, m, d); };
const toISO = n => new Date(n * DAY).toISOString().slice(0, 10);
const weekday = n => new Date(n * DAY).getUTCDay();
const sundayOnOrBefore = n => n - weekday(n);
const ORD = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth', 'Twentieth', 'Twenty-first', 'Twenty-second', 'Twenty-third', 'Twenty-fourth', 'Twenty-fifth', 'Twenty-sixth', 'Twenty-seventh'];

function easter(y) {
  const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0,
    h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0,
    t = h + l - 7 * m + 114;
  return dn(y, t / 31 | 0, t % 31 + 1);
}
const adventOne = y => sundayOnOrBefore(dn(y, 12, 24)) - 21;
// The Sunday lectionary year begins on Advent Sunday. Year A begins in years divisible by three.
const lectionaryYear = n => { const y = new Date(n * DAY).getUTCFullYear(); return 'ABC'[(n >= adventOne(y) ? y : y - 1) % 3]; };

// Every service the calendar allows on a date, the one that takes precedence first.
// season drives the rules: advent, christmas, epiphany, lent, holyweek, easter, pentecost
function daysFor(iso) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso)) return { days: [], why: 'Please choose a date.' };
  const n = fromISO(iso), y = +iso.slice(0, 4), wd = weekday(n), sun = wd === 0, E = easter(y), adv = adventOne(y), out = [];
  const add = (key, title, season, color, more) => out.push({ key, title, season, color, year: lectionaryYear(n), sunday: sun, ...more });
  const md = iso.slice(5);
  if (md === '12-25') add('xmas', 'The Nativity of Our Lord: Christmas Day', 'christmas', 'white');
  if (md === '01-01') add('holyname', 'The Holy Name of Our Lord Jesus Christ', 'christmas', 'white');
  if (md === '01-06') add('epiphany', 'The Epiphany of Our Lord Jesus Christ', 'christmas', 'white');
  if (n === E + 39) add('ascension', 'Ascension Day', 'easter', 'white');
  if (md === '11-01') add('allsaints', 'All Saints’ Day', 'pentecost', 'white');
  // Feasts of our Lord that take precedence over a Sunday (page 16)
  if (md === '02-02') add('presentation', 'The Presentation of Our Lord Jesus Christ in the Temple', 'epiphany', 'white');
  if (md === '08-06') add('transfiguration', 'The Transfiguration of Our Lord Jesus Christ', 'pentecost', 'white');
  if (y >= 1942 && iso.slice(5, 7) === '11' && wd === 4 && Math.ceil(+iso.slice(8) / 7) === 4) add('thanksgiving', 'Thanksgiving Day', 'pentecost', 'white');
  const principal = out.length > 0;
  if (sun && !(principal && ['xmas', 'holyname', 'epiphany', 'presentation', 'transfiguration'].includes(out[0].key))) {
    const xm = n >= dn(y, 12, 26) ? 1 : n <= dn(y, 1, 5) ? 2 : 0;
    if (xm) add(xm === 1 ? 'chr1' : 'chr2', `The ${ORD[xm]} Sunday after Christmas Day`, 'christmas', 'white');
    else if (n >= adv) add('adv' + ((n - adv) / 7 + 1), `The ${ORD[(n - adv) / 7 + 1]} Sunday of Advent`, 'advent', 'purple');
    else if (n < E - 49) { const k = Math.ceil((n - dn(y, 1, 6)) / 7); add('ep' + k, `The ${ORD[k]} Sunday after the Epiphany` + (k === 1 ? ': The Baptism of Our Lord' : ''), 'epiphany', k === 1 ? 'white' : 'green'); }
    else if (n === E - 49) add('eplast', 'The Last Sunday after the Epiphany', 'epiphany', 'white');
    else if (n < E - 7) add('lent' + ((n - E + 49) / 7), `The ${ORD[(n - E + 49) / 7]} Sunday in Lent`, 'lent', 'purple');
    else if (n === E - 7) add('palm', 'The Sunday of the Passion: Palm Sunday', 'holyweek', 'red');
    else if (n === E) add('easter', 'The Sunday of the Resurrection: Easter Day', 'easter', 'white');
    else if (n < E + 49) { const k = (n - E) / 7 + 1; add('e' + k, `The ${ORD[k]} Sunday of Easter` + (k === 7 ? ': The Sunday after Ascension Day' : ''), 'easter', 'white'); }
    else if (n === E + 49) add('pentecost', 'The Day of Pentecost: Whitsunday', 'easter', 'red');
    else if (n === E + 56) add('trinity', 'The First Sunday after Pentecost: Trinity Sunday', 'pentecost', 'white');
    else {
      const p = 29 - (adv - 7 - n) / 7, w = (n - E - 49) / 7;
      add('p' + p, p === 29 ? 'The Last Sunday after Pentecost: Christ the King' : `The ${ORD[w]} Sunday after Pentecost`, 'pentecost', p === 29 ? 'white' : 'green', { proper: p });
      // All Saints' Day may be kept on the Sunday following November 1, in addition to its fixed date (page 15)
      if (n > dn(y, 11, 1) && n <= dn(y, 11, 8)) add('allsaints', 'All Saints’ Sunday', 'pentecost', 'white');
    }
  }
  if (md === '12-24') add('xmas', 'The Nativity of Our Lord: Christmas Eve', 'christmas', 'white');
  // Holy days with their own services, pages 264 to 295
  if (n === E - 46) add('ash', 'Ash Wednesday', 'lent', 'purple');
  if (n === E - 3) add('maundy', 'Maundy Thursday', 'holyweek', 'white');
  if (n === E - 2) add('goodfriday', 'Good Friday', 'holyweek', 'red');
  if (n === E - 1) add('vigil', 'The Great Vigil of Easter', 'easter', 'white');
  if (n === E - 1) add('holysat', 'Holy Saturday', 'holyweek', 'red'); // the daytime service, page 283
  if (!out.length) return { days: [], why: `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][wd]}s are not covered unless they are a major feast. Please choose a Sunday, Christmas Eve or Day, Epiphany, Ash Wednesday, a day from Maundy Thursday to Easter, Ascension Day, All Saints’ Day or Thanksgiving Day. For any date, you can choose a funeral, wedding or baptism under Service.` };
  return { days: out };
}

// The lessons for a day. Proper 3 shares its lessons with the Eighth Sunday after the Epiphany.
function readingsFor(day, set) {
  const R = READINGS[day.year], key = day.key === 'xmas' ? 'xmas' + (set || 1) : day.key === 'p3' ? 'ep8' : day.key;
  return R[key];
}
