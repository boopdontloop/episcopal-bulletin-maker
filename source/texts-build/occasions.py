# Adds the lessons for funerals, weddings, baptisms and Holy Saturday to texts/kjv.json, asv.json and web.json. python3 -I occasions.py <texts folder>
import json,sys
g=sys.argv[1].rstrip('/')+'/'
dump=lambda rows:'[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
R=lambda *x:[v for a in x for v in (range(a[0],a[1]+1) if isinstance(a,tuple) else [a])]
need={'Job 14':R((1,14)),'1 Peter 4':R((1,8)),'Matthew 27':R((57,66)),'John 19':R((38,42)),
'Isaiah 25':R((6,9)),'Isaiah 61':R((1,3)),'Lamentations 3':R((22,26),(31,33)),'Wisdom of Solomon 3':R((1,5),9),'Job 19':R((21,27)),
'Romans 8':R((14,19),34,35,(37,39)),'1 Corinthians 15':R((20,26),(35,38),(42,44),(53,58)),'2 Corinthians 4':R(16,17,18),'2 Corinthians 5':R((1,9),(17,20)),'1 John 3':R(1,2),'Revelation 7':R((9,17)),'Revelation 21':R((2,7)),
'John 5':R((24,27)),'John 6':R((37,40)),'John 10':R((11,16)),'John 11':R((21,27)),'John 14':R((1,6)),
'Genesis 1':R((26,28)),'Genesis 2':R((4,9),(15,24)),'Song of Solomon 2':R((10,13)),'Song of Solomon 8':R(6,7),'Tobit 8':R((5,8)),'1 Corinthians 13':R((1,13)),'Ephesians 3':R((14,19)),'Ephesians 5':R(1,2,(21,33)),'Colossians 3':R((12,17)),'1 John 4':R((7,16)),
'Matthew 5':R((1,10),(13,16)),'Matthew 7':R(21,(24,29)),'Mark 10':R((6,9),(13,16)),'John 15':R((9,12)),
'Ezekiel 36':R((24,28)),'Romans 6':R((3,5)),'Mark 1':R((9,11)),'John 3':R((1,6))}
for t in ('kjv','asv','web'):
    F=json.load(open(g+t+'-full.json'))
    for c,vs in F:
        for y in vs:
            if c=='Tobit 8' and y[0]==5 and len(y)==3: y.append(0)               # the King James verse 5 is verse 5b of later Bibles
            if c=='Tobit 8' and y[0]==7: y[2]=y[2].replace('for lush but','for lust but')  # a misprint in the source file
    open(g+t+'-full.json','w').write(dump(F)); FM={c:{y[0]:y for y in vs} for c,vs in F}
    S=json.load(open(g+t+'.json')); M={c:{y[0]:y for y in vs} for c,vs in S}; n=0
    for c,vs in need.items():
        if c not in FM: print(t,'has no',c); continue
        for v in vs:
            if v not in FM[c]: print(t,'missing',c,v); continue
            if v not in M.setdefault(c,{}): n+=1
            M[c][v]=FM[c][v]
    open(g+t+'.json','w').write(dump([[c,[x[k] for k in sorted(x)]] for c,x in M.items()])); print(t,'added',n)
