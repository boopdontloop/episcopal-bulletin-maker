// Checks which cover design each day gets, and that every design draws clean shapes at several sizes. Run: node source/tests/designs.js [page folder]
const fs = require('fs'), path = require('path'), P = path.resolve(process.argv[2] || path.join(__dirname, '../../page')) + '/';
const m = new Function(['calendar', 'design'].map(f => fs.readFileSync(P + f + '.js', 'utf8')).join('\n') + ';return{daysFor,designFor,DESIGNS,ART}')(); let bad = 0; const no = (...a) => { bad++; console.log(...a); };
const want = { '2027-11-28': 'advent', '2027-12-19': 'advent', '2027-12-24': 'christmas', '2027-02-10': 'lent', '2027-03-14': 'lent', '2027-03-21': '', '2027-03-25': '', '2027-03-26': '', '2027-03-27': 'easter', '2027-05-16': 'pentecost', '2027-05-23': '', '2027-06-06': '', '2027-11-01': 'allsaints' };
for (const [d, k] of Object.entries(want)) { const got = m.designFor({ design: 'auto', hues: '' }, m.daysFor(d).days[0]); if (got !== k) no(d, 'got', got, 'want', k); }
if (m.designFor({ design: 'auto', hues: 'advent|purple=blue' }, m.daysFor('2027-12-05').days[0]) !== 'adventblue') no('blue Advent');
if (m.designFor({ design: 'auto', hues: '' }, m.daysFor('2027-11-07').days[1]) !== 'allsaints') no('All Saints Sunday');
for (const k in m.DESIGNS) for (const mono of ['', '#111111']) for (const s of [m.ART.sprig(k, mono, false), m.ART.sprig(k, mono, true), ...[[396, 612], [396, 512.5], [330, 900]].map(x => m.ART.border(k, ...x, mono))]) for (const x of s) if (/NaN|undefined|Infinity/.test(x.d) || (x.fill || x.stroke || '#').match(/undefined/) || !(x.fill || x.stroke)) no(k, 'bad shape', x.d.slice(0, 60));
console.log(bad, 'bad'); process.exitCode = bad ? 1 : 0;
