// Small things that make each place feel alive. All of it is decoration: nothing here can be touched.
window.Life = (() => {
  const el = YW.el, R = (a, b) => a + Math.random() * (b - a);
  const wave = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="60"><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M10 14q14 -9 28 0t28 0"/><path d="M128 28q12 -8 24 0t24 0"/><path d="M52 48q10 -7 20 0t20 0"/></g></svg>')}")`;
  document.documentElement.style.setProperty('--wave', wave);
  const gull = svg('0 0 60 26', '<g class="flap"><path d="M4 8Q18 0 30 16Q42 0 56 8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 8Q18 0 30 16Q42 0 56 8" fill="none" stroke="#5a6b9a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>');
  const car = c => svg('0 0 120 62', P('M8 44C6 30 16 28 26 27L40 10H80L96 27C112 28 114 34 112 44Z', c) + P('M44 15H58V27H34ZM64 15H77L88 27H64Z', '#d5f2ff') + C(32, 46, 11, '#40395a') + C(90, 46, 11, '#40395a') + C(32, 46, 4, '#fff', 0) + C(90, 46, 4, '#fff', 0));
  const boat = svg('0 0 100 96', P('M50 6V70M50 10L86 62H50Z', '#fff') + P('M50 18L20 62H50Z', '#ff8fb0') + P('M8 68H94L80 90H22Z', '#fff6e0'));
  const SEA = { pool: 'polygon(20% 47%,88% 46%,94% 58%,12% 59%)', beach: 'polygon(20% 41%,86% 41%,82% 60%,50% 60%,24% 55%)', living: 'polygon(32% 46%,68% 46%,68% 51%,32% 51%)', attic: 'polygon(41% 45%,61% 45%,58% 51%,44% 51%)', city: 'polygon(0 13%,22% 9%,100% 10%,100% 14%,30% 16%,0 24%,0 82%,20% 90%,58% 91%,76% 80%,100% 82%,100% 100%,0 100%)' };
  function dress(room, st) {
    const L = el('div', 'life'), put = (c, html, css) => { const n = el('div', c); if (html) n.innerHTML = html; if (css) n.style.cssText = css; L.append(n); return n; }; L.setAttribute('aria-hidden', 'true');
    if (SEA[room]) { const w = put('sea', '', 'clip-path:' + SEA[room]); for (let i = 0; i < 2; i++) { const l = el('i'); l.style.backgroundImage = wave; w.append(l); } }
    if (['pool', 'beach', 'city'].includes(room)) for (let i = 0; i < 3; i++) put('gull', gull, `top:${R(5, room === 'city' ? 40 : 24)}%;width:${R(1.8, 3)}%;animation-duration:${R(26, 44)}s;animation-delay:${-R(0, 40)}s`);
    if (room === 'pool') for (let i = 0; i < 9; i++) put('petal', '', `left:${R(0, 100)}%;animation-duration:${R(9, 16)}s;animation-delay:${-R(0, 16)}s`);
    if (['living', 'bedroom', 'studio', 'attic', 'kitchen', 'club', 'library', 'moon', 'noodlebar'].includes(room)) for (let i = 0; i < 10; i++) put('mote' + (['attic', 'library', 'moon'].includes(room) ? ' gold' : ''), '', `left:${R(8, 92)}%;top:${R(20, 80)}%;animation-duration:${R(5, 10)}s;animation-delay:${-R(0, 10)}s`);
    if (room === 'attic') for (let i = 0; i < 12; i++) put('twink', '', `left:${8 + i * 7.6}%;top:${[7, 5, 3, 4, 3, 2, 3, 4, 3, 5, 6, 8][i]}%;animation-delay:${-R(0, 3)}s`);
    if (room === 'kitchen') for (let i = 0; i < 3; i++) put('steam', '', `left:${87 + i * 0.8}%;top:37%;animation-delay:${-i * 0.9}s`);
    if (room === 'pizza') { put('blaze'); for (let i = 0; i < 7; i++) put('ember', '', `left:${R(17, 24)}%;top:40%;animation-duration:${R(1.4, 2.6)}s;animation-delay:${-R(0, 3)}s`); }
    if (room === 'film') [[28, 7], [42, -5], [62, 5], [75, -8]].forEach(([x, r], i) => put('beam', '', `left:${x}%;--r:${r}deg;animation-delay:${-i * 1.3}s`));
    if (room === 'city') {
      ['#ff6f7d', '#ffcf33', '#5aa9ff'].forEach((c, i) => put('car', car(c), `animation-duration:${[24, 31, 27][i]}s;animation-delay:${-i * 10}s` + (i === 1 ? ';animation-name:carback' : '')));
      put('sail', boat); const h = new Date().getHours(); L.dataset.sky = h >= 19 || h < 6 ? 'night' : h >= 17 ? 'sunset' : '';
      if (L.dataset.sky) { put('dusk ' + L.dataset.sky); if (h >= 18 || h < 6) for (const [x, y] of [[14, 32], [32, 34], [50, 32], [69, 32], [88, 33], [13, 62], [32, 63], [49, 62], [89, 63]]) put('lamp', '', `left:${x}%;top:${y}%;animation-delay:${-R(0, 4)}s`); }
    }
    st.prepend(L);
  }
  // coins fly from where they were earned to the coin counter
  function coins(n) {
    const d = document.querySelector('dialog[open]'), to = document.getElementById(d ? 'pcoins' : document.getElementById('home').hidden ? 'tcoins' : 'coins'), r = to && to.getBoundingClientRect(); if (!r || !r.width) return;
    for (let i = 0; i < Math.min(9, Math.max(3, n / 3)); i++) { const c = el('i', 'coinic flyc'); (d || document.body).append(c); const x = innerWidth / 2 + R(-70, 70), y = innerHeight * 0.55 + R(-40, 40); c.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px,${y - 50}px) scale(1.5)`, opacity: 1, offset: 0.3 }, { transform: `translate(${r.left}px,${r.top}px) scale(.9)`, opacity: 1 }], { duration: 850, delay: i * 70, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'backwards' }).onfinish = () => { c.remove(); const k = to.parentNode; k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); }; }
  }
  return { dress, coins };
})();
