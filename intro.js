// The opening: a desk at night, a notebook that wakes up, and a letter. It plays once, and can be watched again from the notebook.
window.Intro = (() => {
  const { $, el, save, sfx, tone, confetti } = YW, F = Family.fill, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let run = 0, root = null;
  const box = (p, c, html) => { const d = el('div', c); if (html) d.innerHTML = html; p.append(d); return d; }, sleep = ms => new Promise(ok => setTimeout(ok, ms));
  // pictures that draw themselves on the paper, first as a crayon line, then in color
  const line = (d, c) => `<path class="ink" d="${d}" pathLength="1" stroke="${c}"/>`, SKETCH = {
    sun: svg('0 0 100 100', `<g class="fillin">${C(50, 50, 22, '#ffcf33', 0)}</g>` + line('M50 28A22 22 0 1 1 49.9 28', '#f5a400') + [0, 45, 90, 135, 180, 225, 270, 315].map(r => `<g transform="rotate(${r} 50 50)">${line('M50 18V6', '#f5a400')}</g>`).join('')),
    flower: svg('0 0 100 100', `<g class="fillin">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="50" cy="22" rx="11" ry="15" fill="#ff8fc0" transform="rotate(${r} 50 38)"/>`).join('')}${C(50, 38, 9, '#ffcf33', 0)}</g>` + line('M50 38m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', '#e0559a') + [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r} 50 38)">${line('M44 30C32 12 68 12 56 30', '#e0559a')}</g>`).join('') + line('M50 60C48 74 52 84 50 98M50 80C62 76 68 70 70 64', '#3fa45a')),
    house: svg('0 0 100 100', '<g class="fillin"><path d="M16 48H84V94H16Z" fill="#ffe27a"/><path d="M6 50L50 12L94 50Z" fill="#ff7f8f"/><path d="M42 94V68H58V94Z" fill="#8b5cf6"/></g>' + line('M16 48V94H84V48M6 50L50 12L94 50ZM42 94V68H58V94', '#7a35d8')),
    fish: svg('0 0 100 70', '<g class="fillin"><path d="M8 35C26 6 62 8 74 35C62 62 26 64 8 35ZM72 35L94 16V54Z" fill="#6fd3ff"/></g>' + line('M8 35C26 6 62 8 74 35C62 62 26 64 8 35ZM72 35L94 16V54Z', '#2b7fd0') + line('M26 30V33', '#2b7fd0'))
  };
  function build() {
    if (root) root.remove(); root = el('div'); root.id = 'intro'; const sc = box(root, 'scene', '<img class="dk open" src="art/deskopen.webp" alt=""><img class="dk dshut" src="art/deskclosed.webp" alt=""><i class="shine"></i><div class="wake"><img src="art/dubai.webp" alt=""></div><div class="cast"></div>'), cap = el('p', 'bubble icap'), skip = el('button', 'iskip', 'Skip'); cap.hidden = true; root.append(cap, skip); document.body.append(root); return { sc, cap, skip, cast: sc.querySelector('.cast') };
  }
  const say = (cap, t) => { cap.hidden = !t; cap.textContent = t || ''; if (t) { cap.classList.remove('capin'); void cap.offsetWidth; cap.classList.add('capin'); } };
  // everybody stands at [left %, bottom %] of the picture, w % wide
  function put(cast, node, c, x, y, w) { const d = box(cast, 'ip ' + c); d.append(node); d.style.left = x + '%'; d.style.bottom = y + '%'; d.style.width = w + '%'; return d; }
  const talk = (sc, x, y, t) => { sc.querySelectorAll('.isay').forEach(n => n.remove()); const b = el('p', 'bubble isay', F(t)); b.style.left = x + '%'; b.style.top = y + '%'; sc.append(b); };
  const html = h => { const d = el('div'); d.innerHTML = h; return d.firstElementChild; };

  async function show(done) {
    const id = ++run, P = build(), { sc, cap, cast } = P, on = () => id === run && root && root.isConnected; let skipped = null; const skip = new Promise(ok => skipped = ok); P.skip.onclick = () => { sfx.tick(); run++; skipped(); last(P, done); };
    const wait = async ms => { await Promise.race([sleep(ms), skip]); return on(); }, fast = calm();
    if (!fast) {
      if (!await wait(900)) return; say(cap, 'It is late. Everybody is asleep...'); if (!await wait(3400)) return;
      say(cap, F('...but on {me}’s desk, something begins to glow.')); sc.classList.add('aglow'); sfx.key(); if (!await wait(3400)) return; say(cap, 'Tap the notebook!');
      const tap = el('button', 'itap'); tap.setAttribute('aria-label', 'Open the notebook'); sc.append(tap); await Promise.race([new Promise(ok => tap.onclick = ok), sleep(6000), skip]); tap.remove(); if (!on()) return;
    }
    sc.classList.add('opened'); sfx.win(); say(cap, 'The magical notebook wakes up!'); if (!await wait(fast ? 1600 : 2600)) return;
    const me = put(cast, World.person('girl', save.dye.layla, save.wear.layla), 'pops', 35, 12, 13); sfx.pop(); say(cap, ''); talk(sc, 35, 43, 'Hello? Is anybody there?');
    if (!fast) {
      if (!await wait(3000)) return; talk(sc, 35, 43, 'Ooh. Crayons!'); if (!await wait(1200)) return;
      for (const [k, x, y, w] of [['sun', 57, 33, 8], ['flower', 66, 15, 7], ['house', 57, 13, 10], ['fish', 23, 16, 9]]) { put(cast, html(SKETCH[k]), 'sk ' + k, x, y, w); tone(500 + Math.random() * 500, 0.25); if (!await wait(1050)) return; }
      say(cap, 'Everything she draws comes alive.'); cast.classList.add('alive'); sfx.star(); if (!await wait(3000)) return;
      say(cap, ''); const ball = put(cast, html(ITEMS.ball[3]), 'iball', 50, 40, 5); sfx.boing(); talk(sc, 80, 24, 'GOOOAAAL!'); if (!await wait(900)) return; const bro = put(cast, World.person('adam', save.dye.adam, save.wear.adam), 'pops', 48, 11, 12); sfx.pop(); if (!await wait(1700)) return; ball.remove(); talk(sc, 52, 43, 'Sorry. Was that your sun?'); void bro; if (!await wait(2900)) return;
      put(cast, html(`<div class="bowl"><i class="wing"></i><i class="wing r"></i>${food('noodles')}</div>`), 'ibowl', 0, 46, 10); sfx.zoom(); talk(sc, 35, 43, 'My noodles can FLY!'); if (!await wait(2600)) return; talk(sc, 54, 43, 'And where are the flying pizzas?'); if (!await wait(2800)) return;
      const pals = Family.friends().slice(0, 4); for (let i = 0; i < pals.length; i++) { put(cast, World.person('girl', pals[i].dye, pals[i].wear), 'pops pal', [24, 60, 69, 78][i], [13, 12, 14, 13][i], 10); sfx.pop(); if (!await wait(330)) return; } talk(sc, 69, 47, 'Wait for us!'); if (!await wait(2600)) return;
    } else if (!await wait(2600)) return;
    sc.querySelectorAll('.isay').forEach(n => n.remove()); sc.classList.add('world'); sfx.win(); say(cap, 'One drawing, one giggle, one friend at a time...'); if (!await wait(fast ? 2200 : 4300)) return; say(cap, '...a whole world wakes up.'); sc.classList.add('color'); if (!await wait(3600)) return; void me;
    last(P, done, 1);
  }
  async function last({ sc, cap, skip }, done, slow) { // the title, then the envelope: nobody can skip past the letter by accident
    skip.remove(); say(cap, ''); sc.querySelectorAll('.isay,.itap').forEach(n => n.remove()); sc.classList.add('opened', 'world', 'color', 'titled'); const id = run, T = box(root, 'ititle'); T.append(el('h1', '', 'YOUR WORLD'), el('p', '', F('Created by {me}'))); sfx.win(); if (slow) { confetti(); await sleep(3600); if (id !== run || !root) return; }
    const m = el('button', 'imail'); m.innerHTML = Heart.art('envelope'); m.append(el('span', '', 'A letter for you')); T.append(m); sfx.key(); m.onclick = () => { m.disabled = true; sfx.key(); Heart.letter(Family.letters().find(l => l.id === 'open'), go => { run++; Heart.begin(); if (root) root.remove(); root = null; done(go); }); };
  }
  const first = then => Heart.M.intro ? then() : show(go => { if (!go) then(); });
  return { play: () => show(() => {}), first, on: () => !!root };
})();
Intro.first(() => Town.open());
