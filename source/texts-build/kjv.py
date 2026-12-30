import re,json
L=open('/tmp/up/kjv.txt',encoding='utf-8').read().replace('\f','').split('\n')
B={};book=None;ch=None;v=None;seq=[];hy=[]
hdr=re.compile(r'^\s{20,}((?:[1-3] )?[A-Z][A-Za-z]+(?: [A-Za-z]+)*) (\d+)$')
i=2500
while i<len(L):
    l=L[i];s=l.strip();i+=1
    if not s: continue
    m=re.match(r'^\s{20,}(?:Chapter(?: [A-Za-z ]+)?|(?:Wisdom|Song) of Solomon) (\d+)$',l)
    if m and not re.match(r'^\s{60,}',l):
        nm=next((h[1] for j in range(i-2,i-120,-1) for h in [hdr.match(L[j])] if h and re.match(r'^\s{60,}',L[j])),None)
        ch=int(m[1])
        if nm!=book: book=nm;seq.append(book)
        B.setdefault(book,{})[ch]={1:['p','']};v=1;continue
    if re.match(r'^\s{60,}',l) and hdr.match(l) or re.match(r'^\s{20,}\d+$',l): continue
    if book is None: continue
    m=re.match(r'^(\s*)(\d+)$',l)
    if m and int(m[2])==v+1: v+=1;B[book][ch][v]=['p' if len(m[1])>=3 else '', ''];continue
    c=B[book][ch][v]
    if c[1].endswith('-'): hy.append((c[1].split()[-1],s.split()[0]));c[1]+=s
    else: c[1]=(c[1]+' '+s).strip()
json.dump(B,open('kjv.json','w'),ensure_ascii=False)
print(seq);print(len(hy),hy[:60])
C=json.load(open('cites.json'));import collections
print({k:len(x) for k,x in B.items()})
bad=[(b,c,n,t[1][:80]) for b,x in B.items() for c,vs in x.items() for n,t in vs.items() if re.search(r'\d',t[1]) or not t[1]]
print(len(bad),bad[:12])
