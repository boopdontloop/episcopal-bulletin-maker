const fs=require('fs'),vm=require('vm');const P='/mnt/project-files/bulletin-generator/page/';const c=vm.createContext({console});
vm.runInContext(['data','calendar','rite'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n'),c);
const R=JSON.parse(vm.runInContext('JSON.stringify(READINGS)',c));const ps=new Set,rd=new Set;
const add=(s,x)=>[].concat(x).forEach(y=>y&&s.add(y));
(function w(o,k){if(Array.isArray(o)){if((k==='t1'||k==='t2')){add(rd,o[0]);add(ps,o[1])}else add(k==='ps'?ps:rd,o)}else if(o&&typeof o==='object')for(const q in o)w(o[q],q)})(R);
fs.writeFileSync('/tmp/w/cites.json',JSON.stringify({ps:[...ps],rd:[...rd]}));
console.log(ps.size,rd.size);console.log([...ps].join(' | '));console.log([...rd].filter(x=>!/^([1-3] )?[A-Z][a-z]+ \d+:\d+-\d+$/.test(x)).join(' | '));
