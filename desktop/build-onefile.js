// Packs src/page (made by build-page.js) into one HTML file
const fs = require('fs'), zlib = require('zlib'), P = __dirname + '/src/page/', out = process.argv[2], gz = f => zlib.gzipSync(fs.readFileSync(P + f), { level: 9 }).toString('base64');
let h = fs.readFileSync(P + 'index.html', 'utf8'), print = fs.readFileSync(P + 'print.js', 'utf8');
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(a); return s.replace(a, () => b); };
print = swap(print, "s.src = src;", "packedScript(src).then(u => { s.src = u; document.head.append(s); }, () => s.onerror());"); print = swap(print, "  document.head.append(s);\n});", "});");
const app = swap(fs.readFileSync(P + 'app.js', 'utf8'), "'/_blob/' + id", "packedPics.get(id) || 'data:,'");
h = h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('These are kept on this computer.', 'These are kept in this web browser on this computer. Clearing the browser’s data removes them.');
h = h.replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/${f.endsWith('woff2') ? 'woff2' : 'ttf'};base64,${fs.readFileSync(P + f).toString('base64')})`);
h = swap(h, '<script src="desktop.js"></script>', ['texts', 'lib', 'fonts'].flatMap(d => fs.readdirSync(P + d).filter(f => !f.endsWith('woff2')).map(f => `<script type="text/plain" id="pack:${d}/${f}">${gz(d + '/' + f)}</script>`)).join('\n') + '\n<script src="onefile.js"></script>');
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${(f === 'print.js' ? print : f === 'app.js' ? app : fs.readFileSync(f === 'onefile.js' ? __dirname + '/src/onefile.js' : P + f, 'utf8')).replace(/<\/script/gi, '<\\/script')}</script>`);
h = h.replace('</body>', () => `<!--\n${fs.readFileSync(P + 'licenses.txt', 'utf8').replace(/--/g, '- -')}\n--></body>`);
fs.writeFileSync(out, h); console.log((h.length / 1e6).toFixed(1), 'MB; left to load:', (h.match(/(?:src|href)="(?!data:|\$)[^"]+"/g) || []).slice(0, 5));
