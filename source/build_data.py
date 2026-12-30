"""Builds page/data.js from the Prayer Book collects and the lectionary table.
usage: python3 -I build_data.py <collects-contemporary.txt> <lectionary.txt> <out.js> <collects-traditional.txt>
The collects text is `pdftotext -layout` output of BCP 1979 pages 211-261 (public domain)."""
import json, re, sys
raw, lect, out, tradraw = sys.argv[1:]
HEAD = {
 'First Sunday of Advent':'adv1','Second Sunday of Advent':'adv2','Third Sunday of Advent':'adv3','Fourth Sunday of Advent':'adv4',
 'The Nativity of Our Lord: Christmas Day':'xmas','First Sunday after Christmas Day':'chr1','The Holy Name':'holyname',
 'Second Sunday after Christmas Day':'chr2','The Epiphany':'epiphany','First Sunday after the Epiphany: The Baptism of our Lord':'ep1',
 'Last Sunday after the Epiphany':'eplast','Ash Wednesday':'ash','Sunday of the Passion: Palm Sunday':'palm','Maundy Thursday':'maundy','Good Friday':'goodfriday',
 'Easter Day':'easter','Ascension Day':'ascension','Seventh Sunday of Easter: The Sunday after Ascension Day':'e7',
 'The Day of Pentecost: Whitsunday':'pentecost','First Sunday after Pentecost: Trinity Sunday':'trinity',
 'The Presentation':'presentation','The Transfiguration':'transfiguration','All Saints’ Day':'allsaints','Thanksgiving Day':'thanksgiving'}
for i, n in enumerate('Second Third Fourth Fifth Sixth Seventh Eighth'.split(), 2): HEAD[f'{n} Sunday after the Epiphany'] = f'ep{i}'
for i, n in enumerate('First Second Third Fourth Fifth'.split(), 1): HEAD[f'{n} Sunday in Lent'] = f'lent{i}'
for i, n in enumerate('Second Third Fourth Fifth Sixth'.split(), 2): HEAD[f'{n} Sunday of Easter'] = f'e{i}'
START = re.compile(r'^(O |Almighty|Merciful|Stir|Purify|Eternal|Father|Give|Set|Most|Gracious|Lord|Grant|Everl|Blessed|Remember|Keep|Let|We |Assist|Hear|Our|Be |Direct|Mercifully|Pour|Graciously|Heavenly)')
def collects(raw, kind, first):
    days, cur, page, buf = {}, None, first, []
    for line in open(raw, encoding='utf-8'):
        s = line.strip().replace('\f', '')
        m = re.search(rf'Collects: {kind} (\d+)$|^(\d+) Collects: {kind}$', s)
        if m: page = int(m[1] or m[2]) + 1; continue          # footers close a page
        if not s: continue
        name = re.split(r'\s{3,}', s)[0]
        p = re.match(r'Proper (\d+)\s', s)
        key = f'p{p[1]}' if p else HEAD.get(name)
        if key is None and re.search(r'\s{4,}\w+ \d+$', s) or re.match(r'(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) in (Holy|Easter) Week$|Holy Saturday$', s): key = '-'
        if key:
            cur, buf = key, []
            if key != '-': days.setdefault(key, {'collects': [], 'page': page, 'preface': ''})
            continue
        if cur in (None, '-'): continue
        if s.startswith('Preface of'): days[cur]['preface'] = s[11:]; cur, buf = None, []; continue
        if s.startswith('No Proper Preface') or s == 'or this': buf = []; continue
        if not buf and not START.match(s): continue             # rubric lines
        buf.append(s)
        if s.endswith('Amen.'): days[cur]['collects'].append(re.sub(r'\s+', ' ', ' '.join(buf)).replace('; Amen.', '. Amen.')); buf = []
    return days
days = collects(raw, 'Contemporary', 211)
trad = collects(tradraw, 'Traditional', 159)
readings = {}
for line in open(lect, encoding='utf-8'):
    line = line.rstrip('\n')
    if not line or line[0] == '#': continue
    y, day, *f = line.split('|')
    f = [x.split('~') if x else [] for x in f]
    row = {'t1': f[0:2], 't2': f[2:4], 'ep': f[4], 'go': f[5]} if len(f) == 6 else {'t1': f[0:2], 'ep': f[2], 'go': f[3]}
    if day == 'palms': row = {'ps': f[2], 'go': f[3]}
    for yy in ('ABC' if y == '*' else y):
        assert day not in readings.setdefault(yy, {}), (yy, day)
        readings[yy][day] = row
# The Vigil uses the first two of the three Easter Day collects (page 295)
for d in (days, trad): d['vigil'] = {'collects': d['easter']['collects'][:2], 'page': d['easter']['page'], 'preface': 'Easter'}
days['vigil']['page'] = 295; days['ash']['page'] = 264; days['maundy']['page'] = 274; days['goodfriday']['page'] = 276
for k, v in days.items():
    t = trad[k]; assert len(t['collects']) == len(v['collects']), (k, len(t['collects']), len(v['collects']))
    v['trad'] = t['collects']; v['tradPage'] = t['page']
# checks: every day has readings in all years, a collect ending in Amen, and a preface
need = [d for d in days if d not in ('p1', 'p2', 'p3', 'xmas')]
for d in need:
    for y in 'ABC': assert d in readings[y], (y, d)
for d, v in days.items():
    assert v['collects'] and (v['preface'] or d in ('p1', 'p2', 'goodfriday')), d
    for c in v['collects'] + v['trad']: assert 120 < len(c) < 700 and c.endswith('Amen.') and 'Collects:' not in c and 'Preface' not in c, (d, c)
for y in 'ABC': assert set(readings[y]) - set(days) == {'xmas1', 'xmas2', 'xmas3', 'palms'}, set(readings[y]) - set(days)
with open(out, 'w', encoding='utf-8') as fh:
    fh.write('// Made by source/build_data.py. Collects: Book of Common Prayer (1979), public domain. Readings: citations only.\n')
    fh.write('const DAYS = {\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in days.items()) + '\n};\n')
    fh.write('const READINGS = {\n' + ',\n'.join(f' {y}: {{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in r.items()) + '\n }' for y, r in readings.items()) + '\n};\n')
print(len(days), 'days;', {k: (len(v['collects']), v['page'], v['preface']) for k, v in days.items()})
