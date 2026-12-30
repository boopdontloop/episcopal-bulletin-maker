import json,re
g='page/texts/'
dump=lambda rows:'[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
s=open(g+'kjv-full.json').read()
s=re.sub(r"’S\b",'’s',s); s=re.sub(r' The Wisdom[^"]{0,40} of Jesus the Son of Sirach, or Ecclesiasticus"','"',s); s=re.sub(r' Sirach[^"]{0,60} of Jesus the Son of Sirach, or Ecclesiasticus"','"',s)
open(g+'kjv-full.json','w').write(s)
cut={('2 Corinthians 5',20):('we pray you','we beseech you','we beg you'),('John 13',31):('Jesus said','Jesus saith','Jesus said'),('Proverbs 9',4):('as for him','as for him','as for him')}
need={'Joel 2':[1,2]+list(range(12,18)),'Isaiah 58':range(1,13),'2 Corinthians 5':[20,21],'2 Corinthians 6':range(1,11),'Matthew 6':list(range(1,7))+list(range(16,22)),
'Exodus 12':range(1,15),'1 Corinthians 11':range(23,27),'John 13':list(range(1,18))+list(range(31,36)),'Isaiah 52':[13,14,15],'Isaiah 53':range(1,13),'Hebrews 10':range(16,26),'Hebrews 4':[14,15,16],'Hebrews 5':[7,8,9],
'John 18':range(1,41),'John 19':range(1,43),'Genesis 1':range(1,32),'Genesis 2':range(1,5),'Genesis 7':list(range(1,6))+list(range(11,19)),'Genesis 8':range(6,19),'Genesis 9':range(8,14),'Genesis 22':range(1,19),
'Exodus 14':range(10,32),'Exodus 15':[20,21],'Isaiah 4':range(2,7),'Isaiah 55':range(1,12),'Baruch 3':list(range(9,16))+list(range(32,38)),'Baruch 4':range(1,5),'Proverbs 8':list(range(1,9))+[19,20,21],'Proverbs 9':[4,5,6],
'Ezekiel 36':range(24,29),'Ezekiel 37':range(1,15),'Zephaniah 3':range(14,21),'Romans 6':range(3,12),'Matthew 28':range(1,11),'Mark 16':range(1,9),'Luke 24':range(1,13)}
for i,t in enumerate(('kjv','asv','web')):
    F=json.load(open(g+t+'-full.json'))
    for c,vs in F:
        for y in vs:
            q=cut.get((c,y[0]))
            if q and len(y)==3:
                k=re.search(re.escape(q[i]),y[2],re.I); print(t,c,y[0],k and y[2][k.start():k.start()+40] or ('??',y[2])); 
                if k: y.append(k.start())
    open(g+t+'-full.json','w').write(dump(F)); FM={c:{y[0]:y for y in vs} for c,vs in F}
    S=json.load(open(g+t+'.json'));M={c:{y[0]:y for y in vs} for c,vs in S};n=0
    for c,vs in need.items():
        if c not in FM: print(t,'no',c);continue
        for v in vs:
            if v in FM[c]:
                if v not in M.setdefault(c,{}): n+=1
                M[c][v]=FM[c][v]
            else: print(t,'missing',c,v)
    open(g+t+'.json','w').write(dump([[c,[x[k] for k in sorted(x)]] for c,x in M.items()]));print(t,'added',n)
