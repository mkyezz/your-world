// Who this world belongs to. Safe defaults come from content/family.js. A parent can load a private family file, which stays on this device only.
// Nothing in here ever sends anything anywhere.
window.Family = (() => {
  const { $, el, save, keep, sfx } = YW, FKEY = 'your-world-family-1', WKEY = 'your-world-ink-1', OLD = 'your-world-before-restore', D = CONTENT.family;
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; }, box = (p, c) => { const d = el('div', c); p.append(d); return d; };

  /* ---------- reading a file safely ----------
     Everything from a file is cut to a sensible length, and < " are replaced, so a file can never add code to the page. */
  const clean = (v, max = 5000) => typeof v === 'string' ? v.slice(0, max).replace(/</g, '‹').replace(/"/g, '”') : Array.isArray(v) ? v.slice(0, 6000).map(q => clean(q, max)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).slice(0, 4000).filter(([k]) => !['__proto__', 'constructor', 'prototype'].includes(k)).map(([k, q]) => [clean(k, 80), clean(q, max)])) : v;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), texts = v => Array.isArray(v) ? v.filter(q => typeof q === 'string' && q.trim()).slice(0, 40) : [];
  function check(p) { // returns a tidy profile, or throws a sentence a parent can read
    if (!isObj(p) || p.app !== 'your-world-family') throw new Error('This is not a family file for Your World.');
    p = JSON.parse(JSON.stringify(clean(p)).replace(/\bMiso\b(?! soup)/g, "Candy")); const out = { app: 'your-world-family', v: 1, words: {}, people: [], friends: [], adam: texts(p.adam), giggles: [], letters: {}, hood: {} };
    if (isObj(p.hood)) for (const [k] of Names.HOOD) if (typeof p.hood[k] === "string" && p.hood[k].trim()) out.hood[k] = p.hood[k].trim().slice(0, 24);
    if (isObj(p.words)) for (const k in p.words) if (typeof p.words[k] === 'string' && p.words[k].trim()) out.words[k] = p.words[k].slice(0, 60);
    if (Array.isArray(p.people)) for (const q of p.people) if (isObj(q) && D.people.some(d => d.id === q.id)) out.people.push({ id: q.id, name: String(q.name || '').slice(0, 30), real: String(q.real || '').slice(0, 30), on: q.on === 0 || q.on === false ? 0 : 1, about: texts(q.about), lines: texts(q.lines) });
    if (Array.isArray(p.friends)) for (const f of p.friends.slice(0, 8)) if (isObj(f) && f.name) out.friends.push({ name: String(f.name).slice(0, 30), idea: String(f.idea || '').slice(0, 60), dye: isObj(f.dye) ? f.dye : {}, wear: isObj(f.wear) ? f.wear : {}, lines: texts(f.lines) });
    if (Array.isArray(p.giggles)) out.giggles = p.giggles.filter(g => isObj(g) && typeof g.id === 'string' && g.room && Array.isArray(g.at) && Array.isArray(g.s)).slice(0, 60);
    if (isObj(p.letters)) for (const k in p.letters) { const l = p.letters[k]; if (isObj(l) && typeof l.x === 'string') out.letters[k] = { t: String(l.t || '').slice(0, 60), x: l.x }; }
    return out;
  }
  let P = null; try { const raw = localStorage.getItem(FKEY); if (raw) P = check(JSON.parse(raw)); } catch (e) { P = null; }
  const hood = () => Names.use(P && P.hood); hood();
  function store() { hood(); try { localStorage.setItem(FKEY, JSON.stringify(P)); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return true; } catch (e) { World.toast('This device has no room to save that.'); return false; } }
  const blank = () => ({ app: 'your-world-family', v: 1, words: {}, people: [], friends: [], adam: [], giggles: [], letters: {}, hood: {} });

  /* ---------- asking about the family ---------- */
  const words = () => Object.assign({}, D.words, P ? P.words : {});
  const fill = (t, more) => { const w = Object.assign(words(), more || {}); return String(t).replace(/\{(\w+)\}/g, (m, k, at, all) => { if (w[k] === undefined) return m; const v = String(w[k]); return at === 0 || /[.!?:“] ?$/.test(all.slice(0, at)) ? v[0].toUpperCase() + v.slice(1) : v; }); };
  function people(all) { return D.people.map(d => { const o = P && P.people.find(q => q.id === d.id); return o ? { ...d, name: o.name || d.name, real: o.real, on: o.on, about: o.about.length ? o.about : d.about, lines: o.lines.length ? o.lines : d.lines } : d; }).filter(q => all || q.on); }
  function friends() { const own = P && P.friends.length ? P.friends : D.friends, mine = save.me && save.me.pals || {}; return own.map((f, i) => { const m = mine[f.name] || {}; return { ...f, id: 'f' + i, sp: 'girl', dye: { ...f.dye, ...(m.dye || {}) }, wear: { ...f.wear, ...(m.wear || {}) }, lines: f.lines.length ? f.lines : ['Hello, {me}!'] }; }); }
  const letters = () => CONTENT.letters.map(l => { const o = P && P.letters[l.id]; return o ? { ...l, t: o.t || l.t, x: o.x } : l; });
  const giggles = () => CONTENT.giggles.concat(P ? P.giggles : []), adam = () => P ? P.adam : [];
  const art = k => { const i = el('img', 'kin'); i.src = `art/kin-${k}.webp`; i.alt = ''; i.draggable = false; return i; };

  /* ---------- moving everything to another device ---------- */
  const stamp = () => new Date().toISOString().slice(0, 10);
  async function give(name, data) {
    const text = JSON.stringify(data, null, 1), file = new File([text], name, { type: 'application/json' });
    try { if (navigator.canShare && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = el('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); World.toast('Saved as ' + name);
  }
  const backup = () => give(`your-world-backup-${stamp()}.json`, { app: 'your-world-backup', v: 1, day: stamp(), world: save, family: P });
  function readAny(text) { // a family file or a full backup
    if (text.length > 12e6) throw new Error('This file is too big.'); let j; try { j = JSON.parse(text); } catch (e) { throw new Error('This file cannot be read. Is it complete?'); }
    if (isObj(j) && j.app === 'your-world-family') return { kind: 'family', p: check(j) };
    if (isObj(j) && j.app === 'your-world-backup' && isObj(j.world) && isObj(j.world.stars)) {
      const w = clean(j.world, 4e6); if (!Array.isArray(w.art)) w.art = []; w.art = w.art.filter(a => isObj(a) && /^art\d+$/.test(a.id) && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(a.src)); if (!Array.isArray(w.films)) w.films = [];
      return { kind: 'backup', w, p: j.family ? check(j.family) : null, day: String(j.day || '').slice(0, 10) };
    }
    throw new Error('This is not a file from Your World.');
  }
  function restore(r) {
    const old = localStorage.getItem(WKEY); try { localStorage.setItem(OLD, old || ''); } catch (e) {}
    try { localStorage.setItem(WKEY, JSON.stringify(r.w)); } catch (e) { try { localStorage.removeItem(OLD); localStorage.setItem(WKEY, JSON.stringify(r.w)); } catch (e2) { localStorage.setItem(WKEY, old || ''); return World.toast('This device has no room for that backup. Nothing was changed.'); } }
    if (r.p) { P = r.p; store(); } Family.frozen = 1; location.reload();
  }

  /* ---------- for grown-ups ---------- */
  function gate(then = panel) {
    const a = 12 + Math.floor(Math.random() * 7), c = 6 + Math.floor(Math.random() * 4), b = Shops.open('For grown-ups', 'center gate'); b.append(el('p', 'bubble', `This part is for a parent. What is ${a} × ${c}?`));
    const i = el('input'); i.inputMode = 'numeric'; i.maxLength = 5; i.setAttribute('aria-label', 'Your answer'); b.append(i); const go = () => { if (+i.value === a * c) then(); else { sfx.bump(); i.value = ''; World.toast('Not quite. Try again!'); } }; btn(box(b, 'row'), 'Open', go, 'gold'); i.onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function panel(tab = 'File') {
    const b = Shops.open('For grown-ups', 'grown'), t = box(b, 'row'); for (const k of ['File', 'Letters', 'People', 'Backup']) btn(t, k, () => panel(k), k === tab ? 'gold' : ''); ({ File: files, Letters: write, People: folk, Backup: safe })[tab](b);
  }
  const field = (p, label, v, area) => { const l = el('label', 'fld', label), i = el(area ? 'textarea' : 'input'); i.value = v || ''; if (area) i.rows = area; l.append(i); p.append(l); return i; };
  function chooser(p, done) {
    const l = el('label', 'filebtn', 'Choose a file'), i = el('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain'; l.append(i); p.append(l); i.onchange = async () => { const f = i.files[0]; i.value = ''; if (!f) return; try { done(readAny(await f.text())); } catch (e) { sfx.bump(); World.toast(e.message); } };
    const t = field(p, 'Or paste the text of the file here:', '', 3); btn(box(p, 'row'), 'Use this text', () => { try { done(readAny(t.value.trim())); } catch (e) { sfx.bump(); World.toast(e.message); } });
  }
  function files(b) {
    b.append(el('p', 'bubble', P ? 'Your private family file is loaded on this device.' : 'No family file yet. The game now uses made-up names and a general letter.'), el('p', 'small', 'Your names, letters and family jokes stay on this device. They are not on the public web page, and other people who open the game do not see them.'));
    chooser(b, r => { if (r.kind === 'backup') return ask(r); P = r.p; if (!store()) return; sfx.win(); World.redraw(); panel('File'); World.toast('The family file is loaded!'); });
    const r = box(b, 'row'); btn(r, 'Watch the opening', () => { Shops.close(); Intro.play(); }, 'gold'); if (P) { btn(r, 'Save the family file', () => give('layla-family.json', P)); btn(r, 'Remove it from this device', () => YW.ask('Remove the family file?', 'The names and letters go back to the made-up ones. The town, the pictures and the coins stay.', [['Keep it', () => {}], ['Remove it', () => { P = null; hood(); try { localStorage.removeItem(FKEY); } catch (e) {} World.redraw(); panel('File'); }]])); }
  }
  function write(b, id = 'open') {
    const L = letters(), s = el('select'); L.forEach(l => { const o = el('option', '', l.t + (P && P.letters[l.id] ? ' (yours)' : '')); o.value = l.id; o.selected = l.id === id; s.append(o); }); const body = box(b, 'wr'), l = el('label', 'fld', 'Which letter?'); l.append(s); body.append(l);
    const cur = L.find(q => q.id === id), T = field(body, 'Title', cur.t), X = field(body, 'Letter', cur.x, 11); T.maxLength = 60; X.maxLength = 5000; s.onchange = () => { body.remove(); write(b, s.value); };
    body.append(el('p', 'small', id === 'open' ? 'This is the letter at the end of the opening.' : 'This letter appears by itself during the game.')); const r = box(body, 'row');
    btn(r, 'Save', () => { P = P || blank(); P.letters[id] = { t: clean(T.value.trim() || cur.t, 60), x: clean(X.value) }; if (store()) { sfx.star(); World.toast('Saved on this device.'); } }, 'gold'); btn(r, 'Read it', () => Heart.letter({ t: T.value, x: X.value }, () => panel('Letters'))); if (P && P.letters[id]) btn(r, 'Use the general letter again', () => { delete P.letters[id]; store(); body.remove(); write(b, id); });
  }
  const WHAT = { nana: "bakes biscuits and mothers everybody", zigzag: "the dramatic artist and film star", waffle: "plays loud music", sparkle: "loves parties and cushions", giggles: "the doctor who laughs", thunder: "shouts and runs fast", bubbles: "a queen who wants ice cream", pickle: "the sea captain", noodle: "the professor with soup experiments", turnip: "the postman", mumble: "always talks with a full mouth", pancake: "the baker with a cow", timtam: "the little explorer", bob: "very calm and happy" };
  function folk(b) {
    b.append(el('p', 'small', 'Change the names, or switch somebody off. One sentence on every line.')); const all = people(1).map(p => {
      const d = box(b, 'kinrow'); d.append(art(p.id)); const f = box(d, 'kinf'), n = field(f, 'Name in the game', p.name), t = field(f, 'What they say', p.lines.join('\n'), 3), l = el('label', 'tick'), c = el('input'); c.type = 'checkbox'; c.checked = !!p.on; l.append(c, 'Visits the house'); f.append(l); return () => ({ id: p.id, name: clean(n.value.trim(), 30), real: p.real || '', on: c.checked ? 1 : 0, about: p.about, lines: texts(clean(t.value).split('\n')) });
    });
    b.append(el('h3', '', 'Best friends')); const fr = friends().map(f => { const d = box(b, 'kinf'), n = field(d, 'Name', f.name), t = field(d, 'What they say', f.lines.join('\n'), 2); return () => ({ name: clean(n.value.trim(), 30) || f.name, idea: f.idea, dye: f.dye, wear: f.wear, lines: texts(clean(t.value).split('\n')) }); });
    b.append(el("h3", "", "Town neighbors"), el("p", "small", "Cousins, relatives and friends can live in the town. Leave a line empty to keep the made-up name."));
    const hd = Names.HOOD.map(([id, name, she]) => { const i = field(b, `${id[0].toUpperCase() + id.slice(1)}: ${WHAT[id]} (${she ? "she" : "he"})`, P && P.hood && P.hood[id]); i.maxLength = 24; i.placeholder = name; i.setAttribute("autocomplete", "off"); return [id, i]; });
    btn(b, 'Save', () => { P = P || blank(); P.people = all.map(f => f()); P.friends = fr.map(f => f()); P.hood = {}; hd.forEach(([id, i]) => { const v = clean(i.value.trim(), 24); if (v) P.hood[id] = v; }); if (store()) { sfx.star(); World.redraw(); World.toast('Saved on this device.'); } }, 'gold wide');
  }
  function safe(b) {
    b.append(el('p', 'bubble', 'A backup holds everything: the town, the coins, the pictures, the films and the family file.'), el('p', 'small', 'It has private names in it, so keep it somewhere only you can open. Use it when you change to a new iPad, or before you clear the browser.')); btn(box(b, 'row'), 'Save a backup', backup, 'gold'); b.append(el('h3', '', 'Bring a backup back')); chooser(b, r => { if (r.kind === 'family') { P = r.p; store(); World.redraw(); return World.toast('That was a family file. It is loaded!'); } ask(r); });
    let old = ''; try { old = localStorage.getItem(OLD) || ''; } catch (e) {} if (old) btn(box(b, 'row'), 'Undo the last restore', () => YW.ask('Go back?', 'The game returns to how it was before the last restore.', [['No', () => {}], ['Yes, go back', () => { try { restore({ w: JSON.parse(old), p: null }); } catch (e) { World.toast('That did not work. Nothing was changed.'); } }]]));
  }
  const ask = r => YW.ask('Use this backup?', `It is from ${r.day || 'an earlier day'}. The game on this device will be replaced by it. You can undo this once.`, [['No, keep this game', () => {}], ['Yes, use it', () => restore(r)]]);
  const load = j => { P = check(j); return store(); };
  return { fill, words, people, friends, letters, giggles, adam, art, gate, panel, load, check, readAny, backup, restore, has: () => !!P, frozen: 0, data: () => P };
})();
