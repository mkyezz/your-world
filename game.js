{
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

/* ---------- save ---------- */
const KEY = 'your-world-ink-1';
let save = { stars: {}, dare: {}, room: {}, look: [0, 0], mine: [], mute: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
function keep() { if (window.Family && Family.frozen) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
const total = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

/* ---------- sound ---------- */
let ac;
const audio = () => { try { return ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } };
function tone(f, d = 0.18, type = 'triangle', to, when = 0, vol = 0.16) {
  if (save.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
const sfx = {
  boing: () => tone(190, 0.3, 'sine', 560, 0, 0.3), bump: () => tone(110, 0.08, 'sine', 70, 0, 0.3),
  star: () => [880, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0, i * 0.06)),
  zoom: () => tone(300, 0.1, 'sawtooth', 700, 0, 0.03), door: () => tone(900, 0.35, 'sine', 200),
  splash: () => { tone(500, 0.3, 'sawtooth', 90, 0, 0.1); tone(700, 0.45, 'triangle', 420, 0.25); },
  meow: () => { tone(620, 0.16, 'triangle', 900); tone(900, 0.3, 'triangle', 480, 0.15); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0, i * 0.1)),
  pop: () => { tone(420, 0.09, 'square', 90, 0, 0.12); tone(260, 0.22, 'sine', 620, 0.03, 0.2); },
  key: () => [1319, 1568, 2093].forEach((f, i) => tone(f, 0.16, 'triangle', 0, i * 0.07)),
  tick: () => tone(700, 0.05, 'sine')
};

/* ---------- screens ---------- */
function show(id) { if (id !== 'home') $('toast').hidden = true;
  for (const s of ['home', 'book', 'play']) $(s).hidden = s !== id;
  if (id === 'home') home(); if (id === 'book') book();
  if (id !== 'play') G = null;
}
let G = null;

/* ---------- shared with the world ---------- */
function home() { if (window.World) World.enter(); }
function confetti() {
  for (let i = 0; i < 40; i++) {
    const p = el('i'); p.style.cssText = `position:fixed;z-index:9999;pointer-events:none;left:50%;top:60%;width:12px;height:12px;border-radius:3px;background:hsl(${i * 37} 90% 62%)`;
    (document.querySelector('dialog[open]') || document.body).append(p);
    const a = Math.random() * 6.3, d = 120 + Math.random() * 320;
    p.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 160}px) rotate(400deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 260}px) rotate(800deg)`, opacity: 0 }], 1500).onfinish = () => p.remove();
  }
}
window.YW = { $, el, save, keep, total, tone, audio, sfx, confetti, ask, show, page1: () => play(LEVELS[0], 1), demo() { if (!G || !G.L.sol) return; G.w = null; G.lines = []; G.got = []; G.demo = 1; hud(); }, canShow: () => !!(G && !G.edit && G.L.sol && (G.n === 1 || G.tries > 2)), editing: () => !!(G && G.edit) };

/* ---------- notebook ---------- */
function thumb(L) {
  const c = el('canvas'); c.width = 320; c.height = 200;
  const x = c.getContext('2d'); x.scale(320 / W, 200 / H); paintLevel(x, L, 0); return c;
}
function book() {
  $('nb').hidden = true; $('pages').hidden = $('next').hidden = false; $('btitle').textContent = 'Puzzle pages'; if (window.Notebook) Notebook.pages();
  const box = $('pages'); box.textContent = '';
  const soon = GIFTS.find(t => t[1] > total()); $('next').textContent = soon ? `Next gift: ${ITEMS[soon[0]][0]}, in ${soon[1] - total()} star${soon[1] - total() > 1 ? 's' : ''}` : 'You found it all!';
  const done = LEVELS.findIndex((l, i) => !((i + 1) in save.stars)), open = done < 0 ? 99 : done;
  LEVELS.forEach((L, i) => {
    const b = el('button', 'page'); b.disabled = i > open + 1; // one page may always be skipped
    b.append(thumb(L), el('span', '', L.name));
    const d = el('div'); for (let k = 1; k <= 3; k++) d.append(el('i', 'star' + ((save.stars[i + 1] || 0) >= k ? '' : ' no')));
    if (save.dare[i + 1]) d.append(el('em', '', 'Beat Adam!'));
    b.append(d); b.onclick = () => play(L, i + 1); box.append(b);
  });
  save.mine.forEach((m, i) => {
    const b = el('button', 'page'), L = build(m); b.append(thumb(L), el('span', '', m.name || 'My page'));
    const d = el('div'); d.append(el('em', '', 'Made by you')); b.append(d);
    b.onclick = () => ask(m.name || 'My page', 'What would you like to do?', [['Play', () => play(L, 0)], ['Change it', () => edit(m)], ['Tear it out', () => { save.mine.splice(i, 1); keep(); book(); }]]);
    box.append(b);
  });
  if (save.mine.length < 12) {
    const b = el('button', 'page make'); b.append(el('span', '', 'Make your own page')); b.onclick = () => edit(null); box.append(b);
  }
}
function ask(title, text, acts, extra, img) {
  const c = $('cardin'); c.textContent = '';
  if (img) { const i = el('img'); i.src = img; i.alt = ''; c.append(i); }
  c.append(el('h2', '', title)); if (extra) c.append(extra); if (text) c.append(el('p', '', text));
  const r = el('div', 'row');
  acts.forEach(([t, f], i) => { const b = el('button', i ? '' : 'big', t); b.onclick = () => { $('card').close(); f(); }; r.append(b); });
  c.append(r); if (!$('card').open) $('card').showModal();
}

/* ---------- playing a page ---------- */
const PENS = [['Slide', '#a584ff'], ['Bouncy', '#ff5fa2'], ['Zoom', '#f5b400']];
const cv = $('c'), g = cv.getContext('2d');
let dpr = 1, wait = 0;
const kitten = new Image(); kitten.src = 'art/p10.webp';
const notebook = new Image(); notebook.src = 'art/p9.webp';
notebook.onload = kitten.onload = () => { if (!$('book').hidden) book(); };

function play(L, n, draft) {
  G = { L, n, draft, lines: [], w: null, pen: L.pens[0], clock: 0, got: [], trail: [], bits: [], tries: 0 };
  show('play'); $('play').querySelector('footer').hidden = false; $('tools').hidden = true; $('inkbar').hidden = false;
  $('lname').textContent = L.name || 'My page'; speak('girl', L.say || 'Let’s see if this page works!');
  const p = $('pens'); p.textContent = '';
  L.pens.forEach(i => { const b = el('button', i === G.pen ? 'on' : '', PENS[i][0]); b.style.background = PENS[i][1]; b.onclick = () => { G.pen = i; [...p.children].forEach(k => k.classList.toggle('on', k === b)); sfx.tick(); }; p.append(b); });
  size(); hud(); G.demo = n === 1 && !save.stars[1] ? 1 : 0; $('go').classList.remove('calls');
}
function speak(who, text) { if (window.World) World.face($('who'), who); $('say').textContent = text; }
function hud() {
  if (!G || G.edit) return;
  const L = G.L, used = inkOf(G.lines);
  $('inkfill').style.width = Math.max(0, 100 - used / L.ink * 100) + '%';
  $('daremark').hidden = !L.dare; if (L.dare) $('daremark').style.left = 100 - L.dare / L.ink * 100 + '%';
  $('inktext').textContent = L.dare ? 'Your ink · stop before the red mark to beat Adam' : 'Your ink';
  const c = $('got'); c.textContent = '';
  (L.stars || []).forEach((s, i) => c.append(el('i', 'star' + (G.got.includes(i) ? '' : ' no'))));
  c.hidden = !(L.stars || []).length;
  $('go').textContent = G.w ? 'Stop' : 'Go!';
}
$('go').onclick = () => {
  if (!G) return;
  if (G.w) { reset(); return; }
  clearTimeout(wait); G.got = []; G.trail = []; G.w = makeWorld(G.L, G.lines, G.clock); G.tries++; G.demo = 0; $('go').classList.remove('calls'); sfx.meow(); hud();
};
function reset() { clearTimeout(wait); G.w = null; G.got = []; hud(); }
$('undo').onclick = () => { if (G) { if (G.w) reset(); G.lines.pop(); sfx.tick(); hud(); } };
$('clear').onclick = () => { if (G) { if (G.w) reset(); G.lines = []; sfx.tick(); hud(); } };
document.querySelectorAll('.back').forEach(b => b.onclick = () => { if ($('play').hidden && window.Notebook && Notebook.back()) return; clearTimeout(wait); show($('play').hidden ? 'home' : 'book'); });

const OOPS = {
  splash: ['Blub. He is SO wet and SO angry.', 'Splash! That is a very grumpy sponge.', 'He says he will tell Teddy about this.'],
  lost: ['Whoops! He rolled right off the page.', 'He has gone to visit another notebook.', 'Bye, Candy! Come back, Candy!'],
  nap: ['He stopped... and fell asleep. Cats!', 'Zzzz. He needs a steeper slide.', 'Nap time. Give him a push with your line.']
};
function finish(w) {
  const me = G;
  if (w.end !== 'home') {
    if (window.Heart && me.n) Heart.hit('try');
    if (w.end === 'splash') { sfx.splash(); burst(w.x, w.y, '#4cc3f0', 26); } else if (w.end === 'lost') sfx.door(); else tone(300, 0.7, 'sine', 180);
    const l = OOPS[w.end], L0 = me.L; speak(G.tries % 3 === 0 ? 'adam' : 'girl', G.tries % 3 === 0 ? me.n && L0.sol && G.tries > 2 ? 'Tricky one! Tap the ? at the top, then “Show me a way”.' : 'Move just one line, then try again. That’s what I do.' : l[Math.floor(Math.random() * l.length)]);
    wait = setTimeout(() => { if (G === me) reset(); }, 1300); return;
  }
  sfx.win(); confetti();
  const L = G.L, used = inkOf(G.lines), beat = !!L.dare && used <= L.dare, stars = w.got.length;
  const row = el('div', 'stars'); (L.stars || []).forEach((s, i) => row.append(el('i', 'star' + (i < stars ? '' : ' no'))));
  if (G.draft) {
    const draft = G.draft, inp = el('input'); inp.id = 'pagename'; inp.maxLength = 24; inp.placeholder = 'Name your page'; inp.value = draft.name || ''; inp.setAttribute('aria-label', 'Name your page');
    wait = setTimeout(() => { if (G === me) ask('It works!', 'You solved your own page, so it can go in the notebook.', [['Put it in the notebook', () => {
      draft.name = inp.value.trim() || 'My page ' + (save.mine.length + 1);
      const i = save.mine.findIndex(m => m.id === draft.id); if (i < 0) save.mine.push(draft); else save.mine[i] = draft;
      save.draft = null; keep(); show("book");
    }], ["Keep changing it", () => edit(draft)]], inp, 'art/happy.webp'); }, 700);
    return;
  }
  const before = total(), n = G.n;
  if (n) { save.stars[n] = Math.max(save.stars[n] || 0, stars); if (beat) save.dare[n] = 1; keep(); }
  if (window.Quest) Quest.hit('page');
  const won = Math.max(0, total() - before) * 5; if (won) { save.coins = (save.coins || 0) + won; keep(); row.append(el('span', 'chip', '+' + won + ' coins')); }
  const fresh = GIFTS.filter(t => t[1] > before && t[1] <= total());
  const text = fresh.length ? `Look in the attic: ${fresh.map(t => ITEMS[t[0]][0]).join(' and ')} moved in!` : beat ? 'And you used less ink than Adam. He wants a rematch.' : n && stars === 3 ? 'All the stars! Now try it with less ink than Adam.' : n ? 'Candy is home. Can you get every star?' : 'Great page!';
  const acts = []; if (window.Town && Town.due()) acts.push(['Go to town!', () => Town.open()]);
  if (fresh.length) acts.push(['See the attic', () => { World.room('attic'); show('home'); }]);
  if (n && n < LEVELS.length) acts.push(['Next page', () => play(LEVELS[n], n + 1)]);
  acts.push(['Try again', () => { if (G === me) reset(); }], ['All pages', () => show('book')]);
  wait = setTimeout(() => { if (G === me) ask(beat ? 'You beat Adam!' : 'Candy is home!', text, acts, row, 'art/happy.webp'); }, 700);
}
$('card').addEventListener('cancel', e => e.preventDefault());

/* ---------- drawing with crayons ---------- */
let stroke = null, last = null;
const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
cv.onpointerdown = e => {
  if (!G) return; e.preventDefault(); cv.setPointerCapture(e.pointerId);
  const p = at(e); if (G.edit) return grab(p);
  if (G.w && G.w.end) return;
  if (isWet(G.L, p[0], p[1])) { speak('girl', 'Too wet! Crayons won’t work there.'); return; }
  stroke = { t: G.pen, p: [...p] }; last = p; G.lines.push(stroke);
};
cv.onpointermove = e => {
  if (!G) return; const p = at(e); if (G.edit) return drag(p);
  if (!stroke) return;
  const d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < 9) return;
  const n = Math.ceil(d / 12); // small steps, so a fast finger cannot jump a wet patch
  for (let i = 1; i <= n; i++) {
    const q = [last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n], a = stroke.p;
    if (isWet(G.L, q[0], q[1]) || inkOf(G.lines) + d / n > G.L.ink) { if (inkOf(G.lines) + d / n > G.L.ink) speak('girl', 'Out of ink! Undo a line to get some back.'); return up(); }
    if (G.w) G.w.segs.push([a[a.length - 2], a[a.length - 1], q[0], q[1], stroke.t, 6]);
    a.push(q[0], q[1]);
  }
  last = p; if (Math.random() < 0.3) tone(260 + Math.random() * 90, 0.04, 'triangle', 0, 0, 0.04); hud();
};
function up() { if (stroke && stroke.p.length < 4) G.lines = G.lines.filter(l => l !== stroke); stroke = null; if (G && G.edit) drop(); hud(); }
cv.onpointerup = cv.onpointercancel = () => { if (G) { up(); if (G.demo && G.lines.length && !G.w) $('go').classList.add('calls'); } };

/* ---------- page maker ---------- */
const PARTS = { star: ['Star', 3], plank: ['Plank', 6], water: ['Puddle', 3], wind: ['Wind', 2], wet: ['Wet patch', 2], ruler: ['Moving ruler', 2], door: ['Doors', 1], balloon: ['Balloon', 4], key: ['Key and gate', 1] };
let sel = null, off = null;
function edit(m) {
  const d = m ? JSON.parse(JSON.stringify(m)) : save.draft ? JSON.parse(JSON.stringify(save.draft)) : { id: Date.now(), name: '', o: [{ k: 'start', x: 130, y: 110, r: 0 }, { k: 'goal', x: 880, y: 490, r: 0 }, { k: 'star', x: 510, y: 300, r: 0 }, { k: 'water', x: 510, y: 600, r: 0 }] };
  G = { edit: d, L: build(d), lines: [], w: null, clock: 0, got: [], trail: [], bits: [] }; sel = null;
  show('play'); $('play').querySelector('footer').hidden = true; $('tools').hidden = false; $('inkbar').hidden = true; $('got').hidden = true;
  $('lname').textContent = 'Drag things around to build a puzzle'; parts(); size();
}
function parts() {
  if (sel) stash();
  const p = $('parts'), o = G.edit.o; p.textContent = '';
  for (const k in PARTS) {
    const n = o.filter(q => q.k === k).length, b = el('button', '', PARTS[k][0]); b.disabled = n >= PARTS[k][1]; b.classList.toggle('off', b.disabled);
    b.onclick = () => { const v = { k, x: 400 + Math.random() * 220, y: k === "water" ? 600 : 240 + Math.random() * 120, r: 0 }; o.push(v); if (k === 'key') { v.x = 330; o.push({ k: 'gate', x: 690, y: 320, r: 0 }); } if (k === 'door') { v.x = 330; o.push({ k: 'door2', x: 690, y: 200, r: 0 }); } sel = v; G.L = build(G.edit); sfx.tick(); parts(); };
    p.append(b);
  }
  const fixed = !sel || sel.k === 'start' || sel.k === 'goal';
  $('bin').classList.toggle('off', fixed); $('turn').classList.toggle('off', !sel || !['plank', 'wind', 'ruler', 'gate'].includes(sel.k));
}
function build(d) {
  const L = { name: d.name || 'My page', say: 'This page was made by a genius. Good luck!', pens: [0, 1, 2], ink: 1300, stars: [], bars: [], water: [], wind: [], wet: [], lift: [], balloons: [], gate: [], night: 0 };
  for (const o of d.o) {
    const a = o.r * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
    if (o.k === 'start') L.s = [o.x, o.y]; if (o.k === 'goal') L.g = [o.x, o.y];
    if (o.k === 'star') L.stars.push([o.x, o.y]);
    if (o.k === 'plank') L.bars.push([o.x - 95 * c, o.y - 95 * s, o.x + 95 * c, o.y + 95 * s]);
    if (o.k === 'balloon') L.balloons.push([o.x, o.y]);
    if (o.k === 'key') L.key = [o.x, o.y];
    if (o.k === 'gate') L.gate.push([o.x + 130 * s, o.y - 130 * c, o.x - 130 * s, o.y + 130 * c]);
    if (o.k === 'water') L.water.push([o.x - 130, o.y, 260]);
    if (o.k === 'wet') L.wet.push([o.x - 70, o.y - 130, 140, 260]);
    if (o.k === 'wind') { const q = [[0, -1700], [900, -900], [0, 700], [-900, -900]][o.r % 4]; L.wind.push([o.x - 90, o.y - 150, 180, 300, ...q]); }
    if (o.k === 'ruler') L.lift.push(o.r % 2 ? [o.x - 60, o.y - 90, o.x + 60, o.y - 90, 0, 180, 3] : [o.x, o.y - 130, o.x, o.y - 10, 0, 150, 3]);
    if (o.k === 'door') L.door = [[o.x, o.y], ...(L.door ? L.door.slice(1) : [])];
    if (o.k === 'door2') L.door = [L.door ? L.door[0] : [0, 0], [o.x, o.y]];
  }
  return L;
}
const BOX = { plank: [100, 60], water: [130, 45], wet: [70, 130], wind: [90, 150], ruler: [60, 130], gate: [60, 130] };
function grab(p) {
  const near = o => { const b = BOX[o.k] || [46, 46]; return Math.abs(p[0] - o.x) < b[0] && Math.abs(p[1] - o.y) < b[1]; };
  const hits = G.edit.o.filter(near).sort((a, b) => (BOX[a.k] ? 1 : 0) - (BOX[b.k] ? 1 : 0));
  sel = hits[0] || null; off = sel && [sel.x - p[0], sel.y - p[1]]; parts();
}
function drag(p) {
  if (!off || !sel) return;
  sel.x = Math.max(40, Math.min(W - 40, p[0] + off[0])); sel.y = Math.max(40, Math.min(H - 24, p[1] + off[1])); G.L = build(G.edit);
}
function drop() { off = null; stash(); }
function stash() { save.draft = G.edit; keep(); } // an unfinished page is still there next time
$('turn').onclick = () => { if (sel && G.edit) { sel.r = (sel.r + 1) % 8; G.L = build(G.edit); sfx.tick(); } };
$("bin").onclick = () => {
  if (!sel || sel.k === 'start' || sel.k === 'goal') return;
  G.edit.o = G.edit.o.filter(o => o !== sel && !(sel.k.startsWith('door') && o.k.startsWith('door')) && !(/key|gate/.test(sel.k) && /key|gate/.test(o.k))); sel = null; G.L = build(G.edit); sfx.tick(); parts(); stash();
};
$('test').onclick = () => { const d = G.edit, L = build(d); L.name = 'Prove it works!'; L.say = 'Solve your own page and it goes in the notebook.'; play(L, 0, d); };

/* ---------- painting ---------- */
function size() {
  requestAnimationFrame(() => {
    const d = $('desk'), k = Math.max(0.2, Math.min((d.clientWidth - 28) / W, (d.clientHeight - 8) / H));
    cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
    dpr = Math.min(2, devicePixelRatio || 1) * k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  });
}
addEventListener('resize', () => G && size());
const line = (x, pts, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); };
function starPath(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
function paper(x, mode) {
  const night = mode === 1, dusk = mode === 2;
  x.fillStyle = night ? '#241a4d' : dusk ? '#ffd9c2' : '#fff8e6'; x.fillRect(0, 0, W, H);
  for (let y = 40; y < H; y += 40) line(x, [0, y, W, y], night ? '#33276a' : dusk ? '#ffc7ad' : '#dcebf5', 2);
  x.lineCap = x.lineJoin = 'round';
  // a crayon skyline along the bottom of every page
  const sky = night ? '#4a3c8e' : dusk ? '#f2a0a0' : '#bfe0ee';
  [[60, 500], [120, 460], [190, 520], [270, 440], [360, 505], [640, 480], [730, 430], [820, 510], [900, 455], [970, 495]].forEach(([a, b], i) => { x.globalAlpha = 0.55; x.fillStyle = sky; x.fillRect(a - 26, b, 52, H - b); line(x, [a - 26, H, a - 26, b, a + 26, b + (i % 2 ? 0 : 14), a + 26, H], sky, 5); });
  x.fillStyle = sky; x.beginPath(); x.moveTo(500, 200); x.lineTo(512, 330); x.lineTo(528, 440); x.lineTo(540, H); x.lineTo(460, H); x.lineTo(472, 440); x.lineTo(488, 330); x.fill();
  x.globalAlpha = 1;
  if (night) { x.fillStyle = '#ffe9a6'; for (let i = 0; i < 34; i++) { x.beginPath(); x.arc(i * 197 % W, i * 83 % 400, i % 3 + 1.2, 0, 7); x.fill(); } x.beginPath(); x.arc(930, 70, 34, 0, 7); x.fill(); x.fillStyle = '#241a4d'; x.beginPath(); x.arc(946, 60, 30, 0, 7); x.fill(); }
  else { x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(930, 70, 32, 0, 7); x.fill(); line(x, [920, 64, 920, 68], '#2d1b4e', 6); line(x, [942, 64, 942, 68], '#2d1b4e', 6); x.beginPath(); x.arc(931, 74, 10, 0.3, 2.8); x.lineWidth = 4; x.stroke(); for (let i = 0; i < 10; i++) { const a = i * 0.628; line(x, [930 + Math.cos(a) * 44, 70 + Math.sin(a) * 44, 930 + Math.cos(a) * 58, 70 + Math.sin(a) * 58], '#ffd34d', 6); } for (const [a, b] of [[300, 70], [660, 110]]) { x.fillStyle = dusk ? '#fff0e4' : '#d8eefa'; x.beginPath(); x.arc(a, b, 24, 0, 7); x.arc(a + 32, b - 12, 30, 0, 7); x.arc(a + 66, b, 24, 0, 7); x.fill(); } }
}
const paperCache = {};
function paintLevel(x, L, t) {
  const key = L.night ? 1 : L.dusk ? 2 : 0, live = G && G.L === L && G.w;
  if (!paperCache[key]) { const c = el('canvas'); c.width = W; c.height = H; paper(c.getContext('2d'), key); paperCache[key] = c; }
  x.drawImage(paperCache[key], 0, 0); x.lineCap = x.lineJoin = 'round';
  const out = L.night ? '#0f0830' : '#2d1b4e';
  for (const z of L.wet || []) {
    x.save(); x.beginPath(); x.roundRect(z[0], z[1], z[2], z[3], 26); x.fillStyle = '#ff9f4388'; x.fill(); x.clip();
    for (let k = -H; k < z[2] + H; k += 34) line(x, [z[0] + k, z[1] + z[3], z[0] + k + z[3], z[1]], '#ff8a1f66', 7);
    x.restore();
  }
  for (const f of L.wind || []) {
    x.save(); x.beginPath(); x.roundRect(f[0], f[1], f[2], f[3], 26); x.fillStyle = '#7fe3ff38'; x.fill(); x.clip();
    const n = Math.hypot(f[4], f[5]), ux = f[4] / n, uy = f[5] / n;
    for (let i = 0; i < 16; i++) {
      const m = (t * 260 + i * 71) % 560 - 280, sx = f[0] + f[2] / 2 + ux * m - uy * ((i * 53) % 220 - 110), sy = f[1] + f[3] / 2 + uy * m + ux * ((i * 53) % 220 - 110);
      line(x, [sx, sy, sx + ux * 34, sy + uy * 34], '#4cc3f0', 5);
    }
    x.restore();
  }
  for (const p of L.water || []) {
    x.fillStyle = '#3fb6ea'; x.beginPath(); x.moveTo(p[0], H);
    for (let k = 0; k <= p[2]; k += 10) x.lineTo(p[0] + k, p[1] + Math.sin(k / 22 + t * 3) * 4);
    x.lineTo(p[0] + p[2], H); x.fill();
    const top = []; for (let k = 0; k <= p[2]; k += 10) top.push(p[0] + k, p[1] + Math.sin(k / 22 + t * 3) * 4); line(x, top, '#dff6ff', 5);
  }
  for (const b of L.bars || []) { line(x, b, out, 20); line(x, b, '#d08a4e', 13); line(x, [b[0], b[1] - 2, b[2], b[3] - 2], '#eab27c', 4); }
  for (const m of L.lift || []) { const s = liftAt(m, t); line(x, [m[0], m[1], m[2] + m[4], m[3] + m[5]], '#ffffff22', 30); line(x, s.slice(0, 4), out, 22); line(x, s.slice(0, 4), '#ff6f7d', 15); x.setLineDash([2, 16]); line(x, s.slice(0, 4), '#fff', 7); x.setLineDash([]); }
  (L.balloons || []).forEach((b, i) => {
    if (live && live.popped.includes(i)) return;
    const y = b[1] + Math.sin(t * 2 + i) * 2;
    line(x, [b[0], y + 26, b[0] - 5, y + 42, b[0] + 4, y + 58], out, 3);
    x.fillStyle = ['#ff5f6d', '#3ddc97', '#ffb703', '#5aa9ff'][i % 4]; x.beginPath(); x.ellipse(b[0], y, 25, 29, 0, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = out; x.stroke();
    line(x, [b[0] - 10, y - 12, b[0] - 13, y - 3], '#ffffffcc', 6);
  });
  const open = live && live.key;
  for (const b of L.gate || []) {
    if (open) x.globalAlpha = 0.18;
    line(x, b, out, 26); line(x, b, '#ffc933', 18); x.setLineDash([3, 20]); line(x, b, '#b57a00', 18); x.setLineDash([]);
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
    x.fillStyle = '#ff6f7d'; x.strokeStyle = out; x.lineWidth = 5; x.beginPath(); x.arc(mx, my, 20, 0, 7); x.fill(); x.stroke();
    x.fillStyle = out; x.beginPath(); x.arc(mx, my - 4, 5, 0, 7); x.fill(); line(x, [mx, my - 2, mx, my + 8], out, 5); x.globalAlpha = 1;
  }
  if (L.key && !open) {
    const kx = L.key[0], ky = L.key[1] + Math.sin(t * 3) * 3;
    for (const [c, wd] of [[out, 15], ['#ffc933', 7]]) { x.strokeStyle = c; x.lineWidth = wd; x.beginPath(); x.arc(kx - 13, ky, 11, 0, 7); x.stroke(); line(x, [kx - 1, ky, kx + 25, ky], c, wd); line(x, [kx + 23, ky, kx + 23, ky + 11], c, wd); line(x, [kx + 12, ky, kx + 12, ky + 8], c, wd); }
  }
  if (L.door) L.door.forEach((d, i) => { for (let k = 0; k < 4; k++) { x.strokeStyle = [out, '#3ddc97', '#1aa56d', '#c9ffe6'][k]; x.lineWidth = k ? 7 : 12; x.beginPath(); x.ellipse(d[0], d[1], 36 - k * 8, 40 - k * 9, 0, t * 3 * (i ? -1 : 1) + k, t * 3 * (i ? -1 : 1) + k + (k ? 4.6 : 6.3)); x.stroke(); } });
  (L.stars || []).forEach((s, i) => { if (G && G.L === L && G.got.includes(i)) return; starPath(x, s[0], s[1] + Math.sin(t * 3 + i) * 3, 23); x.lineWidth = 7; x.strokeStyle = out; x.stroke(); x.fillStyle = '#ffc933'; x.fill(); });
  const q = L.g; x.fillStyle = '#ffd96677'; x.beginPath(); x.arc(q[0], q[1], 54 + Math.sin(t * 4) * 4, 0, 7); x.fill();
  if (notebook.naturalWidth) { const h = 104 * notebook.naturalHeight / notebook.naturalWidth; x.drawImage(notebook, q[0] - 52, q[1] - h / 2, 104, h); }
  if (!(G && G.L === L && G.w)) cat(x, L.s[0], L.s[1], 0, Math.sin(t * 4) * 0.04, 0);
}
function cat(x, cx, cy, a, sq, dir) {
  x.save(); x.translate(cx, cy); x.rotate(dir); x.scale(1 + sq, 1 - sq); x.rotate(a - dir);
  x.fillStyle = '#ffe3bd'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  if (kitten.naturalWidth) { x.save(); x.clip(); const k = kitten.naturalWidth; x.drawImage(kitten, 0, 0, k * 0.8, k * 0.66, -R * 1.15, -R * 1.02, R * 2.3, R * 1.9); x.restore(); }
  x.strokeStyle = '#8b5cf6'; x.lineWidth = 4; x.stroke(); x.restore();
  x.strokeStyle = '#ffffffcc'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, R - 6, 3.6, 4.5); x.stroke();
}
function crayon(x, l, t) {
  const c = total() >= 30 && l.t === 0 ? `hsl(${t * 60 % 360} 85% 62%)` : PENS[l.t][1];
  line(x, l.p, G.L.night ? '#0f083088' : '#2d1b4e55', 17); line(x, l.p, c, 12);
  if (l.t === INK) { x.setLineDash([3, 9]); line(x, l.p, '#ffffff55', 4); }
  if (l.t === BOING) { x.setLineDash([1, 17]); line(x, l.p, '#fff', 7); }
  if (l.t === ZOOM) { x.setLineDash([14, 20]); x.lineDashOffset = -t * 130; line(x, l.p, '#fff6c9', 6); x.lineDashOffset = 0; }
  x.setLineDash([]);
}
function burst(cx, cy, c, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 80 + Math.random() * 300; G.bits.push([cx, cy, Math.cos(a) * v, Math.sin(a) * v - 180, 1, c]); } }

// a finger that draws the way, for the first page and for everybody who asks
function demo() {
  const T = (G.clock * 0.42) % (G.L.sol.length + 0.5), n = Math.floor(T);
  G.L.sol.forEach((s, i) => { if (i > n) return; const p = s.slice(1), L = []; let len = 0; for (let k = 2; k < p.length; k += 2) len += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); let left = len * (i < n ? 1 : Math.min(1, (T - n) * 1.35)), x = p[0], y = p[1]; L.push(x, y);
    for (let k = 2; k < p.length && left > 0; k += 2) { const d = Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]), f = Math.min(1, left / d); x = p[k - 2] + (p[k] - p[k - 2]) * f; y = p[k - 1] + (p[k + 1] - p[k - 1]) * f; L.push(x, y); left -= d; }
    g.globalAlpha = 0.55; g.setLineDash([16, 18]); if (L.length > 3) line(g, L, PENS[s[0]][1], 12); g.setLineDash([]); g.globalAlpha = 1;
    if (i === n) { g.fillStyle = '#fff'; g.strokeStyle = '#2d1b4e'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 13, y + 14); g.lineTo(x - 13, y + 62); g.quadraticCurveTo(x - 13, y + 92, x + 16, y + 92); g.quadraticCurveTo(x + 48, y + 92, x + 48, y + 60); g.lineTo(x + 48, y + 46); g.quadraticCurveTo(x + 40, y + 34, x + 13, y + 34); g.lineTo(x + 13, y + 14); g.closePath(); g.fill(); g.stroke(); } });
}
let prev = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  if (!G || !cv.width) return;
  const w = G.w; G.clock += dt;
  if (w && !w.end) {
    acc += dt;
    while (acc >= DT && !w.end) { step(w); acc -= DT; }
    for (const e of new Set(w.ev)) { sfx[e](); if (e === 'star') { G.got = [...w.got]; burst(w.x, w.y, '#ffc933', 14); hud(); } if (e === 'pop') burst(w.x, w.y, '#ff5f6d', 16); if (e === 'key') { burst(w.x, w.y, '#ffc933', 18); speak('girl', 'He got the key! The gate is open!'); } if (e === 'door') burst(w.x, w.y, '#3ddc97', 12); }
    w.ev = []; G.trail.push(w.x, w.y); if (G.trail.length > 44) G.trail.splice(0, 2);
    if (w.end) finish(w);
  }
  const t = w && !w.end ? w.t : G.clock; if (w) G.clock = Math.max(G.clock, w.t);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); paintLevel(g, G.L, t);
  for (const l of G.lines) crayon(g, l, t);
  if (G.demo && !w && !G.lines.length && !G.edit && G.L.sol) demo();
  if (w) {
    if (G.trail.length > 4) { g.globalAlpha = 0.35; line(g, G.trail, '#ffc933', 10); g.globalAlpha = 1; }
    if (w.end !== 'splash' && w.end !== 'home') cat(g, w.x, w.y, w.a, w.squash * 0.28, Math.atan2(w.vy, w.vx));
    if (w.end === 'nap') { g.fillStyle = G.L.night ? '#fff' : '#2d1b4e'; g.font = '800 30px "Baloo 2",sans-serif'; g.fillText('z Z z', w.x + 24, w.y - 26); }
  }
  G.bits = G.bits.filter(b => (b[4] -= dt * 1.3) > 0);
  for (const b of G.bits) { b[3] += 700 * dt; b[0] += b[2] * dt; b[1] += b[3] * dt; g.globalAlpha = b[4]; g.fillStyle = b[5]; g.beginPath(); g.arc(b[0], b[1], 6, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (G.edit && sel) { const b = BOX[sel.k] || [46, 46]; g.setLineDash([10, 10]); g.strokeStyle = '#ff5fa2'; g.lineWidth = 4; g.strokeRect(sel.x - b[0], sel.y - b[1], b[0] * 2, b[1] * 2); g.setLineDash([]); }
}
show('home'); requestAnimationFrame(frame);

// Keep an unfinished page if the game is updated while it is open.
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ n: G && G.n || 0, lines: G ? G.lines : [], draft: G ? G.edit || G.draft || null : null }));
const back = d => { if (d && d.draft) edit(d.draft); else if (d && d.n) { play(LEVELS[d.n - 1], d.n); G.lines = d.lines || []; hud(); } };
if (hot && hot.ready) hot.ready(back);
}
