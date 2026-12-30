// Reads the NRSV from a PDF the person already has. The text stays on their device: it is never part of this page, and is never sent anywhere.
const OwnBible = (() => {
  const NAMES = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Tobit', 'Judith', 'Wisdom of Solomon', 'Sirach', 'Baruch', '1 Maccabees', '2 Maccabees', 'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'];
  // Verses the lectionary divides into parts a and b: how many words belong to part a
  const PARTS = { 'Isaiah 35:7': 14, 'Isaiah 49:16': 11, 'Isaiah 50:9': 13, 'Isaiah 58:9': 21, 'Luke 9:43': 9, 'Luke 15:11': 3, 'Luke 24:36': 6, 'John 13:31': 5, 'John 16:4': 23, 'Philippians 3:4': 11, 'Jeremiah 32:3': 8, 'Ephesians 1:19': 13, 'Malachi 4:2': 18, 'Exodus 15:1': 11, 'Exodus 19:8': 15, '2 Peter 3:15': 9, 'Acts 2:14': 12, 'Romans 3:22': 14, 'Romans 6:1': 6, 'Romans 7:25': 9, 'Romans 10:8': 5, 'Romans 11:2': 9, 'James 4:8': 11, '1 Corinthians 12:3': 21, '1 Corinthians 12:31': 6, 'Micah 5:5': 8, 'Genesis 2:4': 14, 'Genesis 12:4': 14, 'Genesis 18:10': 20, 'Genesis 28:19': 5, '1 Samuel 17:1': 8, '2 Corinthians 5:20': 14, 'Revelation 1:4': 9, 'Revelation 21:6': 20, '1 Kings 19:15': 16, '1 Kings 21:21': 6, 'Joshua 24:2': 7, 'Joshua 24:3': 24, 'Amos 6:1': 18, '2 Samuel 6:12': 25, '2 Samuel 7:14': 15, '2 Samuel 12:13': 11, '2 Kings 5:15': 36, 'Job 19:27': 15, 'Proverbs 9:4': 7, 'Haggai 1:15': 11, 'Tobit 8:5': 17 };
  const cutAt = (key, x) => { let n = PARTS[key]; if (!n) return []; const re = /\S+/g; while (n--) re.exec(x); return [re.lastIndex]; };
  const curl = x => x.replace(/(^|[\s(\[—“‘])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[—“])'/g, '$1‘').replace(/'/g, '’');
  const tidy = x => curl(x.replace(/\b(LORD|GOD) (?=[.,;:!?'"’)])/g, '$1').replace(/ — /g, '—').replace(/\[\[ /g, '[[').replace(/([a-z])- (?=[a-z])/g, '$1-'));
  // Lines of one page: { x: left edge, y, end: right edge, t: text, b: bold }. Running heads and page numbers are left out.
  function linesOf(items, bold) {
    const out = [];
    for (const i of items) {
      const y = i.transform[5], x = i.transform[4], small = i.height && i.height < 10.5; if (!i.str || y > 735 || y < 60) continue;
      let l = out[out.length - 1]; if (!l || Math.abs(l.y - y) > 4) { if (!i.str.trim()) continue; out.push(l = { x, y, end: x, t: '', b: bold(i.fontName), h: small }); }
      l.t += i.str; if (i.str.trim() && !bold(i.fontName)) l.b = false; if (i.str.trim()) l.end = Math.max(l.end, x + i.width);
    }
    return out.filter(l => l.t.trim());
  }
  // pages: the lines of each page. Gives the same rows as texts/*.json: [chapter, [[verse, 0 runs on, 1 new paragraph, 2 new line; text]]]
  function parse(pages) {
    const books = new Map(), done = new Set(); let book = '', ch = 0, verses = null, n = 0, prev = null, carry = '', torn = '';
    const open = (name, num) => {
      name = name.replace('Galations', 'Galatians'); num = +num || 1; if (name !== book) { if (book) done.add(book); book = name; } verses = null; ch = num;
      if (!NAMES.includes(name) || done.has(name) || name === 'Letter of Jeremiah') return; // the Greek Esther is a second book of that name
      const key = `${name} ${num}`; if (!books.has(key)) books.set(key, []); verses = books.get(key); n = verses.length ? verses[verses.length - 1][0] : 0; prev = null;
    };
    const add = (t, how) => { // how: 0 runs on, 2 new line, 1 new paragraph
      if (!verses || !(t = t.replace(/\s+/g, ' ').trim())) return;
      const re = /(^|\s|\[\[|[—“‘"'(])(?:7:(?=53 ))?(\d{1,3})[a-c]?(?:, ?(\d{1,3}))?(?=\s|$)/g; let at = 0, m, open2 = '';
      const put = x => { x = x.trim(); if (!x) return; x = open2 + x; open2 = ''; const v = verses[verses.length - 1]; if (!v) return; if (v[2]) v[2] += (how === 1 ? '\n\n' : how === 2 ? '\n' : ' ') + x; else { v[1] = how; v[2] = x; } how = 0; };
      while ((m = re.exec(t))) { const k = +m[2]; if (k <= n || k > n + 3 || (n === 0 && k > 1)) continue; const lead = m[1].trim(); put(t.slice(at, m.index) + (lead === '[[' ? '' : lead)); verses.push([k, 0, '']); n = +m[3] || k; at = m.index + m[0].length; open2 = lead === '[[' ? lead : ''; }
      put(t.slice(at));
    };
    for (const lines of pages) for (const [i, l] of lines.entries()) {
      let t = (torn + l.t).replace(/\b([LG]) ?(ORD|OD)\b/g, '$1$2'); torn = ''; const cut = t.match(/\[(?:[1-4] ?)?(?:[A-Z][a-z]+ ?)*$/); if (cut && !l.b) { torn = t.slice(cut.index).trimEnd() + ' '; t = t.slice(0, cut.index); }
      const gap = i ? lines[i - 1].y - l.y > 25 : l.y < 700, verse = l.x > 80, room = prev && prev.end + 5 + (t.trim().split(' ')[0].length * 6.6) < 538;
      let how = !prev ? 1 : gap || carry ? 1 : i && (verse || prev.verse || room) ? 2 : !i && (verse || prev.verse) ? 2 : !i && room ? 1 : 0; carry = '';
      // the title of the next book, or of an introduction, stands alone at the top of a page
      if (!i && l.y < 700 && /^[A-Z1-4 ,/]{4,}$/.test(t.trim()) || /^Copyright ©/.test(t.trim())) { verses = null; continue; }
      const mark = /\[((?:[1-4] )?[A-Z][A-Za-z]+(?: of [A-Z][a-z]+)?)(?: (\d+))?(, continued)? ?\]/g; let m, at = 0;
      while ((m = mark.exec(t))) { if (!m[2] && !/^(Obadiah|Philemon|2 John|3 John|Jude)$/.test(m[1])) continue; if (!l.b) add(t.slice(at, m.index), how); open(m[1], m[2]); at = m.index + m[0].length; how = 1; }
      if (l.b) { carry = 'heading'; prev = prev && { ...prev }; continue; } add(t.slice(at), how); prev = { end: l.end, verse };
    }
    return [...books].map(([k, v]) => [k, v.filter(x => x[2]).map(([a, b, x]) => { const t = tidy(x); return [a, b, t, ...cutAt(`${k}:${a}`, t)]; })]);
  }
    // ---- opening the file, and keeping what was read in this browser or program only
  const say = m => Object.assign(new Error(m), { plain: true });
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('episcopal-own-bible', 1); r.onupgradeneeded = () => r.result.createObjectStore('texts'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f) => { const d = await db(); try { const t = d.transaction('texts', mode), q = f(t.objectStore('texts')); return await new Promise((ok, no) => { t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
  const use = x => { putText('nrsv', x.rows); TEXT.nrsv.full = true; TEXT.nrsv.from = x.name; };
  const pdfReader = async () => { for (const s of LIBS.read) await loadScript(s); return window.pdfjsLib || window['pdfjs-dist/build/pdf']; }; // pdf.js. Its second file makes it work on this page, with no other program
  async function read(file, tell) {
    const lib = await pdfReader(); let doc;
    try { doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: true, useSystemFonts: true, verbosity: 0 }).promise; } catch (e) { throw say(e?.name === 'PasswordException' ? 'That PDF needs a password, so it cannot be read.' : 'That file could not be opened. Choose a PDF.'); }
    const pages = []; let named = false, head = '';
    try {
      for (let p = 1; p <= doc.numPages; p++) {
        const g = await doc.getPage(p), { items } = await g.getTextContent(); g.cleanup(); pages.push(items);
        for (const i of items) { if (!head && /^\[Genesis 1\]/.test(i.str)) head = i.fontName; if (!named && /New Revised Standard/i.test(i.str)) named = true; }
        if (p % 40 === 0) { tell(Math.round(p / doc.numPages * 100)); await new Promise(r => setTimeout(r)); }
      }
    } finally { doc.destroy(); }
    const rows = head ? parse(pages.map(p => linesOf(p, f => f === head))) : [], n = rows.reduce((a, x) => a + x[1].length, 0);
    if (!named) throw say('That PDF does not say it is the New Revised Standard Version.'); if (rows.length < 900 || n < 25000) throw say('The chapters and verses in that PDF could not be found, so it cannot be used.');
    const x = { name: file.name, rows }; use(x); let kept = true; try { await run('readwrite', s => s.put(x, 'nrsv')); } catch { kept = false; } TEXT.nrsv.kept = kept; return { chapters: rows.length, kept };
  }
  const ready = async () => { try { const x = await run('readonly', s => s.get('nrsv')); if (x?.rows && !TEXT.nrsv) { use(x); TEXT.nrsv.kept = true; } } catch { /* nothing can be kept in this view */ } };
  const forget = async () => { TEXT.nrsv = null; try { await run('readwrite', s => s.delete('nrsv')); } catch { /* it was never kept */ } };
  return { NAMES, curl, linesOf, parse, read, ready, forget, run, pdfReader };
})();
