const { app, dialog, shell, BrowserWindow } = require('electron'); if (process.env.AS_MAC) Object.defineProperty(process, 'platform', { value: 'darwin' });
shell.openPath = async () => ''; dialog.showSaveDialog = async (w, o) => ({ filePath: process.env.OUT + '/x-' + require('path').basename(o.defaultPath) }); require(process.env.APP + '/main.js');
const W = t => new Promise(r => setTimeout(r, t)), T = process.env.AS_MAC ? 'mac' : 'win';
app.whenReady().then(async () => { await W(2500); const w = BrowserWindow.getAllWindows()[0], js = s => w.webContents.executeJavaScript(s); w.webContents.on('console-message', (e, l, m) => l > 2 && console.log(T, 'ERR', m));
  const set = async (id, v) => { await js(`(()=>{const e=document.getElementById('${id}');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`); await W(700); }, H = () => js("[...document.querySelectorAll('#paper h4')].filter(e=>/First Lesson|Creed|Great|Opening/.test(e.textContent)).map(e=>e.textContent+' :: '+e.nextElementSibling.textContent.slice(0,30)).join(' | ')");
  if (process.env.RUN === '1') { await set('date', '2028-02-06'); await set('trans', 'nrsv'); console.log(T, 'pdf box:', await js("!!document.getElementById('ownpdf')"), 'paste:', await js("!!document.getElementById('lpaste')"));
    await js("document.querySelector('[data-site]').click()"); await W(1500); console.log(T, await H(), await js("document.querySelector('#msg').textContent"));
    await set('date', '2028-02-13'); await js("document.querySelector('[data-site]').click()"); await W(1200); console.log(T, 'no page:', await js("document.querySelector('#sitetell').textContent")); await set('date', '2028-02-06');
    await js("document.querySelector('[data-site]').click()"); await W(1200); await set('service', 'mp'); await set('rite', 'e'); await js("document.querySelector('[data-eow]').click()"); await W(5000); console.log(T, await H());
    await js("document.querySelector('[data-file=booklet]').click()"); await W(3500); console.log(T, await js("document.querySelector('#msg').textContent")); require('fs').writeFileSync('/tmp/w/st/' + T + '.png', (await w.webContents.capturePage()).toPNG());
    console.log(T, 'refused:', await js("desk.lectionary('https://example.com/Year/a/b.html').then(()=>'NO',()=>'yes')")); }
  else console.log(T, 'again', await H()); app.quit(); });
