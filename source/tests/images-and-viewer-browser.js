const pp=require('puppeteer-core'),fs=require('fs'),http=require('http'),path=require('path');
const P=require('path').join(__dirname,'../../page/');
const lib={'pdf-lib.min.js':'/tmp/np/x-pdf-lib-1.17.1.tgz/package/dist/pdf-lib.min.js','fontkit.umd.min.js':'/tmp/np/x-pdf-lib-fontkit-1.1.1.tgz/package/dist/fontkit.umd.min.js','index.umd.js':'/tmp/np/x-docx-8.5.0.tgz/package/build/index.umd.js'};
const srv=http.createServer((q,r)=>{const f=P+decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.json':'application/json'}[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8123);
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+(e.stack||'').slice(0,300)));pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await pg.setRequestInterception(true);pg.on('request',r=>{const u=r.url(),n=u.split('/').pop();if(u.startsWith('http://localhost'))return r.continue();if(lib[n])return r.respond({status:200,contentType:'text/javascript',body:fs.readFileSync(lib[n])});r.abort()});
await pg.exposeFunction('_save',(n,b64)=>fs.writeFileSync('/tmp/tt/r16/out-'+n,Buffer.from(b64,'base64')));
await pg.evaluateOnNewDocument(()=>{const store={};let cb;const emit=()=>cb&&cb({docs:Object.entries(store).map(([id,v])=>({id,data:()=>v}))});
 window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{const u=new Uint8Array(await data.arrayBuffer());let s='';for(let i=0;i<u.length;i+=9000)s+=String.fromCharCode(...u.subarray(i,i+9000));await _save(filename,btoa(s))}}:n==='user'?{id:async()=>'u1'}:n==='db'?{collection:()=>({doc:id=>({set:async v=>{store[id]=JSON.parse(JSON.stringify(v));emit()},delete:async()=>{delete store[id];emit()}}),onSnapshot:f=>{cb=f;emit()}})}:n==='assets'?{upload:async b=>{const id='pic'+(window._n=(window._n||0)+1);return{id,url:URL.createObjectURL(b),sizeBytes:b.size,contentType:b.type}}}:null}});
const shot=async(n,w,h,full)=>{await pg.setViewport({width:w,height:h,deviceScaleFactor:1});await new Promise(r=>setTimeout(r,250));await pg.screenshot({path:'/tmp/tt/'+n+'.png',fullPage:!!full})};

await pg.goto('http://localhost:8123/',{waitUntil:'load'});const W=n=>new Promise(r=>setTimeout(r,n));await W(700);
const C2=n=>pg.screenshot({path:'/tmp/tt/r16/'+n+'.png'});const set=async(id,v,t)=>{await pg.evaluate((id,v)=>{const e=document.getElementById(id);if(!e)throw Error('missing '+id);if(e.type==='checkbox'){e.checked=v;e.dispatchEvent(new Event('input',{bubbles:true}))}else{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}},id,v);await W(t||450)};
const click=async(sel,t)=>{await pg.evaluate(sel=>{const e=document.querySelector(sel);if(!e)throw Error('missing '+sel);e.click()},sel);await W(t||400)};
const txt=sel=>pg.$eval(sel,e=>e.innerText.replace(/\s+/g,' '));const open=async id=>pg.evaluate(id=>{document.getElementById(id).open=true},id);
const over=()=>pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const log=(...a)=>console.log(...a);


const hol=await pg.$$eval('#holyday option',o=>o.map(x=>[x.value,x.textContent]));const V=n=>hol.find(x=>x[1].startsWith(n))[0];
await set('trans','kjv',800);
const save=async k=>{await click(`[data-file="${k}"]`,k==='word'?2000:2600);log(k,await txt('#msg'))};

const C=async n=>{await pg.setViewport({width:1200,height:1000});await W(300);await (await pg.$('.cover')).screenshot({path:'/tmp/tt/r16/'+n+'.png'})};



const cur=()=>pg.evaluate(()=>[document.querySelector('#quick [aria-current]')?.textContent,scrollY,document.activeElement.textContent.slice(0,22),document.body.dataset.view].join(' / '));


