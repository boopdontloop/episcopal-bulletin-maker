"""Builds page/occasions.js: Holy Saturday, Holy Baptism, Marriage and Burial texts, copied from the Prayer Book PDF's text.
usage: python3 -I build_occasions.py <bcp.txt from pdftotext -layout> <out.js>
Words the Prayer Book prints in italics, because they change with the person, become {he} {him} {his} {brother} {N} and so on; occasion.js fills them in."""
import json, re, sys
raw, out = sys.argv[1:]
L = [l.replace('\f', '') for l in open(raw, encoding='utf-8').read().split('\n')]
foot = re.compile(r'^\s*(\d{3}\s+(Holy Baptism|Marriage|Blessing of a Marriage|Burial I{1,2})|(Holy Baptism|Marriage|Blessing of a Marriage|Burial I{1,2}|Holy Saturday)\s+\d{3})\s*$')
def at(p, i=0, whole=False):
    for k in range(i, len(L)):
        s = L[k].strip()
        if (s == p) if whole else s.startswith(p): return k
    raise SystemExit('not found: ' + p)
def grab(start, end, i, verse=False, blank=False):
    a = at(start, i); rows = []; turned = False
    for k in range(a, a + 90):
        s = L[k].rstrip()
        if foot.match(s): turned = True; continue
        if not s.strip():
            if blank and rows and rows[-1] and not turned: rows.append('')
            continue
        rows.append(s.strip()); turned = False
        if s.strip().endswith(end): break
    else: raise SystemExit(f'no end {end!r} for {start!r}')
    x = '\n'.join(rows) if verse else re.sub(r' +', ' ', ' '.join(rows))
    return re.sub(r'(\w)- (?=failing)', r'\1-', x).replace(',“ ', ', “').replace(',“', ', “').replace('( ', '(').replace(' ?', '?')
def swap(x, *pairs):
    for a, b in pairs:
        assert a in x, (a, x)
        x = x.replace(a, b)
    return x
def pairs(i, stop, who):
    return [[a, x.replace(" ?", "?")] for a, x in _pairs(i, stop, who)]
def _pairs(i, stop, who):
    """Lines that start with a speaker's name, joined with what follows them"""
    rows = []
    for k in range(i, len(L)):
        l = L[k]; s = l.strip()
        if s.startswith(stop): return rows
        if not s or foot.match(l): continue
        m = re.match(rf'({who})\s+(.*)', s)
        if m: rows.append([m[1], m[2]])
        elif rows and l.startswith('   '): rows[-1][1] += ('\n' if rows[-1][0] == 'People' and rows[-1][1].startswith('I believe') else ' ') + s
O = {}
sat = at('There is no celebration of the Eucharist on this day.')
O['SATURDAY'] = dict(collect=grab('O God, Creator of heaven and earth', 'Amen.', sat), trad=grab('O God, Creator of heaven and earth', 'Amen.', at('Holy Saturday')))
# ---- Holy Baptism, pages 299 to 314
b = at('298 Holy Baptism')
B = dict(verses=[[a, x] for a, x in [('Celebrant', 'There is one Body and one Spirit;'), ('People', 'There is one hope in God’s call to us;'), ('Celebrant', 'One Lord, one Faith, one Baptism;'), ('People', 'One God and Father of all.')]],
 parents=[grab('Will you be responsible', 'life?', b), 'I will, with God’s help.', grab('Will you by your prayers', 'Christ?', b), 'I will, with God’s help.'],
 renounce=pairs(at('Question    Do you renounce Satan', b), 'When there are others', 'Question|Answer'),
 witness=grab('Will you who witness', 'Christ?', b), join=grab('Let us join with those', 'covenant.', b), covenant=pairs(at('Celebrant   Do you believe in God the Father', b), 'Prayers for the Candidates', 'Celebrant|People'),
 petitions=pairs(at('Leader      Deliver them', b), 'The Celebrant says', 'Leader|People'), grant=grab('Grant, O Lord, that all who are baptized', 'Amen.', b),
 water=[grab('We thank you, Almighty God, for the gift', 'everlasting life.', b), grab('We thank you, Father, for the water', 'Holy Spirit.', at('We thank you, Father, for the water', b)), '', grab('To him, to you, and to the Holy Spirit', 'Amen.', b)],
 chrism=grab('Eternal Father, whose blessed Son was anointed', 'Amen.', b), after=swap(grab('Heavenly Father, we thank you that by water', 'Amen.', b), ('these your servants', '{servants}')),
 seal=grab('N., you are sealed', 'Amen.', b), receive=grab('We receive you into the household', 'priesthood.', b), praise=grab('All praise and thanks to you, most merciful', 'Amen.', b), last=grab('Almighty God, the Father of our Lord Jesus Christ, from', 'Amen.', b))
