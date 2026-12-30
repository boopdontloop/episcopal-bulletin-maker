// Gives the page the same three services it has on claude.ai (saving files, pictures, saved bulletins), kept on this computer.
(() => {
  const watchers = [], tell = async () => { const all = await desk.list(); for (const f of watchers) f({ docs: all.map(x => ({ id: x.id, data: () => x.data })) }); };
  const services = {
    downloads: { save: async ({ filename, data }) => { if (!await desk.save(filename, await data.arrayBuffer())) throw Object.assign(new Error('not saved'), { code: 'declined' }); } },
    assets: { upload: async b => { const id = await desk.pic(await b.arrayBuffer(), b.type); return { id, url: '/_blob/' + id }; } },
    user: { id: async () => 'me' },
    db: { collection: () => ({ onSnapshot: (f, bad) => { watchers.push(f); tell().catch(bad); }, doc: id => ({ set: async d => { await desk.put(id, d); await tell(); }, delete: async () => { await desk.del(id); await tell(); } }) }) },
  };
  addEventListener('submit', e => e.preventDefault()); // Enter in a field must not reload the page
  desk.onGo(id => dispatchEvent(new CustomEvent('goto', { detail: id }))); // the Sections menu
  window.fetchLessons = url => desk.lectionary(url); // one day's page of The Lectionary Page, when the person asks
  window.fetchEow = async () => { const { bytes, why } = await desk.eow(); if (!bytes) throw Object.assign(new Error(why), { plain: true }); return bytes; }; // the Episcopal Church's free PDF of Enriching Our Worship 1
  window.showFolder = () => desk.folder();
  window.bulletinFolder = { where: () => desk.where(), change: async back => { const to = await desk.change(back); if (to) await tell(); return to; } };
  window.claude = { use: async n => services[n] };
})();
