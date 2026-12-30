// Lets the whole page run from one file: texts, fonts and libraries are packed inside it, and bulletins are kept in this browser.
(() => {
  const packed = async (path, type) => { const e = document.getElementById('pack:' + path); if (!e) return null; const raw = Uint8Array.from(atob(e.textContent), c => c.charCodeAt(0)); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': type || 'application/octet-stream' } }); };
  const web = window.fetch.bind(window); window.fetch = async (u, o) => typeof u === 'string' && await packed(u) || web(u, o);
  window.packedScript = async path => URL.createObjectURL(await (await packed(path, 'text/javascript')).blob());
  const db = new Promise((ok, no) => { const r = indexedDB.open('episcopal-bulletin-maker', 1); r.onupgradeneeded = () => { r.result.createObjectStore('bulletins'); r.result.createObjectStore('pictures'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); db.catch(() => {});
  const run = async (store, mode, f) => { const t = (await db).transaction(store, mode), q = f(t.objectStore(store)); return new Promise((ok, no) => { t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const all = async store => { const t = (await db).transaction(store), s = t.objectStore(store), k = s.getAllKeys(), v = s.getAll(); return new Promise((ok, no) => { t.oncomplete = () => ok(k.result.map((id, i) => [id, v.result[i]])); t.onerror = () => no(t.error); }); };
  const pics = window.packedPics = new Map(); // picture id to its address on this visit
  const watchers = [], tell = async () => { const list = await all('bulletins'); for (const f of watchers) f({ docs: list.map(([id, x]) => ({ id, data: () => x })) }); };
  const services = {
    downloads: { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } },
    assets: { upload: async b => { const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const x = { type: b.type, bytes: await b.arrayBuffer() }; await run('pictures', 'readwrite', s => s.put(x, id)); return { id, url: URL.createObjectURL(b) }; } },
    user: { id: async () => 'me' },
    db: { collection: () => ({ onSnapshot: (f, bad) => { watchers.push(f); tell().catch(bad); }, doc: id => ({ set: async d => { await run('bulletins', 'readwrite', s => s.put(d, id)); await tell(); }, delete: async () => { await run('bulletins', 'readwrite', s => s.delete(id)); await tell(); } }) }) },
  };
  window.claude = {
    use: async n => { if (n !== 'downloads') await db; return services[n]; },
    hot: { ready: async start => { try { for (const [id, x] of await all('pictures')) pics.set(id, URL.createObjectURL(new Blob([x.bytes], { type: x.type }))); } catch (e) { console.error(e); } start({}); } }, // pictures are ready before the page draws
  };
})();
