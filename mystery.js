// The city mystery: six suspects, five clue puzzles, one liar, and an ending the player chooses. A new thief every time.
window.Mystery = (() => {
  const { $, el, save, keep, tone, sfx, confetti } = YW, { person, pick, toast, money } = World;
  const mem = save.myst = Object.assign({ n: 0, ends: {}, stars: 0, cur: null, party: '' }, save.myst);
  const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), R = n => Math.floor(Math.random() * n), today = () => new Date().toDateString();
  const add = (p, c, html) => { const n = el('div', c); if (html) n.innerHTML = html; p.append(n); return n; };
  const btn = (p, t, fn, c) => { const b = el('button', c || '', t); b.onclick = () => { sfx.tick(); fn(b); }; p.append(b); return b; };
  const flash = (n, c) => { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); };

  /* ---------- the suspects ----------
     bits: glasses, star soles, sweet tooth, left hand. Any two people differ in at least two of them, so the clues always lead to one person. */
  const WHO = {
    pickle: { name: 'Captain Pickle', bits: [0, 1, 0, 1], sp: 'adam', dye: { main: 4, top: 6, hair: 3 }, wear: { head: 'sunhat', neck: 'scarf' }, hi: 'Ahoy! Make it quick. My ship is double-parked.',
      shoe: 'Stars on the bottom! A captain steers by the stars, even when they are on his feet.', eat: 'Salty crisps. Salty nuts. Salty EVERYTHING. I am a man of the sea.', hand: 'The left one! The right one is only for saluting.', no: 'ME? I once returned a sandwich I did not even steal! Shame on you!',
      why: 'Aye, it was me. I wanted it on my ship, so that the seagulls would finally respect me.', end: ['The whole city hears about it. The seagulls hear about it too. They have never laughed so hard. The captain says sorry to every single person, and then to every single seagull.', 'You put it back at midnight and never say a word. The next morning there is a tiny ship in a bottle on your step. The flag on it has your face.', 'You turn his ship into the party boat! The captain dances all night. The seagulls bring him a fish. That is respect.'] },
    zigzag: { name: 'Madame Zigzag', bits: [1, 0, 1, 0], sp: 'girl', dye: { main: 1, top: 3, hair: 5 }, wear: { head: 'flowers', eyes: 'round' }, hi: 'You may ask questions. You may NOT ask my age.',
      shoe: 'Waves, darling. I do not walk. I flow.', eat: 'Cake for breakfast. Cake for lunch. For dinner? Surprise! Cake.', hand: 'My right hand. It is insured for one million buttons.', no: 'A thief? In THESE shoes? I have never been so insulted, and I have been to art school!',
      why: 'Yes! I took it! I only wanted to paint it. It has better cheekbones than I do.', end: ['The story is on every front page. Madame Zigzag is furious. Not because of the story. Because of the photo.', 'Your secret is safe. Years from now, people will ask why the famous painting “The Thief” looks so much like Madame Zigzag. You will only smile.', 'You open an art show at the party, and her painting is the star of it. She cries for an hour. Then she signs your arm.'] },
    noodle: { name: 'Professor Noodle', bits: [1, 0, 0, 1], sp: 'adam', dye: { main: 2, top: 1, hair: 7 }, wear: { eyes: 'round', back: 'pack' }, hi: 'Hmm? Oh! A question! I LOVE questions. Is it about soup?',
      shoe: 'Wavy soles. Excellent grip on ice, soap and spilled soup. I have tested all three.', eat: 'Cheese. Purely for science. I have eaten four kilos of science this week.', hand: 'My left. My right hand is still sticky from an experiment in March.', no: 'Incorrect! Wrong! Zero points! Although I must say, a very interesting mistake.',
      why: 'I confess! It was an experiment. I had to know whether it could float. It could not.', end: ['The city makes the professor write “I will not test other people’s things” one hundred times. He writes a paper about it. He wins a prize for the paper.', 'You never tell anybody. In return he names a new kind of mould after you. It is blue. It is an honor.', 'You build a floating stage together, and it WORKS. The party happens on the water. Only four people fall in, and two of them are the professor.'] },
    waffle: { name: 'DJ Waffle', bits: [1, 1, 0, 0], sp: 'girl', dye: { main: 7, top: 5, hair: 2 }, wear: { head: 'phones', eyes: 'stars' }, hi: 'WHAT? Oh. Sorry. Headphones. What?',
      shoe: 'Star soles, baby! They leave little stars on the dance floor.', eat: 'Pizza crusts. Everybody leaves them. MORE FOR ME.', hand: 'Right hand for scratching records. Also for scratching my nose.', no: 'Whoa, whoa, whoa. Stop the music. You think it was ME? That hurts more than polka.',
      why: 'Okay, okay. I dropped a beat. The beat landed on it. I hid it so I could glue it back together.', end: ['Everyone knows now, so DJ Waffle writes a song called “Oops”. It is number one for eleven weeks. You are the angry voice in the chorus.', 'You both hold the glue and you both hold your tongue. At the party she plays your favorite song nine times in a row. Nobody knows why. You do.', 'You turn the broken bit into a drum. It sounds AMAZING. The whole city dances until the pizza runs out.'] },
    nana: { name: 'Nana Biscuit', bits: [0, 1, 1, 0], sp: 'girl', dye: { main: 6, top: 4, hair: 4 }, wear: { head: 'bow', neck: 'scarf' }, hi: 'Oh, a visitor! Sit down, dear. You look thin.',
      shoe: 'Little stars, dear. I sewed them on myself. I sew stars on everything. Mind your sleeve.', eat: 'Biscuits, with sugar, and a biscuit on the side. It is my name, dear. I cannot disappoint people.', hand: 'My right hand, dear. The left one holds the biscuits.', no: 'Oh dear. Oh DEAR. No biscuit for you. No, not even a broken one.',
      why: 'Somebody left it out in the cold! So I took it home and knitted it a sweater. Then everybody shouted “thief” and I got shy.', end: ['The whole city is told. The whole city goes “Awwww”. By Friday every lamp post, bench and pigeon in town has a sweater.', 'You keep her secret. She keeps your biscuit jar full. Forever. It is honestly becoming a problem.', 'You ask Nana to dress the WHOLE party. Everyone gets a sweater. It is thirty-eight degrees. Nobody dares to take it off.'] },
    turnip: { name: 'Postman Turnip', bits: [0, 0, 1, 1], sp: 'adam', dye: { main: 5, top: 5, hair: 2 }, wear: { head: 'cap', back: 'pack' }, hi: 'Parcel for you! No, wait. That one is for a goat. Hello!',
      shoe: 'Wavy soles. They are the quiet kind, so that dogs do not hear me coming. Dogs always hear me coming.', eat: 'Chocolate! I keep it in my letter bag. Some of the letters are quite sticky.', hand: 'I sign everything with my left. It says “Turnip” but it looks like a worm.', no: 'I deliver things! I do not UN-deliver things! There is a difference! I checked!',
      why: 'It had a label on it with the wrong address! I have been trying to deliver it for nineteen hours. My feet are very sad.', end: ['The city hears the story and gives Postman Turnip a map. He holds it upside down. It is still a big improvement.', 'You put it back together in the dark. From now on every one of your letters arrives first. Sometimes before it has been sent.', 'Turnip delivers the party! Balloons, cake and music, to every door in the city. Even the goat gets a slice.'] }
  };
  const SID = Object.keys(WHO), FACT = [['No glasses', 'Wears glasses'], ['Wavy soles', 'Star soles'], ['Loves salty food', 'Loves sweet food'], ['Right-handed', 'Left-handed']];
  const ASK = [['where', 'Where were you last night?'], ['shoe', 'What is under your shoes?', 1], ['eat', 'What is your favorite food?', 2], ['hand', 'Which hand do you write with?', 3]];
  const PLACES = { market: 'at the market', boutique: 'at the boutique', pets: 'at the pet center', pizza: 'at the pizza place', film: 'at the film studio', beach: 'on the beach' };
  const LOOT = {
    miso: { name: 'the golden Candy', pic: '<div class="mygold"><img src="art/p10.webp" alt=""></div>', say: 'Somebody has stolen the golden statue of ME. My beautiful golden face! The city party is TOMORROW!' },
    cake: { name: 'the party cake', pic: svg('0 0 120 120', B(12, 66, 96, 40, 8, '#ff9fc2') + B(26, 38, 68, 32, 8, '#fff0dc') + P('M12 78C24 92 36 74 48 86C60 96 72 74 84 86C96 94 104 80 108 78V70H12Z', '#fff') + [38, 60, 82].map(x => P(`M${x} 38V22`, 'none', 'stroke="#5aa9ff" stroke-width="6"') + E(x, 15, 5, 8, '#ffc933')).join('')), say: 'The party cake is GONE. All three floors of it. I only wanted to lick it a little, and somebody STOLE it. The party is tomorrow!' },
    ball: { name: 'the disco ball', pic: ITEMS.disco[3], say: 'No disco ball, no disco. No disco, no party. Somebody took it in the night, and the party is tomorrow! Meow! I mean, HELP!' }
  };
  const HIDE = [
    { room: 'pool', r: [76, 34, 89, 53], words: ['INSIDE', 'PINK', 'FLAMINGO'], at: 'It was sitting in the flamingo, wearing sunglasses.' }, { room: 'kitchen', r: [5, 17, 20, 68], words: ['BEHIND', 'COLD', 'MILK'], at: 'It was in the fridge the whole time. Right behind the milk.' },
    { room: 'bedroom', r: [17, 38, 53, 66], words: ['UNDER', 'STAR', 'PILLOW'], at: 'It was under the pillows. That explains the lumpy night.' }, { room: 'attic', r: [5, 30, 25, 64], words: ['INSIDE', 'SECRET', 'TENT'], at: 'It was in the secret tent. Not so secret any more.' }, { room: 'living', r: [21, 2, 33, 66], words: ['BEHIND', 'GREEN', 'CURTAIN'], at: 'It was behind the curtain. In OUR house! What a cheek!' }];
  const CLUE = { film: [0, 'The dark studio', 'It happened here, in the dark'], beach: [1, 'Footprints in the sand', 'Somebody walked away over the beach'], market: [2, 'The torn receipt', 'The thief bought a snack and tore up the receipt'], pizza: [3, 'The locked box', 'The thief left a locked box here'], pets: [4, 'The secret message', 'A puppy found a very strange note'] };
  const SPOT = { film: [56, 40], beach: [57, 48], market: [58, 52], pizza: [55, 46], pets: [57, 60] };
  const RANK = ['New detective', 'Clever detective', 'Super detective', 'Chief inspector', 'Living legend'], rank = () => RANK[Math.min(4, mem.n)];
  const face = id => person(WHO[id].sp, WHO[id].dye, WHO[id].wear), room = r => World.nameOf(r), cur = () => mem.cur, near = id => Object.keys(cur().at).find(r => cur().at[r] === id);

  /* ---------- a new case ---------- */
  function start() {
    const T = pick(SID.filter(i => i !== mem.last)), rest = mix(SID.filter(i => i !== T)), [a, b, c, d, lone] = rest, P4 = mix(Object.keys(PLACES)), at = {}, crowd = mix(SID); Object.keys(PLACES).forEach((r, i) => at[r] = crowd[i]);
    mem.cur = { thief: T, loot: Object.keys(LOOT)[mem.n % 3], hide: R(HIDE.length), at, was: { [a]: [P4[0], b], [b]: [P4[0], a], [c]: [P4[1], d], [d]: [P4[1], c], [lone]: [P4[2], ''], [T]: [P4[3], lone] }, asked: {}, met: {}, clue: {}, out: {}, wrong: 0, step: 0 }; keep(); badge();
  }
  function intro() {
    if (!cur()) start(); const L = LOOT[cur().loot], pages = [L.say, 'There are SIX suspects in the city. Talk to them! But careful: everybody gets fed up after THREE questions.', 'The thief tells ONE lie: about where they were last night. Everybody else tells the truth.', 'The thief also left clues in five places. Look for the magnifying glass. When you are sure, open the case file and tell me WHO DID IT!']; let i = 0;
    const page = () => { const b = Shops.open('The city mystery', 'center'); if (!i) add(b, 'myloot', L.pic); miso(b, pages[i]); const r = add(b, 'row'); btn(r, i < 3 ? 'Next' : 'Start the case!', () => { sfx.meow(); if (++i < 4) page(); else { cur().told = 1; keep(); file(); } }, 'gold'); }; page();
  }
  function miso(b, t) { const d = add(b, 'misosays', '<img src="art/p10.webp" alt="Candy">'); d.append(el('p', 'bubble', t)); return d; }
  function open() { if (!cur()) return lobby(); if (!cur().told) return intro(); if (cur().step === 2) return choose(); file(); }
  function lobby() {
    const n = Object.keys(mem.ends).length, b = Shops.open('The city mystery', 'center'); miso(b, mem.n ? 'You are back, detective! Terrible news. Something ELSE has been stolen.' : 'Psst. Can you keep a secret? Something terrible has happened in the city. I need a detective.');
    if (mem.n) b.append(el('p', 'prize', rank()), el('p', '', `${mem.n} case${mem.n > 1 ? 's' : ''} solved. ${n} of 18 endings found.`)); const r = add(b, 'row'); btn(r, 'Take the case!', () => { start(); intro(); }, 'gold'); if (n) btn(r, 'My endings', endings);
  }
  function endings() {
    const b = Shops.open('Endings', ''); b.append(el('p', 'bubble', 'Every thief has three endings. What happens is up to you.')); const g = add(b, 'grid big');
    for (const id of SID) { const got = [0, 1, 2].map(k => mem.ends[id + k]), c = add(g, 'good' + (got.some(Boolean) ? ' on' : '')), p = add(c, 'pic mywho'); if (got.some(Boolean)) p.append(face(id)); else p.append(el('b', 'myq', '?')); c.append(el('b', '', got.some(Boolean) ? WHO[id].name : 'Not caught yet')); add(c, 'stars', got.map(v => `<i class="star${v ? '' : ' no'}"></i>`).join('')); }
    btn(add(b, 'row'), 'Back', open, 'gold');
  }

  /* ---------- the case file ---------- */
  const where = id => { const w = cur().was[id]; return `Says: “I was ${PLACES[w[0]]}, ${w[1] ? 'with ' + WHO[w[1]].name : 'all alone'}.”`; };
  const known = id => { const C = cur(), q = C.asked[id] || [], L = []; if (C.met[id]) L.push(FACT[0][WHO[id].bits[0]]); ASK.forEach(([k, , n]) => { if (n && q.includes(k)) L.push(FACT[n][WHO[id].bits[n]]); }); return L; };
  function file() {
    const C = cur(), b = Shops.open('Case file', ''), L = LOOT[C.loot], n = Object.keys(C.clue).length;
    if (C.step === 1) { const d = miso(b, `It was ${WHO[C.thief].name}! But where is ${L.name}? ${C.clue.pets ? 'The secret message must be about the hiding place. It sounds like a spot in OUR house!' : 'The thief has forgotten! Maybe the strange note at the pet center can help.'}`); d.classList.add('mywide'); }
    else add(b, 'mytop', `<div class="myloot">${L.pic}</div><p><b>Who stole ${L.name}?</b><br>The thief lies about where they were. Everybody else tells the truth.</p>`);
    b.append(el('h3', '', `Clues about the thief: ${n} of 5`)); const cl = add(b, 'myclues');
    for (const r in CLUE) { const [k, t] = CLUE[r], got = C.clue[r], c = el('button', 'myclue' + (got ? ' on' : '')); c.innerHTML = got ? '' : LENS; c.append(el('span', '', got ? k === 4 ? '“' + HIDE[C.hide].words.join(' ') + '”' : FACT[k][WHO[C.thief].bits[k]] : t + ' · ' + room(r))); c.onclick = () => { sfx.tick(); if (got) toast(`From ${t.toLowerCase()}.`); else go(r); }; cl.append(c); }
    if (!C.step) {
      b.append(el('h3', '', 'Suspects')); const g = add(b, 'mysus');
      for (const id of SID) {
        const c = add(g, 'mycard' + (C.out[id] ? ' out' : '')), p = add(c, 'mypic'); p.append(face(id)); const t = add(c, 'mytext'); t.append(el('b', '', WHO[id].name)); const f = known(id); add(t, 'myfacts', f.map(v => `<i>${v}</i>`).join('')); if ((C.asked[id] || []).includes('where')) t.append(el('p', '', where(id)));
        const left = 3 - (C.asked[id] || []).length, r = add(t, 'row'); if (left) btn(r, C.met[id] ? `Ask more (${left})` : 'Find · ' + room(near(id)), () => go(near(id))); btn(r, C.out[id] ? 'Maybe...' : 'Not guilty', () => { C.out[id] = C.out[id] ? 0 : 1; keep(); const y = b.scrollTop; file(); $('pbody').scrollTop = y; }, 'mysmall');
      }
    }
    const r = add(b, 'row mydo'); if (!C.step) btn(r, 'I know who did it!', accuse, 'gold'); btn(r, 'Hint', hint); btn(r, 'Rules', intro);
  }
  function go(r) { Shops.close(); if (World.where() !== r || $('home').hidden) World.go(r); else World.redraw(); }
  function hint() {
    const C = cur(), T = WHO[C.thief].bits, todo = Object.keys(CLUE).filter(r => !C.clue[r]), quiet = SID.filter(i => !C.out[i] && !C.met[i]); let t;
    if (C.step) t = !C.clue.pets ? 'Go to the pet center and crack the secret message.' : `My whiskers say: look in ${room(HIDE[C.hide].room)}.`;
    else { const got = Object.keys(C.clue).map(r => CLUE[r][0]).filter(k => k < 4), silly = SID.find(i => !C.out[i] && i !== C.thief && got.some(k => (k === 0 ? C.met[i] : (C.asked[i] || []).includes(ASK[k][0])) && WHO[i].bits[k] !== T[k])), k = silly && got.find(q => (q === 0 ? C.met[silly] : (C.asked[silly] || []).includes(ASK[q][0])) && WHO[silly].bits[q] !== T[q]);
      const liar = (C.asked[C.thief] || []).includes('where') && (C.asked[C.was[C.thief][1]] || []).includes('where');
      t = silly ? `The clue says “${FACT[k][T[k]].toLowerCase()}”. Now look at ${WHO[silly].name}. Does that fit?` : liar ? 'Two stories do not match. One says they were together, one says they were alone. One of those two is LYING!' : quiet.length ? `You have not talked to ${WHO[quiet[0]].name} yet. Try ${room(near(quiet[0]))}.` : todo.filter(r => r !== 'pets').length ? `There is still a clue in ${room(todo.find(r => r !== 'pets'))}.` : 'You have everything! Compare the clues with the suspects, one by one.'; }
    sfx.meow(); const b = Shops.open('Candy thinks...', 'center'); miso(b, t); btn(add(b, 'row'), 'Back to the case file', file, 'gold');
  }

  /* ---------- talking ---------- */
  function talk(id) {
    const C = cur(); if (!C || C.step) return; const W = WHO[id], q = C.asked[id] = C.asked[id] || []; if (!C.met[id]) C.met[id] = 1; keep();
    const b = Shops.open(W.name, 'center mychat'), top = add(b, 'mytalk'); top.append(face(id)); const line = el('p', 'bubble', q.length ? 'You again? Fine.' : W.hi); top.append(line); const note = add(b, 'myfacts'), left = el('p', '', ''), row = add(b, 'myasks'); b.append(left);
    const draw = () => {
      note.innerHTML = known(id).map(v => `<i>${v}</i>`).join(''); row.textContent = ''; const n = 3 - q.length; left.textContent = n ? `${n} question${n > 1 ? 's' : ''} left. Choose well!` : 'That is enough questions. No more answers from this one!';
      ASK.forEach(([k, t]) => { const u = q.includes(k), c = btn(row, t, () => { q.push(k); keep(); const w = C.was[id]; line.textContent = k === 'where' ? w[1] ? `Last night? I was ${PLACES[w[0]]} with ${WHO[w[1]].name}. Just ask!` : `Last night? I was ${PLACES[w[0]]}. All alone. I did not see anybody.` : W[k]; flash(line, 'hop'); tone(300 + SID.indexOf(id) * 60, 0.12, 'triangle', 420); draw(); }, u ? 'off' : ''); c.disabled = u || !n; });
      if (q.includes('where')) row.append(el('p', 'mysaid', where(id)));
    }; draw(); const r = add(b, 'row'); btn(r, 'Case file', file, 'gold'); btn(r, 'Bye!', () => Shops.close());
  }

  /* ---------- the five puzzles ---------- */
  const LENS = svg('0 0 64 64', P('M40 40L57 57', 'none', 'stroke="#2d1b4e" stroke-width="13" stroke-linecap="round"') + P('M41 41L56 56', 'none', 'stroke="#ff9438" stroke-width="6" stroke-linecap="round"') + C(27, 27, 19, '#bfefff') + P('M17 25C18 19 22 16 27 15', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"'));
  const PLAY = { film: torch, beach: prints, market: paper, pizza: box, pets: code };
  function clue(r) { const C = cur(); if (!C || C.clue[r]) return; PLAY[r](); }
  function found(r, text, art) {
    const C = cur(), k = CLUE[r][0]; C.clue[r] = 1; keep(); sfx.win(); confetti(); const b = Shops.open('A clue!', 'center'); if (art) add(b, 'myart', art); b.append(el('p', 'bubble', text)); b.append(el('p', 'prize', k === 4 ? HIDE[C.hide].words.join(' ') : 'The thief: ' + FACT[k][WHO[C.thief].bits[k]].toLowerCase())); const g = add(b, 'row'); btn(g, 'Case file', file, 'gold'); btn(g, 'Keep looking', () => go(r)); badge();
  }
  // 1. a dark room and one small torch
  function torch() {
    const b = Shops.open(CLUE.film[1], 'center'), T = WHO[cur().thief].bits[0]; const say = el('p', 'bubble', 'Slide your finger to move the torch. Tap the 4 pieces of the torn photo!'); b.append(say); const s = add(b, 'mydark'), shade = el('i', 'myshade'); let n = 0;
    const cells = mix([...Array(12).keys()]).slice(0, 9), junk = mix(Object.keys(FOOD)).slice(0, 5), quips = ['That is a snack, not a clue.', 'Nope. Lunch.', 'Who left this here?', 'Tasty, but not guilty.', 'Not a photo. Smells funny.'];
    cells.forEach((c, i) => { const good = i < 4, q = el('button', 'myfind'); q.setAttribute('aria-label', good ? 'A piece of paper' : 'Something'); q.innerHTML = good ? svg('0 0 64 64', P(['M8 10L50 6L56 50L30 58L12 44Z', 'M6 14L54 8L52 40L36 58L10 54Z', 'M12 6L58 16L50 58L8 50Z', 'M10 12L40 6L58 28L48 58L6 48Z'][i], '#e9e2ff') + P('M18 24L42 22M20 36L38 34', 'none', 'stroke="#8d7fb8" stroke-width="5"')) : food(junk[i - 4]); q.style.left = 12 + (c % 4) * 25 + R(5) + '%'; q.style.top = 18 + Math.floor(c / 4) * 31 + R(6) + '%'; q.style.rotate = R(60) - 30 + 'deg';
      q.onclick = () => { if (!good) { sfx.boing(); say.textContent = quips[i - 4]; return; } q.remove(); n++; sfx.star(); say.textContent = n < 4 ? `${n} of 4 pieces!` : 'Got it!'; if (n === 4) { s.classList.add('lit'); setTimeout(() => s.isConnected && found('film', T ? 'You stick the photo together. It is dark, but look! The thief is wearing GLASSES.' : 'You stick the photo together. It is dark, but look! Two eyes, and NO glasses.', photo(T)), 700); } }; s.append(q); });
    s.append(shade); const move = e => { const q = s.getBoundingClientRect(); shade.style.setProperty('--x', e.clientX - q.left + 'px'); shade.style.setProperty('--y', e.clientY - q.top + 'px'); }; s.onpointerdown = move; s.onpointermove = move;
  }
  const photo = g => svg('0 0 200 150', B(5, 5, 190, 140, 6, '#fff') + `<rect x="16" y="16" width="168" height="104" fill="#1d1140"/>` + P('M54 120C54 60 70 34 100 34C130 34 146 60 146 120Z', '#3b2a66', '') + C(82, 72, 8, '#fff', 0) + C(118, 72, 8, '#fff', 0) + C(83, 73, 4, '#1d1140', 0) + C(119, 73, 4, '#1d1140', 0) + (g ? P('M100 72M64 72a18 18 0 1 0 36 0a18 18 0 1 0 -36 0M100 72a18 18 0 1 0 36 0a18 18 0 1 0 -36 0', 'none', 'stroke="#ffc933" stroke-width="5"') : ''));
  // 2. which shoe made this print? the differences are small
  const sole = (q, ink) => { const y = [34, 58, 82, 106], m = { star: (a, c) => P(starD(a, c, 10), ink, 'stroke="none"'), wave: (a, c) => P(`M${a - 11} ${c}q5 -9 11 0t11 0`, 'none', `stroke="${ink}" stroke-width="5" stroke-linecap="round"`), dot: (a, c) => C(a, c, 6, ink, 0), bar: (a, c) => P(`M${a - 10} ${c}H${a + 10}`, 'none', `stroke="${ink}" stroke-width="6" stroke-linecap="round"`) }[q.t], L = `fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round"`;
    return svg('0 0 100 200', `<path d="M50 8C78 8 88 34 84 66C82 92 76 104 76 124H26C26 104 18 92 16 66C12 34 22 8 50 8Z" ${L}/><path d="${q.h ? 'M28 142H72V188H28Z' : 'M28 142H74C80 176 66 192 51 192C36 192 22 176 28 142Z'}" ${L}/>` + y.map((v, i) => i === q.c ? m(50, v) : m(36, v) + m(64, v)).join('') + (q.x ? P('M38 156L62 178M62 156L38 178', 'none', `stroke="${ink}" stroke-width="6" stroke-linecap="round"`) : C(50, 166, 7, ink, 0))); };
  function prints() {
    const T = WHO[cur().thief].bits[1], rounds = mem.n ? 4 : 3; let n = 0; const b = Shops.open(CLUE.beach[1], 'center myprints'), say = el('p', 'bubble', ''); b.append(say); const top = add(b, 'mysand'), g = add(b, 'mysoles');
    const deal = () => {
      const last = n === rounds - 1, t = last ? (T ? 'star' : 'wave') : pick(['star', 'wave', 'dot', 'bar']), A = { t, h: R(2), x: R(2), c: R(4) }, key = q => [q.t, q.h, q.x, q.c].join(), all = [A]; say.textContent = `Print ${n + 1} of ${rounds}. Which shoe made it? Look very closely!`;
      while (all.length < 6) { const q = { ...A }; if (last) q.t = all.length % 2 ? t : pick(['star', 'wave', 'dot']); else if (R(3) === 0) q.t = pick(['star', 'wave', 'dot', 'bar']); if (R(2)) q.h = 1 - q.h; if (R(2)) q.x = 1 - q.x; if (R(2)) q.c = R(4); if (!all.some(o => key(o) === key(q))) all.push(q); }
      top.innerHTML = sole(A, '#a8763c'); top.firstChild.style.rotate = pick([-120, -75, 60, 105, 150, 200]) + 'deg'; g.textContent = '';
      mix(all).forEach(q => { const c = el('button', 'mysole'); c.setAttribute('aria-label', `Shoe with ${q.t} pattern`); c.innerHTML = sole(q, '#2d1b4e'); c.onclick = () => { if (key(q) !== key(A)) { sfx.bump(); flash(c, 'shake'); c.disabled = true; say.textContent = q.t !== A.t ? 'The pattern is different.' : q.h !== A.h ? 'Look at the shape of the heel.' : q.x !== A.x ? 'Look at the mark on the heel.' : 'Count the pattern, row by row.'; return; } sfx.star(); if (++n < rounds) return deal(); found('beach', T ? 'The trail is clear! These prints are full of little STARS.' : 'The trail is clear! These prints are full of little WAVES.', sole(A, '#7a35d8')); }; g.append(c); });
    }; deal();
  }
  // 3. a receipt in pieces: tap two pieces to swap them
  function paper() {
    const T = WHO[cur().thief].bits[2], N = mem.n ? 4 : 3, pic = svg('0 0 300 300', '<rect width="300" height="300" fill="#fffdf4"/>' + P('M10 10H290V290H10Z', 'none', 'stroke="#c9bfe6" stroke-width="4" stroke-dasharray="10 8"') + `<text x="150" y="50" text-anchor="middle" font-family="Trebuchet MS,sans-serif" font-weight="bold" font-size="32" fill="#2d1b4e">MIDNIGHT SNACK</text>` + `<g transform="translate(66 70) scale(2.6)">${FOOD[T ? 'choco' : 'cheese'][2]}</g>` + `<text x="150" y="266" text-anchor="middle" font-family="Trebuchet MS,sans-serif" font-weight="bold" font-size="30" fill="#e8364f">${T ? 'VERY SWEET' : 'VERY SALTY'}</text>` + P('M30 90V220M270 90V220', 'none', 'stroke="#ffcf33" stroke-width="7" stroke-dasharray="2 16" stroke-linecap="round"')), url = `url("data:image/svg+xml,${encodeURIComponent(pic)}")`;
    const b = Shops.open(CLUE.market[1], 'center'), say = el('p', 'bubble', 'Tap two pieces to swap them. What did the thief buy?'); b.append(say); const g = add(b, 'mypaper'); g.style.gridTemplateColumns = `repeat(${N},1fr)`; let o, sel = -1; do o = mix([...Array(N * N).keys()]); while (o.filter((v, i) => v === i).length > 1);
    const t = o.map((_, i) => { const c = el('button'); c.setAttribute('aria-label', 'Piece ' + (i + 1)); c.style.backgroundImage = url; c.style.backgroundSize = N * 100 + '%'; c.onclick = () => { if (g.classList.contains('done')) return; if (sel < 0) { sel = i; sfx.tick(); } else { [o[sel], o[i]] = [o[i], o[sel]]; sel = -1; sfx.pop(); } draw(); if (o.every((v, k) => v === k)) { g.classList.add('done'); setTimeout(() => g.isConnected && found('market', T ? 'Chocolate, in the middle of the night! The thief has a SWEET tooth.' : 'Salty cheese, in the middle of the night! The thief loves SALTY food.', food(T ? 'choco' : 'cheese')), 900); } }; g.append(c); return c; });
    const draw = () => t.forEach((c, i) => { c.style.backgroundPosition = `${(o[i] % N) / (N - 1) * 100}% ${Math.floor(o[i] / N) / (N - 1) * 100}%`; c.classList.toggle('on', i === sel); }); draw();
  }
  // 4. a box with a lock: work out the secret row of gems
  const GEM = [svg('0 0 64 64', P(starD(32, 34, 27), '#ffcf33')), svg('0 0 64 64', P(heartD(32, 30, 21), '#ff5f8f')), svg('0 0 64 64', C(32, 32, 23, '#3d8bf0')), svg('0 0 64 64', P('M32 6L58 54H6Z', '#3fbf5f')), svg('0 0 64 64', B(10, 10, 44, 44, 6, '#a07bff')), svg('0 0 64 64', P('M32 4L56 32L32 60L8 32Z', '#ff9438'))];
  function box() {
    const T = WHO[cur().thief].bits[3], len = mem.n ? 4 : 3, kinds = mem.n ? 6 : 5, key = mix([...Array(kinds).keys()]).slice(0, len); let row = [], tries = 0;
    const b = Shops.open(CLUE.pizza[1], 'center'); b.append(el('p', 'bubble', `Find the secret row of ${len} different gems.`)); const leg = add(b, 'mylegend', '<i class="mydot yes"></i>right gem, right place <i class="mydot"></i>right gem, wrong place'), now = add(b, 'mylock'), keys = add(b, 'mykeys'), log = add(b, 'mylog');
    const draw = () => { now.innerHTML = key.map((_, i) => `<div>${row[i] === undefined ? '' : GEM[row[i]]}</div>`).join(''); keys.querySelectorAll('button').forEach((q, i) => i < kinds && (q.disabled = row.includes(i))); };
    for (let i = 0; i < kinds; i++) { const q = el('button', 'mygem'); q.innerHTML = GEM[i]; q.setAttribute('aria-label', ['Star', 'Heart', 'Ball', 'Triangle', 'Square', 'Diamond'][i]); q.onclick = () => { if (row.length >= len) return; row.push(i); tone(420 + i * 70, 0.1); draw(); if (row.length === len) setTimeout(test, 350); }; keys.append(q); }
    btn(keys, 'Undo', () => { if (row.length < len) { row.pop(); draw(); } });
    const test = () => { if (!now.isConnected) return; tries++; const yes = row.filter((v, i) => v === key[i]).length, near = row.filter(v => key.includes(v)).length - yes, l = el('div'); l.innerHTML = row.map(v => GEM[v]).join('') + '<span>' + '<i class="mydot yes"></i>'.repeat(yes) + '<i class="mydot"></i>'.repeat(near) + (yes + near ? '' : 'none') + '</span>'; log.prepend(l); if (yes === len) { sfx.key(); return setTimeout(() => now.isConnected && found('pizza', T ? `Click! Open after ${tries} tr${tries > 1 ? 'ies' : 'y'}. Inside is a pair of scissors for LEFT-HANDED people.` : `Click! Open after ${tries} tr${tries > 1 ? 'ies' : 'y'}. Inside is a glove, and only the RIGHT one is dirty with ink.`, T ? CUT : GLOVE), 500); } sfx.bump(); flash(now, 'shake'); row = []; draw(); }; draw();
  }
  const CUT = svg('0 0 120 100', P('M46 60L104 14M46 40L104 86', 'none', 'stroke="#2d1b4e" stroke-width="15" stroke-linecap="round"') + P('M46 60L104 14M46 40L104 86', 'none', 'stroke="#dfe7f5" stroke-width="8" stroke-linecap="round"') + C(28, 26, 17, '#ff6f7d') + C(28, 74, 17, '#ff6f7d') + C(28, 26, 8, '#fff8e6') + C(28, 74, 8, '#fff8e6')), GLOVE = svg('0 0 100 110', P('M30 100V60L16 42C10 32 22 26 28 34L36 44V16C36 6 48 6 48 16V38V10C48 0 60 0 60 10V38V16C60 6 72 6 72 16V44V28C72 18 84 18 84 28V66C84 80 78 88 76 100Z', '#fff') + E(56, 62, 15, 11, '#3d5bf0', 0) + C(42, 80, 5, '#3d5bf0', 0));
  // 5. every word is turned by its own number of letters
  function code() {
    const W = HIDE[cur().hide].words, b = Shops.open(CLUE.pets[1], 'center'); b.append(el('p', 'bubble', 'Every letter has moved along the alphabet! Slide each wheel until you can read the word.')); const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', v = W.map(() => 0), off = W.map(() => 4 + R(19)), rows = add(b, 'mycode'); let done = 0;
    W.forEach((w, i) => { const r = add(rows, ''), t = el('b'), s = el('input'); s.type = 'range'; s.min = 0; s.max = 25; s.value = 0; s.setAttribute('aria-label', 'Wheel ' + (i + 1)); const draw = () => t.textContent = [...w].map(c => L[(L.indexOf(c) + off[i] + v[i]) % 26]).join(''); s.oninput = () => { if (done) return; v[i] = +s.value; draw(); tone(500 + v[i] * 14, 0.03, 'square', 0, 0, 0.05); }; const less = el('button', '', '−'), more = el('button', '', '+'), step = d => { s.value = +s.value + d; s.oninput(); test(); }; less.setAttribute('aria-label', 'One letter back'); more.setAttribute('aria-label', 'One letter on'); less.onclick = () => step(-1); more.onclick = () => step(1); s.onchange = () => test(); const c = add(r, 'mywheel'); c.append(less, s, more); r.prepend(t); draw(); });
    const test = () => { if (done || !v.every((q, i) => (q + off[i]) % 26 === 0)) return; done = 1; setTimeout(() => rows.isConnected && found('pets', 'You cracked the code! It must be the hiding place. But whose house has THAT in it?'), 600); };
  }

  /* ---------- who did it? ---------- */
  function accuse() {
    const C = cur(), b = Shops.open('Who did it?', ''); b.append(el('p', 'bubble', C.wrong ? 'Think again, detective. Compare every clue.' : 'Be sure! A wrong guess costs you a star.')); const g = add(b, 'grid big');
    for (const id of SID) { const c = el('button', 'good' + (C.out[id] ? ' dim' : '')), p = add(c, 'pic mywho'); p.append(face(id)); c.append(el('b', '', WHO[id].name)); c.onclick = () => { sfx.tick(); sure(id); }; g.append(c); } btn(add(b, 'row'), 'Not yet', file, 'gold');
  }
  function sure(id) { const b = Shops.open('Are you sure?', 'center'), t = add(b, 'mytalk'); t.append(face(id)); t.append(el('p', 'bubble', `You think ${WHO[id].name} did it?`)); const r = add(b, 'row'); btn(r, 'YES! It was you!', () => judge(id), 'gold'); btn(r, 'Hmm, wait', accuse); }
  function judge(id) {
    const C = cur(), b = Shops.open('The big moment', 'center'), t = add(b, 'mytalk mywait'); t.append(face(id)); const line = el('p', 'bubble', '...'); t.append(line); [0, 0.35, 0.7, 1.05].forEach((w, i) => tone(110 + i * 8, 0.3, 'sine', 90, w, 0.25));
    setTimeout(() => {
      if (!line.isConnected) return; t.classList.remove('mywait'); const r = el('div', 'row');
      if (id === C.thief) { C.step = 1; C.bold = Object.keys(C.clue).filter(k => k !== 'pets').length < 3; keep(); sfx.win(); confetti(); line.textContent = WHO[id].why; b.append(el('p', 'levelup', 'You were right!')); b.append(el('p', 'bubble', C.clue.pets ? 'But I hid it, and now I have forgotten where! There was a secret message...' : 'But I hid it, and now I have forgotten where! I wrote it in secret code. A puppy ran off with the note.')); btn(r, 'Let’s find it!', file, 'gold'); }
      else { C.wrong++; C.out[id] = 1; keep(); sfx.bump(); line.textContent = WHO[id].no; flash(t, 'shake'); b.append(el('p', '', 'Wrong! That costs you a star. The real thief is still out there.')); btn(r, 'Back to the case', file, 'gold'); }
      b.append(r); badge();
    }, 1500);
  }
  function treasure() { const C = cur(), H = HIDE[C.hide]; C.step = 2; keep(); sfx.win(); confetti(); const b = Shops.open('You found it!', 'center'); add(b, 'myloot big1', LOOT[C.loot].pic); b.append(el('p', 'bubble', H.at)); btn(add(b, 'row'), 'And now?', choose, 'gold'); badge(); }
  function choose() {
    const C = cur(), W = WHO[C.thief], b = Shops.open('You decide', 'center'), t = add(b, 'mytalk'); t.append(face(C.thief)); t.append(el('p', 'bubble', 'So, detective... what happens to me now?')); const l = add(b, 'mychoice');
    [['Tell the whole city', 'Everybody should know the truth.'], ['Keep it a secret', 'We put it back tonight. Nobody will ever know.'], ['Plan the party together', 'You made a mess. Help me make it wonderful.']].forEach(([a, c], k) => { const q = btn(l, a, () => ending(k)); q.append(el('small', '', c)); });
  }
  function ending(k) {
    const C = cur(), id = C.thief, W = WHO[id], stars = Math.max(1, 3 - C.wrong), fresh = !mem.ends[id + k], first = !mem.n; mem.ends[id + k] = 1; mem.n++; mem.stars += stars; mem.last = id; let coins = 20 + stars * 10 + (C.bold ? 15 : 0) + (k === 0 ? 15 : 0), gift = '';
    if (k === 1) { const own = i => save.bag[i] || Object.values(save.put).some(l => l.some(o => o.id === i)), left = Object.keys(ITEMS).filter(i => ITEMS[i][1] > 0 && ITEMS[i][1] < 200 && !own(i)); if (left.length) { gift = pick(left); save.bag[gift] = 1; } else coins += 25; }
    if (k === 2) { mem.party = today(); mem.partyLoot = C.loot; } const hat = !save.wardrobe.includes('sleuth'); if (hat) save.wardrobe.push('sleuth'); mem.cur = null; keep(); badge();
    const b = Shops.open('Case closed!', 'center'); add(b, 'stars rstars', [1, 2, 3].map(i => `<i class="star${i <= stars ? '' : ' no'}"></i>`).join('')); const t = add(b, 'mytalk'); t.append(face(id)); t.append(el('p', 'bubble', W.end[k])); money(coins); $('pcoins').textContent = save.coins; b.append(el('p', 'prize', `+${coins} coins`)); if (C.bold) b.append(el('p', '', 'Bold detective! You solved it with very few clues.'));
    if (gift) { add(b, 'gift', ITEMS[gift][3]); b.append(el('p', '', `A secret present from ${W.name}: ${ITEMS[gift][0].toLowerCase()}! It is in Decorate.`)); } if (k === 2) b.append(el('p', '', 'The party is on! Go and see the city today.')); if (hat) { add(b, 'gift', wearIcon('sleuth')); b.append(el('p', '', 'You earned a detective hat! It is in your wardrobe.')); }
    b.append(el('p', 'levelup', first ? 'You are a real detective now!' : rank() + '!'), el('p', '', `${fresh ? 'New ending! ' : ''}${Object.keys(mem.ends).length} of 18 endings found.`)); sfx.win(); confetti(); const r = add(b, 'row'); btn(r, k === 2 ? 'To the party!' : 'Done', () => { Shops.close(); if (k === 2) World.go('city'); else if (!$('home').hidden) World.redraw(); }, 'gold'); btn(r, 'Another case', () => { start(); intro(); });
  }

  /* ---------- in the world ---------- */
  const guest = r => { const C = cur(); return C && C.told && !C.step && C.at[r] ? C.at[r] : ''; };
  const busy = r => { const C = cur(); return !!(C && C.told && ((C.step < 2 && CLUE[r] && !C.clue[r]) || (!C.step && C.at[r] && (C.asked[C.at[r]] || []).length < 3))); };
  function dress(r, st) {
    const C = cur(); badge(); if (r === 'city') { if (mem.party === today()) { const p = add(st, 'myparty', LOOT[mem.partyLoot || 'ball'].pic); p.setAttribute('aria-hidden', 'true'); const m = add(st, 'mood party mylights'); m.setAttribute('aria-hidden', 'true'); } return; } if (!C || !C.told) return;
    if (C.step < 2 && CLUE[r] && !C.clue[r]) { const b = el('button', 'mylens'); b.innerHTML = LENS; b.setAttribute('aria-label', 'Look at the clue'); b.style.left = SPOT[r][0] + '%'; b.style.top = SPOT[r][1] + '%'; b.onclick = () => { sfx.star(); clue(r); }; st.append(b); }
    const H = HIDE[C.hide]; if (C.step === 1 && C.clue.pets && H.room === r) { const [a, c, d, e] = H.r, b = el('button', 'myhide'); b.setAttribute('aria-label', 'Search here'); b.style.cssText = `left:${a}%;top:${c}%;width:${d - a}%;height:${e - c}%`; b.innerHTML = Quest.BIT.star; b.onclick = treasure; st.append(b); }
  }
  function chips(r, put) { const g = guest(r); if (r === 'city') { if (window.Town && Town.has('office')) put(cur() ? 'Case file' : 'The city mystery', open, 'gold'); return; } if (g) put('Talk to ' + WHO[g].name, () => World.meet(() => talk(g)), 'pinkb'); }
  const tag = el('button', ''); tag.id = 'case'; tag.innerHTML = LENS; tag.setAttribute('aria-label', 'Case file'); tag.append(el('b', '', '')); tag.onclick = () => { sfx.tick(); open(); }; $('home').append(tag);
  function badge() { const C = cur(); tag.hidden = !C || !(window.Town && Town.has('office')); if (C) tag.lastChild.textContent = C.step ? '!' : `${Object.keys(C.clue).length}/5`; }
  badge();
  return { open, talk, guest, busy, dress, chips, who: id => WHO[id], start, file, clue, treasure, WHO, HIDE };
})();
if (!document.getElementById('home').hidden) World.redraw(); // the room was drawn before the case was loaded
