// Presses and changes every control on the page at random and looks for errors. SEED=1 SECS=40 PORT=8131 node random-browser.js
// Needs puppeteer-core and Chrome. LIBS is a folder with pdf-lib.min.js, fontkit.umd.min.js and index.umd.js. EOW is a parsed copy of the book (kept out of the project).
const pp=require(process.env.PPTR||'puppeteer-core'),fs=require('fs'),http=require('http'),path=require('path');const P=process.env.PAGE,E=process.env,port=+E.PORT||8131;
const types={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=P+decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(port);
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),pg=await b.newPage(),errs=new Map(),bad=m=>errs.set(m,(errs.get(m)||0)+1);
pg.on('pageerror',e=>bad(e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' ')));pg.on('dialog',d=>d.dismiss());
await pg.setRequestInterception(true);pg.on('request',r=>r.url().startsWith('http://localhost')||r.url().startsWith('blob')||r.url().startsWith('data')?r.continue():r.abort());
await pg.setViewport({width:+E.WIDE||1280,height:900});await pg.goto('http://localhost:'+port+'/',{waitUntil:'load'});await new Promise(r=>setTimeout(r,1500));
const eow=E.EOW?JSON.parse(fs.readFileSync(E.EOW)):null;
const out=await pg.evaluate(async(seed,secs,eow)=>{
 let s=seed*7919;const R=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*n)},W=t=>new Promise(r=>setTimeout(r,t)),log=[],found=new Map(),add=(k,h)=>{if(!found.has(k))found.set(k,h)};if(eow)TEXT.eow=eow;
 document.querySelectorAll('details').forEach(d=>d.open=true);const end=Date.now()+secs*1000;let n=0,slow=0;const words=['Psalm 23','John 3:16','bread','x','<b>A & B</b>','390','2028-02-29','“quote” é ß 日','People: yes\n\nmore','Isaiah 6:1-8','   ','0'];
 while(Date.now()<end){n++;const c=[...document.querySelectorAll('#fields input:not([type=file]),#fields select,#fields textarea,#fields button,#ink,#hue')].filter(x=>!x.disabled&&!x.matches('[data-noeow]'));const e=c[R(c.length)];let what=(e.id||JSON.stringify(e.dataset))+'=';const t0=performance.now();
  if(e.tagName==='BUTTON'){e.click()}else if(e.tagName==='SELECT'){e.selectedIndex=R(e.options.length);what+=e.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else if(e.type==='checkbox'){e.click()}else if(e.type==='date'){const d=new Date(Date.UTC(2026,11,20)+R(1115)*864e5);e.value=R(25)?d.toISOString().slice(0,10):'';what+=e.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else if(e.type==='time'){e.value=['08:00','','19:30'][R(3)];e.dispatchEvent(new Event('input',{bubbles:true}))}else{e.focus();e.value=words[R(words.length)];what+=e.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
  log.push(what);if(log.length>12)log.shift();const ms=performance.now()-t0;if(ms>slow)slow=ms;if(ms>250)add('slow step '+what.split('=')[0],Math.round(ms));await W(R(4)?25:190);
  if(n%4===0){await W(170);const t=document.getElementById('paper').textContent+document.getElementById('checks').textContent+document.getElementById('fields').textContent;const m=t.match(/.{0,40}(undefined|NaN|\[object|null\b|_{4}).{0,30}/);if(m)add('text: '+m[0],log.join(' > '));if(document.querySelector('#paper b b,#checks b b'))add('html got in',log.join(' > '));}
 }
 return {n,slow:Math.round(slow),found:[...found]};
},+E.SEED||1,+E.SECS||40,eow);
console.log('seed',E.SEED,out.n,'steps, slowest',out.slow,'ms',JSON.stringify(out.found).slice(0,1500));for(const[m,n]of errs)console.log('  ERROR x'+n,m.slice(0,400));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
