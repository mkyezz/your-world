// "How to play" for the whole game. One short card per screen: first the goal, then what to do, step by step.
// The ? button is on every screen that has a card, so nobody has to remember a message that is already gone.
window.Guide = (() => {
  const { el, save, keep, sfx } = YW, F = t => window.Family ? Family.fill(t) : t;
  // players from before this helper know the game already: for them nothing pops up by itself
  const seen = save.guide = save.guide || (save.hello || save.town ? { old: 1 } : {});

  /* ---------- the cards: [title, the goal, [steps], 1 = opens by itself the first time] ---------- */
  const D = {
    home: ['Your house', 'This is your home. Play with everything, and visit every room.', ['Tap things and people. Most of them do something!', 'The buttons on the left and right take you to the next room.', 'The buttons at the bottom are the games and jobs of this room.', '“Go to town” is the big story: bring back the lost town.', 'No idea what to do? Tap Candy’s face at the top left.']],
    shop: ['This place', 'Every place in the city has a job for you. Do it well and you earn coins.', ['Tap a yellow button at the bottom to start.', 'Do the job well and you reach the next level.', 'At level 4 the place is yours: you can name it and decorate it.', '“Back to town” brings you home again.']],
    city: ['The city', 'Find the shops and visit them.', ['Slide the picture left or right to see the whole city.', 'Tap a shop to go inside.', 'Is a shop still closed? Build it in your town first.']],
    town: ['Your town', 'Puff the cloud hid the town in the fog. Bring it back, one building at a time.', ['The sign at the top left always shows your next task. Tap it and it takes you there!', 'To build: tap Build, choose the building, slide it to a green place, and tap “Put it here”. Then tap the building until it is finished.', 'Every new building pushes the fog away and has its own game.', 'Slide to look around. Use + and − to see things bigger or smaller.']],
    farm: ['Your farm', 'Grow food, cook with it, and sell it for coins.', ['Tap “Seeds”, choose a seed, and slide your finger over the brown fields.', 'Wait a little. When the plants are big, slide over them again to pick them.', 'Tap the windmill, the bakery or the animals to make flour, bread, eggs and more.', 'Tap Orders to send food to the neighbors. They pay you with coins!']],
    puzzle: ['Puzzle pages', 'Bring Candy to the open notebook. Try to collect the three stars on the way!', ['Draw a line on the paper with your finger. Candy rolls along it.', 'Tap Go! and watch what happens.', 'Did it go wrong? Tap Undo or Clear, and draw a new line.', 'The purple bar is your ink. Every line uses some of it.']],
    pages: ['Puzzle pages', 'Choose a page and bring Candy home. Every page has three stars.', ['Tap the first bright page. Dark pages open when you finish the ones before.', 'Stars win you gifts for your rooms.', 'At the end you can make your own puzzle page.']],
    edit: ['Make your own page', 'Build a puzzle, then prove that it can be solved.', ['Tap a part at the bottom to put it on the page.', 'Drag it where you want it. Tap Turn to turn it, or Remove to take it away.', 'Tap “Play it”. When you solve your own page, it goes into the notebook.']],
    book: ['The magical notebook', 'Everything you make and find lives in here.', ['Tap a picture to open that chapter.', 'Puzzle pages and The Big Tidy-Up are games. The other chapters keep your drawings, stories, letters and memories.', 'A number shows how much you have already found.']],
    rush: ['Kitchen Rush', 'Make the pizzas on the order cards at the top before the time runs out.', ['Tap a thing and the chef walks there and uses it.', 'Take dough and tap a chopping board to roll it.', 'Take a topping, chop it on a board, and put it on the dough.', 'Put the pizza in the oven. Take it out when it goes “Ding!”, before it burns.', 'Bring it to the serving window. Then look at the next order!'], 1],
    rushduo: ['Kitchen Rush for two', 'Cook together and serve the orders at the top before the time runs out.', ['{me} uses the left stick, {bro} uses the right one. Sit side by side!', 'Walk to a thing and press “Do it!” to take it, chop it or put it down.', 'Roll the dough, chop the topping, and put it on the dough.', 'Bake it, take it out at “Ding!”, and bring it to the serving window.'], 1],
    tidy: ['The Big Tidy-Up', 'Put everything in the room into the right box, until the floor is empty.', ['Look at the two open boxes at the top. Tap a thing that belongs in one of them, and it flies in.', 'A thing that belongs in no open box goes to your tray. The tray has only a few places!', 'Is a box full? The next box comes. Things on the tray that belong in it jump in by themselves.', 'Things under other things are stuck. Take the top one first.', 'The room is lost when the tray is full. Fewer things on the tray means more stars.']]
  };
  // the games of the buildings: [the goal, [steps]]. The title and the stars come from the game itself
  const P = {
    mill: ['Turn the windmill and fill sacks with flour.', ['Draw circles on the screen with your finger. The sails turn with you.', 'Keep the white arrow in the green part. That fills the sacks.', 'Too slow or too fast? Then no flour comes out.']],
    depot: ['Drive the truck and collect the parcels.', ['Tap the left or the right side of the screen to change lanes.', 'Drive over the parcels.', 'Do not touch the ducks! You have three hearts.']],
    cottage: ['Find all the pairs of cards.', ['Tap a card to turn it over, then tap a second one.', 'The same picture twice? You keep the pair!', 'Not the same? They turn back. Remember where they are.', 'Fewer mistakes means more stars.']],
    bakery: ['Build the tallest cake you can.', ['A layer slides from side to side at the top.', 'Tap when it is exactly above the cake. It drops down.', 'What hangs over the edge falls off, so the next layer is smaller.', 'If you miss the cake, the game is over.']],
    hen: ['Catch the falling eggs in the basket.', ['Slide your finger left and right to move the basket.', 'A golden egg counts three times.', 'Do not catch the old boots!']],
    school: ['Fly the rocket to the moon.', ['Look at the sum and tap the right answer. The rocket flies up a bit.', 'A wrong answer costs three seconds.']],
    icecream: ['Make the ice cream that every customer wants.', ['Look at the picture of the ice cream. It goes away after a moment!', 'Tap the same scoops, starting with the one at the bottom.']],
    playground: ['Jump as high as you can.', ['You jump all by yourself.', 'Slide your finger left and right to land on the clouds.', 'Stars throw you higher. Grey clouds break!']],
    library: ['Spell the word that belongs to the picture.', ['Look at the picture and think of the word.', 'Tap its letters in the right order, from first to last.']],
    pitch: ['Score as many goals as you can. You have ten shots.', ['Watch where {bro} is going.', 'Put your finger on the ball and slide it quickly to the empty side of the goal.']],
    cow: ['Help the cow collect the carrots.', ['The cow runs by herself. Tap to jump.', 'Tap again in the air to jump a second time.', 'Do not touch the sleeping cats! You have three hearts.']],
    dairy: ['Fill eight bottles exactly to the red line.', ['Hold your finger on the screen to pour the milk.', 'Let go when the milk reaches the red line.', 'The closer you are, the more points you get: up to three for each bottle.']],
    noodle: ['Make the noodle as long as you can.', ['Slide your finger to the side where the noodle should go.', 'Eat the food to grow.', 'You may go through the walls, but do not bite yourself!']],
    clock: ['Remember the song of the bells.', ['Listen and look: which bells are ringing?', 'Then tap the same bells in the same order.', 'Every round adds one more bell.']],
    fountain: ['Splash the ducks before they hide again.', ['Tap a duck when it pops up.', 'The golden duck counts three times.', 'Never tap Captain Pickle’s hat!']],
    barn: ['Put everything in the right crate.', ['Read the signs on the left crate and on the right crate.', 'Slide the thing in the middle to the crate where it belongs.', 'Look again after a while: the signs change!']],
    funfair: ['Fly with Puff and catch the stars.', ['Hold your finger on the screen to fly up.', 'Let go to come down.', 'Stay away from the thunder clouds! You have three hearts.']]
  };
  // the activities that open in a big card, found by their title
  const S = [
    [/^Order \d/, 'pizza', ['Pizza shop', 'Make exactly the pizza that the customer asks for.', ['Read the order. How many of each topping?', 'Tap a topping, then tap the pizza to put it there. Tap again for one more.', 'One too many? Tap the topping on the pizza to take it off.', 'Tap “Into the oven!”. Tap STOP! when the marker is in the gold part.'], 1]],
    [/^Customer \d/, 'style', ['Be the stylist', 'Dress three customers in what they like.', ['Read the wishes. They are all about colors and clothes.', 'Tap the colors and clothes to try them on.', 'Ready? Tap “Ta-da!”. If something is wrong, they tell you what to look at again.'], 1]],
    [/^Market$/, 'market', ['Market', 'Buy food for your kitchen.', ['Tap the food that you want. It goes into the basket.', 'Tap “Go to the till”.', 'Tap coins until you have exactly the right amount.']]],
    [/^At the till/, 'till', ['At the till', 'Pay exactly the right amount.', ['Add up the prices.', 'Tap the coins until your sum is the same.', 'Right the first time? You get some coins back!']]],
    [/^(Remember the list|What was on the list)/, 'list', ['Remember the list', 'Remember what the customer wants to buy.', ['Look at the food on the list. It goes away after a moment.', 'Then tap the same things on the shelf.', 'Every time the list gets a little longer.']]],
    [/^(Cook something|Dinner for a guest)/, 'cook', ['Cook something', 'Invent a dish, or cook one from the recipe book.', ['Tap up to three foods. They go into the pot.', 'Look in the recipe book for ideas and hints.', 'Then stir round and round with your finger.', 'Is something missing? Buy it at the market, or grow it on the farm.']]],
    [/^Dinner guest/, 'guest', ['Dinner guest', 'Cook the dish that your guest wishes for.', ['Read what the guest wants to eat.', 'Put the right foods in the pot. Your recipe book can help.', 'Chop the food, stir it, and take it off the stove at the right moment.', 'The better you cook, the more stars you get.']]],
    [/^Chop, chop/, 'chop', ['Chop, chop!', 'Cut all the food in the air.', ['Swipe your finger through the food when it jumps up.', 'Do not touch Candy! He is jumping too.'], 1]],
    [/^On the stove/, 'stove', ['On the stove', 'Take the pot off at the right moment.', ['Watch the marker move over the bar.', 'Tap “Take it off!” when it is in the gold part.']]],
    [/^Pet center/, 'pets', ['Pet center', 'Find a new friend, and look after your pets.', ['Tap an animal that is looking for a home to adopt it. It costs coins.', 'Choose which pets come with you. Four at a time!', 'In the salon you choose their name, colors and hats.']]],
    [/^Trick school/, 'trick', ['Trick school', 'Copy the tricks of your pet in the same order.', ['First only watch! Remember what the pet does.', 'When it says “Your turn!”, tap the same tricks in the same order.', 'Every round adds one more trick.'], 1]],
    [/^Treasure hunt · /, 'dig', ['Treasure hunt', 'Find all the treasures before you run out of digs.', ['Tap a square to dig there.', 'Is there a number? It tells you how many steps away the nearest treasure is. 1 means right next to it!', 'Count steps left, right, up and down, not diagonally.', 'Use the numbers together to find the right square.'], 1]],
    [/^Storage barn/, 'barn', ['Storage barn', 'Everything from your farm is kept here.', ['Is the barn full? Send food with the truck, sell it, or make the barn bigger.', '“Take home” brings food to your own kitchen, so you can cook with it.']]],
    [/^Swim race/, 'swim', ['Swim race', 'Be faster than {bro}.', ['Wait for GO!', 'Then tap the two buttons in turn: left arm, right arm, left arm, right arm.', 'Do not tap the same arm twice. That makes you slower.'], 1]],
    [/^(Make a film|Lights, camera)/, 'film', ['Make a film', 'Make your own film and watch it on the big screen.', ['Choose a place and up to five stars.', 'Tap “To the set!”, then tap “Record”. Now drag the stars around: the camera sees everything!', 'Tap a star, then tap a line below to make that star talk.', 'Tap “Cut!” when you are finished, and give your film a name.'], 1]],
    [/^Piano/, 'piano', ['Piano', 'Play your own song.', ['Tap the keys. That is all!']]],
    [/^(The city mystery|Case file|Who did it)/, 'case', ['The city mystery', 'Find out which of the six people is the thief.', ['Talk to the people in the city. You may ask each of them three questions.', 'Look for the magnifying glass in five places. Every clue tells you something about the thief.', 'The thief lies about one thing only: where they were last night.', 'Compare the clues with the people in your case file.', 'Are you sure? Tap “I know who did it!”. A wrong guess costs a star.']]],
    [/ · Level \d+$/, 'noodles', ['Noodle house', 'Give every guest the bowl they are dreaming of.', ['Look at the picture next to a guest. What is in their bowl?', 'Tap the same noodles, the same soup and the same toppings.', 'Then tap the guest to serve the bowl.', 'Hearts show how patient they are. Quick service earns more coins!'], 1]],
    [/^Invent a dish/, 'invent', ['Invent a dish', 'Make a bowl that nobody has ever eaten.', ['Choose noodles, a soup and up to three toppings.', 'Choose a color for the bowl and give your dish a name.', 'Some mixtures are secret funny recipes. Can you find them all?']]],
    [/^Breakfast for/, 'eggs', ['Breakfast', 'Make an omelette just the way your friend likes it.', ['Read what your friend wants.', 'Tap each egg twice to crack it, then stir round and round.', 'Choose what goes inside, and tap “Into the pan!”.', 'Watch the color, and tap “Fold it!” at the right moment.']]],
    [/^Catch the toppings/, 'catch', ['Noodles against pizza', 'Get more points than {bro}.', ['Slide your finger left and right to move your bowl.', 'Catch the food and the stars. Three in a row count double!', 'Do not catch the socks. They cost a point.'], 1]],
    [/^The big debate/, 'debate', ['The big debate', 'Noodles or pizza: which team is better?', ['Read what everybody says.', 'Then win the catching game for your team.', 'Every win tells you the next part of the story.']]],
    [/^Explore the sea/, 'sea', ['Explore the sea', 'Meet the animals and fill your sea book.', ['Hold your finger where you want to swim.', 'Swim close to an animal and tap “Take a picture!”.', 'Swim through the pearls to collect them. Pearls are coins!', 'Tap “Up to the air” when you want to stop.'], 1]],
    [/^The ten rings/, 'rings', ['The ten rings', 'Swim through all ten rings.', ['Hold your finger where you want to swim.', 'The golden ring is always the next one.']]],
    [/^Free the turtle/, 'turtle', ['Free the turtle', 'Open the knots together.', ['Every knot has two ends.', 'Bring {me} to one end. Then tap “Now move {bro}” and bring him to the other end.', 'When both hold on at the same time, the knot opens.']]],
    [/^The secret handshake/, 'shake', ['The secret handshake', 'Copy the moves of your friend.', ['Watch the moves first.', 'Then tap the same moves in the same order.', 'Every round adds one more.']]],
    [/^A secret message/, 'code', ['A secret message', 'Find out what the message says.', ['Look at the first sign of the message.', 'Find the same sign in the key. The letter next to it is the right one.', 'Tap that letter, then go to the next sign.']]],
    [/^The silly story/, 'silly', ['The silly story', 'Make a very silly story together.', ['Write a word in every box. Only do what the box says, for example “an animal”.', 'No idea? Your friends can fill in words for you.', 'Then read the story aloud!']]],
    [/^Secret missions/, 'missions', ['Secret missions', 'Your friends hide a small job for you in a secret message.', ['First decode the message, sign by sign.', 'Then you know the job. Tap the yellow button and the game takes you to the right place.', 'Come back to the clubhouse when it is done, and your friends give you something special.']]],
    [/^(Paint a picture|Coloring pages)/, 'paint', ['Paint', 'Make a picture. It can become a poster, or even come alive!', ['Choose a tool and a color, and draw with your finger.', 'The bucket fills a whole part with color.', 'Under Stickers you find pictures to put on the paper.', 'Tap “I am finished!” and choose what your picture becomes.']]],
    [/^(Create a character|Change )/, 'char', ['Create a character', 'Invent somebody new for your stories and films.', ['Choose their colors, clothes and hats.', 'Tell what they are like and what they love.', 'Give them a name. Then they can be in your films, comics and stories.']]],
    [/^Design an outfit/, 'outfit', ['Design an outfit', 'Make your own clothes.', ['Tap the colors and the clothes until you like it.', 'Give the outfit a name.', 'Wear it, or show it in the fashion show.']]],
    [/^(Your comic · |A picture with words|A page for the scrapbook|Page \d)/, 'comic', ['Pictures with words', 'Tell a story with pictures.', ['“Where” chooses the place, and “Who and what” puts up to four things in the picture.', 'Drag them where you want them.', 'Tap somebody, then tap “Words” to make them talk.', 'Add a sound effect if you like. BOOM!']]],
    [/^Plan an exhibition/, 'expo', ['Plan an exhibition', 'Show your pictures to the whole town.', ['You need at least three of your own pictures.', 'Tap three to six of them, and give the exhibition a name.', 'Open the doors, and tap every picture to hear what the guests think.']]],
    [/^Write a story/, 'write', ['Write a story', 'Make a real book of your own.', ['Choose the hero, the place, what goes wrong, what helps and how it ends.', 'Tap “Write my book!” and the pages are ready.', 'Now change every word and picture that you like.']]],
    [/^The bookshelf/, 'shelf', ['The bookshelf', 'Read the books, and find the hidden ones.', ['Tap a book to read it.', 'In some books you choose what happens next.', 'A “?” is a book that is hiding in another room. The line under it tells you where to look.']]],
    [/^The telescope/, 'sky', ['The telescope', 'Find the pictures in the stars.', ['Every star has a number. Tap 1, then 2, then 3, and so on.', 'The lines make a picture. What is it?']]],
    [/^(What do you want to share)/, 'channel', ['My channel', 'Share something you made. It is only pretend: nobody outside this game can see it.', ['Choose what you want to share.', 'Write a few words about it and post it.', 'Your friends in the game will answer. You can write back.']]],
    [/^Golden paws/, 'paws', ['Golden paws', 'Find the golden paw that is hidden in every place.', ['Read the hint under a place.', 'Go there and tap everything that fits the hint.', 'Find all twelve for a very special surprise.']]],
    [/^Today in town/, 'today', ['Today in town', 'Three neighbors have a wish, every day.', ['Tap Go and the game takes you to the right place.', 'Do you have what they want? Tap Give.', 'Grant all three and you get a present.', 'In a festival week, play the three games with balloons and collect stars for prizes.']]],
    [/^Letters from the neighbors/, 'orders', ['Orders', 'Send food to the neighbors and earn coins.', ['The pictures show what somebody needs. Green means that you have it.', 'Tap Send, and the truck drives away.', 'Do you not have it? Grow it in the fields or make it in a building.', 'You do not like an order? Tap “No, thanks” and another one comes.']]]
  ];
  for (const [, k, d] of S) D[k] = d;
  const keyOf = t => { const s = S.find(q => q[0].test(t || '')); return s ? s[1] : ''; };

  /* ---------- the card ---------- */
  const dlg = el('dialog'); dlg.id = 'guide'; document.body.append(dlg); let after = null;
  const on = () => dlg.open;
  function list(goal, steps, small) { const b = el('div', 'gsteps' + (small ? ' gsmall' : '')), g = el('p', 'ggoal'); g.append(el('i', 'star'), el('span', '', F(goal))); const o = el('ol'); steps.forEach(s => o.append(el('li', '', F(s)))); b.append(g, o); return b; }
  function open(k, then, more) {
    const d = D[k]; if (!d || dlg.open) return then && then(); seen[k] = 1; keep(); after = then || null; dlg.textContent = '';
    const q = el('div', 'gin'); q.append(el('small', '', 'How to play'), el('h2', '', F(d[0])), list(d[1], d[2])); const r = el('div', 'row'); for (const [t, fn] of more || []) { const b = el('button', '', t); b.onclick = () => { sfx.tick(); after = null; dlg.close(); fn(); }; r.append(b); }
    const ok = el('button', 'big', 'Got it!'); ok.onclick = () => { sfx.tick(); dlg.close(); }; r.append(ok); dlg.append(q, r); dlg.showModal(); q.scrollTop = 0; ok.focus({ preventScroll: true });
  }
  dlg.addEventListener('close', () => { const f = after; after = null; if (f) f(); });
  // the ? button. key can be a word or a function that gives the word for what is on the screen now
  function button(parent, key, before, more) {
    const b = el('button', 'round ghelp', '?'); b.setAttribute('aria-label', 'How to play'); b.onclick = e => { e.stopPropagation(); sfx.tick(); const k = typeof key === 'function' ? key() : key; if (k) open(k, null, more && more()); }; parent.insertBefore(b, before || null); return b;
  }
  const first = (k, then) => { if (D[k] && !seen[k] && !seen.old) open(k, then); else if (then) then(); };

  /* ---------- the ? in the cards of the activities ---------- */
  const pb = button(document.getElementById('phead'), () => keyOf(document.getElementById('ptitle').textContent), document.getElementById('pclose')); pb.id = 'phelp'; pb.hidden = true;
  function panel(title) { const k = keyOf(title); pb.hidden = !k; if (k && D[k][3]) setTimeout(() => { if (document.getElementById('panel').open && keyOf(document.getElementById('ptitle').textContent) === k) first(k); }, 60); }
  /* ---------- the ? in the house and the notebook ---------- */
  const g = id => document.getElementById(id);
  g('hhelp').onclick = () => { sfx.tick(); const r = World.where(); open(r === 'city' ? 'city' : ['market', 'boutique', 'pets', 'pizza', 'film', 'beach'].includes(r) ? 'shop' : 'home'); };
  button(document.querySelector('#book header'), () => g('nb').hidden ? 'pages' : 'book', g('next'));
  button(document.querySelector('#play header'), () => YW.editing() ? 'edit' : 'puzzle', g('got'), () => YW.canShow() ? [['Show me a way', YW.demo]] : []);
  return { D, P, open, button, first, on, list, panel, keyOf, seen, F };
})();
