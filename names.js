// Names for the neighbours in the town. The public game uses the made-up names below.
// A parent can give them real names ("For grown-ups" > People, or "hood" in the private family file). Those stay on this device.
// The stories keep the made-up names in their text. This file swaps them at the moment they are shown.
window.Names = (() => {
  const HOOD = [['nana', 'Nana Biscuit', 1], ['zigzag', 'Madame Zigzag', 1], ['waffle', 'DJ Waffle', 1], ['sparkle', 'Auntie Sparkle', 1], ['giggles', 'Doctor Giggles', 1], ['thunder', 'Lady Thunder', 1], ['bubbles', 'Queen Bubbles', 1],
    ['pickle', 'Captain Pickle', 0], ['noodle', 'Professor Noodle', 0], ['turnip', 'Postman Turnip', 0], ['mumble', 'Mister Mumble', 0], ['pancake', 'Uncle Pancake', 0], ['timtam', 'Tiny Tim Tam', 0], ['bob', 'Bob', 0]];
  let map = {}, rx = null, eye = null; const was = new WeakMap(), ATT = ['aria-label', 'alt'];
  const of = t => rx && typeof t === 'string' ? t.replace(rx, m => map[m]) : t;
  // was: what the game wrote, and what we made of it. So a name can be changed again later.
  function text(n) { const w = was.get(n), raw = w && w[1] === n.data ? w[0] : n.data, t = of(raw); if (t !== n.data) n.data = t; if (t !== raw) was.set(n, [raw, t]); else if (w) was.delete(n); }
  function attrs(e) { for (const a of ATT) { const v = e.getAttribute(a); if (v) { const t = of(v); if (t !== v) e.setAttribute(a, t); } } }
  function walk(n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return; attrs(n);
    const w = document.createTreeWalker(n, 5, { acceptNode: q => q.nodeType === 1 && /^(SCRIPT|STYLE|TEXTAREA)$/.test(q.tagName) ? 2 : 1 }); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attrs(w.currentNode);
  }
  function use(hood) {
    map = {}; for (const [id, name] of HOOD) { const v = hood && typeof hood[id] === 'string' && hood[id].trim(); if (v && v !== name) map[name] = v; }
    if (map['Postman Turnip']) map['“Turnip”'] = `“${map['Postman Turnip']}”`;
    const k = Object.keys(map); rx = k.length ? new RegExp(k.map(q => /^\w/.test(q) ? `\\b${q}\\b` : q).join('|'), 'g') : null;
    if (document.body) walk(document.body);
    if (rx && !eye) { eye = new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attrs(m.target); else if (!m.target.parentNode || m.target.parentNode.tagName !== 'TEXTAREA') text(m.target); }); eye.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT }); }
    if (!rx && eye) { eye.disconnect(); eye = null; }
  }
  return { HOOD, of, use };
})();
