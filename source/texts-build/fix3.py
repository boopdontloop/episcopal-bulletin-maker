import re
g='page/texts/'
s=open(g+'web.json').read()
print({hex(ord(m[1])) for m in re.finditer(r'[’”“‘]([^\w,.;:?!\s"’”“‘—)\\-])[’”“‘]',s)})
S='[\u00a0\u2000-\u200a\u202f ]'
for a,b in(('“','‘'),('‘','“'),('’','”'),('”','’')): s=re.sub(a+S+'+'+b,a+b,s)
print(len(re.findall('[\u00a0\u2000-\u200b\u202f]',s))); s=re.sub('[\u00a0\u2000-\u200a\u202f]',' ',s)
import json
for c,vs in json.loads(s):
    for y in vs:
        if len(y)>3 and not(y[3]==len(y[2]) or y[2][y[3]] in ' \n“' or y[2][y[3]-1] in ' \n'): print('shift',c,y)
open(g+'web.json','w').write(s)
s=open(g+'kjv.json').read();s=s.replace('in the sight of all Israel. Joshua"','in the sight of all Israel."').replace('how is she become tributary"','how is she become tributary!"');open(g+'kjv.json','w').write(s)