full = grab('We thank you, Father, for the water', 'the Name of the Father, and of the Son, and of the Holy Spirit.', b)
B['water'] = [B['water'][0], full, grab('Now sanctify this water', 'Savior.', b), B['water'][3]]
B['collect'] = grab('Almighty God, by our baptism into', 'Amen.', at('10. At Baptism', at('Collects: Contemporary 253'))); B['trad'] = grab('Almighty God, who by our baptism', 'Amen.', at('10. At Baptism'))
O['BAPTISM'] = B
# ---- Marriage, pages 423 to 434
m = at('Blessing of a Marriage', at('422 Marriage')); c = at('of a Civil Marriage', m)
W = dict(beloved=[grab('Dearly beloved: We have come', 'by God.', m), swap(grab('Into this holy union', 'peace.', m), ('N.N. and N.N.', '{W} and {M}'))], charge=grab('I require and charge', 'confess it.', m),
 askW=swap(grab('N., will you have this man', 'shall live?', m), ('N.,', '{w},')), askM=swap(grab('N., will you have this woman', 'shall live?', m), ('N.,', '{m},')), uphold=grab('Will all of you witnessing', 'marriage?', m),
 collect=grab('O gracious and everliving God', 'Amen.', m), vowM=swap(grab('In the Name of God, I, N.', 'vow.', m), ('I, N., take you, N.,', 'I, {m}, take you, {w},')), vowW=swap(grab('In the Name of God, I, N.', 'vow.', at('his right hand in hers', m)), ('I, N., take you, N.,', 'I, {w}, take you, {m},')),
 ring=grab('Bless, O Lord, this ring', 'Amen.', m), give=grab('N., I give you this ring', 'Name of God).', m).replace(' (or in the Name of God)', ''), now=swap(grab('Now that N. and N.', 'Holy Spirit.', at('Now that N. and N.', m) ), ('N. and N.', '{w} and {m}')), joined='Those whom God has joined together let no one put asunder.',
 prayers=[grab(a, 'Amen.', m) for a in ('Eternal God, creator and preserver', 'Give them wisdom', 'Grant that their wills', 'Give them grace, when', 'Make their life together', 'Bestow on them', 'Give them such fulfillment', 'Grant that all married', 'Grant that the bonds')],
 bless=[grab('Most gracious God, we give you thanks', 'Amen.', m), grab('O God, you have so consecrated', 'Amen.', m)], nuptial=grab('God the Father, God the Son', 'Amen.', m), post=swap(grab('O God, the giver of all that is true', 'Amen.', m), ('N. and N.', '{w} and {m}')),
 civil=swap(grab('N. and N., you have come here', 'demands.', c), ('N. and N.', '{w} and {m}')), civilM=swap(grab('N., you have taken N. to be your wife', 'shall live?', c), ('N., you have taken N.', '{m}, you have taken {w}')), civilW=swap(grab('N., you have taken N. to be your husband', 'shall live?', c), ('N., you have taken N.', '{w}, you have taken {m}')), civilUphold=grab('Will you who have witnessed', 'marriage?', c))
