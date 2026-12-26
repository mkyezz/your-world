// The heart of the house: family visits, letters from Dad, the Giggle Collection, medals, the secret box and Layla's small habits.
window.Heart = (() => {
  const { $, el, save, keep, tone, sfx, confetti } = YW, { pick, clamp, toast, money, person } = World, F = Family.fill, st = $('stage');
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; }, box = (p, c, html) => { const d = el('div', c); if (html) d.innerHTML = html; p.append(d); return d; };

  /* ---------- save: everything new lives in save.me, so older games keep all they had ---------- */
  const base = { v: 1, intro: 0, ev: {}, gig: {}, let: {}, letT: 0, diary: [], team: { noodle: 0, pizza: 0 }, pals: {}, dare: null, dares: 0, secret: null, tidy: 0, meet: 0 };
  const M = save.me = Object.assign(base, save.me || {}); for (const k of ['ev', 'gig', 'let', 'pals']) if (!M[k]) M[k] = {}; if (!Array.isArray(M.diary)) M.diary = []; if (!M.team) M.team = { noodle: 0, pizza: 0 };
  const S = () => window.Town ? Town.S : null, sum = o => Object.values(o).reduce((a, b) => a + b, 0);

  /* ---------- counting, for letters, medals and notebook messages ---------- */
  function stats() {
    const n = o => Object.keys(o || {}).length, T = S(), e = M.ev, own = save.put.studio || [];
    return { art: Math.max(save.art.length, e.paint || 0), hung: own.filter(o => String(o.id).startsWith('art')).length, films: save.films.length, gig: Object.keys(M.gig).length, stars: YW.total(), swim: e.swim || (save.best.swim ? 1 : 0), swimwin: save.best.swim || 0, cook: e.cook || save.cooked.length, recipes: save.cooked.length, give: (e.give || 0) + (save.stamps || 0), b: T ? T.b.filter(b => !b.site).length : 0, ch: T ? T.ch : 0, paws: Object.keys(save.paws).length, seen: sum(Object.values(save.seen).map(l => l.length)), tries: e.try || 0, noodle: M.team.noodle, pizza: M.team.pizza, letter: waiting() ? 1 : 0, secret: M.secret ? 1 : 0, dares: M.dares, stadium: e.stadium || 0, hour: new Date().getHours(), pets: save.pets.length, coins: save.coins, read: n(M.read), ends: e.ending || 0, books: (M.books || []).length, comics: (M.comics || []).length, chars: (M.chars || []).length, shows: e.show || 0, found: n(M.found), moon: M.moon ? 1 : 0, stars2: n(M.sky), sea: n(M.sea), treasure: M.aq ? n(M.aq.tr) : 0, song: M.aq ? M.aq.song : 0, rescue: e.rescue || 0, shifts: e.nshift || 0, combo: n(M.combo), dishes: (M.menu || []).length, eggs: e.omelette || 0, truce: e.truce || 0, posts: e.post || 0, missions: Object.values(M.miss || {}).filter(q => q.done).length, things: M.club ? n(M.club.thing) : 0, handshake: e.shake || 0, living: e.pal || 0 };
  }
  function holds(rule, s = stats()) { // 'art>=1 & gig<3', a missing word counts as 0
    return !rule || rule.split('&').every(r => { const m = /^\s*(\w+)\s*(>=|<=|=|>|<)\s*(\w+)\s*$/.exec(r); if (!m) return false; const a = s[m[1]] || 0, b = isNaN(m[3]) ? s[m[3]] || 0 : +m[3]; return m[2] === '>=' ? a >= b : m[2] === '<=' ? a <= b : m[2] === '>' ? a > b : m[2] === '<' ? a < b : a === b; });
  }
  const today = () => new Date().toDateString();
  function note(id, t) { if (M.diary.some(d => d.id === id)) return; M.diary.push({ id, t, d: Date.now() }); if (M.diary.length > 90) M.diary.splice(1, 1); keep(); }

  // the game tells us what Layla does; the notebook remembers the first time
  const FIRST = { paint: 'You painted your first picture and hung it on the wall.', film: 'You made your first film. {bro} asked where his chair was.', swim: 'You swam your first race against {bro}.', give: 'You helped a friend, just because.', cook: 'You cooked something. The kitchen survived.', page: 'You drew a line, and Candy came home on it.', pizza: 'You worked a whole shift at the pizza place.', dig: 'You dug up a treasure on the beach.', trick: 'You taught a pet its first tricks.', nshift: 'Your noodle house opened its doors for the very first time.', omelette: 'You made breakfast for everybody. Three omelettes, zero disasters. Almost.', shake: 'You learned the secret handshake of your best friends.', mission: 'You solved your first secret mission.', silly: 'You and your friends made up a story that makes no sense at all.', mural: 'You painted a wall together with your friends.', chat: 'You sat with your friends and talked about important nonsense.', ending: 'You found the ending of a book in which you choose the way yourself.', solved: 'You solved a mystery in the library.', ring: 'You swam through all ten rings.', fit: 'You designed your first outfit.' };
  function hit(ev, n = 1) { M.ev[ev] = (M.ev[ev] || 0) + n; if (FIRST[ev]) note('first-' + ev, F(FIRST[ev])); const d = M.dare; if (d && d.ev === ev && !d.done && (d.got = (d.got || 0) + n) >= d.n) { d.done = 1; setTimeout(() => toast('Dad’s challenge is done! Go and tell him.'), 2800); } keep(); }
  { const old = Quest.hit; Quest.hit = (e, d) => { old(e, d); hit(e); }; }
  { const old = Quest.touch; Quest.touch = i => { old(i); hit('spot'); }; }

  /* ---------- pictures ---------- */
  const PROP = {
    ghost: svg('0 0 80 90', P('M10 84V38C10 0 70 0 70 38V84L58 74L49 84L40 74L31 84L22 74Z', '#fff') + E(30, 38, 6, 9, '#2d1b4e', 0) + E(50, 38, 6, 9, '#2d1b4e', 0) + E(40, 54, 6, 5, '#ff8fa3')), duck: svg('0 0 90 80', P('M12 44C4 72 78 78 82 46C84 36 74 34 66 44C60 46 56 42 56 36Z', '#ffd43d') + C(40, 26, 20, '#ffd43d') + P('M20 26L2 30L20 38Z', '#ff8a2b') + C(34, 22, 4, '#2d1b4e', 0) + P('M44 54C52 64 64 62 68 52', 'none')),
    boot: svg('0 0 90 70', P('M20 6H48L52 28C72 32 84 38 84 54H10C10 34 18 24 20 6Z', '#3d5bf0') + P('M30 14H46M32 24H50', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"') + P('M16 54V64M34 54V64M54 54V64M74 54V64', 'none', 'stroke="#2d1b4e" stroke-width="7" stroke-linecap="round"')), bag: svg('0 0 90 90', P('M24 38C24 2 66 2 66 38', 'none', 'stroke="#2d1b4e" stroke-width="10"') + P('M24 38C24 2 66 2 66 38', 'none', 'stroke="#ffcf4a" stroke-width="4"') + B(10, 36, 70, 48, 14, '#ff9fc2') + [22, 45, 68].map(x => C(x, 60, 9, '#fff3b0') + C(x, 60, 4, '#5aa9ff', 0)).join('')),
    pizza: svg('0 0 100 60', E(50, 32, 46, 24, '#e8a04e') + E(50, 30, 38, 18, '#ffd84a', 0) + [[32, 26], [54, 22], [66, 34], [44, 36]].map(a => E(a[0], a[1], 7, 4, '#ff5b4d')).join('')), art: svg('0 0 90 70', B(4, 4, 82, 62, 4, '#c98a4a') + B(13, 13, 64, 44, 2, '#fff8e6') + C(30, 30, 8, '#ffcf33') + P('M16 56L38 38L52 50L62 42L76 56Z', '#58c46a')),
    noodle: svg('0 0 100 60', P('M6 34C16 6 28 6 36 30S56 56 66 30S88 8 94 26', 'none', 'stroke="#2d1b4e" stroke-width="17" stroke-linecap="round"') + P('M6 34C16 6 28 6 36 30S56 56 66 30S88 8 94 26', 'none', 'stroke="#ffe08a" stroke-width="9" stroke-linecap="round"') + C(90, 20, 2.6, '#2d1b4e', 0) + C(97, 24, 2.6, '#2d1b4e', 0)),
    envelope: svg('0 0 100 76', B(4, 6, 92, 64, 8, '#fff3dc') + P('M6 12L50 44L94 12', 'none') + P(heartD(50, 40, 13), '#ff5b7d')), bookin: svg('0 0 120 70', P('M60 14C44 2 20 4 6 10V62C22 56 44 56 60 66C76 56 98 56 114 62V10C100 4 76 2 60 14Z', '#ff7fb0') + P('M60 14V66M18 20L48 22M18 32L48 34M72 22L102 20M72 34L102 32', 'none')), pad: svg('0 0 120 80', B(14, 8, 78, 60, 5, '#fff8e6') + P('M28 50C36 20 50 60 60 34S78 40 80 26', 'none', 'stroke="#ff5fa2" stroke-width="5" stroke-linecap="round"') + P('M78 40L104 10L112 18L88 48L76 52Z', '#ffcf33')),
    dream: svg('0 0 130 110', C(26, 96, 5, '#fff') + C(40, 84, 8, '#fff') + P('M30 66C4 60 12 26 40 30C46 2 96 0 98 28C126 30 124 66 98 66Z', '#fff') + `<g transform="translate(42 16) scale(.72)">${FOOD.noodles[2]}</g>`), laugh: svg('0 0 80 80', C(40, 40, 35, '#ffd43d') + P('M16 32L28 27M64 32L52 27M18 36L29 36M62 36L51 36', 'none', 'stroke="#2d1b4e" stroke-width="5" stroke-linecap="round"') + P('M20 44H60C58 66 22 66 20 44Z', '#7a2338') + P('M28 58C34 52 46 52 52 58C46 64 34 64 28 58Z', '#ff8fa3', '') + P('M12 42C4 50 6 58 12 58C18 58 18 50 12 42ZM68 42C76 50 74 58 68 58C62 58 62 50 68 42Z', '#6fd3ff'))
  };
  const art = k => PROP[k] || Quest.BIT[k] || (FOOD[k] ? food(k) : ITEMS[k] ? ITEMS[k][3] : WEAR[k] ? wearIcon(k) : PROP.laugh);

  /* ---------- who stands where ---------- */
  let show = 0, playing = 0, last = '', still = 0;
  const actor = k => World.actor(k), on = id => id === show && !$('home').hidden, sleep = ms => new Promise(ok => setTimeout(ok, ms));
  function hush() { return playing || document.querySelector('dialog[open]'); }
  function dress(room, stage, x) {
    show++; playing = 0; still = 0; const id = show; envelope(); if (room === 'city') return;
    face(room, stage); const busy = Quest.friend(room) || (window.Mystery && Mystery.guest(room)); if (busy) return;
    const seat = x > 50 ? 25 : 74, y = 80; let who = null;
    if (M.intro && !M.meet && room === 'living') { M.meet = 1; keep(); const mum = Family.people().find(p => p.id === 'mum'), dad = Family.people().find(p => p.id === 'dad'); if (mum) World.addActor('kin', x > 50 ? 38 : 30, y, mum); if (dad) World.addActor('kin', seat, y + 2, dad); return; }
    const list = Family.people().filter(p => p.rooms.includes(room)).concat(M.intro && ['studio', 'pool', 'attic', 'beach', 'library'].includes(room) ? Family.friends() : []).concat(M.intro && window.Studio && !['club', 'moon'].includes(room) ? (M.chars || []).map(c => ({ id: 'ch' + c.id, name: c.name, sp: c.sp, dye: c.dye, wear: c.wear, lines: Studio.linesOf(c) })) : []).filter(p => p.id !== last); if (list.length && Math.random() < 0.5) who = pick(list);
    if (who) { last = who.id; World.addActor('kin', seat, y, who); } else last = '';
  }
  function chips(room, add) { const k = actor('kin'); if (k) add('Talk to ' + k.pet.name, () => meet(k), 'pinkb'); }
  const kinFace = p => { const d = el('div', 'kinface'); d.append(p.sp ? person(p.sp, p.dye, p.wear) : Family.art(p.id)); return d; };
  function tap(a) { World.act(a.n, 'hop'); sfx.boing(); meet(a); }
  function meet(a) { World.walk('layla', a.x > 50 ? a.x - 13 : a.x + 13, a.y, () => $('panel').open || talk(a.pet)); }

  /* ---------- talking to the family ---------- */
  let line = {};
  function talk(p, say) {
    const b = Shops.open(p.name, 'center'), d = box(b, 'misosays kinsay'); d.append(kinFace(p)); const i = line[p.id] = ((line[p.id] === undefined ? Math.floor(Math.random() * p.lines.length) : line[p.id]) + 1) % p.lines.length; d.append(el('p', 'bubble', F(say || p.lines[i]))); const r = box(b, 'row');
    btn(r, 'Hug!', () => { sfx.star(); hit('hug'); for (let k = 0; k < 7; k++) { const h = box(b, 'hugh', Quest.BIT.heart); h.style.left = 20 + Math.random() * 60 + '%'; h.style.animationDelay = k * 0.08 + 's'; setTimeout(() => h.remove(), 1800); } d.querySelector('.bubble').textContent = pick(['Best hug of the day!', 'One more. Just to be sure.', 'You give the best hugs in the world.', 'I needed that!']); }, 'pinkb');
    const more = { mum: ['Have some tea', () => { hit('tea'); fly(b, ['drop', 'leaf', 'heart']); d.querySelector('.bubble').textContent = F(pick(['Careful, it is hot. Now, tell me one good thing and one silly thing.', 'The best tea is {tea}. The second best is also {tea}.', 'I put in a leaf for every time you laughed today. The cup is mostly leaves.'])); }], dad: ['A challenge, please!', () => dare(p)], gran: ['Tell me a secret', () => tale('gran')], grandpa: ['Tell me a story!', () => tale('grandpa')], uncle: ['Ice cream!', () => ice(d)] }[p.id]; if (more) btn(r, ...more, 'gold'); else btn(r, 'Tell me more', () => talk(p), 'gold');
    const tale = k => { d.querySelector('.bubble').textContent = pick(CONTENT.family.tales[k]); hit('tale'); }; btn(r, 'See you later!', () => Shops.close());
  }
  const fly = (b, ks) => { for (let k = 0; k < 6; k++) { const h = box(b, 'hugh', art(ks[k % ks.length])); h.style.left = 20 + Math.random() * 60 + '%'; h.style.animationDelay = k * 0.09 + 's'; setTimeout(() => h.remove(), 1900); } };
  function ice(d) { const q = d.querySelector('.bubble'); fly(d.parentNode, ['berry', 'heart', 'milk']); if (M.ice === today()) { q.textContent = 'You already had one today! ...Fine. A tiny one. Nobody saw it.'; return; } M.ice = today(); const T = S(); if (T) T.barn.icecream = (T.barn.icecream || 0) + 1; else save.pantry.berry = (save.pantry.berry || 0) + 1; keep(); q.textContent = T ? 'One for you, and one for your barn. Use it for something delicious!' : 'And some strawberries for your kitchen!'; }
  function dare(p) {
    const D = CONTENT.family.dares; if (M.dare && M.dare.done) { const c = 15; M.dares++; note('dare-' + M.dares, F('You finished one of Dad’s silly challenges: ' + M.dare.t)); M.dare = null; keep(); money(c); confetti(); sfx.win(); return talk(p, 'You really did it! I am so impressed that I dropped my sandwich. Here are 15 coins!'); }
    if (!M.dare) { const i = M.dareN = ((M.dareN === undefined ? -1 : M.dareN) + 1) % D.length; M.dare = { ...D[i], got: 0 }; keep(); }
    talk(p, (M.dare.got ? 'You are on your way! ' : 'Here is my challenge: ') + F(M.dare.t));
  }

  /* ---------- letters from Dad ---------- */
  const waiting = () => Family.letters().find(l => M.let[l.id] && !M.let[l.id].read);
  function post() { // one letter at a time, never two in a row
    if (!M.intro || waiting() || Date.now() - M.letT < 150e3) return; const s = stats(), l = Family.letters().find(l => l.when && !M.let[l.id] && holds(l.when, s)); if (!l) return; M.let[l.id] = { d: Date.now(), read: 0 }; keep(); envelope(1);
  }
  const mail = el('button', 'mail'); mail.id = 'mail'; mail.hidden = true; mail.innerHTML = PROP.envelope; mail.setAttribute('aria-label', 'A letter for you'); $('home').append(mail); mail.onclick = () => { const l = waiting(); if (l) { sfx.key(); read(l); } };
  const nb = el('button', 'nbook'); nb.id = 'nbook'; nb.innerHTML = '<img src="art/p9.webp" alt="">'; nb.setAttribute('aria-label', 'The magical notebook'); $('home').append(nb); nb.onclick = () => { sfx.key(); Notebook.open(); };
  function envelope(news) { const l = waiting(); mail.hidden = !l; if (l && news) { sfx.key(); toast('A letter is waiting for you!'); } }
  function read(l, then) { const m = M.let[l.id] = M.let[l.id] || { d: Date.now(), read: 0 }; if (!m.read) { m.read = 1; M.letT = Date.now(); note('letter-' + l.id, 'You read a letter from Dad: “' + l.t + '”'); keep(); } envelope(); letter(l, then); }
  // the letter itself: a sheet of paper that writes itself, one paragraph after the other
  function letter(l, then) {
    if ($('letter')) return; const d = el('dialog'); d.id = 'letter'; const sheet = box(d, 'sheet'), out = () => { const t = $('toast'); if (d.contains(t)) document.body.append(t); d.close(); d.remove(); }, end = () => { out(); if (then) then(); }; d.addEventListener('cancel', e => { e.preventDefault(); end(); }); sheet.append(el('h2', '', l.t));
    const ps = F(l.x).split(/\n\s*\n/).filter(t => t.trim()); ps.forEach((t, i) => { const p = el('p', i === ps.length - 1 && !/^P\.?\s?S/i.test(t) || /^(Daddy|Dad|Love|With love)/.test(t) ? 'lsign' : '', t.trim()); p.style.animationDelay = 0.25 + i * 0.45 + 's'; if (/^P\.?\s?S/i.test(t)) { p.className = 'lps'; if (l.id === 'open') { const b = el('button', 'psball'); b.innerHTML = ITEMS.ball[3]; b.setAttribute('aria-label', 'A small football'); let n = 0; b.onclick = () => { sfx.boing(); World.act(b, 'hop'); if (++n < 3) return; out(); stadium(then); }; p.append(b); } } sheet.append(p); });
    const r = box(d, 'row'); btn(r, 'Close the letter', end, 'gold'); document.body.append(d); d.showModal(); sheet.scrollTop = 0; for (const e of ['scroll', 'pointerdown', 'wheel']) sheet.addEventListener(e, () => sheet.scrollTop > 40 || e === 'pointerdown' ? sheet.classList.add('allin') : 0, {passive: true}); sfx.key();
  }

  /* ---------- the stadium that absolutely does not exist ---------- */
  function stadium(then) {
    const first = !M.ev.stadium; hit('stadium'); if (first) note('stadium', F('You found the secret football stadium. {bro} was already there. In goal.')); const b = Shops.open('Absolutely not a stadium', 'center stad'); if (then) Shops.ret(then); box(b, 'field', `<img src="art/adam.webp" alt="" class="keeper"><i class="fball">${ITEMS.ball[3]}</i>`);
    b.append(el('p', 'bubble', F(first ? '{bro}: “HOW DID YOU FIND IT?! This is a SECRET stadium. I have been guarding it for three days. And I am very hungry.”' : '{bro}: “You again! Did anybody follow you? Good. Shoot!”'))); if (first) { sfx.win(); confetti(); } const r = box(b, 'row'); btn(r, F('Shoot at {bro}!'), () => { Shops.close(); if (then) then(1); Play.start('pitch'); }, 'gold'); btn(r, 'I saw nothing', () => { Shops.close(); if (then) then(); });
  }

  /* ---------- the Giggle Collection ---------- */
  let G = null; const list = () => Family.giggles();
  function face(room, stage) { // one wobbling laughing face, new ones first
    G = null; const all = list().filter(g => g.room === room), fresh = all.filter(g => !M.gig[g.id]), old = all.filter(g => g.again && M.gig[g.id]); let g = fresh.length ? pick(fresh) : null; if (!g && old.length && Math.random() < 0.6) g = pick(old); else if (!g && all.length && Math.random() < 0.12) g = pick(all); if (!g) return; G = g;
    const b = el('button', 'gface'); b.innerHTML = PROP.laugh; b.style.left = g.at[0] + '%'; b.style.top = clamp(g.at[1], 24, innerHeight < 480 ? 72 : 88) + '%'; b.setAttribute('aria-label', 'Something funny'); b.onpointerdown = e => e.stopPropagation(); b.onclick = e => { e.stopPropagation(); b.remove(); run(g); }; stage.append(b);
  }
  const who = { L: 'layla', A: 'adam' }, long = t => 1250 + t.length * 36;
  const ha = (n = 6) => { for (let i = 0; i < n; i++) tone(520 + Math.random() * 90 + (i % 2) * 130, 0.09, 'triangle', 420, i * 0.13, 0.13); };
  function laugh(k, ms = 2200) { const a = actor(k); if (!a || !a.n.isConnected) return; a.n.classList.add('laughing'); setTimeout(() => a.n.classList.remove('laughing'), ms); }
  async function steps(L, id) {
    for (const s of L) {
      if (!on(id)) return false; const [k, a, b, c] = s;
      if (k === 'L' || k === 'A') { const t = F(a); World.bubble(who[k], t); if (b) { const q = actor(who[k]); if (q) World.act(q.n, b); } sfx.boing(); await sleep(long(t)); }
      else if (k === 'M') { const t = F(a), m = World.pet('miso'); if (m) { World.act(m.n, 'jig'); World.say(m, t); } else World.speak(G ? G.at[0] : 50, 50, 'Candy: ' + t); sfx.meow(); await sleep(long(t)); }
      else if (k === '@') { const t = F(c); World.speak(a, b, t); sfx.pop(); await sleep(long(t)); }
      else if (k === 'go') { World.walk(who[a], b); await sleep(900); }
      else if (k === 'wait') await sleep(Math.min(4000, a || 500));
      else if (k === 'pop') { Quest.fly(a, b, c, s[4] || 5); sfx.pop(); await sleep(350); }
      else if (k === 'team') { M.team[a === 'pizza' ? 'pizza' : 'noodle']++; keep(); }
      else if (k === 'fly') { const [, p, x1, y1, x2, y2, ms = 900, w = 6] = s, n = el('div', 'gprop'); n.innerHTML = art(p); n.style.width = w + '%'; st.append(n); const at = (x, y) => ({ left: x + '%', top: y + '%' }), my = Math.min(y1, y2) - 12; sfx.boing(); const an = n.animate([{ ...at(x1, y1), rotate: '0deg' }, { ...at((x1 + x2) / 2, my), rotate: (x2 > x1 ? 200 : -200) + 'deg' }, { ...at(x2, y2), rotate: (x2 > x1 ? 360 : -360) + 'deg' }], { duration: ms, easing: 'linear', fill: 'forwards' }); await sleep(ms); setTimeout(() => n.remove(), x2 > 100 || x2 < 0 || y2 < 0 ? 0 : 700); void an; }
      else if (k === 'ha') { laugh('layla'); laugh('adam'); ha(); World.bubble('layla', pick(['Hahahaha!', 'Hihihi, stop, my tummy!', 'HAHAHA! Again!', 'I cannot breathe! Hahaha!'])); await sleep(1500); }
      else if (k === 'ask') { const w = await new Promise(ok => YW.ask(F('{bro} wants to know'), F(a), b.map(([t, L2]) => [F(t), () => ok(L2)]))); if (!(await steps(w, id))) return false; }
    }
    return on(id);
  }
  async function run(g) {
    if (playing) return; const id = show; playing = 1; ha(3); const ok = await steps(g.s, id); if (id === show) playing = 0; if (!ok) return;
    hit('haha'); if (M.gig[g.id]) return; M.gig[g.id] = Date.now(); hit('giggle'); money(3); const n = Object.keys(M.gig).length, all = list().length; note('gig1', 'You found your first giggle: “' + F(g.t) + '”.'); if (n === all) { note('gigall', 'You found every giggle in the world. EVERY one.'); confetti(); }
    toast(`New giggle: “${F(g.t)}” (${n} of ${all})`);
  }

  /* ---------- small habits when nobody is touching anything ---------- */
  const HABIT = [['bookin', ['Just one more page.', 'Shh. It is getting exciting.', 'I look SO cool with this book.']], ['pad', ['A bit more pink. There.', 'This is a cat. Or a cloud. A cloud-cat!', 'Hold still, everybody, I am drawing you.']], ['dream', ['Noodles... with extra noodles...', 'Is it noodle time yet?']], ['laugh', ['Hihihi! I just remembered something!', 'HAHAHA! ...No reason.']]];
  function habit() {
    const a = actor('layla'); if (!a || a.tx !== undefined || a.n.classList.contains('sit')) return; const [k, say] = pick(HABIT);
    if (k === 'laugh') { laugh('layla'); ha(4); } else { const p = el('div', 'habit ' + k); p.innerHTML = PROP[k]; a.n.append(p); const t0 = show, i = setInterval(() => { if (show !== t0 || a.tx !== undefined) { p.remove(); clearInterval(i); } }, 200); setTimeout(() => { p.remove(); clearInterval(i); }, 6500); } World.bubble('layla', F(pick(say)));
  }
  addEventListener('pointerdown', () => still = 0, true);
  setInterval(() => { if ($('home').hidden || document.hidden || !M.intro) return; if (hush()) { still = 0; return; } if (++still % 13 === 12 && World.where() !== 'city') habit(); }, 1000);
  setInterval(() => { if (!$('home').hidden && !hush()) post(); }, 2500);

  /* ---------- Layla's room: name sign, medals, family picture, reading corner, desk, secret box ---------- */
  const medals = () => { const s = stats(); return CONTENT.medals.map(m => ({ id: m[0], t: F(m[1]), pic: m[3], got: holds(m[2], s) })); };
  const medal = (m, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 -30L0 -4L14 -30Z" fill="#ff6f9d" ${INKLINE}/>${C(0, 12, 20, '#ffcf33')}<g transform="translate(-13 -1) scale(.4)">${(art(m.pic).match(/<svg[^>]*>([\s\S]*)<\/svg>/) || [])[1] || ''}</g></g>`;
  const live = (id, name, w, html, hang) => { const I = [name, 0, w, '', hang]; Object.defineProperty(I, 3, { get: html, enumerable: true }); ITEMS[id] = I; }, safe = t => String(t).replace(/[<>&"]/g, '');
  live('namesign', 'My name sign', 15, () => { const n = safe(Family.words().me).slice(0, 12), w = Math.max(150, n.length * 34 + 60); return svg(`0 0 ${w} 96`, P(`M${w * 0.25} 30L${w / 2} 4L${w * 0.75} 30`, 'none') + B(5, 28, w - 10, 62, 22, '#ff9fc2') + B(14, 37, w - 28, 44, 15, '#fff8e6') + `<text x="${w / 2}" y="71" text-anchor="middle" font-family="Baloo 2,Trebuchet MS,sans-serif" font-weight="800" font-size="40" fill="#7a35d8">${n}</text>` + P(starD(w - 14, 32, 15), '#ffcf33') + P(heartD(16, 34, 11), '#ff5b7d')); }, 1);
  live('medalwall', 'My medals', 12, () => { const g = medals().filter(m => m.got).slice(-9); return `<div class="medw"><img src="art/medalboard.webp" alt="" draggable="false">${svg('0 0 120 120', g.map((m, i) => medal(m, 22 + (i % 3) * 38, 24 + Math.floor(i / 3) * 38, 0.62)).join(''))}</div>`; }, 1);
  live('famframe', 'My family', 17, () => `<div class="famw"><img src="art/goldframe.webp" alt="" draggable="false"><div>${Family.people().slice(0, 5).map(p => `<img src="art/kin-${p.id}.webp" alt="" draggable="false">`).join('')}<img src="art/girl.webp" alt="" class="kid" draggable="false"><img src="art/adam.webp" alt="" class="kid" draggable="false"></div></div>`, 1);
  live('nook', 'Reading corner', 17, () => img('nook')); live('drawdesk', 'Drawing desk', 16, () => img('artdesk')); live('secretbox', 'Secret box', 10, () => img('secretbox'));
  function tidy() { // a present for every room, old or new; nothing that is already there is moved
    if (M.tidy) return; M.tidy = 1; const L = save.put.studio = save.put.studio || []; for (const [id, x, y] of [['namesign', 50, 7], ['famframe', 21.5, 40], ['medalwall', 80, 39], ['nook', 18, 78], ['drawdesk', 84, 80], ['secretbox', 70, 76]]) { if (L.some(o => Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 16 && o.id !== 'rug' && o.id !== 'heart')) save.bag[id] = 1; else L.push({ id, x, y, s: 1 }); } const s = L.find(o => o.id === 'namesign'); if (s) s.y = 17; keep();
  }
  function use(id, a) {
    if (id === 'namesign') { sfx.star(); World.act(a.n, 'jig'); Quest.fly(a.x, a.y, ['star', 'heart'], 6); return 1; } if (id === 'medalwall') { Notebook.open('medals'); return 1; } if (id === 'famframe') { Notebook.open('family'); return 1; } if (id === 'drawdesk') { Shops.paint(); return 1; } if (id === 'secretbox') { secret(); return 1; }
    if (id === 'nook') { World.perch(a.x - 3, a.y - 3, 'sit'); setTimeout(() => { const q = actor('layla'); if (!q || $('home').hidden) return; const p = el('div', 'habit bookin'); p.innerHTML = PROP.bookin; q.n.append(p); setTimeout(() => p.remove(), 4200); World.bubble('layla', pick(['Once upon a time there was a very brave noodle...', 'Just one more chapter. Or ten.', 'Shh. The dragon is about to say sorry.'])); hit('read'); }, 1300); return 1; }
  }
  /* the secret box: a code of four pictures that Layla chooses herself */
  const KEYS = ['heart', 'star', 'fish', 'banana', 'leaf', 'note'];
  function secret() {
    const make = !M.secret, b = Shops.open(make ? 'My secret box' : 'What is the code?', 'center'), t = el('p', 'bubble', make ? 'Choose a secret code: tap four pictures. Only you will know it!' : 'Tap your four secret pictures.'); b.append(t); const dots = box(b, 'code'), pads = box(b, 'row codes'); let now = [], bad = 0;
    const draw = () => { dots.innerHTML = [0, 1, 2, 3].map(i => `<i>${now[i] ? art(now[i]) : ''}</i>`).join(''); }; draw(); for (const k of KEYS) { const q = btn(pads, '', () => { if (now.length > 3) return; now.push(k); tone(400 + KEYS.indexOf(k) * 90, 0.12); draw(); if (now.length === 4) setTimeout(done, 350); }, 'codek'); q.innerHTML = art(k); q.setAttribute('aria-label', k); }
    const done = () => { if (make) { M.secret = { c: now, x: '' }; keep(); sfx.win(); return inside(); } if (now.join() === M.secret.c.join()) { sfx.key(); return inside(); } sfx.bump(); now = []; draw(); if (++bad < 3) { t.textContent = 'Click... no. That is not it.'; return; } t.textContent = 'Candy saw you choose it. Shall he whisper it to you?'; if (!b.querySelector('.hint')) btn(b, 'Yes please, Candy', () => { sfx.meow(); t.textContent = 'Psst! It starts like this:'; now = M.secret.c.slice(0, 3); draw(); }, 'hint'); };
  }
  function inside() { const b = Shops.open('My secret box', 'center'); b.append(el('p', 'bubble', 'Write down a secret, a wish or a silly idea. It stays in the box, on this device.')); const x = el('textarea'); x.rows = 6; x.maxLength = 600; x.value = M.secret.x || ''; x.setAttribute('aria-label', 'My secret'); x.oninput = () => { M.secret.x = x.value; keep(); }; b.append(x); const r = box(b, 'row'); btn(r, 'Lock the box', () => { sfx.key(); Shops.close(); }, 'gold'); btn(r, 'Choose a new code', () => { const k = M.secret.x; M.secret = null; secret(); const w = setInterval(() => { if (M.secret) { M.secret.x = M.secret.x || k; keep(); clearInterval(w); } else if (!$('panel').open) { M.secret = { c: ['heart', 'heart', 'heart', 'heart'], x: k }; keep(); clearInterval(w); toast('Your code is now four hearts.'); } }, 200); }); }

  /* ---------- games from before this update get a first page of memories ---------- */
  function begin() { // called when the opening has been seen
    if (!M.intro) { M.intro = Date.now(); const s = stats(); if (s.ch > 0) note('before', `When this notebook began to write, you had already brought back ${s.ch} building${s.ch > 1 ? 's' : ''}.`); note('letter', 'You got your very first letter.'); M.let.open = { d: Date.now(), read: 1 }; M.letT = Date.now(); keep(); } tidy(); envelope(); if (!$('home').hidden) World.redraw();
  }
  if (M.intro) tidy(); envelope();
  return { dress, chips, tap, talk, letter, read, waiting, begin, hit, holds, stats, medals, medal, art, use, note, run, list, stadium, secret, post, habit, ha, laugh, M, kinFace, playing: () => playing };
})();
