// Every activity opens in one big card. Each is its own small game.
window.Shops = (() => {
const { $, el, save, keep, tone, sfx, confetti, ask } = YW, { person, petArt, money, toast, pick, clamp } = World;
const dlg = $('panel'), body = $('pbody'); let stop = null;
// base: the menu a page belongs to (the ‹ button goes there). origin: the notebook section it was opened from (× goes there)
let base = null, atHub = 0, origin = null;
function open(title, cls) { if (stop) stop(); stop = null; $('pback').hidden = !base || atHub; atHub = 0; $('ptitle').textContent = title; $('pcoins').textContent = save.coins; body.className = cls || ''; body.textContent = ''; if (!dlg.open) dlg.showModal(); body.scrollTop = 0; Guide.panel(title); return body; }
function from(fn) { base = fn; atHub = 1; }
function ret(fn) { origin = fn; setTimeout(() => { if (!dlg.open) origin = null; }, 0); }
function leave() { const o = origin; sfx.tick(); close(); if (o) o(); }
$('pback').onclick = () => { const b = [...body.querySelectorAll('button')].find(q => q.offsetWidth && q.textContent === 'Back'); if (b) return b.click(); sfx.tick(); if (base) base(); };
function close() { if (stop) stop(); stop = null; base = origin = null; atHub = 0; dlg.close(); World.hud(); if (!$('home').hidden) World.chips(); }
$('pclose').onclick = leave; dlg.addEventListener('cancel', e => { e.preventDefault(); leave(); });
const pay = (n, why) => { money(n, why); $('pcoins').textContent = save.coins; };
const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => fn(b); p.append(b); return b; };
const box = (p, c, html) => { const d = el('div', c); if (html) d.innerHTML = html; p.append(d); return d; };
const say = (p, t) => { const n = el('p', 'bubble', t); p.append(n); return n; };
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const flash = (n, c) => { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); };
const later = fn => { const old = stop; stop = () => { if (old) old(); fn(); }; };
const wait = (ms, fn) => { let t, left = ms, p = performance.now(); const go = () => { const n = performance.now(); if (!Guide.on()) left -= n - p; p = n; if (left < 4) return fn(); t = setTimeout(go, Guide.on() ? 120 : left); }; t = setTimeout(go, ms); later(() => clearTimeout(t)); }; // stands still while the how-to-play card is open
const loop = fn => { let on = 1, p = performance.now(); const f = n => { if (!on) return; const dt = Math.min(0.05, (n - p) / 1000); p = n; if (!Guide.on()) fn(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); later(() => on = 0); };
const foods = Object.keys(FOOD);
/* ---------- shop levels: every good shift makes the job a little trickier, and the fourth level makes the shop yours ---------- */
const lvl = j => save.lv[j] || 0;
const grow = j => { const n = save.lv[j] = Math.min(9, lvl(j) + 1); keep(); return n; };
const NAMES = { pizza: ['The Cheesy Dragon', 'Pizza Planet Candy', 'Slice of Magic'], boutique: ['Sparkle Street', 'The Magic Wardrobe', 'Bow Wow Wow'], pets: ['Happy Tails', 'The Wiggle School', 'Paws and Pals'], market: ['The Jolly Banana', 'Fresh and Funny', 'Tomato Town'], beach: ['Treasure Bay', 'Crab Castle', 'Pirate Beach'] };
const JOB = { pizza: 'pizza', style: 'boutique', trick: 'pets', list: 'market', dig: 'beach' };
function shift(job, good, title, text, coins, again) { // the end of a turn at work
  const was = lvl(job), n = good ? grow(job) : was, b = result(title, text, coins, again), r = b.querySelector('.row');
  if (n > was) { const p = el('p', 'levelup', 'Level ' + (n + 1) + '!'); b.insertBefore(p, r); if (n < 3) b.insertBefore(el('p', '', `${3 - n} more level${n < 2 ? 's' : ''} and this place is yours!`), r); }
  else if (n < 3) b.insertBefore(el('p', '', `You are at level ${n + 1}. Do well to reach level ${n + 2}!`), r);
  if (was < 3 && n >= 3) { b.insertBefore(el('p', 'bubble', 'You are the BOSS now! You can name this place, decorate it, and collect coins from the till every day.'), r); r.prepend(btn(r, 'Name my place!', () => mine(JOB[job]), 'gold')); }
}
function mine(room) {
  const job = Object.keys(JOB).find(j => JOB[j] === room), b = open('My place', 'center'), day = new Date().toDateString(), till = save.till = save.till || {}; say(b, 'What is it called?');
  const inp = el('input'); inp.id = 'shopname'; inp.maxLength = 20; inp.value = save.names[room] || ''; inp.placeholder = NAMES[room][0]; inp.setAttribute('aria-label', 'Name of your place'); b.append(inp); const name = v => { const s = v.trim(); if (s) save.names[room] = s; else delete save.names[room]; keep(); $('place').textContent = World.nameOf(room); }; inp.oninput = () => name(inp.value);
  const row = box(b, 'row'); NAMES[room].forEach(n => btn(row, n, () => { inp.value = n; name(n); sfx.star(); }));
  const coins = 5 + lvl(job) * 2, r = box(b, 'row'); if (till[room] !== day) btn(r, `Open the till: ${coins} coins`, q => { till[room] = day; q.remove(); pay(coins); confetti(); say(b, 'Ka-ching! The till fills up again tomorrow.'); }, 'gold'); btn(r, 'Done', close);
}
function result(title, text, coins, again, art) {
  const b = open(title, 'center'); if (art) b.append(art); say(b, text); if (coins) { pay(coins); box(b, 'prize').textContent = '+' + coins + ' coins'; sfx.win(); confetti(24); }
  const r = box(b, 'row'); btn(r, 'Play again', again, 'gold'); btn(r, 'Done', close); return b;
}

/* ---------- wardrobe and boutique ---------- */
let who = 'layla';
function dress(shop) {
  const b = open(shop ? 'Boutique' : 'Wardrobe', 'split'), left = box(b, 'model'), right = box(b, 'side'); const tryOn = { ...save.wear[who] };
  const model = () => { left.querySelectorAll('.person').forEach(n => n.remove()); left.prepend(person(who === 'layla' ? 'girl' : 'adam', save.dye[who], tryOn)); };
  const r = box(left, 'row'); for (const w of ['layla', 'adam']) btn(r, w === 'layla' ? 'Layla' : 'Adam', () => { who = w; dress(shop); }, w === who ? 'gold' : '');
  const names = who === 'layla' ? { main: 'Dungarees', top: 'T-shirt', hair: 'Hair' } : { main: 'Shirt', top: 'Shorts', hair: 'Hair' };
  const done = () => { keep(); model(); World.refresh(); };
  if (!shop) for (const part in names) {
    right.append(el('h3', '', names[part])); const row = box(right, 'dots');
    (part === 'hair' ? HAIRS : DYES).forEach((d, i) => { const c = btn(row, '', () => { save.dye[who][part] = i; row.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === c)); sfx.tick(); done(); }, 'dye' + ((save.dye[who][part] || 0) === i ? ' on' : '')); c.style.background = d[4] || 'conic-gradient(#fff 0 50%,#d9cdf0 0)'; c.setAttribute('aria-label', d[0]); });
  }
  right.append(el('h3', '', shop ? 'Try anything on. It’s free to look!' : 'Hats, glasses and more')); const g = box(right, 'grid');
  const ids = Object.keys(WEAR).filter(i => shop || save.wardrobe.includes(i));
  for (const id of ids) {
    const W = WEAR[id], own = save.wardrobe.includes(id), c = btn(g, '', () => {
      const on = tryOn[W[0]] === id; if (on) delete tryOn[W[0]]; else tryOn[W[0]] = id; sfx.tick();
      if (own || !shop) { save.wear[who] = { ...save.wear[who], [W[0]]: on ? '' : id }; }
      done(); mark(); if (shop) offer(id, !on && !own);
    }, 'good'); c.innerHTML = `<div class="pic">${wearIcon(id)}</div><span>${own ? W[1] : W[1] + ' · ' + W[2]}</span>`; c.dataset.id = id;
  }
  const mark = () => g.querySelectorAll('button').forEach(q => q.classList.toggle('on', tryOn[WEAR[q.dataset.id][0]] === q.dataset.id)); mark();
  if (!ids.length) say(right, 'Nothing here yet. The boutique in the city has hats, glasses, wings and capes!');
  const deal = shop ? box(left, 'deal') : 0;
  const offer = (id, yes) => { deal.textContent = ''; if (!yes) return; const W = WEAR[id]; btn(deal, `Buy it for ${W[2]} coins`, () => { if (save.coins < W[2]) return toast('Not enough coins yet. Try being the stylist!'); pay(-W[2]); save.wardrobe.push(id); save.wear[who] = { ...save.wear[who], [W[0]]: id }; sfx.win(); World.refresh(); keep(); dress(shop); }, 'gold'); };
  model();
}
function stylist(n = 0, sum = 0) {
  const lv = lvl('style'); if (n === 3) { Quest.hit('style'); return shift('style', sum >= 14, 'What a stylist!', 'Three happy customers. They told all their friends!', sum + lv, () => stylist()); }
  const sp = pick(['girl', 'adam']), dye = { main: 8, top: 1 + Math.floor(Math.random() * 7), hair: Math.floor(Math.random() * HAIRS.length) }, want = { main: 1 + Math.floor(Math.random() * 7) };
  const slots = shuffle(['head', 'eyes', 'neck', 'back']).slice(0, Math.min(4, (n === 2 ? 3 : 2) + (lv > 2 ? 1 : 0))); if (lv > 1) want.top = 1 + Math.floor(Math.random() * 7); slots.forEach(s => want[s] = pick(Object.keys(WEAR).filter(k => WEAR[k][0] === s)));
  const b = open(`Customer ${n + 1} of 3 · Level ${lv + 1}`, 'split'), left = box(b, 'model'), right = box(b, 'side'), on = {}; let tries = 0;
  const clues = [DYES[want.main][5], ...slots.map(s => WEAR[want[s]][4])], empty = ['head', 'eyes', 'neck', 'back'].filter(s => !want[s]); if (want.top) clues.push(DYES[want.top][5].replace('I love', sp === 'girl' ? 'For my T-shirt I love' : 'For my shorts I love')); if (n && empty[0]) clues.push('And NOTHING ' + { head: 'on my head', eyes: 'on my eyes', neck: 'round my neck', back: 'on my back' }[empty[0]] + '!');
  const draw = () => { left.querySelectorAll('.person').forEach(q => q.remove()); left.append(person(sp, dye, on)); }; draw();
  const talk = say(right, shuffle(clues).join(' '));
  for (const part of want.top ? ['main', 'top'] : ['main']) { right.append(el('h3', '', { girlmain: 'Dungarees', girltop: 'T-shirt', adammain: 'Shirt', adamtop: 'Shorts' }[sp + part])); const row = box(right, 'dots');
  DYES.slice(1, 8).forEach((d, i) => { const c = btn(row, '', () => { dye[part] = i + 1; row.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === c)); sfx.tick(); draw(); }, 'dye'); c.style.background = d[4]; c.setAttribute('aria-label', d[0]); }); }
  const g = box(right, 'grid'); for (const id in WEAR) { const c = btn(g, '', () => { const s = WEAR[id][0]; on[s] = on[s] === id ? '' : id; sfx.tick(); draw(); g.querySelectorAll('button').forEach(q => q.classList.toggle('on', on[WEAR[q.dataset.id][0]] === q.dataset.id)); }, 'good'); c.dataset.id = id; c.innerHTML = `<div class="pic">${wearIcon(id)}</div><span>${WEAR[id][1]}</span>`; }
  btn(right, 'Ta-da!', () => {
    const bad = []; if (dye.main !== want.main) bad.push('that is not my favorite color'); if (want.top && dye.top !== want.top) bad.push(sp === 'girl' ? 'look at my T-shirt again' : 'look at my shorts again'); for (const s of ['head', 'eyes', 'neck', 'back']) if ((on[s] || '') !== (want[s] || '')) bad.push({ head: 'my head feels wrong', eyes: 'look at my eyes again', neck: 'check my neck', back: 'something about my back' }[s]);
    if (!bad.length) { sfx.star(); confetti(16); talk.textContent = 'I LOVE IT! You read my mind!'; wait(1200, () => stylist(n + 1, sum + Math.max(3, 9 - tries * 2))); return; }
    tries++; sfx.bump(); flash(left, 'shake'); talk.textContent = 'Hmm, ' + bad[0] + '. Remember: ' + clues.join(' ');
  }, 'gold wide');
}

