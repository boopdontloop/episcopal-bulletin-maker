const fs=require('fs'),vm=require('vm');const P='/mnt/project-files/bulletin-generator/page/';
const c=vm.createContext({console});vm.runInContext(fs.readFileSync(P+'data.js','utf8')+fs.readFileSync(P+'calendar.js','utf8')+`
let miss=0,cnt=0;const seen={};
for(let n=dn(2024,1,7);n<dn(2061,1,1);n++){const r=daysFor(toISO(n));if(weekday(n)===0&&!r.days.length)console.log('NONE',toISO(n));
 for(const d of r.days){cnt++;seen[d.key]=(seen[d.key]||0)+1;if(!DAYS[d.key]||!readingsFor(d,1)||/undefined/.test(d.title)){miss++;console.log(toISO(n),d)}
  if(d.proper){const [,m,dd]=[0,...{3:[5,25],4:[6,1],5:[6,8],10:[7,13],17:[8,31],29:[11,23]}[d.proper]||[0,0]];if(m&&Math.abs(n-dn(+toISO(n).slice(0,4),m,dd))>3)console.log('PROPER off',toISO(n),d.proper)}}}
console.log(cnt,'services',miss,'missing',Object.keys(seen).length,'keys; unused',Object.keys(DAYS).filter(k=>!seen[k]));
for(let n=dn(2026,12,20);n<dn(2028,1,8);n++)for(const d of daysFor(toISO(n)).days)console.log(toISO(n),d.year,d.key,d.title);`,c);
