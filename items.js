// Everything drawn in code: food, pets, clothes, furniture. No page access here.
const INKLINE = 'stroke="#2d1b4e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const svg = (box, inner, cls) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${cls || ''}">${inner}</svg>`;
const P = (d, f, x) => `<path d="${d}" fill="${f}" ${x || INKLINE}/>`;
const C = (x, y, r, f, e) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e === 0 ? '' : INKLINE}/>`;
const E = (x, y, a, b, f, e) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e === 0 ? '' : INKLINE}/>`;
const B = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${INKLINE}/>`;
const starD = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
const heartD = (x, y, r) => `M${x} ${y + r}C${x - r * 2} ${y - r * 0.3} ${x - r * 0.8} ${y - r * 1.5} ${x} ${y - r * 0.4}C${x + r * 0.8} ${y - r * 1.5} ${x + r * 2} ${y - r * 0.3} ${x} ${y + r}Z`;

/* ---------- food ---------- */
const FOOD = {
  tomato: ['Tomato', 2, C(32, 36, 21, '#ff5b4d') + P('M32 20L22 14L31 12L36 5L38 13L46 15Z', '#3fbf5f')],
  egg: ['Egg', 2, P('M32 8C46 8 53 28 53 39C53 51 44 57 32 57C20 57 11 51 11 39C11 28 18 8 32 8Z', '#fff3df') + E(24, 28, 4, 8, '#fff', 0)],
  cheese: ['Cheese', 4, P('M6 40L44 14C54 18 58 28 58 40Z', '#ffd84a') + P('M6 40H58V54H6Z', '#ffc21f') + C(22, 47, 4, '#e79c00', 0) + C(42, 30, 5, '#e79c00', 0)],
  noodles: ['Noodles', 3, P('M12 30C10 14 24 22 26 12C32 22 38 8 42 18C54 14 54 24 52 30Z', '#ffe08a') + P('M6 30H58C58 46 48 56 32 56C16 56 6 46 6 30Z', '#5aa9ff')],
  milk: ['Milk', 3, P('M24 16V8H40V16L48 28V56H16V28Z', '#fff') + P('M16 34H48V48H16Z', '#8fd0ff') + B(23, 5, 18, 8, 3, '#ff6f7d')],
  mushroom: ['Mushroom', 3, P('M24 34H40L43 54C36 59 28 59 21 54Z', '#fff0dc') + P('M6 36C6 18 18 8 32 8C46 8 58 18 58 36Z', '#d98a5f') + C(22, 23, 4, '#fff0dc', 0) + C(40, 21, 5, '#fff0dc', 0)],
  carrot: ['Carrot', 2, P('M20 20C30 12 44 22 42 32C32 44 20 52 9 56C10 44 14 30 20 20Z', '#ff9438') + P('M36 20C36 8 46 6 48 8C46 12 50 14 57 13C58 20 48 26 40 25Z', '#3fbf5f')],
  chili: ['Chili', 2, P('M40 16C52 22 48 46 14 55C10 56 8 52 12 50C28 42 28 30 30 20Z', '#f0353f') + P('M28 20C32 12 40 12 43 18L50 8', '#3fbf5f')],
  fish: ['Fish', 5, P('M42 32L58 18V46Z', '#ff9f6e') + E(27, 32, 22, 14, '#ffb48a') + C(16, 29, 3, '#2d1b4e', 0) + P('M28 24C33 30 33 36 28 41', 'none')],
  banana: ['Banana', 2, P('M14 10C10 34 24 54 52 52C58 50 57 45 52 44C36 42 26 30 24 9Z', '#ffdf3d') + P('M14 10L16 4H23L24 9Z', '#8a5a2b')],
  berry: ['Strawberry', 3, P('M32 58C16 48 8 34 14 22C22 14 42 14 50 22C56 34 48 48 32 58Z', '#ff4d6a') + P('M14 21L24 10L32 17L40 10L50 21L32 27Z', '#3fbf5f') + [[24, 34], [38, 34], [31, 44]].map(a => E(a[0], a[1], 2, 3, '#ffe08a', 0)).join('')],
  choco: ['Chocolate', 4, B(12, 6, 40, 52, 5, '#7a4424') + P('M12 24H52M32 6V40M12 40H52', 'none') + P('M9 38H55V58H9Z', '#ff6f9c')]
};
const food = k => svg('0 0 64 64', FOOD[k][2]);
const board = inner => svg('0 0 100 80', E(50, 68, 44, 10, '#7fd6e8') + E(50, 66, 34, 6, '#e8fbff', 0) + inner);
const RECIPES = [
  [['cheese', 'noodles', 'tomato'], 'Super noodles', '#ffcf5a', 'More noodles! MORE!'],
  [['cheese', 'egg', 'milk'], 'Fluffy omelette', '#ffe27a', 'It is like eating a cloud.'],
  [['egg', 'tomato'], 'Sunrise eggs', '#ffb25a', 'Breakfast for champions!'],
  [['banana', 'berry', 'milk'], 'Pink smoothie', '#ff9fc2', 'Slurrrrp!'],
  [['choco', 'milk'], 'Hot chocolate', '#8a4f2c', 'I have a chocolate moustache!'],
  [['banana', 'choco'], 'Monkey dessert', '#c98a3a', 'Ooh ooh, aah aah!'],
  [['chili', 'fish', 'noodles'], 'Dragon noodles', '#ff6a3d', 'FIRE! FIRE! ...can I have more?'],
  [['milk', 'mushroom', 'tomato'], 'Cozy soup', '#ff9a7a', 'Warm all the way to my toes.'],
  [['carrot', 'egg', 'milk'], 'Carrot cake', '#f0a860', 'Is it a vegetable or a cake? Yes.'],
  [['berry', 'choco', 'egg'], 'Party brownie', '#6d3b22', 'This tastes like a birthday.'],
  [['carrot', 'fish', 'tomato'], 'Sailor stew', '#ff8c5a', 'Arrr, delicious!'],
  [['cheese', 'egg', 'mushroom'], 'Forest omelette', '#f2d06b', 'The mushrooms are dancing on my tongue.'],
  [['cheese', 'milk', 'noodles'], 'Cloud pasta', '#fff0b8', 'So creamy I could swim in it.'],
  [['choco', 'fish'], 'The big mistake', '#6b7a5a', 'Why. WHY. Who invented this?'],
  [['bread', 'cheese', 'tomato'], 'Skyscraper sandwich', '#f0b45c', 'I need a bigger mouth!', board(P('M22 60H78V68H22Z', '#e8a04e') + P('M18 54Q50 64 82 54V60H18Z', '#7fce6a') + B(22, 46, 56, 9, 4, '#ff5b4d') + P('M20 40H80L74 48L66 41L56 50L46 41L36 49L28 41Z', '#ffd84a') + P('M20 40C18 20 82 20 80 40Z', '#e8a04e') + C(50, 14, 5, '#7fce6a') + P('M50 18V28', 'none'))],
  [['egg', 'flour', 'milk'], 'Pancake tower', '#f2c06b', 'One for me. And one for me. And one for me.', board(E(50, 62, 34, 8, '#e09a4a') + E(50, 54, 33, 8, '#f2c06b') + E(50, 46, 32, 8, '#e09a4a') + E(50, 38, 31, 8, '#f2c06b') + P('M30 36C34 28 66 28 70 36C72 46 64 42 62 50C58 56 56 42 50 42C44 42 42 54 38 48C36 42 28 44 30 36Z', '#a8602a') + B(43, 26, 14, 9, 2, '#ffe88a'))],
  [['berry', 'flour'], 'Strawberry tart', '#ff8fa6', 'Sweet, red and gone.', board(P('M14 48H86L78 68H22Z', '#e8a85c') + E(50, 48, 36, 10, '#fff0dc') + [[30, 44], [44, 48], [58, 48], [70, 44], [38, 38], [51, 38], [63, 38]].map(a => P(heartD(a[0], a[1], 7), '#ff4d6a')).join(''))],
  [['banana', 'icecream'], 'Banana boat', '#ffe07a', 'All aboard! Next stop: my mouth.', board(P('M8 46C20 70 80 70 92 46C84 54 16 54 8 46Z', '#ffdf3d') + C(32, 42, 12, '#ff9fc2') + C(50, 38, 13, '#fff3dc') + C(68, 42, 12, '#9a6240') + P('M8 46C20 70 80 70 92 46C80 60 20 60 8 46Z', '#ffdf3d') + C(50, 23, 4, '#ff3d50') + P('M66 30V10L82 16L66 21', '#5aa9ff'))],
  [['berry', 'granola', 'milk'], 'Rocket breakfast', '#e8c79a', 'CRUNCH! I can run very fast now!'],
  [['choco', 'icecream'], 'Volcano sundae', '#8a4f2c', 'It is erupting! Quick, eat it!', board(P('M30 44H70L60 66H64V70H36V66H40Z', '#bfe4f5') + C(38, 38, 11, '#ff9fc2') + C(62, 38, 11, '#ff9fc2') + C(50, 27, 13, '#fff3dc') + P('M36 28C36 10 64 10 64 28C64 38 59 30 56 34C52 42 49 30 45 33C41 38 36 36 36 28Z', '#7a4424') + P('M47 12L44 3L50 7L56 1L54 12Z', '#ff7a1f'))],
  [['carrot', 'tomato'], 'Bunny soup', '#ff8a45', 'My ears feel longer already.'],
  [['cheese', 'flour', 'mushroom'], 'Forest pie', '#d99a55', 'I met a squirrel in there. He says hello.', board(P('M12 48H88L78 68H22Z', '#c98a45') + P('M10 48C10 24 90 24 90 48Z', '#eab467') + P('M34 38L42 46M46 34L54 44M60 36L68 46', 'none') + P('M44 30H56L58 20C54 23 46 23 42 20Z', '#fff0dc') + P('M34 21C34 6 66 6 66 21Z', '#d9604a') + C(45, 15, 2.5, '#fff', 0) + C(55, 13, 2.5, '#fff', 0))],
  [['bread', 'choco'], 'Midnight sandwich', '#7a4424', 'Shhh. Nobody must know.', board(P('M14 58H86V68H14Z', '#e8a04e') + P('M14 50H86V58H80V63H74V58H46V65H39V58H14Z', '#7a4424') + P('M14 50C8 28 30 24 50 24C70 24 92 28 86 50Z', '#e8a04e') + P('M58 32C50 34 50 44 58 45C52 48 44 44 45 38C45 33 52 30 58 32Z', '#ffe88a'))],
  [['chili', 'tomato'], 'Volcano dip', '#e8362f', 'Water! WATER! ...One more bite.'],
  [['bread', 'egg'], 'Eggy soldiers', '#ffdf7a', 'Left, right, left, right, munch!', board(P('M38 50H62L58 68H42Z', '#5aa9ff') + P('M36 50C36 24 64 24 64 50Z', '#fff3df') + E(50, 34, 11, 4, '#ffc21f') + [[12, -8], [72, 8]].map(([x, r]) => `<g transform="rotate(${r} ${x + 8} 50)">${B(x, 32, 14, 34, 3, '#e8a04e')}</g>`).join('') + C(47, 43, 1.8, '#2d1b4e', 0) + C(54, 43, 1.8, '#2d1b4e', 0))],
  [['chili', 'icecream'], 'Hot and cold', '#ff9fc2', 'It is hot. No, cold. No, HOT. Help!', board(P('M32 44L50 72L68 44Z', '#f0b25e') + C(40, 36, 13, '#ff9fc2') + C(60, 36, 13, '#aee3ff') + C(50, 24, 13, '#fff3dc') + `<g transform="translate(40 -6) scale(.55)">${FOOD.chili[2]}</g>`)]
];
const dish = c => svg('0 0 100 80', `<path d="M36 22C30 14 42 10 36 2M56 22C50 14 62 10 56 2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + E(50, 38, 40, 14, c) + P('M8 38C10 62 28 74 50 74C72 74 90 62 92 38C84 52 16 52 8 38Z', '#7fd6e8') + E(38, 35, 8, 3, '#ffffff88', 0));

