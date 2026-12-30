"""Builds page/offices.js: Morning and Evening Prayer, Rites One and Two, copied from the Prayer Book PDF's text.
usage: python3 -I build_offices.py <bcp.txt from pdftotext -layout> <out.js>"""
import json, re, sys
raw, out = sys.argv[1:]
L = [l.replace('\f', '').rstrip() for l in open(raw, encoding='utf-8').read().split('\n')]
foot = re.compile(r'^\s*(\d+\s+(Morning|Evening) Prayer I{1,2}|(Morning|Evening) Prayer I{1,2}\s+\d+)\s*$')
starts = [i for i, l in enumerate(L) if re.match(r'^\s*Daily (Morning|Evening) Prayer:$', l)]
assert len(starts) == 4, starts
flow = lambda rows: re.sub(r'(\w)- (?=\w)', r'\1', re.sub(r'\s+', ' ', ' '.join(rows))).replace(' ”', '”').replace('” I ', '“I ').strip()

def office(a, stop):
    B = []
    for l in L[a + 2:stop]:
        if foot.match(l): B.append(None); continue          # a page turn
        B.append(l)
    def find(p, i=0):
        for k in range(i, len(B)):
            if B[k] is not None and re.match(p, B[k].strip()): return k
        raise SystemExit(f'not found: {p} after {i}')
    def upto(i, end):
        rows = []
        for k in range(i, len(B)):
            if B[k] is None: continue
            if re.match(end, B[k].strip()): break
            if B[k].strip(): rows.append(B[k].strip())
        return rows
    def prayer(i):                                           # from line i through its Amen
        rows = []
        for k in range(i, len(B)):
            if B[k] is None or not B[k].strip(): continue
            rows.append(B[k].strip())
            if re.search(r'Amen\.( \d? ?[A-Z].*)?$', B[k].strip()): return rows
        raise SystemExit('no Amen')
    def verses(i, end):                                      # pairs of lines around the asterisk
        out, cur = [], []
        for l in upto(i, end):
            if cur and any('*' in c for c in cur) and (l.endswith('*') or not raw_indent(l)): out.append('\n'.join(cur)); cur = []
            cur.append(l)
        return out + ['\n'.join(cur)]
    indents = {b.strip(): len(b) - len(b.lstrip()) for b in B if b}
    raw_indent = lambda l: indents.get(l, 0) >= 1
    return B, find, upto, prayer, verses

CITE = r'(?:[1-3I]+ )?[A-Z][a-z]+(?: [A-Z][a-z]+)? \d+(?::\d+[ab]?(?:[,-] ?\d+[ab]?)*)?'
def sentences(rows):
    out, cur = [], []
    for r in rows:
        cur.append(r)
        if re.search(rf'(?:^|[.!:;,”"’?] *){CITE}$', r): out.append(flow(cur)); cur = []
    if cur: out.append(flow(cur))
    res = []
    for x in out:
        m = re.match(rf'^(.*?)\s*({CITE})$', x); assert m, x
        t = re.sub(r',[“”] ?(?=[A-Z])', ', “', m[1]).replace('me,” Let', 'me, “Let').replace('said,” If', 'said, “If').replace('ones.”', 'ones.”')
        res.append([t, m[2].replace('I John', '1 John')])
    return res
