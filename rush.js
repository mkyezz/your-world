// Kitchen Rush: the screen, the controls and the noise. The rules live in kitchen.js.
window.Rush = (() => {
  const { $, el, save, keep, tone, sfx, confetti } = YW, K = Kitchen, root = $('rush'), N = K.SETS.length;
  const mem = save.rush = Object.assign({ best: [], stars: [], calm: 0, duo: 0 }, save.rush);
  const add = (p, c, html) => { const n = el('div', c); if (html) n.innerHTML = html; p.append(n); return n; };
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const open = i => i === 0 || (i === N - 1 ? (mem.stars[3] || 0) > 0 : (mem.stars[i - 1] || 0) > 0);
  const starRow = n => [1, 2, 3].map(k => `<i class="star${k <= n ? '' : ' no'}"></i>`).join('');

  /* ---------- drawings ---------- */
  const TOP = { tomato: '#ff5b4d', cheese: '#fff0a0', mushroom: '#e8c6a4', fish: '#ff9f6e', chili: '#d81f2c', carrot: '#ff9438' };
  const SPOT = [[34, 36], [62, 34], [48, 52], [30, 58], [66, 58], [50, 28]];
  const bits = (tops, k) => tops.map((t, i) => [0, 1, 2].map(j => { const [x, y] = SPOT[(i * 2 + j * 2 + (j > 1 ? i + 1 : 0)) % 6], a = x + (i - 1) * 5, b = (y + (i % 2 ? 4 : -2)) * k + (k < 1 ? 12 : 0); return t === 'fish' ? P(`M${a - 8} ${b}q8 -9 14 0l5 -5v10l-5 -5q-6 9 -14 0Z`, TOP[t], 'stroke="#2d1b4e" stroke-width="2.5"') : t === 'chili' ? P(`M${a - 7} ${b - 5}q4 11 15 9`, 'none', 'stroke="#d81f2c" stroke-width="6" stroke-linecap="round"') : `<ellipse cx="${a}" cy="${b}" rx="8" ry="${(7 * (k < 1 ? 0.8 : 1)).toFixed(1)}" fill="${TOP[t]}" stroke="#2d1b4e" stroke-width="2.5"/>`; }).join('')).join('');
  const art = q => {
    if (q.k === 'dough') return svg('0 0 96 96', E(48, 58, 34, 24, '#ffe7bd') + E(38, 48, 12, 6, '#fff7e4', 0));
    if (q.k === 'pizza') return svg('0 0 96 96', E(48, 52, 43, 34, q.cook ? '#c97a32' : '#ffe2ae') + E(48, 50, 34, 26, q.cook ? '#ffb52e' : q.tops.length ? '#ff8a5e' : '#fff0cf') + bits(q.tops, 0.86));
    if (q.k === 'salad') return svg('0 0 96 96', E(48, 42, 40, 18, '#6fd06a') + (q.tops.length ? bits(q.tops, 0.55) : '') + P('M8 42C10 72 28 86 48 86C68 86 86 72 88 42C78 60 18 60 8 42Z', '#7fd6e8'));
    if (q.k === 'ext') return svg('0 0 96 96', B(32, 32, 32, 56, 10, '#ff4d4d') + P('M40 32V20H56V32M56 22L76 16M40 20L30 26', 'none') + B(38, 50, 20, 18, 4, '#fff'));
    const f = FOOD[q.k][2]; return q.cut ? svg('0 0 96 96', E(48, 66, 40, 18, '#fff') + [[4, 24, .55], [34, 16, .6], [52, 34, .5]].map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${[-18, 8, 24][i]} 32 32)">${f}</g>`).join('')) : svg('-8 -8 80 80', f);
  };
  const STATION = {
    B: () => svg('0 0 100 100', B(12, 24, 76, 52, 9, '#ffdf9e') + P('M74 34L58 64', 'none', 'stroke="#2d1b4e" stroke-width="11" stroke-linecap="round"') + P('M74 34L58 64', 'none', 'stroke="#dfe7f5" stroke-width="5" stroke-linecap="round"')),
    O: () => svg('0 0 100 130', B(5, 6, 90, 118, 12, '#5fb8c4') + B(16, 46, 68, 60, 10, '#3a2352') + `<rect class="glow" x="20" y="50" width="60" height="52" rx="7" fill="#ff9a3c"/>` + C(26, 25, 7, '#ffcf4a') + C(48, 25, 7, '#ffcf4a') + C(72, 25, 8, '#ff6f7d')),
    S: () => svg('0 0 100 100', B(8, 14, 84, 70, 10, '#ffcf33') + E(50, 50, 32, 22, '#fff') + P('M34 54C34 34 66 34 66 54Z', '#ff8fb0') + C(50, 37, 4, '#ffcf33')),
    X: () => svg('0 0 100 100', P('M20 30H80L73 90H27Z', '#8c93b5') + B(14, 18, 72, 15, 6, '#aab1d0') + P('M40 44V76M60 44V76', 'none')),
    E: () => svg('0 0 100 100', B(18, 8, 64, 82, 10, '#ffe0e0')) + `<div class="kext">${art({ k: 'ext' })}</div>`
  };
  const FIRE = svg('0 0 100 110', P('M50 4C62 26 90 40 84 76C80 98 64 106 50 106C34 106 18 96 16 74C14 54 30 50 32 32C42 40 44 26 50 4Z', '#ff7a1f') + P('M50 44C58 58 72 66 68 86C64 100 36 100 32 84C30 70 44 66 50 44Z', '#ffd84a', ''));

  /* ---------- a shift ---------- */
  let G = null, raf = 0;
  const V = (x, y) => G && G.v ? [y, x] : [x, y]; // upright phones see the kitchen turned: swap across and down
  const FLOOR = ['#f7d9a8,#efc98f', '#d8e9d0,#c5dcba', '#d6ecf5,#c1deec', '#f7cfd2,#eebcc0', '#cfe3ff,#b8d3f8', '#cfc6ee,#bdb2e3', '#cdeee6,#b6e0d6', '#f3d4f0,#e6bfe2', '#ffd9b8,#fbc79b'];
  function play(n) {
    stop(); $('home').hidden = true; root.hidden = false; root.textContent = ''; root.className = 'on' + (mem.duo ? ' duo' : '');
    const R = new K.Shift(n, { easy: !!mem.calm }); R.pads = !!mem.duo;
    const top = add(root, 'rtop'), quit = btn(top, 'II', () => pause(), 'round'); quit.setAttribute('aria-label', 'Pause');
    const tickets = add(top, 'tickets'), side = add(top, 'rstat', '<b class="rtime"></b><b class="rscore"></b><i class="rcombo"></i>');
    const wrap = add(root, 'rwrap'), bd = add(wrap, 'rboard'), [f1, f2] = FLOOR[n].split(','); bd.style.setProperty('--f1', f1); bd.style.setProperty('--f2', f2);
    G = { R, n, bd, tickets, side, on: 0, pause: 0, me: 0, t: 0, st: new Map(), tk: new Map(), beat: 0, step: 0, hintSeen: mem.stars[0] > 0 || n > 0, keys: {} };
    for (const s of R.st) {
      const d = add(bd, 'kst k' + (s.t === '#' ? 'c' : s.t) + (s.slide ? ' kslide' : ''));
      const pic = s.t === 'crate' ? `<div class="kbox">${s.k === 'bowl' ? art({ k: 'salad', tops: [] }) : art({ k: s.k })}</div>` : STATION[s.t] ? `<div class="kpic">${STATION[s.t]()}</div>` : ''; d.innerHTML = '<div class="ktop"></div>' + pic;
      G.st.set(s, { n: d, item: add(d, 'kitem'), ring: add(d, 'kring'), sig: '' });
    }
    G.ch = R.chefs.map((c, i) => { const w = i ? 'adam' : 'layla', d = add(bd, 'kchef ' + w), b = add(d, 'kbody'), front = World.person(i ? 'adam' : 'girl', save.dye[w], save.wear[w]), sd = World.person(i ? 'aside' : 'side', save.dye[w], save.wear[w]); front.classList.add('pf'); sd.classList.add('ps'); b.append(front, sd); return { n: d, b, hold: add(d, 'khold'), sig: '' }; });
    if (R.cat) { const d = add(bd, 'kcat', ''); d.append(World.petLive({ kind: 'miso' })); G.cat = { n: d, hold: add(d, 'khold'), sig: '' }; }
    if (R.L.dark) G.dark = add(bd, 'kdark'); G.hint = add(bd, 'khint', '<b></b>'); G.hint.hidden = true; G.marks = add(bd, 'kmarks');
    if (mem.duo) R.chefs.forEach((c, i) => pad(c, i)); else { const s = add(top, 'rswap'); quit.after(s); G.sw = R.chefs.map((c, i) => { const b = btn(s, '', () => choose(i)); b.setAttribute('aria-label', i ? 'Play as Adam' : 'Play as Layla'); b.append(World.person(i ? 'adam' : 'girl', save.dye[i ? 'adam' : 'layla'], save.wear[i ? 'adam' : 'layla'])); return b; }); choose(0); bd.onpointerdown = tap; }
    size(); paint(1); G.tip = add(root, 'rtip bubble'); G.tip.textContent = R.L.tip; tone(1, 0.01);
    ['3', '2', '1', 'Go!'].forEach((t, i) => setTimeout(() => { const g = G; if (!g || g.R !== R) return; big(t); tone(i < 3 ? 440 : 880, 0.22); if (i === 3) { g.on = 1; setTimeout(() => g.tip.classList.add('gone'), 3500); } }, 900 + i * 750));
    let p = performance.now(); const f = now => { raf = requestAnimationFrame(f); const dt = Math.min(0.06, (now - p) / 1000); p = now; frame(dt); }; raf = requestAnimationFrame(f);
  }
  function stop() { cancelAnimationFrame(raf); G = null; }
  function size() {
    if (!G) return; const W = innerWidth, H = innerHeight, duo = mem.duo, tall = W <= 560 && H > W, flat = !tall && H < 480, R = G.R, v = tall ? 1 : 0; let s;
    if (tall) s = Math.min((W - 104) / 7, (H - 70 - (duo ? 126 : 0)) / 13.35); else if (flat) s = Math.min((W - 2 * (duo ? 150 : 126)) / 13, (H - 14) / 7.4); else s = Math.min((W - (duo ? 2 * Math.min(170, W * 0.14) : 12)) / 13, (H - 138) / 7.45);
    G.s = s = Math.floor(Math.max(18, s)); root.classList.toggle('tall', tall); root.classList.toggle('flat', flat); root.style.setProperty('--s', s + 'px'); G.bd.style.setProperty('--s', s + 'px'); G.bd.style.width = s * (v ? 7 : 13) + 'px'; G.bd.style.height = s * (v ? 13 : 7) + 'px';
    if (G.v !== v) { G.v = v; for (const [q, o] of G.st) { o.x = undefined; const b = v ? R.grid[q.y][q.x + 1] : R.grid[q.y + 1] && R.grid[q.y + 1][q.x]; o.n.classList.toggle('front', b === null || !!q.slide); } }
  }

  addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.on && !G.pause) pause(); });
  function choose(i) { G.me = i; G.ch.forEach((c, k) => c.n.classList.toggle('me', k === i)); if (G.sw) G.sw.forEach((b, k) => b.classList.toggle('gold', k === i)); }
  function tap(e) {
    if (!G || !G.on || G.pause) return; e.preventDefault(); const r = G.bd.getBoundingClientRect(), s = G.s, fx = (e.clientX - r.left) / s, fy = (e.clientY - r.top) / s, R = G.R, m = R.cat, far = (q, k) => { const [x, y] = V(q.x, q.y); return Math.hypot(fx - x - 0.5, fy - y - k); };
    if (m && m.on && far(m, 0.4) < 0.95) { R.shoo(); return; }
    const [a, b] = V(Math.floor(fx), Math.floor(fy + 0.14)), X = Math.max(0, Math.min(12, a)), Y = Math.max(0, Math.min(6, b)), o = R.chefs[1 - G.me], s2 = R.grid[Y][X];
    if (!s2 && far(o, 0.1) < 0.72) { sfx.boing(); return choose(1 - G.me); }
    let c = R.chefs[G.me]; if (R.send(c, X, Y, !!s2)) return void tone(620, 0.04, 'sine', 0, 0, 0.08);
    if (R.send(o, X, Y, !!s2)) { choose(1 - G.me); return void tone(620, 0.04, 'sine', 0, 0, 0.08); } speak(c, 'I can’t get there!');
  }
  function pad(c, i) {
    const p = add(root, 'rpad p' + i), stick = add(p, 'rstick', '<i></i>'), knob = stick.firstChild, b = el('button', 'ract ' + (i ? 'blue' : 'gold'), 'Do it!'); p.append(b); let id = null;
    const move = e => { const r = stick.getBoundingClientRect(), m = r.width / 2, x = (e.clientX - r.left - m) / m, y = (e.clientY - r.top - m) / m, l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1; knob.style.transform = `translate(${x * k * m * 0.6}px,${y * k * m * 0.6}px)`; if (l < 0.22) c.vx = c.vy = 0; else [c.vx, c.vy] = V(x * k, y * k); };
    stick.onpointerdown = e => { e.preventDefault(); id = e.pointerId; stick.setPointerCapture(id); move(e); }; stick.onpointermove = e => { if (e.pointerId === id) move(e); };
    stick.onpointerup = stick.onpointercancel = e => { if (e.pointerId !== id) return; id = null; c.vx = c.vy = 0; knob.style.transform = ''; }; b.onpointerdown = e => { e.preventDefault(); if (G && G.on && !G.pause) G.R.act(c); };
  }
  const KEYS = { w: [0, 0, -1], a: [0, -1, 0], s: [0, 0, 1], d: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowLeft: [1, -1, 0], ArrowDown: [1, 0, 1], ArrowRight: [1, 1, 0] };
  const steer = () => { const v = [[0, 0], [0, 0]]; for (const k in G.keys) if (G.keys[k]) { const [i, x, y] = KEYS[k], c = mem.duo ? i : G.me; v[c][0] += x; v[c][1] += y; } G.R.chefs.forEach((c, i) => { [c.vx, c.vy] = V(v[i][0], v[i][1]); }); };
  addEventListener('keydown', e => { if (!G || !G.on || G.pause) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) { e.preventDefault(); G.keys[k] = 1; return steer(); } if (e.repeat) return; if (k === 'Escape') return pause(); if (k === 'Tab' && !mem.duo) { e.preventDefault(); return choose(1 - G.me); } if (k === ' ' || k === 'e') { e.preventDefault(); G.R.act(G.R.chefs[mem.duo ? 0 : G.me]); } if (k === 'Enter') { e.preventDefault(); G.R.act(G.R.chefs[mem.duo ? 1 : G.me]); } });
  addEventListener('keyup', e => { if (!G) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) { G.keys[k] = 0; steer(); } });

  /* ---------- drawing a moment ---------- */
  const sig = q => q ? q.k + (q.cut ? 'c' : '') + (q.cook === 1 ? 'b' : '') + (q.tops ? q.tops.join() : '') : '';
  const put = (o, q, box) => { const g = sig(q); if (g === o.sig) return; o.sig = g; box.innerHTML = q ? art(q) : ''; if (q) { box.classList.remove('land'); void box.offsetWidth; box.classList.add('land'); } };
  const ring = (n, p, c) => { const v = p > 0 ? Math.round(p * 50) * 2 : 0, k = v + c; if (n.k === k) return; n.k = k; n.style.display = v ? 'block' : 'none'; if (v) n.style.background = `conic-gradient(${c} ${v}%,#fff ${v}%)`; };
  function paint() {
    const { R, s } = G, at = (n, q) => { const [x, y] = V(q.x, q.y); n.style.transform = `translate3d(${(x * s).toFixed(1)}px,${(y * s).toFixed(1)}px,0)`; return y; };
    for (const [q, o] of G.st) {
      if (o.x !== q.x || o.s !== s) { if (o.x !== undefined && o.x !== q.x) { o.n.classList.add('sliding'); setTimeout(() => o.n.classList.remove('sliding'), 700); } o.x = q.x; o.s = s; o.n.style.zIndex = at(o.n, q) * 10 + 1; }
      put(o, q.item, o.item); const oven = q.t === 'O' && q.item, late = oven && q.cook > K.BAKE + K.WARN * R.slow;
      ring(o.ring, oven && q.cook < K.BAKE ? q.cook / K.BAKE : q.item && q.item.p ? q.item.p : 0, oven ? '#ff9a3c' : '#3ddc97');
      const w = q.fire ? 'burning' : late ? 'late' : oven ? q.cook >= K.BAKE ? 'ready' : 'hot' : q.gone ? 'taken' : ''; if (w !== o.w) { if (o.w) o.n.classList.remove(o.w); if (w) o.n.classList.add(w); if (q.fire) { o.f = add(o.n, 'kfire', FIRE); } else if (o.f) { o.f.remove(); o.f = null; } o.w = w; }
    }
    R.chefs.forEach((c, i) => { const o = G.ch[i]; o.n.style.zIndex = Math.round(at(o.n, c) * 10) + 6; const m = c.moving ? 'go' : c.work ? c.work.k : ''; if (m !== o.m) { o.n.classList.remove('go', 'chop', 'spray'); if (m) o.n.classList.add(m); o.m = m; } const dir = G.v ? Math.sign(c.fy) || o.d || 1 : c.dir; if (o.d !== dir) { o.d = dir; o.b.lastChild.style.transform = dir < 0 ? 'scaleX(-1)' : ''; } put(o, c.hold, o.hold); });
    if (G.cat) { const m = R.cat, o = G.cat; o.n.style.display = m.on ? '' : 'none'; if (m.on) { o.n.style.zIndex = Math.round(at(o.n, m) * 10) + 7; o.n.classList.toggle('go', m.on !== 2); o.n.classList.toggle('sniff', m.on === 2); put(o, m.item, o.hold); } }
    if (G.dark) { G.dark.classList.toggle('on', !!R.dark); if (R.dark) { const g = R.chefs.map(c => V(c.x, c.y)).map(([x, y]) => `radial-gradient(circle at ${((x + 0.5) * s).toFixed()}px ${(y * s).toFixed()}px,#0000 ${1.5 * s | 0}px,#000 ${2.7 * s | 0}px)`).join(); G.dark.style.webkitMaskImage = G.dark.style.maskImage = g; } }
    G.bd.classList.toggle('quake', !!R.shake);
    const L = R.L.endless ? '♥'.repeat(Math.max(0, 3 - R.missed)) || '…' : Math.floor(Math.max(0, R.left) / 60) + ':' + String(Math.floor(Math.max(0, R.left)) % 60).padStart(2, '0'), [t, sc, cb] = G.side.children; if (t.textContent !== L) t.textContent = L; t.classList.toggle('hurry', !R.L.endless && R.left < 20); if (sc.textContent !== '' + R.score) sc.textContent = R.score; const cc = R.combo > 1 ? 'Combo ×' + R.combo : ''; if (cb.textContent !== cc) cb.textContent = cc;
    for (const [id, o] of G.tk) if (!R.orders.some(q => q.id === id)) { o.n.classList.add(o.ok ? 'yay' : 'boo'); setTimeout(() => o.n.remove(), 380); G.tk.delete(id); }
    for (const q of R.orders) { let o = G.tk.get(q.id); if (!o) { const n = add(G.tickets, 'ticket', `<div class="tmain">${art({ k: q.k, tops: q.tops, cook: 1 })}</div><div class="tneed">${q.tops.map(food).join('')}</div><i class="tbar"><b></b></i>`); o = { n, bar: n.querySelector('b') }; G.tk.set(q.id, o); } const v = Math.round(q.left / q.wait * 100); if (v !== o.v) { o.v = v; o.bar.style.width = v + '%'; o.bar.style.background = v > 50 ? '#3ddc97' : v > 25 ? '#ffc933' : '#ff4d5e'; o.n.classList.toggle('cross', v <= 25); } }
    if (!mem.duo) { const q = R.chefs[G.me], L2 = [q.goal, ...q.queue.map(j => j.s)].filter(Boolean), k = L2.map(v => v.x + '.' + v.y).join() + s + G.v; if (k !== G.mk) { G.mk = k; G.marks.innerHTML = L2.map(v => V(v.x, v.y)).map(([x, y], i) => `<b style="left:${(x + 0.5) * s}px;top:${(y - 0.1) * s}px">${i + 1}</b>`).join(''); } }
    else R.chefs.forEach((c, i) => { const f = R.front(c), o = G.ch[i]; if (o.f !== f) { if (o.f) G.st.get(o.f).n.classList.remove('f' + i); if (f) G.st.get(f).n.classList.add('f' + i); o.f = f; } });
    if (!G.hintSeen) hint();
  }
  // first shift only: always point at the next thing to do
  function hint() {
    const { R, s } = G; if (R.served) { G.hintSeen = 1; G.hint.hidden = true; return; } const o = R.orders[0]; if (!o) return; const S = R.st, find = f => S.find(f), hold = R.chefs.map(c => c.hold).find(Boolean), all = [...S.map(q => q.item), ...R.chefs.map(c => c.hold)], pz = all.find(q => q && q.k === 'pizza'), oven = find(q => q.t === 'O' && q.item), need = o.tops.find(t => !(pz && pz.tops.includes(t)));
    let t, w; const cut = all.find(q => q && q.cut && o.tops.includes(q.k)), bd = find(q => q.t === 'B' && !q.item), raw = hold && R.raw(hold);
    if (S.some(q => q.fire)) { t = hold && hold.k === 'ext' ? find(q => q.fire) : find(q => q.t === 'E'); w = 'Fire! Put it out!'; } else if (R.chefs.some(c => c.work)) { G.hint.hidden = true; return; }
    else if (hold && hold.cook === 1) { t = find(q => q.t === 'S'); w = 'Serve it!'; } else if (oven) { if (oven.cook < K.BAKE) { t = oven; w = 'Baking…'; } else { t = oven; w = 'Take it out!'; } }
    else if (raw) { t = bd || find(q => q.t === 'B'); w = hold.k === 'dough' ? 'Roll it here' : 'Chop it here'; } else if (find(q => q.t === 'B' && R.raw(q.item))) { t = find(q => q.t === 'B' && R.raw(q.item)); w = 'Keep chopping'; }
    else if (!pz) { t = find(q => q.k === 'dough'); w = 'Take some dough'; } else if (!need) { t = pz === hold ? find(q => q.t === 'O' && !q.item) : find(q => q.item === pz); w = pz === hold ? 'Into the oven!' : 'Pick up the pizza'; }
    else if (cut) { t = cut === hold ? find(q => q.item === pz) : find(q => q.item === cut) || find(q => q.t === '#' && !q.item); w = cut === hold ? 'Put it on the pizza' : 'Pick it up'; if (!t) t = find(q => q.item === cut); } else { t = find(q => q.k === need); w = 'Now get ' + (need === 'cheese' ? 'some cheese' : 'a ' + need); }
    if (!t) { G.hint.hidden = true; return; } const [tx, ty] = V(t.x, t.y), k = tx + ',' + ty + w + s; if (k !== G.hk) { G.hk = k; G.hint.hidden = false; const b = G.hint.firstChild; b.textContent = w; const half = b.offsetWidth / 2, c = (tx + 0.5) * s, x = Math.max(half - 5, Math.min((G.v ? 7 : 13) * s - half + 5, c)); G.hint.style.left = x + 'px'; b.style.setProperty('--a', Math.max(16 - half, Math.min(half - 16, c - x)) + 'px'); G.hint.style.top = (ty < 1 ? ty + 1.02 : ty - 0.25) * s + 'px'; G.hint.classList.toggle('below', ty < 1); } G.hint.hidden = false;
  }
  function big(t) { const b = add(root, 'rbig', ''); b.textContent = t; setTimeout(() => b.remove(), 800); }
  function speak(c, t) { const o = G.ch[c.i]; G.bd.querySelectorAll('.ksay').forEach(q => q.remove()); const b = add(o.n, 'ksay'); const p = el('p', 'bubble', t); b.append(p); const x = (V(c.x, c.y)[0] + 0.5) * G.s, h = p.offsetWidth / 2; b.style.marginLeft = Math.max(h - 6, Math.min((G.v ? 7 : 13) * G.s + 6 - h, x)) - x + 'px'; setTimeout(() => b.remove(), 1700); sfx.bump(); }
  function pop(x, y, t, c) { [x, y] = V(x, y); x = Math.max(0.5, Math.min((G.v ? 7 : 13) - 1.6, x)); const b = add(G.bd, 'kpop ' + (c || '')); b.append(el('b', '', t)); b.style.left = (x + 0.5) * G.s + 'px'; b.style.top = y * G.s + 'px'; setTimeout(() => b.remove(), 1100); }
  function puff(x, y, col, n = 7) { [x, y] = V(x, y); for (let i = 0; i < n; i++) { const p = add(G.bd, 'kbit'); p.style.cssText = `left:${(x + 0.5) * G.s}px;top:${(y + 0.25) * G.s}px;background:${col}`; const a = Math.random() * 6.3, d = G.s * (0.4 + Math.random() * 0.6); p.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - G.s * 0.4}px) scale(.3)`, opacity: 0 }], 480).onfinish = () => p.remove(); } }
  function hear(e) {
    const v = e.v; switch (e.k) {
      case 'take': tone(520, 0.06, 'triangle', 700); break; case 'drop': tone(300, 0.07, 'triangle', 200); break; case 'chop': tone(900 + Math.random() * 200, 0.035, 'square', 300, 0, 0.07); puff(e.x, e.y, '#fff3c9', 2); break;
      case 'done': tone(880, 0.12, 'triangle', 1200); puff(e.x, e.y, '#ffe27a', 8); break; case 'mix': sfx.pop(); puff(e.x, e.y, '#ffb35c'); break; case 'bake': tone(160, 0.35, 'sine', 90, 0, 0.25); break;
      case 'ding': [1319, 1760].forEach((f, i) => tone(f, 0.3, 'triangle', 0, i * 0.12)); pop(e.x, e.y, 'Ding!'); break; case 'ding2': sfx.star(); puff(e.x, e.y, '#ffc933'); break; case 'warn': [0, 0.18, 0.36].forEach(t => tone(740, 0.1, 'square', 0, t, 0.08)); pop(e.x, e.y, 'Burning!', 'bad'); break;
      case 'fire': tone(120, 0.8, 'sawtooth', 60, 0, 0.12); pop(e.x, e.y, 'FIRE!', 'bad'); break; case 'spray': tone(2400, 1.1, 'sawtooth', 1800, 0, 0.02); break; case 'out': sfx.star(); pop(e.x, e.y, 'Phew!'); puff(e.x, e.y, '#fff', 14); break; case 'bin': tone(240, 0.15, 'sine', 90); puff(e.x, e.y, '#9aa'); break;
      case 'serve': { const o = G.tk.get(v.o.id); if (o) o.ok = 1; [784, 988, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0, i * 0.07)); pop(e.x, e.y, '+' + v.pts); puff(e.x, e.y, '#ffc933', 16); G.ch.forEach(c => { c.n.classList.remove('cheer'); void c.n.offsetWidth; c.n.classList.add('cheer'); }); if (v.combo > 2) big('Combo ×' + v.combo + '!'); break; }
      case 'order': tone(990, 0.09, 'square', 0, 0, 0.04); break; case 'miss': tone(300, 0.5, 'sawtooth', 110, 0, 0.09); G.tickets.classList.remove('sad'); void G.tickets.offsetWidth; G.tickets.classList.add('sad'); break;
      case 'cat': sfx.meow(); pop(e.x, e.y, 'Candy!!'); break; case 'steal': tone(500, 0.3, 'sine', 1100); pop(e.x, e.y, 'Mine!'); break; case 'shoo': sfx.meow(); puff(e.x, e.y, '#ffb35c', 10); pop(e.x, e.y, 'Shoo!'); break;
      case 'slide': tone(90, 0.7, 'sawtooth', 60, 0, 0.12); break; case 'dark': tone(400, 0.5, 'sine', 60); big('Lights out!'); break; case 'light': sfx.key(); break; case 'nope': { const c = G.R.chefs.reduce((a, b) => Math.hypot(a.x - e.x, a.y - e.y) <= Math.hypot(b.x - e.x, b.y - e.y) ? a : b); speak(c, v); break; } case 'over': end();
    }
  }
  const TUNE = [262, 0, 392, 330, 0, 392, 440, 392, 294, 0, 440, 349, 0, 440, 494, 440], BASS = [131, 131, 147, 147, 175, 175, 196, 196];
  function music(dt) { const R = G.R, fast = R.L.endless ? Math.min(1.35, 1 + R.t / 500) : R.left < 30 ? 1.35 : 1; G.fast = fast; if (window.Music) return; G.beat -= dt * fast; if (G.beat > 0) return; G.beat += 0.21; const i = G.step++, n = TUNE[i % 16]; if (n) tone(n * (i % 64 > 31 ? 1.335 : 1), 0.12, 'triangle', 0, 0, 0.035); if (i % 2 === 0) tone(BASS[(i >> 2) % 8], 0.16, 'sine', 0, 0, 0.08); }
  function frame(dt) {
    if (!G || G.pause) return; const R = G.R; if (G.on) { for (let t = dt; t > 0; t -= 0.034) R.step(Math.min(t, 0.034)); music(dt); } const L = R.ev.splice(0); for (const e of L) { hear(e); if (!G) return; } if (G) paint();
  }

  /* ---------- screens around it ---------- */
  function card(title) { const old = root.querySelector('.rcard'); if (old) old.remove(); const c = add(root, 'rcard'), b = add(c, 'rin'); if (title) b.append(el('h2', '', title)); return b; }
  function pause() { if (!G || !G.on || G.pause) return; G.pause = 1; G.keys = {}; G.R.chefs.forEach(c => c.vx = c.vy = 0); const g = G, b = card('Paused'), r = add(b, 'row'); btn(r, 'Keep cooking', () => { b.parentNode.remove(); g.pause = 0; }, 'gold'); btn(r, 'How to play', () => Guide.open(mem.duo ? 'rushduo' : 'rush')); btn(r, 'Start again', () => play(g.n)); btn(r, 'Leave', menu); }
  function end() {
    const { R, n } = G, s = R.stars(), was = mem.stars[n] || 0, best = R.score > (mem.best[n] || 0), fresh = Math.max(0, s - was), locked = K.SETS.map((_, i) => open(i)); G.on = 0; G.pause = 1; if (best) mem.best[n] = R.score; mem.stars[n] = Math.max(was, s); keep(); if (s) { Quest.hit('pizza'); } const news = K.SETS.map((_, i) => i).filter(i => open(i) && !locked[i]);
    const coins = Math.min(R.L.endless ? 40 : 25, Math.round(R.score / 25)) + fresh * 10; big(R.L.endless ? 'Closed!' : 'Time’s up!'); tone(660, 0.5, 'triangle', 330);
    const g = G; setTimeout(() => {
      if (G !== g) return; const b = card(R.L.endless ? 'The kitchen is closed!' : s === 3 ? 'Incredible!' : s ? 'Good shift!' : 'So close!'); add(b, 'stars rstars', starRow(s)); b.append(el('p', 'rbigscore', R.score + ' points')); b.append(el('p', '', `${R.served} served, ${R.missed} walked out` + (best && R.score ? '. That is your best ever!' : `. Your best is ${mem.best[n] || 0}.`)));
      const nx = K.STARS[n].find(v => R.score < v); if (nx) b.append(el('p', '', `${nx} points for ${s ? 'the next' : 'a'} star.`)); if (news.length) b.append(el('p', 'levelup', 'New kitchen open!')); if (!s && !mem.calm) b.append(el('p', '', 'Calm mode gives you more time, if you like.'));
      const farm = s && mem.farm && window.Town ? Town.fresh() : 0; if (farm) b.append(el('p', '', `Fresh from your farm: +${farm * 3} coins!`)); if (coins) World.money(coins + farm * 3, 'chef’s wages'); if (s) { sfx.win(); confetti(); } const r = add(b, 'row'); if (n < N - 1 && open(n + 1)) btn(r, 'Next kitchen', () => play(n + 1), 'gold'); btn(r, 'Play again', () => play(n), n < N - 1 && open(n + 1) ? '' : 'gold'); btn(r, 'All kitchens', menu);
    }, 1100);
  }
  function menu() {
    stop(); $('home').hidden = true; root.hidden = false; root.textContent = ''; root.className = 'rmenu'; const h = add(root, 'rhead'), x = btn(h, '‹', leave, 'round'); x.setAttribute('aria-label', 'Leave the kitchen'); h.append(el('h2', '', 'Kitchen Rush')); Guide.button(h, () => mem.duo ? 'rushduo' : 'rush'); add(h, 'chip', `<i class="star"></i><b>${mem.stars.reduce((a, v) => a + (v || 0), 0)}/${N * 3}</b>`);
    const o = add(root, 'ropts'), seg = (key, a, b) => { const g = add(o, 'seg'); [a, b].forEach((t, i) => btn(g, t, () => { mem[key] = i; keep(); menu(); }, (mem[key] || 0) === i ? 'gold' : '').setAttribute('aria-pressed', (mem[key] || 0) === i)); }; seg('duo', 'One player', 'Two players'); seg('calm', 'Rush', 'Calm'); if (window.Town && Town.freshN()) seg('farm', 'Shop food', 'Food from my farm');
    if (mem.farm && window.Town && Town.freshN()) root.append(el('p', 'rnote', 'Every good shift uses up to 5 things from your barn, and customers pay 3 extra coins for each.'));
    root.append(el('p', 'rnote', mem.duo ? 'Make the pizzas on the order cards. Layla uses the left stick, Adam uses the right one. Sit side by side!' : 'Make the pizzas on the order cards. You are both chefs: tap where a chef should go, and tap the other chef to swap.'));
    const g = add(root, 'rgrid'); K.SETS.forEach((L, i) => { const ok = open(i), b = btn(g, '', () => ok ? Guide.first(mem.duo ? 'rushduo' : 'rush', () => play(i)) : World.toast(i === N - 1 ? 'Get a star in The cat burglar to open this one!' : 'Get a star in the kitchen before this one first!'), 'rlev' + (ok ? '' : ' off')); b.innerHTML = `<i class="rmap" style="background:linear-gradient(${FLOOR[i]})">${L.map.map(r => [...r].map(c => `<u class="${c === '.' || c === '1' || c === '2' ? '' : 'q' + (c === '#' || c === 'w' ? 'w' : c)}"></u>`).join('')).join('')}</i><b>${L.endless ? '' : i + 1 + '. '}${L.name}</b><span>${ok ? starRow(mem.stars[i] || 0) + (mem.best[i] ? `<em>${mem.best[i]}</em>` : '') : 'Locked'}</span>`; });
  }
  function leave() { stop(); root.hidden = true; root.textContent = ''; YW.show('home'); }
  return { menu, play, leave, game: () => G, on: () => !!G, fast: () => (G && G.fast) || 1 };
})();
