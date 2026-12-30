import re
p='page/texts/kjv.json';s=open(p).read()
s=s.replace('and also much cattle? Micah Micah 171','and also much cattle?').replace('righteous-ness','righteousness')
s=re.sub(r'(mercy and righteousness that cometh from him\.) Letter of[^"]*',r'\1',s);open(p,'w').write(s)
p='page/texts/asv.json';s=open(p).read().replace('assemblies,-','assemblies,—');open(p,'w').write(s)