/* ---------- pets ---------- */
const PETS = { puppy: ['Puppy', 40, '#e0a45c'], kitten: ['Kitten', 40, '#b9b4c7'], bunny: ['Bunny', 45, '#fff1e6'], parrot: ['Parrot', 55, '#3fcf7f'], turtle: ['Turtle', 50, '#7fce6a'], dragon: ['Baby dragon', 90, '#a884ff'] };
const PETCOLORS = ['#e0a45c', '#b9b4c7', '#fff1e6', '#8a5a3c', '#ff9fc2', '#8fd0ff', '#3fcf7f', '#a884ff', '#ffcf4a', '#4a4560'];
function petSvg(kind, col, collar) {
  const face = (y, dx) => [-1, 1].map(s => '<g class="eyes">' + C(60 + s * dx, y, 9, '#2d1b4e', 0) + C(60 + s * dx - 3, y - 3, 3.4, '#fff', 0) + '</g>' + E(60 + s * (dx + 12), y + 13, 6, 4, '#ff8fa3aa', 0)).join('');
  const smile = y => P(`M52 ${y}C54 ${y + 7} 60 ${y + 6} 60 ${y}C60 ${y + 6} 66 ${y + 7} 68 ${y}`, 'none') + P(`M55 ${y - 6}H65L60 ${y}Z`, '#5a3348');
  const band = collar ? P('M36 82C48 91 72 91 84 82', 'none', `stroke="#2d1b4e" stroke-width="13" stroke-linecap="round"`) + P('M36 82C48 91 72 91 84 82', 'none', `stroke="${collar}" stroke-width="7" stroke-linecap="round"`) + C(60, 93, 6, '#ffd34d') : '';
  const feet = E(44, 126, 13, 8, col) + E(76, 126, 13, 8, col), body = E(60, 104, 29, 27, col) + E(60, 110, 17, 18, '#ffffff77', 0);
  if (kind === 'parrot') return svg('0 0 120 136', P('M48 112L40 134L60 126L80 134L72 112Z', '#ff6f7d') + E(60, 82, 33, 42, col) + E(60, 94, 19, 26, '#fff3b0', 0) + P('M28 74C12 84 16 110 32 114C38 100 36 84 28 74Z', '#5aa9ff') + P('M92 74C108 84 104 110 88 114C82 100 84 84 92 74Z', '#5aa9ff') + P('M52 42C48 24 58 20 60 30C62 16 74 22 68 42', '#ff6f7d') + face(62, 15) + P('M50 70C54 62 66 62 70 70L60 86Z', '#ffb703') + (collar ? P('M34 96C48 106 72 106 86 96', 'none', `stroke="${collar}" stroke-width="8" stroke-linecap="round"`) : ''));
  if (kind === 'turtle') return svg('0 0 120 136', E(28, 122, 13, 9, col) + E(92, 122, 13, 9, col) + P('M14 116C14 84 34 70 60 70C86 70 106 84 106 116C90 126 30 126 14 116Z', '#c98a4a') + P('M44 80L60 74L76 80L74 98H46ZM46 98L34 116M74 98L86 116', '#e0a860') + E(60, 50, 32, 28, col) + face(48, 14) + P('M50 62C54 69 66 69 70 62', 'none') + (collar ? P('M42 78C52 84 68 84 78 78', 'none', `stroke="${collar}" stroke-width="8" stroke-linecap="round"`) : ''));
  const ears = { puppy: P('M34 30C12 24 6 58 22 68C34 66 36 46 40 36Z', '#8a5a3c') + P('M86 30C108 24 114 58 98 68C86 66 84 46 80 36Z', '#8a5a3c'), kitten: P('M28 46L26 12L52 26Z', col) + P('M92 46L94 12L68 26Z', col) + P('M33 32L33 22L43 28Z', '#ff9fb5', '') + P('M87 32L87 22L77 28Z', '#ff9fb5', ''), bunny: E(44, 18, 10, 26, col) + E(76, 18, 10, 26, col) + E(44, 18, 4, 17, '#ff9fb5', 0) + E(76, 18, 4, 17, '#ff9fb5', 0), dragon: P('M40 28L32 6L52 22Z', '#ffe08a') + P('M80 28L88 6L68 22Z', '#ffe08a') + P('M36 90C8 62 4 92 12 106C22 100 28 106 34 108Z', '#ff9fc2') + P('M84 90C112 62 116 92 108 106C98 100 92 106 86 108Z', '#ff9fc2') }[kind];
  const over = kind === 'puppy' ? ears : '', under = kind === 'puppy' ? '' : ears;
  const tail = kind === 'bunny' ? C(92, 112, 9, '#fff') : kind === 'dragon' ? P('M84 116C104 122 112 112 108 98L118 106C120 126 100 134 82 126Z', col) : P('M84 118C106 120 110 100 104 90C98 88 96 94 98 100C98 108 90 110 82 108Z', col);
  return svg('0 -10 120 146', tail + under + body + feet + E(60, 54, 37, 32, col) + (kind === 'puppy' || kind === 'dragon' ? E(60, 66, 18, 13, '#ffffffaa', 0) : '') + over + face(52, 16) + smile(66) + (kind === 'kitten' ? P('M30 62H18M30 68L19 72M90 62H102M90 68L101 72', 'none', 'stroke="#2d1b4e" stroke-width="2.5" stroke-linecap="round"') : '') + band);
}

