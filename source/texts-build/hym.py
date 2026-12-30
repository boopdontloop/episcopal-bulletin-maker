import re,json
L=open('/tmp/up/hym.txt',encoding='utf-8',errors='replace').read().replace('\f','').split('\n')[53405:]
pages=[[]]
for l in L:
    if re.search(r'First Lines\s*9\d\d|9\d\d\s+First Lines',l): pages.append([]);continue
    pages[-1].append(l)
cols=[]
for p in pages:
    # gutter: column where most lines have a new word start after 2+ spaces
    from collections import Counter
    c=Counter(m.end() for l in p for m in re.finditer(r'\S\s{2,}(?=\S)',l) if m.end()>35)
    if not c: cols+= p; continue
    g=max(c,key=lambda k:sum(c[k+d] for d in(-1,0,1)))
    a,b=[],[]
    for l in p:
        ms=[m.end() for m in re.finditer(r'(?:^|\S)\s{2,}(?=\S)',l) if abs(m.end()-g)<=6]
        k=ms[0] if ms else None
        if k is None: a.append(l) if len(l)-len(l.lstrip())<30 else b.append(' '*max(0,len(l)-len(l.lstrip())-g)+l.strip())
        else: a.append(l[:k]); b.append(' '*(2 if k-g>=2 else 0)+l[k:])
    cols+=a+['']+b+['']
ent=[];cur=''
for l in cols:
    s=l.strip()
    if not s: continue
    cur=(cur+' '+s).strip()
    if re.search(r'(\d|II?|l\d+|\d[lI])[\s.;,·]*$',s) and not re.search(r'see:',cur): ent.append(cur);cur=''
    elif re.search(r'see:',cur) and not re.search(r'see:\s*$',cur): ent.append(cur);cur=''
json.dump(ent,open('hym_raw.json','w'))
H={};odd=[]
for e in ent:
    if 'see:' in e: 
        m=re.search(r'see:.*?([A-Z].*)$',e)
        continue
    m=re.match(r"^(.*?)[\s,.;]+((?:[\dIl]{1,3}[,.\s;]*)+)$",e)
    if not m: odd.append(e);continue
    t=m[1].replace(' 0 ',' O ').replace('( 0','(O');t=re.sub(r'^0 ','O ',t)
    for n in re.findall(r'[\dIl]+',m[2]):
        n=int(n.replace('I','1').replace('l','1')); H.setdefault(n,[]).append(t)
print(len(ent),len(H),'odd',odd)
print('missing',[n for n in range(1,721) if n not in H],'over',{n:t for n,t in H.items() if n>720})
json.dump(H,open('hym.json','w'),ensure_ascii=False)
last=None
for n in sorted(H):
    x=' / '.join(H[n])
    print(n,x if x!=last else '"',end=' | ');last=x
