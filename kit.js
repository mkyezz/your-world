// Shared building blocks for the studio, the library, the noodle house, the aqua club, the channel and the clubhouse.
window.Kit = (() => {
  const { el, save, keep, sfx } = YW, { person, toast, pick, clamp } = World, F = Family.fill, M = Heart.M;
  for (const k of ['chars', 'fits', 'comics', 'books', 'shows', 'posts', 'menu', 'scrap']) if (!Array.isArray(M[k])) M[k] = []; for (const k of ['read', 'ends', 'found', 'place', 'sea', 'sky', 'combo', 'pearls', 'badge', 'miss']) if (!M[k] || typeof M[k] !== 'object') M[k] = {};
  const { later, wait, loop } = Shops.kit, open = (t, c) => Shops.open(F(t), c);
  const btn = (p, t, fn, c) => { const b = el('button', c || '', F(t)); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const box = (p, c, html) => { const d = el('div', c); if (html) d.innerHTML = html; p.append(d); return d; };
  const say = (p, t, c) => { const n = el('p', c || 'bubble', F(t)); p.append(n); return n; };
  const card = (g, pic, label, fn, on) => { const b = btn(g, '', fn, 'good' + (on ? ' on' : '')), q = box(b, 'pic'); typeof pic === 'string' ? q.innerHTML = pic : q.append(pic); b.append(el('span', '', F(label))); return b; };
  const only = (g, b) => [...g.children].forEach(q => q.classList.toggle('on', q === b));
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  // one line of text that a child can type; Enter closes the keyboard
  function field(p, label, value, max, fn, hint) { const i = el('input'); i.type = 'text'; i.maxLength = max || 28; i.value = value || ''; i.placeholder = F(hint || ''); i.autocomplete = 'off'; i.setAttribute('aria-label', F(label)); i.oninput = () => fn && fn(i.value); i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; p.append(i); return i; }
  // a first page with big picture tiles
  function hub(title, note, tiles, back) {
    const b = open(title, 'hub'); if (note) say(b, note); const g = box(b, 'nbtiles'); tiles.filter(Boolean).forEach(([name, pic, fn, badge], i) => { const c = btn(g, '', fn, 'nbtile'); c.style.setProperty('--r', (i % 3 - 1) * 1.1 + 'deg'); const q = box(c, 'nbpic'); typeof pic === 'string' ? q.innerHTML = pic : q.append(pic); c.append(el('span', '', F(name))); if (badge && badge !== '0') c.append(el('b', badge === 'New!' ? 'hot' : '', String(badge))); }); if (back) btn(box(b, 'row nbend'), 'Back', back); return b;
  }
  // the browser keeps about 5 MB for a game. Stop well before that, so a save can never be lost
  function room() { if (JSON.stringify(save).length < 2.2e6) return true; toast('Your shelves are completely full! Throw away an old drawing, comic or book first.'); return false; }
  const day = t => new Date(t || Date.now()).toLocaleDateString('en', { day: 'numeric', month: 'long' }), today = () => new Date().toDateString();
  const id = k => k + Date.now().toString(36) + Math.floor(Math.random() * 99);

  /* ---------- everybody who can be in a story, a comic, a film or an interview ---------- */
  const char = k => M.chars.find(c => 'char' + c.id === k), pal = k => Family.friends()[+k.slice(3)] || Family.friends()[0];
  function name(k) { return k === 'layla' ? F('{me}') : k === 'adam' ? F('{bro}') : k.startsWith('pet') ? (save.pets[+k.slice(3)] || save.pets[0]).name : k.startsWith('pal') ? pal(k).name : k.startsWith('char') ? (char(k) || { name: 'Somebody' }).name : k.startsWith('kin') ? (Family.people().find(p => p.id === k.slice(3)) || { name: 'Somebody' }).name : k.startsWith('sea') && window.Aqua ? Aqua.name(k.slice(3)) : ''; }
  const holder = html => box(el('i'), 'person', html);
  function cast(k) { // a drawing of anybody or anything
    if (k === 'layla') return person('girl', save.dye.layla, save.wear.layla); if (k === 'adam') return person('adam', save.dye.adam, save.wear.adam);
    if (k.startsWith('pal')) { const f = pal(k); return person('girl', f.dye, f.wear); } if (k.startsWith('char')) { const c = char(k); return c ? person(c.sp, c.dye, c.wear) : holder(Quest.BIT.star); }
    if (k.startsWith('kin')) { const d = holder(''), a = Family.people().find(p => p.id === k.slice(3)); if (a) d.append(Family.art(a.id)); return d; } if (k.startsWith('pet')) return holder(World.petArt(save.pets[+k.slice(3)] || save.pets[0]));
    if (k.startsWith('dye')) { const [, sp, main, top, hair, head] = k.split('.'); return person(sp, { main: +main, top: +top, hair: +hair }, head ? { [WEAR[head][0]]: head } : {}); } // dye.girl.1.2.3.crown: somebody from a book
    if (k.startsWith('draw:')) return holder(Studio.ART[k.slice(5)]()); if (k.startsWith('art')) { const a = save.art.find(q => q.id === k); return holder(a ? `<img src="${a.cut || a.src}" alt="">` : Quest.BIT.star); } if (k.startsWith('sea') && window.Aqua) return holder(Aqua.art(k.slice(3)));
    return holder(k.startsWith('it:') ? Heart.art(k.slice(3)) : ITEMS[k] ? ITEMS[k][3] : Heart.art(k));
  }
  const width = k => k === 'layla' || k.startsWith('pal') || k.startsWith('dye.girl') ? 21 : k === 'adam' || k.startsWith('dye.adam') ? 18 : k.startsWith('char') ? (char(k) || {}).sp === 'adam' ? 18 : 21 : k.startsWith('kin') ? 20 : k.startsWith('pet') ? 14 : 16;
  const who = (pets = 1) => ['layla', 'adam', ...M.chars.map(c => 'char' + c.id), ...Family.friends().map((f, i) => 'pal' + i), ...Family.people().map(p => 'kin' + p.id), ...(pets ? save.pets.map((p, i) => 'pet' + i) : [])];
  const PLACES = { living: 'Living room', myroom: 'My room', kitchen: 'Kitchen', bedroom: 'Bedroom', pool: 'Pool', loft: 'Attic', library: 'Library', club: 'Clubhouse', noodlebar: 'Noodle house', sea: 'Under the sea', moon: 'Moon room', beach: 'Beach', dubai: 'The city', market: 'Market', film: 'Theatre', boutique: 'Boutique', pets: 'Pet center' };

  /* ---------- a picture with people, things and words: for comics, books, posts and the scrapbook ---------- */
  // d = { set, cast: [[who, x, y, size, flip, words]], fx }
  function panel(p, d, edit) {
    const s = box(p, 'set cpan' + (d.grey ? ' grey' : '')); s.style.backgroundImage = `url(art/${PLACES[d.set] || d.set === 'dubai' ? d.set : 'living'}.webp)`; const nodes = [];
    d.cast.forEach((c, i) => { const [k, x, y, z = 1, f] = c, n = box(s, 'puppet'), put = () => { n.style.cssText = `left:${c[1]}%;top:${c[2]}%;width:${width(k) * (c[3] || 1)}%;z-index:${Math.round(c[2])}`; }; const q = cast(k); if (f) q.style.transform = 'scaleX(-1)'; n.append(q); put(); nodes.push(n); void x; void y; void z; if (edit) edit(n, i, put, s); });
    let k = 0; d.cast.forEach(c => { if (!c[5]) return; const b = el('p', 'bubble csay', F(c[5])); b.style.left = clamp(c[1], 25, 75) + '%'; b.style.top = 4 + k++ * 17 + '%'; b.style.setProperty('--t', clamp(50 + (c[1] - clamp(c[1], 25, 75)) * 2, 10, 90) + '%'); s.append(b); });
    if (d.fx) { const b = el('b', 'cfx', d.fx); s.append(b); } return s;
  }
  const FX = ['BOOM!', 'ACHOO!', 'SPLASH!', 'SLUUURP!', 'BOING!', 'TA-DA!', 'ZZZ...', 'CRASH!'], WORDS = ['Oh no!', 'Follow me!', 'What is THAT?', 'I have an idea!', 'Hahaha!', 'Best day ever!'];
  // choose the place, who is in it, where they stand and what they say
  function panelEditor(b, d, changed) {
    let sel = 0, tab = 'Who'; const top = box(b, 'cedit'), row = box(b, 'row ctabs'), low = box(b, 'clow');
    const draw = () => { top.textContent = ''; panel(top, d, (n, i, put, s) => { n.classList.toggle('star1', i === sel); let on = 0, moved = 0; n.onpointerdown = e => { e.preventDefault(); on = 1; moved = 0; n.setPointerCapture(e.pointerId); }; n.onpointermove = e => { if (!on) return; const q = s.getBoundingClientRect(), h = n.offsetHeight / q.height * 50; if (!moved && Math.abs(e.movementX) + Math.abs(e.movementY) < 1) return; moved = 1; d.cast[i][1] = clamp((e.clientX - q.left) / q.width * 100, 4, 96); d.cast[i][2] = clamp((e.clientY - q.top) / q.height * 100 + h, 25, 104); put(); }; n.onpointerup = n.onpointercancel = () => { on = 0; if (sel !== i || moved) { sel = i; draw(); if (tab === 'Talk') show(); } }; }); if (changed) changed(d); };
    const show = () => {
      row.textContent = low.textContent = ''; for (const t of ['Who', 'Where', 'Talk', 'Sound']) btn(row, { Who: 'Who and what', Where: 'Where', Talk: 'Words', Sound: 'Sound effect' }[t], () => { tab = t; show(); }, tab === t ? 'gold' : '');
      if (tab === 'Where') { const g = box(low, 'grid'); for (const k in PLACES) { const c = btn(g, '', () => { d.set = k; draw(); only(g, c); }, 'good' + (d.set === k ? ' on' : '')); c.innerHTML = `<div class="shot" style="background-image:url(art/${k}.webp)"></div><span>${PLACES[k]}</span>`; } }
      if (tab === 'Who') { say(low, 'Up to four! Drag them in the picture.', 'small'); const g = box(low, 'grid'); for (const k of [...who(), ...save.art.filter(a => a.cut).map(a => a.id), 'ball', 'teddy', 'it:noodles', 'it:pizza', 'it:ghost', 'it:duck', 'chest', 'tent', 'disco', 'it:envelope', 'it:heart', 'it:fire', ...Object.keys(M.sea).map(s => 'sea' + s)]) { const i = d.cast.findIndex(c => c[0] === k), c = card(g, cast(k), name(k) || (ITEMS[k] || FOOD[k.slice(3)] || [k.startsWith('art') ? 'My drawing' : { pizza: 'Pizza', ghost: 'Ghost', duck: 'Duck', envelope: 'Letter', heart: 'Heart', fire: 'Fire' }[k.slice(3)] || ''])[0], () => { const i = d.cast.findIndex(c => c[0] === k); if (i >= 0) { d.cast.splice(i, 1); sel = 0; } else { if (d.cast.length > 3) return toast('Four is the limit for one picture!'); d.cast.push([k, [30, 68, 50, 86][d.cast.length] || 50, 95, 1, 0, '']); sel = d.cast.length - 1; } c.classList.toggle('on', i < 0); draw(); }, i >= 0); } }
      if (tab === 'Talk') {
        if (!d.cast.length) return say(low, 'Somebody has to be in the picture first!'); const c = d.cast[sel] || d.cast[0]; say(low, `The glowing one is talking${name(c[0]) ? ': ' + name(c[0]) : ''}. Tap somebody else to change.`, 'small'); const i = field(low, 'Words', c[5], 60, v => { c[5] = v; draw(); }, 'Type what they say'); const r = box(low, 'row'); WORDS.forEach(w => btn(r, w, () => { i.value = c[5] = w; draw(); })); btn(r, 'No words', () => { i.value = c[5] = ''; draw(); });
        const r2 = box(low, 'row'); btn(r2, 'Turn round', () => { c[4] = c[4] ? 0 : 1; draw(); }); btn(r2, 'Bigger', () => { c[3] = Math.min(2, (c[3] || 1) * 1.2); draw(); }); btn(r2, 'Smaller', () => { c[3] = Math.max(0.5, (c[3] || 1) / 1.2); draw(); });
      }
      if (tab === 'Sound') { const r = box(low, 'row'); FX.forEach(x => btn(r, x, q => { d.fx = d.fx === x ? '' : x; [...r.children].forEach(z => z.classList.toggle('gold', z === q && d.fx === x)); draw(); }, d.fx === x ? 'gold' : '')); }
    }; draw(); show();
  }
  const copy = d => JSON.parse(JSON.stringify(d));
  const sure = (t, fn) => YW.ask('Are you sure?', t, [['No, keep it', () => {}], ['Yes, throw it away', fn]]);
  const scrap = (t, d) => { M.scrap.push({ id: id('s'), t, d: Date.now(), p: d }); if (M.scrap.length > 40) M.scrap.shift(); keep(); };
  return { btn, box, say, card, only, shuffle, field, hub, room, day, today, id, name, cast, width, who, PLACES, panel, panelEditor, copy, sure, scrap, open, close: () => Shops.close(), later, wait, loop, result: Shops.kit.result, pay: Shops.kit.pay, F, M, pick, clamp, toast };
})();