await pg.setViewport({width:1280,height:800});await set('date','2027-12-26',800);
const up=async(id,f)=>{const h=await pg.$(`[data-pic="${id}"]`);await h.uploadFile('/tmp/tt/r16/'+f);await W(900)};
const box=sel=>pg.$eval(sel,e=>{const b=e.getBoundingClientRect();return[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)].join(',')});
await C2('a-top');
await pg.evaluate(()=>scrollTo(0,2500));await W(300);log('panel after scroll',await box('#edit'),'bar',await box('#bar'));
await pg.click('[data-go=news]');await W(300);log('goto news: scrollY',await pg.evaluate(()=>scrollY),'panel',await pg.$eval('#edit',e=>e.scrollTop),await cur());await C2('b-panel');
await pg.click('#pin');await W(300);log('unstuck bar',await box('#bar'),'panel',await box('#edit'));await C2('c-unstuck');
await pg.evaluate(()=>scrollTo(0,0));await W(200);await pg.click('#pin');await pg.evaluate(()=>scrollTo(0,2500));await W(200);await pg.click('#side');await W(400);await C2('d-hidden');log('hidden',await box('#paper'),await cur());
await pg.click('[data-go=news]');await W(400);log('shown again',await box('#edit'),await cur());
await up('newspic-0','coffee.png');await pg.click('[data-edpic="newspic-0|0"]');await W(500);await C2('e-edit');
const grip=async(h,dx,dy)=>{const b=await (await pg.$(`[data-h="${h}"]`)).boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x+dx/2,y+dy/2);await pg.mouse.move(x+dx,y+dy);await pg.mouse.up();await W(150);log(h,await pg.evaluate(()=>['w','h','a','l','r','t','b'].map(k=>k+'='+document.getElementById('pe-'+k+'-n').textContent).join(' ')))};
await grip('se',-20,-15);await grip('e',30,0);await grip('turn',30,8);await C2('f-turned');
await pg.click('[data-pemode=crop]');await W(200);await grip('w',60,0);await grip('s',0,-30);await C2('g-crop');await pg.click('[data-pemode=size]');await W(100);await C2('h-after');
await pg.click('[data-pe=use]');await W(900);log('news size',await pg.$eval('#np-0-size',e=>e.selectedOptions[0].text),await pg.evaluate(()=>JSON.parse(localStorage['bulletin-tec-1']).newsPics));
await pg.click('[data-edpic="newspic-0|0"]');await W(500);log('reopen',await pg.evaluate(()=>['w','h','a','l','b'].map(k=>k+'='+document.getElementById('pe-'+k+'-n').textContent).join(' ')));await pg.click('[data-pe=cancel]');await W(200);
await pg.evaluate(()=>{document.getElementById('part-service').open=true});await set('head','both');await up('logoImg','coffee.png');await pg.click('[data-edpic="logoImg|0"]');await W(400);log('logo start',await pg.$eval('#pe-w-n',e=>e.textContent));await set('pe-w','70');await pg.click('[data-pe=right]');await W(100);await pg.click('[data-pe=use]');await W(700);
await pg.click('[data-go=print]');await W(300);await pg.click('#fold');await W(3000);await C2('i-cover');log(await txt('#fv-where'),'|',await txt('#fv-note'));
await pg.click('#fv-next');await W(330);await C2('j-turning');await W(1000);await C2('k-open');log(await txt('#fv-where'));
for(let i=0;i<30;i++){if(await pg.$eval('#fv-next',e=>e.disabled))break;await pg.click('#fv-next');await W(780)}log(await txt('#fv-where'));await W(400);await C2('l-back');
await pg.click('[data-how=sheets]');await W(1500);await C2('m-sheets');for(const k of ['fold18','fold17']){await pg.select('#fv-kind',k);await W(3000);log(k,await txt('#fv-note'),await pg.$eval('#fv-msg',e=>e.hidden))}
await pg.click('#fv-save');await W(3500);log(await txt('#msg'));await save('booklet');await save('word');
await pg.setViewport({width:390,height:844});await W(400);log('overflow',await over());await pg.click('[data-tab=see]');await W(300);await pg.click('[data-tab=files]');await W(300);await pg.click('#fold');await W(2500);await pg.click('[data-how=book]');await pg.click('#fv-next');await W(1200);await C2('n-phone');log('phone dialog',await pg.$eval('#foldview',e=>e.scrollWidth-e.clientWidth));await pg.click('#fv-close');
await pg.click('[data-tab=edit]');await W(200);await pg.click('[data-edpic="logoImg|0"]').catch(e=>log(e.message));await W(400);await C2('o-phone');
log('errors',errs.filter(x=>!/ERR_FAILED/.test(x)));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
