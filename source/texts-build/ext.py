import json,re,os
D='/tmp/dlb/holy-bible/package/';W='/tmp/dlb/world-english-bible/package/json/'
B=json.load(open('kjv.json'));ix=json.load(open(D+'indexes/verse-index-map.json'));K=json.load(open(D+'bibles/kjv.json'));A=json.load(open(D+'bibles/asv.json'))
C=json.load(open('cites.json'))
names=re.findall(r'(\d+): "([^"]+)"',open(D+'bibleBooks.js').read());num={n:int(i) for i,n in names};num['Psalm']=19
def parse(c):
    c=c.replace('–','-')
    m=re.match(r'^((?:[1-3] )?[A-Za-z ]+?)(?: (\d.*|\(.*))?$',c);book,rest={'Ecclesiasticus':'Sirach','Acts of the Apostles':'Acts'}.get(m[1],m[1]),m[2]
    out=[];ch=None;opt=False
    for tok in re.findall(r'\(|\)|[^(),;\s]+',rest):
        if tok=='(':opt=True;continue
        if tok==')':opt=False;continue
        if re.match(r'^\d+:$',tok): ch=int(tok[:-1]);continue
        m=re.match(r'^(?:(\d+):)?(\d+)([abc]?)(?:-(\d+)([abc]?)|—(\d+):(\d+)([abc]?))?$',tok)
        if not m: raise Exception(c+' '+tok)
        if m[1]: ch=int(m[1])
        if ch is None: ch=1; 
        a=(ch,int(m[2]),m[3]); b=(ch,int(m[4]),m[5]) if m[4] else (int(m[6]),int(m[7]),m[8]) if m[6] else a
        ch=b[0]; out.append((book,a,b,opt))
    return out
need={};suf={}
for c in C['rd']+[p for p in C['ps'] if not re.match('Psalm|Cant',p)]:
    for bk,a,b,o in parse(c):
        for h in range(a[0],b[0]+1):
            top=max(int(v) for v in B[bk][str(h)])
            for v in range(a[1] if h==a[0] else 1,(b[1] if h==b[0] else top)+1):
                need.setdefault(bk,{}).setdefault(h,set()).add(v)
                if str(v) not in B[bk][str(h)]: print('NOVERSE',c,h,v)
        for x in (a,b):
            if x[2]: suf.setdefault((bk,x[0],x[1]),set()).add(('start ' if x is a and a!=b else 'end ' if a!=b else 'only ')+x[2])
n=lambda s:re.sub(r'[^a-z]','',s.lower())
def web(bk):
    f=W+bk.lower().replace(' ','')+'.json'
    if not os.path.exists(f): return {}
    r={};p=True;br=False
    for e in json.load(open(f)):
        t=e['type']
        if t in('paragraph start','stanza start'): p=True;br=False
        elif t=='line break': br=True
        elif 'value' in e and 'verseNumber' in e and t!='header':
            if not e['value'].strip(): continue
            k=(e['chapterNumber'],e['verseNumber']);x=r.setdefault(k,['p' if p else 'l' if br else '',''])
            x[1]+=('' if not x[1] else '\n\n' if p else '\n' if br else ' ')+e['value'].strip();p=br=False
    return r
out={'kjv':[],'asv':[],'web':[]};dif=[];tot=0
for bk in need:
    w=web(bk)
    for h in sorted(need[bk]):
        ks=[];as_=[];ws=[]
        for v in sorted(need[bk][h]):
            p,t=B[bk][str(h)][str(v)];tot+=1
            t=re.sub(r'\s*(The (First|Second|Third)? ?(Book|Epistle|Gospel).*)$','',t) if v==max(map(int,B[bk][str(h)])) and re.search(r'\d',t) else t
            if bk in num:
                i=ix[f'{num[bk]:02d}{h:03d}{v:03d}'];k=K[i]
                if n(k)!=n(t): dif.append((bk,h,v,t[:3000],k))
                as_.append([v,p,A[i]]);t2=k
            ks.append([v,p,t])
            if (h,v) in w: ws.append([v]+w[(h,v)])
            elif bk in num: print('noweb',bk,h,v)
        out['kjv'].append([f'{bk} {h}',ks]);
        if as_: out['asv'].append([f'{bk} {h}',as_])
        if ws: out['web'].append([f'{bk} {h}',ws])
json.dump(out,open('out.json','w'),ensure_ascii=False);json.dump({'%s %d:%d'%k:sorted(v) for k,v in suf.items()},open('suf.json','w'))
print(tot,'verses; differ',len(dif))
import difflib
for d in dif[:60]:
    a,b=d[3].split(),d[4].split();print(d[:3],[(' '.join(a[i:j]),' '.join(b[k:l])) for op,i,j,k,l in difflib.SequenceMatcher(None,[n(x) for x in a],[n(x) for x in b]).get_opcodes() if op!='equal'][:4])
print({k:len(json.dumps(v,ensure_ascii=False)) for k,v in out.items()})
g=lambda t,k:next((x[2] for c,vs in out[t] if c==k.rsplit(':',1)[0] for x in vs if x[0]==int(k.split(':')[-1])),None)
for k in json.load(open('suf.json')):
    print('#',k,sorted(suf[(k.rsplit(' ',1)[0],*map(int,k.rsplit(' ',1)[1].split(':')))]),'\n K',g('kjv',k),'\n A',g('asv',k),'\n W',(g('web',k)or'').replace('\n','/'))
