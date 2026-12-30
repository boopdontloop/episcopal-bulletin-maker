// Runs the real program with the folder and question windows answered by the test
const { app, dialog, shell, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), L = '/tmp/w/ft.log', log = x => fs.appendFileSync(L, x + '\n');
shell.openPath = async p => { log('OPEN ' + p); return ''; }; let pick = '', ans = 0; dialog.showOpenDialog = async (w, o) => { log('ask in ' + o.defaultPath); return { filePaths: pick ? [pick] : [] }; }; dialog.showMessageBox = async (w, o) => { log('Q ' + o.message); return { response: ans }; };
let at = ''; dialog.showSaveDialog = async (w, o) => { log('SAVE AS ' + o.defaultPath); at = o.defaultPath; return { filePath: at }; };
require(process.env.APP + '/main.js'); const W = t => new Promise(r => setTimeout(r, t)), tree = d => { const o = []; const f = p => { for (const x of fs.readdirSync(p, { withFileTypes: true })) x.isDirectory() ? f(p + '/' + x.name) : o.push(path.relative(d, p + '/' + x.name)); }; if (fs.existsSync(d)) f(d); return o.sort().join(', '); };
const R = '/tmp/w/fd/', step = process.env.STEP;
app.whenReady().then(async () => { await W(3000); const w = BrowserWindow.getAllWindows()[0], js = s => w.webContents.executeJavaScript(s), st = async n => log(`${n}: ${await js("document.querySelector('#where').innerText.replace(/\\n+/g,' ')+' || '+document.querySelector('#saved').innerText.replace(/\\n+/g,' ')+' || msg: '+document.querySelector('#msg').textContent+' || logo '+(document.querySelector('.cover .logo')?.naturalWidth)")}`);
  const click = async s => { await js(`document.querySelector('${s}').click()`); await W(1100); };
  await st('start');
  if (step === '1') {
    log('docs: ' + tree(R + 'docs')); log('old kept: ' + tree(R + 'data/My bulletins'));
    await click('[data-open]'); await st('opened old'); await click('#folder'); await click('[data-file=pages]'); await W(2500); log('docs: ' + tree(R + 'docs'));
    pick = ''; await click('[data-folder=""]'); await st('cancelled');
    pick = R + 'other'; ans = 2; await click('[data-folder=""]'); await st('cancel at question');
    ans = 0; await click('[data-folder=""]'); await st('moved'); log('other: ' + tree(R + 'other')); log('docs: ' + tree(R + 'docs'));
    await click('#save'); await js("document.querySelector('[data-go=saved]').click()"); await W(400); fs.writeFileSync('/tmp/tt/r14/where.png', (await w.webContents.capturePage()).toPNG());
    pick = '/proc/nope'; await click('[data-folder=""]'); await st('bad folder');
  }
  if (step === '2') { await click('#folder'); await click('#save'); await st('after save'); log('exists again? ' + fs.existsSync(R + 'other')); ans = 0; await click('[data-folder=usual]'); await st('back to documents'); log('docs: ' + tree(R + 'docs')); }
  if (step === '3') { ans = 1; pick = R + 'third'; await click('[data-open]'); await click('[data-folder=""]'); await st('left'); log('third: ' + tree(R + 'third')); log('docs: ' + tree(R + 'docs')); }
  app.exit(); });
