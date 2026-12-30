// Morning and Evening Prayer on every covered date, in each rite, and Enriching Our Worship at the Eucharist.
// node source/tests/offices.js   PART=0/4 runs a quarter of the weeks   EOW=<file of parsed texts> adds the Enriching Our Worship checks (its texts are never kept with the project)
const fs=require('fs'),vm=require('vm'),path=require('path');const P=process.env.PAGE||path.join(__dirname,'../../page/');
const c=vm.createContext({console,fs,DIR:P,process});vm.runInContext(['data','calendar','bible','cross','book','music','design','offices','office','occasions','occasion','rite'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n')+`
for(const f of fs.readdirSync(DIR+'texts'))if(f!=='nrsv.json')putText(f.slice(0,-5),JSON.parse(fs.readFileSync(DIR+'texts/'+f,'utf8')));
const EOWT=process.env.EOW?JSON.parse(fs.readFileSync(process.env.EOW)):null;
const line=b=>b.t==='rows'?b.rows.map(r=>(r[0]?r[0]+': ':'')+r[1]).join('\\n'):b.t==='title'?'\\n## '+b.l+'   ['+b.r+']':b.t==='section'?'\\n==== '+b.x:b.t==='rubric'?'('+b.x+')':b.t==='people'?'**'+b.x+'**':b.t==='verses'?b.items.map(v=>(v.b?'**':'')+v.x).join('\\n'):b.x||JSON.stringify(b).slice(0,200);
if(process.env.DUMP){const [iso,rite,service]=process.env.DUMP.split(',');TEXT.eow=EOWT;const s={...SAMPLE,date:iso,rite,service,form:'III',...JSON.parse(process.env.SET||'{}')},d=daysFor(iso).days[0];console.log(build(s,d).map(line).join('\\n'));console.log(check(s,d).map(x=>x.level+' '+x.x+' '+(x.ref||'')).join('\\n'));}
else{let bad=0,n=0;const alt={ofRead:'fg',ofSermon:'collects',ofSuff:'B',confess:false,ofChrys:true,ofThanks:false,ofGrace:'2',ofMission:'2',ofCollect:'Peace',ofInv:'jubilate',ofBid:true,newsAt:'offertory',lord:'C'};
const PART=(process.env.PART||'0/1').split('/');for(let k=dn(2026,12,20);k<dn(2030,1,10);k++)if(Math.floor(k/7)%PART[1]==PART[0])for(const d of daysFor(toISO(k)).days)for(const service of ['mp','ep','eucharist'])for(const rite of EOWT?['1','2','e']:['1','2'])for(const o of service==='eucharist'?[1,2,3].map(p=>({prayerE:''+p,ewFull:p!==2,ewProper:p===1&&k%2===0&&!!DAYS[d.key].preface,ewCollect:''+(k%11),ewFraction:''+(k%5),ewBless:''+(k%6)})):[{},alt,{ofRead:'fs',ofSermon:'none',ofSuff:'E',ofGrace:'E',ofInv:'psalm63'}]){
 if(service==='eucharist'&&rite!=='e')continue;TEXT.eow=rite==='e'?EOWT:null;
 n++;const s={...SAMPLE,...o,date:toISO(k),rite,service},B=build(s,d),t=JSON.stringify(B),has=x=>t.includes(x),L=isLent(d),off=officeOf(s,d),A=(c,m)=>{if(!c){bad++;if(bad<20)console.log(s.date,d.key,service,rite,JSON.stringify(o).slice(0,60),m)}};
 const body=B.filter(b=>b.t!=='song'&&b.t!=='list').map(b=>JSON.stringify(b)).join(' ');
 A(!/undefined|NaN|null|_{3}|\\[object/.test(t),'undefined or blank: '+(t.match(/.{30}(undefined|NaN|null|_{3}).{20}/)||[])[0]);A(!(L&&/Alleluia/.test(body)),'alleluia in Lent');A(!/[^ ]\\[Alleluia|\\[Alleluia/.test(t),'bracket');
 const ck=check(s,d);A(!/undefined|NaN/.test(JSON.stringify(ck)),'checks');A(!ck.some(x=>x.level==='fix'&&!/The Vigil is kept/.test(x.x)),'fix: '+ck.filter(x=>x.level==='fix').map(x=>x.x));
 if(d.key==='vigil'){A(!off&&has('Exsultet'),'vigil');continue;}
 if(off){
  A(!/Great Thanksgiving|Nicene|Holy Communion|The Peace|Sanctus|Celebrant/.test(t),'eucharist words: '+(t.match(/.{30}(Great Thanksgiving|Nicene|Holy Communion|The Peace|Sanctus|Celebrant).{20}/)||[])[0]);
  const cn=B.filter(b=>b.t==='title').map(b=>b.l),r=canticlesOf(s,d);A(has('The Apostles’ Creed')&&cn.includes('The Lord’s Prayer')&&cn.includes('Suffrages')&&cn.includes('The Dismissal'),'parts');
  A(cn.filter(x=>x==='The Canticle').length===2+(/^Cant/.test(chosenReadings(s,d).psalm)?1:0)+(/^(Psalm|Cant)/.test(chosenReadings(s,d).psalm)?0:1),'canticles '+cn.join('|'));A(r[0]!==r[1],'same canticle twice');
  A((cn.includes('The Sermon'))===(o.ofSermon!=='none'),'sermon');A(L||has('"Alleluia."'),'alleluia');A(rite==='1'||!/\\bthy Holy Ghost|with thy spirit/.test(t),'rite');A((d.season==='easter'||d.key==='pentecost')===has('Let us bless the Lord. Alleluia'),'easter dismissal');
 }else if(rite==='e'){A(L||!has('Christ is risen indeed')||d.season==='easter','acclaim');if(!['goodfriday'].includes(d.key)){A(has('Eucharistic Prayer '+o.prayerE+', EOW'),'prayer');A(has('The Sermon'),'sermon');}}
}
console.log(n,'services',bad,'bad');}
`,c);
