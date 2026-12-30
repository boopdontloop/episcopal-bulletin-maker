import json,re
exec(open('/tmp/w/ext.py').read().split("json.dump(out,open")[0].replace("print('noweb'","(lambda *a:0)('noweb'"))
CUT={ # verse: phrase that ends part a (>) or begins part b (<), for KJV | ASV | WEB
'Ephesians 1:19':'>who believe','Isaiah 58:9':'>Here I am.','Isaiah 49:16':'>my hands','Genesis 12:4':'>went with him','Isaiah 50:9':'>condemn me?',
'Acts 2:14':'>and said unto them,|>spake forth unto them,|>spoke out to them,','1 Corinthians 12:3':'<no man can say|<no man can say|<No one can say','Genesis 2:4':'>were created',
'Romans 3:22':'<for there is no|<for there is no|<For there is no','Exodus 19:8':'>we will do.','Romans 6:1':'<Shall we continue','Romans 7:25':'>our Lord','Genesis 28:19':'>Bethel|>Beth-el|>Bethel',
'Romans 11:2':'>foreknew','Philippians 3:4':'<If any|<if any|<If any','Joshua 24:3':'>multiplied his seed|>multiplied his seed|>multiplied his offspring','2 Peter 3:15':'>salvation',
'Luke 24:36':'<Jesus himself|<he himself|<Jesus himself','John 16:4':'<And these things I|<And these things I|<I didn’t tell','Revelation 21:6':'>the end|>the end|>the End','1 Samuel 17:1':'>to battle',
'2 Samuel 6:12':'<So David went|<And David went|<So David went','2 Samuel 7:14':'>my son','2 Samuel 12:13':'>against the Lord|>against Jehovah|>against Yahweh','Joshua 24:2':'>the people,',
'Isaiah 35:7':'>springs of water','James 4:8':'>nigh to you|>nigh to you|>near to you','Revelation 1:4':'<Grace','Micah 5:5':'>the peace|>our peace|>our peace','1 Corinthians 12:31':'>gifts','Luke 9:43':'>of God',
'Romans 10:8':'<The word is','Luke 15:11':'<A certain','1 Kings 21:21':'>evil upon thee|>evil upon thee|>evil on you','1 Kings 19:15':'>of Damascus','Genesis 18:10':'>have a son','Jeremiah 32:3':'>shut him up',
'Amos 6:1':'>mountain of Samaria','2 Kings 5:15':'>but in Israel','Haggai 1:15':'<in the second year','Job 19:27':'>not another|>as a stranger|>as a stranger','Malachi 4:2':'>in his wings|>in its wings|>in its wings','Exodus 15:1':'<I will sing'}
def kfix(t,k):
    a,b=t.split(),k.split()
    j=0;nb=[n(x) for x in b]
    if len(a)>len(b) and [n(x) for x in a[:len(b)]]==nb: a=a[:len(b)]
    by={n(x):x for x in b}
    r=[]
    for x in a:
        if '-' in x and n(x) in by:
            y=by[n(x)]; core=re.sub(r"[^\w\-’']",'',y); x=re.sub(r"[\w\-’']+",lambda m:core if '-' in m[0] else m[0],x,count=1) if '-' in y else x.replace('-','')
        r.append(x)
    return re.sub(r'\b(\w+)- (?=\w)',r'\1',' '.join(r)).replace("'",'’')
web16=web('Romans')
R=[]
for t in out:
    rows=[]
    for c,vs in out[t]:
        bk,h=c.rsplit(' ',1);h=int(h);nv=[]
        for x in vs:
            v,p,s=x
            if t=='kjv': s=kfix(s,K[ix[f'{num[bk]:02d}{h:03d}{v:03d}']] if bk in num else s)
            if t=='asv': s=re.sub(r"`([^`']*)'",r'\1',s).replace('--','—').replace("'",'’').strip()
            if t=='web': s=s.replace('--','—').strip();s=re.sub(r'[ \t]+',' ',s)
            y=[v,1 if p=='p' else 2 if p=='l' else 0,s]
            cu=CUT.get(f'{bk} {h}:{v}')
            if cu:
                q=cu.split('|');q=q[{'kjv':0,'asv':1,'web':2}[t]] if len(q)>1 else q[0]
                i=s.find(q[1:]) 
                if q[0]=='>' :
                    i=s.rfind(q[1:]) if q in('>the end',) else i
                if i<0: print('CUT?',t,bk,h,v,q,s[:200]);continue
                e=i+len(q)-1 if q[0]=='>' else i
                if q[0]=='>':
                    while e<len(s) and s[e] in '.,;:?!’”': e+=1
                else:
                    while e>0 and s[e-1] in '“‘': e-=1
                y.append(e)
            nv.append(y)
        if t=='web' and c=='Romans 16':
            have={y[0] for y in nv}
            for v in (25,26,27):
                if v in need['Romans'].get(16,()) and v not in have: a=web16[(14,v-1)];nv.append([v,1 if v==25 else 0,re.sub(r'\s+',' ',a[1])])
        rows.append([c,nv])
    json_rows='[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
    open(f'page/texts/{t}.json','w').write(json_rows)
    bad=[(c,y[0],y[2][:200]) for c,vs in rows for y in vs if re.search(r"[\d`\[\]{}<>]|- | -|\s[,.;:]|  ",y[2]) or not y[2]]
    print(t,len(json_rows),len(bad),bad[:14])