HEADS = [('advent', 'Advent'), ('christmas', 'Christmas'), ('epiphany', 'Epiphany'), ('lent', 'Lent'), ('holyweek', 'Holy Week'), ('easter', 'Easter Season'), ('trinity', 'Trinity Sunday'), ('saints', 'All Saints and other'), ('thanks', 'Occasions of Thanksgiving'), ('any', 'At any Time')]
D = {}
ends = {starts[0]: starts[1], starts[1]: starts[2], starts[2]: next(i for i in range(starts[2], len(L)) if L[i].strip().startswith('An Order of Service')), starts[3]: next(i for i in range(starts[3], len(L)) if L[i].strip() == 'Additional Directions')}
for n, a in enumerate(starts):
    B, find, upto, prayer, verses = office(a, ends[a]); mp, rite = n % 2 == 0, '1' if n < 2 else '2'; o = {}
    conf = find('The following Confession of Sin')
    if mp:
        idx = [(k, find(h + '(?:$|,| )')) for k, h in HEADS] ; o['sentences'] = {}
        for j, (k, i) in enumerate(idx):
            stop = idx[j + 1][1] if j + 1 < len(idx) else conf
            rows = [b.strip() for b in B[i + 1:stop] if b and b.strip()]
            if k in ('easter', 'saints'): rows = [r for r in rows if r not in ('Pentecost', 'and the Day of Pentecost', 'Days')]
            if k == 'easter': assert rows[0].startswith('Alleluia! Christ'); o['easterCall'] = rows[:2]; rows = rows[2:]
            o['sentences'][k] = sentences(rows)
    else:
        i = find('Let my prayer be set'); o['sentences'] = {'any': sentences([b.strip() for b in B[i:conf] if b and b.strip()])}
    i = find('The Officiant says to the people', conf); o['bid'] = [flow(upto(i + 1, 'or this$')), flow(upto(find('or this$', i) + 1, 'Silence may'))]
    i = find('Officiant and People together, all kneeling', conf); o['confess'] = '\n'.join(prayer(i + 1))
    if rite == '1': o['confess'] = o['confess'].replace('our\nown hearts', 'our own hearts').replace('ought to\nhave done,\nand', 'ought to have done,\nand').replace('ought not to\nhave done', 'ought not to have done')
    i = find('Officiant ', find('The Invitatory and Psalter')); o['open'] = [re.sub(r'^\w+\s+', '', B[i].strip()), re.sub(r'^\w+\s+', '', B[i + next(j for j in range(1, 6) if B[i + j] and B[i + j].strip())].strip())]
    i = find('Glory to the Father', i); o['glory'] = flow(prayer(i))
    if mp:
        A = {}; marks = [('advent', 'In Advent'), ('christmas', 'On the Twelve'), ('epiphany', 'From the Epiphany'), ('lent', 'In Lent'), ('easter', 'From Easter Day'), ('ascension', 'From Ascension'), ('pentecost', 'On the Day of Pentecost'), ('trinity', 'On Trinity'), ('any', 'On other Sundays'), ('feast', 'On Feasts of the Incarnation'), ('saints', 'On All Saints')]
        s0 = find('One of the following Antiphons'); idx = [(k, find(h, s0)) for k, h in marks]; ven = find(r'Venite\s', idx[-1][1])
        for j, (k, i) in enumerate(idx):
            rows = [b.strip() for b in B[i + 1:(idx[j + 1][1] if j + 1 < len(idx) else ven)] if b and b.strip()]
            rows = [r for r in rows if r != 'the Transfiguration and Holy Cross' and not r.startswith('The Alleluias in')]
            A[k] = [x.strip() for x in flow([r if r != 'or this' else '|' for r in rows]).split('|')]
        o['antiphons'] = A
        o['venite'] = verses(ven + 1, 'or Psalm 95'); j = find(r'Jubilate\s'); o['jubilate'] = verses(j + 1, 'In Easter Week')
        p = find(r'Christ our Passover\s+Pascha', j); q = find(r'Alleluia\.$', p); o['pascha'] = verses(q, 'Then follows')
    else:
        p = find(r'O Gracious Light\s'); o['phos'] = '\n'.join(upto(p + 1, 'Then follows'))
    c = find('The Apostles’ Creed'); o['creed'] = '\n'.join(prayer(c + 2))
    A_ = find('A$', c); B_ = find('B$', A_); offi = find('The Officiant then says one', B_)
    def suff(rows):
        r = []
        for x in rows:
            m = re.match(r'^([VR])\.\s+(.*)$', x)
            if m: r.append(['V' if m[1] == 'V' else 'R', m[2]])
            elif x.startswith('We entreat'): r.append(['R', x])
            elif r and r[-1][0] == 'V' and not x.startswith('That '): r[-1][1] += ' ' + x
            else: r.append(['V', x])
        return r
    o['suffrages'] = {'A': suff([b.strip() for b in B[A_ + 1:B_] if b and b.strip()]), 'B': suff([b.strip() for b in B[B_ + 1:offi] if b and b.strip()])}
    mis = find('Then, unless the Eucharist', offi); o['collects'] = {}; k = offi
    for i in range(offi, mis):
        m = B[i] and re.match(r'^A Collect for (.*)$', B[i].strip())
        if m: o['collects'][re.sub('^the ', 'the ', m[1])] = flow(prayer(i + 1))
    o['mission'] = []; i = find('one of these prayers', mis) + 1; stop = find('Here may be sung', mis); 
    while i < stop:
        if not B[i] or not B[i].strip() or B[i].strip().startswith('or '): i += 1; continue
        x = prayer(i); o['mission'].append(flow(x)); cnt = 0
        while cnt < len(x):
            if B[i] and B[i].strip(): cnt += 1
            i += 1
    g = find('The General Thanksgiving'); o['thanks'] = '\n'.join(prayer(g + 1 if not any('Officiant and People' in (B[g + z] or '') for z in (1, 2)) else find('Officiant and People', g) + 1))
    c = find('A Prayer of St'); o['chrysostom'] = flow(prayer(c + 1))
    i = find('The Officiant may then conclude'); rows = [b.strip() for b in B[i + 1:] if b and b.strip()]; o['grace'] = []; cur = []
    for r in rows:
        cur.append(r); x = flow(cur); m = re.match(rf'^(.*Amen\.)\s*({CITE}(?:, \d+)?)$', x)
        if m: o['grace'].append([m[1], m[2]]); cur = []
        if len(o['grace']) == 3: break
    D.setdefault(rite, {})['mp' if mp else 'ep'] = o
js = '// Made by source/build_offices.py from the Book of Common Prayer (1979), which is in the public domain. Morning Prayer: pages 37 and 75. Evening Prayer: pages 61 and 115.\nconst OFFICES = ' + json.dumps(D, ensure_ascii=False, indent=1) + ';\n'
open(out, 'w', encoding='utf-8').write(js)