/* ---------- things to wear: drawn round (0,0) for a head about 150 wide ---------- */
const WEAR = {
  bow: ['head', 'Big bow', 12, P('M0 6C-20 -22 -58 -26 -56 4C-58 34 -20 26 0 10C20 26 58 34 56 4C58 -26 20 -22 0 6Z', '#ff5fa2') + E(0, 7, 11, 13, '#ff8fc0'), 'Put a giant ribbon on my head, please.'],
  crown: ['head', 'Crown', 30, P('M-46 24L-54 -28L-26 -4L0 -40L26 -4L54 -28L46 24Z', '#ffc933') + C(0, 6, 7, '#ff5b6d') + C(-28, 10, 5, '#5aa9ff') + C(28, 10, 5, '#3ddc97'), 'I want to look like royalty.'],
  sunhat: ['head', 'Sun hat', 14, E(0, 26, 98, 19, '#ffe0a0') + P('M-48 24C-50 -34 50 -34 48 24C24 34 -24 34 -48 24Z', '#ffe9bd') + P('M-48 14C-24 26 24 26 48 14V25C24 36 -24 36 -48 25Z', '#ff6f7d'), 'It is much too sunny today!'],
  cap: ['head', 'Sporty cap', 12, P('M-56 32C-60 -34 60 -34 56 32C24 22 -24 22 -56 32Z', '#4a8dff') + P('M-30 26C0 14 54 16 88 36C62 44 0 44 -30 26Z', '#2f6be0') + C(0, -18, 5, '#fff'), 'Something sporty for my head.'],
  cat: ['head', 'Cat ears', 14, P('M-60 28L-62 -30L-20 -2Z', '#ffb35c') + P('M60 28L62 -30L20 -2Z', '#ffb35c') + P('M-52 12L-53 -12L-34 0Z', '#ff9fb5', '') + P('M52 12L53 -12L34 0Z', '#ff9fb5', ''), 'Make me look like Candy!'],
  party: ['head', 'Party hat', 8, P('M-34 24L4 -62L36 24C16 32 -14 32 -34 24Z', '#7fe3ff') + P('M-24 2L24 -6M-30 18L32 12', 'none', 'stroke="#ff5fa2" stroke-width="8"') + C(4, -62, 11, '#ffc933'), 'It is my birthday!'],
  flowers: ['head', 'Flower crown', 16, [-56, -29, 0, 29, 56].map((x, i) => { const y = 18 - (56 - Math.abs(x)) * 0.35; return [0, 1, 2, 3, 4].map(k => C(x + Math.cos(k * 1.26) * 10, y + Math.sin(k * 1.26) * 10, 8, ['#ff8fc0', '#fff', '#ffcf4a', '#fff', '#b79bff'][i])).join('') + C(x, y, 6, '#ffb703', 0); }).join(''), 'I would like a garden on my head.'],
  sleuth: ['head', 'Detective hat', 40, E(0, 28, 92, 16, '#c99a5b') + P('M-54 26C-60 -40 60 -40 54 26C24 36 -24 36 -54 26Z', '#e0b475') + P('M-30 -14V26M0 -24V30M30 -14V26M-52 4C-20 14 20 14 52 4', 'none', 'stroke="#a8763c" stroke-width="5"') + C(0, -26, 8, '#8a5a2b'), 'I want to look for clues all day long.'],
  phones: ['head', 'Headphones', 18, P('M-76 84C-88 -28 88 -28 76 84', 'none', 'stroke="#2d1b4e" stroke-width="17" stroke-linecap="round"') + P('M-76 84C-88 -28 88 -28 76 84', 'none', 'stroke="#ff6f7d" stroke-width="9" stroke-linecap="round"') + B(-92, 66, 26, 46, 12, '#ffc933') + B(66, 66, 26, 46, 12, '#ffc933'), 'I never stop listening to music.'],
  round: ['eyes', 'Clever glasses', 10, C(-36, 0, 27, '#ffffff44') + C(36, 0, 27, '#ffffff44') + P('M-9 -3C-4 -8 4 -8 9 -3', 'none'), 'I need to look very clever.'],
  stars: ['eyes', 'Star glasses', 16, P(starD(-36, 0, 33), '#ff5fa2cc') + P(starD(36, 0, 33), '#ff5fa2cc') + P('M-10 -4H10', 'none'), 'I am a superstar. No photos!'],
  mask: ['eyes', 'Diving mask', 14, B(-66, -30, 132, 56, 24, '#7fe3ff88') + P('M66 -4H86V-64', 'none', 'stroke="#2d1b4e" stroke-width="15" stroke-linecap="round"') + P('M66 -4H86V-64', 'none', 'stroke="#ffb703" stroke-width="8" stroke-linecap="round"') + P('M-44 -14L-32 -20', 'none', 'stroke="#fff" stroke-width="6" stroke-linecap="round"'), 'I am going to look at fish. Under water!'],
  scarf: ['neck', 'Woolly scarf', 10, P('M-46 -8C-20 8 20 8 46 -8L48 12C22 28 -22 28 -48 12Z', '#ff8a3d') + P('M14 14L34 10L42 60L20 64Z', '#ff8a3d') + P('M18 34L37 30M21 48L40 44', 'none', 'stroke="#fff0c9" stroke-width="5"'), 'My neck is freezing.'],
  medal: ['neck', 'Gold medal', 20, P('M-30 -6L0 38L30 -6', 'none', 'stroke="#2d1b4e" stroke-width="13"') + P('M-30 -6L0 38L30 -6', 'none', 'stroke="#ff5b6d" stroke-width="7"') + C(0, 50, 20, '#ffc933') + P(starD(0, 50, 11), '#fff3b0', ''), 'I won first place!'],
  wings: ['back', 'Fairy wings', 35, [-1, 1].map(s => P(`M0 60C${s * 40} -50 ${s * 150} -50 ${s * 138} 20C${s * 132} 60 ${s * 60} 80 0 70Z`, '#c9f3ffdd') + P(`M0 74C${s * 50} 70 ${s * 118} 90 ${s * 96} 130C${s * 70} 160 ${s * 20} 120 0 84Z`, '#e4c9ffdd')).join(''), 'I wish I could fly.'],
  cape: ['back', 'Hero cape', 22, P('M-44 0C-70 90 -98 160 -112 214C-50 236 50 236 112 214C98 160 70 90 44 0Z', '#e8364f') + P('M-60 90L-72 220M60 90L72 220', 'none', 'stroke="#b01f38" stroke-width="5"'), 'I am a superhero. Shhh, it is a secret.'],
  pack: ['back', 'Explorer pack', 18, B(-78, 6, 156, 128, 32, '#3fbf8f') + B(-66, -22, 132, 34, 16, '#ff9f43') + B(-94, 60, 30, 56, 12, '#2f9c74') + B(64, 60, 30, 56, 12, '#2f9c74'), 'I need to carry EVERYTHING with me.']
};
const HEADS = { girl: [285, 469, 151, 30, 107, 172, 1], side: [221, 475, 148, 30, 107, 176, 0.95, 178], adam: [236, 470, 124, 30, 117, 180, 0.92], aside: [222, 474, 128, 30, 117, 180, 0.9, 172] };
function wearSvg(sprite, wear, back) {
  const [w, h, cx, top, eye, neck, k, ex] = HEADS[sprite]; let s = '';
  for (const slot of back ? ['back'] : ['neck', 'eyes', 'head']) {
    const id = wear && wear[slot]; if (!WEAR[id]) continue;
    const y = { head: top, eyes: eye, neck, back: neck }[slot], x = slot === 'eyes' && ex ? ex : cx, sx = ex && slot !== 'head' ? 0.55 : 1;
    s += `<g transform="translate(${x} ${y}) scale(${(k * sx).toFixed(2)} ${k})">${WEAR[id][3]}</g>`;
  }
  return s ? svg(`0 0 ${w} ${h}`, s, back ? 'wear under' : 'wear') : '';
}
const wearIcon = id => svg({ head: '-100 -75 200 125', eyes: '-95 -75 190 120', neck: '-62 -25 124 100', back: '-160 -50 320 290' }[WEAR[id][0]], WEAR[id][3]);

