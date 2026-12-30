// Prints the suggested hymns, and checks each day has a full, unrepeated set. SHOW=1 lists them.
const fs=require('fs'),vm=require('vm'),path=require('path');const P=process.env.PAGE||path.join(__dirname,'../../page/');
const c=vm.createContext({console,fs,DIR:P,process});vm.runInContext(['data','calendar','bible','cross','book','music','design','offices','office','occasions','occasion','rite'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n')+`
putText('hymns',JSON.parse(fs.readFileSync(DIR+'texts/hymns.json','utf8')));
let bad=0,n=0,last=null;const nogo=new Set,t=k=>TEXT.hymns.get(k)||(bad++,'MISSING '+k);
for(let k=dn(2026,11,29);k<dn(2029,12,2);k++)for(const d of daysFor(toISO(k)).days)for(const set of d.key==='xmas'?['1','2','3']:['1']){n++;const m=musicFor(d,{xmasSet:set}),v=HYMNSLOTS.map(x=>m[x]),names=v.filter(Boolean).map(t);
 if(new Set(names).size!==names.length){bad++;console.log('REPEAT',d.year,d.key,v.join())}
 if(!HYMNPLAN[d.key]&&d.key!=='xmas'&&!gospelHymn(d))nogo.add(d.year+d.key+' '+readingsFor(d).go[0]);
 const s={...SAMPLE,date:toISO(k),news:'',xmasSet:set};HYMNSLOTS.forEach(x=>{s[x]=m[x]?t(m[x]):'';s[x+'Src']=m[x]?'Hymnal 1982, '+m[x]:''});if(check(s,d).some(x=>/another season/.test(x.x))){bad++;console.log('SEASON',d.key,check(s,d).find(x=>/another season/.test(x.x)).x)}
 if(!d.season.match(/x/)&&/^p\\d/.test(d.key)&&last){const r=v.filter((x,i)=>x===last[i]);if(r.length){bad++;console.log('WEEK TO WEEK',d.year,d.key,r)}}last=v;
 if(process.env.SHOW)console.log(d.year,d.key,readingsFor(d,set).go?.[0],'|',v.map(x=>x?x+' '+t(x).slice(0,24):'-').join(' | '))}
console.log(n,'days',bad,'bad; no gospel hymn:',[...nogo].join('; ')||'none');`,c);
