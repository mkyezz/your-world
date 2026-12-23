// The house, the city, and everyone who walks around in them.
{
const { $, el, save, keep, total, tone, sfx, confetti, ask, show } = YW;
const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- save: older games gain the new parts and keep everything they had ---------- */
if (save.coins === undefined) save.coins = 0;
if (!save.v2) { save.v2 = 1; save.coins += 40 + total() * 5; }
const base = { at: 'living', put: { living: [{ id: "sofa", x: 17, y: 74, s: 1 }, { id: "plant", x: 31, y: 72, s: 1 }, { id: "tv", x: 78, y: 74, s: 1 }], studio: [{ id: "rug", x: 50, y: 92, s: 1 }] }, bag: {}, given: [], wear: { layla: {}, adam: {} }, dye: { layla: {}, adam: {} }, wardrobe: [], pets: [{ kind: 'miso', name: 'Miso', on: 1 }], mood: {}, wall: {}, art: [], films: [], pantry: { egg: 2, milk: 2, noodles: 2, cheese: 2, tomato: 2 }, cooked: [], best: {} };
for (const k in base) if (save[k] === undefined) save[k] = base[k];
function money(n, why) { save.coins += n; keep(); hud(); if (n > 0) { [988, 1319].forEach((f, i) => tone(f, 0.18, 'square', 0, i * 0.08, 0.06)); if (why) toast(`+${n} coins · ${why}`); } }
let toastT; function toast(t) { const b = $('toast'); (document.querySelector('dialog[open]') || document.body).append(b); b.textContent = t; b.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => b.hidden = true, 2600); }

/* ---------- places ---------- */
const HOUSE = ['pool', 'kitchen', 'living', 'bedroom', 'studio', 'attic'];
const R = {
  pool: { name: 'Pool garden', bg: 'pool.webp', floor: 53, acts: [['Swim race', 60, 60, () => Shops.swim()]] },
  kitchen: { name: 'Kitchen', bg: 'kitchen.webp', floor: 72, acts: [['Cook', 89, 72, () => Shops.cook()]] },
  living: { name: 'Living room', bg: 'living.webp', floor: 68, acts: [], walls: 'polygon(0 6%,24% 6%,21% 66%,0 63%,0 6%,100% 6%,76% 6%,79% 66%,100% 63%,100% 6%)' },
  bedroom: { name: 'Bedroom', bg: 'bedroom.webp', floor: 68, acts: [['Wardrobe', 86, 72, () => Shops.dress()]] },
  studio: { name: 'Layla’s room', bg: 'myroom.webp', floor: 68, acts: [['Paint', 50, 74, () => Shops.paint()]], walls: 'polygon(0 0,26% 0,26% 62%,0 62%,0 0,100% 0,73% 0,73% 62%,100% 62%,100% 0)' },
  attic: { name: 'Magic attic', bg: 'loft.jpg', floor: 62, acts: [['Magical notebook', 50, 76, () => show('book')], ['Paint', 86, 68, () => Shops.paint()]] },
  city: { name: 'The city', bg: 'dubai.webp', floor: 0, acts: [] },
  market: { name: 'Market', bg: 'market.webp', floor: 68, shop: 1, acts: [['Shop', 38, 70, () => Shops.market()], ['Help the shopkeeper', 70, 72, () => Shops.list()]] },
  boutique: { name: 'Boutique', bg: 'boutique.webp', floor: 68, shop: 1, acts: [['Try things on', 88, 74, () => Shops.boutique()], ['Be the stylist', 40, 72, () => Shops.stylist()]] },
  pets: { name: 'Pet center', bg: 'pets.webp', floor: 74, shop: 1, acts: [['Adopt a pet', 50, 76, () => Shops.adopt()], ['Trick school', 88, 80, () => Shops.tricks()]] },
  pizza: { name: 'Pizza place', bg: 'pizza.webp', floor: 72, shop: 1, acts: [['Make pizzas', 20, 74, () => Shops.pizza()]] },
  film: { name: 'Film studio', bg: 'film.webp', floor: 64, shop: 1, acts: [['Make a film', 30, 72, () => Shops.film()], ['Watch films', 78, 76, () => Shops.cinema()]] },
  beach: { name: 'Beach', bg: 'beach.webp', floor: 74, shop: 1, acts: [['Treasure hunt', 62, 84, () => Shops.dig()]] }
};
// where the buildings stand on the map: x, y of the sign, y of the road in front
const TOWN = [['home', 'Home', 14, 24, 51], ['market', 'Market', 32, 25, 51], ['', 'School', 50, 22, 51], ['boutique', 'Boutique', 69, 22, 51], ['film', 'Film studio', 88, 21, 51], ['', 'Hospital', 13, 53, 80], ['pets', 'Pet center', 32, 54, 81], ['pizza', 'Pizza place', 49, 52, 82], ['beach', 'Beach', 69, 57, 77], ['', 'Airport', 89, 52, 79]];

