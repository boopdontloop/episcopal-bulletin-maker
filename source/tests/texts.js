// Checks that every lesson and psalm in the calendar prints in full, in each built-in translation. node source/tests/texts.js
const fs=require('fs'),vm=require('vm'),path=require('path');const P=process.env.PAGE||path.join(__dirname,'../../page/');
const c=vm.createContext({console,fs,DIR:P,process});vm.runInContext(['data','calendar','bible','cross','book','music','design','offices','office','occasions','occasion','rite'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n')+`
for(const n in TEXT)if(n!=="nrsv")putText(n,JSON.parse(fs.readFileSync(DIR+'texts/'+n+'.json','utf8')));
{const L=new Set,PS=new Set;(function w(o,k){if(Array.isArray(o)){if(k==='t1'||k==='t2'){o[0].forEach(x=>L.add(x));o[1].forEach(x=>PS.add(x))}else(k==='ps'?PS:L)&&[].concat(o).forEach(x=>(k==='ps'?PS:L).add(x))}else for(const q in o)w(o[q],q)})(READINGS);
let bad=0;const no=(...a)=>{bad++;console.log(...a)};
for(const x of PS){if(!/^(Psalm|Cant)/.test(x)){L.add(x);continue}for(const g of[false,true]){const v=psalmVerses(x,g);if(!v||!v.length||v.some(y=>!y.head&&!y.x))no('PSALM',x)}}
for(const x of L)for(const b of['kjv','asv','web'])for(const g of[false,true]){const s={fullText:true,trans:b,longer:g},r=lessonText(s,x,'');if(!r.paras||r.paras.some(y=>!y.trim()||/undefined/.test(y)))no('LESSON',b,x);else{const t=r.paras.join(' ');if(!/[.?!)][’”]*$/.test(t)&&!/—$/.test(t))no('END',b,x,t.slice(-60));if(!/^[“‘(]*[A-Z]/.test(t))no('START',b,x,t.slice(0,50))}}
for(const x of VLESSONS){L.add(x[2]);if(!psalmVerses(x[3]))no('PSALM',x[3]);for(const b of['kjv','asv','web']){const r=lessonText({fullText:true,trans:b},x[2],'');if(!r.paras)no('VIGIL',b,x[2])}}
console.log(L.size,'lessons',PS.size,'psalms',bad,'bad');
if(process.env.SHOW)for(const x of [...L].filter(x=>x.includes('(')))console.log(x,' | ',readCite(x,false),' | ',readCite(x,true));
if(process.env.SHOW)for(const x of PS)if(/[(a-c]/.test(x.slice(6))&&/^Psalm/.test(x))console.log(x,'|',readCite(x,false),'|',readCite(x,true),'|',psalmVerses(x).slice(-1)[0].x);
if(process.env.SHOW)for(const [x,b,g] of [['Isaiah 58:1-9a (9b-12)','web',true],['Acts 2:14a, 22-32','kjv'],['2 Samuel 6:1-5, 12b-19','kjv'],['Genesis 1:1—2:4a','kjv'],['Job 1:1; 2:1-10','web'],['Isaiah 35:4-7a','web'],['Haggai 1:15b—2:9','asv']])console.log('\\n##',x,b,'\\n'+passage(x,b,g).map(y=>y.length>420?y.slice(0,200)+' ... '+y.slice(-200):y).join('\\n¶'));
}`,c);