/* ---------- clothes colors: [name, hue, saturation, lightness, chip, riddle] ---------- */
const DYES = [['Original', 0, 0, 0, ''], ['Red', 356, 0.75, 0.52, '#e8364f', 'I love the color of tomatoes.'], ['Orange', 26, 0.92, 0.55, '#ff9438', 'I love the color of carrots.'], ['Yellow', 46, 0.95, 0.58, '#ffcf33', 'I love the color of bananas.'], ['Green', 140, 0.5, 0.48, '#3fbf5f', 'I love the color of frogs.'], ['Blue', 212, 0.75, 0.52, '#3d8bf0', 'I love the color of the sea.'], ['Purple', 266, 0.6, 0.56, '#9a63e6', 'I love the color of grapes.'], ['Pink', 332, 0.85, 0.68, '#ff7fb8', 'I love the color of bubble gum.'], ['Black', 260, 0.15, 0.28, '#40395a'], ['White', 220, 0.2, 0.88, '#f3f1fa']];
const HAIRS = [['Original', 0, 0, 0, ''], ['Black', 255, 0.25, 0.17, '#2f2942'], ['Golden', 40, 0.75, 0.5, '#e2a93b'], ['Red', 12, 0.8, 0.42, '#c9502a'], ['Pink', 330, 0.75, 0.6, '#ef6fae'], ['Purple', 268, 0.5, 0.5, '#8d5fd3'], ['Blue', 208, 0.65, 0.48, '#3a88cf'], ['Mint', 162, 0.45, 0.5, '#4bbd98']];