/* ---------- recoloring the approved drawings ---------- */
const raw = {}, cache = {};
async function load(f) {
  if (raw[f]) return raw[f];
  return raw[f] = (async () => {
    try { const b = await (await fetch('art/' + f + '.webp')).blob(); return await createImageBitmap(b); }
    catch (e) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'art/' + f + '.webp'; }); }
  })();
}
function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; if (!d) return [0, 0, l];
  const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
function rgb(h, s, l) { const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; }
async function sprite(file, dye) {
  dye = dye || {}; const key = file + [dye.main || 0, dye.top || 0, dye.hair || 0]; if (cache[key]) return cache[key];
  if (key === file + '0,0,0') return cache[key] = 'art/' + file + '.webp';
  try {
    const im = await load(file), c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, x = c.getContext('2d');
    x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H), p = d.data, boy = file[0] === 'a';
    const M = DYES[dye.main || 0], T = DYES[dye.top || 0], Ha = HAIRS[dye.hair || 0];
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 20) continue;
      const y = (i / 4 / W | 0) / H, [h, s, l] = hsl(p[i], p[i + 1], p[i + 2]); let t = null, mid = 0.5;
      if (y < 0.66 && h > 8 && h < 38 && s > 0.33 && l > 0.09 && l < 0.55 && !(boy && y > 0.42)) { t = Ha; mid = 0.33; }
      else if (boy && y > 0.37 && y < 0.755 && l > 0.6 && (s < 0.34 || h > 200)) { t = y < 0.62 ? M : T; mid = 0.9; }
      else if (!boy && y > 0.34 && h > 196 && h < 246 && s > 0.2) { t = M; mid = 0.5; }
      else if (!boy && y > 0.34 && y < 0.55 && (h > 338 || h < 7) && s > 0.4 && l > 0.2) { t = T; mid = 0.6; }
      if (!t || !t[4]) continue;
      const q = rgb(t[1], t[2], clamp(t[3] + (l - mid) * (mid > 0.8 ? 1.3 : 0.95), 0.05, 0.97)); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2];
    }
    x.putImageData(d, 0, 0); return cache[key] = c.toDataURL();
  } catch (e) { return cache[key] = 'art/' + file + '.webp'; }
}
// a person is a sprite with clothes on top; used by the world and by every shop
function person(sp, dye, wear) {
  const n = el('div', 'person'), im = el('img'); im.alt = ''; im.draggable = false; n.innerHTML = wearSvg(sp, wear, 1); n.append(im); n.insertAdjacentHTML('beforeend', wearSvg(sp, wear, 0));
  im.src = cache[sp + [dye && dye.main || 0, dye && dye.top || 0, dye && dye.hair || 0]] || 'art/' + sp + '.webp'; sprite(sp, dye).then(u => im.src = u); return n;
}
const petArt = p => p.kind === 'miso' ? img('p10') : petSvg(p.kind, p.col, p.collar);

