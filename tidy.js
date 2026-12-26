// The Big Tidy-Up: its own game with its own look. Five real rooms full of things. Every box at the top asks for one kind of thing.
// Things on top go first. What no box wants waits on the tray, and the tray is small.
window.Tidy = (() => {
  const { $, el, save, keep, tone, sfx, confetti } = YW, { pick, toast, money } = World;
  const mem = save.tidy = Object.assign({ stars: [], x: [], best: [], hard: 0 }, save.tidy), root = el('main'); root.id = 'tidy'; root.hidden = true; document.body.insertBefore(root, $('panel'));
  const add = (p, c, html) => { const n = el('div', c); if (html) n.innerHTML = html; p.append(n); return n; }, btn = (p, t, fn, c, name) => { const b = el('button', c || '', t); if (name) b.setAttribute('aria-label', name); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, R = (a, b) => a + Math.random() * (b - a);

  /* ---------- the things: name on the box, picture sheet, row, real size in the room, which pictures, and how they lie: f flat on the ground, t you can put things on it, b big and stands on the floor ---------- */
  const ALL = [0, 1, 2, 3, 4, 5], CAT = {
    plush: ['Soft toys', 1, 0, 122, ALL, ''], ball: ['Balls', 1, 1, 88, ALL, '', [1, 0.62, 1.08, 1, 0.94, 0.64]], book: ['Books', 1, 2, 92, ALL, 't'], pen: ['Pens & pencils', 1, 3, 84, ALL, 'f'], car: ['Toy cars', 1, 4, 98, ALL, ''], hat: ['Hats', 1, 5, 104, ALL, ''],
    tool: ['Spoons & tools', 2, 0, 104, ALL, 'f'], bowl: ['Bowls', 2, 1, 98, ALL, ''], bottle: ['Bottles', 2, 2, 112, ALL, ''], jar: ['Jam jars', 2, 3, 80, ALL, ''], cake: ['Cookies & cakes', 2, 4, 70, ALL, ''], candle: ['Candles', 2, 5, 90, ALL, '', [1, 0.9, 1, 1, 1.25, 1]],
    shoe: ['Shoes', 3, 0, 104, ALL, ''], shirt: ['T-shirts', 8, 2, 120, ALL, 't'], fruit: ['Fruit', 3, 2, 72, ALL, '', [1.15, 0.85, 0.95, 0.95, 1.1, 1.15]], veg: ['Vegetables', 3, 3, 78, ALL, ''], mug: ['Mugs', 3, 4, 74, ALL, ''], plant: ['Plants', 3, 5, 112, ALL, ''],
    cushion: ['Cushions', 8, 4, 136, ALL, 't'], bag: ['Handbags', 4, 1, 118, ALL, ''], gift: ['Presents', 4, 2, 106, ALL, 't', [1, 1, 1.15, 0.9, 1, 0.85]], glasses: ['Glasses', 4, 3, 84, ALL, 'f'], gadget: ['Gadgets', 4, 4, 88, ALL, '', [0.85, 0.95, 1.05, 1, 1.05, 0.75]], key: ['Keys', 4, 5, 70, ALL, 'f'],
    clock: ['Clocks', 5, 0, 92, ALL, ''], music: ['Instruments', 5, 1, 138, ALL, ''], shell: ['Sea treasures', 5, 2, 72, ALL, ''], jewel: ['Jewelry', 5, 3, 68, ALL, 'f'], frame: ['Picture frames', 8, 5, 116, ALL, ''], lamp: ['Lamps', 5, 5, 112, [0, 1, 3, 4, 5], '', [1, 1, 1, 1.1, 0.8, 0.95]],
    dots: ['Dotted socks', 6, 0, 92, ALL, 'f'], stripes: ['Striped socks', 6, 1, 92, ALL, 'f'], plain: ['Plain socks', 6, 2, 92, ALL, 'f'], glove: ['Gloves', 6, 3, 88, ALL, 'f'], scarf: ['Scarves', 6, 4, 112, ALL, ''], pants: ['Pants & shorts', 8, 3, 124, ALL, 't'],
    parcel: ['Cardboard boxes', 7, 0, 156, ALL, 'tb', [1.05, 1.2, 1.1, 0.8, 0.85, 1.05]], broom: ['Brooms & mops', 7, 1, 196, ALL, 'b', [1, 1, 1, 0.8, 0.7, 1]], bucket: ['Buckets', 7, 2, 124, ALL, 'b'], paper: ['Paper bags', 7, 3, 134, ALL, '', [1, 1, 1.1, 0.95, 0.8, 1.05]], pot: ['Pots & pans', 7, 4, 120, ALL, ''], towel: ['Towels', 7, 5, 118, ALL, 't'], soap: ['Cleaning bottles', 8, 0, 112, ALL, ''], basket: ['Baskets', 8, 1, 142, ALL, 'b']
  };
  const pic = (k, i) => `<i class="ytsp" style="background-image:url(art/tidy/t${CAT[k][1]}.webp);background-position:${i * 20}% ${CAT[k][2] * 20}%"></i>`;
  ITEMS.broom = ['Golden broom', 0, 6, svg('0 0 90 170', P('M45 6V96', 'none', 'stroke="#2d1b4e" stroke-width="15" stroke-linecap="round"') + P('M45 6V96', 'none', 'stroke="#ffcf33" stroke-width="7" stroke-linecap="round"') + P('M28 92H62L82 160H8Z', '#ffcf33') + P('M28 110H64M34 114L26 156M45 114V156M56 114L64 156', 'none') + P(starD(45, 126, 14), '#fff3b0'))];

  /* ---------- the rooms: q things in a box, n places on the tray, wild = how badly the boxes follow what you can reach ---------- */
  const L = [
    { t: 'Layla’s room', cats: 'plush ball book pen car hat shoe shirt gadget parcel cushion', q: [6, 7], cap: 5, wild: 0, how: '' },
    { t: 'The kitchen', cats: 'fruit veg mug tool bowl bottle jar cake pot plant paper broom', q: [6, 8], cap: 5, wild: 0.3, how: 'Fuller and trickier! Before you use your tray, look at the box that comes next.' },
    { t: 'The living room', cats: 'cushion mug book bag gift plant candle gadget glasses key shoe towel parcel', q: [6, 7], cap: 5, wild: 0, how: 'More boxes, and many things hide behind and under others. Clear the places that help you most.' },
    { t: 'Laundry day', cats: 'dots stripes plain glove scarf pants shirt towel soap bucket basket hat shoe broom', q: [6, 7], cap: 5, wild: 0.05, how: 'Dotted, striped or plain? Every kind of sock has its own box, and they are all mixed up. One wrong sock costs you a place.' },
    { t: 'The old attic', cats: 'clock music shell jewel frame lamp book gift candle key ball hat plush basket parcel', q: [6, 8], cap: 5, wild: 0.1, how: 'The biggest mess of all: more than 100 things, piled up everywhere. You will need a plan.' }
  ];
  const conf = i => mem.hard ? { ...L[i], q: L[i].q.map(n => n + 1), cap: L[i].cap - 1 } : L[i];
  /* Where things can stand, measured on the room pictures (1280 × 853). on: tops of furniture with their height above the floor. not: furniture you cannot stand in. */
  const WIDE = 1280, HIGH = 853, pts = s => s.split(' ').map(p => p.split(',').map(Number)), MAP = [
    { floor: '0,460 565,165 640,150 783,215 1280,420 1280,853 0,853', on: [['12,300 400,92 512,158 122,380', 145], ['860,235 1080,165 1250,285 1115,425', 75], ['680,390 850,492 675,613 497,505', 65], ['85,512 387,722 302,793 0,575', 75]], not: ['0,300 400,92 512,158 505,300 412,360 390,420 305,468 225,425 215,470 122,528 0,460', '783,125 940,40 1280,230 1280,415 1130,508 783,305', '680,390 850,492 845,570 675,680 500,580 497,505', '85,512 387,722 382,805 300,853 0,660 0,575', '565,0 835,0 783,215 722,252 565,165'] },
    { floor: '0,480 594,215 727,285 1280,550 1280,853 0,853', on: [['5,318 205,222 262,262 95,380', 145], ['395,125 530,60 594,95 400,190', 145], ['730,142 800,95 975,175 925,215', 160], ['1040,268 1105,228 1280,318 1232,388', 165], ['577,332 897,510 738,628 398,445', 135], ['100,547 308,672 218,738 10,610', 115], ['1065,655 1112,632 1160,660 1112,695', 115]], not: ['0,300 530,60 594,95 590,225 97,525 0,480', '594,0 727,0 800,95 1280,310 1280,530 1232,553 907,375 730,290 594,225', '577,332 897,510 885,655 722,762 408,600 398,445', '100,547 308,672 300,800 212,853 15,745 10,610', '1060,650 1160,650 1175,770 1110,812 1048,775'] },
    { floor: '0,445 543,170 635,118 1280,420 1280,853 0,853', on: [['30,318 455,88 543,130 120,375', 100], ['660,200 750,155 1135,325 1070,415', 65], ['568,328 860,485 678,612 382,445', 75], ['125,552 378,712 290,785 35,612', 70], ['925,650 1010,590 1060,620 1040,700', 75]], not: ['30,318 455,88 543,130 540,235 115,475 30,435', '627,145 790,45 1248,280 1248,405 1112,503 627,260', '568,328 860,485 858,580 680,688 385,540 382,445', '125,552 378,712 375,795 290,853 38,700 33,612', '905,640 1030,550 1170,530 1205,575 1198,735 1075,843 900,770'] },
    { floor: '0,470 540,210 740,290 1200,520 1280,480 1280,853 0,853', on: [['25,290 430,85 535,130 128,342', 180], ['880,105 980,70 1270,188 1200,243', 270], ['683,315 895,415 595,607 378,487', 140], ['1120,522 1203,570 957,748 870,700', 90]], not: ['25,290 430,85 535,130 532,305 130,520 25,465', '565,85 705,85 700,260 640,275 575,245', '735,42 815,0 1270,188 1270,480 1195,522 735,305', '683,315 895,415 885,580 590,745 405,645 378,487', '1120,522 1203,570 1193,675 960,838 880,800 870,700'] },
    { floor: '0,425 450,215 760,160 1280,385 1280,853 0,853', on: [['55,260 335,150 445,195 150,310', 140], ['450,70 640,0 760,12 512,105', 150], ['830,215 915,185 1085,265 1080,355', 75], ['737,302 910,388 583,583 397,480', 115], ['95,545 285,668 195,728 8,592', 90]], not: ['50,260 335,148 445,195 445,315 150,457 52,395', '450,70 760,0 757,172 505,258 455,228', '780,150 920,90 1242,225 1225,370 1110,437 795,290', '737,302 910,388 892,528 582,700 412,612 397,480', '95,545 285,668 285,760 195,815 10,685 8,592', '990,640 1130,560 1222,605 1220,705 1080,810 990,755'] }
  ].map(m => ({ floor: pts(m.floor), on: m.on.map(([s, h]) => [pts(s), h]), not: m.not.map(pts) }));
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }, area = P => Math.abs(P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y; }, 0) / 2);

  /* ---------- the real outline of every thing, read from the picture sheets: 60 dots wide ---------- */
  const DOT = 60, maps = {}, box = {}; let shaped;
  const shapes = () => shaped = shaped || Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(n => new Promise(done => { const im = new Image(); im.onerror = done; im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = DOT * 6; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, DOT * 6, DOT * 6); maps[n] = x.getImageData(0, 0, DOT * 6, DOT * 6).data; } catch (e) { /* then every thing counts as round */ } done(); }; im.src = `art/tidy/t${n}.webp`; })));
  function solid(k, v, x, y) { if (x < 0 || y < 0 || x >= 1 || y >= 1) return false; const m = maps[CAT[k][1]]; return m ? m[(((CAT[k][2] + y) * DOT | 0) * DOT * 6 + ((v + x) * DOT | 0)) * 4 + 3] > 90 : Math.hypot(x - 0.5, y - 0.5) < 0.42; }
  const LIE = 0.64, turn = (a, x, y) => { x /= a.s; y /= a.s; if (a.f) { y /= LIE; const t = -a.r * Math.PI / 180; [x, y] = [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; } return [(a.m ? -x : x) + 0.5, y + 0.5]; }, there = (a, x, y) => { const [u, w] = turn(a, x - a.x, y - a.y); return solid(a.k, a.v, u, w); };
  function edges(a) { const id = [a.k, a.v, a.m, a.f ? a.r : 0].join(); if (box[id]) return box[id]; let l = 1, r = -1, t = 1, b = -1; for (let y = -0.7; y <= 0.7; y += 0.02) for (let x = -0.7; x <= 0.7; x += 0.02) { const [u, w] = turn({ ...a, s: 1 }, x, y); if (solid(a.k, a.v, u, w)) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } } return box[id] = { l, r, t, b }; }

  /* ---------- filling a room: big things first, then smaller ones between, in front of and on top of them ---------- */
  const over = (a, b) => a.up.includes(b.id), has = (k, c) => CAT[k][5].includes(c);
  function fill(i, T) {
    const M = MAP[i], S = [{ P: M.floor, h: 0, w: area(M.floor) - M.not.reduce((s, P) => s + area(P) * 0.8, 0) }, ...M.on.map(([P, h]) => ({ P, h, w: area(P) * 1.5 }))], put = [], sum = S.reduce((s, q) => s + q.w, 0);
    const spot = s => { const X = s.P.map(p => p[0]), Y = s.P.map(p => p[1]); for (let n = 0; n < 60; n++) { const x = R(Math.min(...X), Math.max(...X)), y = R(Math.min(...Y), Math.max(...Y)); if (inside(s.P, x, y)) return [x, y]; } };
    for (const a of T) {
      const c = CAT[a.k]; a.f = has(a.k, 'f') ? 1 : 0; a.m = !["clock", "gadget"].includes(a.k) && Math.random() < 0.5 ? 1 : 0; a.r = a.f ? Math.random() * 24 * 15 | 0 : 0; a.s = Math.round(c[3] * ((c[6] || [])[a.v] || 1) * R(1.03, 1.15)); const e = edges(a), foot = a.f ? (e.b - e.t) / 2 : Math.min(0.2, (e.r - e.l) * 0.24), mid = (e.l + e.r) / 2, wide = (e.r - e.l) * a.s; let best, score = -1e9;
      const good = (gx, gy) => { const x = gx - mid * a.s, y = gy - (e.b - foot) * a.s; return x + e.l * a.s > -wide * 0.2 && x + e.r * a.s < WIDE + wide * 0.2 && y + e.t * a.s > 2 && y + e.b * a.s < HIGH - 2 ? [x, y] : 0; };
      if (!has(a.k, 'b') && Math.random() < 0.3) { // on top of something
        const B = put.filter(b => has(b.k, 't') && !b.load && b.s * 1.02 >= a.s && !(b.k === 'parcel' && [2, 3, 5].includes(b.v))); if (B.length) { const b = pick(B), q = edges(b), flat = has(b.k, 'b') || b.k === 'gift' ? 0.27 : 0.42, p = good(b.x + (q.l + q.r) / 2 * b.s + R(-6, 6), b.y + (q.t + (q.b - q.t) * flat) * b.s + 4); if (p) { b.load = 1; Object.assign(a, { x: p[0], y: p[1], d: b.d + 0.5 + Math.random() * 0.1, on: b, gx: b.gx, gy: b.gy }); put.push(a); continue; } }
      }
      for (let n = 0; n < 26; n++) {
        let w = Math.random() * sum, s = S.find(q => (w -= q.w) < 0) || S[0]; if (has(a.k, 'b') && Math.random() < 0.85) s = S[0]; const g = spot(s); if (!g) continue; const p = good(...g); if (!p) continue; const low = g[1] + foot * a.s;
        if (!s.h && M.not.some(P => inside(P, g[0], g[1]) || inside(P, g[0], low) || inside(P, g[0] - wide * 0.34, g[1]) || inside(P, g[0] + wide * 0.34, g[1]))) continue;
        const room = Math.min(120, ...put.map(b => Math.hypot(b.gx - g[0], (b.gy - g[1]) * 1.5) - (b.s + a.s) * 0.2)) + Math.random() * 34; if (room > score) { score = room; best = { x: p[0], y: p[1], d: g[1] + s.h - (a.f ? 6 : 0), gx: g[0], gy: g[1] }; }
      }
      if (!best) { const g = [R(120, 1160), R(760, 800)], p = good(...g) || [g[0], 760]; best = { x: p[0], y: p[1], d: g[1], gx: g[0], gy: g[1] }; } Object.assign(a, best); put.push(a);
    }
    put.sort((a, b) => a.d - b.d); put.forEach((a, n) => { a.id = n; a.up = []; });
    // who covers whom: paint everything from back to front on a coarse grid and count
    const G = 5, gw = Math.ceil(WIDE / G), grid = {}, hide = put.map(() => ({})), size = put.map(() => 0); put.forEach((a, n) => { const e = edges(a); for (let y = Math.floor((a.y + e.t * a.s) / G); y <= (a.y + e.b * a.s) / G; y++) for (let x = Math.floor((a.x + e.l * a.s) / G); x <= (a.x + e.r * a.s) / G; x++) if (there(a, x * G + 2.5, y * G + 2.5)) { size[n]++; const c = grid[y * gw + x] = grid[y * gw + x] || []; c.forEach(q => { hide[q][n] = (hide[q][n] || 0) + 1; }); c.push(n); } });
    put.forEach((a, n) => { for (const q in hide[n]) if (hide[n][q] > size[n] * 0.2) a.up.push(+q); if (a.on && !a.on.up.includes(n)) a.on.up.push(n); }); put.forEach(a => { delete a.on; delete a.load; }); return put;
  }
  function make(i, calm = 0) {
    const l = conf(i), T = [], N = {}; for (const k of l.cats.split(' ')) { N[k] = l.q[0] + Math.random() * (l.q[1] - l.q[0] + 1) | 0; let q = []; for (let n = 0; n < N[k]; n++) { if (!q.length) q = mix([...CAT[k][4]]); T.push({ k, v: q.pop() }); } }
    const I = fill(i, mix(T).map(a => [CAT[a.k][3] * R(0.7, 1.3), a]).sort((a, b) => b[0] - a[0]).map(q => q[1])), rest = { ...N }, W = [];
    // the boxes come in an order that somebody who plays well can follow; a wild room follows it less
    const gone = new Set(), wait = {}, open = a => !gone.has(a.id) && !a.up.some(b => !gone.has(b)), act = [], part = n => n > 6 ? (n > 8 ? 5 : 4) : n;
    const next = () => { const K = Object.keys(rest).filter(k => rest[k] > 0 && !(act.some(b => b.k === k) && Object.keys(rest).length > 3)); if (!K.length) return; const F = {}; I.forEach(a => { if (open(a)) F[a.k] = (F[a.k] || 0) + 1; }); const wild = W.length > 1 && Math.random() < l.wild * (1 - calm), k = K.map(k => [wild ? Math.random() : Math.min(1, ((F[k] || 0) + (wait[k] || 0)) / part(rest[k])) + (wait[k] || 0) * 0.35 + Math.random() * 0.2, k]).sort((a, b) => b[0] - a[0])[0][1], n = part(rest[k]), b = { k, need: n }; rest[k] -= n; if (!rest[k]) delete rest[k]; W.push({ k, t: CAT[k][0], n }); act.push(b); const h = Math.min(wait[k] || 0, n); if (h) { wait[k] -= h; b.need -= h; } full(b); }, full = b => { if (b.need > 0) return; act.splice(act.indexOf(b), 1); next(); };
    next(); next(); for (let n = 0; gone.size < I.length && n < 900; n++) { const A = I.filter(open), f = A.find(a => act.some(b => b.k === a.k)); if (f) { const b = act.find(b => b.k === f.k); gone.add(f.id); b.need--; full(b); continue; } const frees = a => I.filter(b => !gone.has(b.id) && b.up.includes(a.id) && b.up.every(q => q === a.id || gone.has(q))).reduce((s, b) => s + (act.some(q => q.k === b.k) ? 4 : 1), 0) + (wait[a.k] || 0) + Math.random(), a = A.map(a => [frees(a), a]).sort((p, q) => q[0] - p[0])[0][1]; gone.add(a.id); wait[a.k] = (wait[a.k] || 0) + 1; }
    return { i, l, I, W, par: 9 };
  }

  /* ---------- the rules, without any pictures: the robots in the tests play with these too ---------- */
  const begin = s => ({ s, cap: s.l.cap, I: s.I.map(a => ({ ...a, gone: 0 })), box: s.W.slice(0, 2).map(w => ({ ...w, got: [] })), nx: 2, shelf: [], puts: 0, full: 0, help: 0, t: 0 });
  const above = (g, a) => g.I.filter(b => !b.gone && over(a, b)), free = (g, a) => !a.gone && !a.up.some(n => !g.I[n].gone), home = (g, k) => g.box.find(b => b && b.k === k), left = g => g.I.filter(a => !a.gone).length;
  const stuck = g => g.shelf.length >= g.cap && !g.I.some(a => free(g, a) && home(g, a.k));
  function take(g, a) { // puts one thing away and says what happened: a list of steps for the screen to play
    if (!free(g, a)) return [['blocked', a, above(g, a)]]; const b = home(g, a.k), out = []; if (!b && g.shelf.length >= g.cap) return [['noroom', a]];
    a.gone = 1; if (b) { b.got.push(a); out.push(['box', a, g.box.indexOf(b)]); done(g, b, out); } else { g.shelf.push(a); g.puts++; out.push(['shelf', a]); } return out;
  }
  function fresh(g, i, out) { const w = g.s.W[g.nx++], n = g.box[i] = w ? { ...w, got: [] } : null; if (!n) return; for (const a of [...g.shelf]) if (a.k === n.k && n.got.length < n.n) { g.shelf.splice(g.shelf.indexOf(a), 1); n.got.push(a); out.push(['hop', a, i]); } done(g, n, out); }
  function done(g, b, out) { if (b.got.length < b.n) return; const i = g.box.indexOf(b); g.full++; out.push(['full', i, b]); fresh(g, i, out); }
  function third(g) { const out = []; g.third = 1; g.help++; g.box.push(null); fresh(g, 2, out); return out; }
  function wider(g) { g.wide = 1; g.help++; g.cap += 2; }
  /* A careful robot plays every new mess first. It must be possible without help, and its best try decides what three stars ask for. */
  function robot(s) {
    const g = begin(s); for (let n = 0; left(g) && n < 600; n++) {
      if (stuck(g)) return 0; const A = g.I.filter(a => free(g, a)), under = a => g.I.filter(b => !b.gone && b.up.includes(a.id) && b.up.every(q => q === a.id || g.I[q].gone)), nx = g.s.W[g.nx], fit = A.filter(a => home(g, a.k));
      take(g, (fit.length ? fit : A).map(a => { const u = under(a); return [u.length + (fit.length ? 0 : u.filter(b => home(g, b.k)).length * 4 + (nx && nx.k === a.k ? 3 : 0)) + Math.random() * 0.5, a]; }).sort((p, q) => q[0] - p[0])[0][1]);
    } return g.puts + 1;
  }
  function mess(i) { let s; for (let n = 0; n < 40; n++) { s = make(i, Math.min(1, n / 12)); const t = [1, 2, 3, 4, 5].map(() => robot(s)).filter(Boolean); if (t.length > 1) { s.par = Math.min(...t) + 2; return s; } } return s; }

  /* ---------- the first page: five rooms ---------- */
  let G = null, seed = null; const open = i => i === 0 || (mem.stars[i - 1] || 0) > 0, got = () => mem.hard ? mem.x : mem.stars, starRow = n => `<span class="ytstars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function show() { Shops.close(); $('home').hidden = $('book').hidden = true; if (window.Town) Town.hide(); root.hidden = false; $('toast').hidden = true; root.textContent = ''; }
  function menu() {
    shapes();     G = null; show(); root.className = 'ytmenu'; const S = got(), all = L.every((l, i) => mem.stars[i] > 0), h = add(root, 'ythead'); btn(h, '‹', leave, 'ytround', 'Leave the game'); h.append(el('h1', '', 'The Big Tidy-Up')); btn(h, '?', () => Guide.open('tidy'), 'ytround', 'How to play'); add(h, 'ytsum', `${starRow(1).replace(/<i class=""><\/i>/g, '')}<b>${S.reduce((a, v) => a + (v || 0), 0)} / 15</b>`);
    root.append(el('p', 'ytlead', mem.hard ? 'Extra messy: more things and one place less on your tray.' : 'Put every thing into the right box. Five rooms, a terrible mess, and no hurry at all.')); const g = add(root, 'ytrooms');
    L.forEach((l, i) => { const c = btn(g, '', () => open(i) ? start(i) : toast('Tidy the room before this one first!'), 'ytroom' + (open(i) ? '' : ' yshut')); c.style.backgroundImage = `url(art/tidy/r${i + 1}.webp)`; add(c, 'ytcap', `<small>Room ${i + 1}</small><b>${l.t}</b>${open(i) ? starRow(S[i] || 0) : '<em>Locked</em>'}`); });
    if (all) btn(add(root, 'ytfoot'), mem.hard ? 'Back to the normal mess' : 'Try the extra messy rooms', () => { mem.hard = mem.hard ? 0 : 1; keep(); menu(); }, 'ytbtn');
  }
  function leave() { G = null; root.hidden = true; root.textContent = ''; YW.show('home'); }
  function sheet(title, text, acts, top) { const o = add(root, 'ytover'), c = add(o, 'ytsheet'); c.setAttribute('role', 'dialog'); if (top) add(c, 'yttop', top); c.append(el('h2', '', title)); if (text) c.append(el('p', '', text)); const r = add(c, 'ytacts'); acts.forEach(([t, fn, k]) => btn(r, t, () => { o.remove(); fn(); }, 'ytbtn' + (k ? ' ' + k : ''))); const f = r.querySelector('button'); if (f) f.focus({ preventScroll: true }); return c; }

  /* ---------- a room ---------- */
  let field, room, boxes, tray, goal, nodes, zoom = 1, quiet = 0, sayT;
  async function start(i, again) { if (!Object.keys(maps).length) { show(); root.className = 'ytplay'; root.append(el('p', 'ytlead', 'Making a mess…')); await shapes(); if (root.hidden) return; } if (!again || !seed || seed.i !== i) seed = mess(i); G = begin(seed); zoom = 1; show(); build(); const l = seed.l, first = !(got()[i]); G.over = 1; const go = () => { if (G) G.over = 0; }; sheet(l.t, first ? l.how.replace('only 5 things', `only ${l.cap} things`) : '', [['Start tidying', go, 'main'], ['Other rooms', menu]], `${starRow(3)}<span>Use the tray ${seed.par} times or less, without extra help.</span>`); if (first && !i) { const s = root.querySelector('.ytacts'), d = Guide.D.tidy, x = Guide.list(d[1], d[2].slice(0, 4), 1); x.classList.add('ytguide'); if (s) s.before(x); } }
  function build() {
    root.className = 'ytplay'; const h = add(root, 'ythead'); btn(h, '‹', () => sheet('Leave this room?', 'The mess will still be a mess when you come back.', [['Keep tidying', () => {}, 'main'], ['Start again', () => start(G.s.i, 1)], ['Other rooms', menu]]), 'ytround', 'Leave this room'); h.append(el('h1', '', G.s.l.t)); goal = add(h, 'ytsum'); btn(h, '?', () => Guide.open('tidy'), 'ytround', 'How to play'); btn(h, '+', b => { zoom = zoom > 1 ? 1 : 1.6; b.textContent = zoom > 1 ? '−' : '+'; size(); }, 'ytround', 'Look closer');
    const bar = add(root, 'ytbar'); boxes = add(bar, 'ytboxes'); tray = add(bar, 'yttray'); field = add(root, 'ytfield'); room = add(field, 'ytroomin'); room.style.backgroundImage = `url(art/tidy/r${G.s.i + 1}.webp)`;
    nodes = G.I.map(a => { const b = el('button', 'ytthing'); const e = edges(a), sh = a.f ? '' : `<u class="ytshade" style="left:${50 + (e.l + (e.r - e.l) * 0.02) * 100}%;width:${(e.r - e.l) * 112}%;top:${50 + (e.b - (e.r - e.l) * 0.46) * 100}%;height:${(e.r - e.l) * 50}%"></u>`; b.innerHTML = `${sh}<b class="ytlie${a.f ? ' ytflat' : ''}" style="transform:${a.f ? `scaleY(${LIE}) rotate(${a.r}deg)` : ''}${a.m ? ' scaleX(-1)' : ''}">${pic(a.k, a.v)}</b>`; b.style.zIndex = a.id + 1; b.setAttribute('aria-label', CAT[a.k][0]); b.onclick = e => { e.stopPropagation(); tap(a); }; room.append(b); return b; }); room.onclick = e => { const a = hit(e); if (a) tap(a); }; size(); draw(); field.scrollLeft = (room.offsetWidth - field.clientWidth) / 2; field.scrollTop = (room.offsetHeight - field.clientHeight) * 0.6;
  }
  function size() { if (!G || !field || field.clientHeight < 40) return; const w = field.clientWidth, h = field.clientHeight, mx = (field.scrollLeft + w / 2) / (room.offsetWidth || w), my = (field.scrollTop + h / 2) / (room.offsetHeight || h), k = Math.max(w / WIDE, h / HIGH, 0.8) * zoom; G.k = k; room.style.width = WIDE * k + 'px'; room.style.height = HIGH * k + 'px'; place(); field.scrollLeft = mx * WIDE * k - w / 2; field.scrollTop = my * HIGH * k - h / 2; }
  const place = () => G.I.forEach((a, i) => { const n = nodes[i]; n.style.left = a.x * G.k + 'px'; n.style.top = a.y * G.k + 'px'; n.style.width = n.style.height = a.s * G.k + 'px'; });
  addEventListener('resize', () => size());
  function hit(e) { // the thing you really see under your finger, not the empty corner of its picture; a near miss counts too
    const o = room.getBoundingClientRect(), x = (e.clientX - o.left) / G.k, y = (e.clientY - o.top) / G.k, A = G.I.filter(a => !a.gone).reverse(); for (const d of [0, 9, 18]) for (const [p, q] of d ? [[d, 0], [-d, 0], [0, d], [0, -d], [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7], [d * 0.7, -d * 0.7], [-d * 0.7, -d * 0.7]] : [[0, 0]]) { const a = A.find(a => there(a, x + p, y + q)); if (a) return a; }
  }
  function draw() {
    G.I.forEach((a, i) => { const n = nodes[i]; n.hidden = !!a.gone; if (a.gone) return; n.classList.toggle('under', !free(G, a)); });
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
  return { menu, start, leave, L, sim: { make, mess, begin, take, free, home, stuck, left, over, third, wider, hit }, ready: shapes, now: () => G, mem };
})();