/* ---------- furniture ---------- */
const img = f => `<img src="art/${f}.webp" alt="" draggable="false">`;
const ITEMS = {
  ball: ['Football', 10, 4.8, img('p7')], teddy: ['Teddy', 15, 7, img('p6')], plant: ['Giggling plant', 12, 8, img('p1')], fruit: ['Fruit bowl', 12, 7, img('p8')],
  lamp: ['Lamp', 18, 6, img('p2')], piano: ['Piano', 60, 15, img('p5')], sofa: ['Sofa', 45, 18, img('p0')], gift: ['Mystery present', 20, 8, img('p11')], clock: ['Talking clock', 16, 7, img('p3')], tv: ['TV', 50, 14, img('p4')], goldmiso: ['Golden Candy', 200, 9, img('p10')],
  beanbag: ['Beanbag', 20, 10, svg('0 0 120 90', P('M60 6C80 6 86 26 100 44C122 72 104 86 60 86C16 86 -2 72 20 44C34 26 40 6 60 6Z', '#8b6cff') + P('M60 6C52 30 46 56 50 84M60 6C74 30 80 54 78 82', 'none') + E(40, 36, 7, 13, '#ffffff55', 0))],
  tank: ['Fish tank', 40, 11, svg('0 0 130 110', B(8, 14, 114, 76, 12, '#9fe6ff') + P('M10 30C30 22 50 38 70 30C90 22 108 36 120 30V78C120 86 116 90 108 90H22C14 90 10 86 10 78Z', '#4cc3f0', '') + P('M28 88C22 70 36 64 28 48M100 88C94 74 108 66 100 54', 'none', 'stroke="#2f9c5a" stroke-width="7" stroke-linecap="round"') + `<g class="swim">${P('M72 58L88 48V68Z', '#ff8a3d') + E(60, 58, 15, 10, '#ff9f43') + C(52, 56, 2.5, '#2d1b4e', 0)}</g>` + B(4, 88, 122, 14, 6, '#d08a4e'))],
  disco: ['Disco ball', 45, 8, svg('0 0 100 130', P('M50 0V34', 'none') + C(50, 78, 42, '#c9b8ff') + P('M9 70H91M14 96H86M22 48H78M50 36C26 60 26 98 50 120M50 36C74 60 74 98 50 120M50 36V120', 'none', 'stroke="#2d1b4e88" stroke-width="3"') + E(34, 60, 9, 12, '#fff', 0)), 1],
  books: ['Bookshelf', 35, 11, svg('0 0 110 140', B(6, 6, 98, 128, 8, '#c98a4a') + B(16, 16, 78, 32, 3, '#7a4a26') + B(16, 56, 78, 32, 3, '#7a4a26') + B(16, 96, 78, 30, 3, '#7a4a26') + [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(i => B(19 + i * 14, 20 + r * 40 + (i % 2) * 4, 12, 27 - (i % 2) * 4, 2, ['#ff6f7d', '#5aa9ff', '#ffcf4a', '#3ddc97', '#b79bff'][(i + r * 2) % 5])).join('')).join(''))],
  tent: ['Secret tent', 55, 17, svg('0 0 160 150', P('M80 8L152 142H8Z', '#ff9fc2') + P('M80 8L116 142H44Z', '#ffd9e8') + P('M80 30C70 80 58 120 52 142H108C102 120 90 80 80 30Z', '#5a3a86') + P(starD(80, 16, 16), '#ffc933'))],
  rug: ['Rainbow rug', 25, 26, svg('0 0 260 70', E(130, 35, 126, 31, '#ff6f7d') + E(130, 35, 104, 25, '#ffb35c', 0) + E(130, 35, 82, 19, '#ffe27a', 0) + E(130, 35, 60, 14, '#7fdca0', 0) + E(130, 35, 38, 9, '#8fd0ff', 0)), 0, 1],
  heart: ['Heart rug', 25, 20, svg('0 0 200 80', `<g transform="translate(100 40) scale(1 .42)">${P(heartD(0, 0, 74), '#ff7fb8') + P(heartD(0, -2, 52), '#ffc2dc', '')}</g>`), 0, 1],
  table: ['Tea table', 22, 13, svg('0 0 140 100', P('M58 44L50 94M82 44L90 94', 'none', 'stroke="#2d1b4e" stroke-width="13" stroke-linecap="round"') + E(70, 38, 64, 18, '#e0a860') + E(70, 34, 64, 18, '#ffd9a0') + P('M36 14H60V28C60 38 36 38 36 28Z', '#fff') + P('M82 30H112L106 14H88Z', '#ff9fc2'))],
  bunting: ['Party flags', 14, 30, svg('0 0 300 70', P('M4 8C80 46 220 46 296 8', 'none') + [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 28 + i * 38, y = 10 + Math.sin((i + 0.7) / 7.4 * Math.PI) * 26; return P(`M${x} ${y}H${x + 28}L${x + 14} ${y + 32}Z`, ['#ff6f7d', '#ffcf4a', '#3ddc97', '#5aa9ff', '#b79bff', '#ff9f43', '#ff8fc0'][i]); }).join('')), 1],
  lantern: ['Lantern', 16, 5, svg('0 0 80 130', P('M40 0V22', 'none') + P('M26 22H54L62 40V92L54 108H26L18 92V40Z', '#ffc933') + P('M30 44H50V88H30Z', '#fff3b0') + P('M40 108V124', 'none')), 1],
  neon: ['Rainbow light', 28, 13, svg('0 0 160 90', ['#ff6f7d', '#ffcf4a', '#3ddc97', '#5aa9ff'].map((c, i) => P(`M${14 + i * 14} 82C${14 + i * 14} ${-14 + i * 16} ${146 - i * 14} ${-14 + i * 16} ${146 - i * 14} 82`, 'none', `stroke="${c}" stroke-width="11" stroke-linecap="round"`)).join('')), 1],
  shell: ['Magic shell', 0, 5, svg('0 0 100 90', P('M50 84C10 80 4 40 18 26C28 10 42 8 50 8C58 8 72 10 82 26C96 40 90 80 50 84Z', '#ffb8cf') + P('M50 82L22 28M50 82L36 14M50 82V10M50 82L64 14M50 82L78 28', 'none', 'stroke="#d9668c" stroke-width="4"'))],
  chest: ['Treasure chest', 0, 9, svg('0 0 120 100', P('M10 46C10 12 110 12 110 46Z', '#c98a4a') + B(10, 44, 100, 48, 5, '#a9672f') + C(44, 42, 9, '#ffc933') + C(62, 38, 10, '#ffc933') + C(80, 42, 9, '#ffc933') + B(50, 50, 20, 22, 5, '#ffc933'))]
};
const GIFTS = [['ball', 2, 66, 90], ['teddy', 5, 33, 90], ['plant', 8, 29, 72], ['fruit', 12, 70, 82], ['lamp', 16, 76, 76], ['piano', 20, 62, 70], ['sofa', 25, 40, 69], ['gift', 30, 78, 93], ['clock', 36, 24, 90], ['tv', 44, 72, 72], ['goldmiso', 60, 57, 97]];
// for the pool and the clubhouse
Object.assign(ITEMS, {
  flamingo: ['Flamingo float', 24, 13, svg('0 0 140 130', E(66, 100, 58, 24, '#ff8fc0') + E(66, 94, 30, 10, '#ffc2dc') + P('M96 96C120 84 110 62 98 50C84 34 94 12 112 16C126 20 126 34 118 38L108 34C102 40 124 56 122 78C120 96 110 104 96 104Z', '#ff8fc0') + P('M118 38L132 48L120 26Z', '#ffcf4a') + C(108, 26, 3.5, '#2d1b4e', 0))], float: ['Donut ring', 18, 11, svg('0 0 130 80', E(65, 42, 60, 32, '#e0a45c') + E(65, 36, 58, 28, '#ff9fc2') + E(65, 38, 22, 10, '#8fdcff') + [[24, 32], [40, 20], [64, 14], [90, 20], [108, 34], [36, 50], [92, 52]].map((a, i) => C(a[0], a[1], 4, ['#ffcf33', '#5aa9ff', '#fff'][i % 3], 0)).join(''))],
  parasol: ['Parasol', 30, 16, svg('0 0 160 190', P('M80 40V184', 'none', 'stroke="#2d1b4e" stroke-width="13" stroke-linecap="round"') + P('M80 40V184', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"') + P('M6 76C10 -8 150 -8 154 76C140 64 124 64 106 76C92 64 70 64 54 76C38 64 20 64 6 76Z', '#ff6f7d') + P('M54 76C54 40 66 14 80 13C94 14 106 40 106 76C92 64 70 64 54 76Z', '#fff'))], slide: ['Water slide', 60, 20, svg('0 0 200 180', P('M40 40V174M66 40V174M40 70H66M40 100H66M40 130H66M40 158H66', 'none', 'stroke="#2d1b4e" stroke-width="9" stroke-linecap="round"') + P('M34 40C80 34 90 60 104 96C116 128 140 146 194 146V170C124 172 96 142 82 106C72 78 66 64 34 66Z', '#5aa9ff') + P('M44 50C84 48 92 76 106 108C118 134 144 154 188 156', 'none', 'stroke="#d5f2ff" stroke-width="6" stroke-linecap="round"'))],
  pillows: ['Pillow fort', 34, 18, svg('0 0 190 140', B(14, 74, 60, 54, 16, '#ff9fc2') + B(116, 74, 60, 54, 16, '#8fd0ff') + B(26, 34, 60, 48, 16, '#ffcf4a') + B(104, 34, 60, 48, 16, '#b79bff') + P('M20 40C60 4 130 4 170 40L160 54C120 26 70 26 30 54Z', '#fff8e6') + P('M74 128C74 88 116 88 116 128Z', '#5a3a86') + P(starD(95, 18, 11), '#ffcf33'))], flag: ['Club flag', 20, 9, svg('0 0 110 180', P('M18 6V174', 'none', 'stroke="#2d1b4e" stroke-width="13" stroke-linecap="round"') + P('M18 6V174', 'none', 'stroke="#c98a4a" stroke-width="5" stroke-linecap="round"') + P('M22 14C50 2 74 30 104 16V76C74 90 50 62 22 74Z', '#7a35d8') + P(heartD(62, 44, 14), '#ff8fc0'))]
});