/* ---------- the stage ---------- */
let room = save.at in R ? save.at : 'living', cam = 50, camTo = 50, actors = [], items = [], deco = false, chosen = null, lead = 'layla', arrive = null, busy = false;
const st = $('stage');
const saveAt = () => { save.at = room; keep(); };
function hud() { $('coins').textContent = save.coins; $('total').textContent = total(); $('mute').classList.toggle('off', save.mute); }
function giveGifts() {
  for (const [id, need, x, y] of GIFTS) if (need <= total() && !save.given.includes(id)) {
    save.given.push(id); const o = (save.room || {})[id]; (save.put.attic = save.put.attic || []).push({ id, x: o ? o[0] : x, y: o ? o[1] : y, s: 1 });
  }
}
function enter() {
  giveGifts(); keep(); hud(); draw();
}
function goRoom(r, side) {
  if (busy) return; busy = true; $('fade').classList.add('on'); sfx.tick(); closeDeco();
  setTimeout(() => { room = r; saveAt(); draw(side); $('fade').classList.remove('on'); busy = false; }, 260);
}
function draw(side) {
  const S = R[room]; st.textContent = ''; actors = []; items = []; arrive = null;
  st.style.backgroundImage = `url(art/${S.bg})`; $('place').textContent = S.name; $('home').dataset.room = room;
  const i = HOUSE.indexOf(room);
  door('left', i > 0 ? HOUSE[i - 1] : 0); door('right', i >= 0 && i < HOUSE.length - 1 ? HOUSE[i + 1] : 0);
  chips();
  if (room === 'city') { town(); if (innerWidth < innerHeight) setTimeout(() => room === 'city' && toast('Slide the city sideways to find more shops!'), 700); return; }
  if (S.walls && save.wall[room]) { const w = el('div', 'wall'); w.style.background = DYES[save.wall[room]][4]; w.style.clipPath = S.walls.replace('polygon(', 'polygon(evenodd,'); st.append(w); }
  if (!S.shop) for (const o of save.put[room] || []) addItem(o);
  const x = side === 'left' ? 10 : side === 'right' ? 90 : S.shop ? 50 : 46;
  const y = Math.max(S.floor + 14, 82);
  addActor('layla', x, y); if (!S.shop || room !== 'x') addActor('adam', x + (x > 50 ? -13 : 13), y + 3);
  save.pets.filter(p => p.on).slice(0, 4).forEach((p, k) => addActor('pet', clamp(x + (x > 50 ? 7 : -9) * (k % 2 ? -1 : 1) * (1 + k * 0.7), 6, 94), y + 7 + k * 2, p));
  mood(); cam = camTo = x; snap(); place();
}
function door(id, to) { const b = $(id); b.hidden = !to; if (to) { b.querySelector('span').textContent = R[to].name; b.onclick = () => { walk(lead, id === 'left' ? 2 : 98, null, () => goRoom(to, id === 'left' ? 'right' : 'left')); }; } }
function chips() {
  const f = $('acts'); f.textContent = ''; const S = R[room];
  const add = (t, fn, c) => { const b = el('button', c, t); b.onclick = () => { sfx.tick(); fn(); }; f.append(b); };
  for (const [t, x, y, fn] of S.acts) add(t, () => walk(lead, x, y, fn), 'gold');
  if (room === 'city') return;
  if (S.shop) add('Back to the city', () => goRoom('city'));
  else { add('Go to the city', () => goRoom('city'), 'pinkb'); add('Dress up', () => Shops.dress()); add('Decorate', () => openDeco()); }
}
function mood() {
  st.querySelectorAll('.mood').forEach(n => n.remove()); const m = save.mood[room]; if (!m || R[room].shop) return;
  const n = el('div', 'mood ' + m); st.append(n);
}
const depth = y => 0.72 + (y - 55) / 45 * 0.4;
function place(only) {
  for (const a of only ? [only] : actors.concat(items)) {
    const k = a.o ? (a.o.s || 1) * (ITEMS[a.o.id] && ITEMS[a.o.id][4] || a.art ? 1 : depth(a.y)) : depth(a.y);
    a.n.style.left = a.x + '%'; a.n.style.top = a.y + '%'; a.k = k; if (!a.sized) { a.sized = 1; a.n.style.width = a.w + '%'; } a.n.style.transform = `translate(-50%,-100%) scale(${k.toFixed(3)})`;
    const z = a.flat ? 1 : a.hang ? 2 : Math.round(a.y * 10); if (z !== a.z) a.n.style.zIndex = a.z = z; if (a.o) a.n.firstChild.style.transform = a.o.f ? 'scaleX(-1)' : '';
  }
}
function view() { const b = st.offsetWidth || 1; return Math.min(50, innerWidth / b * 50); } // half of what is visible, in %
function snap() { const v = view(); cam = clamp(cam, v, 100 - v); st.style.transform = `translate(-50%,-50%) translateX(${((50 - cam) / 100 * st.offsetWidth).toFixed(1)}px)`; }