O['WEDDING'] = W
# ---- Burial, Rite One (pages 469 to 489) and Rite Two (pages 491 to 505)
def burial(one):
    s = at('Rite One' if one else 'Rite Two', at('The Burial of the Dead:', 16000 if one else 17000)); t = 'thy' if one else 'your'; D = {}
    if one: D['open'] = [grab('I am the resurrection and the life, saith', 'never die.', s, True), grab('I know that my Redeemer liveth', 'stranger.', s, True), grab('For none of us liveth', 'Lord’s.', s, True), grab('Blessed are the dead', 'labors.', s, True)]
    else: D['open'] = [grab('I am Resurrection and I am Life', 'for ever.', s, True), grab('As for me, I know', 'stranger.', s, True), grab('For none of us has life', 'possession.', s, True), grab('Happy from now on', 'labors.', s, True)]
    if one: D['midst'] = [grab('In the midst of life', 'displeased?', s, True), grab('Yet, O Lord God most holy', 'eternal death.', s, True), grab('Thou knowest, Lord', 'from thee.', s, True)]
    else:
        q = at('In the midst of life', s); D['midst'] = [grab('In the midst of life', 'angered.', s, True), grab('Holy God, Holy and Mighty', 'eternal death.', q, True), grab('Lord, you know the secrets', 'O Lord.', q, True), grab('O worthy and eternal', 'hour.', q, True)]
    who = lambda x: x.replace('your servant N.', 'your servant {N}').replace('thy servant N.', 'thy servant {N}')
    mercies = swap(who(grab('O God, whose mercies cannot', 'Amen.', s)), ('grant him', 'grant {him}'))
    if one: D['collects'] = [mercies]
    else: D['collects'] = [swap(who(grab('O God, who by the glorious resurrection', 'Amen.', s)), ), mercies, swap(grab('O God of grace and glory', 'Amen.', s), ('our brother (sister) N.', '{brother}.'), ('giving him to us, his', 'giving {him} to us, {his}'))]
    D['child'] = grab('O God, whose beloved Son', 'Amen.', s).replace('child N.', 'child {N}').replace('entrust N.,', 'entrust {N}')
    if not one: D['grief'] = swap(grab('Most merciful God, whose wisdom', 'Amen.', s), ('with NN.', 'with {family}'))
    if one:
        i = at('Almighty God, who hast knit', s); D['prayers'] = [grab(a, 'Amen.', i) for a in ('Almighty God, who hast knit', 'Grant that all who have been', 'Grant to us who are still', 'Grant to thy faithful people', 'Grant to all who mourn', 'Give courage and faith', 'Help us, we pray')]
        D['prayers'] += [swap(grab('Grant us grace to entrust', 'Amen.', i), ('entrust N.', 'entrust {N}'), ('receive him', 'receive {him}'), ('remember him', 'remember {him}')), swap(grab('Grant that, increasing', 'Amen.', i), ('thee, he may', 'thee, {he} may')), swap(grab('Grant us, with all who have died', 'Amen.', i), (', with [blessed N. and] all', ', with all'))]
    else:
        i = at('For our brother (sister) N.', s); R = 'Hear us, Lord.'
        P = [swap(grab('For our brother (sister) N.', 'Life.”', i), ('our brother (sister) N.', '{brother}')), swap(grab('Lord, you consoled Martha', 'weep.', i), ('for N.,', 'for {N},')), grab('You wept at the grave', 'sorrow.', i), swap(grab('You raised the dead', 'life.', i), ('our brother (sister)', '{sibling}')), swap(grab('You promised paradise', 'heaven.', i), ('our brother (sister)', '{sibling}')), swap(grab('Our brother (sister) was washed', 'saints.', i), ('Our brother (sister) was', '{Sibling} was'), ('give him', 'give {him}')), swap(grab('He was nourished', 'kingdom.', i), ('He was', '{He was}'), ('grant him', 'grant {him}')), swap(grab('Comfort us in our sorrows', 'hope.', i), ('our brother (sister)', '{sibling}'))]
        D['prayers'] = P; D['answer'] = R
        D['conclude'] = [swap(grab('Lord Jesus Christ, we commend', 'Amen.', i), ('our brother (sister) N.', '{brother}'), ('his death', '{his} death')), swap(grab('Father of all, we pray', 'Amen.', i), ('for N.,', 'for {N},'), ('May his soul', 'May {his} soul'))]
    D['post'] = grab('Almighty God, we thank', 'Amen.', at('In place of the usual postcommunion', s))
    q = at('The Commendation', at('Commendation is used.', s)); D['rest'] = [grab('Give rest, O Christ', 'everlasting.', q, True).replace('servant(s)', 'servant'), grab('Thou only art' if one else 'You only are', 'alleluia.', at('Give rest, O Christ', q))]
    D['commend'] = swap(re.sub(r'(thy|your) servant N\. ', r'\1 servant {N}. ', grab('Into thy hands, O merciful' if one else 'Into your hands, O merciful', 'Amen.', q)), ('Receive him', 'Receive {him}'))
    D['procession'] = [grab(a, z, q) for a, z in [('Christ is risen from the dead', 'tomb.'), ('The Sun of Righteousness', 'world.'), ('Christ will open the kingdom', 'for you.'), ('Into paradise may', 'Jerusalem.')]]
    k = at('The Committal', q, True); D['anthem'] = [grab('All that the Father giveth', 'cast out.', k, True), grab('He that raised up Jesus', 'dwelleth in us.', k, True), grab('Wherefore my heart', 'evermore.', k, True)] if one else [grab('Everyone the Father gives', 'believes in me.', k, True), grab('He who raised Jesus', 'Spirit.', k, True), grab('My heart, therefore', 'evermore.', k, True)]
    c = grab('In sure and certain hope', 'Amen.', k).replace('our brother N;', '{brother};').replace('our brother N.,', '{brother},').replace('his body', '{his} body').replace('the ground; *', '{ground};').replace('bless him', 'bless {him}').replace('keep him', 'keep {him}').replace('upon him', 'upon {him}').replace('to him,', 'to {him},').replace('unto him,', 'unto {him},').replace('give him', 'give {him}')
    assert not re.search(r'(?<!\{)\bhim\b', c), c; D['committal'] = c
    if one: D['spirits'] = grab('O Almighty God, the God of the spirits', 'Amen.', k)
    D['eternal'] = ['Rest eternal grant to {him}, O Lord' + (':' if one else ';'), 'And let light perpetual shine upon {him}.', 'May {his} soul, and the souls of all the departed, through the mercy of God, rest in peace.', 'Amen.']
    D['peace'] = grab('The God of peace, who brought', 'Amen.', k)
    D['more'] = []; e = at('Additional Prayers', k); stop = at('Concerning the Service' if one else 'An Order for Burial', e); j = e + 1
    while j < stop:
        s1 = L[j].strip()
        if not s1 or foot.match(L[j]): j += 1; continue
        rows = []
        while not (rows and rows[-1].endswith('Amen.')):
            if L[j].strip() and not foot.match(L[j]): rows.append(L[j].strip())
            j += 1
        if 'rest in him' in ' '.join(rows): D['more'].append(' '.join(rows)); continue   # him is Christ
        D['more'].append(re.sub(r'\bhe may\b', '{he} may', re.sub(r'\bhim\b', '{him}', re.sub(r'servant N\., our dear brother', 'servant {N}, {dear}', ' '.join(rows)))))
    return D
