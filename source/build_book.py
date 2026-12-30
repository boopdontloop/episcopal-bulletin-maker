"""Builds page/book.js: Rite One and special liturgy texts, copied from the Prayer Book PDF's text.
usage: python3 -I build_book.py <bcp.txt from pdftotext -layout> <out.js>"""
import json, re, sys
raw, out = sys.argv[1:]
L = [l.replace('\f', '') for l in open(raw, encoding='utf-8').read().split('\n')]
foot = re.compile(r'^\s*(\d{3}\s+(Holy Eucharist I|Ash Wednesday|Maundy Thursday|Good Friday|Easter Vigil|Collects: Traditional)|(Holy Eucharist I|Ash Wednesday|Maundy Thursday|Good Friday|Easter Vigil|Collects: Traditional)\s+\d{3})\s*$')
def at(p, i=0):
    for k in range(i, len(L)):
        if L[k].strip().startswith(p): return k
    raise SystemExit('not found: ' + p)
def grab(start, end, i, verse=False, blank=False):
    """Text from the line that starts with `start` through the line that ends with `end`."""
    a = at(start, i); rows = []; turned = False
    for k in range(a, len(L)):
        s = L[k].rstrip()
        if foot.match(s):
            turned = True
            if rows and rows[-1] == '': rows.pop()
            continue
        if not s.strip():
            if rows and rows[-1] != '' and blank and not turned: rows.append('')
            continue
        rows.append(s.strip()); turned = False
        if s.strip().endswith(end): break
    x = '\n'.join(rows) if verse else re.sub(r' +', ' ', ' '.join(rows))
    return re.sub(r'(\w)- (?=begotten)', r'\1-', x).replace('––', '—').replace('AMEN.', 'Amen.')
one = at('322 Holy Eucharist I'); two = at('Eucharistic Prayer II', one); ash = next(k for k in range(at('Preface of the Season', 8950), len(L)) if L[k].strip() == 'Ash Wednesday')
R1 = dict(
 purity=grab('Almighty God, unto whom', 'Amen.', one), law=grab('Hear what our Lord', 'Prophets.', one),
 trisagion=grab('Holy God,', 'upon us.', one, True), gloria=grab('Glory be to God on high', 'Father. Amen.', one, True, True),
 creed=grab('I believe in one God,', 'Amen.', one, True, True), bidding=grab('Let us pray for the whole', 'world.', one),
 long=grab('Almighty God,', 'Amen.', at('Minister and People', one), True), short=grab('Most merciful God,', 'Amen.', at('Minister and People', one), True),
 sanctus=grab('Holy, holy, holy, Lord God', 'O Lord Most High.', one, True), benedictus=grab('Blessed is he that cometh', 'highest.', one, True),
 agnus=grab('O Lamb of God', 'grant us thy peace.', one, True), humble=grab('We do not presume', 'he in us. Amen.', one), post=grab('Almighty and everliving God, we most', 'Amen.', at('After Communion, the Celebrant', one)))
# Prayers for the whole state of Christ's Church: blanks for names are left out, since names print in their own list
ch = ['Almighty and everliving God, who in thy holy Word|godly love.', 'Give grace, O heavenly Father|Sacraments.', 'And to all thy people|their life.', 'We beseech thee also|the world.', 'Open, O Lord, the eyes|bounty.', 'And we most humbly beseech thee, of|adversity.', 'And we also bless|kingdom.', 'Grant these our prayers|Amen.']
i = at('Let us pray for the whole', one)
R1['whole'] = [re.sub(r' \[(?:especially )?_+\]|\[_+ and\] |\[_+ and of\] ', '', grab(*c.split('|'), i)) for c in ch]
A = dict(invite=[grab('Dear People of God: The first', 'and faith.', ash), grab('I invite you, therefore', 'redeemer.', ash)],
 ashes=grab('Almighty God, you have created us', 'Amen.', ash), words='Remember that you are dust, and to dust you shall return.', open=grab('Most holy and merciful Father:', 'left undone.', at('Litany of Penitence', ash), True))
lit, k = [], at('We have not loved you with our whole heart, and mind', ash); buf = []
RESP = ('Have mercy on us, Lord.', 'We confess to you, Lord.', 'Accept our repentance, Lord.', 'Favorably hear us, for your mercy is great.', 'That we may show forth your glory in the world.', 'Bring us with all your saints to the joy of his resurrection.')
while True:
    s = L[k].strip(); k += 1
    if not s or foot.match(s): continue
    if s in RESP: lit += [' '.join(buf), s]; buf = []; 
    else: buf.append(s)
    if s == RESP[-1]: break
