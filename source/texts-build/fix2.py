import re,json
g='page/texts/'
s=open(g+'web.json').read(); s=re.sub(r'“ ‘','“‘',s); s=re.sub(r'‘ “','‘“',s); s=re.sub(r'’ ”','’”',s); s=re.sub(r'” ’','”’',s)
rows=json.loads(s); 
def cutfix(rows):
    for c,vs in rows:
        for y in vs:
            if len(y)>3: assert 0<y[3]<=len(y[2]),(c,y)
    return rows
for c,vs in rows:
    for y in vs:
        if c=='Isaiah 35' and y[0]==4 and not y[2].endswith('”'): y[2]+='”'
        if len(y)>3: print(c,y[0],repr(y[2][max(0,y[3]-18):y[3]]),'|',repr(y[2][y[3]:y[3]+18]))
dump=lambda rows:'[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
open(g+'web.json','w').write(dump(rows))
s=open(g+'kjv.json').read(); s=re.sub(r'and also much cattle\?\d+','and also much cattle?',s);open(g+'kjv.json','w').write(s)
for t in('kjv','asv'): cutfix(json.loads(open(g+t+'.json').read()))
r=json.loads(s);print([ (c,y[0],y[2][-60:]) for c,vs in r for y in vs if not re.search(r'[.,;:?!)’]$',y[2])])
