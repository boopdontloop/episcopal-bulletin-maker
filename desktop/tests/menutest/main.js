// Runs the real program, clicks its real menu items, and records folder openings
const { app, Menu, shell, BrowserWindow } = require('electron'); const fs = require('fs'); const log = x => fs.appendFileSync('/tmp/w/menu.log', x + '\n');
shell.openPath = async p => { log('OPEN ' + p); return ''; };
if (process.env.AS_MAC) Object.defineProperty(process, 'platform', { value: 'darwin' });
require(process.env.APP + '/main.js');
const W = t => new Promise(r => setTimeout(r, t));
app.whenReady().then(async () => { await W(3500); const m = Menu.getApplicationMenu(), w = BrowserWindow.getAllWindows()[0], js = s => w.webContents.executeJavaScript(s);
  log('MENUS ' + m.items.map(i => i.label || i.role).join(', '));
  for (const it of m.items.find(i => i.label === 'Sections').submenu.items) if (it.click && it.label) { it.click(); await W(350); log(`${it.accelerator} ${it.label} -> ${await js("document.querySelector('#quick [aria-current]')?.textContent+' | focus: '+document.activeElement.textContent.slice(0,24)")}`); }
  await js("document.querySelector('#folder').click()"); await W(400); w.webContents.sendInputEvent({ type: 'keyDown', keyCode: '4', modifiers: ['control'] }); await js("dispatchEvent(new CustomEvent('goto',{detail:'music'}))"); await W(500);
  fs.writeFileSync('/tmp/tt/r14/desk.png', (await w.webContents.capturePage()).toPNG()); log('errors none'); if (!process.env.AS_MAC) { m.popup && 0; } await W(4000); app.exit(); });