/* ---------- market ---------- */
function market() {
  const b = open('Market', ''), cart = []; say(b, 'Tap what you need for your kitchen, then pay the exact price for a surprise.'); const g = box(b, 'grid'), low = box(b, 'basket');
  for (const k of foods) { const c = btn(g, '', () => { const t = cart.reduce((a, q) => a + FOOD[q][1], 0) + FOOD[k][1]; if (t > save.coins) return toast('That is more than you have!'); if (cart.length > 9) return toast('The basket is full!'); cart.push(k); sfx.tick(); draw(); }, 'good'); c.innerHTML = `<div class="pic">${food(k)}</div><span>${FOOD[k][0]} · ${FOOD[k][1]}</span>`; }
  const draw = () => {
    low.textContent = ''; cart.forEach((k, i) => { const c = btn(low, '', () => { cart.splice(i, 1); draw(); }, 'mini'); c.innerHTML = food(k); c.setAttribute('aria-label', 'Take out ' + FOOD[k][0]); }); if (!cart.length) low.append(el('span', '', 'Your basket is empty'));
    else btn(low, 'Go to the till', till, 'gold');
  }; draw();
  const till = () => {
    const sum = cart.reduce((a, k) => a + FOOD[k][1], 0), b = open('At the till', 'center'), coins = []; let left = sum; while (left > 0) { const c = pick([10, 5, 2, 1].filter(v => v <= left)); coins.push(c); left -= c; } coins.push(pick([1, 2, 5]), pick([2, 5, 10]));
    const receipt = {}; cart.forEach(k => receipt[k] = (receipt[k] || 0) + 1); box(b, 'receipt').textContent = Object.entries(receipt).map(([k, n]) => `${FOOD[k][0]} ${n} × ${FOOD[k][1]}`).join('   +   ');
    say(b, 'How much is that? Tap coins until it is exactly right.'); const row = box(b, 'coins'); let paid = 0, used = new Set();
    shuffle(coins).forEach((v, i) => { const c = btn(row, String(v), () => { used.has(i) ? (used.delete(i), paid -= v) : (used.add(i), paid += v); c.classList.toggle('on', used.has(i)); tone(700 + v * 40, 0.08); }, 'coin c' + v); });
    let miss = 0; btn(b, 'Pay', () => {
      if (paid !== sum) { miss++; sfx.bump(); flash(row, 'shake'); return toast(paid > sum ? 'That is too much!' : 'Not enough yet!'); }
      pay(-sum); cart.forEach(k => save.pantry[k] = (save.pantry[k] || 0) + 1); keep(); Quest.check(); const back = miss ? 0 : Math.min(3, 1 + Math.floor(cart.length / 3));
      result('Thank you!', back ? 'Right first time! Have some coins back. Your food is in the kitchen now.' : 'Your food is in the kitchen now. Time to cook!', back, market); if (!back) sfx.star();
    }, 'gold');
  };
}
function list() {
  const lv = save.best.list || 0, n = Math.min(9, 4 + lv), want = shuffle(foods).slice(0, n), b = open('Remember the list!', 'center'); say(b, 'Look carefully. A customer wants ' + n + ' things!');
  const row = box(b, 'basket', want.map(food).join('')), bar = box(b, 'timer', '<i></i>'), ms = 2600 + n * 700; bar.firstChild.style.animationDuration = ms + 'ms'; wait(ms, () => {
    const b = open('What was on the list?', ''), got = []; const talk = say(b, 'Find all ' + n + '. You can make one mistake.'), g = box(b, 'grid'); let bad = 0;
    shuffle(foods).forEach(k => { const c = btn(g, '', () => {
      if (c.classList.contains('on')) return; if (want.includes(k)) { got.push(k); c.classList.add('on'); sfx.star(); if (got.length === n) { save.best.list = Math.min(5, lv + 1); Quest.hit('list'); shift('list', 1, 'Perfect memory!', 'The customer is amazed.' + (n < 9 ? ' Next time the list is longer!' : ''), n + 3, list); } else talk.textContent = (n - got.length) + ' to go!'; }
      else { bad++; sfx.bump(); flash(c, 'shake'); c.classList.add('off'); if (bad > 1) { save.best.list = Math.max(0, lv - 1); Quest.hit('list'); shift('list', 0, 'So close!', 'The list was: ' + want.map(q => FOOD[q][0].toLowerCase()).join(', ') + '.', got.length > 2 ? 2 : 0, list); } else talk.textContent = 'Not that one! Careful now.'; }
    }, 'good'); c.innerHTML = `<div class="pic">${food(k)}</div><span>${FOOD[k][0]}</span>`; }); keep();
  });
}

