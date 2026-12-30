import json,re
g='page/texts/'
R=json.load(open(g+'kjv-full.json'));out=[];show=[]
drop=('1 Esdras','2 Esdras','Prayer of Manasseh')
bk=lambda c:c.rsplit(' ',1)[0]
R=[r for r in R if bk(r[0]) not in drop]
for i,(c,vs) in enumerate(R):
    if c=='Baruch 5': vs[:]=[y for y in vs if y[0]<=9]
    if i+1==len(R) or bk(R[i+1][0])!=bk(c):
        y=vs[-1]; y[2]=re.sub(r'(?<=[.?!;:,’]) (?:[1-3] )?[A-Z][A-Za-z ]*? (?:The|or,|Otherwise|Letter|Micah|1 The).*?\d*$','',y[2]) if re.search(r'\d$|(?:Book|Gospel|Epistle|Maccabees|Esdras)\b[^.]*$',y[2]) else y[2]
        show.append((c,y[0],y[2][-48:]))
open(g+'kjv-full.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in R)+'\n]\n')
for s in show: print(*s)
print(len(R))
