// The Big Tidy-Up: its own game with its own look. Five real rooms full of things. Every box at the top asks for one kind of thing.
// Things on top go first. What no box wants waits on the tray, and the tray is small.
window.Tidy = (() => {
  const { $, el, save, keep, tone, sfx, confetti } = YW, { pick, toast, money } = World;
  const mem = save.tidy = Object.assign({ stars: [], x: [], best: [], hard: 0 }, save.tidy), root = el('main'); root.id = 'tidy'; root.hidden = true; document.body.insertBefore(root, $('panel'));
  const add = (p, c, html) => { const n = el('div', c); if (html) n.innerHTML = html; p.append(n); return n; }, btn = (p, t, fn, c, name) => { const b = el('button', c || '', t); if (name) b.setAttribute('aria-label', name); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, R = (a, b) => a + Math.random() * (b - a);

  /* ---------- the things: a name for the box, the picture sheet, the row on it, and how big they are ---------- */
  const CAT = {
    plush: ['Soft toys', 1, 0, 1.2], ball: ['Balls', 1, 1, 1.05], book: ['Books', 1, 2, 1.1], pen: ['Pens & pencils', 1, 3, 0.95], car: ['Toy cars', 1, 4, 1.1], hat: ['Hats', 1, 5, 1.15],
    tool: ['Spoons & tools', 2, 0, 1.05], bowl: ['Bowls', 2, 1, 1.1], bottle: ['Bottles', 2, 2, 1.1], jar: ['Jam jars', 2, 3, 0.95], cake: ['Cookies & cakes', 2, 4, 0.9], candle: ['Candles', 2, 5, 1],
    shoe: ['Shoes', 3, 0, 1.15], shirt: ['T-shirts', 3, 1, 1.2], fruit: ['Fruit', 3, 2, 0.95], veg: ['Vegetables', 3, 3, 0.95], mug: ['Mugs', 3, 4, 0.95], plant: ['Plants', 3, 5, 1.1],
    cushion: ['Cushions', 4, 0, 1.3], bag: ['Handbags', 4, 1, 1.2], gift: ['Presents', 4, 2, 1.1], glasses: ['Glasses', 4, 3, 1], gadget: ['Gadgets', 4, 4, 1.05], key: ['Keys', 4, 5, 0.9],
    clock: ['Clocks', 5, 0, 1.05], music: ['Instruments', 5, 1, 1.25], shell: ['Sea treasures', 5, 2, 0.95], jewel: ['Jewelry', 5, 3, 0.85], frame: ['Picture frames', 5, 4, 1.1, [0, 1, 3, 4, 5]], lamp: ['Lamps', 5, 5, 1.1, [0, 1, 3, 4, 5]],
    dots: ['Dotted socks', 6, 0, 1.05], stripes: ['Striped socks', 6, 1, 1.05], plain: ['Plain socks', 6, 2, 1.05], glove: ['Gloves', 6, 3, 1.05], scarf: ['Scarves', 6, 4, 1.15], pants: ['Pants & shorts', 6, 5, 1.2]
  };
  const pic = (k, i) => `<i class="ytsp" style="background-image:url(art/tidy/t${CAT[k][1]}.webp);background-position:${i * 20}% ${CAT[k][2] * 20}%"></i>`;
  ITEMS.broom = ['Golden broom', 0, 6, svg('0 0 90 170', P('M45 6V96', 'none', 'stroke="#2d1b4e" stroke-width="15" stroke-linecap="round"') + P('M45 6V96', 'none', 'stroke="#ffcf33" stroke-width="7" stroke-linecap="round"') + P('M28 92H62L82 160H8Z', '#ffcf33') + P('M28 110H64M34 114L26 156M45 114V156M56 114L64 156', 'none') + P(starD(45, 126, 14), '#fff3b0'))];

  /* ---------- the rooms: q things in a box, n places on the tray, deep = how much lies in every layer ---------- */
  const L = [
    { t: 'Layla’s room', cats: 'plush ball book pen car hat shoe shirt gadget glasses', q: [5, 6], cap: 5, look: 2, r: 0.4, deep: [0.52, 0.3, 0.18], how: 'Every box collects one kind of thing. Tap a hat and it flies into the hat box. Things underneath are stuck until you take away what lies on top. If no box wants it, it waits on your tray, and only 5 things fit there. When the tray is full, you are stuck. So look first, then tap!' },
    { t: 'The kitchen', cats: 'fruit veg mug tool bowl bottle jar cake candle plant', q: [5, 7], cap: 5, look: 3, r: 0.42, deep: [0.47, 0.3, 0.15, 0.08], how: 'Deeper piles! Before you use your tray, look at the box that comes next.' },
    { t: 'The living room', cats: 'cushion mug book bag gift plant candle gadget glasses key shoe hat', q: [6, 8], cap: 5, look: 3, r: 0.45, deep: [0.4, 0.27, 0.18, 0.1, 0.05], how: 'More boxes, and many things at the very bottom. Dig where it helps you most.' },
    { t: 'Laundry day', cats: 'dots stripes plain glove scarf pants shirt shoe hat bag cushion glasses plush', q: [6, 8], cap: 5, look: 3, r: 0.45, deep: [0.38, 0.27, 0.19, 0.11, 0.05], how: 'Dotted, striped or plain? Every kind of sock has its own box, and they are all mixed up. One wrong sock costs you a place.' },
    { t: 'The old attic', cats: 'clock music shell jewel frame lamp book gift candle key ball car plush hat', q: [7, 8], cap: 4, look: 3, r: 0.45, deep: [0.38, 0.26, 0.19, 0.12, 0.05], how: 'The biggest mess of all, and only 4 places on your tray. Good luck. You will need a plan.' }
  ];
  const conf = i => mem.hard ? { ...L[i], q: L[i].q.map(n => n + 1), cap: L[i].cap - 1 } : L[i], COLS = 12, ROWS = 7;

  /* ---------- making a mess that can always be tidied: first the piles, then the solution, backwards ---------- */
  const over = (a, b) => b.z > a.z && Math.abs(a.x - b.x) < 0.72 && Math.abs(a.y - b.y) < 0.72;
  function pile(l, n) {
    const I = [], put = (x, y, z) => I.push({ x: x + R(-0.16, 0.16), y: y + R(-0.16, 0.16), z, r: R(-32, 32) }), spots = new Set(), key = (x, y) => x + y * COLS; let first = Math.round(n * l.deep[0]), tries = 0;
    let edge = Array.from({ length: 8 }, (_, i) => [Math.floor((i % 4 + Math.random()) * COLS / 4), Math.floor(((i / 4 | 0) + Math.random()) * ROWS / 2)]); edge.forEach(([x, y]) => spots.add(key(x, y)));
    while (spots.size < first && tries++ < 4000) { const [x, y] = Math.random() < 0.22 ? [Math.random() * COLS | 0, Math.random() * ROWS | 0] : pick(edge), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), a = x + d[0], b = y + d[1]; if (a < 0 || b < 0 || a >= COLS || b >= ROWS || spots.has(key(a, b))) continue; spots.add(key(a, b)); edge.push([a, b]); }
    [...spots].slice(0, first).forEach(k => put(k % COLS, k / COLS | 0, 0));
    for (let z = 1; I.length < n; z++) { // every next layer lies half on the things below it
      const low = I.filter(a => a.z === z - 1), C = []; for (let x = 0; x < COLS - 0.5; x++) for (let y = 0; y < ROWS - 0.5; y++) { const p = z % 2 ? [Math.min(COLS - 1, x + 0.5), Math.min(ROWS - 1, y + 0.5)] : [x, y], u = low.filter(a => Math.abs(a.x - p[0]) < 0.75 && Math.abs(a.y - p[1]) < 0.75).length; if (u) C.push([u + Math.random() * 1.5, p]); }
      const m = z >= l.deep.length ? n - I.length : Math.round(n * l.deep[z]); C.sort((a, b) => b[0] - a[0]).slice(0, Math.min(n - I.length, Math.max(1, m))).forEach(c => put(c[1][0], c[1][1], z)); if (z > 14) { while (I.length < n) put(Math.random() * COLS | 0, Math.random() * ROWS | 0, z); }
    } return I;
  }
  const wants = l => mix(l.cats.split(' ')).map(k => ({ k, t: CAT[k][0], n: l.q[0] + Math.random() * (l.q[1] - l.q[0] + 1) | 0 }));
  function make(i) {
    const l = conf(i), W = wants(l), I = pile(l, W.reduce((s, b) => s + b.n, 0)), M = W.length, need = W.map(b => b.n), wait = [], gone = new Set(), looks = {}; let act = [0, 1], nx = 2;
    const drop = b => { if (--need[b]) return; act = act.filter(q => q !== b); if (nx < M) { const c = nx++; act.push(c); let w; while ((w = wait.indexOf(c)) >= 0) { wait.splice(w, 1); drop(c); } } };
    while (gone.size < I.length) {
      const p = pick(I.filter(a => !gone.has(a) && !I.some(b => !gone.has(b) && over(a, b)))), later = []; for (let b = nx; b < Math.min(M, nx + l.look); b++) if (need[b] > wait.filter(w => w === b).length) later.push(b);
      gone.add(p); const b = later.length && wait.length < l.cap - 1 && Math.random() < l.r ? pick(later) : -1; if (b >= 0) { p.k = W[b].k; wait.push(b); } else { const c = pick(act); p.k = W[c].k; drop(c); }
    }
    return { i, l, I: I.map((a, id) => { const q = looks[a.k] = looks[a.k] && looks[a.k].length ? looks[a.k] : mix([...(CAT[a.k][4] || [0, 1, 2, 3, 4, 5])]); return { ...a, id, v: q.pop() }; }), W, par: 9 };
  }

  /* ---------- the rules, without any pictures: the robots in the tests play with these too ---------- */
  const begin = s => ({ s, cap: s.l.cap, I: s.I.map(a => ({ ...a, gone: 0 })), box: s.W.slice(0, 2).map(w => ({ ...w, got: [] })), nx: 2, shelf: [], puts: 0, full: 0, help: 0, t: 0 });
  const above = (g, a) => g.I.filter(b => !b.gone && over(a, b)), free = (g, a) => !a.gone && !g.I.some(b => !b.gone && over(a, b)), home = (g, k) => g.box.find(b => b && b.k === k), left = g => g.I.filter(a => !a.gone).length;
  const stuck = g => g.shelf.length >= g.cap && !g.I.some(a => free(g, a) && home(g, a.k));
  function take(g, a) { // puts one thing away and says what happened: a list of steps for the screen to play
    if (!free(g, a)) return [['blocked', a, above(g, a)]]; const b = home(g, a.k), out = []; if (!b && g.shelf.length >= g.cap) return [['noroom', a]];
    a.gone = 1; if (b) { b.got.push(a); out.push(['box', a, g.box.indexOf(b)]); done(g, b, out); } else { g.shelf.push(a); g.puts++; out.push(['shelf', a]); } return out;
  }
  function fresh(g, i, out) { const w = g.s.W[g.nx++], n = g.box[i] = w ? { ...w, got: [] } : null; if (!n) return; for (const a of [...g.shelf]) if (a.k === n.k) { g.shelf.splice(g.shelf.indexOf(a), 1); n.got.push(a); out.push(['hop', a, i]); } done(g, n, out); }
  function done(g, b, out) { if (b.got.length < b.n) return; const i = g.box.indexOf(b); g.full++; out.push(['full', i, b]); fresh(g, i, out); }
  function third(g) { const out = []; g.third = 1; g.help++; g.box.push(null); fresh(g, 2, out); return out; }
  function wider(g) { g.wide = 1; g.help++; g.cap += 2; }
  /* A careful robot plays every new mess first. It must be possible without help, and its best try decides what three stars ask for. */
  function robot(s) {
    const g = begin(s); for (let n = 0; left(g) && n < 600; n++) {
      if (stuck(g)) return 0; const A = g.I.filter(a => free(g, a)), under = a => g.I.filter(b => !b.gone && over(b, a) && !g.I.some(c => c !== a && !c.gone && over(b, c))), nx = g.s.W[g.nx], fit = A.filter(a => home(g, a.k));
      take(g, (fit.length ? fit : A).map(a => { const u = under(a); return [u.length + (fit.length ? 0 : u.filter(b => home(g, b.k)).length * 4 + (nx && nx.k === a.k ? 3 : 0)) + Math.random() * 0.5, a]; }).sort((p, q) => q[0] - p[0])[0][1]);
    } return g.puts + 1;
  }
  function mess(i) { let s; for (let n = 0; n < 14; n++) { s = make(i); const t = [1, 2, 3, 4, 5].map(() => robot(s)).filter(Boolean); if (t.length > 1) { s.par = Math.min(...t) + 1; return s; } } return s; }

  /* ---------- the first page: five rooms ---------- */
  let G = null, seed = null; const open = i => i === 0 || (mem.stars[i - 1] || 0) > 0, got = () => mem.hard ? mem.x : mem.stars, starRow = n => `<span class="ytstars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function show() { Shops.close(); $('home').hidden = $('book').hidden = true; if (window.Town) Town.hide(); root.hidden = false; $('toast').hidden = true; root.textContent = ''; }
  function menu() {
    G = null; show(); root.className = 'ytmenu'; const S = got(), all = L.every((l, i) => mem.stars[i] > 0), h = add(root, 'ythead'); btn(h, '‹', leave, 'ytround', 'Leave the game'); h.append(el('h1', '', 'The Big Tidy-Up')); add(h, 'ytsum', `${starRow(1).replace(/<i class=""><\/i>/g, '')}<b>${S.reduce((a, v) => a + (v || 0), 0)} / 15</b>`);
    root.append(el('p', 'ytlead', mem.hard ? 'Extra messy: more things and one place less on your tray.' : 'Five rooms. A terrible mess. No hurry at all.')); const g = add(root, 'ytrooms');
    L.forEach((l, i) => { const c = btn(g, '', () => open(i) ? start(i) : toast('Tidy the room before this one first!'), 'ytroom' + (open(i) ? '' : ' yshut')); c.style.backgroundImage = `url(art/tidy/r${i + 1}.webp)`; add(c, 'ytcap', `<small>Room ${i + 1}</small><b>${l.t}</b>${open(i) ? starRow(S[i] || 0) : '<em>Locked</em>'}`); });
    if (all) btn(add(root, 'ytfoot'), mem.hard ? 'Back to the normal mess' : 'Try the extra messy rooms', () => { mem.hard = mem.hard ? 0 : 1; keep(); menu(); }, 'ytbtn');
  }
  function leave() { G = null; root.hidden = true; root.textContent = ''; YW.show('home'); }
  function sheet(title, text, acts, top) { const o = add(root, 'ytover'), c = add(o, 'ytsheet'); c.setAttribute('role', 'dialog'); if (top) add(c, 'yttop', top); c.append(el('h2', '', title)); if (text) c.append(el('p', '', text)); const r = add(c, 'ytacts'); acts.forEach(([t, fn, k]) => btn(r, t, () => { o.remove(); fn(); }, 'ytbtn' + (k ? ' ' + k : ''))); const f = r.querySelector('button'); if (f) f.focus({ preventScroll: true }); return c; }

  /* ---------- a room ---------- */
  let field, room, boxes, tray, goal, nodes, zoom = 1, quiet = 0, sayT; const maps = {};
  function start(i, again) { if (!again || !seed || seed.i !== i) seed = mess(i); G = begin(seed); zoom = 1; show(); build(); const l = seed.l, first = !(got()[i]); G.over = 1; const go = () => { if (G) G.over = 0; }; sheet(l.t, first ? l.how.replace('only 5 things', `only ${l.cap} things`).replace('only 4 places', `only ${l.cap} places`) : '', [['Start tidying', go, 'main'], ['Other rooms', menu]], `${starRow(3)}<span>Use the tray ${seed.par} times or less, without extra help.</span>`); }
  function build() {
    root.className = 'ytplay'; const h = add(root, 'ythead'); btn(h, '‹', () => sheet('Leave this room?', 'The mess will still be a mess when you come back.', [['Keep tidying', () => {}, 'main'], ['Start again', () => start(G.s.i, 1)], ['Other rooms', menu]]), 'ytround', 'Leave this room'); h.append(el('h1', '', G.s.l.t)); goal = add(h, 'ytsum'); btn(h, '+', b => { zoom = zoom > 1 ? 1 : 1.6; b.textContent = zoom > 1 ? '−' : '+'; size(); }, 'ytround', 'Look closer');
    const bar = add(root, 'ytbar'); boxes = add(bar, 'ytboxes'); tray = add(bar, 'yttray'); field = add(root, 'ytfield'); room = add(field, 'ytroomin'); room.style.backgroundImage = `url(art/tidy/r${G.s.i + 1}.webp)`;
    nodes = G.I.map(a => { const b = el('button', 'ytthing'); b.innerHTML = pic(a.k, a.v); b.setAttribute('aria-label', CAT[a.k][0]); b.onclick = e => { e.stopPropagation(); tap(a); }; room.append(b); alpha(CAT[a.k][1]); return b; }); room.onclick = e => { const a = hit(e); if (a) tap(a); }; size(); draw(); field.scrollLeft = (room.offsetWidth - field.clientWidth) / 2;
  }
  function size() { if (!G || !field || field.clientHeight < 40) return; const w = field.clientWidth, h = field.clientHeight, mx = (field.scrollLeft + w / 2) / (room.offsetWidth || w), my = (field.scrollTop + h / 2) / (room.offsetHeight || h); let rw = Math.max(w, h * 1.4), rh = Math.max(h, rw / 1.92); rw *= zoom; rh *= zoom; room.style.width = rw + 'px'; room.style.height = rh + 'px'; const u = Math.min(rw * 0.94 / COLS, rh * 0.9 / ROWS); room.style.setProperty('--u', u + 'px'); G.u = u; field.scrollLeft = mx * rw - w / 2; field.scrollTop = my * rh - h / 2; place(); }
  const place = () => G.I.forEach((a, i) => { nodes[i].style.left = 3 + (a.x + 0.5) / COLS * 94 + '%'; nodes[i].style.top = 8 + (a.y + 0.5) / ROWS * 86 + '%'; });
  addEventListener('resize', () => size());
  function alpha(n) { if (maps[n]) return; const m = maps[n] = {}, im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 360; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 360, 360); m.d = x.getImageData(0, 0, 360, 360).data; } catch (e) { m.d = null; } }; im.src = `art/tidy/t${n}.webp`; }
  function hit(e) { // the thing you really see under your finger, not the empty corner of its picture
    const o = room.getBoundingClientRect(), px = e.clientX - o.left, py = e.clientY - o.top, L = []; G.I.forEach((a, i) => { if (a.gone) return; const n = nodes[i], s = n.offsetWidth, dx = px - n.offsetLeft, dy = py - n.offsetTop, t = -a.r * Math.PI / 180, x = (dx * Math.cos(t) - dy * Math.sin(t)) / s + 0.5, y = (dx * Math.sin(t) + dy * Math.cos(t)) / s + 0.5; if (x < 0 || y < 0 || x > 1 || y > 1) return; const m = maps[CAT[a.k][1]], q = m && m.d ? m.d[(Math.min(359, (CAT[a.k][2] + y) * 60 | 0) * 360 + Math.min(359, (a.v + x) * 60 | 0)) * 4 + 3] : 255; L.push([q > 60 ? 1 : 0, +n.style.zIndex, Math.hypot(dx, dy) / s, a]); });
    const on = L.filter(q => q[0]).sort((a, b) => b[1] - a[1])[0]; if (on) return on[3]; const near = L.filter(q => q[2] < 0.42).sort((a, b) => a[2] - b[2])[0]; return near && near[3];
  }
  function draw() {
    G.I.forEach((a, i) => { const n = nodes[i]; n.hidden = !!a.gone; if (a.gone) return; n.classList.toggle('under', !free(G, a)); n.style.zIndex = a.z * 60 + Math.round(a.y * 5) + 1; n.style.rotate = a.r + 'deg'; n.style.setProperty('--k', CAT[a.k][3]); });
    boxes.textContent = ''; for (let i = 0; i < 3; i++) { const b = G.box[i]; if (i === 2 && !G.third) { if (G.s.W[G.nx]) btn(boxes, '', () => ask3(), 'ytcrate yshut').innerHTML = '<span>Extra box</span><b>+1</b>'; continue; } const c = add(boxes, 'ytcrate' + (b ? '' : ' yvoid')); if (!b) continue; add(c, 'ytpeek', (b.got.length ? b.got.slice(-3) : [{ k: b.k, v: (CAT[b.k][4] || [0])[0], ask: 1 }]).map(a => a.ask ? `<u>${pic(a.k, a.v)}</u>` : pic(a.k, a.v)).join('')); c.append(el('span', '', b.t)); c.append(el('b', b.n - b.got.length === 1 ? 'near' : '', `${b.got.length}/${b.n}`)); }
    const nx = G.s.W[G.nx]; if (nx) add(boxes, 'ytnext', `<small>Next</small>${pic(nx.k, 0)}<span>${nx.t}</span>`);
    tray.textContent = ''; for (let i = 0; i < G.cap; i++) add(tray, 'ytslot' + (G.shelf[i] ? ' on' : ''), G.shelf[i] ? pic(G.shelf[i].k, G.shelf[i].v) : ''); if (!G.wide) btn(tray, '+2', () => askTray(), 'ytslot yshut', 'Two more places'); tray.classList.toggle('tight', G.shelf.length >= G.cap - 1);
    goal.innerHTML = `${starRow(G.help > 1 ? 1 : G.help || G.puts > G.s.par ? 2 : 3)}<b>${G.puts} / ${G.s.par}</b>`; goal.setAttribute('aria-label', `You used the tray ${G.puts} times. For three stars: ${G.s.par} or less.`);
  }
  const ask3 = () => sheet('Open a third box?', 'Three boxes at the same time make it easier. It costs you the third star.', [['Open it', () => act(third(G)), 'main'], ['No, I can do this', () => {}]]);
  const askTray = () => sheet('Two more places?', 'Your tray gets longer for this room. It costs you the third star.', [['Make it longer', () => { wider(G); sfx.pop(); draw(); }, 'main'], ['No, I can do this', () => {}]]);
  const say = t => { let s = root.querySelector('.ytsay'); if (!s) s = add(root, 'ytsay'); s.textContent = t; clearTimeout(sayT); sayT = setTimeout(() => s.remove(), 1700); }, at = n => n && n.getBoundingClientRect(), nudge = (n, c, ms = 450) => { if (!n) return; n.classList.remove(c); void n.offsetWidth; n.classList.add(c); setTimeout(() => n.classList.remove(c), ms); };
  function fly(a, from, to) {
    if (!from || !to || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const n = add(root, 'ytfly', pic(a.k, a.v)); n.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`; const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2, s = Math.min(to.width, to.height) / Math.max(1, from.width);
    n.animate([{ transform: 'none' }, { transform: `translate(${x * 0.45}px,${y * 0.6 - 30}px) scale(${(1 + s) / 2 + 0.2})` }, { transform: `translate(${x}px,${y}px) scale(${s})` }], { duration: 330, easing: 'cubic-bezier(.4,0,.3,1)' }); setTimeout(() => n.remove(), 320);
  }
  function tap(a) { quiet = 0; if (!G || G.over || root.querySelector('.ytover')) return; act(take(G, a), a); }
  function act(out, a) {
    const g = G, n = a && nodes[a.id], from = at(n), slot = at(tray.children[g.shelf.length - (out.some(o => o[0] === 'shelf') ? 1 : 0)]), bx = [...boxes.children].map(at), old = [...tray.children].map(at); draw();
    for (const [w, x, y] of out) {
      if (w === 'blocked') { sfx.bump(); nudge(n, 'no'); y.forEach(b => nudge(nodes[b.id], 'hey')); } if (w === 'noroom') { sfx.bump(); nudge(tray, 'no'); say('Your tray is full'); }
      if (w === 'box') { fly(x, from, bx[y]); tone(440 + g.box.reduce((s, b) => s + (b ? b.got.length : 0), 0) * 45, 0.12, 'sine', 0, 0, 0.12); } if (w === 'shelf') { fly(x, from, slot); sfx.tick(); } if (w === 'full') { sfx.star(); nudge(boxes.children[x], 'full', 600); } if (w === 'hop') fly(x, old[0], bx[y] || bx[1]);
    }
    if (!left(g) && !g.shelf.length) return win(); if (stuck(g)) lost();
  }
  setInterval(() => { // after 15 quiet seconds something useful starts to glow
    if (!G || G.over || root.hidden || document.hidden || root.querySelector('.ytover')) return quiet = 0; if (++quiet % 15) return; const a = G.I.find(a => free(G, a) && home(G, a.k)); if (!a) return; const n = nodes[a.id], r = at(n), f = at(field); if (r.left < f.left || r.right > f.right || r.top < f.top || r.bottom > f.bottom) field.scrollTo({ left: n.offsetLeft - f.width / 2, top: n.offsetTop - f.height / 2, behavior: 'smooth' }); nudge(n, 'yglow', 2800);
  }, 1000);
  function lost() {
    const g = G; g.over = 1; sfx.door(); nudge(tray, 'no'); setTimeout(() => { if (G !== g) return; const go = fn => () => { g.over = 0; fn(); if (!g.over && stuck(g)) lost(); }, L = []; if (!g.wide) L.push(['Two more places', go(() => { wider(g); sfx.pop(); draw(); })]); if (!g.third && g.s.W[g.nx]) L.push(['Open a third box', go(() => act(third(g)))]);
      sheet('Your tray is full', `And no box wants what you can reach. ${left(g)} things to go. ` + (L.length ? 'Take some help, or try the same mess again: now you know what is underneath.' : 'Try the same mess again: now you know what is underneath.'), [['Same mess again', () => start(g.s.i, 1), 'main'], ...L, ['A new mess', () => start(g.s.i)], ['Other rooms', menu]]); }, 500);
  }
  function win() {
    const g = G, i = g.s.i, S = got(), n = g.help > 1 ? 1 : g.help || g.puts > g.s.par ? 2 : 3, first = !S[i], coins = (first ? 10 + i * 5 : 3) + n * (mem.hard ? 4 : 2); g.over = 1; if (n > (S[i] || 0)) S[i] = n; keep(); root.classList.add('clean'); sfx.win(); Heart.hit('tidy'); if (first && !mem.hard) Heart.note('tidy-' + i, `You finished “${g.s.l.t}” in The Big Tidy-Up. Every single thing is in its box!`);
    let gift = ''; if (!mem.gift && L.every((l, k) => mem.stars[k] > 0)) { mem.gift = 1; save.bag.broom = (save.bag.broom || 0) + 1; keep(); gift = ' And you won the Golden Broom for your house! Find it under Decorate.'; }
    setTimeout(() => { if (G !== g) return; money(coins); if (n > 2) confetti(); const more = i < L.length - 1; sheet(n > 2 ? 'Perfectly tidy' : 'All tidy', `You used the tray ${g.puts} times. ${n > 2 ? '' : g.help ? 'Can you do it without help? ' : `Three stars need ${g.s.par} or less. `}+${coins} coins.${gift}`, [more ? ['Next room', () => start(i + 1), 'main'] : ['All rooms', menu, 'main'], ['Same mess again', () => start(i, 1)], ['A new mess', () => start(i)], ...(more ? [['Other rooms', menu]] : [])], starRow(n)).parentNode.classList.add('low'); }, 1700);
  }
  return { menu, start, leave, L, sim: { make, mess, begin, take, free, home, stuck, left, over, third, wider }, now: () => G, mem };
})();