/* ---------- kitchen: the fridge also holds everything from the barn in the town ---------- */
const FARM = ['flour', 'bread', 'granola', 'icecream'], barnN = k => window.Town ? Town.S.barn[k] || 0 : 0, gotN = k => (save.pantry[k] || 0) + barnN(k), nm = k => FOOD[k] ? FOOD[k][0] : Town.G[k][0], pic1 = k => FOOD[k] ? food(k) : TownArt.good(k), worth = k => Town.G[k] ? Town.G[k][1] : FOOD[k][1];
const LEAF = svg('0 0 24 24', '<path d="M4 20C2 8 10 3 21 3C22 14 16 21 7 19M4 21C7 15 11 11 15 9" fill="#5fd27a" stroke="#2d1b4e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 'leaf');
const spend = k => { if (barnN(k)) { Town.use(k); return 1; } save.pantry[k]--; return 0; };
function getMore(k) { // where does this food come from?
  const n = nm(k), farm = Town.source(k), shop = FOOD[k] && Town.can('market'), L = []; if (farm) L.push(['Get it in the town', () => Town.fetch(k)]); if (shop) L.push(['Buy it at the market', () => { close(); World.go('market'); setTimeout(() => { if (World.where() === 'market' && !$('home').hidden) market(); }, 900); }]);
  ask(`${n}: all gone!`, L.length ? 'Where shall we get it?' : `${n} comes later in the story of the town.`, [...L, [L.length ? 'Not now' : 'OK', () => {}]], box(el('div'), 'pic', pic1(k)));
}
const POT = svg('0 0 200 150', P('M20 50V110C20 134 40 144 100 144C160 144 180 134 180 110V50Z', '#ff6f7d') + P('M20 70H4V88H20M180 70H196V88H180', 'none') + E(100, 50, 80, 22, '#7a2f4a') + E(100, 54, 70, 16, '#ffd9a0', 0));
const potIn = (p, pot) => { const b = box(p, 'pot', POT); box(b, 'in', pot.map(pic1).join('')); return b; };
function cook(mode) {
  if (window.Quest) Quest.check(); const guest = mode === 'guest' ? save.guest : null, b = open(guest ? 'Dinner for a guest' : 'Cook something', 'split kit'), left = box(b, 'stove'), right = box(b, 'side'), pot = []; let miss = 0;
  const talk = guest ? order(left, guest) : say(left, 'Pick up to three things.'), potBox = box(left, 'pot', POT), inPot = box(potBox, 'in'), row = box(left, 'row'), tabs = box(right, 'row'), g = box(right, 'grid');
  const all = [...foods, ...FARM].filter(k => FOOD[k] || gotN(k) || Town.source(k)), L = [...all.filter(gotN), ...all.filter(k => !gotN(k))];
  const start = () => { if (guest && match(pot) !== guest.r) { miss++; sfx.bump(); flash(potBox, 'shake'); return talk.textContent = pick(['Hmm. That does not smell like my dinner.', 'Are you sure? My nose says no.', 'Nearly! But something in there is wrong.']) + (save.cooked.includes(guest.r) ? ' Look in your recipe book!' : ' Look at the pictures!'); } guest ? slice(pot, guest, miss) : stir(pot, () => serve(pot)); };
  const draw = () => { inPot.innerHTML = pot.map(pic1).join(''); row.textContent = ''; if (pot.length) btn(row, 'Empty it', () => { pot.length = 0; sfx.tick(); draw(); show(0); }); if (pot.length > 1) btn(row, guest ? 'Start cooking!' : 'Stir!', start, 'gold'); };
  const show = book => {
    tabs.textContent = g.textContent = ''; btn(tabs, 'Fridge', () => show(0), book ? '' : 'gold'); btn(tabs, `Recipe book ${save.cooked.length}/${RECIPES.length}`, () => show(1), book ? 'gold' : ''); if (!book && L.some(barnN)) box(g, 'fresh1', LEAF + '<span>Fresh from your farm</span>');
    if (!book) for (const k of L) { const n = gotN(k) - pot.filter(q => q === k).length, c = btn(g, '', () => { if (pot.includes(k)) return toast('Already in the pot!'); if (n < 1) return getMore(k); if (pot.length > 2) return toast('The pot is full!'); pot.push(k); sfx.pop(); draw(); show(0); }, 'good' + (n < 1 ? ' off' : '')); c.innerHTML = `<div class="pic">${pic1(k)}</div>${barnN(k) ? LEAF : ''}<span>${nm(k)} ×${n}</span>`; }
    else RECIPES.forEach((r, i) => { const know = save.cooked.includes(i), h = r[0][i % r[0].length], c = box(g, 'good' + (know ? '' : ' dim')); c.innerHTML = `<div class="pic">${know ? plate(r) : pic1(h)}</div><span>${know ? r[1] : r[0].length + ' things. One is ' + nm(h).toLowerCase()}</span>${know ? `<div class="tiny">${r[0].map(pic1).join('')}</div>` : ''}`; });
  };
  draw(); show(0);
}
const match = pot => { const key = [...pot].sort().join(); return RECIPES.findIndex(r => r[0].join() === key); }, plate = r => r[4] || dish(r[2]);
function stir(pot, then) {
  const b = open('Stir!', 'center kit'); say(b, 'Stir round and round with your finger!'); const potBox = potIn(b, pot), inPot = potBox.lastChild, bar = box(b, 'meter', '<i></i>'); let ang = null, turn = 0, done = 0; potBox.classList.add('stir');
  potBox.onpointerdown = e => { potBox.setPointerCapture(e.pointerId); ang = null; potBox.onpointermove(e); };
  potBox.onpointermove = e => {
    if (done || !e.buttons) return; const q = potBox.getBoundingClientRect(), a = Math.atan2(e.clientY - q.top - q.height * 0.36, e.clientX - q.left - q.width / 2); if (ang !== null) { let d = a - ang; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; turn += Math.abs(d); inPot.style.transform = `translate(-50%,-50%) rotate(${turn * 40}deg)`; bar.firstChild.style.width = Math.min(100, turn / 25 * 100) + '%'; if (Math.random() < 0.15) tone(200 + turn * 12, 0.06, 'sine', 0, 0, 0.08); }
    ang = a; if (turn > 25) { done = 1; then(); }
  };
}
function serve(pot) {
  pot.forEach(spend); const i = match(pot), r = RECIPES[i], fresh = r && !save.cooked.includes(i); if (fresh) save.cooked.push(i); keep(); if (r) Quest.hit('cook', i);
  const b = open(r ? r[1] + '!' : 'Mystery goo!', 'center kit'); box(b, 'dish', r ? plate(r) : dish('#8fbf4a')); if (fresh) { pay(6); box(b, 'prize').textContent = 'New recipe! +6 coins'; sfx.win(); confetti(24); } else sfx.star(); const t = say(b, r ? 'Who gets to taste it?' : 'It wobbles. It bubbles. It said hello. Who is brave enough?'), row = box(b, 'row');
  const goo = { layla: 'Blergh! My tongue has gone green!', adam: 'I dare you to... BLEEERGH!', miso: 'Candy loved it. Candy is not normal.' };
  for (const w of ['layla', 'adam', 'miso']) btn(row, { layla: 'Layla', adam: 'Adam', miso: 'Candy' }[w], () => { row.textContent = ''; const f = box(b, 'taster'); f.append(w === 'miso' ? box(b, 'person', img('p10')) : person(w === 'layla' ? 'girl' : 'adam', save.dye[w], save.wear[w])); f.classList.add([6, 23, 25].includes(i) ? 'fire' : r && i !== 13 ? 'yum' : 'yuck'); b.insertBefore(f, t); t.textContent = r ? (w === 'miso' ? 'Purrrr! ' : '') + r[3] : goo[w]; w === 'miso' ? sfx.meow() : sfx.boing(); btn(row, 'Cook again', () => cook(), 'gold'); btn(row, 'Done', close); }, 'gold');
}

/* ---------- dinner guests: a neighbor from the town is hungry ---------- */
const CLUE = { tomato: 'something round and red', egg: 'something a hen made', cheese: 'something yellow with holes', noodles: 'something long and slurpy', milk: 'something white from a cow', mushroom: 'something with a hat from the forest', carrot: 'something rabbits dream about', chili: 'something that bites back', fish: 'something that can swim', banana: 'something yellow that monkeys love', berry: 'something red with tiny seeds', choco: 'something brown that melts', flour: 'something white from the windmill', bread: 'something with a crust', granola: 'something very crunchy', icecream: 'something very, very cold' };
const HUNGRY = ['My tummy is making whale noises.', 'I followed my nose. It walked here all by itself.', 'I have not eaten since my last breakfast. I had three.', 'My fridge is empty. Only the light lives there now.', 'I brought my own spoon!', 'I am not hungry. I am VERY hungry.', 'I wore my dinner trousers. They stretch.'];
const THANKS = [['Well... it was warm.', 'My spoon is confused.'], ['Not bad at all! I licked the plate.', 'Mmm! My tummy says thank you.'], ['Delicious! I would eat the bowl too.', 'That was SO good. My ears are wiggling!'], ['PERFECT! I am moving into your kitchen!', 'I am crying happy gravy tears!', 'The best dinner in the history of dinner!']];
function newGuest() {
  const fed = save.fed = save.fed || {}, F = Town.F, ask1 = Town.wants(), low = Math.min(...F.map((_, i) => fed[i] || 0)), old = save.guest || {}, w = ask1 >= 0 ? ask1 : pick(F.map((_, i) => i).filter(i => (fed[i] || 0) === low && (i !== old.w || F.length < 2))) ?? 0, last = save.menu = (save.menu || []).slice(-4);
  const can1 = RECIPES.map((_, i) => i).filter(i => i !== 13 && RECIPES[i][0].every(k => FOOD[k] || Town.source(k) || gotN(k))), farm = can1.filter(i => RECIPES[i][0].some(k => Town.source(k))), L = farm.filter(i => !last.includes(i)); const r = pick(L.length ? L : can1);
  save.guest = { w, r, s: Math.floor(Math.random() * HUNGRY.length), q: save.cooked.includes(r) && (save.best.guest || 0) > 2 ? 1 : 0 }; save.menu.push(r); keep(); return save.guest;
}
const faceG = w => { const q = Town.F[w][1]; return person(q.sp, q.dye, q.wear); }, stars1 = n => [1, 2, 3].map(k => `<i class="star${k <= n ? '' : ' no'}"></i>`).join('');
const wish1 = g => { const R = RECIPES[g.r]; if (!g.q) return `${R[1]}, please!`; const c = R[0].map(k => CLUE[k]); return `I forgot the name! It had ${c.slice(0, -1).join(', ')} and ${c[c.length - 1]}.`; };
function order(p, g) { const c = box(p, 'client'); c.append(faceG(g.w)); const t = box(c, 'gtext'), line = say(t, wish1(g)); if (!save.cooked.includes(g.r)) box(t, 'need1', RECIPES[g.r][0].map(k => `<span>${pic1(k)}${nm(k)}</span>`).join('')); return line; }
function guest() {
  let g = save.guest; if (!g || !RECIPES[g.r] || !Town.F[g.w] || (Town.wants() >= 0 && g.w !== Town.wants())) g = newGuest(); const R = RECIPES[g.r], b = open('Dinner guest', 'center kit'), c = box(b, 'gbig'); c.append(faceG(g.w)); const t = box(c, 'gtext'); t.append(el('b', '', Town.F[g.w][0])); say(t, HUNGRY[g.s] + ' ' + wish1(g));
  const know = save.cooked.includes(g.r); if (!know) { box(b, 'need1 big', R[0].map(k => `<button class="good${gotN(k) ? '' : ' off'}" data-k="${k}"><div class="pic">${pic1(k)}</div><span>${nm(k)}</span><small>${gotN(k) ? 'We have it ✓' : 'Get some'}</small></button>`).join('')).querySelectorAll('button').forEach(q => q.onclick = () => { sfx.tick(); if (!gotN(q.dataset.k)) getMore(q.dataset.k); }); } else b.append(el('p', '', g.q ? 'A riddle! Your recipe book can help you.' : 'You know this recipe. Do you remember what goes in?'));
  const r = box(b, 'row'); btn(r, 'Cook it!', () => cook('guest'), 'gold wide'); const r2 = box(b, 'row'); btn(r2, `Guest book ${Object.keys(save.fed || {}).length}/${Town.F.length}`, guests); btn(r2, 'Another guest', () => { newGuest(); guest(); });
}
function guests() {
  const fed = save.fed || {}, n = Object.keys(fed).length, b = open('Guest book', 'kit'); say(b, n >= Town.F.length ? 'Everybody in the town has eaten here! You are a real chef.' : `Cook for all ${Town.F.length} neighbors and something golden is waiting for you in the town!`); const g = box(b, 'grid gbook');
  Town.F.forEach((f, i) => { const c = box(g, 'good' + (fed[i] ? '' : ' unseen')); c.append(faceG(i)); c.append(el('span', '', fed[i] ? f[0] : '?')); box(c, 'stars', stars1(fed[i] || 0)); }); btn(box(b, 'row'), 'Back to my guest', guest, 'gold');
}
function slice(ks, g, miss) { // food jumps up; swipe through it, but not through the cat
  const lv = save.best.guest || 0, b = open('Chop, chop!', 'center kit'), talk = say(b, 'Swipe through the food. Do not touch Candy!'), a = box(b, 'chop'), many = 8 + Math.min(4, lv >> 1), cats = 2 + (lv > 3 ? 1 : 0), Q = ks.concat(shuffle([...Array(many - ks.length).fill(0).map(() => pick(ks)), ...Array(cats).fill('miso')])), on = []; let cut = 0, bad = 0, wait1 = 0.7, last = null, end = 0; const score = box(b, 'chopn', `0 / ${many}`);
  const hit = o => {
    o.dead = 1; if (o.k === 'miso') { bad++; sfx.meow(); flash(a, 'shake'); talk.textContent = 'HEY! That is my tail!'; o.n.classList.add('spun'); o.dead = 0; o.safe = 1; return; } cut++; score.textContent = `${cut} / ${many}`; tone(900 + cut * 60, 0.07, 'triangle', 300); sfx.tick(); const r = Math.random() * 60 - 30;
    for (const s of [-1, 1]) { const h = box(a, 'jump', pic1(o.k)); h.style.cssText = `left:${o.x}%;top:${o.y}%;clip-path:${s < 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)'}`; h.animate([{ transform: `translate(-50%,-50%) rotate(${r}deg)` }, { transform: `translate(calc(-50% + ${s * 70}px),60px) rotate(${r + s * 120}deg)`, opacity: 0 }], 520).onfinish = () => h.remove(); } o.n.remove();
  };
  const move = e => { if (end || (e.type === 'pointermove' && !e.buttons)) { last = null; return; } const q = a.getBoundingClientRect(), p = [e.clientX - q.left, e.clientY - q.top], f = e.type === 'pointerdown' || !last ? p : last, dx = p[0] - f[0], dy = p[1] - f[1], L = dx * dx + dy * dy || 1; for (const o of [...on]) { if (o.dead || o.safe) continue; const X = o.x / 100 * q.width, Y = o.y / 100 * q.height, t = clamp(((X - f[0]) * dx + (Y - f[1]) * dy) / L, 0, 1); if (Math.hypot(X - f[0] - dx * t, Y - f[1] - dy * t) < (o.k === 'miso' ? 26 : 40)) hit(o); } if (last && L > 40) { const s = box(a, 'slash'); s.style.cssText = `left:${f[0]}px;top:${f[1]}px;width:${Math.sqrt(L)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`; setTimeout(() => s.remove(), 160); } last = p; };
  a.onpointerdown = e => { try { a.setPointerCapture(e.pointerId); } catch (_) {} move(e); }; a.onpointermove = move; a.onpointerup = a.onpointercancel = () => last = null;
  loop(dt => {
    if (end) return; if ((wait1 -= dt) < 0 && Q.length) { wait1 = Math.max(0.5, 0.95 - lv * 0.05); const k = Q.shift(), n = box(a, 'jump', k === 'miso' ? '<img src="art/p10.webp" alt="Candy" draggable="false">' : pic1(k)), x = 18 + Math.random() * 64; on.push({ k, n, x, y: 112, vx: (50 - x) * 0.25, vy: -(122 + Math.random() * 16), r: 0, vr: Math.random() * 160 - 80 }); tone(260, 0.1, 'sine', 520, 0, 0.06); }
    for (let i = on.length - 1; i >= 0; i--) { const o = on[i]; if (o.dead || o.y > 118) { o.n.remove(); on.splice(i, 1); continue; } o.vy += 108 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.n.style.cssText = `left:${o.x}%;top:${o.y}%;transform:translate(-50%,-50%) rotate(${o.k === 'miso' ? 0 : o.r}deg)`; }
    if (!Q.length && !on.length) { end = 1; const ok = cut >= many - 2 && !bad; ok ? sfx.star() : sfx.tick(); talk.textContent = ok ? 'Perfect little pieces!' : bad ? 'Candy wants an apology. And a fish.' : 'Big pieces are food too!'; wait(1300, () => stir(ks, () => heat(ks, g, { miss, ok }))); }
  });
}
function heat(ks, g, S) { // take the pot off the stove at the right moment
  const lv = save.best.guest || 0, b = open('On the stove', 'center kit'); say(b, 'Take it off the stove when the marker is in the gold part!'); const p = potIn(b, ks); p.classList.add('bubbly'); const w = Math.max(11, 24 - lv * 1.5), z = 22 + Math.random() * 50, bar = box(b, 'oven', `<b style="left:${z}%;width:${w}%"></b><i></i>`); let x = 0, d = 1, end = 0;
  loop(dt => { if (end) return; x += d * dt * Math.min(125, 60 + lv * 7); if (x > 100) { x = 100; d = -1; } if (x < 0) { x = 0; d = 1; } bar.lastChild.style.left = x + '%'; });
  btn(box(b, 'row'), 'Take it off!', q => { if (end) return; end = 1; q.disabled = true; const hot = x >= z && x <= z + w; hot ? sfx.star() : sfx.bump(); if (!hot && x > z) p.style.filter = 'brightness(.55)'; wait(700, () => dinner(ks, g, S, hot)); }, 'gold wide');
}
function dinner(ks, g, S, hot) {
  const R = RECIPES[g.r], farm = ks.map(spend).reduce((a, v) => a + v, 0), fresh = !save.cooked.includes(g.r), n = (S.miss ? 0 : 1) + (S.ok ? 1 : 0) + (hot ? 1 : 0), fed = save.fed = save.fed || {}, first = !fed[g.w], coins = Math.round(ks.reduce((a, k) => a + worth(k), 0) * 1.2 + 3 + n * 3) + farm * 2 + (fresh ? 6 : 0);
  if (fresh) save.cooked.push(g.r); fed[g.w] = Math.max(fed[g.w] || 0, n, 1); if (n > 2) save.best.guest = Math.min(9, (save.best.guest || 0) + 1); else if (!n) save.best.guest = Math.max(0, (save.best.guest || 0) - 1); Quest.hit('cook', g.r); Quest.hit('dinner'); save.guest = null; newGuest();
  const b = open(R[1] + '!', 'center kit'), c = box(b, 'gbig'), f = box(c, 'taster ' + (g.r === 6 || g.r === 23 || g.r === 25 ? 'fire' : 'yum')); f.append(faceG(g.w)); box(c, 'dish', plate(R)); box(b, 'stars big1', stars1(n)); say(b, `${Town.F[g.w][0]}: “${pick(THANKS[n])}”`); pay(coins); box(b, 'prize').textContent = `+${coins} coins`; b.append(el('p', '', [fresh ? 'New recipe in your book!' : '', farm ? `${farm} thing${farm > 1 ? 's' : ''} fresh from your farm: +${farm * 2} coins!` : '', first ? `${Town.F[g.w][0]} is in your guest book now.` : '', n < 3 ? [S.miss ? 'Next time, pick the right food first.' : '', S.ok ? '' : 'Next time, slice more food and leave Candy alone.', hot ? '' : 'Next time, stop in the gold part.'].filter(Boolean)[0] : ''].filter(Boolean).slice(0, 3).join(' '))); n ? sfx.win() : sfx.star(); if (n > 1) confetti(24);
  const r = box(b, 'row'); btn(r, 'Next guest', guest, 'gold'); btn(r, 'Guest book', guests); btn(r, 'Done', close);
}

/* ---------- pizza place ---------- */
const WORD = { tomato: ['1 tomato', 'tomatoes', 'tomato', 'tomato'], mushroom: ['1 mushroom', 'mushrooms', 'mushroom', 'mushrooms'], cheese: ['1 piece of cheese', 'pieces of cheese', 'piece of cheese', 'cheese'], chili: ['1 chili', 'chilies', 'chili', 'chilies'], fish: ['1 fish', 'fish', 'fish', 'fish'], banana: ['1 banana', 'bananas', 'banana', 'bananas'], carrot: ['1 carrot', 'carrots', 'carrot', 'carrots'], egg: ['1 egg', 'eggs', 'egg', 'eggs'], choco: ['1 piece of chocolate', 'pieces of chocolate', 'piece of chocolate', 'chocolate'] };
function pizza(n = 0, sum = 0) {
  const lv = lvl('pizza'); if (n === 4) { Quest.hit('pizza'); return shift('pizza', sum >= 14, 'Closing time!', sum >= 14 ? 'Four customers, zero burnt eyebrows. Here are your tips!' : 'Phew, that was a busy one. Here are your tips!', sum && sum + lv, () => pizza()); }
  const tops = ['tomato', 'mushroom', 'cheese', 'chili', 'fish', 'banana', 'carrot', 'egg', 'choco'].slice(0, 6 + Math.min(3, lv)), many = Math.min(4, (n < 1 ? 2 : 3) + (lv > 3 ? 1 : 0)), ks = shuffle(tops), order = [];
  ks.slice(0, many).forEach((k, i) => order.push({ k, n: 1 + Math.floor(Math.random() * 3) + (n > 2 ? 1 : 0), s: n === 1 && !i ? 1 : n > 1 && i < 2 ? i + 1 : 0 }));
  // from level 3 some amounts are little riddles about the first topping
  const amt = o => o.n === 1 ? WORD[o.k][0] : o.n + ' ' + WORD[o.k][1], ask = (o, i) => { const f = order[0], d = o.n - f.n; if (lv > 1 && i === order.length - 1 && f.n > 0) { if (!d) return `as many ${WORD[o.k][1]} as ${WORD[f.k][1]}`; if (d === 1) return `one more ${WORD[o.k][2]} than ${WORD[f.k][1]}`; if (o.n === f.n * 2) return `double as many ${WORD[o.k][1]} as ${WORD[f.k][1]}`; } return amt(o); };
  const b = open(`Order ${n + 1} of 4 · Level ${lv + 1}`, 'split'), left = box(b, 'pie'), right = box(b, 'side'), on = []; let sel = null;
  const client = box(right, 'client'); client.append(person(pick(['girl', 'adam']), { main: 1 + Math.floor(Math.random() * 7), top: 1 + Math.floor(Math.random() * 7), hair: Math.floor(Math.random() * 8) }, Math.random() < 0.6 ? { head: pick(['sunhat', 'cap', 'party', 'bow', 'phones']) } : {}));
  say(client, 'I would like ' + order.map((o, i) => `${ask(o, i)}${o.s ? ' on the ' + ['', 'LEFT', 'RIGHT'][o.s] + ' half' : ''}`).join(', ') + (n > 1 ? `. And NO ${WORD[ks[many]][3]}!` : ', please!'));
  const disc = box(left, 'disc', svg('0 0 300 300', C(150, 150, 142, '#e0a052') + C(150, 150, 124, '#e8452c') + C(150, 150, 114, '#ffe08a', 0) + P('M150 30V270', 'none', 'stroke="#d98a2b" stroke-width="3" stroke-dasharray="7 9"')));
  disc.onclick = e => { if (!sel) return toast('Pick a topping first!'); const q = disc.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 100, y = (e.clientY - q.top) / q.height * 100; if (Math.hypot(x - 50, y - 50) > 36) return; const t = { k: sel, x }, m = box(disc, 'top', food(sel)); m.style.left = x + '%'; m.style.top = y + '%'; m.onclick = v => { v.stopPropagation(); on.splice(on.indexOf(t), 1); m.remove(); sfx.tick(); }; on.push(t); sfx.pop(); };
  const g = box(right, 'grid small'); tops.forEach(k => { const c = btn(g, '', () => { sel = k; sfx.tick(); g.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === c)); }, 'good'); c.innerHTML = `<div class="pic">${food(k)}</div><span>${FOOD[k][0]}</span>`; });
  const go = btn(right, 'Into the oven!', () => {
    if (!on.length) return toast('It is still empty!'); go.remove(); g.remove(); disc.onclick = null; let wrong = 0; for (const k of tops) { const o = order.find(q => q.k === k), L = on.filter(t => t.k === k && t.x < 50).length, Rr = on.filter(t => t.k === k && t.x >= 50).length; if (!o) wrong += L + Rr; else if (!o.s) wrong += Math.abs(o.n - L - Rr); else wrong += o.s === 1 ? Math.abs(o.n - L) + Rr : Math.abs(o.n - Rr) + L; }
    say(right, 'Stop the oven when the marker is in the gold part!'); const w = Math.max(9, 24 - n * 4 - lv), z = 20 + Math.random() * 50, bar = box(right, 'oven', `<b style="left:${z}%;width:${w}%"></b><i></i>`); let p = 0, d = 1, end = 0; loop(dt => { if (end) return; p += d * dt * Math.min(135, 62 + n * 16 + lv * 5); if (p > 100) { p = 100; d = -1; } if (p < 0) { p = 0; d = 1; } bar.lastChild.style.left = p + '%'; disc.style.filter = `brightness(${1.05 - p / 260})`; });
    btn(right, 'STOP!', s => { if (end) return; end = 1; s.remove(); const good = p >= z && p <= z + w, stars = (wrong ? wrong < 3 ? 1 : 0 : 2) + (good ? 1 : 0); disc.style.filter = p > z + w ? 'brightness(.5)' : ''; [sfx.bump, sfx.tick, sfx.star, sfx.win][stars](); box(right, 'stars', [1, 2, 3].map(k => `<i class="star${k <= stars ? '' : ' no'}"></i>`).join('')); say(right, stars === 3 ? 'PERFECT! Best pizza in the city!' : wrong ? 'Hmm, ' + (wrong < 3 ? 'not quite what I ordered, but tasty.' : 'did you mix me up with somebody else?') : p > z + w ? 'Crunchy. Very, very crunchy.' : 'It is still a bit cold in the middle.'); btn(right, n < 3 ? 'Next customer' : 'Count the tips', () => pizza(n + 1, sum + [0, 2, 4, 7][stars]), 'gold'); right.scrollTop = 9999; }, 'gold wide');
  }, 'gold wide');
}

