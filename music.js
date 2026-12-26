// Music for every place. All tunes are written here and played by the browser itself: no sound files.
window.Music = (() => {
  const { $, el, save, keep, sfx, tone } = YW, MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  // key = home note, a and b = two tunes of four bars (steps of the scale, eight to a bar, 0 is just below the home note), ca and cb = their chords
  const SONG = {
    home: { n: 'Sunny Pancakes', bpm: 88, key: 60, s: MAJ, v: 'box', d: 0, a: '5 . 3 5 8 . 5 . 6 . 4 6 8 . 6 . 5 . 4 5 7 . 5 4 3 . 2 . 1 . . .', ca: [1, 4, 5, 1], b: '6 . 8 . 10 . 8 . 5 . 8 . 10 . 8 . 6 . 4 6 8 . 6 5 5 . 4 . 2 . . .', cb: [6, 1, 4, 5] },
    night: { n: 'Puff Goes to Bed', bpm: 62, key: 57, s: MAJ, v: 'box', d: 0, a: '3 . . 5 . . 8 . 7 . . 5 . . . . 6 . . 5 . . 4 . 3 . . . . . . .', ca: [1, 5, 4, 1], b: '4 . . 6 . . 8 . 5 . . 3 . . . . 2 . . 4 . . 3 . 1 . . . . . . .', cb: [4, 1, 5, 1] },
    town: { n: 'Ducks on Parade', bpm: 106, key: 55, s: MAJ, v: 'mar', d: 1, a: '1 3 5 3 6 . 5 . 4 6 8 6 5 . . . 2 4 6 4 5 . 4 . 3 5 4 2 1 . . .', ca: [1, 4, 5, 1], b: '8 . 8 7 6 . 5 . 6 . 6 5 4 . . . 5 . 5 4 3 . 1 . 2 . 3 . 4 . 5 .', cb: [6, 4, 1, 5] },
    city: { n: 'Traffic Light Twist', bpm: 116, key: 53, s: MAJ, v: 'mar', d: 2, a: '5 . 5 6 5 . 3 . 1 . 2 3 . . . . 4 . 4 5 4 . 2 . 7 . 8 9 . . 7 .', ca: [1, 1, 2, 5], b: '10 . 9 8 6 . 8 . 9 . 8 6 5 . . . 6 . 8 . 9 8 6 . 5 . 3 2 1 . . .', cb: [6, 5, 4, 1] },
    beach: { n: 'Crab Dance', bpm: 100, key: 62, s: MAJ, v: 'mar', d: 1, a: '5 . . 5 . 6 . 5 3 . . 3 . 4 . 3 2 . . 2 . 3 . 4 3 . 1 . . . . .', ca: [1, 1, 5, 1], b: '8 . . 8 . 7 . 6 6 . . 5 . . . . 4 . . 4 . 5 . 6 5 . 4 . 2 . . .', cb: [4, 1, 2, 5] },
    cook: { n: 'The Busy Spoon', bpm: 104, key: 53, s: MAJ, v: 'plk', d: 1, a: '3 4 5 . 5 . 6 5 4 5 6 . 6 . . . 2 3 4 . 4 . 5 4 3 4 5 . 1 . . .', ca: [1, 4, 5, 1], b: '8 . 7 8 6 . . . 7 . 6 7 5 . . . 6 . 5 6 4 . 5 . 3 . 2 . 1 . . .', cb: [4, 5, 4, 1] },
    game: { n: 'Ready, Steady, Noodle', bpm: 134, key: 60, s: MAJ, v: 'plk', d: 2, a: '1 1 3 1 5 . 3 . 6 6 8 6 5 . 3 . 4 4 6 4 8 . 6 . 5 . 7 . 9 . . .', ca: [1, 6, 4, 5], b: '10 . 8 . 9 . 7 . 8 . 6 . 7 . 5 . 6 . 4 . 5 . 6 . 7 . 8 . 9 . 7 .', cb: [1, 6, 4, 5] },
    rush: { n: 'Something Is Burning', bpm: 146, key: 57, s: MIN, v: 'plk', d: 2, a: '1 . 1 3 . 1 4 3 1 . 0 . 1 . . . 1 . 1 3 . 4 5 . 4 3 1 0 1 . . .', ca: [1, 7, 1, 1], b: '5 . 5 6 . 5 4 . 4 . 4 5 . 4 3 . 3 . 3 4 . 3 1 . 2 . 4 . 5 . . .', cb: [1, 4, 6, 5] },
    sneaky: { n: 'Tiptoe, Tiptoe, Candy', bpm: 92, key: 57, s: MIN, v: 'plk', d: 0, a: '1 . . 2 . . 3 . 2 . . . 0 . . . 1 . . 3 . . 5 . 4 . 3 . 2 . . .', ca: [1, 5, 1, 4], b: '6 . . 5 . . 4 . 5 . . . 3 . . . 4 . . 3 . . 2 . 1 . . . . . . .', cb: [4, 1, 5, 1] }
  };
  for (const k in SONG) for (const p of ['a', 'b']) SONG[k][p] = SONG[k][p].split(' ').map(v => v === '.' ? null : +v);
  const RADIO = ['home', 'town', 'city', 'beach', 'cook', 'game', 'night', 'sneaky'], PENTA = [0, 1, 2, 3, 5, 6, 8], STEPS = 16, VOICE = [['box', 'Music box'], ['mar', 'Wooden bars'], ['bot', 'Robot']];
  const mine = () => save.song = save.song || { n: Array(STEPS).fill(0), v: 'box' }, hasSong = () => !!save.song && save.song.n.some(v => v);
  const tuneMine = () => { const m = mine(), n = m.n.map(v => v ? PENTA[v] : null), two = [...n, ...n]; return { bpm: 104, key: 60, s: MAJ, v: m.v, d: 1, a: two, ca: [1, 6, 1, 6], b: two, cb: [4, 5, 4, 1], own: 1 }; };

  /* ---------- the little orchestra ---------- */
  let ac = null, out = null, noise = null, awake = 0, cur = null, key = '', forced = null;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function wake() { // a browser only allows sound after a touch
    try { ac = YW.audio(); if (!ac) return; if (ac.state !== 'running') ac.resume(); awake = 1; if (out) return; const c = ac.createDynamicsCompressor(); c.threshold.value = -20; out = ac.createGain(); out.gain.value = 0.9; out.connect(c).connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { out = null; }
  }
  for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (!save.mute && (!awake || !ac || ac.state !== 'running')) wake(); }, { capture: true, passive: true });
  function ping(bus, type, f, t, d, vol, soft = 0.004) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + 0.02); }
  function voice(bus, v, m, t, vol = 1) { const f = hz(m); if (v === 'box') { ping(bus, 'sine', f * 2, t, 0.9, 0.05 * vol); ping(bus, 'sine', f * 6, t, 0.25, 0.008 * vol); } else if (v === 'mar') { ping(bus, 'sine', f * 2, t, 0.34, 0.085 * vol); ping(bus, 'sine', f * 8, t, 0.06, 0.016 * vol); } else if (v === 'bot') ping(bus, 'square', f, t, 0.16, 0.022 * vol); else { ping(bus, 'triangle', f * 2, t, 0.22, 0.05 * vol); ping(bus, 'triangle', f, t, 0.16, 0.02 * vol); } }
  function shh(bus, t, d, vol, hi) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = hi ? 'highpass' : 'bandpass'; f.frequency.value = hi ? 7000 : 1900; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + d + 0.02); }
  const at = (S, n) => { const i = n - 1; return S.key + S.s[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };
  // one eighth note of a song. Form: A A B A, and the second time round the tune rests a little so it does not get boring
  function beat(P, i, t, len) {
    const S = P.S, bus = P.bus, bar = i >> 3, q = i % 8, part = (bar >> 2) % 4, round = bar >> 4, isB = part === 2, L = isB ? S.b : S.a, c = (isB ? S.cb : S.ca)[bar % 4], n = L[i % 32], rest = !S.own && round % 2 === 1 && part === 0;
    const ch = [c, c + 2, c + 4], low = c > 4 ? c - 7 : c;
    if (n !== null && n !== undefined && !rest) { voice(bus, S.v, at(S, n), t); if (part === 3) voice(bus, 'box', at(S, n + 2), t, 0.35); }
    if (rest && q % 2 === 0) voice(bus, S.v, at(S, ch[(q >> 1) % 3] + (q > 4 ? 7 : 0)), t, 0.7);
    if (q === 0) { for (const k of ch) { const m = at(S, k); ping(bus, 'sine', hz(m), t, len * 7.6, 0.017, len); } ping(bus, 'triangle', hz(at(S, low) - 12), t, len * 3.4, 0.1); }
    if (q === 4) ping(bus, 'triangle', hz(at(S, S.d ? low + 4 : low) - 12), t, len * 3, 0.075); if (S.d === 2 && (q === 3 || q === 6)) ping(bus, 'triangle', hz(at(S, low)), t, len, 0.045);
    if (S.d) { shh(bus, t, 0.05, q % 2 ? 0.008 : 0.014, 1); if (q === 0 || (S.d === 2 && q === 4)) ping(bus, 'sine', 95, t, 0.12, 0.09); if (S.d === 2 ? q === 2 || q === 6 : q === 4) shh(bus, t, 0.09, 0.035, 0); }
  }
  function stop(P, fade = 0.5) { if (!P) return; try { const g = P.bus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade); setTimeout(() => P.bus.disconnect(), fade * 1000 + 300); } catch (e) {} }
  function play(k) { stop(cur); cur = null; key = k; if (!k) return; const S = k === 'mine' ? tuneMine() : SONG[k], bus = ac.createGain(); bus.gain.setValueAtTime(0, ac.currentTime); bus.gain.linearRampToValueAtTime(S.d ? 1 : 1.7, ac.currentTime + (forced ? 0.05 : 1)); bus.connect(out); cur = { S, bus, i: 0, next: ac.currentTime + 0.12, k }; }

  /* ---------- which song belongs here? ---------- */
  function wanted() {
    if (forced) return forced; if (!out || save.mute || save.music === 0 || document.hidden) return ''; if (window.Intro && Intro.on()) return 'night';
    const seen = id => { const n = $(id); return n && !n.hidden; }, body = $('pbody');
    if ($('panel').open) { if (body.querySelector('.keys,.trick') || body.classList.contains('quiet')) return ''; if (/city mystery|Case file|A clue/.test($('ptitle').textContent)) return 'sneaky'; if (body.classList.contains('kit')) return 'cook'; }
    if (seen('tidy')) return 'home'; if (seen('arcade')) return (Play.now() || {}).k === 'clock' ? '' : 'game'; if (seen('rush')) return Rush.on() ? 'rush' : 'cook'; if (save.radio && (save.radio !== 'mine' || hasSong()) && !seen('play')) return save.radio;
    const h = new Date().getHours(), late = h > 18 || h < 6; if (seen('town')) return 'town'; if (seen('home')) { const r = World.where(); return r === 'city' ? 'city' : r === 'beach' || r === 'pool' ? 'beach' : r === 'kitchen' ? 'cook' : ['market', 'boutique', 'pets', 'pizza', 'film'].includes(r) ? 'city' : late ? 'night' : 'home'; } return late ? 'night' : 'home';
  }
  function tick() {
    const k = wanted(); if (k !== key) { if (k && !out) return; play(k); } if (!cur || !ac || ac.state !== 'running') return;
    if (cur.next < ac.currentTime) cur.next = ac.currentTime + 0.05; const fast = cur.k === 'rush' && Rush.fast ? Rush.fast() : 1;
    while (cur.next < ac.currentTime + 0.4) { const len = 30 / cur.S.bpm / fast; if (forced === 'mine') cur.S = tuneMine(); beat(cur, cur.i, cur.next, len); if (forced === 'mine' && lit) { const s = cur.i % STEPS, d = (cur.next - ac.currentTime) * 1000; setTimeout(() => lit && lit(s), d); } cur.i++; cur.next += len; }
  }
  setInterval(tick, 110); document.addEventListener('visibilitychange', () => { tick(); if (ac && awake) document.hidden ? ac.suspend() : ac.resume(); });

  /* ---------- the music panel ---------- */
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; }, box = (p, c) => { const d = el('div', c); p.append(d); return d; };
  let lit = null; const quit = () => { forced = null; lit = null; tick(); };
  function panel() {
    quit(); const b = Shops.open('Music', 'center snd'), r = box(b, 'sndrow'), sw = (t, on, fn) => { const q = btn(r, '', () => { fn(); keep(); World.hud(); tick(); panel(); }, 'sndsw' + (on ? ' on' : '')); q.append(el('b', '', t), el('i', '', on ? 'On' : 'Off')); q.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    sw('Music', save.music !== 0 && !save.mute, () => { if (save.mute) { save.mute = false; save.music = 1; } else save.music = save.music === 0 ? 1 : 0; wake(); }); sw('All sounds', !save.mute, () => { save.mute = !save.mute; if (!save.mute) wake(); });
    b.append(el('p', 'bubble', 'DJ Waffle: “This is Radio Waffle! What shall I play at home and in the town?”')); const L = box(b, 'radio'), set = (k, t) => btn(L, t, () => { save.radio = k; save.music = 1; save.mute = false; wake(); keep(); World.hud(); play(''); tick(); panel(); }, (save.radio || '') === k ? 'gold' : '');
    set('', 'A song for every place'); if (hasSong()) set('mine', '★ My own song'); for (const k of RADIO) set(k, SONG[k].n); btn(box(b, 'row'), hasSong() ? 'Change my song' : 'Make my own song!', maker, 'pinkb wide'); if (window.Family) btn(box(b, 'row'), 'For grown-ups', () => Family.gate(), 'quietb');
  }
  function maker() { // sixteen notes in two parts; every row is one note, and all notes sound good together
    const m = mine(); let part = 0; const b = Shops.open('My song', 'center snd maker'), say = el('p', 'bubble', 'Tap the squares to make a tune. Then press Play!'); b.append(say); const tabs = box(b, 'row'), g = box(b, 'notes'), cells = [];
    const hear = v => { if (!save.mute) { wake(); try { voice(out, m.v, at({ key: 60, s: MAJ }, PENTA[v]), ac.currentTime + 0.01, 1.6); } catch (e) {} } };
    const draw = () => { g.textContent = ''; cells.length = 0; tabs.textContent = ''; [0, 1].forEach(p => btn(tabs, 'Part ' + (p + 1), () => { part = p; draw(); }, part === p ? 'gold' : '')); for (let v = 6; v > 0; v--) for (let s = 0; s < 8; s++) { const i = part * 8 + s, c = el('button', m.n[i] === v ? 'on' : ''); c.style.setProperty('--h', v * 52); c.setAttribute('aria-label', `Step ${i + 1}, note ${v}`); c.dataset.s = i; c.onclick = () => { m.n[i] = m.n[i] === v ? 0 : v; keep(); if (m.n[i]) hear(v); draw(); }; g.append(c); cells.push(c); } };
    lit = s => { if (!g.isConnected || !$('panel').open) return quit(); if ((s >> 3) !== part && s % 8 === 0) { part = s >> 3; draw(); } for (const c of cells) c.classList.toggle('now', +c.dataset.s === s); };
    const r = box(b, 'row'), go = btn(r, 'Play', () => { if (forced) { forced = null; tick(); go.textContent = 'Play'; cells.forEach(c => c.classList.remove('now')); return; } if (!hasSong()) return World.toast('Tap some squares first!'); save.mute = false; keep(); World.hud(); wake(); forced = 'mine'; play('mine'); go.textContent = 'Stop'; }, 'gold');
    const vb = btn(r, '', () => { const i = VOICE.findIndex(v => v[0] === m.v); m.v = VOICE[(i + 1) % VOICE.length][0]; keep(); name(); hear(4); }), name = () => vb.textContent = 'Sound: ' + VOICE.find(v => v[0] === m.v)[1].toLowerCase(); name();
    btn(r, 'Surprise me', () => { let v = 3; m.n = m.n.map((_, i) => { if (i % 8 === 7 || (i % 2 && Math.random() < 0.55)) return 0; v = Math.max(1, Math.min(6, v + Math.floor(Math.random() * 5) - 2)); return v; }); m.n[14] = 1; keep(); draw(); }); btn(r, 'Empty it', () => { m.n = Array(STEPS).fill(0); keep(); draw(); });
    btn(box(b, 'row'), 'Done! Play it on the radio', () => { if (!hasSong()) return World.toast('Tap some squares first!'); save.radio = 'mine'; save.music = 1; save.mute = false; keep(); quit(); sfx.win(); World.hud(); panel(); }, 'gold wide'); draw();
  }
  $('mute').onclick = () => { sfx.tick(); panel(); }; $('mute').setAttribute('aria-label', 'Music and sounds'); $('panel').addEventListener('close', quit);
  return { panel, maker, wanted, SONG, info: () => ({ key, on: !!cur, state: ac && ac.state, step: cur && cur.i }), out: () => out, wake };
})();
