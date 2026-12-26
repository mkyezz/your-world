// Everything painted in a room that answers when you touch it, the hidden golden paws, and Candy's adventures.
{
const { $, el, save, keep, tone, sfx, confetti } = YW, { pick, clamp, toast, money, person } = World;
for (const [k, v] of Object.entries({ seen: {}, paws: {}, glow: {}, lv: {}, names: {}, stamps: 0, quest: null, hello: 0, day: '', fridge: '' })) if (save[k] === undefined) save[k] = v;
if (!save.lv.old) { save.lv.old = 1; if (save.best.list) save.lv.list = save.best.list; if (save.best.dig) save.lv.dig = Math.min(5, save.best.dig); if (save.best.trick > 2) save.lv.trick = Math.min(5, save.best.trick - 2); keep(); }

/* ---------- little things that fly out ---------- */
const BIT = {
  heart: svg('0 0 64 64', P(heartD(32, 30, 20), '#ff6f9d')), star: svg('0 0 64 64', P(starD(32, 34, 26), '#ffcf33')),
  drop: svg('0 0 64 64', P('M32 6C46 28 50 36 50 42A18 18 0 0 1 14 42C14 36 18 28 32 6Z', '#6fd3ff')), leaf: svg('0 0 64 64', P('M10 54C6 24 26 8 56 8C56 40 38 58 10 54Z', '#58c46a')),
  petal: svg('0 0 64 64', [0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="16" rx="10" ry="14" fill="#ff8fc0" ${INKLINE} transform="rotate(${a} 32 32)"/>`).join('') + C(32, 32, 8, '#ffcf33')),
  note: svg('0 0 64 64', P('M24 46V12L50 8V40', 'none') + E(17, 48, 9, 7, '#8b5cf6') + E(43, 42, 9, 7, '#8b5cf6')), steam: svg('0 0 64 64', C(24, 36, 14, '#fff', 0) + C(40, 30, 16, '#fff', 0) + C(34, 44, 13, '#fff', 0)),
  fire: svg('0 0 64 64', P('M32 4C36 20 54 26 50 44C47 56 40 60 32 60C22 60 13 54 14 42C15 32 24 30 24 18C28 20 31 24 32 4Z', '#ff8a2b') + P('M32 30C34 38 42 42 40 50C38 56 26 56 25 49C24 42 31 40 32 30Z', '#ffe066', 'stroke="none"')),
  crab: svg('0 0 64 64', P('M12 26C2 22 4 8 14 10L12 18L20 16C22 24 18 27 12 26ZM52 26C62 22 60 8 50 10L52 18L44 16C42 24 46 27 52 26Z', '#ff6b57') + P('M10 48L4 56M18 52L14 60M46 52L50 60M54 48L60 56', 'none') + E(32, 42, 22, 15, '#ff6b57') + C(25, 36, 4, '#fff') + C(39, 36, 4, '#fff')),
  paw: svg('0 0 64 64', [[14, 28], [26, 16], [40, 16], [51, 28]].map(p => E(p[0], p[1], 7, 9, '#ffcf33')).join('') + P('M32 30C44 30 52 42 48 51C44 59 38 54 32 54C26 54 20 59 16 51C12 42 20 30 32 30Z', '#ffcf33'))
};
const bit = k => BIT[k] || food(k);
function fly(x, y, k, n = 4) {
  for (let i = 0; i < n; i++) {
    const f = el('div', 'fly'); f.innerHTML = bit(Array.isArray(k) ? k[i % k.length] : k); f.style.left = x + '%'; f.style.top = y + '%'; $('stage').append(f); const a = -90 + (i - (n - 1) / 2) * 34 + Math.random() * 12, d = 70 + Math.random() * 50, X = Math.cos(a / 57.3) * d, Y = Math.sin(a / 57.3) * d;
    f.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${X}px),calc(-50% + ${Y}px)) scale(1) rotate(${X}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${X * 1.2}px),calc(-50% + ${Y + 70}px)) scale(.8) rotate(${X * 2}deg)`, opacity: 0 }], 1300 + i * 60).onfinish = () => f.remove();
  }
}

/* ---------- what can be touched ----------
   [left, top, right, bottom] in % of the picture, then what it says and does:
   f = flies out, l = a light, n = a musical note, p = Layla climbs on [x, y, 'jump' or 'sit'], g = opens something, s = hides the golden paw */
