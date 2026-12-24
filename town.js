// Layla's Town: one house in the fog. The story brings the town back, one building and one game at a time.
window.Town = (() => {
  const { $, el, save, keep, tone, sfx, confetti, ask } = YW, { person, sprite, money, toast, pick, clamp } = World, A = TownArt, T = A.T;
  const N = 18, now = () => Date.now(), root = el('main'); root.id = 'town'; root.hidden = true; document.body.insertBefore(root, $('panel'));
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const box = (p, c, html) => { const d = el('div', c); if (html) d.innerHTML = html; p.append(d); return d; };

  /* ---------- goods: name, worth, town level ---------- */
  const G = { wheat: ['Wheat', 1, 1], tomato: ['Tomato', 2, 1], carrot: ['Carrot', 3, 2], berry: ['Strawberry', 4, 3], chili: ['Chili', 5, 5], egg: ['Egg', 4, 1], milk: ['Milk', 7, 3], flour: ['Flour', 4, 1], granola: ['Granola', 9, 3], bread: ['Bread', 10, 2], ccake: ['Carrot cake', 20, 2], pizza: ['Pizza', 26, 4], cheese: ['Cheese', 16, 3], icecream: ['Ice cream', 18, 3], noodles: ['Noodles', 12, 4], rednoodles: ['Tomato noodles', 20, 4], dragon: ['Dragon noodles', 28, 5] };
  const CROP = { wheat: 12, tomato: 25, carrot: 40, berry: 60, chili: 75 };
  // what each place makes: [good, what it needs, seconds]
  const MAKE = {
    mill: [['flour', { wheat: 2 }, 10], ['granola', { wheat: 2, berry: 1 }, 25]],
    bakery: [['bread', { flour: 2 }, 18], ['ccake', { flour: 1, egg: 1, carrot: 2 }, 32], ['pizza', { flour: 1, tomato: 2, cheese: 1 }, 45]],
    dairy: [['cheese', { milk: 2 }, 25], ['icecream', { milk: 1, berry: 2 }, 35]],
    noodle: [['noodles', { flour: 1, egg: 1 }, 25], ['rednoodles', { noodles: 1, tomato: 2 }, 32], ['dragon', { noodles: 1, chili: 2 }, 45]]
  };
  const PEN = { hen: ['wheat', 2, 'egg', 2, 22, 'The chickens want 2 wheat.'], cow: ['carrot', 2, 'milk', 2, 36, 'The cows want 2 carrots.'] };
  const NEED = [0, 0, 25, 75, 150, 260, 410, 610, 870, 1200, 1600]; // town points for each level
  const RANK = ['', 'Tiny farm', 'Sleepy hamlet', 'Little village', 'Busy village', 'Small town', 'Lively town', 'Proud town', 'Big town', 'Famous town', 'Capital of Everything'];

  /* ---------- the neighbours ---------- */
  const W = Mystery.WHO, F = [
    ['Nana Biscuit', W.nana, ['I baked this morning. And last night. And during breakfast.', 'Have you eaten? You look like you have only eaten twice.']],
    ['Captain Pickle', W.pickle, ['I moved here for the sea view. The seagulls followed me.', 'My house does not float. I checked.']],
    ['Madame Zigzag', W.zigzag, ['I painted my kitchen purple. Then the cat. By accident.', 'This street needs more glitter, darling.']],
    ['Professor Noodle', W.noodle, ['I am testing how loud soup can be.', 'My toaster can now say good morning. It is very rude.']],
    ['Postman Turnip', W.turnip, ['I deliver letters to myself. It is nice to get post.', 'Dogs love me. My trousers do not.']],
    ['DJ Waffle', W.waffle, ['I only play music at night. And in the day.', 'My doorbell is a drum solo.']],
    ['Auntie Sparkle', { sp: 'girl', dye: { main: 3, top: 6, hair: 4 }, wear: { eyes: 'stars', neck: 'scarf' } }, ['I have forty-one cushions and no sofa.', 'Every day is a party if you bring your own balloon.']],
    ['Mister Mumble', { sp: 'adam', dye: { main: 6, top: 5, hair: 1 }, wear: { head: 'cap' } }, ['Mmmbl mmm mbl. ...Sorry. I had bread in my mouth.', 'I grow very small tomatoes. They are called seeds.']],
    ['Doctor Giggles', { sp: 'girl', dye: { main: 5, top: 2, hair: 2 }, wear: { eyes: 'round', head: 'bow' } }, ['Laughing is the best medicine. I am out of the other ones.', 'Say aaah! Now say cheese! Now I am hungry.']],
    ['Uncle Pancake', { sp: 'adam', dye: { main: 3, top: 2, hair: 3 }, wear: { head: 'sunhat' } }, ['I flipped a pancake on Monday. It has not come down yet.', 'My roof is a bit sticky. Do not ask.']],
    ['Lady Thunder', { sp: 'girl', dye: { main: 6, top: 4, hair: 1 }, wear: { back: 'cape' } }, ['I am very quiet. LISTEN HOW QUIET I AM!', 'I raced the truck. The truck cried.']],
    ['Tiny Tim Tam', { sp: 'adam', dye: { main: 4, top: 1, hair: 4 }, wear: { back: 'pack', head: 'party' } }, ['I am on an expedition. To the fridge.', 'I have a pet stone. He is asleep.']],
    ['Queen Bubbles', { sp: 'girl', dye: { main: 7, top: 3, hair: 6 }, wear: { head: 'crown' } }, ['I am the queen of this bathtub.', 'You may bow. Or bring ice cream. Ice cream is better.']],
    ['Bob', { sp: 'adam', dye: { main: 5, top: 3, hair: 0 }, wear: {} }, ['Hello. I am Bob.', 'I like it here. It is very Bob.']]
  ].filter(f => f[1]);
  const WHY = {
    wheat: ['I am building a scarecrow. He is hungry.', 'My hat fell apart. I need to weave a new one.'], tomato: ['I am teaching them to juggle. No, wait. The other way round.', 'My soup is only water so far.'], carrot: ['There is a rabbit in my bed and he will not leave.', 'I want to see in the dark.'], berry: ['It is for jam. I will not eat them all. I promise nothing.', 'I need something red for my painting.'],
    chili: ['My brother said nothing is too hot for him. We will see.', 'I want to breathe fire at the picnic.'], egg: ['I sat on mine. It was an accident. Twice.', 'I want to see who comes out.'], milk: ['The cat drank mine and she is not even sorry.', 'I want a moustache. A white one.'], flour: ['It is going to snow in my kitchen.', 'I dressed up as a ghost and used all of mine.'],
    granola: ['I need a breakfast that is louder than my sister.', 'For the birds. The fancy ones.'], bread: ['The ducks ate mine. All of it. They laughed.', 'I made a sandwich but forgot the outside.'], ccake: ['It is my birthday! It was also my birthday yesterday.', 'A cake that is a vegetable. My mum said yes!'], pizza: ['It is an emergency.', 'Eight slices. One friend. Me.'],
    cheese: ['The mouse in my wall is very polite and has asked for some.', 'I need it for the moon. Long story.'], icecream: ['My tongue is too warm.', 'I dropped mine and then I sat on it.'], noodles: ['I want to knit a scarf I can eat.', 'My hair needs a friend.'], rednoodles: ['I am wearing white today. I like danger.', 'My robot runs on these.'], dragon: ['My dragon has a cold.', 'I want to melt a snowman from far away.']
  };

  /* ---------- the story: Puff the cloud put the whole town in the fog. Every building Layla brings back pushes the fog away a little ----------
     k = the building, w = who asks for it, say = why, do = what to do there, puff = what Puff mumbles afterwards */
  const STORY = [
    { k: 'home', do: [['Solve a page in the magical notebook', 'page', 1]], puff: 'Hmm? Who is drawing down there? Pencils are LOUD.' },
    { k: 'market', w: 0, say: 'I wanted to buy eggs. There is no shop. There is no STREET. So I brought my basket, and I am going to wait right here.', do: [['Help the shopkeeper remember a list', 'list', 1]], puff: 'What is that squeaking? Is that a shopping trolley? I was asleep!' },
    { k: 'barn', w: 7, say: 'Mmmbl. The market is empty. Food grows in the ground, you know. I read it on a carrot.', do: [['Slide your finger over the fields to plant wheat', 'plant', 4], ['Wait a moment, then slide again to pick it', 'reap', 4], ['Sort the harvest in the barn', 'win:barn', 1]], puff: 'Why does my tummy smell tomatoes?' },
    { k: 'mill', w: 3, say: 'Flour is just wheat that has had a very bad day. I need a windmill. And a helmet.', do: [['Turn the sails of the windmill', 'win:mill', 1], ['Make flour for your barn', 'get:flour', 1]], puff: 'Stop that spinning! It tickles my feet!' },
    { k: 'depot', w: 4, say: 'I have nine hundred letters and no truck. My trousers are full. Please help.', do: [['Drive the truck past the ducks', 'win:depot', 1], ['Send food to a neighbour with the truck', 'ship', 1]], puff: 'Beep beep? BEEP BEEP? I was dreaming about a very quiet spoon!' },
    { k: 'cottage', w: 0, say: 'I have been sleeping in the market, between the onions. I would like a bedroom.', do: [['Draw a road to the cottage', 'road', 3], ['Play a game with Nana Biscuit', 'win:cottage', 1]], puff: 'There is a light on in that window. It looks... cosy. I mean ANNOYING.' },
    { k: 'bakery', w: 9, say: 'I can bake a cake as tall as a giraffe. I only need a bakery. And a giraffe, to measure.', do: [['Build a very tall cake', 'win:bakery', 1]], puff: 'Mmm. Is that cake? I am still angry. Save me a slice.' },
    { k: 'hen', w: 10, say: 'MY CHICKENS ARE VERY SHY. THEY NEED A HOUSE. PLEASE SPEAK QUIETLY.', do: [['Catch the eggs', 'win:hen', 1]], puff: 'Four o’clock! They start singing at FOUR O’CLOCK!' },
    { k: 'pets', w: 11, say: 'My pet stone wants a friend. Do you know a place with dogs?', do: [['Teach a pet three tricks at trick school', 'trick', 1]], puff: 'Something licked me. I am a cloud. HOW did it lick me?' },
    { k: 'school', w: 3, say: 'Nobody here knows what seven times eight is. Not even me, and I am a professor. We need a school.', do: [['Fly the rocket at school', 'win:school', 1]], puff: 'Fifty-six. Seven times eight is fifty-six. I am a very educated cloud.' },
    { k: 'icecream', w: 12, say: 'The queen wants ice cream. The queen has wanted ice cream since Tuesday.', do: [['Serve the customers at the ice cream stand', 'win:icecream', 1]], puff: 'People say I look like vanilla. That is not a compliment. ...Is it?' },
    { k: 'boutique', w: 2, say: 'Darling, everybody is wearing brown. BROWN! Build me a boutique before I faint.', do: [['Be the stylist for three customers', 'style', 1]], puff: 'Do they have hats for clouds? I am only asking for a friend.' },
    { k: 'playground', w: 11, say: 'I jumped on my bed so hard that now I am not allowed to have a bed.', do: [['Jump as high as you can', 'win:playground', 1]], puff: 'Somebody jumped all the way up here and waved at me. Nobody ever waves at me.' },
    { k: 'pizzeria', w: 'adam', say: 'This is an emergency. I have been hungry for ELEVEN minutes.', do: [['Work a shift in Kitchen Rush', 'pizza', 1]], puff: 'I smell melted cheese. Nobody can sleep when there is melted cheese.' },
    { k: 'library', w: 7, say: 'I was reading in the rain. Now my book is soup. Books need a roof.', do: [['Catch the runaway letters', 'win:library', 1]], puff: 'A library! Finally something QUIET. Do they have a book about clouds?' },
    { k: 'pool', w: 1, say: 'A captain with no water is just a man in a hat.', do: [['Race Adam in the swimming pool', 'swim', 1]], puff: 'I made that water, you know. Out of rain. You are welcome.' },
    { k: 'fountain', w: 6, say: 'This town needs something that sparkles. Apart from me.', do: [['Splash the ducks in the fountain', 'win:fountain', 1], ['Make a neighbour very happy: 3 hearts', 'smile', 1]], puff: 'The ducks said good morning to me. I said it back. By accident.' },
    { k: 'pitch', w: 'adam', say: 'I am the best goalkeeper in this town. There is no goal, so nobody can prove me wrong.', do: [['Score against Adam', 'win:pitch', 1]], puff: 'GOOOAL! I mean... shhh.' },
    { k: 'cow', w: 8, say: 'This cow ate my hat, my homework and my left shoe. She needs a place of her own.', do: [['Jump over the fences with the cow', 'win:cow', 1]], puff: 'Moo. Sorry. It is catchy.' },
    { k: 'dairy', w: 9, say: 'I have a cow now, so I have milk. I carry it in my pockets. It is not going well.', do: [['Fill the bottles in the dairy', 'win:dairy', 1]], puff: 'Milk is white, soft and lovely. We are basically cousins.' },
    { k: 'noodle', w: 3, say: 'At last, my life’s dream! A noodle that is longer than the road!', do: [['Make the longest noodle', 'win:noodle', 1]], puff: 'I slurped one. Do not tell anybody. It took nine minutes.' },
    { k: 'film', w: 2, say: 'I have written a film. It is nine hours long and I play everybody.', do: [['Make a film', 'film', 1]], puff: 'Is there a part for a cloud? A small one. With only a few lines. Or many.' },
    { k: 'clock', w: 4, say: 'I am always late, because nobody in this town knows what time it is.', do: [['Copy the bells of the clock tower', 'win:clock', 1]], puff: 'Bing bong! Is it that late already? Funny. I have not slept at all, and I am not even tired.' },
    { k: 'beach', w: 1, say: 'I buried my treasure on the beach. Then the beach went missing. Typical.', do: [['Dig up a treasure', 'dig', 1]], puff: 'Here is your beach back. I was lying on it. Sorry about the shape.' },
    { k: 'office', w: 'miso', say: 'Things keep disappearing in this town, and this time it was NOT me. We need a detective office. With cushions.', do: [['Open your first case', 'case', 1]], puff: 'I did NOT take anything! Well. One town. But I gave it back!' },
    { k: 'funfair', w: 'puff', say: 'I have to tell you something. I was never tired. I was lonely up there. Could we build something... LOUD?', do: [['Fly with Puff at the funfair', 'win:funfair', 1]], puff: 'That was the best day of my whole life. Can I stay? I promise to rain only on Mondays.' }
  ];
  const ROOM = { home: 'living', market: 'market', boutique: 'boutique', pets: 'pets', pizzeria: 'pizza', film: 'film', beach: 'beach' }, FROM = { list: ['market', () => Shops.list()], style: ['boutique', () => Shops.stylist()], trick: ['pets', () => Shops.tricks()], pizza: ['pizza', () => Rush.menu()], film: ['film', () => Shops.film()], dig: ['beach', () => Shops.dig()], dinner: ['kitchen', () => Shops.guest()] };
  const nameK = k => T[k][0].toLowerCase(); STORY.forEach((c, i) => { if (i) c.do.unshift([(c.k === 'cottage' ? 'Build a ' : 'Build the ') + nameK(c.k), 'b:' + c.k, 1]); });

  /* ---------- the town as it is saved ---------- */
  const blank = () => ({ v: 2, name: '', xp: 0, lv: 1, barn: { wheat: 2 }, cap: 40, roads: '', seed: 'wheat', ch: 0, st: 0, got: 0, told: 0, orders: [], truck: null, sent: 0, b: [
    { k: 'home', x: 7, y: 10 }, { k: 'tree', x: 1, y: 2 }, { k: 'tree', x: 3, y: 0 }, { k: 'tree', x: 14, y: 0 }, { k: 'blossom', x: 16, y: 1 }, { k: 'tree', x: 17, y: 12 }, { k: 'flowers', x: 6, y: 12 }, { k: 'flowers', x: 10, y: 12 }, { k: 'tree', x: 0, y: 8 }, { k: 'blossom', x: 17, y: 8 }] });
  // the first town was built all at once: it is kept in the save, its coins come back, and the story starts with one house
  if (save.town && !(save.town.v > 1)) { const o = save.town1 = save.town, back = (o.b || []).filter(b => T[b.k]).reduce((a, b) => a + ({ funfair: 420, pool: 220, pitch: 220 }[b.k] || T[b.k][4]), 0) - 72; save.town = Object.assign(blank(), { name: o.name || '', barn: o.barn || {}, cap: o.cap || 40, xp: o.xp || 0, lv: o.lv || 1, back: Math.max(0, back) }); save.coins += Math.max(0, back); }
  const S = save.town = Object.assign(blank(), save.town); S.b = S.b.filter(b => T[b.k]);
  let grid = new Uint8Array(N * N), occ = new Array(N * N).fill(null), order = [], later = 0;
  if (S.roads.length === N * N) grid = Uint8Array.from(S.roads, c => +c); else { for (let x = 4; x <= 13; x++) grid[x + 15 * N] = 1; for (let y = 13; y < N; y++) grid[8 + y * N] = 1; }
  // how much of the island is out of the fog
  const free = () => S.ch >= STORY.length ? 99 : 4.55 + S.ch * 0.36, far = (x, y) => Math.max(Math.abs(x - 8.5), 13 - y), clear = (x, y) => far(x, y) <= free();
  // the streets of the town: they grow when the fog goes back. PLAN says from which chapter on a tile may be a street.
  const PLAN = new Uint8Array(N * N).fill(99); { const lane = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { let c = ch; while (c < 26 && far(x, y) > 4.55 + c * 0.36) c++; PLAN[x + y * N] = Math.min(PLAN[x + y * N], c); } }; lane(4, 13, 15, 15, 0); lane(8, 8, 13, 17, 0); lane(12, 12, 9, 14, 3); lane(4, 12, 9, 9, 4); lane(4, 4, 9, 14, 6); lane(1, 16, 15, 15, 5); lane(1, 16, 9, 9, 7); lane(12, 12, 4, 8, 9); lane(4, 4, 4, 8, 11); lane(1, 16, 4, 4, 11); }
  function grow() { if (S.grown === S.ch) return 0; const from = S.grown === undefined ? 0 : S.grown; S.grown = S.ch; let n = 0, more = 1; while (more) { more = 0; for (let i = 0; i < N * N; i++) { const x = i % N, y = i / N | 0; if (grid[i] & 1 || PLAN[i] > S.ch || PLAN[i] <= from || tileAt(x, y)) continue; if ([[1, 0], [0, 1], [-1, 0], [0, -1]].some(([a, b]) => roadAt(x + a, y + b) & 1)) { grid[i] = grid[i] === 2 ? 3 : 1; n++; more = 1; } } } if (n) { rev++; mark(); } return n; }
  const flush = () => { if (!later) return; clearTimeout(later); later = 0; S.roads = grid.join(''); keep(); };
  const mark = () => { if (!later) later = setTimeout(() => { later = 1; flush(); }, 500); };
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const W2 = b => b.f ? T[b.k][2] : T[b.k][1], D2 = b => b.f ? T[b.k][1] : T[b.k][2];
  const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N, tileAt = (x, y) => inside(x, y) ? occ[x + y * N] : null, roadAt = (x, y) => inside(x, y) ? grid[x + y * N] : 0;
  function layout() { rev++; // who stands where, and who is drawn first
    occ = new Array(N * N).fill(null); for (const b of S.b) if (b !== (ghost && ghost.old)) for (let x = b.x; x < b.x + W2(b); x++) for (let y = b.y; y < b.y + D2(b); y++) if (inside(x, y)) occ[x + y * N] = b;
    const L = S.b.filter(b => b !== (ghost && ghost.old)).map(b => ({ b, x: b.x, y: b.y, X: b.x + W2(b), Y: b.y + D2(b) })).sort((p, q) => p.X + p.Y - q.X - q.Y), seen = new Set(), out = [];
    const behind = (p, q) => (p.X <= q.x || p.Y <= q.y) && !(q.X <= p.x || q.Y <= p.y), visit = p => { if (seen.has(p)) return; seen.add(p); for (const q of L) if (q !== p && !seen.has(q) && behind(q, p)) visit(q); out.push(p); }; L.forEach(visit); order = out;
  }
  const canPut = (k, x, y, f, own) => { const w = f ? T[k][2] : T[k][1], d = f ? T[k][1] : T[k][2]; for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (!inside(i, j) || !clear(i, j) || (tileAt(i, j) && tileAt(i, j) !== own) || roadAt(i, j)) return false; return true; };

  const have = k => S.barn[k] || 0, stock = () => Object.values(S.barn).reduce((a, v) => a + v, 0), room = () => S.cap - stock();
  const put = (k, n) => { S.barn[k] = have(k) + n; if (S.barn[k] <= 0) delete S.barn[k]; mark(); hud(); };
  const enough = q => Object.keys(q).every(k => have(k) >= q[k]), count = k => S.b.filter(b => b.k === k).length;
  const maxFields = () => 6 + S.lv * 2;
  function xp(n) { S.xp += n; mark(); hud(); if (S.lv < 10 && S.xp >= NEED[S.lv + 1]) lvlUp = 1; }
  let lvlUp = 0;
  function levelUp() {
    lvlUp = 0; S.lv++; const coins = 10 + S.lv * 5, row = el('div', 'tnew'); for (const k in T) if (T[k][5] === S.lv && (T[k][6] === 'Pretty' || (T[k][6] === 'Homes' && k !== 'cottage'))) box(row, 'pic', A.card(k)); for (const k in G) if (G[k][2] === S.lv) box(row, 'pic', A.good(k)); hud(); sfx.win(); money(coins); mark();
    ask('Level ' + S.lv + ': ' + RANK[S.lv] + '!', `${row.children.length ? 'New things are waiting for you. ' : ''}You can have ${maxFields()} fields now. +${coins} coins!`, [['Hooray!', () => { if (lvlUp) levelUp(); }]], row); confetti(); if (S.lv < 10 && S.xp >= NEED[S.lv + 1]) lvlUp = 1;
  }

  /* ---------- the story moves on ---------- */
  const cur = () => STORY[S.ch], task = () => cur() && cur().do[S.st], built = k => S.b.some(b => b.k === k && !b.site), mood = () => S.ch < 1 ? 0 : S.ch < 5 ? 1 : S.ch < 11 ? 2 : S.ch < 20 ? 3 : 4;
  const already = t => t[1].startsWith('b:') ? +built(t[1].slice(2)) : t[1] === 'smile' ? +homes().some(h => !h.site && hearts(h).n > 2) : t[1] === 'case' ? +!!(save.myst && (save.myst.cur || save.myst.n)) : 0;
  let quiet = 0; const hush = ms => quiet = Math.max(quiet, now() + ms);
  function hit(ev, n = 1) { wishHit(ev, n); const t = task(); if (!t || (t[1] !== ev && !(t[1] === 'reap' && ev.startsWith('reap:')))) return; S.got += n; mark(); step(); }
  function step() {
    let t; while ((t = task()) && Math.max(S.got, already(t)) >= t[2]) { S.st++; S.got = 0; xp(6); sfx.star(); hush(1300); mark(); const nx = task(); toast(nx ? 'Done! Next: ' + nx[0] : root.hidden ? 'Story: done! Go and look at the town.' : 'Done!'); if (!root.hidden) { goalN.classList.remove('hopw'); void goalN.offsetWidth; goalN.classList.add('hopw'); } } hud();
  }
  const puffPic = m => { const d = el('div', 'puffpic'); d.innerHTML = A.puff(m); return d; }, faceOf = w => { const d = el('div', 'asker'); if (w === 'puff') d.innerHTML = A.puff(3); else if (w === 'miso') d.innerHTML = '<img src="art/p10.webp" alt="Miso">'; else if (w === 'adam') d.append(person('adam', save.dye.adam, save.wear.adam)); else { const q = F[w][1]; d.append(person(q.sp, q.dye, q.wear)); } return d; };
  const whoName = w => w === 'puff' ? 'Puff' : w === 'miso' ? 'Miso' : w === 'adam' ? 'Adam' : F[w][0];
  const pages = (L, then) => { const go1 = i => { const [t, x, b, e] = L[i]; ask(t, x, [[b, () => i + 1 < L.length ? go1(i + 1) : then && then()]], e); }; go1(0); };
  function turn() { // when nothing else is going on, the story says what happens next
    if (lvlUp) return levelUp(); const c = cur(); if (!c) return news(); if (S.told && task() && already(task()) >= task()[2]) return step();
    if (S.st >= c.do.length) {
      const last1 = S.ch === STORY.length - 1, pay = last1 ? 200 : 14 + Math.round(T[STORY[S.ch + 1].k][4] * 0.65), on = () => { S.ch++; S.st = S.got = S.told = 0; if (grow() > 2) setTimeout(() => toast('Look, there is a new street!'), 900); money(pay); xp(12); mark(); flush(); people(); hud(); aim = null; fly(S.b.find(b => b.k === 'home')); cam.z *= 0.97; hush(last1 ? 60e3 : 2300); sfx.zoom(); };
      if (!last1) return ask(S.ch ? `The ${nameK(c.k)} is back!` : 'The notebook is glowing!', `Puff: “${c.puff}”`, [[`Push the fog back! +${pay} coins`, on]], puffPic(mood()));
      return pages([['The funfair is open!', `Puff: “${c.puff}”`, 'Of course you can stay!', puffPic(4)], ['The whole town is back', 'Every building, every neighbour and every duck. You did all of this yourself, starting with one little house!', 'Hooray!', faceOf('miso')], ['This town is yours now', 'Build more houses, plant trees, beat your records and solve new mysteries. Every game gets a little harder each time you win.', 'Let’s celebrate!']], () => { on(); confetti(); for (let i = 0; i < 9; i++) setTimeout(() => { if (!root.hidden) { burst(4 + Math.random() * 10, 4 + Math.random() * 10, 26); tone(200 + Math.random() * 300, 0.3, 'triangle', 900); } }, i * 420); });
    }
    if (S.told) return news(); S.told = 1; mark();
    if (!S.ch) { S.told = 0; return pages([['Where did everybody go?', 'You wake up, you open the door, and the town is GONE. The market, the pizza place, the school, everything. There is only fog. And one house: yours.', 'Oh no!', faceOf('miso')], ['Shhhhh!', 'Puff the cloud: “Your town was much too noisy. So I tucked it into the fog. Now I am going to sleep. Good night.”', 'Wait! Give it back!', puffPic(0)], ['One building at a time', `Miso: “I know what to do. The magical notebook in our attic can draw anything. Solve a page, and we will bring the town back, one building at a time!”${S.back ? ` (Everything you spent on your first town is back in your purse: ${S.back} coins.)` : ''}`, 'Let’s start!', faceOf('miso')]], () => { S.told = 1; S.back = 0; mark(); showGoal(); }); }
    const extra = el('div', 'askrow'); extra.append(faceOf(c.w)); box(extra, 'pic', A.card(c.k)); ask(whoName(c.w), `“${c.say}”`, [['Let’s build it!', () => shelf('Story')], ['In a minute', () => {}]], extra);
  }
  function showGoal() {
    const t = task(); if (!cur()) return next().go(); if (!t) return; const e = t[1], [a, k] = e.split(':');
    if (a === 'b') { const b = S.b.find(q => q.k === k && q.site); if (b) { fly(b); b.hop = now(); return toast('Tap it to build it!'); } return shelf('Story'); }
    if (e === 'page') { hide(); World.room('attic'); return YW.show('book'); } if (a === 'win') return Play.start(k); if (e === 'swim') return Shops.swim(); if (e === 'case') return Mystery.open(); if (FROM[e]) return enterRoom(FROM[e][0], FROM[e][1]);
    if (e === 'road') { const h = S.b.find(b => b.k === 'cottage'); if (h) fly(h); return roads(); } if (e === 'ship') return board();
    if (e === 'smile') { const f = homes()[0]; if (f) { fly(f); house(f); } return; } if (a === 'get') { const b = S.b.find(q => MAKE[q.k] && MAKE[q.k].some(r => r[0] === k)); if (b) { fly(b); factory(b); } return; }
    const f = S.b.find(b => b.k === 'field'); if (f) fly(f); seeds();
  }

  /* ---------- happy neighbours ---------- */
  const homes = () => S.b.filter(b => T[b.k][6] === 'Homes'), gap = (a, b) => Math.max(a.x - b.x - W2(b), b.x - a.x - W2(a), a.y - b.y - D2(b), b.y - a.y - D2(a), 0);
  function edge(b) { const L = []; for (let x = b.x; x < b.x + W2(b); x++) L.push([x, b.y - 1], [x, b.y + D2(b)]); for (let y = b.y; y < b.y + D2(b); y++) L.push([b.x - 1, y], [b.x + W2(b), y]); return L; }
  function hearts(h) {
    const near = (test, r) => S.b.filter(b => b !== h && !b.site && test(b) && gap(b, h) <= r), road = edge(h).some(([x, y]) => roadAt(x, y) & 1), fun = near(b => T[b.k][6] === 'Fun', 4), green = near(b => T[b.k][6] === 'Pretty', 2), smell = near(b => PEN[b.k] || (MAKE[b.k] && b.k !== 'bakery'), 0);
    const L = [[road, 'A road to the door', 'No road to the door'], [fun.length, fun.length ? T[fun[0].k][0] + ' nearby' : '', 'Nothing fun nearby'], [green.length > 1, 'Pretty trees and flowers', 'Wants two pretty things close by']]; const n = L.filter(q => q[0]).length;
    if (smell.length) L.push([0, '', smell[0].k === 'cow' ? 'The cows moo all night. Right next door!' : smell[0].k === 'hen' ? 'The chickens wake me at four!' : 'It is noisy next to the ' + T[smell[0].k][0].toLowerCase()]);
    const ate = save.fed && save.fed[h.who]; if (ate) L.push([1, 'Loves your cooking', '']); return { n: Math.min(3, Math.max(0, n - (smell.length ? 1 : 0)) + (ate ? 1 : 0)), L };
  }
  const rent = b => b.k === 'cloudhouse' ? 6 : T[b.k][6] === 'Homes' ? 2 + hearts(b).n * 2 + (b.k === 'cottage' ? 0 : b.k === 'townhouse' ? 2 : 5) : Math.round(T[b.k][4] / 25) + 1, RENT = 240e3;
  const heartRow = n => [1, 2, 3].map(i => `<svg viewBox="-1 2 26 22">${`<path d="M12 22C-2 12 3 3 8 4Q11 5 12 8Q13 5 16 4C21 3 26 12 12 22Z" fill="${i <= n ? '#ff4d7d' : '#e3dbef'}" stroke="#2d1b4e" stroke-width="2"/>`}</svg>`).join('');

  /* ---------- pictures: every drawing is turned into a sharp bitmap for the current zoom ---------- */
  const pics = {}; let need = 2;
  function pic(key, make) {
    let p = pics[key]; if (!p) { p = pics[key] = { at: {} }; const s = make(), m = s.match(/viewBox="(\S+) (\S+) (\S+) (\S+)"/).slice(1).map(Number); p.box = m; p.im = new Image(); p.im.onload = () => p.ok = 1; p.im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg width="${m[2] * 2}" height="${m[3] * 2}" `)); }
    if (!p.ok) return null; let c = p.at[need]; if (!c) { c = p.at[need] = document.createElement('canvas'); c.width = Math.ceil(p.box[2] * need); c.height = Math.ceil(p.box[3] * need); c.getContext('2d').drawImage(p.im, 0, 0, c.width, c.height); } p.c = c; return p;
  }
  const paint = p => { if (p) g.drawImage(p.c, p.box[0], p.box[1], p.box[2], p.box[3]); };
  const men = {};
  function man(key, sp, dye, wear) { // a whole person, clothes and all, as one small bitmap
    const id = key + sp + JSON.stringify([dye, wear]); if (men[id]) return men[id].c ? men[id] : null; const m = men[id] = {}, [w, h] = HEADS[sp];
    const over = s => new Promise(ok => { if (!s) return ok(); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace(/viewBox="[^"]*"/, `viewBox="-60 -70 ${w + 120} ${h + 90}" width="${(w + 120) / 2}" height="${(h + 90) / 2}"`)); });
    sprite(sp, dye).then(u => { const i = new Image(); i.onload = async () => { const a = await over(wearSvg(sp, wear, 1)), b = await over(wearSvg(sp, wear, 0)), c = document.createElement('canvas'); c.width = (w + 120) / 2; c.height = (h + 90) / 2; const x = c.getContext('2d'); if (a) x.drawImage(a, 0, 0); x.drawImage(i, 30, 35, w / 2, h / 2); if (b) x.drawImage(b, 0, 0); m.w = w + 120; m.h = h + 90; m.c = c; }; i.src = u; }); return null;
  }

  /* ---------- screen ---------- */
  const GIFT = svg('0 0 64 64', B(9, 28, 46, 30, 4, '#ff5fa2') + B(6, 18, 52, 13, 4, '#ff8fc0') + P('M27 18H37V58H27Z', '#fff') + P('M32 18C20 18 16 4 25 5C31 6 32 14 32 18C32 14 33 6 39 5C48 4 44 18 32 18Z', '#fff')), WSTAR = svg('0 0 64 64', C(32, 32, 29, '#fff') + P(starD(32, 33, 19), '#ffc933'));
  root.innerHTML = '<canvas id="tcv" aria-label="Your town"></canvas>'; let fresh1 = 0; const cv = root.firstChild, front2 = cv.getContext('2d'), under2 = document.createElement('canvas'), back2 = under2.getContext('2d'); let g = front2;
  const head = box(root, 'thead'), back = btn(head, '‹', leave, 'round'), title = btn(head, '', rename, 'ttitle'); back.innerHTML = svg('0 0 64 64', P('M8 32L32 10L56 32V56H8Z', '#ffd3e4') + P('M4 34L32 8L60 34', 'none', 'stroke="#2d1b4e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"') + P('M26 56V40H38V56Z', '#ff5fa2')); back.setAttribute('aria-label', 'Go into the house');
  const lvN = btn(head, '', about, 'chip tlv'), coinN = box(head, 'chip', '<i class="coinic"></i><b id="tcoins"></b>');
  const goalN = btn(root, '', showGoal, 'tgoal'), zoom = box(root, 'tzoom'); goalN.innerHTML = '<img src="art/p10.webp" alt=""><span></span><b></b>';
  btn(zoom, '+', () => zoomBy(1.3), 'round').setAttribute('aria-label', 'Closer'); btn(zoom, '−', () => zoomBy(1 / 1.3), 'round').setAttribute('aria-label', 'Further away'); const todayB = btn(zoom, '', today, 'round today'); todayB.setAttribute('aria-label', 'Wishes, festival and cups'); btn(zoom, '♪', () => Music.panel(), 'round').setAttribute('aria-label', 'Music and sounds'); todayB.innerHTML = `<i>${GIFT}</i><b class="tdot"></b>`;
  const bar = box(root, 'twbar'), tray = box(root, 'ttray'); tray.hidden = true;
  const seedB = btn(bar, '', () => tray.dataset.t === 'seeds' && !tray.hidden ? shut() : seeds()), orderB = btn(bar, '', board), barnB = btn(bar, '', barn), buildB = btn(bar, '', () => shelf(), 'gold'), roadB = btn(bar, '', roads);
  const face = (b, html, t) => b.innerHTML = `<i>${html}</i><span>${t}</span>`;
  const ROAD = svg('0 0 64 64', P('M20 60L28 6H36L44 60Z', '#8f86b8') + P('M32 12V20M32 28V38M32 46V56', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"')), HAMMER = svg('0 0 64 64', P('M14 56L38 26L44 31L21 61Z', '#c98f55') + P('M24 14L34 6L56 24L50 34L40 26L34 30Z', '#8fa2c9')), LETTER = svg('0 0 64 64', B(6, 14, 52, 38, 6, '#fff') + P('M8 18L32 38L56 18', 'none') + C(48, 44, 8, '#ff5fa2'));
  face(orderB, LETTER, 'Orders'); face(buildB, HAMMER, 'Build'); face(roadB, ROAD, 'Roads'); orderB.append(el('b', 'tdot', ''));
  let shown = '';
  function hud() {
    const L = S.lv, a = NEED[L], b = NEED[L + 1] || S.xp || 1, k = clamp((S.xp - a) / (b - a || 1), 0, 1), gl = task(), ready = S.orders.filter(o => enough(o.q)).length; const st = stock();
    const key = [S.name, L, k, save.coins, S.ch, S.st, S.got, S.b.length, ready, st, S.cap, S.seed, !!S.truck, fresh1, cur() ? "" : next().t].join(); if (key === shown) return; shown = key;
    title.textContent = S.name || 'Layla’s Town'; lvN.innerHTML = `<i class="star"></i><b>${L}</b><u><s style="width:${Math.round(k * 100)}%"></s></u>`; lvN.setAttribute('aria-label', `Town level ${L}`); $('tcoins').textContent = save.coins;
    goalN.querySelector('span').textContent = gl ? gl[0] : cur() ? 'Something is happening...' : next().t; { const n = todo(), d = todayB.querySelector('.tdot'); todayB.hidden = !S.wish && !S.fest; d.textContent = n; d.hidden = !n; } goalN.querySelector('b').textContent = gl && gl[2] > 1 ? `${Math.min(S.got, gl[2])}/${gl[2]}` : '';
    face(seedB, A.good(S.seed), 'Seeds'); face(barnB, A.card('barn'), `${st}/${S.cap}`); barnB.classList.toggle('full', st >= S.cap); const d = orderB.querySelector('.tdot'); d.textContent = ready || ''; d.hidden = !ready || !!S.truck; seedB.hidden = barnB.hidden = !built('barn'); orderB.hidden = !built('depot'); roadB.hidden = S.ch < 5; buildB.classList.toggle('calls', !!gl && gl[1].startsWith('b:') && !S.b.some(b => b.site));
  }
  /* ---------- every day three wishes, every week a festival, and cups for the games ---------- */
  const PRIZE = Object.keys(T).filter(k => T[k][8]), WIN = PRIZE.filter(k => k !== 'goldpot'), FESTS = ['The Jumping Jelly Festival', 'The Loudest Festival', 'The Golden Duck Festival', 'The Pancake Festival', 'The Upside-Down Festival', 'The Sparkle Festival'], MEDAL = [3, 6, 8];
  S.prize = S.prize || {}; S.saw = S.saw || {}; let ahead = 0, shower = null;
  const dayN = () => Math.floor((now() - new Date().getTimezoneOffset() * 6e4) / 864e5) + ahead, week = () => Math.floor((dayN() - 2) / 7); // a new festival every Saturday
  const gameKs = () => STORY.map(c => c.k).filter(k => built(k) && Play.title(k)), mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const today1 = () => S.wish && S.wish.d === dayN() ? S.wish.L : [], fest1 = () => S.fest && S.fest.w === week() ? S.fest : null, festSum = f => f.s.reduce((a, v) => a + v, 0);
  const wisher = c => c.h && today1().find(w => !w.ok && w.w === c.h.who);
  const givable = w => !w.ok && w.g && have(w.g) >= w.n;
  const todo = () => today1().filter(w => !w.ok).length + (fest1() && festSum(fest1()) < MEDAL[2] ? 1 : 0);
  const PLACE = { dinner: ['home', 'Cook dinner for a guest', 'Somebody in this town is always hungry. Can you cook dinner for a guest?'], list: ['market', 'Help the shopkeeper remember a list', 'I sent my cat to the market. He came back with a balloon. Can you help the shopkeeper?'], trick: ['pets', 'Teach a pet three tricks', 'My cushion is jealous of the dogs. Please teach a pet some tricks!'], style: ['boutique', 'Be the stylist for three customers', 'Everybody looks the same today. Can you dress three customers?'], pizza: ['pizzeria', 'Work a shift in Kitchen Rush', 'I ordered a pizza yesterday. I am still standing here. Please help in the kitchen!'], film: ['film', 'Make a film', 'I have popcorn but no film. Can you make one?'], dig: ['beach', 'Dig up a treasure', 'I lost my lucky sock on the beach. It is probably treasure by now.'], swim: ['pool', 'Race Adam in the pool', 'Adam says he is a fish. Please race him.'] };
  function newWishes() { // one game, one thing from the farm, one thing to do in town
    const who = [...mix(homes().filter(h => !h.site).map(h => h.who))].filter((v, i, a) => a.indexOf(v) === i); for (const i of mix(F.map((_, j) => j))) if (!who.includes(i)) who.push(i); const last = S.wish ? S.wish.L.map(w => w.e || w.g) : [], best = L => { const q = L.filter(e => !last.includes(e)); return pick(q.length ? q : L); }, L = [];
    { const e = best(gameKs().flatMap(k => ['win:' + k, 'good:' + k])), [a, k] = e.split(':'), good = a === 'good', t = Play.title(k); L.push({ e, n: 1, t: good ? `Get two stars in “${t}”` : `Win a star in “${t}”`, say: pick([`I told everybody you are the best at “${t}”. Please do not make me a liar.`, `I tried “${t}” and fell asleep. Can you show me how it is done?`, `If you win “${t}” today, I will dance on my roof.`]) }); }
    { const L1 = Object.keys(G).filter(k => source(k) && G[k][1] < 21), k = best(L1), n = CROP[k] ? 4 : G[k][1] < 11 ? 2 : 1; if (k) L.push({ g: k, n, t: `Bring ${n} × ${G[k][0].toLowerCase()}`, say: `${WHY[k][Math.floor(Math.random() * 2)]}` }); }
    { const can1 = Object.keys(PLACE).filter(e => built(PLACE[e][0]) && (e !== 'dinner' || S.ch > 6)), o = [...can1, 'deco', ...(built('depot') ? ['ship'] : []), ...(built('cloudhouse') ? ['rain'] : [])], e = best(o); L.push(e === 'deco' ? { e, n: 2, t: 'Put two pretty things in the town', say: 'I looked out of my window and saw nothing pretty. Only myself. Could you add two pretty things?' } : e === 'ship' ? { e, n: 1, t: 'Send a truck to a neighbour', say: 'I love the sound of the truck. Beep beep! Please send it out once.' } : e === 'rain' ? { e, n: 1, t: 'Ask Puff to rain on the fields', say: 'My umbrella is new and it has never been wet. Please ask Puff for some rain!' } : { e, n: 1, t: PLACE[e][1], say: PLACE[e][2] }); }
    L.forEach((w, i) => { w.w = who[i]; w.c = 12 + S.lv * 2 + i * 2; w.a = 0; }); S.wish = { d: dayN(), L, gift: 0 }; fresh1++; mark(); hud();
  }
  function granted(w) { w.ok = 1; S.wn = (S.wn || 0) + 1; fresh1++; money(w.c); xp(5); sfx.star(); mark(); hud(); const c = crowd.find(c => c.h && c.h.who === w.w); if (c && !root.hidden) { c.hop = now(); burst(c.x, c.y, 12); } setTimeout(() => toast(`Wish granted! ${F[w.w][0]} is so happy. +${w.c} coins`), root.hidden ? 1500 : 500); }
  function wishHit(ev, n) { for (const w of today1()) if (!w.ok && w.e === ev && (w.a += n) >= w.n) granted(w); }
  function doWish(w) { // the button next to a wish takes you there
    Shops.close(); const [a, k] = (w.e || '').split(':'); if (w.g) { const b = S.b.find(q => MAKE[q.k] && MAKE[q.k].some(r => r[0] === w.g)) || S.b.find(q => PEN[q.k] && PEN[q.k][2] === w.g) || S.b.find(q => q.k === 'field'); if (CROP[w.g]) S.seed = w.g; if (b) { fly(b); if (CROP[w.g]) seeds(); else if (MAKE[b.k]) factory(b); else visit(b); } return toast(hint({ [w.g]: 999 })); }
    if (a === 'win' || a === 'good') return Play.start(k); if (a === 'deco') return shelf('Pretty'); if (a === 'ship') return board(); if (a === 'rain') return puffHome(); if (a === 'swim') return Shops.swim(); if (FROM[a]) return enterRoom(...FROM[a]);
  }
  function today() {
    const d = Shops.open('Today in town', ''), D = box(d, 'today1'), L = today1(), f = fest1();
    if (L.length) { D.append(el('h3', 'thd', L.every(w => w.ok) ? 'All wishes granted!' : 'Three wishes')); for (const w of L) { const q = F[w.w], c = box(D, 'torder' + (w.ok ? ' did' : '')), p = box(c, 'twho'); p.append(person(q[1].sp, q[1].dye, q[1].wear)); const t = box(c, 'ttext'); t.append(el('b', '', w.t + (w.n > 1 && !w.g && !w.ok && w.a ? ` (${w.a}/${w.n})` : ''))); t.append(el('p', '', w.ok ? `${q[0]}: “Thank you, thank you, thank you!”` : `${q[0]}: “${w.say}”`)); if (w.g && !w.ok) box(t, '', needs({ [w.g]: w.n }));
      if (w.ok) box(c, 'tick', '✓'); else { const r = box(c, 'tpay', `<span><i class="coinic"></i>${w.c}</span>`); if (w.g && enough({ [w.g]: w.n })) btn(r, 'Give', () => { if (have(w.g) < w.n) return; put(w.g, -w.n); granted(w); today(); }, 'gold'); else btn(r, 'Go', () => doWish(w), 'gold'); } }
      if (!L.every(w => w.ok)) D.append(el('p', 'bubble', 'Grant all three and there is a present for you!')); else D.append(el('p', 'bubble', 'Three new wishes come tomorrow.')); }
    if (f) { const n = festSum(f); D.append(el('h3', 'thd', FESTS[((f.w % 6) + 6) % 6])); D.append(el('p', 'bubble', `Play the three festival games. You have ${n} of 9 stars! A new festival starts every Saturday.`));
      const m = box(D, 'medals'); MEDAL.forEach((s, i) => box(m, n >= s ? 'yes' : '', `${A.cup(i + 1)}${s} stars<br>${['40 coins', 'a prize', 'another prize'][i]}`));
      f.g.forEach((k, i) => { const c = box(D, 'torder' + (f.s[i] > 2 ? ' did' : '')); box(c, 'gpic', A.card(k)); const t = box(c, 'ttext'); t.append(el('b', '', Play.title(k))); box(t, 'stars', [0, 1, 2].map(j => `<i class="star${f.s[i] > j ? '' : ' no'}"></i>`).join('')); btn(box(c, 'tpay'), 'Play!', () => { Shops.close(); Play.start(k); }, 'gold'); }); }
    const r = box(d, 'row'); btn(r, 'My cups', about); btn(r, 'Back to town', Shops.close, 'gold');
  }
  function next() { // what the sign at the top says once the story is told
    const h = S.b.find(b => b.k === 'cloudhouse'); if (!h) return { t: 'Find a place for Puff’s house', go: () => begin('cloudhouse', null, null, 1) }; if (h.site) return { t: 'Tap Puff’s house to build it', go: () => { fly(h); h.hop = now(); toast('Tap it to build it!'); } };
    const w = today1().find(w => !w.ok); if (w) return { t: w.t, go: today }; const f = fest1(); if (f && festSum(f) < MEDAL[2]) return { t: `Festival: ${festSum(f)} of 9 stars`, go: today }; return { t: 'The town is yours. Build anything!', go: () => say(lead(), 'It is YOUR town now. Build anything you like!') };
  }
  const cupsNow = () => gameKs().filter(k => Play.cupOf(k) > ((S.cups || {})[k] || 0));
  function win1(k, title, text) { S.prize[k] = (S.prize[k] || 0) + 1; fresh1++; mark(); flush(); sfx.win(); const e = el('div', 'pic'); e.innerHTML = A.card(k); ask(title, text, [['Put it in the town', () => begin(k)], ['Later', () => toast('It waits in Build, under Prizes.')]], e); confetti(); }
  function news() { // small surprises, one at a time, only when the story has nothing to say
    const cups = cupsNow(); if (cups.length) { const many = cups.length > 6, e = el('div', 'cupnew'); S.cups = S.cups || {}; for (const k of cups) { S.cups[k] = Play.cupOf(k); if (!many) box(e, '', '').outerHTML = `<span><i class="cup">${A.cup(S.cups[k])}</i>${T[k][0]}</span>`; } if (many) for (const i of [1, 2, 3]) { const n = cups.filter(k => S.cups[k] === i).length; if (n) e.insertAdjacentHTML('beforeend', `<span><i class="cup">${A.cup(i)}</i>× ${n}</span>`); } const c = cups.length * 10; money(c); mark(); sfx.win(); ask(cups.length > 1 ? `${cups.length} cups for you!` : `A ${['', 'bronze', 'silver', 'gold'][S.cups[cups[0]]]} cup!`, `${cups.length > 1 ? 'They stand' : 'It stands'} in front of the building, so everybody can see. +${c} coins`, [['Hooray!', () => {}]], e); return confetti(); }
    if (!cur() && !S.saw.puff && !count('cloudhouse')) { S.saw.puff = 1; mark(); return pages([['A suitcase falls from the sky', 'Puff: “You said I can stay. So I packed! I have one pillow, one spoon, and a very small rainbow.”', 'Welcome, Puff!', puffPic(4)], ['Where shall I live?', 'Puff: “I have never had a house. Clouds just... float. Can you find a nice place for me?”', 'Let’s find one!', (e => { e.innerHTML = A.card('cloudhouse'); return e; })(el('div', 'pic'))]], () => begin('cloudhouse', null, null, 1)); }
    if (built('cloudhouse') && !S.saw.puffin) { S.saw.puffin = 1; mark(); return ask('Puff moved in!', 'Puff: “It is SO soft in here! I can help you now. Tap me and I will rain on your fields. Then everything is ripe at once!”', [['Thank you, Puff!', () => {}]], puffPic(4)); }
    if (S.ch < 6 || !built('cottage')) return;
    if (S.wish && !S.wish.gift && S.wish.L.every(w => w.ok)) { S.wish.gift = 1; const L = ['balloons', 'gnome', 'pinwheel', 'snowman'], few = Math.min(...L.map(k => count(k) + (S.prize[k] || 0))), k = pick(L.filter(k => count(k) + (S.prize[k] || 0) === few)); return win1(k, 'A present for you!', `All three wishes granted! The neighbours made this for you: ${T[k][0].toLowerCase()}.`); }
    { const f = S.fest; if (f && f.got < 3 && festSum(f) >= MEDAL[f.got]) { f.got++; mark(); if (f.got === 1) { money(40); sfx.win(); const e = el('div', 'cupnew'); e.innerHTML = `<span><i class="cup">${A.cup(1)}</i></span>`; ask('Festival bronze!', `Three stars already! +40 coins. With ${MEDAL[1]} stars you win a prize.`, [['Hooray!', () => {}]], e); return confetti(); } const big = ['bigcake', 'misostat', 'rainbow'], k = S.fn < 3 || !S.fn ? big[S.fn || 0] : pick(WIN); S.fn = (S.fn || 0) + 1; for (let i = 0; i < 6; i++) setTimeout(() => { if (!root.hidden) burst(4 + Math.random() * 10, 4 + Math.random() * 10, 22); }, i * 350); return win1(k, f.got === 2 ? 'Festival silver!' : 'Festival GOLD!', `You won: ${T[k][0].toLowerCase()}! You cannot buy it anywhere.`); } }
    if (!S.wish || S.wish.d !== dayN()) { newWishes(); if (!S.saw.wish) { S.saw.wish = 1; return ask('The neighbours have wishes', 'Miso: “Every day three neighbours wish for something. Look for the star above their heads! If you grant all three, you get a present.”', [['Show me!', today], ['Later', () => {}]], faceOf('miso')); } return toast('Good morning! Three new wishes.'); }
    if (S.ch > 6 && !S.saw.dinner) { S.saw.dinner = 1; mark(); return ask('Knock, knock!', 'Miso: “A neighbour is standing in our kitchen with a spoon. They are all hungry! Everything from your farm is in our fridge now. Shall we cook dinner?”', [['Let’s cook!', () => enterRoom(...FROM.dinner)], ['Later', () => {}]], faceOf('miso')); }
    if (save.fed && !S.saw.pot && F.every((_, i) => save.fed[i])) { S.saw.pot = 1; return win1('goldpot', 'Everybody has eaten!', 'All the neighbours came to dinner. They put their spoons together and made you this: the golden pot!'); }
    if (S.ch < 9 || gameKs().length < 3) return; const f = fest1();
    if (!f) { const old = S.fest ? S.fest.g : [], L = [...mix(gameKs().filter(k => !old.includes(k))), ...mix(old.filter(k => built(k)))]; S.fest = { w: week(), g: L.slice(0, 3), s: [0, 0, 0], got: 0 }; fresh1++; mark(); hud(); const e = el('div', 'cupnew'); for (const k of S.fest.g) box(e, 'pic', A.card(k)); return ask(FESTS[((week() % 6) + 6) % 6] + '!', 'It is festival week! Look for the buildings with balloons, play their games and collect stars for prizes.', [['Show me!', today], ['Later', () => {}]], e); }
    if (built('cloudhouse') && (dayN() + 4) % 7 === 1 && S.mon !== dayN() && thirsty().length) { S.mon = dayN(); S.rain = 0; rain('It is Monday! I promised to rain on Mondays.'); }
  }
  // Puff lives in town: a floating friend who waters everything that grows
  const thirsty = () => S.b.filter(b => b.k === 'field' && b.c && !ripe(b)), REST = 120e3;
  function rain(line) { const L = thirsty(); if (!L.length) return say(PUF, 'Nothing is growing. Plant something and call me!'); const left = REST - (now() - (S.rain || 0)); if (left > 0) return say(PUF, `I am all out of rain! Give me ${Math.ceil(left / 1000)} seconds.`); S.rain = now(); mark(); shower = { x: L.reduce((a, b) => a + b.x + 0.5, 0) / L.length, y: L.reduce((a, b) => a + b.y + 0.5, 0) / L.length, a: 0, L }; aim = [wx(shower.x, shower.y), wy(shower.x, shower.y) - 40]; sfx.zoom(); say(PUF, line || 'Here comes the rain!'); }
  function puffHome() { const n = thirsty().length; ask('Puff the cloud', `“${pick(['I slept until noon. Then I slept some more.', 'I have a doorbell now! Please ring it. Please.', 'My pillow is also a cloud. We are friends.', 'I tried to be quiet today. It was boring.', 'I made you a tiny rainbow. It is behind the sofa.', 'The neighbours brought me cake. I rained a little. Happy rain.'])}”`, [[n ? 'Rain on the fields!' : 'Can you rain?', () => rain()], ['Fly with Puff', () => Play.start('funfair')], ['Bye, Puff!', () => {}]], puffPic(4)); }
  let hang = null, hangT = 0;
  function drawPuff(t, dt) {
    const h = S.b.find(b => b.k === 'cloudhouse'); if ((hangT -= dt) < 0 || !hang) { hangT = 7 + Math.random() * 7; const L = S.b.filter(b => T[b.k][3] > 40 && T[b.k][6] !== 'Pretty'), b = Math.random() < 0.4 ? h : pick(L); hang = [b.x + W2(b) / 2, b.y + D2(b) / 2 - 0.6]; }
    if (!PUF.x && !PUF.y) { PUF.x = h.x + 1; PUF.y = h.y + 1; } const [X, Y] = shower ? [shower.x, shower.y] : hang, dx = X - PUF.x, dy = Y - PUF.y, q = Math.hypot(dx, dy), v = Math.min(q, dt * (shower ? 9 : q > 5 ? 3 : 0.9)); if (q > 0.01) { PUF.x += dx / q * v; PUF.y += dy / q * v; }
    const px = wx(PUF.x, PUF.y), py = wy(PUF.x, PUF.y); if (shower && q < 0.4 && !shower.a) { shower.a = now(); [0, 1, 2, 3, 4, 5].forEach(i => tone(900 + Math.random() * 500, 0.12, 'sine', 500, i * 0.22, 0.05)); }
    if (shower && shower.a) { const e = (now() - shower.a) / 1000; g.strokeStyle = '#3fb4ea'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 34; i++) { const r = (t * 1.9 + rnd(i + 3)) % 1, x = px + (rnd(i + 40) - 0.5) * 170 * (0.5 + r / 2), y = py - 62 + r * (74 + (rnd(i + 80) - 0.5) * 60); g.moveTo(x, y); g.lineTo(x - 1.5, y + 8); } g.stroke(); if (e > 1.7 && !shower.did) { shower.did = 1; shower.L.forEach((b, i) => { if (b.c) { b.t = now() - CROP[b.c] * 1000 - 1; b.hop = now() + i * 40; } }); sfx.star(); hit('rain'); mark(); } if (e > 2.6) shower = null; }
    g.fillStyle = '#2d1b4e1f'; g.beginPath(); g.ellipse(px, py, 34, 14, 0, 0, 7); g.fill(); const p = pic('puff4', () => A.puff(4)); if (!p) return; g.save(); g.translate(px, py - 84 + Math.sin(t * 1.3) * 5); const z = 1 + Math.sin(t * 1.3) * 0.02; g.scale(z * 0.4, (2 - z) * 0.4); g.translate(-110, -67); paint(p); g.restore();
  }
  // a cup or festival balloons in front of a building
  function trim(b, t, w, d, a) {
    if (a < 1 || b.site || !Play.title(b.k) || (T[b.k][6] === 'Homes' && !b.story)) return; const n = (S.cups || {})[b.k]; if (n) { const p = pic('cup' + n, () => A.cup(n)); if (p) g.drawImage(p.c, wx(w - 0.22, d - 0.22) - 9, wy(w - 0.22, d - 0.22) - 17, 18, 18); }
    const f = fest1(); if (f && f.g.includes(b.k)) { const X = wx(0.12, d - 0.12), Y = wy(0.12, d - 0.12); [['#ff6f7d', -8, 44], ['#ffcf4a', 8, 47], ['#5aa9ff', 0, 58]].forEach(([c, x, h], i) => { const q = Math.sin(t * 1.6 + i * 1.3 + b.x) * 3; g.strokeStyle = '#2d1b4e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X, Y - h / 2, X + x + q, Y - h + 9); g.stroke(); g.lineWidth = 1.7; g.fillStyle = c; g.beginPath(); g.ellipse(X + x + q, Y - h, 7.6, 9.6, 0, 0, 7); g.fill(); g.stroke(); }); }
  }

  function rename() { const b = Shops.open('Name your town', 'center'), i = el('input'); i.maxLength = 18; i.value = S.name; i.placeholder = 'Layla’s Town'; i.setAttribute('aria-label', 'Name of the town'); i.oninput = () => { S.name = i.value.trim(); mark(); hud(); }; b.append(i); const r = box(b, 'row'); for (const n of ['Noodleville', 'Miso Bay', 'Sparkle Hill']) btn(r, n, () => { i.value = S.name = n; mark(); hud(); }); btn(box(b, 'row'), 'Done', Shops.close, 'gold'); }
  function about() { // everything that is back already, and how much is still in the fog
    const b = Shops.open('Level ' + S.lv + ': ' + RANK[S.lv], ''), n = STORY.filter((c, i) => i < S.ch).length; b.append(el('p', 'bubble', n < STORY.length ? `${n} of ${STORY.length} places are back from the fog. Tap one to play its game again!` : 'The whole town is back! Tap a place to play its game again.')); const r = box(b, 'tbook');
    STORY.forEach((c, i) => { const ok = i < S.ch || built(c.k), cup1 = ok && Play.title(c.k) ? `<i class="cup">${A.cup(Play.cupOf(c.k))}</i>` : '', q = btn(r, '', () => { if (!ok) return toast('Still in the fog. Keep going!'); Shops.close(); const h = S.b.find(b => b.k === c.k); if (h) { fly(h); visit(h); } }, 'good' + (ok ? '' : ' foggy')); q.innerHTML = `<div class="pic">${A.card(c.k)}</div><span>${ok ? T[c.k][0] : '???'}</span><div class="stars">${ok && Play.title(c.k) ? [0, 1, 2].map(j => `<i class="star${Play.starsOf(c.k) > j ? '' : ' no'}"></i>`).join('') : ''}</div>${cup1}`; });
    b.append(el('p', '', 'Cups: bronze for three stars, silver for three stars at level 5 or higher, gold for three stars at level 10.')); b.append(el('p', '', `${homes().length} neighbours · ${S.sent} trucks sent` + (S.lv < 10 ? ` · ${Math.max(0, NEED[S.lv + 1] - S.xp)} more points for level ${S.lv + 1}` : ''))); btn(box(b, 'row'), 'Back to town', Shops.close, 'gold');
  }

  /* ---------- trays at the bottom ---------- */
  function shut() { tray.hidden = true; root.classList.remove('seeding'); tray.textContent = ''; tray.dataset.t = ''; bar.hidden = false; mode = ''; if (ghost) { ghost = null; layout(); } }
  function openTray(t) { if (ghost) { ghost = null; layout(); } tray.hidden = false; tray.textContent = ''; tray.dataset.t = t; bar.hidden = t !== 'seeds'; root.classList.toggle('seeding', t === 'seeds'); }
  const card = (p, html, label, fn, c) => { const b = btn(p, '', fn, 'good ' + (c || '')); b.innerHTML = `<div class="pic">${html}</div><span>${label}</span>`; return b; };
  function seeds() { mode = ''; openTray('seeds'); const r = box(tray, 'tcards'); for (const k in CROP) { const ok = G[k][2] <= S.lv; card(r, A.good(k), ok ? `${G[k][0]}<br>${CROP[k]} s` : 'Level ' + G[k][2], () => { if (!ok) return toast(`${G[k][0]} seeds come at town level ${G[k][2]}.`); S.seed = k; mark(); hud(); seeds(); }, (S.seed === k ? 'on' : '') + (ok ? '' : ' off')).setAttribute('aria-label', G[k][0]); } }
  function shelf(tab) {
    const c = cur(), next = c && S.ch && !S.b.some(b => b.k === c.k && b.story) ? c.k : '', tabs = [...(c ? ['Story'] : []), ...(built('cottage') ? ['Homes'] : []), ...(built('barn') ? ['Farm'] : []), 'Pretty', ...(PRIZE.some(k => S.prize[k] > 0) ? ['Prizes'] : [])]; if (!tabs.includes(tab)) tab = tabs[0];
    openTray('build'); mode = 'build'; const t = box(tray, 'ttabs'); for (const k of tabs) btn(t, k, () => shelf(k), k === tab ? 'gold' : ''); btn(t, 'Done', shut, 'pinkb'); const r = box(tray, 'tcards'); let first;
    const put1 = (k, story) => { const b = T[k], ok = story || b[5] <= S.lv, q = card(r, A.card(k, count(k)), ok ? `${b[0]}<br><i class="coinic"></i>${b[4]}` : `${b[0]}<br>Level ${b[5]}`, () => { if (!ok) return toast(`${b[0]} comes at town level ${b[5]}.`); if (save.coins < b[4]) return toast(`${b[4] - save.coins} more coins! Play a game again${built('depot') ? ' or send a truck' : ''} to earn some.`); if (k === 'field' && count('field') >= maxFields()) return toast(`You can have ${maxFields()} fields at this level. Choose wisely what to grow!`); begin(k, null, null, story); }, ok && save.coins >= b[4] ? '' : 'off'); return q; };
    if (tab === 'Story') { if (next) (first = put1(next, 1)).classList.add('on'); else if (S.b.some(b => b.site)) r.append(el('p', 'tnote', 'Tap the building site to finish it!')); else r.append(el('p', 'tnote', task() ? 'First: ' + task()[0] + '.' : 'Close this and see what happens next!')); STORY.slice(S.ch + 1, S.ch + 5).forEach(q => card(r, A.card(q.k), '???', () => toast('Still in the fog! It comes later in the story.'), 'foggy')); }
    else if (tab === 'Prizes') { for (const k of PRIZE) if (S.prize[k] > 0) card(r, A.card(k), `${T[k][0]}<br>You have ${S.prize[k]}`, () => begin(k)); } else for (const k in T) if (T[k][6] === tab && !T[k][8] && k !== 'hen' && k !== 'cow') put1(k);
    r.append(el('p', 'tnote', 'You can also touch a building in town to move it.'));
  }
  let tool = 1;
  function roads() { openTray('roads'); mode = 'paint'; const t = box(tray, 'ttabs'); [[1, 'Road'], [2, 'River'], [0, 'Rub out'], [9, 'Move map']].forEach(([i, n]) => btn(t, n, () => { tool = i; roads(); }, tool === i ? 'gold' : '')); btn(t, 'Done', shut, 'pinkb'); tray.append(el('p', 'tnote', tool === 9 ? 'Slide the map to where you want to draw.' : tool === 1 ? 'Draw with your finger. A road over a river becomes a bridge!' : tool === 2 ? 'Draw a river with your finger.' : 'Slide over roads and rivers to rub them out.')); }

  /* ---------- placing and moving buildings ---------- */
  let ghost = null, mode = '';
  // a new building should not land right in front of the fields, where a finger could no longer reach them
  function hides(k, x, y, f) { const w = f ? T[k][2] : T[k][1], d = f ? T[k][1] : T[k][2], r = k === "field" ? 0 : Math.ceil(T[k][3] / 32); let n = 0; for (let q = 1; q <= r; q++) for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) { const b = tileAt(i - q, j - q); if (b && b.k === "field") n++; } if (k === "field") for (let q = 1; q < 5; q++) { const b = tileAt(x + q, y + q); if (b && b.k !== "field" && T[b.k][3] * 0.8 > q * 32 - 32) n++; } return n; }
  function spot(k, f, cx, cy) { let best = null, bd = 1e9; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { if (!canPut(k, x, y, f)) continue; let d = (x - cx) ** 2 + (y - cy) ** 2 + hides(k, x, y, f) * 30; if (T[k][3] > 40) { const w = f ? T[k][2] : T[k][1], h = f ? T[k][1] : T[k][2]; let near = 0; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) { const b = tileAt(x + i, y + j); if (b && T[b.k][3] > 40 && b.k !== "tree" && b.k !== "blossom") near = 1; } d += near * 7; } if (d < bd) { bd = d; best = [x, y]; } } return best; }
  // story buildings look for a place along a street, close to home, where they hide nothing
  const PLOT = { pitch: [0, 10, 4, 3], beach: [5, 1, 4, 3], funfair: [9, 1, 3, 3] }; // the three biggest places keep a plot free
  function street(k, f) { const w = f ? T[k][2] : T[k][1], d = f ? T[k][1] : T[k][2], h = S.b.find(b => b.k === 'home') || { x: 7, y: 10 }, up = T[k][3], shade = Math.max(1, Math.round((up - 20) / 32)); let best = null, bd = 1e9; const road = (x, y) => roadAt(x, y) & 1 ? 2 : inside(x, y) && PLAN[x + y * N] <= S.ch + 3 ? 1 : 0;
    const kept = Object.keys(PLOT).filter(q => q !== k && !S.b.some(b => b.k === q)).map(q => PLOT[q]);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { if (!canPut(k, x, y, f)) continue; let c = (kept.some(p => x < p[0] + p[2] && x + w > p[0] && y < p[1] + p[3] && y + d > p[1]) ? 90 : 0) + Math.hypot(x + w / 2 - h.x - 1.5, y + d / 2 - h.y - 2.5) * 5 + hides(k, x, y, f) * 30, front = 0, side = 0, touch = 0, dark = 0;
      for (let i = x; i < x + w; i++) { front = Math.max(front, road(i, y + d)); side = Math.max(side, road(i, y - 1)); for (let j = y; j < y + d; j++) if (PLAN[i + j * N] < 99) c += 60; } for (let j = y; j < y + d; j++) side = Math.max(side, road(x - 1, j), road(x + w, j)); if (y + d === N) side = 2;
      for (let i = -1; i <= w; i++) for (let j = -1; j <= d; j++) { const b = tileAt(x + i, y + j); if (b && T[b.k][3] > 40 && !/tree|blossom|palm/.test(b.k)) touch = 1; }
      for (let q = 1; q <= 4; q++) for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) { const a = q <= shade && tileAt(i - q, j - q), b = tileAt(i + q, j + q); if (a && T[a.k][6] !== 'Pretty') dark += a.k === 'home' ? 2 : 1; if (b && T[b.k][3] > q * 32 + 10 && T[b.k][6] !== 'Pretty') dark++; }
      if (k === 'cottage') { let near = 9; for (let i = -3; i < w + 3; i++) for (let j = -3; j < d + 3; j++) if (road(x + i, y + j)) near = Math.min(near, Math.max(i < 0 ? -i : i - w + 1, j < 0 ? -j : j - d + 1)); c += near === 2 ? 0 : 40; } // its road is for the player to draw
      else c += front === 2 ? 0 : side === 2 ? 5 : front ? 12 : side ? 16 : 45;
      c += touch * 3 + dark * 3; if (c < bd) { bd = c; best = [x, y]; } } return best; }
  function begin(k, old, from, story) {
    openTray('place'); mode = 'place'; const f = old ? old.f : 0; ghost = { k, f, old, story, v: old ? old.v : count(k) % 6 }; layout(); const [cx, cy] = from || toTile(vw / 2, vh * 0.45), p = old ? [old.x, old.y] : (story && street(k, f)) || spot(k, f, Math.round(cx - T[k][1] / 2), Math.round(cy - T[k][2] / 2));
    if (!p) { toast('There is no room left! Move something first.'); return shut(); } ghost.x = p[0]; ghost.y = p[1]; const t = box(tray, 'ttabs'); btn(t, 'Put it here', place, 'gold'); btn(t, 'Turn', () => { ghost.f = ghost.f ? 0 : 1; ghost.x = clamp(ghost.x, 0, N - W2(ghost)); ghost.y = clamp(ghost.y, 0, N - D2(ghost)); });
    if (old && T[k][6] && !old.story) btn(t, k === 'field' ? 'Take away' : 'Take down', () => remove(old)); btn(t, 'Cancel', () => old ? shut() : shelf(story ? 'Story' : T[k][6]), 'pinkb'); tray.append(el('p', 'tnote', `Slide ${k === "cloudhouse" ? T[k][0] : "the " + T[k][0].toLowerCase()} to a good place.`)); if (!from) see(ghost);
  }
  function busyB(b) { return b.site || (b.q && b.q.length) || b.c || (PEN[b.k] && b.t); }
  function remove(b) { if (busyB(b)) { toast('It is still busy. Wait until it is finished!'); return; } const at = T[b.k][6]; S.b = S.b.filter(q => q !== b); ghost = null; if (T[b.k][8]) S.prize[b.k] = (S.prize[b.k] || 0) + 1; else money(T[b.k][4]); sfx.pop(); layout(); people(); mark(); shelf(T[b.k][8] ? 'Prizes' : at); toast(T[b.k][8] ? 'Packed away with your prizes.' : 'Packed away. You got your coins back.'); }
  function place() {
    const q = ghost; if (!q) return; if (!canPut(q.k, q.x, q.y, q.f)) { sfx.bump(); q.no = now(); return toast('Something is in the way!'); } const t = T[q.k]; let b = q.old;
    if (b) { b.x = q.x; b.y = q.y; b.f = q.f; ghost = null; layout(); b.hop = now(); sfx.bump(); mark(); people(); shelf(b.story || !t[6] ? 'Story' : t[6]); step(); return; }
    if (save.coins < t[4]) return; if (t[8]) { if (!(S.prize[q.k] > 0)) return shut(); if (!--S.prize[q.k]) delete S.prize[q.k]; } money(-t[4]); b = { k: q.k, x: q.x, y: q.y, f: q.f, v: q.v }; if (t[6] === 'Homes') { const used = homes().map(h => h.who); let i = F.findIndex((_, j) => !used.includes(j)); b.who = i < 0 ? Math.floor(Math.random() * F.length) : i; } if (t[6] === 'Homes' || t[6] === 'Fun') b.p = now() - RENT + 45e3; b.born = b.hop = now(); S.b.push(b); ghost = null; if (q.story) { b.story = 1; b.site = 4; layout(); mark(); dust(b); sfx.bump(); shut(); people(); hud(); toast('Now tap it to build it! Bang, bang, bang!'); return; } layout(); mark(); xp(Math.max(1, Math.round(t[4] / 8))); dust(b); [180, 240, 320].forEach((v, i) => tone(v, 0.12, 'triangle', v * 1.4, i * 0.09, 0.2)); if (t[4] > 30 || t[8]) sfx.star(); if (t[6] === 'Pretty') hit('deco'); step(); people();
    if (t[6] === 'Homes') { const w = F[b.who]; setTimeout(() => { if (!root.hidden) toast(w[0] + ' moved in!'); }, 500); }
    if ((q.k === 'field' && count('field') < maxFields() || t[6] === 'Pretty') && save.coins >= t[4] && !t[8]) return begin(q.k, null, [q.x + 1.5, q.y + 0.5]);
    if (lvlUp) { shut(); levelUp(); } else if (t[8]) { shut(); confetti(); } else shelf(t[6]);
  }

  /* ---------- camera ---------- */
  let sharp = 2.5, slow = 0, laid = '', seen = '', rev = 0, vw = 1, vh = 1, dpr = 1, cam = { x: 0, y: 380, z: 1 }, aim = null;
  const wx = (x, y) => (x - y) * 32, wy = (x, y) => (x + y) * 16;
  function size() { if (root.hidden) return; dpr = Math.min(sharp, devicePixelRatio || 1); vw = root.clientWidth; vh = root.clientHeight; cv.width = vw * dpr; cv.height = vh * dpr; under2.width = cv.width; under2.height = cv.height; laid = ''; hold(); }
  function hold() { const lo = Math.min(1, Math.max(0.42, Math.min(vw / 1300, vh / 760))); cam.z = clamp(cam.z, lo, 2.4); cam.x = clamp(cam.x, -560, 560); cam.y = clamp(cam.y, -20, 640); const s = cam.z * dpr; need = s <= 1.3 ? 1.3 : s <= 2.2 ? 2.2 : s <= 3.4 ? 3.4 : 5; }
  function zoomBy(k, px = vw / 2, py = vh / 2) { const X = (px - vw / 2) / cam.z + cam.x, Y = (py - vh / 2) / cam.z + cam.y; aim = null; cam.z *= k; hold(); cam.x = X - (px - vw / 2) / cam.z; cam.y = Y - (py - vh / 2) / cam.z; hold(); }
  const toWorld = (px, py) => [(px - vw / 2) / cam.z + cam.x, (py - vh / 2) / cam.z + cam.y], toTile = (px, py) => { const [X, Y] = toWorld(px, py); return [(X / 32 + Y / 16) / 2, (Y / 16 - X / 32) / 2]; }, toScreen = (X, Y) => [(X - cam.x) * cam.z + vw / 2, (Y - cam.y) * cam.z + vh / 2];
  const mid = b => [b.x + W2(b) / 2, b.y + D2(b) / 2], fly = b => { const [x, y] = mid(b); aim = [wx(x, y), wy(x, y)]; };
  function see(b) { const [x, y] = mid(b), [X, Y] = toScreen(wx(x, y), wy(x, y)); if (X < 80 || X > vw - 80 || Y < 130 || Y > vh - 190) fly(b); }
  addEventListener('resize', () => { size(); });

  /* ---------- touching ---------- */
  const touch = new Map(); let drag = null, pinch = null;
  function under(px, py) { // the building under a finger, roofs included
    const [X, Y] = toWorld(px, py); for (let i = order.length - 1; i >= 0; i--) { const o = order[i], H = o.b.k === 'field' ? 0 : T[o.b.k][3] * 0.8; for (let z = 0; z <= H; z += 8) { const x = (X / 32 + (Y + z) / 16) / 2, y = ((Y + z) / 16 - X / 32) / 2; if (x >= o.x && x < o.X && y >= o.y && y < o.Y) return o.b; } } return null;
  }
  cv.onpointerdown = e => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} touch.set(e.pointerId, [e.clientX, e.clientY]); aim = null;
    if (touch.size === 2) { const [a, b] = [...touch.values()]; pinch = [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; drag = null; return; } if (touch.size > 2) return;
    const px = e.clientX, py = e.clientY, [x, y] = toTile(px, py).map(Math.floor); drag = { px, py, sx: px, sy: py, cx: cam.x, cy: cam.y, moved: 0, kind: 'pan' };
    if (mode === 'paint' && tool !== 9) { drag.kind = 'paint'; brush(x, y); }
    else if (ghost) { const [X, Y] = toTile(px, py); let on = 0; for (let z = 0; z < T[ghost.k][3]; z += 8) { const k = z / cam.z * 0; const [a, b] = toTile(px, py + z * cam.z + k); if (a > ghost.x - 0.7 && b > ghost.y - 0.7 && a < ghost.x + W2(ghost) + 0.7 && b < ghost.y + D2(ghost) + 0.7) on = 1; } if (on) { drag.kind = 'ghost'; drag.ox = X - ghost.x; drag.oy = Y - ghost.y; } }
    else if (!mode) { const b = under(px, py); if (b && b.k === 'field' && !bubbleAt(px, py)) { drag.kind = 'farm'; drag.did = 0; drag.first = b; if (b.c && !ripe(b)) drag.kind = 'pan'; else farm(b); } }
  };
  cv.onpointermove = e => {
    if (!touch.has(e.pointerId)) return; touch.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touch.size > 1) { const [a, b] = [...touch.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; cam.x -= (mx - pinch[1]) / cam.z; cam.y -= (my - pinch[2]) / cam.z; zoomBy(d / (pinch[0] || 1), mx, my); pinch = [d, mx, my]; return; }
    const D = drag; if (!D) return; const px = e.clientX, py = e.clientY; if (Math.hypot(px - D.sx, py - D.sy) > 9) D.moved = 1;
    if (D.kind === 'pan') { if (D.moved) { cam.x = D.cx - (px - D.sx) / cam.z; cam.y = D.cy - (py - D.sy) / cam.z; hold(); } }
    else if (D.kind === 'ghost') { const [X, Y] = toTile(px, py); ghost.x = clamp(Math.round(X - D.ox), 0, N - W2(ghost)); ghost.y = clamp(Math.round(Y - D.oy), 0, N - D2(ghost)); }
    else { const n = Math.ceil(Math.hypot(px - D.px, py - D.py) / 8) || 1; for (let i = 1; i <= n; i++) { const [x, y] = toTile(D.px + (px - D.px) * i / n, D.py + (py - D.py) * i / n).map(Math.floor); if (D.kind === 'paint') brush(x, y); else { const b = tileAt(x, y); if (b && b.k === 'field') farm(b); } } }
    D.px = px; D.py = py;
  };
  const up = e => { const was = touch.delete(e.pointerId); if (touch.size < 2) pinch = null; const D = drag; if (!was || !D || touch.size) { if (!touch.size) drag = null; return; } drag = null; if (e.type !== 'pointercancel') { if (D.kind === 'paint') { people(); step(); } else if (D.kind === 'pan' && !D.moved) tap(D.sx, D.sy); } if (lvlUp && !mode) levelUp(); };
  cv.onpointerup = up; cv.onpointercancel = up; cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
  cv.style.touchAction = 'none';
  let lastBrush = '';
  function brush(x, y) {
    const id = x + ',' + y; if (id === lastBrush && drag && drag.moved) return; lastBrush = id; if (!inside(x, y)) return; const i = x + y * N, old = grid[i]; if (occ[i]) return; const v = tool === 0 ? 0 : old | tool; if (v === old || !clear(x, y)) return;
    if (v === 3) { const w = (a, b) => roadAt(a, b) & 2; if ((w(x - 1, y) || w(x + 1, y)) && (w(x, y - 1) || w(x, y + 1)) && tool === 1) { if (!drag.told) { drag.told = 1; toast('A bridge must cross the river where it is straight.'); } return; } }
    grid[i] = v; rev++; tone(tool ? 300 + Math.random() * 80 : 200, 0.05, 'triangle', 0, 0, 0.09); if (tool === 1) hit('road'); mark();
  }

  /* ---------- farming ---------- */
  const ripe = b => b.c && now() - b.t >= CROP[b.c] * 1000, age = b => { const k = (now() - b.t) / CROP[b.c] / 1000; return k >= 1 ? 3 : k > 0.55 ? 2 : k > 0.15 ? 1 : 0; };
  function farm(b) { // the first field decides: this stroke either plants or picks
    if (!drag || drag.last === b) return; drag.last = b; const act = ripe(b) ? 'pick' : b.c ? '' : 'plant'; if (!act) return; if (!drag.act) drag.act = act; if (drag.act !== act) return;
    if (act === 'plant') { if (G[S.seed][2] > S.lv) S.seed = 'wheat'; if (!drag.did) seeds(); drag.did = 1; b.c = S.seed; b.t = now(); b.hop = now(); tone(420 + Math.random() * 120, 0.06, 'sine', 260, 0, 0.16); hit('plant'); mark(); }
    else { if (room() < 1) { if (!drag.told) { drag.told = 1; sfx.bump(); toast('The barn is full! Send a truck, or sell something.'); } return; } drag.did = 1; const c = b.c, n = room() > 1 ? 2 : 1; b.c = ''; b.hop = now(); put(c, n); gain(b, c, n); tone(620 + Math.random() * 160, 0.07, 'triangle', 980, 0, 0.14); xp(1); hit('reap:' + c, n); }
  }
  // animals and factories
  const penReady = b => b.t && now() - b.t >= PEN[b.k][4] * 1000;
  function pen(b) {
    const [eat, n, get, m, sec, ask1] = PEN[b.k]; b.hop = now();
    if (penReady(b)) { if (room() < m) return full(); b.t = 0; put(get, m); gain(b, get, m); sfx.pop(); xp(2); hit('get:' + get, m); return; } if (b.t) { b.jump = now(); tone(b.k === 'hen' ? 700 : 150, 0.25, 'sawtooth', b.k === 'hen' ? 950 : 110, 0, 0.05); return door(b, `Ready in ${Math.ceil(sec - (now() - b.t) / 1000)} seconds. Shall we play while we wait?`); }
    if (have(eat) < n) return door(b, ask1); put(eat, -n); b.t = now(); b.jump = now(); sfx.boing(); float(b, 'Yum!'); mark();
  }
  const done = b => (b.q || []).filter(q => q[1] <= now()).length;
  function full() { sfx.bump(); toast('The barn is full! Send a truck, or sell something.'); }
  function collect(b) {
    let any = 0; while (b.q && b.q.length && b.q[0][1] <= now()) { if (room() < 1) { if (!any) full(); break; } const k = b.q.shift()[0]; put(k, 1); gain(b, k, 1, any * 180); xp(2); hit('get:' + k); any++; } if (!any) return; b.hop = now(); sfx.pop(); mark();
    if (b.k === 'bakery') { const near = homes().filter(h => gap(h, b) <= 3).length; if (near) { const c = Math.min(4, near) * any; money(c); float(b, `+${c} · neighbours love the smell`, 500); } }
  }
  const needs = q => Object.keys(q).map(k => `<span class="tneeds${have(k) >= q[k] ? '' : ' no'}">${A.good(k)}<b>${have(k)}/${q[k]}</b></span>`).join('');
  function factory(b) {
    collect(b); const d = Shops.open(T[b.k][0], 'tfac'); playRow(d, b.k); const q = box(d, 'tqueue'), L = box(d, 'tlist'); b.q = b.q || [];
    const draw = () => {
      q.textContent = ''; L.textContent = ''; for (let i = 0; i < 3; i++) { const j = b.q[i], c = box(q, 'tslot' + (j ? '' : ' free'), j ? A.good(j[0]) + '<b></b>' : ''); c.j = j; }
      for (const [k, use, sec] of MAKE[b.k]) { const ok = G[k][2] <= S.lv, c = box(L, 'trec' + (ok ? '' : ' off'), `<div class="tpic">${A.good(k)}</div><div class="ttext"><b>${G[k][0]}</b><small>${ok ? `${sec} seconds · you have ${have(k)}` : 'Town level ' + G[k][2]}</small><div>${ok ? needs(use) : ''}</div></div>`); if (ok) btn(c, 'Make', () => { if (b.q.length > 2) return toast('Three at a time!'); if (!enough(use)) return toast('Not enough yet. ' + hint(use)); for (const u in use) put(u, -use[u]); const s = Math.max(now(), b.q.length ? b.q[b.q.length - 1][1] : 0); b.q.push([k, s + sec * 1000]); tone(220, 0.2, 'triangle', 330); mark(); draw(); }, enough(use) && b.q.length < 3 ? 'gold' : 'off'); }
    }; draw();
    const r = box(d, 'row'); btn(r, 'Move it', () => { Shops.close(); begin(b.k, b); }); btn(r, 'Back to town', Shops.close, 'gold');
    const t = setInterval(() => { if (!d.contains(q) || !$('panel').open) return clearInterval(t); if (done(b)) { collect(b); if (!done(b)) draw(); } q.querySelectorAll('.tslot').forEach(c => { if (c.j) c.lastChild.textContent = Math.max(0, Math.ceil((c.j[1] - now()) / 1000)) + ' s'; }); }, 300);
  }
  function hint(use) { const k = Object.keys(use).find(q => have(q) < use[q]); if (CROP[k]) return `Plant some ${G[k][0].toLowerCase()}!`; const p = Object.keys(PEN).find(q => PEN[q][2] === k); if (p) return `${G[k][0]} comes from the ${T[p][0].toLowerCase()}.`; const m = Object.keys(MAKE).find(q => MAKE[q].some(r => r[0] === k)); return m ? `${G[k][0]} comes from the ${T[m][0].toLowerCase()}.` : ''; }

  /* ---------- the barn ---------- */
  function barn() {
    const d = Shops.open('Storage barn', ''), capN = Math.round(30 + (S.cap - 40) * 2.4); playRow(d, 'barn'); d.append(el('p', 'bubble', `${stock()} of ${S.cap} places are full.`)); const L = box(d, 'tstock');
    if (!stock()) L.append(el('p', '', 'It is empty. Plant something!')); const sorted = Object.keys(G).filter(have);
    for (const k of sorted) { const c = box(L, 'tgood', `<div class="tpic">${A.good(k)}</div><b>${G[k][0]} ×${have(k)}</b>`), r = box(c, 'tdo'); if (FOOD[k]) btn(r, 'Take home', () => { put(k, -1); save.pantry[k] = (save.pantry[k] || 0) + 1; mark(); hit('home'); Quest.check(); toast(`${G[k][0]} is in your kitchen now!`); barn(); }); btn(r, `Sell · ${G[k][1]}`, () => { put(k, -1); money(G[k][1]); barn(); }); }
    const r = box(d, 'row'); if (S.cap < 200) btn(r, `Bigger barn (+20) · ${capN} coins`, () => { if (save.coins < capN) return toast('Not enough coins yet.'); money(-capN); S.cap += 20; mark(); sfx.star(); hud(); barn(); }, save.coins >= capN ? 'gold' : 'off'); btn(r, 'Move the barn', () => { Shops.close(); begin('barn', S.b.find(b => b.k === 'barn')); }); btn(r, 'Back to town', Shops.close);
  }

  /* ---------- letters and the truck ---------- */
  function source(k, deep = 0) { if (G[k][2] > S.lv || deep > 4) return false; if (CROP[k]) return true; const p = Object.keys(PEN).find(q => PEN[q][2] === k); if (p) return count(p) > 0 && source(PEN[p][0], deep + 1); const m = Object.keys(MAKE).find(q => MAKE[q].some(r => r[0] === k)); return count(m) > 0 && Object.keys(MAKE[m].find(r => r[0] === k)[1]).every(q => source(q, deep + 1)); }
  function letter() {
    const all = Object.keys(G).filter(k => source(k)), old = S.orders.map(o => o.k), n = Math.min(all.length, 1 + (S.lv > 1 && Math.random() < 0.65 ? 1 : 0) + (S.lv > 3 && Math.random() < 0.4 ? 1 : 0)), q = {}, made = all.filter(k => !CROP[k]); let k0 = pick(all.filter(k => !old.includes(k)).length ? all.filter(k => !old.includes(k)) : all); if (made.length && !old.some(k => !CROP[k]) && Math.random() < 0.7) k0 = pick(made);
    q[k0] = 0; while (Object.keys(q).length < n) q[pick(all)] = 0; let v = 0; for (const k in q) { q[k] = CROP[k] ? 3 + Math.floor(Math.random() * (2 + Math.min(4, S.lv))) : G[k][1] < 8 ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * Math.min(3, 1 + S.lv / 3)); v += q[k] * G[k][1]; }
    const used = S.orders.map(o => o.w), free = F.map((_, i) => i).filter(i => !used.includes(i)); return { k: k0, w: pick(free), q, c: Math.round(v * 1.35 + 3), x: Math.round(3 + v / 3), s: Math.floor(Math.random() * 2) };
  }
  function fill() { S.orders = S.orders.filter(o => o && o.q && F[o.w] && Object.keys(o.q).every(k => G[k])); while (S.orders.length < 3) S.orders.push(letter()); }
  const AWAY = 14e3;
  function board() {
    fill(); const d = Shops.open('Letters from the neighbours', 'torders'); playRow(d, 'depot'); if (S.truck) d.append(el('p', 'bubble', 'The truck is on its way. It will be back in a moment!'));
    S.orders.forEach((o, i) => { const w = F[o.w], c = box(d, 'torder'), p = box(c, 'twho'); p.append(person(w[1].sp, w[1].dye, w[1].wear)); const t = box(c, 'ttext'); t.append(el('b', '', w[0]), el('p', '', WHY[o.k][o.s])); box(t, '', needs(o.q)); const r = box(c, 'tpay', `<span><i class="coinic"></i>${o.c}</span><span><i class="star"></i>${o.x}</span>`); const ok = enough(o.q); btn(r, 'Send', () => { if (S.truck) return toast('Wait until the truck is back!'); if (!enough(o.q)) return toast('Not enough yet. ' + hint(o.q)); ship(i); }, ok && !S.truck ? 'gold' : 'off'); btn(r, 'No, thanks', () => { S.orders.splice(i, 1); S.orders.splice(i, 0, letter()); mark(); hud(); board(); }); });
    const r = box(d, 'row'); btn(r, 'Drive to the city', () => { Shops.close(); enterRoom('city'); }); btn(r, 'Move the truck stop', () => { Shops.close(); begin('depot', S.b.find(b => b.k === 'depot')); }); btn(r, 'Back to town', Shops.close); mark();
  }
  function ship(i) { const o = S.orders[i]; for (const k in o.q) put(k, -o.q[k]); S.orders.splice(i, 1); fill(); S.truck = { t: now(), c: o.c, x: o.x, w: o.w }; S.sent++; mark(); hud(); Shops.close(); fly(S.b.find(b => b.k === 'depot')); [160, 160].forEach((f, j) => tone(f, 0.16, 'square', 0, j * 0.2, 0.08)); tone(90, 1.2, 'sawtooth', 150, 0.4, 0.06); hit('ship'); }
  function home() { const t = S.truck; if (!t || now() - t.t < AWAY) return; S.truck = null; money(t.c); xp(t.x); const d = S.b.find(b => b.k === 'depot'); if (!root.hidden) { float(d, `+${t.c} coins!`); toast(`${F[t.w] ? F[t.w][0] : 'The customer'} says thank you! +${t.c} coins`); burst(...mid(d), 14); if (lvlUp && !mode && !$('panel').open && !$('card').open && !touch.size) levelUp(); } mark(); hud(); }

  /* ---------- going inside, and the game of every building ---------- */
  function hide() { if (root.hidden) return; shut(); flush(); root.hidden = true; }
  function enterRoom(r, then) { hide(); World.room(r); YW.show('home'); if (then) setTimeout(() => { if (World.where() === r && !$('home').hidden) then(); }, 450); }
  function playRow(d, k) {
    const pool = k === 'pool', n = Play.starsOf(k), r = box(d, 'tplay', `<div class="stars">${pool ? '' : [0, 1, 2].map(i => `<i class="star${n > i ? '' : ' no'}"></i>`).join('')}</div><div class="ttext"><b>${pool ? 'Swim race' : Play.title(k)}</b><small>${pool ? 'Can you beat Adam?' : 'Level ' + (Play.lvOf(k) + 1)}</small></div>`); btn(r, 'Play!', () => { Shops.close(); if (pool) Shops.swim(); else Play.start(k); }, 'big');
  }
  function door(b, text) {
    const d = Shops.open(T[b.k][0], 'center'); box(d, 'tdoor', A.card(b.k, b.v)); d.append(el('p', 'bubble', text || pick(LINES[b.k] || ['Come in, come in!']))); playRow(d, b.k); const r = box(d, 'row'); btn(r, 'Move it', () => { Shops.close(); begin(b.k, b); }); btn(r, 'Back to town', Shops.close);
  }
  function hammer(b) {
    b.site--; b.hop = now(); dust(b); [190, 150].forEach((f, i) => tone(f, 0.08, 'square', 90, i * 0.09, 0.12)); mark(); if (b.site > 0) return float(b, ['', 'Nearly!', 'Bang bang!', 'Bang!'][b.site]); delete b.site; b.born = b.hop = now(); burst(...mid(b), 26); sfx.win(); if (T[b.k][6] === 'Homes' || T[b.k][6] === 'Fun') b.p = now() - RENT + 45e3; xp(Math.max(2, Math.round(T[b.k][4] / 9)));
    if (b.k === 'barn') { let best = null, bd = 1e9; for (let x = 0; x < N - 2; x++) for (let y = 0; y < N - 1; y++) { let ok = 1; for (let i = 0; i < 6 && ok; i++) ok = canPut('field', x + i % 3, y + (i / 3 | 0)) && PLAN[x + i % 3 + (y + (i / 3 | 0)) * N] > 90; const e = (x + 1 - b.x) ** 2 + (y + 0.5 - b.y) ** 2 + hides('field', x + 1, y, 0) * 30 + hides('field', x + 1, y + 1, 0) * 30; if (ok && e < bd) { bd = e; best = [x, y]; } } for (let i = 0; i < 6; i++) { const p = best ? [best[0] + i % 3, best[1] + (i / 3 | 0)] : spot('field', 0, b.x, b.y); if (p) { S.b.push({ k: 'field', x: p[0], y: p[1], f: 0, v: 0, hop: now() + i * 60 }); layout(); } } }
    layout(); people(); if (T[b.k][6] === 'Homes') { const w = F[b.who]; setTimeout(() => { if (!root.hidden) toast(w[0] + ' moved in!'); }, 900); } hush(1200); step();
  }

  /* ---------- a tap on something ---------- */
  const LINES = { hen: ['Cluck! Mind the eggs.'], cow: ['Moo?'], fountain: ['Splash!', 'Make a wish!'], playground: ['Wheeee!', 'My turn! My turn!'], icecream: ['Three scoops, please!'], library: ['Shhh! The books are sleeping.'], school: ['Ding dong! Break time!'], pool: ['Cannonball!'], pitch: ['GOOOAL!', 'Adam scored again!'], clock: ['Bing, bong!'], funfair: ['Faster! FASTER!'], tree: ['A bird lives here.'], blossom: ['Achoo! Petals.'], palm: ['Careful. Coconuts.'], flowers: ['Mmm, smells nice.'], bench: ['Sit. Rest. Snack.'], lamp: ['Ting!'] };
  function bubbleAt(px, py) { for (let i = order.length - 1; i >= 0; i--) { const b = order[i].b, k = sign(b); if (!k) continue; const [X, Y] = signAt(b), [sx, sy] = toScreen(X, Y); if (Math.hypot(px - sx, py - sy) < 24 * Math.max(0.8, cam.z)) return b; } return null; }
  function tap(px, py) {
    const p = whoAt(px, py), b = bubbleAt(px, py) || (p ? null : under(px, py)); if (tray.dataset.t === 'seeds') shut();
    if (mode === 'build') { if (b) { sfx.tick(); if (b.site) { shut(); return hammer(b); } begin(b.k, b); } return; } if (mode) return;
    if (puffAt(px, py) && (!b || (built('cloudhouse') && !bubbleAt(px, py)))) { sfx.boing(); if (built('cloudhouse')) return puffHome(); return say(PUF, pick(GRUMBLE[mood()])); } if (!b && p) return chat(p); if (!b) { const t = toTile(px, py); if (!clear(Math.floor(t[0]), Math.min(N - 1, Math.floor(t[1])))) { sfx.bump(); return toast('Nothing but fog. Finish the next building to push it back!'); } go(lead(), Math.floor(t[0]), Math.floor(t[1])); rings.push([t[0], t[1], now()]); return; }
    if (b.site) return hammer(b); visit(b);
  }
  function visit(b) {
    b.hop = now(); if (b.k === 'field') { return float(b, b.c ? ripe(b) ? '' : `${G[b.c][0]}: ${Math.ceil(CROP[b.c] - (now() - b.t) / 1000)} s` : ''); } if (b.k === 'depot') { sfx.tick(); return board(); } if (b.k === 'barn') { sfx.tick(); return barn(); } if (PEN[b.k]) return pen(b); if (MAKE[b.k]) { if (done(b)) return collect(b); sfx.tick(); return factory(b); }
    const kind = T[b.k][6]; if (kind !== 'Pretty' && now() - (b.p || 0) >= RENT) { const c = rent(b); b.p = now(); money(c); float(b, `+${c}`); burst(...mid(b), 8); mark(); return; }
    if (kind === 'Homes') return house(b); sfx.tick(); if (ROOM[b.k]) { const r = b.k === 'home' && ['pool', 'kitchen', 'living', 'bedroom', 'studio', 'attic'].includes(save.at) ? save.at : ROOM[b.k]; return enterRoom(r, b.k === 'home' && S.ch ? () => Quest.hello() : null); } if (b.k === 'cloudhouse') return puffHome(); if (b.k === 'office') return Mystery.open();
    if (kind !== 'Pretty') return door(b); sfx.boing(); b.jump = now(); float(b, pick(LINES[b.k] || ['Hello!']));
  }
  function house(b) {
    const w = F[b.who] || F[0], h = hearts(b), d = Shops.open(w[0] + '’s home', 'center'), t = box(d, 'thouse'), p = box(t, 'twho'); p.append(person(w[1].sp, w[1].dye, w[1].wear)); t.append(el('p', 'bubble', pick(w[2]))); box(d, 'thearts', heartRow(h.n)); const L = el('ul', 'twish'); for (const [ok, y, n] of h.L) L.append(el('li', ok ? 'yes' : '', ok ? y : n)); d.append(L); playRow(d, b.k); if (h.n > 2) hit('smile');
    d.append(el('p', '', `Pays ${rent(b)} coins every few minutes. Happier neighbours pay more.`)); const r = box(d, 'row'); btn(r, 'Move the house', () => { Shops.close(); begin(b.k, b); }); btn(r, 'Back to town', Shops.close, 'gold');
  }

  /* ---------- people on the streets ---------- */
  let crowd = []; const block = (x, y) => !inside(x, y) || !clear(x, y) || tileAt(x, y) || roadAt(x, y) === 2, lead = () => crowd[0];
  const soft = b => b.k === 'field' || T[b.k][6] === 'Pretty'; // when everything is built up she may step through the flowers
  function path(ax, ay, bx, by, only) { const key = (x, y) => x + y * N, ok = (x, y) => only === 2 ? inside(x, y) && clear(x, y) && roadAt(x, y) !== 2 && (!tileAt(x, y) || soft(tileAt(x, y))) : only ? inside(x, y) && clear(x, y) && roadAt(x, y) & 1 : !block(x, y), from = new Map([[key(ax, ay), -1]]), Q = [[ax, ay]]; for (let i = 0; i < Q.length; i++) { const [x, y] = Q[i]; if (x === bx && y === by) { const out = []; let k = key(x, y); while (k !== -1) { out.unshift([k % N, Math.floor(k / N)]); k = from.get(k); } return out.slice(1); } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!from.has(key(a, b)) && ok(a, b)) { from.set(key(a, b), key(x, y)); Q.push([a, b]); } } } return null; }
  function nearest(x, y) { let best = [8, 15], bd = 1e9; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const d = (i - x) ** 2 + (j - y) ** 2 - (roadAt(i, j) & 1 ? 0.5 : 0); if (d < bd && !block(i, j)) { bd = d; best = [i, j]; } } return best; }
  function go(p, x, y) { if (!p) return; x = clamp(x, 0, N - 1); y = clamp(y, 0, N - 1); if (block(x, y)) [x, y] = nearest(x, y); const a = Math.floor(p.x), b = Math.floor(p.y), w = path(a, b, x, y) || path(a, b, x, y, 2); if (w && w.length) { p.way = w; p.wait = 0; } else say(p, 'I can’t get through! Can you move something?'); }
  function people() { // Layla, Adam, Miso and everyone who has a house
    const want = [{ id: 'layla' }, { id: 'adam' }, { id: 'miso' }, ...(cur() && typeof cur().w === 'number' && !homes().some(h => h.who === cur().w) ? [{ id: 'guest', gw: cur().w }] : []), ...homes().filter(h => !h.site).slice(0, 14).map(h => ({ id: 'h' + h.who, h }))]; crowd = want.map((w, i) => { const old = crowd.find(c => c.id === w.id), [sx, sy] = w.h ? nearest(w.h.x + W2(w.h) / 2, w.h.y + D2(w.h)) : nearest(8 + i, 15), c = old || { id: w.id, x: sx + 0.5, y: sy + 0.5, way: [], wait: Math.random() * 4, off: (i % 5 - 2) * 0.11, d: 1, t: Math.random() * 9 }; c.h = w.h; c.gw = w.gw; c.way = []; if (block(Math.floor(c.x), Math.floor(c.y))) { const [a, b] = nearest(c.x, c.y); c.x = a + 0.5; c.y = b + 0.5; } return c; });
  }
  const look = c => c.id === 'layla' ? ['girl', 'side', save.dye.layla, save.wear.layla] : c.id === 'adam' ? ['adam', 'aside', save.dye.adam, save.wear.adam] : (w => [w.sp, w.sp === 'girl' ? 'side' : 'aside', w.dye, w.wear])(F[c.h ? c.h.who : c.gw][1]);
  function stroll(dt) {
    for (const c of crowd) {
      c.t += dt; if (!c.way.length) { if ((c.wait -= dt) > 0) continue; c.wait = 2 + Math.random() * 6; if (c.id === 'layla' && c.led) continue; const L = []; for (let i = 0; i < N * N; i++) if (grid[i] & 1 && clear(i % N, Math.floor(i / N))) L.push(i); const x = Math.floor(c.x), y = Math.floor(c.y); let t = L.length ? pick(L) : pick([...Array(N * N).keys()]); if (c.id !== 'layla' && c.id[0] !== 'h' && Math.random() < 0.6) { const [a, b] = nearest(lead().x + Math.random() * 2 - 1, lead().y + Math.random() * 2 - 1); t = a + b * N; } const w = path(x, y, t % N, Math.floor(t / N), roadAt(x, y) & 1 && grid[t] & 1) || path(x, y, t % N, Math.floor(t / N)); c.way = w && w.length < 26 ? w : []; continue; }
      const [tx, ty] = c.way[0], dx = tx + 0.5 - c.x, dy = ty + 0.5 - c.y, d = Math.hypot(dx, dy), v = dt * (c.id === 'layla' ? 2.3 : 1.25); if (Math.abs(dx - dy) > 0.02) c.d = dx - dy > 0 ? 1 : -1; if (d <= v) { c.x = tx + 0.5; c.y = ty + 0.5; c.way.shift(); if (c.way.length && block(...c.way[0]) && !(tileAt(...c.way[0]) && soft(tileAt(...c.way[0])))) c.way = []; } else { c.x += dx / d * v; c.y += dy / d * v; }
    }
  }
  function whoAt(px, py) { const [X, Y] = toWorld(px, py); return [...crowd].sort((a, b) => b.x + b.y - a.x - a.y).find(c => { const x = wx(c.x + c.off, c.y - c.off), y = wy(c.x, c.y); return Math.abs(X - x) < 12 && Y < y + 4 && Y > y - (c.id === 'miso' ? 20 : 44); }); }
  const TALK = { layla: ['This is MY town!', 'Shall we build a pool?', 'Tap the ground and I will go there.', 'I am the mayor. I need a bigger hat.'], adam: ['Where is my football pitch?', 'I can drive the truck. Probably.', 'Race you to the barn!'], miso: ['Meow.', 'Mayor Miso. It has a ring to it.', 'The chickens looked at me funny.'] };
  function chat(c) { c.hop = now(); { const w = wisher(c); if (w) { sfx.boing(); say(c, w.say); return; } } if (c.id === 'miso') sfx.meow(); else sfx.boing(); say(c, c.id === 'guest' ? cur() ? cur().say : 'Hello!' : pick(c.h ? F[c.h.who][2] : TALK[c.id])); }
  const says = []; function say(c, t) { if (!c) return; const i = says.findIndex(s => s.c === c); if (i >= 0) says.splice(i, 1); if (says.length > 1) says.shift(); says.push({ c, t, a: now(), ms: 1700 + t.length * 45 }); }

  /* ---------- the fog, and Puff who sits on top of it ---------- */
  const PUF = { id: 'puff', x: 0, y: 0 }, GRUMBLE = [['Zzzzz...', 'Zzz... no trumpets... zzz...'], ['Shhh!', 'I am trying to sleep up here.', 'Is it morning? No? Good.'], ['WHO is hammering?', 'I liked it better when it was empty.', 'I am not looking. I am only peeking.'], ['What are you building now?', 'Is there cake? I am not hungry. Is there cake?', 'That one is quite pretty. Do not tell anyone.'], ['Hello down there!', 'Shall I make some shade for you?', 'I can see my house from here. I live in the sky.']];
  const FOG = []; for (let x = -4; x <= N + 4; x += 1.7) for (let y = -4; y <= N + 3; y += 1.7) FOG.push({ x: x + (Math.round(y * 7) % 3) * 0.25, y, k: FOG.length % 2, a: -1, s: 0.95 + (FOG.length * 7 % 5) * 0.07 }); FOG.sort((p, q) => p.x + p.y - q.x - q.y);
  function drawFog(t, dt) {
    const f = free() + 1.35; for (const p of FOG) { const to = far(p.x, Math.min(p.y, N)) > f ? 1 : 0; if (p.a < 0) p.a = to; p.a += (to - p.a) * Math.min(1, dt * 1.6); if (p.a < 0.02) continue; const fk = p.k + (far(p.x, Math.min(p.y, N)) > f + 2.4 ? 2 : 0), q = pic('fog' + fk, () => A.fog(fk)); if (!q) continue; g.save(); g.globalAlpha = Math.min(1, p.a * 1.15); const o = 1 - p.a; g.translate(wx(p.x, p.y) + Math.sin(t * 0.5 + p.x * 2 + p.y) * 3 + (p.x - p.y + 4.5) * o * 14, wy(p.x, p.y) - 8 - o * 60 + Math.sin(t * 0.8 + p.y * 3) * 2); { const s = p.s * (fk > 1 ? 1.35 : 1); g.scale(s, s); } paint(q); g.restore(); }
    if (built('cloudhouse')) return drawPuff(t, dt); const e = Math.min(free(), 14.5) + 2.1, X = 8.5 - e, Y = 13 - e; if (!PUF.x && !PUF.y) { PUF.x = X; PUF.y = Y; } PUF.x += (X - PUF.x) * Math.min(1, dt * 1.4); PUF.y += (Y - PUF.y) * Math.min(1, dt * 1.4); const m = mood(), p = pic('puff' + m, () => A.puff(m)); if (p) { g.save(); g.translate(wx(PUF.x, PUF.y), wy(PUF.x, PUF.y) - 26 + Math.sin(t * 1.3) * 5); const z = 1 + Math.sin(t * 1.3) * 0.02; g.scale(z, 2 - z); g.translate(-110 * 0.85, -67 * 0.85); g.scale(0.85, 0.85); paint(p); g.restore(); }
  }
  function puffAt(px, py) { const [X, Y] = toWorld(px, py); if (built('cloudhouse')) return Math.abs(X - wx(PUF.x, PUF.y)) < 46 && Math.abs(Y - wy(PUF.x, PUF.y) + 84) < 30; return Math.abs(X - wx(PUF.x, PUF.y)) < 86 && Math.abs(Y - wy(PUF.x, PUF.y) + 26) < 50; }

  /* ---------- little effects ---------- */

  const bits = [], floats = [], rings = [];
  const float = (b, t, wait = 0) => { if (t) floats.push({ b, t, a: now() + wait }); }, gain = (b, k, n, wait = 0) => floats.push({ b, k, t: '+' + n, a: now() + wait });
  function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 70; bits.push({ x: wx(x, y), y: wy(x, y) - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 90, c: ['#ffc933', '#ff6f7d', '#7fe3ff', '#fff'][i % 4], r: 3 + Math.random() * 3, l: 1 }); } }
  function dust(b) { for (const [x, y] of edge(b)) for (let i = 0; i < 2; i++) bits.push({ x: wx(x + 0.5, y + 0.5), y: wy(x + 0.5, y + 0.5), vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30, c: '#fff6e0', r: 5 + Math.random() * 5, l: 0.8, soft: 1 }); }

  /* ---------- drawing ---------- */
  const iso = () => g.transform(32, 16, -32, 16, 0, 0);
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }, TUFT = Array.from({ length: 110 }, (_, i) => [rnd(i) * N, rnd(i + 200) * N, i % 9]);
  const EDGE = [[-1.4, -1.4, 0], [1.5, -1.3, 1], [4, -1.4, 0], [6.2, -1.3, 2], [9, -1.4, 0], [12, -1.3, 1], [15, -1.4, 0], [17.5, -1.3, 2], [-1.4, 2, 2], [-1.3, 5, 0], [-1.4, 8, 1], [-1.3, 11, 0], [-1.4, 14, 2], [18.7, 2, 0], [18.8, 6, 2], [18.7, 10, 0], [18.8, 13.5, 1]];
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const STREET = '#968dbf';
  function island(t) {
    g.save(); iso(); g.fillStyle = '#7fdcf5'; rr(-3.6, -3.6, N + 7.2, N + 8.2, 3); g.fill(); g.fillStyle = '#a9ecfa'; rr(-3 - Math.sin(t) * 0.12, -3 - Math.sin(t) * 0.12, N + 6 + Math.sin(t) * 0.24, N + 7 + Math.sin(t) * 0.24, 2.8); g.fill(); g.restore();
    const slab = (dy, a, b, w, h, r, c, line) => { g.save(); g.translate(0, dy); iso(); rr(a, b, w, h, r); g.fillStyle = c; g.fill(); g.restore(); if (line) { g.strokeStyle = '#2d1b4e'; g.lineWidth = 2.2; g.stroke(); } };
    slab(16, -2.5, -2.5, N + 5, N + 6, 2.4, '#d9a566', 1); slab(8, -2.5, -2.5, N + 5, N + 6, 2.4, '#ecc383'); slab(0, -2.5, -2.5, N + 5, N + 6, 2.4, '#ffe6ad', 1); slab(0, -2, -2, N + 4, N + 5, 2, '#7ccf5c'); slab(0, 0, 0, N, N, 0.6, '#8edb6a');
    // the big road runs along the shore and over a bridge on both sides
    const road = (c, a, b, w) => { g.save(); iso(); g.fillStyle = c; g.fillRect(a, N + 1.2 - w / 2, b - a, w); g.restore(); }; g.save(); g.translate(0, 12); road('#5fb9d8', -26, -2.6, 1.9); road('#5fb9d8', N + 2.6, N + 26, 1.9); g.restore(); for (let i = -24; i < N + 26; i += 3) if (i < -3 || i > N + 2) { g.fillStyle = '#b9a6d9'; g.fillRect(wx(i, N + 2.1) - 4, wy(i, N + 2.1), 8, 22); } road('#2d1b4e', -26, N + 26, 1.76); road('#fff3df', -26, N + 26, 1.66); road(STREET, -26, N + 26, 1.34); g.save(); iso(); g.strokeStyle = '#fff'; g.lineWidth = 0.08; g.setLineDash([0.5, 0.45]); g.beginPath(); g.moveTo(-26, N + 1.2); g.lineTo(N + 26, N + 1.2); g.stroke(); g.restore();
  }
  function ground() {
    g.lineCap = 'round'; for (const [x, y, k] of TUFT) { const X = Math.floor(x), Y = Math.floor(y); if (roadAt(X, Y) || tileAt(X, Y)) continue; const a = wx(x, y), b = wy(x, y); if (k < 6) { g.strokeStyle = '#6cbf4e'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(a - 3, b - 4); g.lineTo(a, b); g.lineTo(a + 1, b - 5); g.moveTo(a, b); g.lineTo(a + 4, b - 3); g.stroke(); } else { g.fillStyle = ['#fff', '#ffe27a', '#ffb3d4'][k - 6]; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(a + Math.cos(i * 1.57) * 2, b + Math.sin(i * 1.57) * 1.6, 1.5, 0, 7); g.fill(); } } }
    const lines = (bit, w, c, dash, to = bit) => { g.save(); iso(); g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (!(roadAt(x, y) & bit)) continue; let n = 0; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (roadAt(x + dx, y + dy) & to) { n++; if (dx + dy > 0) { g.moveTo(x + 0.5, y + 0.5); g.lineTo(x + dx + 0.5, y + dy + 0.5); } } if (!n && !dash) { g.moveTo(x + 0.49, y + 0.5); g.lineTo(x + 0.51, y + 0.5); } } g.stroke(); g.restore(); };
    lines(2, 0.98, '#5aa84a'); lines(2, 0.86, '#ecc98d'); lines(2, 0.66, '#4cc3f0'); lines(2, 0.06, '#c9f3ff', [0.24, 0.5]);
    // the streets meet the big road
    const down = x => roadAt(x, N - 1) & 1, link = (h, y, r, c) => { g.save(); iso(); g.fillStyle = c; for (let x = 0; x < N; x++) if (down(x)) { const m = x + 0.5; g.beginPath(); g.moveTo(m - h, N - 0.5); g.lineTo(m - h, y - r); g.quadraticCurveTo(m - h, y, m - h - r, y); g.lineTo(m + h + r, y); g.quadraticCurveTo(m + h, y, m + h, y - r); g.lineTo(m + h, N - 0.5); g.closePath(); g.fill(); } g.restore(); };
    lines(1, 0.94, '#2d1b4e'); link(0.47, N + 0.35, 0.24, '#2d1b4e'); lines(1, 0.86, '#fff3df'); link(0.43, N + 0.42, 0.28, '#fff3df'); lines(1, 0.62, STREET); link(0.31, N + 0.57, 0.3, STREET); lines(1, 0.05, '#ffffffcc', [0.2, 0.3]);
    // no lane markings in the middle of a crossing
    g.save(); iso(); g.fillStyle = STREET; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (roadAt(x, y) === 1 && [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([a, b]) => roadAt(x + a, y + b) & 1).length > 2) g.fillRect(x + 0.2, y + 0.2, 0.6, 0.6); for (let y = 0; y < N; y++) for (let x = 0; x < N - 1; x++) if (roadAt(x, y) === 1 && roadAt(x + 1, y) === 1) { if (y === N - 1) g.fillRect(x + 0.2, y + 0.2, 1.6, 1.4); else if (roadAt(x, y + 1) === 1 && roadAt(x + 1, y + 1) === 1) g.fillRect(x + 0.2, y + 0.2, 1.6, 1.6); } g.restore();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (roadAt(x, y) === 3) { const h = (roadAt(x - 1, y) | roadAt(x + 1, y)) & 1 && !(roadAt(x - 1, y) & 2 && roadAt(x + 1, y) & 2); g.save(); iso(); const rail = (a, b, c, d) => { g.lineCap = 'round'; for (const [w, k] of [[0.2, '#2d1b4e'], [0.12, '#ffcf8a']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }; g.fillStyle = '#d9a05e'; if (h) { g.fillRect(x, y + 0.14, 1, 0.72); g.fillStyle = '#b57f45'; for (let i = 0; i < 4; i++) g.fillRect(x + i * 0.25, y + 0.14, 0.04, 0.72); rail(x, y + 0.12, x + 1, y + 0.12); rail(x, y + 0.88, x + 1, y + 0.88); } else { g.fillRect(x + 0.14, y, 0.72, 1); g.fillStyle = '#b57f45'; for (let i = 0; i < 4; i++) g.fillRect(x + 0.14, y + i * 0.25, 0.72, 0.04); rail(x + 0.12, y, x + 0.12, y + 1); rail(x + 0.88, y, x + 0.88, y + 1); } g.restore(); }
  }
  function squash(b, t) { const a = (now() - (b.hop || 0)) / 380; if (a > 1 || a < 0) return 1; const born = b.born && b.born === b.hop ? 0.22 : 0.08; return 1 + Math.sin(a * Math.PI * 2) * born * (1 - a); }
  function drawB(b, t, a = 1) {
    const w = T[b.k][1], d = T[b.k][2]; g.save(); g.globalAlpha = a; g.translate(wx(b.x, b.y), wy(b.x, b.y)); if (b.f) g.scale(-1, 1); const s = squash(b, t), base = (w + d) * 8; if (s !== 1) { g.translate((w - d) * 16, base); g.scale(2 - s, s); g.translate(-(w - d) * 16, -base); }
    if (b.k === 'field') { const st = b.c ? age(b) : 0; paint(pic('f' + (b.c || '') + st, () => A.field(b.c || 0, st))); g.restore(); return; }
    if (b.site) { // a building site: it grows out of the ground with every tap
      const H = T[b.k][3], bot = (w + d) * 16 + 4, k = 0.12 + (1 - b.site / 4) * 0.88, top = bot - (H + bot) * k; const q1 = (x, y) => [(x - y) * 32, (x + y) * 16], e = 0.16, co = [q1(e, e), q1(w - e, e), q1(w - e, d - e), q1(e, d - e)]; g.fillStyle = '#d9b98a'; g.beginPath(); co.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); if (b.site < 4) { g.save(); g.beginPath(); g.rect(-d * 32 - 12, top, (w + d) * 32 + 24, bot - top + 14); g.clip(); paint(pic(b.k + (b.v || 0), () => A.build(b.k, b.v || 0))); g.restore(); }
      g.lineCap = 'round'; for (const [lw, c] of [[6, '#2d1b4e'], [3, '#ffcf6a']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const p of [co[3], co[2], co[1]]) { g.moveTo(...p); g.lineTo(p[0], p[1] - 30); } for (const q of [11, 23]) [co[3], co[2], co[1]].forEach((p, i) => i ? g.lineTo(p[0], p[1] - q) : g.moveTo(p[0], p[1] - q)); g.stroke(); } g.restore(); return;
    }
    paint(pic(b.k + (b.v || 0), () => A.build(b.k, b.v || 0))); const j = Math.max(0, 1 - (now() - (b.jump || 0)) / 1600);
    const sp = A.SPIN[b.k]; if (sp) { const run = b.k === 'mill' ? (b.q && b.q.length && !b.q.every(q => q[1] <= now()) ? 2.4 : 0.35) : 0.35; b.a = (b.a || 0) + (run + j * 5) * step1; const p = pic('spin' + b.k, () => A.spinSvg(b.k)); if (p) { g.save(); g.transform(1, 0.5, 0, 1, sp[0], sp[1]); g.rotate(b.a); paint(p); g.restore(); } }
    trim(b, t, w, d, a);
    if (PEN[b.k]) { const hen = b.k === 'hen', n = hen ? 3 : 2; for (let i = 0; i < n; i++) { const e = b.t && !penReady(b) ? 1 : 0.35, x = hen ? [1.5, 1.05, 1.6][i] : [2.15, 2.2][i], y = hen ? [0.55, 1.6, 1.35][i] : [0.55, 1.4][i], q = t * (1.4 + i * 0.3) + i * 2, p = pic(hen ? 'chick' : 'moo', () => A.extra(hen ? 'chick' : 'moo')); if (!p) continue; g.save(); g.translate(wx(x, y) + Math.sin(q * 0.5) * 4, wy(x, y) - Math.abs(Math.sin(q * 3)) * 3 * e - Math.abs(Math.sin(j * 9)) * 14 * j); if (Math.cos(q * 0.5) < 0) g.scale(-1, 1); if (hen) g.scale(0.8, 0.8); else g.scale(0.92, 0.92); g.translate(0, -16); paint(p); g.restore(); } }
    if (b.k === 'fountain') { g.fillStyle = '#d6f6ff'; for (let i = 0; i < 12; i++) { const q = (t * 0.9 + i / 12) % 1, v = (i % 2 ? 1 : -1) * (6 + (i % 3) * 7); g.beginPath(); g.arc(v * q, 32 - 44 - Math.sin(q * 3.14) * (14 + j * 24) + q * 28, 2.2, 0, 7); g.fill(); } }
    if (MAKE[b.k] && b.k !== 'mill' && b.q && b.q.some(q => q[1] > now())) { const [px, py] = b.k === 'bakery' ? [0, -40] : b.k === 'dairy' ? [34, -30] : [-6, -22]; for (let i = 0; i < 4; i++) { const q = (t * 0.45 + i / 4) % 1; g.globalAlpha = a * (1 - q) * 0.8; g.fillStyle = '#fff'; g.beginPath(); g.arc(px + Math.sin(q * 5 + i) * 5, py - q * 34, 4 + q * 7, 0, 7); g.fill(); } }
    if (b.k === 'pitch') { const q = j ? 1 - j : (Math.sin(t * 0.6) + 1) / 2, x = 0.6 + q * 2.8, y = 1.5 + Math.sin(t * 1.7) * 0.5 * (1 - Math.abs(q - 0.5) * 2); g.globalAlpha = a; g.fillStyle = '#fff'; g.strokeStyle = '#2d1b4e'; g.lineWidth = 1.5; g.beginPath(); g.arc(wx(x, y), wy(x, y) - 4 - Math.abs(Math.sin(t * 4)) * 5, 4, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  }
  // the little round signs above buildings
  function sign(b) { if (ghost || mode === 'paint') return ''; if (b.site) return '#'; const tk = task(); if (tk && !mode && T[b.k][6] !== 'Pretty' && calls(tk[1], b.k)) return '*'; if (PEN[b.k]) return penReady(b) ? PEN[b.k][2] : b.t ? '' : '?' + PEN[b.k][0]; if (MAKE[b.k]) return done(b) ? b.q[0][0] : ''; const k = T[b.k][6]; if ((k === 'Homes' || k === 'Fun') && now() - (b.p || 0) >= RENT) return '$'; if (b.k === 'depot' && !S.truck && S.orders.some(o => enough(o.q))) return '!'; return ''; }
  const calls = (e, k) => e === 'win:' + k || (e === 'page' && k === 'home') || (FROM[e] && ROOM[k] === FROM[e][0]) || (e === 'swim' && k === 'pool') || (e === 'case' && k === 'office') || (e === 'smile' && T[k][6] === 'Homes');
  const signAt = b => { const [x, y] = mid(b); return [wx(x, y), wy(x, y) - (b.site ? 34 : T[b.k][3] * 0.72) - 6]; };
  function drawSign(b, t) { let k = sign(b); if (!k) return; const [X, Y] = signAt(b), hungry = k[0] === '?'; if (hungry) k = k.slice(1); g.save(); g.translate(X, Y + Math.sin(t * 3 + b.x) * 2.5); const z = Math.max(1, 0.85 / cam.z); g.scale(z, z); g.fillStyle = hungry ? '#efe6ff' : '#fff'; g.strokeStyle = '#2d1b4e'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 15, 0.62 * Math.PI, 2.38 * Math.PI); g.lineTo(0, 22); g.closePath(); g.fill(); g.stroke();
    if (k === '$') { g.fillStyle = '#ffc933'; g.strokeStyle = '#c98a00'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 8.4, 0, 7); g.fill(); g.stroke(); } else if (k === '*') { g.fillStyle = '#ff5fa2'; g.beginPath(); g.moveTo(-5, -8); g.lineTo(9, 0); g.lineTo(-5, 8); g.closePath(); g.fill(); } else if (k === '#') { const p = pic('hammer', () => HAMMER); if (p) { g.rotate(Math.sin(t * 8) * 0.25); g.drawImage(p.c, -12, -12, 24, 24); } } else if (k === '!') { g.fillStyle = '#ff4d7d'; g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('!', 0, 8); } else { const p = pic('g' + k, () => A.good(k)); if (p) { g.globalAlpha = hungry ? 0.6 : 1; g.drawImage(p.c, -11, -11, 22, 22); } } g.restore(); }
  function drawMan(c, t) {
    const X = wx(c.x + c.off, c.y - c.off), Y = wy(c.x, c.y), walk = c.way.length > 0, h = (now() - (c.hop || 0)) / 400, up = h < 1 ? Math.sin(h * 3.14) * 12 : 0; g.save(); g.translate(X, Y); g.fillStyle = '#2d1b4e33'; g.beginPath(); g.ellipse(0, 0, 9, 4.4, 0, 0, 7); g.fill(); const bob = walk ? Math.abs(Math.sin(c.t * 9)) * 2.4 : 0; g.translate(0, -bob - up); if (walk) g.rotate(Math.sin(c.t * 9) * 0.06);
    if (c.id === 'miso') { if (cat.complete && cat.naturalWidth) { if (c.d > 0) g.scale(-1, 1); g.drawImage(cat, -11, -21, 22, 23); } g.restore(); return; }
    const L = look(c), m = man(c.id, walk ? L[1] : L[0], L[2], L[3]); if (m) { const k = 43 / (m.h - 90); if (walk && c.d < 0) g.scale(-1, 1); g.drawImage(m.c, -m.w * k / 2, -(m.h - 20) * k, m.w * k, m.h * k); } g.restore(); if (wisher(c)) { const p = pic('wstar', () => WSTAR); if (p) { g.save(); g.translate(X, Y - 58 + Math.sin(t * 3 + c.off * 20) * 2.5); const z = Math.max(1, 0.8 / cam.z); g.scale(z, z); g.drawImage(p.c, -11, -11, 22, 22); g.restore(); } }
  }
  const cat = new Image(); cat.src = 'art/p10.webp';
  function drawTruck(t) { if (!built('depot')) return; const p = pic('truck', () => A.extra('truck')); let x = 8.6; if (S.truck) { const q = (now() - S.truck.t) / AWAY; x = q < 0.42 ? 8.6 + (q / 0.42) ** 2 * 30 : q < 0.58 ? 99 : 8.6 - (1 - (q - 0.58) / 0.42) ** 2 * 30; } if (x > 60 || !p) return; const y = N + 0.75, go1 = !!S.truck; g.save(); g.translate(wx(x, y), wy(x, y) - (go1 ? Math.abs(Math.sin(t * 16)) * 1.4 : 0)); paint(p); if (go1) { g.fillStyle = '#ffffffaa'; for (let i = 0; i < 3; i++) { const q = (t * 2 + i / 3) % 1; g.beginPath(); g.arc(-34 - q * 22, 12 - q * 12, 3 + q * 6, 0, 7); g.globalAlpha = 1 - q; g.fill(); } } g.restore(); }
  function words(X, Y, t, bg) { g.font = '700 14px "Baloo 2","Trebuchet MS",sans-serif'; g.textAlign = 'center'; const L = []; let l = ''; for (const w of t.split(' ')) { if ((l + ' ' + w).length > 24 && l) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } L.push(l); const w = Math.max(...L.map(q => g.measureText(q).width)) + 20, h = L.length * 17 + 10; X = clamp(X, w / 2 + 6, vw - w / 2 - 6); Y = Math.max(h + 66, Y); g.fillStyle = bg; g.strokeStyle = '#2d1b4e'; g.lineWidth = 2.5; rr(X - w / 2, Y - h, w, h, 12); g.fill(); g.stroke(); g.fillStyle = '#2d1b4e'; L.forEach((q, i) => g.fillText(q, X, Y - h + 19 + i * 17)); }
  let step1 = 0, last = 0, tT = 0;
  function frame(ms) {
    if (root.hidden) return; requestAnimationFrame(frame); const dt = step1 = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; tT += dt; slow = Math.max(0, slow + (dt > 0.03 ? 1 : -1)); if (slow > 90 && sharp > 1.3) { sharp = Math.max(1.25, Math.min(sharp, devicePixelRatio || 1) - 0.5); slow = 0; size(); } /* an older iPad draws fewer dots and stays smooth */ const t = tT; home(); stroll(dt); if (now() > quiet && !mode && !touch.size && tray.hidden && !document.querySelector('dialog[open]')) { hush(400); turn(); if (root.hidden) return; } if (aim) { const k = Math.min(1, dt * 6); cam.x += (aim[0] - cam.x) * k; cam.y += (aim[1] - cam.y) * k; if (Math.hypot(aim[0] - cam.x, aim[1] - cam.y) < 1) aim = null; hold(); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high'; g.fillStyle = '#4bbde8'; g.fillRect(0, 0, vw, vh); g.translate(vw / 2, vh / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
    g.strokeStyle = '#8fdcf5'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = rnd(i + 5) * 2600 - 1300, y = rnd(i + 90) * 1900 - 620 + Math.sin(t + i) * 4; g.globalAlpha = 0.45 + Math.sin(t * 1.3 + i) * 0.35; g.beginPath(); g.moveTo(x - 13, y); g.quadraticCurveTo(x - 6, y - 6, x, y); g.quadraticCurveTo(x + 6, y - 6, x + 13, y); g.stroke(); } g.globalAlpha = 1;
    const key = [cam.x, cam.y, cam.z, rev].join(); if (key !== seen) { seen = key; laid = ''; island(0); ground(); } else { if (key !== laid) { // while the map stands still, land and roads are drawn once and kept
      laid = key; back2.setTransform(1, 0, 0, 1, 0, 0); back2.clearRect(0, 0, cv.width, cv.height); back2.setTransform(g.getTransform()); g = back2; island(0); ground(); g = front2; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(under2, 0, 0); g.restore(); } if (mode === 'place' || mode === 'paint') { g.save(); iso(); g.strokeStyle = '#ffffff70'; g.lineWidth = 0.03; g.beginPath(); for (let i = 0; i <= N; i++) { g.moveTo(i, 0); g.lineTo(i, N); g.moveTo(0, i); g.lineTo(N, i); } g.stroke(); g.restore(); }
    for (const r of rings) { const q = (now() - r[2]) / 450; if (q > 1) continue; g.strokeStyle = `rgba(255,255,255,${1 - q})`; g.lineWidth = 3; g.beginPath(); g.ellipse(wx(r[0], r[1]), wy(r[0], r[1]), 6 + q * 18, 3 + q * 9, 0, 0, 7); g.stroke(); } if (rings.length && now() - rings[0][2] > 500) rings.shift();
    for (const [x, y, k] of EDGE) if (x < 0 || y < 0) { g.save(); g.translate(wx(x, y), wy(x, y)); paint(pic('tree' + k, () => A.build('tree', k))); g.restore(); }
    const men1 = crowd.map(c => { let i = 0; order.forEach((o, j) => { if ((o.X <= c.x || o.Y <= c.y) && !(c.x < o.x || c.y < o.y)) i = j + 1; else if ((o.X <= c.x || o.Y <= c.y) && c.x + c.y > (o.x + o.X + o.y + o.Y) / 2) i = j + 1; }); return [i, c]; }).sort((a, b) => a[0] - b[0] || a[1].x + a[1].y - b[1].x - b[1].y); let m = 0;
    let gi = -1; if (ghost) { const X = ghost.x + W2(ghost), Y = ghost.y + D2(ghost); gi = 0; order.forEach((o, j) => { if (o.X <= ghost.x || o.Y <= ghost.y || (o.x < X && o.y < Y && o.X > ghost.x && o.Y > ghost.y)) gi = j + 1; }); const ok = canPut(ghost.k, ghost.x, ghost.y, ghost.f); g.save(); iso(); g.fillStyle = ok ? '#ffffffb0' : '#ff3d4dc0'; rr(ghost.x, ghost.y, W2(ghost), D2(ghost), 0.2); g.fill(); g.restore(); }
    const drawGhost = () => { const ok = canPut(ghost.k, ghost.x, ghost.y, ghost.f), sh = now() - (ghost.no || 0) < 300 ? Math.sin(now() / 20) * 4 : 0; g.save(); g.translate(sh, -6 - Math.sin(t * 5) * 2.5); drawB(ghost, t, ok ? 0.95 : 0.6); g.restore(); };
    for (let i = 0; i <= order.length; i++) { while (m < men1.length && men1[m][0] === i) drawMan(men1[m++][1], t); if (i === gi) drawGhost(); if (order[i]) drawB(order[i].b, t); }
    for (const [x, y, k] of EDGE) if (x > 0 && y > 0) { g.save(); g.translate(wx(x, y), wy(x, y)); paint(pic('tree' + k, () => A.build('tree', k))); g.restore(); } drawTruck(t); drawFog(t, dt); for (const o of order) if (clear(o.x, o.y)) drawSign(o.b, t);
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.l -= dt * 1.4; if (p.l <= 0) { bits.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.soft) p.vy += 260 * dt; g.globalAlpha = Math.min(1, p.l * 1.6); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], q = (now() - f.a) / (f.k ? 900 : 1500); if (q < 0) continue; if (q > 1) { floats.splice(i, 1); continue; } const [x, y] = mid(f.b), [X, Y] = toScreen(wx(x, y), wy(x, y) - (f.k ? 14 : T[f.b.k][3] * 0.7)); g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; if (f.k) { const p = pic('g' + f.k, () => A.good(f.k)); if (p) g.drawImage(p.c, X - 28, Y - 26 - q * 46, 30, 30); g.font = '800 20px "Baloo 2",sans-serif'; g.textAlign = 'left'; g.lineWidth = 5; g.strokeStyle = '#2d1b4e'; g.lineJoin = 'round'; g.strokeText(f.t, X + 5, Y - 4 - q * 46); g.fillStyle = '#fff'; g.fillText(f.t, X + 5, Y - 4 - q * 46); } else words(X, Y - q * 14, f.t, '#ffe9a0'); g.globalAlpha = 1; }
    for (let i = says.length - 1; i >= 0; i--) { const s = says[i]; if (now() - s.a > s.ms) { says.splice(i, 1); continue; } const [X, Y] = toScreen(wx(s.c.x, s.c.y), wy(s.c.x, s.c.y) - (s.c.id === 'miso' ? 26 : s.c.id === 'puff' && built('cloudhouse') ? 118 : 50)); words(X, Y, s.t, '#fff8e6'); }
  }

  /* ---------- coming and going ---------- */
  let seenOnce = 0;
  function open() {
    for (const b of S.b) { if (b.t > now()) b.t = now(); if (b.p > now()) b.p = now(); if (b.q) { const cap = now() + 200e3; b.q.forEach(q => { if (q[1] > cap) q[1] = now(); }); } } if (S.truck && S.truck.t > now()) S.truck.t = now(); if (S.rain > now()) S.rain = 0;
    YW.show('town'); $('toast').hidden = true; root.hidden = false; shown = ''; shut(); fill(); layout(); people(); if (!seenOnce) { seenOnce = 1; const [x, y] = mid(S.b.find(b => b.k === 'home') || S.b[0]); cam.z = clamp(Math.min(innerWidth / 700, innerHeight / 560), 0.8, 1.5); cam.x = wx(x, y); cam.y = wy(x, y) + 24; } size(); hud(); step(); hush(900); last = performance.now(); requestAnimationFrame(frame);
  }
  function leave() { enterRoom(['pool', 'kitchen', 'living', 'bedroom', 'studio', 'attic'].includes(save.at) ? save.at : 'living', S.ch ? () => Quest.hello() : null); }
  const SHOPS = { market: 'market', boutique: 'boutique', pets: 'pets', pizza: 'pizzeria', film: 'film', beach: 'beach', city: 'depot' }, can = r => !SHOPS[r] || built(SHOPS[r]);
  function won(k, n) { if (k === 'townhouse' || k === 'villa') k = 'cottage'; xp(3 + n * 3); hit('win:' + k); if (n > 1) hit('good:' + k); const f = S.fest, i = f && f.w === week() ? f.g.indexOf(k) : -1; if (i >= 0 && n > f.s[i]) { f.s[i] = n; fresh1++; mark(); } }
  const shot = {}; function figure(w, sd) { const boy = w === 'adam', q = typeof w === 'number' ? F[w % F.length][1] : null; const sp = q ? q.sp : boy ? 'adam' : 'girl', s2 = sd ? sp === 'girl' ? 'side' : 'aside' : sp; return man('p' + w, s2, q ? q.dye : save.dye[w], q ? q.wear : save.wear[w]); }
  { const old = Quest.hit; Quest.hit = (e, d) => { old(e, d); hit(e); }; const open1 = Mystery.open; Mystery.open = () => { if (built('office')) return open1(); if ($('panel').open) Shops.close(); toast('The detective office is still in the fog. It comes later in the story!'); }; }
  // Kitchen Rush can cook with food from the farm: up to five things, each worth three coins more
  const FRESH = ['tomato', 'cheese', 'chili', 'carrot', 'flour', 'egg', 'berry', 'noodles'];
  const freshN = () => FRESH.reduce((a, k) => a + have(k), 0);
  function fresh() { let n = 0; for (const k of FRESH) while (n < 5 && have(k)) { put(k, -1); n++; } return n; }
  const due = () => !!cur() && S.st >= cur().do.length;
  return { use: k => put(k, -1), source: k => !!G[k] && source(k), fetch: k => { Shops.close(); open(); doWish({ g: k }); }, due, open, leave, hide, won, can, has: built, figure, fresh, freshN, S, F, G, STORY, tile: (x, y) => toScreen(wx(x + 0.5, y + 0.5), wy(x + 0.5, y + 0.5)), dbg: { today, news, next, rain, puffHome, trophies: () => cupsNow(), skip: n => ahead += n, begin, place, roads, shut, shelf, grid: () => grid, ghost: () => ghost, cam, order: () => order, crowd: () => crowd, hearts, layout, people, source, letter, board, under, toScreen, size, hammer, visit, showGoal, turn, step, task, clear, canPut, mark, puffAt, PUF, hush: () => quiet = 0 } };
})();
Town.open();