A['litany'] = lit
m = at('Maundy Thursday', at('Preface of Holy Week', ash)); 
M = dict(wash=[grab('The Lord Jesus, after he had', 'have done.”', m), grab('Peace is my last', 'to you.', m), grab('I give you a new', 'loved you.', m), grab('By this shall the world', 'one another.', m)])
g = at('Good Friday', at('274 Maundy', m)); s = at('Dear People of God: Our heavenly', g)
G = dict(bid=[grab('Dear People of God: Our heavenly', 'life.', g), grab('We pray, therefore', 'needs.', g)], solemn=[])
P = [('the Church', 'Let us pray for the holy Catholic', 'the world;', 'That God will confirm', 'in peace.', 'Almighty and everlasting God, by whose'),
 ('the nations', 'Let us pray for all nations', 'among them;', 'That by God’s help', 'concord.', 'Almighty God, kindle'),
 ('those who suffer', 'Let us pray for all who suffer', 'mind;', 'That God in his mercy', 'needs.', 'Gracious God, the comfort'),
 ('those who have not received the Gospel', 'Let us pray for all who have not', 'Christ;', 'That God will open', 'obedience.', 'Merciful God, creator of all')]
for name, a, ae, t, te, c in P:
    i0 = at(a, s); mid, ln = [], at(a, s)
    while not L[ln].strip().endswith(ae): ln += 1
    ln += 1
    while not L[ln].strip().startswith(t):
        x = L[ln].strip()
        if x and not foot.match(L[ln]):
            if x.startswith('For '): mid.append(x)
            else: mid[-1] += ' ' + x
        ln += 1
    mid = [re.sub(r' \(particularly _+ ?\)', '', x).replace('For N., our Bishop', 'For our Bishop').replace('For N., the President', 'For the President') for x in mid]
    G['solemn'].append(dict(name=name, bid=grab(a, ae, i0), petitions=mid, that=grab(t, te, i0), collect=grab(c, 'Amen.', i0)))
G['solemn'].append(dict(name='a holy life', bid=grab('Let us commit ourselves', 'resurrection.', s), petitions=[], that='', collect=grab('O God of unchangeable power', 'Amen.', s)))
G['final'] = grab('Lord Jesus Christ, Son of the living', 'Amen.', s)
v = at('The Great Vigil of Easter', at('284 Easter Vigil', s))
V = dict(address=grab('Dear friends in Christ', 'death.', v), fire=grab('O God, through your Son', 'Amen.', v))
e = at('Rejoice now, heavenly', v)
V['exsultet'] = [grab(a, b, e, True, True) for a, b in [('Rejoice now, heavenly', 'Amen.')]][0].split('\n\n')
V['exsultet2'] = [grab(a, b, e) for a, b in [('It is truly right', 'people.'), ('This is the night, when you', 'dry land.'), ('This is the night, when all', 'life.'), ('This is the night, when Christ', 'grave.'), ('How wonderful', 'Son.'), ('How holy', 'concord.'), ('How blessed', 'God.'), ('Holy Father, accept', 'Amen.')]]
V['word'] = grab('Let us hear the record', 'redemption.', v)
q = at('The story of Creation', v)
COL = {'creation': 'O God, who wonderfully', 'flood': 'Almighty God, you have placed', 'isaac': 'God and Father of all', 'sea': 'O God, whose wonderful deeds', 'presence': 'O God, you led your', 'salvation': 'O God, you have created all', 'heart': 'Almighty and everlasting God, who in the Paschal', 'bones': 'Almighty God, by the Passover', 'gather': 'O God of unchangeable'}
V['collects'] = {n: grab(a, 'Amen.', q) for n, a in COL.items()}
V['vows'] = grab('Through the Paschal mystery', 'Church.', q)
b = at('The Renewal of Baptismal Vows', at('newness of life. I call', q)); rows, k = [], b + 1
while 'The Celebrant concludes' not in L[k]:
    l = L[k]; k += 1; s = l.strip()
    if not s or foot.match(l): continue
    x = re.match(r'(Celebrant|People)\s+(.*)', s)
    if x: rows.append([x[1], x[2]])
    else: rows[-1][1] += ('\n' if rows[-1][0] == 'People' else ' ') + s
V['renewal'] = rows; V['seal'] = grab('May Almighty God, the Father', 'Amen.', b)
open(out, 'w', encoding='utf-8').write('// Made by source/build_book.py from the Book of Common Prayer (1979), which is in the public domain.\n' + '\n'.join(f'const {n} = {json.dumps(x, ensure_ascii=False, indent=1)};' for n, x in [('R1', R1), ('ASH', A), ('MAUNDY', M), ('GOODFRI', G), ('VIGIL', V)]) + '\n')
