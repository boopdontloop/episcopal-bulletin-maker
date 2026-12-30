import re,json
L=open('/tmp/up/bcp.txt',encoding='utf-8').read().replace('\f','').split('\n')
i0=next(i for i,l in enumerate(L) if 'First Day: Morning Prayer' in l and i>20000)
i1=next(i for i,l in enumerate(L) if i>i0 and re.search(r'Prayers\s+and\s*$|^\s*Prayers and Thanksgivings\s*$',l))
P={};cur=None;v=None;odd=[];exp=1
for i in range(i0,i1):
    raw=L[i]; s=raw.strip().strip('`').strip()
    if not s: continue
    if re.match(r'^(\d+\s+)?Psalms? [\d,: \-–]+(\s+\d+)?$',s) or re.search(r'Day: (Morning|Evening) Prayer|^Book (One|Two|Three|Four|Five)$|^(The )?Psalter$',s) or re.match(r'^\d+$',s) and int(s)!=exp: continue
    m=re.match(r'^(\d+)\s*([^\d\s].*|)$',s)
    nx=next((x.strip() for x in L[i+1:i+12] if x.strip()),'')
    if m and int(m[1])==exp and re.match(r'^1\s|^1[A-Z]|^Part|^Aleph|^Hallelujah',nx):
        cur=P[exp]={'t':m[2],'v':{},'h':{}};exp+=1;v=0;continue
    if cur is None: odd.append((i,s));continue
    if m and int(m[1])==(v or 0)+1:
        v=int(m[1]);cur['v'][v]=[m[2]];continue
    if m: odd.append((i,s,exp-1,v))
    ind=len(raw)-len(raw.lstrip())
    if v==0 or re.match(r'^(Part (I+|1|11)\b|Psalm \d+: Part|[A-Z][a-z]+\s{2,}[A-Z][a-zæ ,]+)\b',s) and '*' not in s and not re.search(r'[.;,]$',s):
        cur['h'].setdefault(v+1,[]).append(s);continue
    if ind>=15 and cur['v'][v]: cur['v'][v][-1]+=' '+s
    else: cur['v'][v].append(s)
json.dump(P,open('/tmp/w/ps.json','w'),ensure_ascii=False)
print(len(P),i0,i1,len(odd),str(odd)[:1500])
print({n:len(p['v']) for n,p in P.items()})
print(str({n:p['h'] for n,p in P.items() if p['h']})[:3500])
for n,p in P.items():
    for k,x in p['v'].items():
        t=' '.join(x)
        if ('*' not in t) or len(x)>5 or len(t)>330 or re.search(r'\d',t): print(n,k,str(x)[:260])