/* ---------- people and pets ---------- */
const SAY = {
  layla: ['What should we do now?', 'I love this place!', 'Do I look like an artist?', 'Follow me!', 'I have an idea. A BIG idea.', 'Miso, stop licking that.'],
  adam: ['Race you to the pizza place!', 'Goooal!', 'Is it dinner yet?', 'I am not lost. I am exploring.', 'I could beat you with my eyes closed.'],
  pet: ['Feed me?', 'Pet me again!', 'I found a sock!', '*happy wiggle*', 'Zoooom!'], miso: ['Meow.', 'Achoo!', 'Purrrr.', 'I meant to do that.', 'No baths.']
};
function addActor(kind, x, y, pet) {
  const n = el('div', 'thing actor ' + kind), a = { kind, n, x: clamp(x, 4, 96), y, w: kind === 'pet' ? 6.2 : kind === 'adam' ? 8.6 : 10.3, pet, dir: 1 };
  look(a, 0); st.append(n); actors.push(a); hands(a); return a;
}
function look(a, moving) {
  if (a.side === !!moving && a.n.firstChild && moving) { a.n.firstChild.style.transform = a.dir < 0 ? 'scaleX(-1)' : ''; return; }
  a.side = !!moving; let b;
  if (a.kind === 'pet') { b = el('div', 'body'); b.innerHTML = petArt(a.pet); }
  else { b = person(a.kind === 'layla' ? (moving ? 'side' : 'girl') : (moving ? 'aside' : 'adam'), save.dye[a.kind], save.wear[a.kind]); b.classList.add('body'); }
  if (moving) b.style.transform = a.dir < 0 ? 'scaleX(-1)' : '';
  a.n.replaceChildren(b); a.n.classList.toggle('walk', !!moving);
}
function walk(who, x, y, then) {
  const a = actors.find(q => q.kind === who); if (!a) { if (then) then(); return; }
  a.tx = clamp(x, 3, 97); a.ty = y ? clamp(y, R[room].floor + 2, 97) : a.y; a.then = then; a.dir = a.tx < a.x ? -1 : 1; camTo = a.tx; panned = false;
  const mate = actors.find(q => q.kind === (who === 'layla' ? 'adam' : 'layla'));
  if (mate && Math.abs(mate.x - a.tx) > 24) { mate.tx = clamp(a.tx + (mate.x < a.tx ? -13 : 13), 4, 96); mate.ty = clamp(a.ty + 3, 0, 96); mate.dir = mate.tx < mate.x ? -1 : 1; }
  actors.filter(q => q.kind === 'pet').forEach((q, i) => { q.tx = clamp(a.tx - a.dir * (8 + i * 6), 4, 96); q.ty = clamp(a.ty + 5 + i * 2, 0, 97); q.dir = q.tx < q.x ? -1 : 1; });
}
function bubble(a, text) {
  st.querySelectorAll('.pop').forEach(p => p.remove()); const b = el('p', 'bubble pop', text), v = view();
  b.style.left = clamp(a.x, cam - v + 9, cam + v - 9) + '%'; b.style.top = a.n.offsetTop - a.n.offsetHeight * a.k + 'px'; st.append(b); setTimeout(() => b.remove(), 1900);
}
const act = (n, c) => { n.classList.remove('hop', 'jig', 'spin'); void n.offsetWidth; n.classList.add(c); };
function hands(a) { // tap and drag, for actors and furniture alike
  const n = a.n; let from = null, moved = false;
  n.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); n.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, a.x, a.y]; moved = false; };
  n.onpointermove = e => {
    if (!from) return; const w = st.offsetWidth, h = st.offsetHeight, dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; a.tx = undefined; a.then = null;
    a.x = clamp(from[2] + dx / w * 100, 3, 97); a.y = clamp(from[3] + dy / h * 100, a.hang ? 8 : 25, 99); n.style.transition = ''; place(a); n.style.zIndex = 998; a.z = 998;
  };
  n.onpointercancel = () => from = null;
  n.onpointerup = () => {
    if (!from) return; from = null;
    if (moved) {
      const f = R[room].floor + 2; if (!a.hang && a.y < f) { a.y = f; n.style.transition = 'top .35s cubic-bezier(.5,0,.9,.6)'; setTimeout(() => { n.style.transition = ''; sfx.bump(); }, 350); }
      place(a); act(n, 'hop'); if (a.o) { a.o.x = a.x; a.o.y = a.y; keep(); choose(a); } return;
    }
    if (a.o) return deco ? choose(a, 1) : useItem(a);
    if (a.kind === 'pet') { act(n, pick(['hop', 'jig', 'spin'])); sfx.meow(); bubble(a, a.pet.kind === 'miso' ? pick(SAY.miso) : a.pet.name + ': ' + pick(SAY.pet)); }
    else { lead = a.kind; act(n, 'hop'); sfx.boing(); bubble(a, pick(SAY[a.kind])); }
  };
}

