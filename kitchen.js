// Kitchen Rush rules only: no drawing and no page access, so a robot can play it too.
// Everything lives inside one function, so no name here can clash with the notebook's physics.
window.Kitchen = (() => {
  const CRATE = { D: 'dough', T: 'tomato', C: 'cheese', M: 'mushroom', F: 'fish', H: 'chili', K: 'carrot', U: 'bowl' };
  // # counter, B board, O oven, S serving window, X bin, E extinguisher, w a counter that slides, letters above are crates
  const SETS = [
    { name: 'Opening night', tip: 'Roll the dough, chop the toppings, bake, and serve before the customers get cross!', time: 150, gap: 21, wait: 80, menu: [['pizza', 'TC', 1, 2]],
      map: ['#D#T#C#O#O#E#', '#...........#', '#...........S', '#..#B#B##...S', '#...........#', '#..1.....2..X', '#############'] },
    { name: 'The long counter', tip: 'A counter splits the kitchen. Put things on it so your partner can take them!', time: 160, gap: 23, wait: 85, menu: [['pizza', 'TCM', 1, 2]],
      map: ['#D#T#C#O#O#E#', '#.....#.....#', '#.....#.....S', 'B..1..#..2..S', 'B.....#.....X', '#.....#.....#', '####M########'] },
    { name: 'Salad days', tip: 'Salads need a bowl and no oven. Chop, mix, serve!', time: 160, gap: 18, wait: 75, menu: [['pizza', 'TCM', 1, 2], ['salad', 'TKM', 2, 2]],
      map: ['#D#T#C#O#O#E#', '#...........#', '#..#B##B#...S', 'U...........S', 'U..##....##.X', '#..1.....2..#', '#K##M###K####'] },
    { name: 'The cat burglar', tip: 'Candy steals food that is left on the counters. Tap him to chase him away!', time: 170, gap: 20, wait: 88, cat: 1, menu: [['pizza', 'TCM', 2, 3]],
      map: ['#DT#CM#O##OE#', '#...........#', '#.##.....##.S', '#.B.......B.S', '#.##.....##.X', '#...1...2...#', '#############'] },
    { name: 'The rocking boat', tip: 'The sea moves the middle counter. Watch out when it starts to shake!', time: 180, gap: 21, wait: 90, slide: [8, 4, 19], menu: [['pizza', 'TCM', 1, 3]],
      map: ['#D#T#C#O#O#E#', '#...w.......#', '#...w.......S', '#.1.w....2..S', '#...w.......X', '#...w.......#', '#B#B#M#B#####'] },
    { name: 'Lights out', tip: 'The power keeps going off. Remember where everything is!', time: 180, gap: 16, wait: 70, dark: 1, menu: [['pizza', 'TCM', 1, 3], ['salad', 'TKM', 2, 3]],
      map: ['#D#T#C#M#K#E#', '#...........#', 'O..#B#.#B#..S', 'O...........S', '#..##...##..U', '#..1.....2..X', '#############'] },
    { name: 'Fish market', tip: 'Two kitchens, one wall, and a cat who LOVES fish.', time: 190, gap: 21, wait: 100, cat: 1, menu: [['pizza', 'TFHC', 2, 3], ['salad', 'TFM', 2, 2]],
      map: ['#D#T#F#H#C#E#', '#..1........#', '#...........X', '##B###B######', '#...........S', '#...2.......S', '#O##O##M#U#O#'] },
    { name: 'The famous critic', tip: 'Everything at once. The critic is watching. No pressure!', time: 200, gap: 19, wait: 95, cat: 1, dark: 1, slide: [8, 4, 24], menu: [['pizza', 'TCMF', 2, 3], ['salad', 'TKM', 2, 3]],
      map: ['#D#T#C#M#F#E#', '#...w.......#', 'B...w.......S', '#.1.w....2..S', 'U...w.......X', '#...w.......#', '#K#O#B#O#B###'] },
    { name: 'The never-ending rush', tip: 'Three unhappy customers and the kitchen closes. How long can you last?', endless: 1, time: 9999, gap: 22, wait: 85, cat: 1, menu: [['pizza', 'TCMFH', 1, 3], ['salad', 'TKM', 2, 3]],
      map: ['#D#T#C#M#F#E#', 'O...........#', 'O..#B#.#B#..S', '#...........S', 'U..#B#.#H#..X', '#..1.....2..#', '##K##########'] }
  ];
  const STARS = [[120, 300, 500], [100, 240, 420], [150, 350, 560], [80, 230, 420], [90, 260, 440], [160, 380, 640], [45, 230, 440], [80, 260, 460], [200, 650, 1400]];
  const CHOP = 1.9, BAKE = 8, WARN = 5, BURN = 9, SPEED = 4.3;
  const isDish = q => q && (q.k === 'pizza' || q.k === 'salad'), ripe = q => q && (q.k === 'pizza' ? q.cook === 1 : q.k === 'salad' && q.tops.length > 0);
  const same = (a, b) => a.length === b.length && a.every(v => b.includes(v));

  class Shift {
    constructor(n, opt = {}) {
      const L = this.L = SETS[n]; this.n = n; this.slow = opt.easy ? 1.6 : 1; this.t = 0; this.left = L.time; this.score = 0; this.combo = 1; this.missed = 0; this.served = 0; this.orders = []; this.ev = []; this.over = false; this.nextOrder = 0; this.ver = 0; this.id = 1; this.dark = 0; this.shake = 0;
      this.st = []; this.grid = L.map.map((row, y) => [...row].map((c, x) => { if (c === '.') return null; if (c === '1' || c === '2') return null; const s = { x, y, t: c === 'w' ? '#' : CRATE[c] ? 'crate' : c, k: CRATE[c], item: null, cook: 0, fire: 0, slide: c === 'w' }; this.st.push(s); return s; }));
      const at = c => { for (let y = 0; y < 7; y++) { const x = L.map[y].indexOf(c); if (x >= 0) return [x, y]; } };
      this.chefs = ['1', '2'].map((c, i) => { const [x, y] = at(c); return { i, x, y, hold: null, dir: i ? -1 : 1, fx: 0, fy: -1, path: [], goal: null, queue: [], work: null, vx: 0, vy: 0, moving: false }; });
      this.cat = L.cat ? { on: 0, t: 14, x: 1, y: 1, path: [], item: null } : null; if (L.slide) { this.slideAt = L.slide[2]; this.wall = 4; } if (L.dark) this.darkAt = 22;
    }
    say(k, x, y, v) { this.ev.push({ k, x, y, v }); }
    floor(x, y) { return y >= 0 && y < 7 && x >= 0 && x < 13 && this.grid[y][x] === null; }
    cell(c) { let x = Math.round(c.x), y = Math.round(c.y); if (this.floor(x, y)) return [x, y]; let best = null, d = 99; for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) if (this.floor(i, j)) { const e = Math.hypot(i - c.x, j - c.y); if (e < d) { d = e; best = [i, j]; } } return best; }
    // shortest walk to a floor tile, or to a tile next to a station
    route(c, X, Y) {
      const [sx, sy] = this.cell(c), key = (x, y) => y * 13 + x, from = { [key(sx, sy)]: -1 }, q = [[sx, sy]], goalFloor = this.floor(X, Y);
      const done = (x, y) => goalFloor ? x === X && y === Y : Math.abs(x - X) + Math.abs(y - Y) === 1;
      for (let h = 0; h < q.length; h++) {
        const [x, y] = q[h]; if (done(x, y)) { const p = []; let k = key(x, y); while (k !== -1) { p.unshift([k % 13, k / 13 | 0]); k = from[k]; } p.shift(); return p; }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = x + a, j = y + b; if (!this.floor(i, j) || from[key(i, j)] !== undefined || (a && b && (!this.floor(x + a, y) || !this.floor(x, y + b)))) continue; from[key(i, j)] = key(x, y); q.push([i, j]); }
      }
      return null;
    }
    // tap play: send a chef somewhere. Returns the chef who went, or null.
    send(c, X, Y, add) {
      const s = this.grid[Y] && this.grid[Y][X]; if (add && (c.goal || c.path.length) && c.queue.length < 3) { c.queue.push(s ? { s } : { x: X, y: Y }); return c; }
      const p = this.route(c, X, Y); if (!p) return null; c.queue.length = 0; c.work = null; c.path = p; c.goal = s || null; c.pv = this.ver; return c;
    }
    follow(c) { const j = c.queue.shift(); if (!j) return; const X = j.s ? j.s.x : j.x, Y = j.s ? j.s.y : j.y, rest = c.queue.slice(); if (this.send(c, X, Y)) c.queue = rest; }
    act(c) { const s = this.front(c); if (s) this.use(c, s); }
    front(c) { const x = Math.round(c.x + c.fx * 0.75), y = Math.round(c.y + c.fy * 0.75); return (this.grid[y] && this.grid[y][x]) || null; }
    nope(c, why) { this.say('nope', c.x, c.y, why); }
    use(c, s) {
      const h = c.hold, it = s.item, ok = k => this.say(k, s.x, s.y); c.work = null; c.fx = Math.sign(s.x - Math.round(c.x)); c.fy = c.fx ? 0 : Math.sign(s.y - Math.round(c.y)); if (c.fx) c.dir = c.fx;
      if (s.t === 'crate') { if (!h) { c.hold = s.k === 'bowl' ? { k: 'salad', tops: [], id: this.id++ } : { k: s.k, id: this.id++ }; return ok('take'); } if (h.k === s.k && !h.cut) { c.hold = null; return ok('drop'); } if (s.k === 'bowl' && h.k === 'salad' && !h.tops.length) { c.hold = null; return ok('drop'); } return this.nope(c, 'My hands are full!'); }
      if (s.t === 'X') { if (!h) return; if (h.k === 'ext') return this.nope(c, 'We need this!'); c.hold = null; return ok('bin'); }
      if (s.t === 'E') { if (!h) { if (s.gone) return; s.gone = 1; c.hold = { k: 'ext', id: this.id++ }; return ok('take'); } if (h.k === 'ext') { c.hold = null; s.gone = 0; return ok('drop'); } return this.nope(c, 'My hands are full!'); }
      if (s.fire) { if (h && h.k === 'ext') { c.work = { s, k: 'spray', t: 0, need: 1.3 }; return ok('spray'); } return this.nope(c, 'FIRE! Get the extinguisher!'); }
      if (s.t === 'S') return this.serve(c, s);
      if (s.t === 'O') {
        if (h) { if (it) { if (h.k === 'pizza') return this.nope(c, 'This oven is full!'); return this.nope(c, 'That does not go in there!'); } if (h.k !== 'pizza') return this.nope(c, h.k === 'salad' ? 'Salads are cold!' : 'Only pizzas go in the oven!'); if (h.cook) return this.nope(c, 'It is baked already!'); if (!h.tops.length) return this.nope(c, 'It needs a topping first!'); s.item = h; s.cook = 0; s.warned = 0; c.hold = null; return ok('bake'); }
        if (!it) return; if (s.cook < BAKE) return this.nope(c, 'Not ready yet!'); it.cook = 1; c.hold = it; s.item = null; return ok('ding2');
      }
      // counters and chopping boards
      if (h && it) { if (this.mix(h, it)) { s.item = null; return ok('mix'); } if (this.mix(it, h)) { c.hold = null; return ok('mix'); } if (s.t === '#') { s.item = h; c.hold = it; return ok('take'); } return this.nope(c, 'There is something there already!'); }
      if (h) { s.item = h; c.hold = null; ok('drop'); if (s.t === 'B' && this.raw(h)) this.chop(c, s); return; }
      if (it) { if (s.t === 'B' && this.raw(it)) return this.chop(c, s); c.hold = it; s.item = null; return ok('take'); }
    }
    raw(q) { return !!q && !q.cut && !isDish(q) && q.k !== 'ext'; }
    chop(c, s) { c.work = { s, k: 'chop', t: 0, need: CHOP }; }
    mix(dish, x) { if (!isDish(dish) || !x || !x.cut || dish.cook || dish.tops.includes(x.k) || dish.tops.length > 3 || (dish.k === 'salad' && x.k === 'cheese')) return false; dish.tops.push(x.k); return true; }
    serve(c, s) {
      const h = c.hold; if (!h) return; if (!ripe(h)) return this.nope(c, h.k === 'pizza' && h.tops.length ? 'It needs the oven first!' : 'That is not a meal yet!');
      const i = this.orders.findIndex(o => o.k === h.k && same(o.tops, h.tops)); if (i < 0) return this.nope(c, 'Nobody ordered this!');
      const o = this.orders.splice(i, 1)[0], first = i === 0, tip = Math.round(o.left / o.wait * 12) * this.combo, pts = 16 + h.tops.length * 6 + tip; this.score += pts; this.served++; this.combo = first ? Math.min(4, this.combo + 1) : 1; c.hold = null; this.say('serve', s.x, s.y, { pts, o, combo: this.combo }); if (this.orders.length < 2) this.nextOrder = Math.min(this.nextOrder, 2.5);
    }
    newOrder() {
      const L = this.L, hard = L.endless ? Math.min(1, this.t / 240) : 1, m = L.menu[L.menu.length > 1 && Math.random() < 0.42 ? 1 : 0], pool = [...m[1]].sort(() => Math.random() - 0.5), top = L.endless ? m[2] + Math.round((m[3] - m[2]) * hard) : m[3], n = m[2] + Math.floor(Math.random() * (top - m[2] + 1));
      const wait = L.wait * this.slow * (L.endless ? Math.max(0.32, 1 - this.t / 700) : 1); const o = { id: this.id++, k: m[0], tops: pool.slice(0, n).map(q => CRATE[q]), wait, left: wait }; this.orders.push(o); this.say('order', 0, 0, o);
    }
    step(dt) {
      if (this.over) return; this.t += dt; if (!this.L.endless) this.left -= dt;
      this.nextOrder -= dt; if (this.nextOrder <= 0 && this.orders.length < 5) { this.newOrder(); this.nextOrder = this.L.gap * this.slow ** 0.5 * (this.t < 3 ? 0.35 : 1) * (this.L.endless ? Math.max(0.25, 1 - this.t / 520) : 1); }
      for (const o of [...this.orders]) { o.left -= dt; if (o.left <= 0) { this.orders.splice(this.orders.indexOf(o), 1); this.missed++; this.combo = 1; this.score = Math.max(0, this.score - 10); this.say('miss', 0, 0, o); } }
      for (const s of this.st) if (s.t === 'O' && s.item) { const b = s.cook; s.cook += dt; if (b < BAKE && s.cook >= BAKE) this.say('ding', s.x, s.y); if (s.cook > BAKE + WARN * this.slow && !s.warned) { s.warned = 1; this.say('warn', s.x, s.y); } if (s.cook > BAKE + BURN * this.slow) { s.item = null; s.fire = 1; s.cook = 0; this.say('fire', s.x, s.y); } }
      for (const c of this.chefs) this.chef(c, dt);
      if (this.cat) this.paws(this.cat, dt);
      if (this.L.slide) { this.slideAt -= dt; this.shake = this.slideAt < 2.5 ? 1 : 0; if (this.slideAt <= 0) this.slide(); }
      if (this.L.dark) { this.darkAt -= dt; if (this.darkAt <= 0) { this.dark = this.dark ? 0 : 1; this.darkAt = this.dark ? 9 : 24; this.say(this.dark ? 'dark' : 'light', 6, 3); } }
      if (this.left <= 0 || (this.L.endless && this.missed >= 3)) { this.over = true; this.say('over', 0, 0); }
    }
    chef(c, dt) {
      if (c.work) { const w = c.work, s = w.s; if ((w.k === 'chop' && !this.raw(s.item)) || Math.hypot(s.x - c.x, s.y - c.y) > 1.6) c.work = null; else { if (w.k === 'chop') { const q = s.item; q.p = (q.p || 0) + dt / CHOP; w.beat = (w.beat || 0) + dt; if (w.beat > 0.24) { w.beat = 0; this.say('chop', s.x, s.y); } if (q.p >= 1) { q.p = 0; if (q.k === 'dough') s.item = { k: 'pizza', tops: [], cook: 0, id: q.id }; else q.cut = 1; c.work = null; this.say('done', s.x, s.y); } } else { w.t += dt; if (w.t >= w.need) { s.fire = 0; c.work = null; this.say('out', s.x, s.y); } } } }
      if (c.vx || c.vy) { // thumb-stick play
        c.work = null; c.path = []; c.goal = null; const l = Math.hypot(c.vx, c.vy), v = SPEED * dt * Math.min(1, l), ux = c.vx / l, uy = c.vy / l, free = (x, y) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!this.floor(Math.round(x + a * 0.27), Math.round(y + b * 0.27))) return false; return true; };
        const nx = c.x + ux * v, ny = c.y + uy * v; if (free(nx, c.y)) c.x = nx; else if (Math.abs(uy) < 0.35) { const to = Math.round(c.y); if (this.floor(Math.round(c.x) + Math.sign(ux), to)) c.y += Math.sign(to - c.y) * Math.min(v, Math.abs(to - c.y)); } if (free(c.x, ny)) c.y = ny; else if (Math.abs(ux) < 0.35) { const to = Math.round(c.x); if (this.floor(to, Math.round(c.y) + Math.sign(uy))) c.x += Math.sign(to - c.x) * Math.min(v, Math.abs(to - c.x)); }
        if (Math.abs(ux) > Math.abs(uy)) { c.fx = Math.sign(ux); c.fy = 0; } else { c.fy = Math.sign(uy); c.fx = 0; } if (Math.abs(ux) > 0.25) c.dir = Math.sign(ux); c.moving = true; return;
      }
      if (c.path.length) {
        if (c.pv !== this.ver) { const g = c.goal, e = c.path[c.path.length - 1], p = g ? this.route(c, g.x, g.y) : this.floor(...e) ? this.route(c, ...e) : null; c.pv = this.ver; if (!p) { c.path = []; c.goal = null; c.queue = []; c.moving = false; return; } c.path = p; }
        let v = SPEED * dt; c.moving = true;
        while (v > 0 && c.path.length) { const [x, y] = c.path[0], dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.05) c.dir = Math.sign(dx); if (d <= v) { c.x = x; c.y = y; c.path.shift(); v -= d; } else { c.x += dx / d * v; c.y += dy / d * v; v = 0; } }
        if (c.path.length) return;
      }
      c.moving = false; if (c.goal) { const g = c.goal; c.goal = null; if (Math.abs(g.x - Math.round(c.x)) + Math.abs(g.y - Math.round(c.y)) === 1) this.use(c, g); }
      if (!c.work && c.queue.length) this.follow(c);
    }
    paws(m, dt) {
      m.t -= dt; const loose = s => s.t === '#' && s.item && s.item.k !== 'ext';
      if (!m.on) { if (m.t > 0) return; const L = this.st.filter(loose); if (!L.length) { m.t = 3; return; } const [x, y] = this.cell({ x: 1, y: this.floor(1, 1) ? 1 : 5 }); m.x = x; m.y = y; const s = L.map(q => [q, this.route(m, q.x, q.y)]).filter(q => q[1])[0]; if (!s) { m.t = 5; return; } m.goal = s[0]; m.path = s[1]; m.on = 1; this.say('cat', m.x, m.y); return; }
      if (m.on === 2) { if (!m.goal.item) return this.shoo(1); if (m.t <= 0) { m.item = m.goal.item; m.goal.item = null; m.on = 3; m.path = this.route(m, 1, 1) || this.route(m, 1, 5) || []; this.say('steal', m.x, m.y); } return this.near(m); }
      let v = (m.on === 1 ? 2.3 : 3.2) * dt; while (v > 0 && m.path.length) { const [x, y] = m.path[0], dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.05) m.dir = Math.sign(dx); if (d <= v) { m.x = x; m.y = y; m.path.shift(); v -= d; } else { m.x += dx / d * v; m.y += dy / d * v; v = 0; } }
      if (!m.path.length) { if (m.on === 1) { if (Math.abs(m.goal.x - m.x) + Math.abs(m.goal.y - m.y) > 1.2) return this.shoo(1); m.on = 2; m.t = 2.6 * this.slow; } else { m.on = 0; m.item = null; m.t = 20; this.say('gone', m.x, m.y); } } else this.near(m);
    }
    near(m) { if (this.pads && this.chefs.some(c => Math.hypot(c.x - m.x, c.y - m.y) < 0.9)) this.shoo(); }
    shoo(quiet) { const m = this.cat; if (!m || !m.on) return; if (m.item) { const [x, y] = this.cell(m), s = this.st.filter(q => q.t === '#' && !q.item).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (s) s.item = m.item; m.item = null; } m.on = 0; m.t = 17; this.say(quiet ? 'gone' : 'shoo', m.x, m.y); }
    slide() {
      const old = this.wall, to = old === 4 ? this.L.slide[0] : 4, sides = this.chefs.map(c => Math.sign(c.x - old) || (c.i ? 1 : -1)), w = this.st.filter(s => s.slide); w.forEach(s => this.grid[s.y][s.x] = null); w.forEach(s => { s.x = to; this.grid[s.y][to] = s; }); this.wall = to; this.slideAt = this.L.slide[2]; this.ver++;
      this.chefs.forEach((c, i) => { if (Math.sign(c.x - to) !== sides[i]) { c.x = to + sides[i]; c.y = Math.round(c.y); c.work = null; } }); // the counter pushes people along, so both sides always keep a cook
      for (const c of this.chefs.concat(this.cat && this.cat.on ? [this.cat] : [])) if (!this.floor(Math.round(c.x), Math.round(c.y))) { const [x, y] = this.cell(c); c.x = x; c.y = y; } if (this.cat && this.cat.on) this.shoo(1); this.say('slide', to, 3);
    }
    stars() { return STARS[this.n].filter(v => this.score >= v).length; }
  }
  return { Shift, SETS, STARS, isDish, ripe, same, BAKE, BURN, WARN };
})();
