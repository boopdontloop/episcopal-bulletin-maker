const fs=require('fs');const {ps,rd}=JSON.parse(fs.readFileSync('/tmp/w/cites.json'));
const L=fs.readFileSync('/tmp/up/bcp.txt','utf8').split('\n').slice(30700,32600);
const col=L.map(l=>l.replace(/\f/,'')).join('\n').replace(/[–—]/g,'-').replace(/\s+/g,'');
const nz=x=>x.replace(/[–—]/g,'-').replace(/\s+/g,'').replace(/Ecclesiasticus/,'Sirach').replace(/Canticle/,'Canticle');
const loose=x=>nz(x).replace(/[(),;]/g,'');const cl=col.replace(/[(),;]/g,'');
console.log('missing readings:',rd.filter(x=>!cl.includes(loose(x))).join(' | '));
console.log('missing psalms:',ps.filter(x=>!cl.includes(loose(x).replace(/^Psalms?/,''))).join(' | '));