/* ---------- furniture ---------- */
const QUIP = { ball: ['Kick!'], teddy: ['Squeak!', 'Hug?'], plant: ['Hee hee!', 'That tickles!'], fruit: ['Crunch!', 'Banana phone!'], sofa: ['Boing!', 'So squishy.'], clock: ['Tick tock!', 'Snack o’clock!'], goldmiso: ['Bow to me.', 'Golden ACHOO!'], beanbag: ['Pffffft!'], tank: ['Blub.', 'Blub blub!'], books: ['Shhh. I’m reading.'], tent: ['Password, please!'], table: ['More tea?'], shell: ['I can hear the sea!'], chest: ['Arrr!'], bunting: ['Party!'], lantern: ['Glow!'], neon: ['Ooooh!'], rug: ['So soft.'], heart: ['Aww.'], art: ['A masterpiece!', 'By a very famous artist.'], gift: ['Surprise!'] };
function itemInfo(id) { if (id.startsWith('art')) { const a = save.art.find(q => q.id === id); return a && ['My painting', 0, 13, `<div class="frame"><img src="${a.src}" alt="My painting" draggable="false"></div>`, 1]; } return ITEMS[id]; }
function addItem(o) {
  const I = itemInfo(o.id); if (!I) return; const n = el('div', 'thing item' + (o.id === 'goldmiso' ? ' gold2' : '')), b = el('div', 'body'); b.innerHTML = I[3]; n.append(b);
  const a = { o, n, x: o.x, y: o.y, w: I[2], hang: I[4], flat: I[5], art: o.id.startsWith('art') }; st.append(n); items.push(a); hands(a); if (o.lit) n.classList.add('lit'); return a;
}
let key = 0;
function useItem(a) {
  const id = a.art ? 'art' : a.o.id; act(a.n, id === 'teddy' || id === 'plant' ? 'jig' : 'hop');
  if (id === 'ball') { const to = a.x > 50 ? 10 + Math.random() * 25 : 65 + Math.random() * 25; a.n.style.transition = 'left .8s cubic-bezier(.2,.7,.4,1)'; a.n.firstChild.animate([{ transform: 'none' }, { transform: `translateY(-60%) rotate(${to > a.x ? 360 : -360}deg)`, offset: 0.4 }, { transform: `rotate(${to > a.x ? 720 : -720}deg)` }], 800); a.x = a.o.x = to; place(a); keep(); setTimeout(() => a.n.style.transition = '', 850); sfx.boing(); return; }
  if (id === 'piano') return Shops.piano(); if (id === 'tv') return Shops.cinema();
  if (id === 'lamp' || id === 'lantern' || id === 'neon') { a.o.lit = !a.o.lit; a.n.classList.toggle('lit', a.o.lit); keep(); sfx.tick(); }
  else if (id === 'disco') { save.mood[room] = save.mood[room] === 'party' ? '' : 'party'; keep(); mood(); sfx.win(); actors.forEach(q => act(q.n, 'spin')); }
  else if (id === 'gift') { sfx.win(); confetti(); } else sfx.boing();
  if (QUIP[id]) bubble(a, pick(QUIP[id]));
}

