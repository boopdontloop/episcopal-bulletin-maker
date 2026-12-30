// Drives the real program: node etest.js <port>; run twice against the same data folder to check that things are kept
const pp=require('/tmp/tt/node_modules/puppeteer-core'),fs=require('fs');const W=t=>new Promise(r=>setTimeout(r,t));
(async()=>{let b;for(let i=0;i<60&&!b;i++){b=await pp.connect({browserURL:'http://127.0.0.1:'+process.argv[2],defaultViewport:null}).catch(()=>null);if(!b)await W(500)}
const pg=(await b.pages()).find(p=>p.url().startsWith('app://'));const errs=[],ext=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>['error','warn'].includes(m.type())&&errs.push(m.text()));pg.on('request',r=>/^https?:/.test(r.url())&&ext.push(r.url()));
await pg.reload();await W(2500);const q=(s)=>pg.$eval(s,e=>e.textContent);
console.log('start',await q('#dayname'),'| saved:',await q('#saved'),'| church',await pg.$eval('#church',e=>e.value),'| ua',(await pg.evaluate(()=>navigator.userAgent)).match(/\((.*?)\)/)[1]);
const set=async(id,v)=>{await pg.evaluate((id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},id,v);await W(700)};
if(process.argv[3]==='first'){
await set('church','Saint Test’s Church');await set('date','2027-12-19');await set('head','logo');
const f=await pg.$('[data-pic="logoImg"]');if(process.argv[4]){await f.uploadFile(process.argv[4]);await W(1500)}else{await pg.evaluate(async()=>{const c=document.createElement('canvas');c.width=400;c.height=160;const g=c.getContext('2d');g.fillStyle='#247';g.fillRect(0,0,400,160);const b=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([b],'l.png',{type:'image/png'}));const e=document.querySelector('[data-pic="logoImg"]');e.files=d.files;e.dispatchEvent(new Event('change',{bubbles:true}))});await W(1500)}
await set('find-first','Isaiah 40:1-5');console.log('search',(await pg.evaluate(()=>document.querySelector('.drop:not(:empty)')?.textContent||'')).slice(0,90));
await pg.evaluate(()=>document.querySelector('#save').click());await W(900);console.log(await q('#msg'),'|',await q('#saved'));
await pg.focus('#church');await pg.keyboard.press('Enter');await W(400);
for(const k of ['booklet','pages','fold17','word']){await pg.click(`[data-file="${k}"]`);for(let i=0;i<60;i++){await W(400);if(!/Making/.test(await q('#msg')))break}console.log(k,await q('#msg'))}
}
console.log('logo shown',await pg.evaluate(()=>{const i=document.querySelector('.cover .logo');return i&&i.naturalWidth+' '+i.src.slice(0,30)}),'fonts',await pg.evaluate(()=>['700 20px "Libre Caslon Text"','16px "Source Sans 3"','16px "Garamond Print"'].map(f=>document.fonts.check(f)).join()));
fs.writeFileSync('/tmp/tt/app-'+(process.argv[3]||'x')+'.png',await pg.screenshot());console.log('errors',errs,'outside requests',ext);await b.disconnect()})().catch(e=>{console.error(e);process.exit(1)});
