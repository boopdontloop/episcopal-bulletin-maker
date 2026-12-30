const pp=require('puppeteer-core'),fs=require('fs'),http=require('http'),path=require('path');
const P=require('path').join(__dirname,'../../page/');
const lib={'pdf-lib.min.js':'/tmp/np/x-pdf-lib-1.17.1.tgz/package/dist/pdf-lib.min.js','fontkit.umd.min.js':'/tmp/np/x-pdf-lib-fontkit-1.1.1.tgz/package/dist/fontkit.umd.min.js','pdf.min.js':'/tmp/tt/r17/pdf.min.js','pdf.worker.min.js':'/tmp/tt/r17/pdf.worker.min.js','index.umd.js':'/tmp/np/x-docx-8.5.0.tgz/package/build/index.umd.js'};
const srv=http.createServer((q,r)=>{const f=P+decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.json':'application/json'}[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8123);
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+(e.stack||'').slice(0,300)));pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await pg.setRequestInterception(true);pg.on('request',r=>{const u=r.url(),n=u.split('/').pop();if(u.startsWith('http://localhost'))return r.continue();if(lib[n])return r.respond({status:200,contentType:'text/javascript',body:fs.readFileSync(lib[n])});r.abort()});
await pg.exposeFunction('_save',(n,b64)=>fs.writeFileSync('/tmp/tt/r17/out-'+n,Buffer.from(b64,'base64')));
await pg.evaluateOnNewDocument(()=>{const store={};let cb;const emit=()=>cb&&cb({docs:Object.entries(store).map(([id,v])=>({id,data:()=>v}))});
 window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{const u=new Uint8Array(await data.arrayBuffer());let s='';for(let i=0;i<u.length;i+=9000)s+=String.fromCharCode(...u.subarray(i,i+9000));await _save(filename,btoa(s))}}:n==='user'?{id:async()=>'u1'}:n==='db'?{collection:()=>({doc:id=>({set:async v=>{store[id]=JSON.parse(JSON.stringify(v));emit()},delete:async()=>{delete store[id];emit()}}),onSnapshot:f=>{cb=f;emit()}})}:n==='assets'?{upload:async b=>{const id='pic'+(window._n=(window._n||0)+1);return{id,url:URL.createObjectURL(b),sizeBytes:b.size,contentType:b.type}}}:null}});
const shot=async(n,w,h,full)=>{await pg.setViewport({width:w,height:h,deviceScaleFactor:1});await new Promise(r=>setTimeout(r,250));await pg.screenshot({path:'/tmp/tt/'+n+'.png',fullPage:!!full})};

await pg.goto('http://localhost:8123/',{waitUntil:'load'});const W=n=>new Promise(r=>setTimeout(r,n));await W(700);
const C2=n=>pg.screenshot({path:'/tmp/tt/r17/'+n+'.png'});const set=async(id,v,t)=>{await pg.evaluate((id,v)=>{const e=document.getElementById(id);if(!e)throw Error('missing '+id);if(e.type==='checkbox'){e.checked=v;e.dispatchEvent(new Event('input',{bubbles:true}))}else{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}},id,v);await W(t||450)};
const click=async(sel,t)=>{await pg.evaluate(sel=>{const e=document.querySelector(sel);if(!e)throw Error('missing '+sel);e.click()},sel);await W(t||400)};
const txt=sel=>pg.$eval(sel,e=>e.innerText.replace(/\s+/g,' '));const open=async id=>pg.evaluate(id=>{document.getElementById(id).open=true},id);
const over=()=>pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const log=(...a)=>console.log(...a);


const hol=await pg.$$eval('#holyday option',o=>o.map(x=>[x.value,x.textContent]));const V=n=>hol.find(x=>x[1].startsWith(n))[0];
await set('trans','kjv',800);
const save=async k=>{await click(`[data-file="${k}"]`,k==='word'?2000:2600);log(k,await txt('#msg'))};

const C=async n=>{await pg.setViewport({width:1200,height:1000});await W(300);await (await pg.$('.cover')).screenshot({path:'/tmp/tt/r17/'+n+'.png'})};



const cur=()=>pg.evaluate(()=>[document.querySelector('#quick [aria-current]')?.textContent,scrollY,document.activeElement.textContent.slice(0,22),document.body.dataset.view].join(' / '));


await pg.setViewport({width:1280,height:900});await set('date','2028-02-06',800);await set('trans','nrsv',900);await pg.click('[data-go=readings]');await W(300);await C2('a');
const reads=()=>pg.evaluate(()=>[...document.querySelectorAll('#paper h4')].filter(e=>/Lesson|Gospel/.test(e.textContent)).map(e=>e.textContent+' :: '+e.nextElementSibling.textContent.slice(0,60)));
log('before',await reads());
const opn=async f=>{const h=await pg.$('#ownpdf');const t=Date.now();await h.uploadFile(f);let last='';while(Date.now()-t<90000){await W(100);const x=await pg.evaluate(()=>[document.getElementById('owntell')?.textContent,!!document.querySelector('[data-forget]'),document.getElementById('owntell')?.className]);if(x[0]!==last&&/50|could|does/.test(x[0]||''))log(' ',x[0]);last=x[0];if(x[1]||x[2]==='bad')break}log('took',Date.now()-t,await txt('#note').catch(()=>''))};
await opn('/tmp/tt/r16/out-bulletin-2027-12-26-booklet.pdf');
await opn('/mnt/user-data/uploads/d0e6635f-New_Revised_Standard_Version_Bible.pdf');await W(900);log('after',await reads());await C2('b');
log('fix',await pg.evaluate(()=>[...document.querySelectorAll('#checks .fix')].map(e=>e.textContent)));
await save('booklet');await save('word');
await set('find-first','still small voice',900);log((await pg.$eval('#found-first',e=>e.innerText)).slice(0,150));await set('find-first','Micah 6:6-8',900);log((await pg.$eval('#found-first',e=>e.innerText)).slice(0,160));await click('[data-use]',900);log(await reads());
await click('[data-go=saved]');await click('#save',500);
await pg.reload({waitUntil:'load'});await W(2500);log('reloaded',await reads());log('in saved state?',await pg.evaluate(()=>/shall I come before/.test(JSON.stringify(localStorage))));
await set('date','2028-04-16',900);log('easter',await reads());await set('date','2028-04-09',900);log('palm',await reads());
await pg.evaluate(()=>{document.getElementById('part-readings').open=true});await click('[data-forget]',900);log('removed',await reads());await pg.reload({waitUntil:'load'});await W(1500);log('still removed',(await reads())[0]);
await pg.setViewport({width:390,height:844});await W(300);log('overflow',await over());
log('errors',errs.filter(x=>!/ERR_FAILED/.test(x)));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
