# complete Bibles: every verse, with the half-verse splits kept
import json,re
exec(open('/tmp/w/fin.py').read().split('web16=')[0].replace("json.dump(out,open","(lambda *a,**k:0)(out,open"))
def clean_last(t): return re.sub(r'\s*(?:[1-3] )?[A-Z][A-Za-z]*(?: [A-Za-z]+)? The (?:First |Second |Third |Fourth |Fifth )?(?:Book|Epistle|Gospel|General|Lamentations|Song|Acts|Revelation).*$','',t)
cuts={}
for t in('kjv','asv','web'):
    for c,vs in json.load(open(f'page/texts/{t}.json')):
        for y in vs: cuts[(t,c,y[0])]=y
order=[b for b in B if b!='Chapter' and b!='Psalm' and b!='Greek Esther' and b!='Prayer of Azariah']
dump=lambda rows:'[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
R={'kjv':[],'asv':[],'web':[]};tot=0;dif=[]
Q='[\u00a0\u2000-\u200a\u202f ]'
for bk in order:
    w=web(bk) if bk in num else {}
    for h in sorted(map(int,B[bk])):
        ks=[];as_=[];ws=[];ch=B[bk][str(h)];top=max(map(int,ch))
        for v in range(1,top+1):
            if str(v) not in ch: print('gap',bk,h,v);continue
            p,t=ch[str(v)];f=1 if p=='p' else 0;c=f'{bk} {h}'
            if bk in num:
                i=ix.get(f'{num[bk]:02d}{h:03d}{v:03d}')
                if i is None: print('extra',bk,h,v,t[:60]);continue
                k=kfix(t,K[i]);tot+=1
                if n(k)!=n(K[i]): dif.append((bk,h,v,k,K[i]))
                a=re.sub(r"`([^`']*)'",r'\1',A[i]).replace('--','—').replace("'",'’').replace(',-',',—').strip()
                as_.append(cuts.get(('asv',c,v)) or [v,f,a])
            else: k=re.sub(r'\b(\w+)- (?=\w)',r'\1',t).replace("'",'’')
            ks.append(cuts.get(('kjv',c,v)) or [v,f,k])
        vs=sorted(x[1] for x in w if x[0]==h)
        for v in vs:
            p,s=w[(h,v)];s=re.sub(r'[ \t]+',' ',s.replace('--','—')).strip()
            for a,b in(('“','‘'),('‘','“'),('’','”'),('”','’')): s=re.sub(a+Q+'+'+b,a+b,s)
            ws.append(cuts.get(('web',c,v)) or [v,1 if p=='p' else 2 if p=='l' else 0,re.sub('[\u00a0\u2000-\u200a\u202f]',' ',s)])
        R['kjv'].append([c,ks])
        if as_:R['asv'].append([c,as_])
        if ws:R['web'].append([c,ws])
import difflib
print(tot,len(dif))
amer=0
for d in dif:
    a,b=[n(x) for x in d[3].split()],[n(x) for x in d[4].split()]
    if len(a)!=len(b) : print(d[:3],len(a),len(b),d[3][-90:],'||',d[4][-40:]) if abs(len(a)-len(b))>0 else 0
for t in R:
    s=dump(R[t]);open(f'page/texts/{t}-full.json','w').write(s)
    bad=[(c,y[0],y[2][-80:]) for c,vs in R[t] for y in vs if re.search(r"[\d`\[\]{}<>]",y[2]) or not y[2]]
    print(t,len(s),len(R[t]),sum(len(v) for c,v in R[t]),len(bad),bad[:40])