/* ---------- pets ---------- */
function adopt() {
  const b = open('Pet center', ''); b.append(el('h3', '', 'Your pets')); const mine = box(b, 'grid big');
  save.pets.forEach((p, i) => { const c = btn(mine, '', () => p.kind === 'miso' ? (p.on = p.on ? 0 : 1, keep(), World.redraw(), adopt()) : salon(i), 'good' + (p.on ? ' on' : '')); c.innerHTML = `<div class="pic">${petArt(p)}</div>`; c.append(el('span', '', p.name + (p.on ? ' is with you' : ' is resting'))); });
  b.append(el('h3', '', 'Looking for a home')); const g = box(b, 'grid big');
  for (const k in PETS) { const [name, cost, col] = PETS[k], c = btn(g, '', () => { if (save.pets.length > 9) return toast('Your house is full of pets!'); if (save.coins < cost) return toast(`You need ${cost - save.coins} more coins. Try trick school!`); ask('Adopt this ' + name.toLowerCase() + '?', `It costs ${cost} coins, and it will love you forever.`, [['Yes, come home!', () => { pay(-cost); save.pets.push({ kind: k, name: pick(['Biscuit', 'Pickle', 'Noodle', 'Zaza', 'Bubbles', 'Mango', 'Captain', 'Fifi']), col, collar: '#ff5fa2', on: save.pets.filter(p => p.on).length < 4 ? 1 : 0 }); keep(); sfx.win(); confetti(); World.redraw(); salon(save.pets.length - 1); }], ['Not today', () => {}]]); }, 'good'); c.innerHTML = `<div class="pic">${petSvg(k, col, '')}</div><span>${name} · ${cost}</span>`; }
}
function salon(i) {
  const p = save.pets[i], b = open('Pet salon', 'split'), left = box(b, 'model'), right = box(b, 'side'); const draw = () => { left.innerHTML = petArt(p); keep(); World.redraw(); }; draw();
  right.append(el('h3', '', 'Name')); const inp = el('input'); inp.id = 'petname'; inp.maxLength = 14; inp.value = p.name; inp.setAttribute('aria-label', 'Pet name'); inp.oninput = () => { p.name = inp.value.trim() || 'Pet'; keep(); }; right.append(inp);
  for (const [t, key, cols] of [['Fur color', 'col', PETCOLORS], ['Collar', 'collar', ['', '#ff5fa2', '#ffcf33', '#3ddc97', '#3d8bf0', '#9a63e6', '#e8364f']]]) { right.append(el('h3', '', t)); const row = box(right, 'dots'); cols.forEach(c => { const d = btn(row, '', () => { p[key] = c; row.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === d)); sfx.tick(); draw(); }, 'dye' + (p[key] === c ? ' on' : '')); d.style.background = c || 'conic-gradient(#fff 0 50%,#d9cdf0 0)'; d.setAttribute('aria-label', c ? t + ' ' + c : 'None'); }); }
  const row = box(right, 'row'); btn(row, p.on ? 'Leave at home to rest' : 'Come with us', () => { if (!p.on && save.pets.filter(q => q.on).length > 3) return toast('Four pets at a time!'); p.on = p.on ? 0 : 1; keep(); World.redraw(); salon(i); }); btn(row, 'All pets', adopt, 'gold');
}
function tricks() {
  const p = pick(save.pets.filter(q => q.on).concat(save.pets.some(q => q.on) ? [] : save.pets[0])), b = open('Trick school', 'center'), T = [['Jump', 'hop', 523], ['Wiggle', 'jig', 659], ['Spin', 'spin', 784], ['Bow', 'bow', 392], ['Flip', 'flip', 880], ['Stretch', 'grow', 330]].slice(0, 4 + Math.min(2, lvl('trick') >> 1)), goal = 3 + lvl('trick'), seq = []; const talk = say(b, `Watch ${p.name}, then copy the tricks in the same order! Reach ${goal} tricks to go up a level.`), pet = box(b, 'trick', petArt(p)), row = box(b, 'row pads'); let at = 0, lock = 1;
  const doIt = i => { pet.classList.remove('hop', 'jig', 'spin', 'bow', 'flip', 'grow'); void pet.offsetWidth; pet.classList.add(T[i][1]); tone(T[i][2], 0.3); flash(row.children[i], 'lit2'); };
  T.forEach((t, i) => btn(row, t[0], () => { if (lock) return; doIt(i); if (seq[at] !== i) { lock = 1; sfx.bump(); const n = seq.length - 1, best = save.best.trick || 0; save.best.trick = Math.max(best, n); return wait(900, () => shift('trick', n >= goal, n > best ? 'New record!' : 'Good try!', `${p.name} learned ${n} trick${n === 1 ? "" : "s"} in a row. Your best is ${save.best.trick}.`, n * 2, tricks)); } if (++at === seq.length) { lock = 1; if (at === 3) Quest.hit('trick'); talk.textContent = pick(['Clever!', 'Wow!', 'What a memory!', 'More, more!']); wait(900, more); } }, ['tA', 'tB', 'tC', 'tD', 'tE', 'tF'][i]));
  const more = () => { seq.push(Math.floor(Math.random() * 4)); at = 0; lock = 1; const gap = Math.max(420, 760 - seq.length * 30); seq.forEach((i, k) => wait(400 + k * gap, () => doIt(i))); wait(400 + seq.length * gap, () => { lock = 0; talk.textContent = 'Your turn! ' + seq.length + (seq.length > 1 ? ' tricks.' : ' trick.'); }); };
  wait(900, more);
}