/* ---------- decorating ---------- */
function choose(a, force) { if (!deco && !force) return; chosen = a; items.forEach(q => q.n.classList.toggle('chosen', q === a)); $('knobs').hidden = !a; }
function openDeco() { deco = true; $('home').classList.add('deco'); $('deco').hidden = false; tab('Mine'); choose(null); }
function closeDeco() { deco = false; chosen = null; $('home').classList.remove('deco'); $('deco').hidden = true; items.forEach(q => q.n.classList.remove('chosen')); }
function spawn(id) { const I = itemInfo(id), o = { id, x: clamp(cam + (Math.random() - 0.5) * 20, 8, 92), y: I[4] ? 34 : 84, s: 1 }; (save.put[room] = save.put[room] || []).push(o); keep(); const a = addItem(o); place(a); act(a.n, 'hop'); choose(a); sfx.star(); }
function tab(name) {
  const t = $('tabs'), g = $('goods'); t.textContent = g.textContent = '';
  for (const k of ['Mine', 'Buy', 'Light', ...(R[room].walls ? ['Walls'] : [])]) { const b = el('button', k === name ? 'gold' : '', k); b.onclick = () => { sfx.tick(); tab(k); }; t.append(b); }
  const done = el('button', 'pinkb', 'Done'); done.onclick = closeDeco; t.append(done);
  const card = (html, label, fn, off) => { const b = el('button', 'good' + (off ? ' off' : '')); b.innerHTML = `<div class="pic">${html}</div>`; b.append(el('span', '', label)); b.onclick = fn; g.append(b); };
  if (name === 'Mine') {
    const mine = Object.entries(save.bag).filter(e => e[1] > 0); mine.forEach(([id, n]) => card(itemInfo(id)[3], itemInfo(id)[0] + (n > 1 ? ' ×' + n : ''), () => { save.bag[id]--; spawn(id); tab('Mine'); }));
    save.art.filter(a => !a.up).forEach(a => card(itemInfo(a.id)[3], 'My painting', () => { a.up = 1; spawn(a.id); tab('Mine'); }));
    if (!g.children.length) g.append(el('p', 'note', 'Your box is empty. Buy something, or paint a picture to hang up!'));
  } else if (name === 'Buy') for (const id in ITEMS) { const I = ITEMS[id]; if (I[1] && I[1] < 200) card(I[3], I[1] + ' coins', () => { if (save.coins < I[1]) return toast('Not enough coins yet. Try a shop job!'); money(-I[1]); spawn(id); tab('Buy'); }, save.coins < I[1]); }
  else if (name === 'Light') [['', 'Day', '#ffe9a8'], ['sunset', 'Sunset', '#ff9a6b'], ['night', 'Night', '#2b2f7a'], ['party', 'Party', '#ff5fd2']].forEach(([m, l, c]) => card(`<i class="dot" style="background:${c}"></i>`, l, () => { save.mood[room] = m; keep(); mood(); sfx.tick(); }));
  else DYES.forEach((d, i) => i < 8 && card(`<i class="dot" style="background:${d[4] || '#fff'}"></i>`, d[0], () => { save.wall[room] = i; keep(); sfx.tick(); const old = st.querySelector('.wall'); if (old) old.remove(); if (i) { const w = el('div', 'wall'); w.style.background = d[4]; w.style.clipPath = R[room].walls.replace('polygon(', 'polygon(evenodd,'); st.prepend(w); } }));
}
$('knobs').querySelectorAll('button').forEach(b => b.onclick = () => {
  const a = chosen; if (!a) return; sfx.tick(); const k = b.dataset.k;
  if (k === '+') a.o.s = Math.min(2, (a.o.s || 1) * 1.15); if (k === '-') a.o.s = Math.max(0.5, (a.o.s || 1) / 1.15); if (k === 'f') a.o.f = !a.o.f;
  if (k === 'x') { save.put[room] = save.put[room].filter(o => o !== a.o); if (a.art) save.art.find(q => q.id === a.o.id).up = 0; else save.bag[a.o.id] = (save.bag[a.o.id] || 0) + 1; items = items.filter(q => q !== a); a.n.remove(); choose(null, 1); tab('Mine'); }
  keep(); place();
});

