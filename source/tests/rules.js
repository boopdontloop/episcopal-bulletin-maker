// Builds a bulletin for every covered date in several set-ups and checks the seasonal rules. node source/tests/rules.js
const fs=require('fs'),vm=require('vm'),path=require('path');const P=process.env.PAGE||path.join(__dirname,'../../page/');
const c=vm.createContext({console,fs,DIR:P,process});vm.runInContext(['data','calendar','bible','cross','book','music','design','offices','office','occasions','occasion','rite'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n')+`
for(const n in TEXT)if(n!=="nrsv")putText(n,JSON.parse(fs.readFileSync(DIR+'texts/'+n+'.json','utf8')));
const line=b=>b.t==='rows'?b.rows.map(r=>(r[0]?r[0]+': ':'')+r[1]).join('\\n'):b.t==='title'?'\\n## '+b.l+'   ['+b.r+']':b.t==='section'?'\\n==== '+b.x:b.t==='rubric'?'('+b.x+')':b.t==='people'?'**'+b.x+'**':b.x||JSON.stringify(b).slice(0,160);
if(process.env.DUMP){const [iso,rite]=process.env.DUMP.split(',');const s={...SAMPLE,date:iso,rite:rite||'2',form:rite==='1'?'whole':'III',trans:process.env.TRANS||'kjv',fullText:!process.env.SHORT,psalmFull:!process.env.SHORT,...JSON.parse(process.env.SET||'{}')},d=daysFor(iso).days[0];console.log(build(s,d).map(line).join('\\n'));console.log(check(s,d).map(x=>x.level+' '+x.x+' '+(x.ref||'')).join('\\n'));}
else{let bad=0,n=0;const seen=new Set,holy=['ash','maundy','goodfriday','vigil'];
for(let k=dn(2026,12,20);k<dn(2030,1,10);k++)for(const d of daysFor(toISO(k)).days)for(const o of [{},{track:'2',form:'VI',prayer:'C',post:'2',lord:'C',dismiss:'3',praise:'trisagion',reserved:true,strip:true},{form:'own',ownPrayers:'x\\n\\nPeople: y',prayer:'D',confess:false,praise:'kyrie',exsultet:true,leaderText:false,communion:false},{rite:'1',form:'whole'},{rite:'1',form:'I',prayer1:'II',conf1:'long',creed1:'cont',praise:'both',washing:false,reserved:true,baptism:true}]){
 n++;seen.add(d.key);const s={...SAMPLE,...o,date:toISO(k)},B=build(s,d),t=JSON.stringify(B),has=x=>t.includes(x),one=s.rite==='1',L=isLent(d),K=d.key,A=(c,m)=>{if(!c){bad++;if(bad<20)console.log(s.date,K,JSON.stringify(o),m)}};
 const GL=one?'Glory be to God on high':'Glory to God in the highest',body=B.filter(b=>b.t!=='song'&&b.t!=='list').map(b=>JSON.stringify(b)).join(' ');
 A(!/undefined|NaN|null/.test(t),'undefined');
 A(!(L&&/Alleluia/.test(body)),'alleluia in Lent');
 A(!(((L&&K!=='maundy')||d.season==='advent')&&has(GL)),'gloria barred');
 A(!(['christmas','easter'].includes(d.season)&&!has(GL)&&!has('Song of Praise')),'gloria required');
 A(has('Alleluia. Christ is risen.')===(d.season==='easter'),'easter acclamation');
 A(d.season!=='easter'||has('Thanks be to God. Alleluia, alleluia.'),'dismissal');
 if(K==='holysat')continue;
 A((K==='palm'&&s.palmShort)||(has('We believe in one God')||has('I believe in one God'))===!holy.includes(K),'creed');
 A(has(JSON.stringify((one?DAYS[K].trad:DAYS[K].collects)[0].replace('[this day]','this day')).slice(1,50)),'collect');
 const eat=K!=='goodfriday'&&(K!=='ash'||s.communion);
 {const i=B.findIndex(b=>b.l==='The Sermon');A(i>0&&/^Please be seated/.test(B[i+1].x),'seated for the sermon')}
 A(has('The Great Thanksgiving')===eat,'thanksgiving');A(K!=='goodfriday'||!has('The Dismissal')&&!has('The Blessing'),'good friday ending');
 A(K!=='ash'||!has('Prayers of the People')&&!has('Opening Acclamation')&&has('Litany of Penitence'),'ash');
 A(!one||(eat?has('It is meet and right so to do.'):true)&&(['palm','vigil'].includes(K)||!has('And also with you.')),'rite one replies');
 A(one||!has('And with thy spirit.'),'rite two replies');
 if(!one&&holy.includes(K)&&JSON.stringify(o)==='{}')A(!check({...s,times:[{time:'20:00',at:'0'}]},d).some(x=>x.level==='fix'&&!/loading|pasted|paste/i.test(x.x)),'fix: '+check(s,d).filter(x=>x.level==='fix').map(x=>x.x));
}
console.log(n,'bulletins',seen.size,'kinds of day',bad,'bad');}
`,c);