/* ---------- beach and pool ---------- */
function dig() {
  const lv = lvl('dig'), K = 3 + (lv > 2) + (lv > 5), crabs = [], W = 8, H = 5, b = open('Treasure hunt · Level ' + (lv + 1), 'center'), spots = []; while (spots.length < K) { const s = Math.floor(Math.random() * W * H); if (!spots.includes(s)) spots.push(s); } while (crabs.length < Math.min(5, lv)) { const s = Math.floor(Math.random() * W * H); if (!spots.includes(s) && !crabs.includes(s)) crabs.push(s); } let left = 13 + (K - 3) * 3, got = 0; const talk = say(b, `${['Three', 'Four', 'Five'][K - 3]} treasures are buried here. Each number tells you how many steps away the nearest one is.` + (crabs.length ? ' Watch out for crabs! They steal a dig.' : '')), info = box(b, 'prize'), g = box(b, 'sand'); const show = () => info.textContent = `${left} digs left · ${got} of ${K} found`; show();
  for (let i = 0; i < W * H; i++) { const c = btn(g, '', () => {
    if (c.disabled || !left) return; c.disabled = true; left--; if (spots.includes(i)) { got++; spots.splice(spots.indexOf(i), 1); c.className = 'found'; c.innerHTML = ITEMS[got === K ? 'chest' : 'shell'][3]; if (got === 1) Quest.hit('dig'); sfx.star(); talk.textContent = pick(['Treasure!', 'Ooh, shiny!', 'You found one!']); }
    else { const d = Math.min(...spots.map(s => Math.abs(s % W - i % W) + Math.abs((s / W | 0) - (i / W | 0)))); c.textContent = d; c.className = 'd' + Math.min(5, d); tone(700 - d * 60, 0.1, 'sine'); talk.textContent = d === 1 ? 'So close! It is right next door.' : d < 4 ? 'Getting warmer...' : 'Brrr, cold. Try far from here.'; if (crabs.includes(i)) { left = Math.max(0, left - 1); c.innerHTML = Quest.BIT.crab; c.append(el('b', 'crabn', String(d))); flash(g, 'shake'); sfx.bump(); talk.textContent = 'SNIP! A crab stole one of your digs!'; } } show();
    if (got === K || !left) { const n = save.best.dig || 0; let extra = ''; if (got === K) { save.best.dig = n + 1; const gift = n === 0 ? 'shell' : n === 2 ? 'chest' : ''; if (gift) { save.bag[gift] = (save.bag[gift] || 0) + 1; extra = ` You also get to keep a ${ITEMS[gift][0].toLowerCase()}. Find it in Decorate!`; } keep(); } g.querySelectorAll('button').forEach((q, k) => { if (spots.includes(k)) q.textContent = 'X'; q.disabled = true; }); wait(1300, () => shift('dig', got === K, got === K ? 'You found them all!' : got ? 'Not bad, captain!' : 'The crabs hid it well!', got === K ? 'You are the greatest treasure hunter in the city.' + extra : 'The X shows what you missed. Try again?', got * 4 + (got === K ? left : 0), dig)); }
  }); c.setAttribute('aria-label', 'Dig here'); }
}
function swim() {
  const lv = save.best.swim || 0, b = open('Swim race', 'center'), talk = say(b, 'Tap LEFT, RIGHT, LEFT, RIGHT to swim. The same arm twice makes you splash about!'), lanes = box(b, 'lanes'); let me = 0, him = 0, last = -1, on = 0; const L = ['layla', 'adam'].map(w => { const l = box(lanes, 'lane'), s = box(l, 'swimmer'); s.append(person(w === 'layla' ? 'side' : 'aside', save.dye[w], save.wear[w])); s.classList.add('kick'); s.arm = box(s, 'arm'); s.turn = 0; return s; });
  const paddle = s => { s.arm.style.rotate = (s.turn += 180) + 'deg'; for (let i = 0; i < 3; i++) { const d = box(s, 'dropz'); d.style.cssText = 'left:70%;top:50%'; d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${-20 - Math.random() * 50}px,${-30 - Math.random() * 30}px)`, opacity: 0.9, offset: 0.5 }, { transform: `translate(${-40 - Math.random() * 60}px,20px)`, opacity: 0 }], 480).onfinish = () => d.remove(); } }; let hisT = 0;
  const row = box(b, 'row pads'), arm = k => { if (!on) return; if (k !== last) paddle(L[0]); if (k === last) { me = Math.max(0, me - 1.2); sfx.bump(); flash(L[0], 'shake'); } else { me += 2.4; tone(k ? 420 : 340, 0.06, 'sine', 200); } last = k; }; for (const k of [0, 1]) { const q = btn(row, k ? 'Right arm' : 'Left arm', () => {}, k ? 'tB' : 'tA'); q.onclick = null; q.onpointerdown = e => { e.preventDefault(); arm(k); }; }
  const kd = e => { if (e.key === 'ArrowLeft') arm(0); if (e.key === 'ArrowRight') arm(1); }; addEventListener('keydown', kd); later(() => removeEventListener('keydown', kd));
  ['3', '2', '1', 'GO!'].forEach((t, i) => wait(1600 + i * 700, () => { talk.textContent = t; tone(i < 3 ? 440 : 880, 0.2); if (i === 3) on = 1; }));
  loop(dt => { if (on) { if ((hisT -= dt) < 0) { hisT = 0.3; paddle(L[1]); } him += dt * Math.min(12.5, 5.6 + lv * 0.8) * (0.85 + Math.random() * 0.3); if (me >= 100 || him >= 100) { on = 0; const win = me >= him; if (win) save.best.swim = lv + 1; keep(); Quest.hit('swim'); wait(500, () => result(win ? 'Layla wins!' : 'Adam wins!', win ? 'Adam says his goggles slipped. He will be faster next time.' : 'Adam is doing a victory dance. Quick, ask for a rematch!', win ? 8 + Math.min(8, lv) : 2, swim)); } } L[0].style.left = Math.min(100, me) * 0.86 + '%'; L[1].style.left = Math.min(100, him) * 0.86 + '%'; });
}

/* ---------- painting ---------- */
function paint() {
  const b = open('Paint a picture', ''), c = el('canvas', 'easel'); c.width = 720; c.height = 480; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 720, 480); x.lineCap = x.lineJoin = 'round'; b.append(c); let col = '#8b5cf6', size = 14, tool = 'brush', hue = 0, last = null; const undo = [];
  const row = box(b, 'dots'), cols = ['#2d1b4e', '#ffffff', '#e8364f', '#ff9438', '#ffcf33', '#3fbf5f', '#3ab8e8', '#3d5bf0', '#8b5cf6', '#ff7fb8', '#8a5a3c', 'rainbow']; cols.forEach(k => { const d = btn(row, '', () => { col = k; mark(); sfx.tick(); }, 'dye'); d.dataset.c = k; d.setAttribute('aria-label', k); d.style.background = k === 'rainbow' ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : k; });
  const tr = box(b, 'row'); for (const [t, v] of [['Thin', 5], ['Medium', 14], ['Fat', 38]]) { const q = btn(tr, t, () => { size = v; tool = 'brush'; mark(); }); q.dataset.t = v; } for (const t of ['Star', 'Heart', 'Fill']) { const q = btn(tr, t, () => { tool = t; mark(); }); q.dataset.t = t; }
  const mark = () => { row.querySelectorAll('button').forEach(d => d.classList.toggle('on', d.dataset.c === col)); tr.querySelectorAll('[data-t]').forEach(d => d.classList.toggle('gold', d.dataset.t === String(tool === 'brush' ? size : tool))); }; mark();
  btn(tr, 'Undo', () => { const u = undo.pop(); if (u) x.putImageData(u, 0, 0); });
  btn(tr, 'Hang it up!', () => { if (!undo.length) return toast('Paint something first!'); if (save.art.length > 15) return toast('Your gallery is full! Take one down first.'); const s = document.createElement('canvas'); s.width = 420; s.height = 280; s.getContext('2d').drawImage(c, 0, 0, 420, 280); const id = 'art' + Date.now(), at = World.where(); save.art.push({ id, src: s.toDataURL('image/jpeg', 0.8), up: 1 }); (save.put[at] = save.put[at] || []).push({ id, x: 30 + Math.random() * 40, y: 36, s: 1 }); keep(); World.redraw(); close(); sfx.win(); confetti(); setTimeout(() => Quest.hit('paint'), 2700); toast('Your painting is on the wall. Drag it anywhere!'); }, 'gold');
  const at = e => { const q = c.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * 720, (e.clientY - q.top) / q.height * 480]; }, ink = () => col === 'rainbow' ? `hsl(${hue += 7} 90% 58%)` : col;
  c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); undo.push(x.getImageData(0, 0, 720, 480)); if (undo.length > 12) undo.shift(); const p = at(e); if (tool === 'Fill') return fill(p); if (tool !== 'brush') { const d = new Path2D(tool === 'Star' ? starD(p[0], p[1], 46) : heartD(p[0], p[1], 32)); x.fillStyle = ink(); x.fill(d); sfx.pop(); return; } last = p; draw(p); };
  const draw = p => { x.strokeStyle = ink(); x.lineWidth = size; x.beginPath(); x.moveTo(...last); x.lineTo(p[0] + 0.1, p[1]); x.stroke(); last = p; };
  c.onpointermove = e => { if (last) draw(at(e)); }; c.onpointerup = c.onpointercancel = () => last = null;
  const fill = p => { const d = x.getImageData(0, 0, 720, 480), a = new Uint32Array(d.data.buffer), s = (p[1] | 0) * 720 + (p[0] | 0), t = document.createElement('canvas').getContext('2d'); t.fillStyle = ink(); t.fillRect(0, 0, 1, 1); const n = new Uint32Array(t.getImageData(0, 0, 1, 1).data.buffer)[0], o = d.data.slice(s * 4, s * 4 + 3); if (a[s] === n) return; const like = i => a[i] !== n && Math.abs(d.data[i * 4] - o[0]) + Math.abs(d.data[i * 4 + 1] - o[1]) + Math.abs(d.data[i * 4 + 2] - o[2]) < 90, q = [s]; while (q.length) { const i = q.pop(); if (!like(i)) continue; a[i] = n; const X = i % 720; if (X) q.push(i - 1); if (X < 719) q.push(i + 1); if (i > 719) q.push(i - 720); if (i < 720 * 479) q.push(i + 720); } x.putImageData(d, 0, 0); sfx.pop(); };
}

/* ---------- film studio ---------- */
const SETS = { film: 'Theater', beach: 'Beach', loft: 'Attic', pool: 'Pool', living: 'Villa', market: 'Market', club: 'Clubhouse', library: 'Library', noodlebar: 'Noodle house', sea: 'Under the sea', moon: 'Moon room' };
const castArt = k => Kit.cast(k), castW = k => Kit.width(k) * 0.62;
function scene(p, set, cast) { const s = box(p, 'set'); s.style.backgroundImage = `url(art/${set}.webp)`; const ns = cast.map((k, i) => { const n = box(s, 'puppet'); n.append(castArt(k)); n.style.width = castW(k) + '%'; return n; }); return [s, ns]; }
function talkOn(s, n, t) { const b = el('p', 'bubble line', t); n.querySelectorAll('.line').forEach(q => q.remove()); n.append(b); setTimeout(() => b.remove(), 2400); }
function film() {
  const b = open('Make a film', ''); let set = 'film'; const cast = ['layla', 'adam']; say(b, 'Choose a place and up to five stars. Then press Record, drag them around and make them talk!');
  b.append(el('h3', '', 'Where?')); const g = box(b, 'grid'); for (const k in SETS) { const c = btn(g, '', () => { set = k; g.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === c)); sfx.tick(); }, 'good' + (k === set ? ' on' : '')); c.innerHTML = `<div class="shot" style="background-image:url(art/${k}.webp)"></div><span>${SETS[k]}</span>`; }
  b.append(el('h3', '', 'Who and what?')); const h = box(b, 'grid'); for (const k of ['layla', 'adam', ...Kit.who().slice(2), ...save.art.filter(a => a.cut).map(a => a.id), 'ball', 'teddy', 'chest', 'tent', 'disco', 'fruit']) { const c = btn(h, '', () => { const i = cast.indexOf(k); if (i >= 0) cast.splice(i, 1); else if (cast.length > 4) return toast('Five stars is the limit!'); else cast.push(k); c.classList.toggle('on', cast.includes(k)); sfx.tick(); }, 'good' + (cast.includes(k) ? ' on' : '')); const q = box(c, 'pic'); q.append(castArt(k)); c.append(el('span', '', Kit.name(k) || (ITEMS[k] || ['My drawing'])[0])); }
  btn(b, 'To the set!', () => cast.length ? record(set, cast) : toast('A film needs a star!'), 'gold wide');
}
function record(set, cast) {
  const b = open('Lights, camera...', ''), [s, ns] = scene(b, set, cast), pos = cast.map((k, i) => [18 + i * 64 / Math.max(1, cast.length - 1 || 1), 92]), F = [], ev = []; let rec = 0, t = 0, talker = 0; const MAX = 200;
  const put = i => { ns[i].style.left = pos[i][0] + '%'; ns[i].style.top = pos[i][1] + '%'; ns[i].style.zIndex = Math.round(pos[i][1]); }; ns.forEach((n, i) => { put(i); let on = 0; n.onpointerdown = e => { e.preventDefault(); n.setPointerCapture(e.pointerId); on = 1; talker = i; ns.forEach((q, k) => q.classList.toggle('star1', k === i)); }; n.onpointermove = e => { if (!on) return; const q = s.getBoundingClientRect(); pos[i] = [clamp((e.clientX - q.left) / q.width * 100, 3, 97), clamp((e.clientY - q.top) / q.height * 100 + 12, 20, 99)]; put(i); }; n.onpointerup = n.onpointercancel = () => on = 0; }); ns[0].classList.add('star1');
  const bar = box(b, 'meter', '<i></i>'), row = box(b, 'row'), inp = el('input'); inp.id = 'lineinput'; inp.maxLength = 40; inp.placeholder = 'Type a line for the glowing star'; inp.setAttribute('aria-label', 'A line to say'); row.append(inp);
  const speak = t => { talkOn(s, ns[talker], t); if (rec) ev.push([F.length, talker, t]); sfx.boing(); }; btn(row, 'Say it', () => { const v = inp.value.trim(); if (v) speak(v); inp.value = ''; }); for (const q of ['Ha ha ha!', 'Oh no!', 'Look over there!']) btn(row, q, () => speak(q));
  const r2 = box(b, 'row'), go = btn(r2, 'Record', () => { if (!rec) { rec = 1; F.length = ev.length = 0; go.textContent = 'Cut!'; go.className = 'recon'; tone(900, 0.2); } else end(); }, 'gold');
  const id = setInterval(() => { if (!rec) return; F.push(pos.flat().map(v => Math.round(v * 2) / 2)); bar.firstChild.style.width = F.length / MAX * 100 + '%'; if (F.length >= MAX) end(); }, 100); later(() => clearInterval(id));
  const end = () => { if (F.length < 10) return toast('Keep going, that was very short!'); rec = 0; const b = open('And... cut!', 'center'), inp = el('input'); say(b, 'What is your film called?'); inp.id = 'filmname'; inp.maxLength = 28; inp.placeholder = 'The Great Noodle Mystery'; inp.setAttribute('aria-label', 'Film name'); b.append(inp); btn(b, 'Watch it!', () => { const f = { name: inp.value.trim() || 'My film', set, cast, F: [...F], ev: [...ev] }; save.films.unshift(f); save.films.length = Math.min(4, save.films.length); const day = new Date().toDateString(); const n = save.best.filmDay === day ? save.best.films || 0 : 0; save.best.filmDay = day; save.best.films = n + 1; if (n < 3) pay(10, 'a new film'); keep(); watch(f); Quest.hit('film'); }, 'gold'); };
}
function watch(f) {
  const b = open(f.name, ''), [s, ns] = scene(b, f.set, f.cast), title = box(s, 'title'); title.append(el('b', '', f.name), el('span', '', 'A film by Layla')); let t = -2.2, done = 0; sfx.win();
  const fired = new Set(); loop(dt => { if (done) return; t += dt; const p = clamp(t * 10, 0, f.F.length - 1), a = f.F[p | 0], c = f.F[Math.min(f.F.length - 1, (p | 0) + 1)], k = p % 1; title.classList.toggle('gone', t > -0.2); ns.forEach((n, i) => { const x = a[i * 2] + (c[i * 2] - a[i * 2]) * k, y = a[i * 2 + 1] + (c[i * 2 + 1] - a[i * 2 + 1]) * k; n.style.left = x + '%'; n.style.top = y + '%'; n.style.zIndex = Math.round(y); }); f.ev.forEach((e, i) => { if (t > 0 && p >= e[0] && !fired.has(i)) { fired.add(i); talkOn(s, ns[e[1]], e[2]); sfx.boing(); } }); if (t * 10 > f.F.length + 5) { done = 1; title.classList.remove('gone'); title.firstChild.textContent = 'The end'; sfx.win(); } });
  const r = box(b, 'row'); btn(r, 'Watch again', () => watch(f), 'gold'); btn(r, 'All films', cinema); btn(r, 'Done', close);
}
function cinema() { const b = open('Your films', 'center'); if (!save.films.length) { say(b, 'No films yet! Shall we go and make one?'); btn(b, 'Go to the film studio', () => { close(); World.where() === 'film' ? film() : World.go('film'); }, 'gold'); } save.films.forEach(f => btn(b, 'Play “' + f.name + '”', () => watch(f), 'gold wide')); }

/* ---------- piano ---------- */
function piano() { const b = open('Piano', 'center'), k = box(b, 'keys'); [262, 294, 330, 349, 392, 440, 494, 523].forEach((f, i) => { const q = btn(k, 'CDEFGABC'[i], () => {}); q.onclick = null; q.style.background = `hsl(${i * 42} 90% 78%)`; q.onpointerdown = () => { tone(f, 0.7); tone(f * 2, 0.5, 'sine', 0, 0, 0.05); flash(q, 'lit2'); }; }); say(b, 'Make up your own song!'); }

return { kit: { later, wait, loop, result, pay }, dress: () => dress(0), boutique: () => dress(1), stylist: () => stylist(), market, list, cook, guest, pizza: () => pizza(), adopt, tricks, dig, swim, paint, film, cinema, piano, close, open, mine, from, ret };
})();
World.enter();
