// Pure game physics: no drawing, no page access. The page and the level checker both use it.
const W = 1024, H = 640, R = 24, GOAL = 44, DT = 1 / 240;
const INK = 0, BOING = 1, ZOOM = 2;

// A level is a plain object:
// s start, g goal, stars [[x,y]], ink budget, dare (Adam's ink), pens allowed,
// bars [[x1,y1,x2,y2]], water [[x,y,w]], wind [[x,y,w,h,ax,ay]], wet [[x,y,w,h]],
// balloons [[x,y]] bounce once, key [x,y] opens gate [[x1,y1,x2,y2]]
// door [[ax,ay],[bx,by]], lift [[x1,y1,x2,y2,dx,dy,period]]
function makeWorld(L, lines, t0) {
  const segs = [];
  for (const b of L.bars || []) segs.push([b[0], b[1], b[2], b[3], INK, 8]);
  for (const l of lines) for (let i = 2; i < l.p.length; i += 2)
    segs.push([l.p[i - 2], l.p[i - 1], l.p[i], l.p[i + 1], l.t, 6]);
  return { L, segs, t: t0 || 0, x: L.s[0], y: L.s[1], vx: 0, vy: 0, a: 0, squash: 0, got: [], calm: 0, popped: [], key: false, doorWait: 0, end: '', ev: [] };
}

function liftAt(m, t) {
  const k = (1 - Math.cos(t / m[6] * Math.PI * 2)) / 2;
  return [m[0] + m[4] * k, m[1] + m[5] * k, m[2] + m[4] * k, m[3] + m[5] * k, INK, 8];
}

function hit(w, s) {
  const dx = s[2] - s[0], dy = s[3] - s[1], len2 = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((w.x - s[0]) * dx + (w.y - s[1]) * dy) / len2));
  let nx = w.x - s[0] - k * dx, ny = w.y - s[1] - k * dy;
  const d = Math.hypot(nx, ny), reach = R + s[5];
  if (d >= reach) return;
  if (d < 0.001) { nx = 0; ny = -1; } else { nx /= d; ny /= d; }
  w.x += nx * (reach - d); w.y += ny * (reach - d);
  const vn = w.vx * nx + w.vy * ny;
  if (vn < 0) {
    if (s[4] === BOING) {
      const out = Math.max(600, -vn * 0.92);
      w.vx += (out - vn) * nx; w.vy += (out - vn) * ny;
      w.squash = 1; w.ev.push('boing');
    } else {
      const out = vn < -160 ? -vn * 0.18 : 0;
      if (vn < -260) { w.squash = 0.6; w.ev.push('bump'); }
      w.vx += (out - vn) * nx; w.vy += (out - vn) * ny;
    }
  }
  if (s[4] === ZOOM) {
    const len = Math.sqrt(len2), tx = dx / len, ty = dy / len;
    if (w.vx * tx + w.vy * ty < 820) { w.vx += tx * 2100 * DT; w.vy += ty * 2100 * DT; }
    if (Math.random() < 0.03) w.ev.push('zoom');
  }
  const spin = (w.vx * -ny + w.vy * nx) / R;
  w.a += spin * DT;
}

function step(w) {
  if (w.end) return;
  const L = w.L;
  w.t += DT;
  let ay = 900, ax = 0;
  for (const f of L.wind || [])
    if (w.x > f[0] && w.x < f[0] + f[2] && w.y > f[1] && w.y < f[1] + f[3]) { ax += f[4]; ay += f[5]; }
  w.vx += ax * DT; w.vy += ay * DT;
  const v = Math.hypot(w.vx, w.vy);
  if (v > 1100) { w.vx *= 1100 / v; w.vy *= 1100 / v; }
  w.x += w.vx * DT; w.y += w.vy * DT;
  w.squash *= 0.985;
  for (const s of w.segs) hit(w, s);
  for (const m of L.lift || []) hit(w, liftAt(m, w.t));
  if (!w.key) for (const b of L.gate || []) hit(w, [b[0], b[1], b[2], b[3], INK, 10]);
  if (L.key && !w.key && Math.hypot(w.x - L.key[0], w.y - L.key[1]) < R + 24) { w.key = true; w.ev.push('key'); }
  (L.balloons || []).forEach((b, i) => {
    if (w.popped.includes(i) || Math.hypot(w.x - b[0], w.y - b[1]) > R + 26) return;
    w.popped.push(i); w.vy = -560; w.squash = 1; w.ev.push('pop');
  });
  (L.stars || []).forEach((s, i) => {
    if (!w.got.includes(i) && Math.hypot(w.x - s[0], w.y - s[1]) < R + 22) { w.got.push(i); w.ev.push('star'); }
  });
  if (L.door) {
    w.doorWait -= DT;
    if (w.doorWait <= 0) for (let i = 0; i < 2; i++) {
      const a = L.door[i], b = L.door[1 - i];
      if (Math.hypot(w.x - a[0], w.y - a[1]) < 34) { w.x = b[0]; w.y = b[1]; w.doorWait = 0.7; w.ev.push('door'); break; }
    }
  }
  if (Math.hypot(w.x - L.g[0], w.y - L.g[1]) < GOAL + 6) { w.end = 'home'; return; }
  for (const p of L.water || [])
    if (w.x > p[0] && w.x < p[0] + p[2] && w.y > p[1] - 4) { w.end = 'splash'; return; }
  if (w.y > H + 60 || w.x < -60 || w.x > W + 60) { w.end = 'lost'; return; }
  w.calm = Math.hypot(w.vx, w.vy) < 14 ? w.calm + DT : 0;
  if (w.calm > 1.6) w.end = 'nap';
}

function inkOf(lines) {
  let n = 0;
  for (const l of lines) for (let i = 2; i < l.p.length; i += 2) n += Math.hypot(l.p[i] - l.p[i - 2], l.p[i + 1] - l.p[i - 1]);
  return n;
}
function isWet(L, x, y) {
  return (L.wet || []).some(z => x > z[0] && x < z[0] + z[2] && y > z[1] && y < z[1] + z[3]);
}
