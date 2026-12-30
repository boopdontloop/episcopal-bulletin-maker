// The desktop shell. It serves the page from inside the program, and keeps bulletins and pictures in the program's own data folder.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, shell } = require('electron');
const fs = require('fs/promises'), path = require('path'), { pathToFileURL } = require('url');
const PAGE = path.join(__dirname, 'page'), HOME = 'app://bulletin/';
if (process.env.BULLETIN_DATA) app.setPath('userData', process.env.BULLETIN_DATA); // for the tests
const OLD = path.join(app.getPath('userData'), 'My bulletins'), SETTINGS = path.join(app.getPath('userData'), 'settings.json'); // versions 1.0 and 1.1 kept bulletins in OLD
if (process.env.BULLETIN_DOCS) app.setPath('documents', process.env.BULLETIN_DOCS); // for the tests
const okId = id => { if (!/^[\w-]{1,80}$/.test(id)) throw new Error('bad id'); return id; };
// The same sections as the quick tabs in the page
const SECTIONS = [['service', 'Date and Church'], ['rite', 'Rite and Prayer Forms'], ['readings', 'Readings and Collect'], ['music', 'Music'], ['prayers', 'Names and Communion'], ['people', 'People Serving'], ['news', 'Announcements'], ['images', 'Images and Added Sections'], ['print', 'Print'], ['saved', 'Saved Bulletins']];
let win;

// ---- the bulletin folder: in Documents unless the person chose another
let folder = '';
const usual = () => path.join(app.getPath('documents'), 'Episcopal Bulletins'), docs = (at = folder) => path.join(at, 'Saved bulletins'), pics = (at = folder) => path.join(at, 'Pictures');
const picFile = (id, at) => path.join(pics(at), okId(id).replace(/-(png|jpg)$/, '.$1')), exists = p => fs.access(p).then(() => true, () => false);
const keep = () => put(SETTINGS, JSON.stringify({ folder: folder === usual() ? '' : folder, moved: true }));
const savedAt = async f => { try { return JSON.parse(await fs.readFile(f, 'utf8')).savedAt || 0; } catch { return -1; } };
const names = (dir, ok) => fs.readdir(dir).then(a => a.filter(x => ok.test(x)), () => []);
// Copies bulletins and pictures into `to`. Where both folders have the same date, the one saved last is kept. Returns what is now safely there.
async function bring(fromDocs, fromPics, to, rename = x => x) {
  const done = []; await fs.mkdir(docs(to), { recursive: true }); await fs.mkdir(pics(to), { recursive: true });
  for (const f of await names(fromPics, /^p\w+[-.](png|jpg)$/)) { const a = path.join(fromPics, f), b = path.join(pics(to), rename(f)); if (!await exists(b)) await put(b, await fs.readFile(a)); done.push(a); }
  for (const f of await names(fromDocs, /^[\w-]+\.json$/)) { const a = path.join(fromDocs, f), b = path.join(docs(to), f); const t = await savedAt(a); if (t > await savedAt(b)) await put(b, await fs.readFile(a)); if (t >= 0) done.push(a); }
  return done;
}
async function findFolder() {
  let s = {}; try { s = JSON.parse(await fs.readFile(SETTINGS, 'utf8')); } catch {}
  folder = s.folder || usual();
  if (!s.moved) { await bring(path.join(OLD, 'bulletins'), path.join(OLD, 'pictures'), folder, f => f.replace(/-(png|jpg)$/, '.$1')); await keep(); } // the old copies are left where they were
}
// The usual folder is made when needed. One the person chose may be on a drive that is not plugged in, so it is never made again in silence.
async function ready() { if (folder === usual()) await fs.mkdir(folder, { recursive: true }); if (!await exists(folder)) throw new Error('The bulletin folder was not found.'); }

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

async function serve(req) {
  const u = new URL(req.url), p = decodeURIComponent(u.pathname); if (u.host !== 'bulletin') return new Response('', { status: 404 });
  const pic = p.match(/^\/_blob\/([\w-]+)$/), file = pic ? picFile(pic[1]) : path.join(PAGE, p === '/' ? 'index.html' : p);
  if (!pic && !file.startsWith(PAGE + path.sep)) return new Response('', { status: 404 });
  try { return pic ? new Response(await fs.readFile(file), { headers: { 'content-type': pic[1].endsWith('-jpg') ? 'image/jpeg' : 'image/png' } }) : await net.fetch(pathToFileURL(file).href); } catch { return new Response('', { status: 404 }); }
}