const curtain = ['Swish!', 'Peekaboo!', 'Is anybody hiding here?'];
const SPOTS = {
  living: [
    { r: [21, 2, 33, 66], t: curtain }, { r: [66, 2, 79, 66], t: curtain }, { r: [36, 42, 42, 52], t: ['Ahoy there!', 'Wind in my sails!'], f: 'drop' }, { r: [47, 9, 54, 43], t: ['I can see the clouds from up here!', 'So. Many. Stairs.'], f: 'star' },
    { r: [62, 36, 68, 44], t: ['The world’s biggest picture frame!'] }, { r: [44, 50, 57, 58], t: ['Mmm, smells like holidays.'], f: 'petal' }, { r: [0, 0, 7, 17], t: ['Rustle, rustle.'], f: 'leaf' }, { r: [93, 0, 100, 21], s: 1, t: ['Something is wobbling up there...'], f: 'leaf' }],
  kitchen: [
    { r: [5, 17, 20, 68], g: 'fridge', t: ['Brrr!'] }, { r: [22, 36, 29, 46], t: ['Sour power!'], f: 'banana' }, { r: [30, 31, 36, 45], n: 330, t: ['Knock knock.'] }, { r: [50, 32, 63, 52], t: ['Splash!', 'Did you wash your hands?'], f: 'drop' }, { r: [84, 36, 92, 45], t: ['Bubble, bubble...', 'Something smells good.'], f: 'steam' },
    { r: [80, 46, 92, 68], g: 'cook', t: ['Let’s cook!'] }, { r: [82, 17, 93, 30], l: 1, t: ['Click!'] }, { r: [28, 7, 36, 27], n: 784, t: ['Clink!'] }, { r: [94, 35, 100, 46], t: ['Biscuits? What biscuits?'], f: 'choco' }, { r: [39, 27, 47, 43], t: ['Hee hee, that tickles!'], f: 'leaf' }, { r: [21, 48, 33, 67], s: 1, t: ['Rattle, rattle. What is behind this door?'] }],
  bedroom: [
    { r: [17, 38, 53, 66], p: [36, 60, 'jump'], t: ['BOING! BOING! BOING!', 'Best bed in the world!'], f: 'star' }, { r: [10, 33, 18, 47], l: 1, t: ['Click!'] }, { r: [44, 33, 51, 47], l: 1, t: ['Click!'] }, { r: [79, 38, 93, 67], p: [86, 63, 'sit'], t: ['Aaah, so comfy.', 'Story time!'], f: 'heart' }, { r: [31, 6, 38, 17], t: ['Make a wish!'], f: 'star' },
    { r: [27, 24, 34, 36], n: 880, t: ['Ding!'] }, { r: [0, 8, 16, 60], t: ['I am a jungle.'], f: 'leaf' }, { r: [25, 6, 31, 17], t: ['Once upon a time there was a cat who sneezed...'] }, { r: [93, 46, 99, 56], t: ['Achoo! Oh. That was Candy.'], f: 'petal' }, { r: [73, 5, 78, 40], t: ['Good morning, city!'] }, { r: [9, 48, 18, 63], s: 1, t: ['This drawer is stuck. Pull harder!'] }],
  studio: [
    ...[[11.3, 15, 262], [15.6, 10, 294], [23.5, 10.4, 330], [19.2, 16.4, 349], [14.9, 23.4, 392], [10, 29, 440], [18.4, 30.6, 494], [23.2, 22.9, 523]].map(([x, y, n]) => ({ r: [x - 2.2, y - 3.6, x + 2.2, y + 3.6], n, star: 1, s: 1, f: 'note' })),
    { r: [26, 5, 36, 58], t: curtain }, { r: [64, 5, 74, 58], t: curtain }, { r: [38, 10, 62, 34], t: ['Hello, palm trees!', 'Is that a parrot?'], f: 'leaf' }, { r: [36, 37, 62, 48], t: ['Pretty!'], f: 'petal' }],
  attic: [
    { r: [5, 30, 25, 64], p: [15, 63, 'sit'], t: ['Secret club. Password: noodles.', 'Shhh. We are hiding.'], f: 'heart' }, { r: [22, 10, 29, 26], l: 1, n: 523 }, { r: [31, 2, 39, 18], l: 1, n: 587 }, { r: [65, 6, 73, 23], l: 1, n: 659 }, { r: [77, 6, 84, 22], l: 1, n: 784 }, { r: [30, 33, 34, 40], l: 1, t: ['It is humming!'], f: 'star' },
    { r: [28, 20, 34, 31], t: ['Spin the world! Where shall we go?'], f: 'star' }, { r: [35, 46, 43, 60], t: ['Room for one more hug?'], f: 'heart' }, { r: [43, 50, 46, 60], l: 1, t: ['Click!'] }, { r: [58, 45, 67, 60], t: ['Tiny people live here. Probably.'] }, { r: [67, 51, 72, 61], t: ['Clip clop, clip clop!'] }, { r: [74, 20, 79, 30], l: 1, t: ['Good night, moon.'] },
    { r: [82, 40, 88, 49], g: 'paint', t: ['Blank page!'] }, { r: [45, 33, 50, 39], t: ['See you tomorrow, sun!'] }, { r: [27, 49, 34, 57], s: 1, t: ['Locked? Try knocking again.'] }],
  pool: [
    { r: [76, 34, 89, 53], t: ['Honk! I am a boat AND a bird.', 'All aboard the flamingo!'], f: 'drop' }, { r: [21, 34, 36, 47], p: [28, 47, 'sit'], t: ['Sunglasses on. Do not disturb.'], f: 'heart' }, { r: [20, 13, 41, 28], t: ['Flap flap!'] }, { r: [17, 36, 23, 49], t: ['Slurrrrp!'], f: 'berry' }, { r: [4, 15, 9, 27], l: 1, t: ['Click!'] }, { r: [16, 16, 20, 28], l: 1, t: ['Click!'] },
    { r: [35, 12, 44, 38], t: ['Look out! Coconut!'], f: 'leaf' }, { r: [65, 2, 70, 34], t: ['I can see our house from there!'] }, { r: [43, 33, 54, 43], t: ['Buzz buzz.'], f: 'petal' }, { r: [0, 50, 12, 65], s: 1, t: ['Something moved in this pot!'], f: 'leaf' }],
  market: [
    { r: [0, 29, 11, 42], t: ['Squish! Oops.'], f: 'tomato' }, { r: [11, 29, 21, 42], t: ['Ring ring! It is for you.'], f: 'banana' }, { r: [0, 44, 13, 57], t: ['Crunchy!'], f: 'carrot' }, { r: [13, 44, 24, 57], t: ['Catch!'], f: 'tomato' }, { r: [2, 3, 22, 23], t: ['Come in, come in! Everything is fresh!'] }, { r: [26, 19, 37, 29], n: 659, t: ['Clink!'], f: 'milk' }, { r: [38, 19, 47, 29], n: 784, t: ['Clonk!'] },
    { r: [50, 19, 69, 29], t: ['Crunchy, munchy!'], f: 'cheese' }, { r: [50, 45, 69, 56], t: ['Sweets for breakfast? Nice try.'], f: 'choco' }, { r: [73, 19, 86, 29], t: ['Strawberry jam!'], f: 'berry' }, { r: [88, 50, 100, 79], t: ['Beep beep! Mind your toes!'] }, { r: [82, 37, 91, 66], s: 1, t: ['Warm bread... and something shiny?'] }],
  boutique: [
    ...[[22.3, 262], [28, 294], [33.6, 330], [39.4, 392], [45, 440], [52, 523]].map(([x, n]) => ({ r: [x - 2.8, 12, x + 2.8, 23], n, f: 'note' })), { r: [88, 26, 100, 76], g: 'boutique', t: ['Darling, you look fabulous!'] }, { r: [72, 6, 82, 26], g: 'boutique', t: ['Ooh!'] }, { r: [84, 6, 93, 26], t: ['Room for one hundred stickers!'], f: 'heart' }, { r: [72, 30, 81, 49], t: ['Blue is the new pink.'], f: 'heart' }, { r: [82, 30, 92, 49], t: ['Pink is the new pink.'], f: 'heart' },
    { r: [7, 34, 18, 55], t: ['Sniff sniff.'], f: 'petal' }, { r: [40, 28, 56, 40], t: ['Zip! Zoom! Sewing time!'], f: 'star' }, { r: [59, 41, 67, 56], s: 1, t: ['A present? Shake it!'] }],
  pets: [
    { r: [22, 29, 37, 52], t: ['Woof! Is it dinner?', 'I can sit! Look! I am already sitting!'], f: 'heart' }, { r: [43, 29, 58, 52], t: ['Woof woof! Throw the ball!', 'I ate a sock once.'], f: 'heart' }, { r: [64, 29, 79, 52], t: ['Yip! I just had my hair done.', 'I am the boss here.'], f: 'heart' }, { r: [2, 24, 20, 62], t: ['The highest seat is for the king.', 'Scratch scratch!'] }, { r: [0, 56, 13, 70], p: [8, 77, 'sit'], t: ['So soft! It smells like dog.'] },
    { r: [69, 57, 74, 68], t: ['Bounce!'] }, { r: [74, 55, 83, 67], t: ['Squeak squeak!'], n: 988 }, { r: [83, 57, 88, 68], t: ['Fetch!'] }, { r: [42, 0, 58, 20], n: 523, t: ['High five!'], f: 'star' }, { r: [89, 44, 99, 65], s: 1, t: ['Balls, balls, balls... and a glow?'] }],
  pizza: [
    { r: [13, 22, 28, 45], t: ['WHOOSH! Careful, it is hot!'], f: 'fire' }, { r: [0, 18, 8, 67], t: ['The pizza paddle! Also good for tennis.'] }, { r: [41, 14, 55, 29], n: 698, t: ['Clink! Clonk!'] }, { r: [57, 21, 67, 29], t: ['Plop!'], f: 'tomato' }, { r: [69, 11, 78, 25], t: ['Basil! Not a person. A plant.'], f: 'leaf' }, { r: [82, 14, 95, 33], n: 1047, t: ['Ting ting ting!'] }, { r: [50, 38, 62, 45], g: 'pizza', t: ['Who wants pizza?'] }, { r: [41, 34, 50, 45], t: ['Wobble... wobble... phew!'] },
    { r: [55, 2, 71, 23], t: ['Extra cheese, please!'], f: 'cheese' }, { r: [1, 2, 10, 14], l: 1 }, { r: [39, 2, 49, 13], l: 1 }, { r: [80, 2, 90, 13], l: 1 }, { r: [41, 50, 64, 64], s: 1, t: ['One of these boxes is heavier...'] }],
  film: [
    { r: [22, 0, 35, 20], l: 1, n: 392 }, { r: [38, 2, 46, 19], l: 1, n: 494 }, { r: [57, 2, 65, 19], l: 1, n: 587 }, { r: [69, 0, 83, 21], l: 1, n: 784 }, { r: [7, 22, 23, 66], g: 'film', t: ['And... action!'] }, { r: [31, 37, 43, 64], p: [37, 67, 'sit'], t: ['I am the director now. Everybody be a chicken!'] }, { r: [81, 27, 92, 50], g: 'dress', t: ['Mirror, mirror...'] }, { r: [85, 52, 95, 68], n: 220, t: ['CLAP! Take ninety-nine!'] }, { r: [68, 33, 79, 66], t: ['Smile!'], f: 'star' },
    { r: [0, 2, 7, 60], t: curtain }, { r: [23, 44, 30, 66], s: 1, t: ['A mystery box! Knock again.'] }],
  club: [
    { r: [4, 20, 19, 68], n: 392, t: ['Up, up, up!', 'The password is not “password”.'] }, { r: [20, 30, 34, 50], t: ['Our books. One of them is only drawings of cheese.'], f: 'star' }, { r: [20, 52, 34, 68], t: ['Top secret! ...It is snacks.'], f: ['choco', 'berry', 'banana'] }, { r: [42, 22, 60, 50], t: ['You can see the whole world from here!', 'Hello, bird!'], f: 'leaf' }, { r: [89, 4, 99, 28], t: ['The tree says: careful with my branches.'], f: 'leaf' }],
  library: [
    { r: [40, 20, 60, 58], p: [50, 64, 'sit'], t: ['The best place to read.', 'The moon is reading over your shoulder.'], f: 'star' }, { r: [18, 12, 36, 50], t: ['Shhh! We are sleeping.', 'Chapter one: Achoo!'], f: 'note' }, { r: [66, 8, 78, 40], t: ['Pick me! Pick me!'], f: 'star' }, { r: [80, 14, 97, 70], n: 262, t: ['La la la... PLONK.', 'Who sang there?'], f: 'note' }, { r: [40, 2, 60, 14], t: ['Flap flap! Books can fly if nobody looks.'], f: 'petal' }],
  moon: [
    { r: [68, 46, 94, 68], p: [81, 62, 'sit'], t: ['Swing... swing... zzz.'], f: 'star' }, { r: [42, 53, 60, 70], t: ['The pages glow a little.'], f: 'star' }, { r: [40, 6, 62, 40], n: 784, t: ['One of them winked!'], f: 'star' }],
  noodlebar: [
    { r: [36, 24, 70, 44], t: ['Clink, clonk! The pots are singing.'], f: 'steam' }, { r: [38, 50, 66, 72], t: ['A seat for you, and a seat for your appetite.'], f: 'noodles' }, { r: [2, 48, 22, 76], t: ['Reserved for: hungry people.'], f: 'egg' }, { r: [78, 48, 98, 76], t: ['Somebody forgot half a dumpling. Nobody forgets half a dumpling!'], f: 'shrimp' }],
  beach: [
    { r: [0, 22, 28, 38], t: ['Shade! Lovely shade!'] }, { r: [11, 47, 23, 69], t: ['Who packed twelve sandwiches?'], f: ['cheese', 'tomato', 'banana'] }, { r: [24, 51, 31, 69], t: ['Gulp gulp!'], f: 'drop' }, { r: [31, 56, 40, 67], t: ['Grape catch champion!'], f: 'berry' }, { r: [34, 15, 43, 41], t: ['It looks like a giant sail!'], f: 'star' }, { r: [62, 5, 67, 38], t: ['Hello up there!'], f: 'star' }, { r: [44, 43, 78, 57], t: ['Splash!', 'A dolphin! No, wait. A wave.'], f: 'drop' }, { r: [0, 60, 14, 74], p: [9, 79, 'sit'], t: ['Five more minutes...'], f: 'heart' }, { r: [92, 46, 100, 66], t: ['Pretty!'], f: 'petal' },
    { r: [80, 63, 91, 73], s: 1, t: ['Snip snip! Somebody lives here!'], f: 'crab' }]
};
const HINT = { pool: 'Something is hiding with the pink flowers in the big pot.', kitchen: 'Behind a kitchen door, near the fridge.', living: 'Look up! The green leaves in a corner.', bedroom: 'A little drawer that likes to get stuck.', studio: 'Play every star on the wall.', attic: 'Knock on the old trunk.', market: 'It smells like fresh bread.', boutique: 'Presents are for shaking.', pets: 'Under a pile of colorful balls.', pizza: 'Count the pizza boxes.', film: 'A black case behind the camera.', beach: 'Ask the crab by the rocks.' };
let knock = [null, 0], tune = new Set();
const glowAt = (s, k) => { const g = el('div', 'glow'); g.style.left = (s.r[0] + s.r[2]) / 2 + '%'; g.style.top = (s.r[1] + s.r[3]) / 2 + '%'; g.dataset.k = k; return g; };
function spots(room, st) {
  const list = SPOTS[room]; if (!list) return; tune.clear(); knock = [null, 0]; const seen = save.seen[room] = save.seen[room] || [];
  list.forEach((s, i) => {
    const [a, b, c, d] = s.r, n = el('div', 'spot'); n.dataset.i = i; n.style.cssText = `left:${a}%;top:${b}%;width:${c - a}%;height:${d - b}%`; st.append(n); if (s.l && (save.glow[room] || {})[i]) st.append(glowAt(s, i));
  });
  // a few twinkles show where to look first
  const fresh = list.map((s, i) => i).filter(i => !seen.includes(i) && !list[i].star).sort(() => Math.random() - 0.5).slice(0, 3);
  fresh.forEach((i, k) => { const s = list[i].r, t = el('i', 'twinkle'); t.innerHTML = BIT.star; t.style.cssText = `left:${(s[0] + s[2]) / 2}%;top:${(s[1] + s[3]) / 2}%;animation-delay:${k * 0.5}s`; t.dataset.i = i; st.append(t); });
}
// the painted thing itself jumps: a soft-edged copy of that piece of the picture
function pop(s, st, room) {
  const [a, b, c, d] = s.r, w = c - a, h = d - b, W = st.offsetWidth, H = st.offsetHeight, n = el('div', 'popcopy'); n.style.cssText = `left:${a}%;top:${b}%;width:${w}%;height:${h}%;background-image:${st.style.backgroundImage};background-size:${W * 1.016}px ${H * 1.016}px;background-position:${-(a / 100 + 0.008) * W}px ${-(b / 100 + 0.008) * H}px`;
  st.append(n); setTimeout(() => n.remove(), 560);
}
function touch(i) {
  const room = World.where(), s = SPOTS[room][i], st = $('stage'), x = (s.r[0] + s.r[2]) / 2, y = (s.r[1] + s.r[3]) / 2, seen = save.seen[room]; if (!s) return;
  pop(s, st, room); if (s.n) { tone(s.n, 0.6); tone(s.n * 2, 0.4, 'sine', 0, 0, 0.05); } else if (!s.l) pick([sfx.boing, sfx.pop, sfx.tick])();
  if (s.f) fly(x, y, s.f); if (s.t && !s.s) World.speak(x, s.r[1], pick(s.t));
  st.querySelectorAll(`.twinkle[data-i="${i}"]`).forEach(n => n.remove());
  if (s.l) { const G = save.glow[room] = save.glow[room] || {}; G[i] = G[i] ? 0 : 1; const old = st.querySelector(`.glow[data-k="${i}"]`); if (old) old.remove(); if (G[i]) { st.append(glowAt(s, i)); report('lamp'); } sfx.tick(); }
  if (s.p) World.perch(...s.p); if (s.s) secret(room, i, s, x, y);
  if (s.g) setTimeout(() => World.where() === room && !document.querySelector('dialog[open]') && open[s.g](x, y), s.g === 'fridge' ? 60 : 650);
  if (!seen.includes(i)) { seen.push(i); if (seen.length === SPOTS[room].length) setTimeout(() => { money(15); toast(`You found everything in ${World.nameOf(room)}! +15 coins`); confetti(); }, 1500); }
  keep(); report('spot', room);
}
const open = {
  cook: () => Shops.cook(), paint: () => Shops.paint(), boutique: () => Shops.boutique(), pizza: () => Shops.pizza(), film: () => Shops.film(), dress: () => Shops.dress(),
  fridge(x, y) { const d = new Date().toDateString(), k = pick(Object.keys(FOOD)); fly(x, y, [k, 'steam', pick(Object.keys(FOOD)), 'steam']); if (save.fridge === d) return; save.fridge = d; save.pantry[k] = (save.pantry[k] || 0) + 1; keep(); toast(`Today’s fridge surprise: ${FOOD[k][0].toLowerCase()}!`); }
};
function secret(room, i, s, x, y) {
  if (save.paws[room]) { if (s.t) World.speak(x, s.r[1], 'You already found my secret!'); return; }
  if (s.star) { tune.add(i); if (tune.size < 8) { if (tune.size === 3) World.speak(x, s.r[1], 'Musical stars! Play them all!'); return; } }
  else { knock = knock[0] === i ? [i, knock[1] + 1] : [i, 1]; if (knock[1] < 3) { World.speak(x, s.r[1], knock[1] === 1 ? s.t[0] : 'One more time!'); return; } }
  save.paws[room] = 1; keep(); fly(x, y, 'paw', 1); fly(x, y, 'star', 7); sfx.win(); const n = Object.keys(save.paws).length;
  if (n === 12) { save.pets.push({ kind: 'dragon', name: 'Nugget', col: '#ffcf33', collar: '#e8364f', on: 0 }); setTimeout(() => { confetti(); YW.ask('All 12 golden paws!', 'You found every secret in the world. Nugget the golden dragon wants to live with you! Find Nugget at the pet center.', [['Wow!', () => {}]]); }, 1200); }
  setTimeout(() => { money(10); toast(`A golden paw! +10 coins. You have ${n} of 12.`); }, 500);
}