O['BURIAL'] = {1: burial(True), 2: burial(False)}
O['BURIAL'][2]['creed'] = grab('In the assurance of eternal life', 'say,', at('Rite Two', 17000))
# The psalms that Rite One prints in the older translation, pages 471 to 479
P, i = {}, at('Psalm 42     Quemadmodum'); left = lambda s: len(s) - len(s.lstrip())
for cite, head in [('Psalm 42:1-7', 'Psalm 42 '), ('Psalm 46', 'Psalm 46 '), ('Psalm 90:1-12', 'Psalm 90 '), ('Psalm 121', 'Psalm 121 '), ('Psalm 130', 'Psalm 130 '), ('Psalm 139:1-11', 'Psalm 139 '), ('Psalm 23', 'Psalm 23     Dominus'), ('Psalm 27', 'Psalm 27 '), ('Psalm 106:1-5', 'Psalm 106 '), ('Psalm 116', 'Psalm 116 '), ('KJV23', 'Psalm 23     King James')]:
    k = at(head, i) + 1; groups, cur, second = [], [], False
    while True:
        l = L[k].rstrip(); k += 1; s = l.strip()
        if re.match(r'(Psalm \d|From the New Testament|The Gospel$)', s): break
        if foot.match(l) or not s: continue
        if left(l) > 12 and cur: cur[-1] += ' ' + s; continue                 # the rest of a line too long for the page
        if cur and second and left(l) == 0: groups.append(cur); cur = []; second = False   # verses start at the margin
        cur.append(s)
        if s.endswith('*') or '*' in cur[-1]: second = True
    groups.append(cur); out_ = []
    for g in groups:                                                         # where the page's margin was not clear, the second asterisk starts a new verse
        stars = [n for n, x in enumerate(g) if '*' in x]
        out_ += [g[:stars[1]], g[stars[1]:]] if len(stars) > 1 else [g]
    P[cite] = ['\n'.join(g).replace('moved,; *', 'moved, *').replace(' ?', '?').replace('his\nName', 'his Name') for g in out_]
    assert all(v.count('*') == 1 for v in P[cite]), cite
O['BURIALPSALMS'] = P
open(out, 'w', encoding='utf-8').write('// Made by source/build_occasions.py from the Book of Common Prayer (1979), which is in the public domain.\n// Words in braces change with the person. occasion.js fills them in.\n' + '\n'.join(f'const {n} = {json.dumps(x, ensure_ascii=False, indent=1)};' for n, x in O.items()) + '\n')