// Written beside the old copy first, so a power cut cannot leave half a bulletin
async function put(file, data) { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file + '.new', data); await fs.rename(file + '.new', file); }
const handle = (name, fn) => ipcMain.handle(name, (e, ...a) => { if (!e.senderFrame?.url.startsWith(HOME)) throw new Error('not allowed'); return fn(...a); });
handle('list', async () => {
  await ready(); const out = []; for (const f of await names(docs(), /^[\w-]+\.json$/)) try { out.push({ id: f.slice(0, -5), data: JSON.parse(await fs.readFile(path.join(docs(), f), 'utf8')) }); } catch {}
  return out;
});
handle('put', async (id, data) => { await ready(); await put(path.join(docs(), okId(id) + '.json'), JSON.stringify(data)); });
handle('del', id => fs.unlink(path.join(docs(), okId(id) + '.json')));
handle('pic', async (bytes, type) => { await ready(); const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + (type === 'image/jpeg' ? '-jpg' : '-png'); await put(picFile(id), Buffer.from(bytes)); return id; });
handle('folder', async () => { await ready(); return shell.openPath(folder); });
handle('where', async () => ({ path: folder, usual: folder === usual(), ok: await ready().then(() => true, () => false) }));
handle('change', async back => {
  const r = back ? { filePaths: [usual()] } : await dialog.showOpenDialog(win, { title: 'Choose a folder for your bulletins', defaultPath: await exists(folder) ? folder : app.getPath('documents'), buttonLabel: 'Use this folder', properties: ['openDirectory', 'createDirectory'] });
  const to = r.filePaths?.[0]; if (!to || path.resolve(to) === path.resolve(folder)) return '';
  await put(path.join(to, '.test'), ''); await fs.unlink(path.join(to, '.test')); // stops here if the folder cannot be written to
  const from = folder, n = (await names(docs(), /^[\w-]+\.json$/)).length; let move = false;
  if (n) {
    const q = await dialog.showMessageBox(win, { type: 'question', message: `Move your ${n === 1 ? 'saved bulletin' : n + ' saved bulletins'} to the new folder?`, detail: `New folder: ${to}\n\nIf you leave them, they stay in the old folder and will not be listed here. PDF and Word files stay where they are.`, buttons: ['Move them', 'Leave them', 'Cancel'], defaultId: 0, cancelId: 2, noLink: true });
    if (q.response === 2) return ''; move = q.response === 0;
  }
  const done = await bring(move ? docs(from) : '', pics(from), to); // pictures always come along, since the bulletin on the screen may use them
  folder = to; last = ''; await keep(); if (move) for (const f of done) await fs.unlink(f).catch(() => {}); // only after everything is safely in the new folder
  return to;
});
let last = '';
// The only two things the program ever gets from the internet: a day's lessons when asked, and the book when Enriching Our Worship 1 is chosen
async function download(url, most) {
  const stop = AbortSignal.timeout(30000), r = await net.fetch(url, { signal: stop, credentials: 'omit', headers: { 'User-Agent': 'BulletinMaker/1.4.1' } });
  if (!r.ok || r.url && new URL(r.url).hostname.replace(/^www\./, '') !== new URL(url).hostname.replace(/^www\./, '')) throw new Error(r.ok ? 'moved' : 'status ' + r.status);
  const parts = []; let n = 0; for await (const c of r.body) { n += c.length; if (n > most) throw new Error('too large'); parts.push(Buffer.from(c)); } return { bytes: Buffer.concat(parts), type: r.headers.get('content-type') || '' };
}
const LECT = process.env.BULLETIN_LECT || 'https://www.lectionarypage.net/', EOW = process.env.BULLETIN_EOW || 'https://www.episcopalcommonprayer.org/uploads/1/2/9/8/129843103/enriching_our_worship_1.pdf'; // the settings are for the tests
handle('lectionary', async url => {
  const m = String(url).match(/^https:\/\/www\.lectionarypage\.net\/(Year\w+\/\w+\/\w+\.html)$/); if (!m) throw new Error('bad address'); const { bytes, type } = await download(LECT + m[1], 2e6);
  const said = (type + ' ' + bytes.subarray(0, 2000).toString('latin1')).match(/charset=["']?([\w-]+)/i)?.[1]?.toLowerCase(); return new TextDecoder(said === 'utf-8' ? 'utf-8' : 'windows-1252').decode(bytes);
});
// Says in plain words why the book could not be fetched
function whyNot(e) {
  const m = `${e?.name} ${e?.message} ${e?.cause?.message || ''}`, code = m.match(/status (\d+)/)?.[1];
  if (!net.isOnline() || /INTERNET_DISCONNECTED|NETWORK_CHANGED/.test(m)) return 'This computer is not connected to the internet. Check your Wi-Fi or network cable.';
  if (/NAME_NOT_RESOLVED|NAME_RESOLUTION/.test(m)) return 'The site’s address could not be looked up. This usually means the internet connection is not working.';
  if (/Timeout|TIMED_OUT/i.test(m)) return 'The site took too long to answer. Your connection may be slow, or the site may be busy.';
  if (/PROXY|TUNNEL|BLOCKED|ACCESS_DENIED/.test(m)) return 'Your network or security software did not allow the connection.';
  if (/CERT|SSL/.test(m)) return 'A secure connection to the site could not be made. Check that this computer’s date and time are right.';
  if (code === '404' || code === '410' || /moved/.test(m)) return 'The book is no longer at the address this program knows.';
  if (code) return `The site answered with an error (${code}). It may be having trouble right now.`;
  if (/not the book/.test(m)) return 'Something other than the book came back. If your Wi-Fi has a sign-in page, open your web browser and sign in first.';
  return 'The connection to the site failed or was cut off.';
}
handle('eow', async () => {
  for (;;) {
    try { const { bytes } = await download(EOW, 8e6); if (!bytes.subarray(0, 1024).includes('%PDF')) throw new Error('not the book'); return { bytes }; }
    catch (e) {
      const why = whyNot(e); if (!win) return { why };
      const q = await dialog.showMessageBox(win, { type: 'warning', title: 'Episcopal Bulletin Maker', message: 'Enriching Our Worship 1 could not be fetched.', detail: `${why}\n\nThe book comes from the Episcopal Church’s site, episcopalcommonprayer.org. You only need the internet for this once. Until then, your bulletin prints as Rite Two.`, buttons: ['Try again', 'Not now'], defaultId: 0, cancelId: 1, noLink: true });
      if (q.response !== 0) return { why };
    }
  }
});
handle('save', async (name, bytes) => {
  const ext = path.extname(name).slice(1), full = path.join(last || (await ready().then(() => folder, () => app.getPath('documents'))), path.basename(name));
  const r = process.env.BULLETIN_SAVE ? { filePath: path.join(process.env.BULLETIN_SAVE, path.basename(name)) } : await dialog.showSaveDialog(win, { defaultPath: full, filters: [{ name: ext === 'docx' ? 'Word document' : 'PDF', extensions: [ext] }] });
  if (!r.filePath) return false;
  await fs.writeFile(r.filePath, Buffer.from(bytes)); last = path.dirname(r.filePath);
  if (!process.env.BULLETIN_SAVE) shell.openPath(r.filePath); // opens in the usual PDF reader or Word, ready to print
  return true;
});

function open() {
  win = new BrowserWindow({ width: 1280, height: 860, minWidth: 380, minHeight: 500, title: 'Episcopal Bulletin Maker', show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  win.webContents.on('context-menu', (e, p) => { if (p.isEditable || p.selectionText) Menu.buildFromTemplate([{ role: 'cut', enabled: p.isEditable }, { role: 'copy' }, { role: 'paste', enabled: p.isEditable }, { role: 'selectAll' }]).popup({ window: win }); });
  win.loadURL(HOME);
}
app.whenReady().then(async () => {
  await findFolder().catch(() => {}); // the page shows if the folder cannot be used
  protocol.handle('app', serve);
  const mac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { role: 'editMenu' },
    { label: 'Sections', submenu: SECTIONS.flatMap(([id, label], i) => [...(id === 'print' ? [{ type: 'separator' }] : []), { label, accelerator: `CmdOrCtrl+${(i + 1) % 10}`, click: () => { if (win) { if (win.isMinimized()) win.restore(); win.webContents.send('go', id); } } }]) },
    { label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    mac ? { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'zoom' }, { role: 'close' }, { type: 'separator' }, { role: 'front' }] } : { role: 'windowMenu' },
  ]));
  open(); app.on('activate', () => { if (!win) open(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