/* ---------- Candy's adventures ---------- */
const FRIEND = {
  pickle: { name: 'Captain Pickle', sp: 'adam', dye: { main: 4, top: 6, hair: 3 }, wear: { head: 'sunhat', neck: 'scarf' } }, zigzag: { name: 'Madame Zigzag', sp: 'girl', dye: { main: 1, top: 3, hair: 5 }, wear: { head: 'flowers', eyes: 'round' } },
  noodle: { name: 'Professor Noodle', sp: 'adam', dye: { main: 2, top: 1, hair: 7 }, wear: { eyes: 'round', back: 'pack' } }, waffle: { name: 'DJ Waffle', sp: 'girl', dye: { main: 7, top: 5, hair: 2 }, wear: { head: 'phones', eyes: 'stars' } }
};
const PLACE = { cook: 'kitchen', shop: 'market', pizza: 'pizza', style: 'boutique', trick: 'pets', dig: 'beach', swim: 'pool', paint: 'studio', film: 'film', page: 'attic', list: 'market', lamp: 'attic' };
// steps: ['shop', recipe] ['cook', recipe] ['give', place, text] ['spot', count, place] or [job, count]
const TALES = [
  { t: 'The birthday brownie', w: 'pickle', i: 'Captain Pickle has a birthday today and NOBODY remembered. Except me. I am very clever.', s: [['shop', 9], ['cook', 9], ['give', 'beach', 'Bring the brownie to Captain Pickle']], e: 'For me? I am not crying. It is the sea in my eyes!' },
  { t: 'The shy superstar', w: 'zigzag', i: 'Madame Zigzag wants to be a film star, but she hides when she sees a camera.', s: [['style', 1], ['film', 1], ['give', 'film', 'Tell Madame Zigzag her film is ready']], e: 'That is ME? I am magnificent! Again! Again!' },
  { t: 'Candy is bored', w: '', i: 'I have been lying on this rug for ONE HUNDRED hours. Entertain me.', s: [['trick', 1], ['spot', 4, 'pool'], ['miso', 1]], e: 'Purrrr. That was almost as good as a nap.' },
  { t: 'Soup for a sneeze', w: 'noodle', i: 'Professor Noodle caught my sneeze. Oops. He needs something warm.', s: [['shop', 7], ['cook', 7], ['give', 'market', 'Bring the soup to Professor Noodle']], e: 'Slurp! My nose works again! I can smell... cat. Hello, Candy.' },
  { t: 'The empty dance floor', w: 'waffle', i: 'DJ Waffle is giving a party. She has music. She has lights. She forgot the food.', s: [['pizza', 1], ['lamp', 3], ['give', 'pizza', 'Tell DJ Waffle the party can begin']], e: 'Pizza AND lights? This is the best party since my last party!' },
  { t: 'The captain’s lost gold', w: 'pickle', i: 'Captain Pickle buried his treasure somewhere safe. So safe that he cannot find it.', s: [['dig', 1], ['page', 1], ['give', 'beach', 'Give the treasure back to Captain Pickle']], e: 'My treasure! It is only buttons, but they are MY buttons.' },
  { t: 'A very cold night', w: 'waffle', i: 'It is only a little bit cold, but DJ Waffle says her ears are frozen.', s: [['shop', 4], ['cook', 4], ['give', 'film', 'Bring the hot chocolate to DJ Waffle']], e: 'My ears are back! I can hear chocolate!' },
  { t: 'The empty gallery', w: 'zigzag', i: 'Madame Zigzag opened a museum. There is nothing in it. People are confused.', s: [['paint', 1], ['spot', 4, 'boutique'], ['give', 'boutique', 'Show Madame Zigzag your painting']], e: 'It is a masterpiece! I shall look at it until lunch.' },
  { t: 'Professor Noodle’s experiment', w: 'noodle', i: 'Professor Noodle asks: what is the worst food in the world? He wants to taste it. Really.', s: [['shop', 13], ['cook', 13], ['give', 'market', 'Bring The big mistake to Professor Noodle']], e: 'Revolting! Disgusting! May I have the recipe?' },
  { t: 'The great swim', w: 'pickle', i: 'Captain Pickle says no cat can win a swimming race. So YOU will swim. I will shout.', s: [['swim', 1], ['list', 1], ['give', 'beach', 'Tell Captain Pickle how it went']], e: 'Splendid! Next time I shall race you. In a boat.' }
];
const tale = () => save.quest && TALES[save.quest.i % TALES.length];
const things = r => RECIPES[r][0].map(k => FOOD[k][0].toLowerCase()).join(' + ');
const WORDS = { pizza: 'Make pizzas for a whole shift', style: 'Be the stylist for three customers', film: 'Make a film together', trick: 'Teach 3 tricks in a row at trick school', dig: 'Dig up a treasure at the beach', swim: 'Race Adam in the pool', paint: 'Paint a picture and hang it up', page: 'Finish any page in the magical notebook', list: 'Help the shopkeeper remember a list', lamp: 'Switch on 3 lights anywhere', miso: 'Tap Candy for a purr' };
function stepText(s) { return s[0] === 'shop' ? 'Have these in your kitchen: ' + things(s[1]) : s[0] === 'cook' ? `Cook ${RECIPES[s[1]][1].toLowerCase()}: ${things(s[1])}` : s[0] === 'give' ? s[2] : s[0] === 'spot' ? `Touch ${s[1]} things in ${World.nameOf(s[2])}` : WORDS[s[0]]; }
const goal = s => s[0] === 'spot' || s[0] === 'lamp' ? s[1] : 1;
// only adventures whose places are already back from the fog
const able = T => T.s.every(s => { const p = s[0] === 'give' ? s[1] : s[0] === 'spot' ? s[2] : s[0] === 'miso' ? 0 : PLACE[s[0]]; return !p || !window.Town || Town.can(p); }), nextTale = () => { for (let k = 0; k < TALES.length; k++) if (able(TALES[(save.stamps + k) % TALES.length])) return (save.stamps + k) % TALES.length; return -1; };
const myst = () => window.Town && Town.has('office') ? [['The city mystery', () => Mystery.open()]] : [], toTown = ['Go to town', () => { Shops.close(); Town.open(); }, 'gold'];
function begin() { const i = nextTale(); if (i < 0) return; save.quest = { i, at: 0, n: 0, end: 0 }; keep(); check(); }
function advance() { const Q = save.quest, T = tale(); Q.at++; Q.n = 0; keep(); badge(); if (Q.at >= T.s.length) { Q.end = 1; keep(); return; } sfx.key(); toast(`Candy: Step ${Q.at} done! Next: ${stepText(T.s[Q.at])}`); check(); const s = T.s[Q.at]; if (s && s[0] === 'give' && s[1] === World.where() && !$('home').hidden) World.redraw(); }
function check() { const Q = save.quest, T = tale(); badge(); if (!Q || Q.end) return; const s = T.s[Q.at]; if (s && s[0] === 'shop' && RECIPES[s[1]][0].every(k => (save.pantry[k] || 0) + (window.Town ? Town.S.barn[k] || 0 : 0) > 0)) advance(); }
function report(ev, d) { const Q = save.quest; if (!Q || Q.end) return; const s = tale().s[Q.at]; if (!s || s[0] !== ev || (ev === 'cook' && s[1] !== d) || (ev === 'spot' && s[2] !== d)) return; Q.n++; keep(); badge(); if (Q.n >= goal(s)) advance(); }
// a friend waits in the right place when it is time to visit
function friend(room) { const Q = save.quest, T = tale(); if (!Q || Q.end) return null; const s = T.s[Q.at]; return s && s[0] === 'give' && s[1] === room ? FRIEND[T.w] : null; }
function give() { const T = tale(), F = FRIEND[T.w]; if (!friend(World.where())) return; World.bubble('friend', T.e); sfx.star(); const a = document.querySelector('.actor.friend'); if (a) fly(parseFloat(a.style.left), parseFloat(a.style.top) - 25, 'heart', 6); advance(); World.chips(); }
setInterval(() => { const Q = save.quest; if (Q && Q.end === 1 && !$('home').hidden && !document.querySelector('dialog[open]') && !document.querySelector('.pop')) finish(); }, 500);
function finish() {
  const T = tale(); save.stamps++; save.quest = null; const today = new Date().toDateString(), first = save.day !== today; save.day = today; const coins = first ? 25 : 12; let gift = '';
  if (save.stamps % 3 === 0) { const own = id => save.bag[id] || Object.values(save.put).some(l => l.some(o => o.id === id)), left = Object.keys(ITEMS).filter(id => ITEMS[id][1] > 0 && ITEMS[id][1] < 200 && !own(id)); if (left.length) { gift = pick(left); save.bag[gift] = 1; } }
  keep(); badge(); const b = Shops.open('Adventure complete!', 'center'); misoSays(b, T.w ? 'We did it! ' + FRIEND[T.w].name + ' is so happy.' : T.e); money(coins); $('pcoins').textContent = save.coins; const p = el('p', 'prize', `+${coins} coins`); b.append(p); stamps(b);
  if (gift) { const g = el('div', 'gift'); g.innerHTML = ITEMS[gift][3]; b.append(g, el('p', 'bubble', `Three paw stamps! You get a present: ${ITEMS[gift][0].toLowerCase()}. It is in Decorate.`)); }
  sfx.win(); confetti(); row(b, [['Another adventure!', () => { begin(); card(); }, 'gold'], ['That’s all for now', () => Shops.close()]]);
}
const misoSays = (b, t) => { const d = el('div', 'misosays'), i = el('img'); i.src = 'art/p10.webp'; i.alt = 'Candy'; d.append(i, el('p', 'bubble', t)); b.append(d); };
const row = (b, list) => { const r = el('div', 'row'); for (const [t, f, c] of list) { const q = el('button', c || '', t); q.onclick = f; r.append(q); } b.append(r); };
function stamps(b) { const d = el('div', 'stamps'), n = save.stamps % 3 || (save.stamps && !save.quest ? 3 : 0); for (let i = 0; i < 3; i++) { const s = el('i', i < n ? '' : 'no'); s.innerHTML = BIT.paw; d.append(s); } b.append(d); }
function takeMe(s) { const to = s[0] === 'give' ? s[1] : s[0] === 'spot' ? s[2] : s[0] === 'miso' ? 'living' : PLACE[s[0]]; Shops.close(); if (s[0] === 'miso') { const m = save.pets.find(p => p.kind === 'miso'); if (m) m.on = 1; } if (World.where() !== to) World.go(to); else World.redraw(); }
function card() {
  if (!save.quest) { const b = Shops.open('Candy’s adventures', 'center'); if (nextTale() < 0) { misoSays(b, 'Most of the town is still in the fog, so my adventures have to wait. Bring back the shops first. I will supervise. With my eyes closed.'); stamps(b); return row(b, [toTown, ['Secrets', secrets]]); } misoSays(b, save.day === new Date().toDateString() ? 'You already helped me today. Want to do another one? Just for fun?' : 'There you are! I have something VERY important for you to do.'); stamps(b); row(b, [['Yes, let’s go!', () => { begin(); card(); }, 'gold'], ...myst(), ['Secrets', secrets]]); return; }
  const Q = save.quest, T = tale(), b = Shops.open(T.t, 'center'); misoSays(b, T.i); const l = el('ol', 'steps');
  T.s.forEach((s, i) => { const li = el('li', i < Q.at ? 'done' : i === Q.at ? 'now' : '', stepText(s) + (i === Q.at && goal(s) > 1 ? ` (${Q.n} of ${goal(s)})` : '')); l.append(li); }); b.append(l); row(b, [...(Q.end ? [] : [['Take me there!', () => takeMe(T.s[Q.at]), 'gold']]), ...myst(), ['Secrets', secrets]]);
}
function secrets() {
  const b = Shops.open('Golden paws', ''), n = Object.keys(save.paws).length; b.append(el('p', 'bubble', `A golden paw is hidden in every place. ${n < 12 ? `You have found ${n} of 12. Find them all for a very special surprise!` : 'You found them ALL! Nobody has sharper eyes than you.'}`)); const g = el('div', 'grid big'); b.append(g);
  for (const k in HINT) { const c = el('div', 'good' + (save.paws[k] ? ' on' : '')), p = el('div', 'pic' + (save.paws[k] ? '' : ' dimpaw')); p.innerHTML = BIT.paw; c.append(p, el('b', '', World.nameOf(k)), el('span', '', save.paws[k] ? 'Found!' : HINT[k])); g.append(c); }
  row(b, [['Back to Candy', card, 'gold']]);
}
function badge() { const Q = save.quest; $('mission').textContent = Q ? `${Math.min(3, Q.at)}/3` : '!'; $('miso').classList.toggle('new', !Q); }
$('miso').onclick = () => { sfx.meow(); card(); };
function hello() {
  if (save.hello) return; save.hello = 1; keep(); const old = YW.total() > 0 || save.films.length || save.art.length || save.pets.length > 1; const pages = [old ? 'Meow! Lots of new things happened while you were away.' : 'Meow! I am Candy. Welcome to YOUR world!', 'Touch EVERYTHING. The lamps, the bed, the fridge. Some things are hiding a golden paw!', 'Need an idea? Tap my face any time. I always have an adventure for you.']; let i = 0;
  const page = () => { const b = Shops.open(old ? 'Look what’s new!' : 'Hello!', 'center'); misoSays(b, pages[i]); row(b, [[i < 2 ? 'Next' : 'Let’s go!', () => { sfx.meow(); if (++i < 3) page(); else { if (!save.quest) begin(); card(); } }, 'gold']]); }; page();
}
window.Quest = { BIT, fly, spots, touch, hit: report, check, friend, give, badge, hello, SPOTS };
badge();
}