# psalter and canticles
P=json.load(open('ps.json'));rows=[]
for k,p in P.items():
    vs=[]
    for v,l in p['v'].items():
        pre=0
        vs.append([int(v),'\n'.join(l)])
    rows.append(['Psalm '+k,p['t'],vs])
L=open('/tmp/up/bcp.txt',encoding='utf-8').read().replace('\f','').split('\n')
cs=[i for i,l in enumerate(L) if 1380<i<3240 and re.match(r'^(\d+) {1,}\S.* {3,}\S',l) and re.match(r'^([1-9]|1\d|2[01])\b',l)]
cs=[i for i in cs if re.match(r'^\d+\s+(A Song|The |Glory|You are|We Praise)',L[i])]
for i in cs:
    m=re.match(r'^(\d+)\s+(.*?)\s{3,}(.*)$',L[i]);u=[];cur=[];src='';j=i+1
    while j<len(L) and not re.match(r'^\d+\s+(A Song|The |Glory|You are|We Praise)[^*]*\s{3,}',L[j]):
        raw=L[j];s=raw.strip();j+=1
        if not s:continue
        if re.match(r'^(The Apostles|The Lord be with|When the|Apostles)',s): break
        if re.search(r'Morning Prayer|^\d+$',s): continue
        if not u and not cur and len(raw)-len(raw.lstrip())>=4: src=src or s;continue
        ind=len(raw)-len(raw.lstrip())
        if ind>=12 and cur: cur[-1]+=' '+s;continue
        if ind<2 and any('*' in x for x in cur): u.append('\n'.join(cur));cur=[]
        cur.append(s)
    if cur:u.append('\n'.join(cur))
    rows.append(['Canticle '+m[1],m[2]+' | '+src,[['',x] for x in u]])
print([r[0]+' '+r[1] for r in rows[150:]])
for r in rows[150:]:
    if r[0] in ('Canticle 2','Canticle 3','Canticle 4','Canticle 13','Canticle 15','Canticle 16','Canticle 9'): print(r[0],r[1],r[2][0],r[2][-2:],len(r[2]))
open('page/texts/psalter.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
H={int(k):v[0] for k,v in json.load(open('hym.json')).items()}
O="O sons and daughters";fx={65:'Prepare the way, O Zion',113:'Duérmete, Niño lindo (Oh, sleep now, holy baby)',116:'“I come,” the great Redeemer cries',173:'O sorrow deep!',175:'Hail thee, festival day! (Easter)',203:O,206:O,208:'Alleluia, alleluia, alleluia! The strife is o’er',216:'Hail thee, festival day! (Ascension)',225:'Hail thee, festival day! (Pentecost)',240:'Hearken to the anthem glorious',241:'Hearken to the anthem glorious',271:'The great forerunner of the morn',272:'The great forerunner of the morn',281:'He sat to watch o’er customs paid',330:'Therefore we, before him bending',352:'O God, to those who here profess',370:'I bind unto myself today',409:'The spacious firmament on high',410:'Praise, my soul, the King of heaven',110:'The snow lay on the ground',429:'I’ll praise my Maker while I’ve breath',463:'He is the Way',464:'He is the Way',465:'Eternal light, shine in my heart',466:'Eternal light, shine in my heart',468:'It was poor little Jesus',515:'Holy Ghost, dispel our sadness',525:'The Church’s one foundation',527:'Singing songs of expectation',530:'Spread, O spread, thou mighty word',542:'Christ is the world’s true Light',549:'Jesus calls us; o’er the tumult',550:'Jesus calls us; o’er the tumult',569:'God the Omnipotent! King, who ordainest',570:'All who love and serve your city',571:'All who love and serve your city',598:'Lord Christ, when first thou cam’st to earth',613:'Thy kingdom come, O God!',628:'Help us, O Lord, to learn',657:'Love divine, all loves excelling',682:'I love thee, Lord, but not because',704:'O thou who camest from above'}
H.update(fx);assert sorted(H)==list(range(1,721)),set(range(1,721))-set(H)
q=lambda s:re.sub(r'"([^"]*)"',r'“\1”',s).replace("'",'’')
open('page/texts/hymns.json','w').write('[\n'+',\n'.join(json.dumps([k,q(H[k])],ensure_ascii=False,separators=(',',':')) for k in sorted(H))+'\n]\n')