/* ---------- the city map ---------- */
let pos = [14, 51];
function town() {
  for (const [id, name, x, y, road] of TOWN) {
    const b = el('button', 'sign' + (id ? '' : ' shut'), name); b.style.left = x + '%'; b.style.top = y + '%';
    if (!id) b.append(el('small', '', 'Opening soon'));
    const go = () => { if (!id) { sfx.bump(); toast(name + ' is still being built!'); return; } sfx.tick(); travel(x, road, id === 'home' ? 'living' : id); };
    b.onclick = go; const z = el('div', 'lot'); z.style.left = x + '%'; z.style.top = (y + road) / 2 + 2 + '%'; z.onclick = go; st.append(z, b);
  }
  const a = addActor('layla', pos[0], pos[1]); a.w = 5.6; a.sized = 0; a.town = 1; a.n.style.pointerEvents = 'none'; cam = camTo = pos[0]; snap(); place();
}
function travel(x, road, to) {
  const a = actors[0]; if (!a || busy) return; const up = a.y < 65, way = [];
  if (up !== road < 65) { const c = [24, 41, 59, 79].reduce((p, q) => Math.abs(q - (a.x + x) / 2) < Math.abs(p - (a.x + x) / 2) ? q : p); way.push([c, a.y], [c, road]); }
  way.push([x, road]); a.way = way; a.then = () => { pos = [x, road]; goRoom(to); }; next(a); camTo = x; panned = false;
}
function next(a) { const p = a.way.shift(); a.tx = p[0]; a.ty = p[1]; a.dir = p[0] < a.x ? -1 : 1; if (a.side) look(a, 1); }

/* ---------- moving ---------- */
let prev = 0, stepT = 0, panned = false, pan = null;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; if ($('home').hidden) return;
  let moving = false;
  for (const a of actors) {
    if (a.tx === undefined) continue;
    const dx = a.tx - a.x, dy = (a.ty - a.y) * 0.56, d = Math.hypot(dx, dy), v = (a.town ? 17 : a.kind === 'pet' ? 30 : 25) * dt;
    if (d <= v) {
      a.x = a.tx; a.y = a.ty; if (a.way && a.way.length) { next(a); continue; }
      a.tx = undefined; look(a, 0); place(a); const f = a.then; a.then = null; if (f) f();
    } else { a.x += dx / d * v; a.y += dy / d * v / 0.56; look(a, 1); place(a); moving = true; }
    if (room === 'pool') a.n.classList.toggle('swim', a.y < 66);
  }
  if (moving && (stepT -= dt) < 0) { stepT = 0.26; tone(150 + Math.random() * 40, 0.05, 'sine', 90, 0, 0.09); }
  const lead1 = actors.find(a => a.kind === lead) || actors[0]; if (!panned && lead1) camTo = lead1.x;
  const v = view(), c = clamp(camTo, v, 100 - v); if (Math.abs(c - cam) > 0.05) { cam += (c - cam) * Math.min(1, dt * (pan ? 30 : 4)); snap(); }
}
st.onpointerdown = e => { if (e.target.closest('button,.lot')) return; pan = [e.clientX, e.clientY, cam, 0]; };
addEventListener('pointermove', e => { if (!pan) return; const dx = e.clientX - pan[0]; if (Math.abs(dx) > 14) pan[3] = 1; if (pan[3]) { panned = true; camTo = pan[2] - dx / st.offsetWidth * 100; } });
addEventListener('pointerup', e => {
  if (!pan) return; const p = pan; pan = null; if (p[3] || room === 'city' || $('home').hidden || e.target.closest('button,dialog')) return;
  if (deco) return choose(null, 1);
  const b = st.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100; walk(lead, x, y);
  const r = el('i', 'ring'); r.style.left = x + '%'; r.style.top = clamp(y, R[room].floor + 2, 97) + '%'; st.append(r); setTimeout(() => r.remove(), 500);
});
addEventListener('pointercancel', () => pan = null); addEventListener('resize', snap);
addEventListener('keydown', e => { const a = actors.find(q => q.kind === lead); if (!a || $('home').hidden || document.querySelector('dialog[open]') || room === 'city') return; const d = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d) walk(lead, a.x + d[0], a.y + d[1]); });
$('mute').onclick = () => { save.mute = !save.mute; keep(); hud(); sfx.tick(); };

window.World = {
  enter, room(r) { room = r; save.at = r; }, person, petArt, sprite, money, toast, pick, clamp, hud, redraw() { draw(); },
  refresh() { actors.forEach(a => { a.side = undefined; look(a, 0); }); },
  face(n, who) { const s = who === 'adam' ? 'adam' : 'girl'; sprite(s, save.dye[who === 'adam' ? 'adam' : 'layla']).then(u => n.src = u); },
  where: () => room, bubble: (who, t) => { const a = actors.find(q => q.kind === who); if (a) { act(a.n, 'hop'); bubble(a, t); } }
};
requestAnimationFrame(tick);
}
