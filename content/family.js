// PUBLIC, SAFE DEFAULTS. Never write real family details in this file: the game is on a public web page.
// The real details live in a private family file that a parent loads on the child's own iPad ("For grown-ups").
// Words in {curly brackets} are filled in from "words" below, or from the private file when there is one.
window.CONTENT = {};
CONTENT.family = {
  words: { me: 'Layla', bro: 'Adam', food: 'noodles', brofood: 'pizza', team: 'the best team in the world', land: 'my country', shop: 'the crochet shop', tea: 'mint tea', pizzaplace: 'the pizza place' },
  // hijab: a color, or '' for none. glasses and beard: 1 or 0. rooms: where they like to visit.
  people: [
    { id: 'mum', name: 'Mum', on: 1, body: 'woman', skin: '#f6c49c', hair: '#5a3423', hijab: '', top: '#e88fb0', extra: 'bag', rooms: ['kitchen', 'bedroom', 'living'],
      about: ['Makes lovely things out of wool.', 'Always has a cup of {tea} nearby.'],
      lines: ['There is my favorite artist!', 'One more row and this bag is finished. I said that an hour ago.', 'Tell me everything. Start with the funny part.', 'Did you drink some water today? I am asking for a friend. The friend is your tummy.'] },
    { id: 'dad', name: 'Dad', on: 1, body: 'man', skin: '#f0b98c', hair: '#33201a', beard: 0, top: '#3f7fd6', extra: '', rooms: ['living', 'attic', 'studio'],
      about: ['Hides letters in very strange places.', 'Has a new silly challenge every day.'],
      lines: ['What are you making? It looks important.', 'I tried to draw a cat once. Everybody said: nice potato.', 'I am not hiding anything. Why? Did you find anything?', 'Mistakes are just ideas that are still practicing.'] },
    { id: 'gran', name: 'Grandma', on: 1, body: 'woman', skin: '#f3c4a0', hair: '#cfc8d6', hijab: '', top: '#8f6fd6', glasses: 1, extra: '', rooms: ['kitchen', 'living'],
      about: ['Thinks you are hungry. Always.'],
      lines: ['You look thin. Eat something!', 'I only made a little food. It is for forty people.', 'Come here, let me look at you. You grew since breakfast!'] },
    { id: 'grandpa', name: 'Grandpa', on: 1, body: 'man', skin: '#eebb92', hair: '#d9d4de', beard: 1, glasses: 1, top: '#4f9a72', extra: '', rooms: ['living', 'pool'],
      about: ['Knows a story about everything.'],
      lines: ['I am not sleeping. I am resting my eyes.', 'When I was small, this chair was also small.', 'Do you want a long story or a VERY long story?'] },
    { id: 'uncle', name: 'Uncle', on: 1, body: 'man', skin: '#efb88b', hair: '#241612', beard: 0, top: '#e4574c', extra: 'ice', rooms: ['pool', 'living', 'beach'],
      about: ['Brings ice cream. That is why everybody loves him.'],
      lines: ['Quick! Before it melts!', 'I bought five. I had to test one. Fine, two.', 'Who wants ice cream? That was a silly question.'] }
  ],
  // made-up friends for the public game
  friends: [
    { name: 'Pip', dye: { main: 5, top: 3, hair: 1 }, wear: { head: 'cap' }, idea: 'the brave one', lines: ['I will go first! ...What are we doing?', 'Let’s make a club. The first rule is snacks.'] },
    { name: 'Momo', dye: { main: 6, top: 7, hair: 2 }, wear: { head: 'flowers' }, idea: 'the one with glitter', lines: ['Is this too much glitter? There is no such thing.', 'I made you a bracelet. Do not ask what it is made of.'] },
    { name: 'Lulu', dye: { main: 4, top: 1, hair: 3 }, wear: { eyes: 'round' }, idea: 'the bookworm', lines: ['I read a book about giggling. It was very serious.', 'Shh, I am on the last page. Of forty.'] },
    { name: 'Zuzu', dye: { main: 7, top: 5, hair: 5 }, wear: { head: 'cat' }, idea: 'the joker', lines: ['Knock knock! ...Now you say it. I forgot the rest.', 'I can hold my breath for nine hours. Not in a row.'] }
  ],
  // small daily challenges from Dad: ev is what the game counts, n how often
  dares: [
    { ev: 'paint', n: 1, t: 'Paint a camel that is about to sneeze.' }, { ev: 'cook', n: 1, t: 'Cook something that would surprise a shark.' }, { ev: 'giggle', n: 2, t: 'Find two funny things. Laughing out loud counts double.' },
    { ev: 'film', n: 1, t: 'Make a film in which nobody is allowed to say yes.' }, { ev: 'paint', n: 1, t: 'Paint your breakfast as a superhero.' }, { ev: 'swim', n: 1, t: 'Swim a race against {bro}, and say something kind to him afterwards. Whoever wins.' },
    { ev: 'page', n: 1, t: 'Finish a notebook page with only ONE line. Or two. I am not a monster.' }, { ev: 'spot', n: 12, t: 'Touch twelve different things. One of them will be ticklish.' }
  ],
  tales: { grandpa: ['Once I had a camel that was afraid of sand. So we walked everywhere on a very long carpet.', 'I once caught a fish THIS big. It was so big that it drove me home.', 'When I was your age I drew on a wall. My mother was so angry that she put a frame around it.'], gran: ['My secret recipe? A little salt, a little lemon, and never, ever measure anything.', 'Your dad once cooked soup. We still use it to fix the road.', 'I was the fastest girl in my street. The donkey was second.'] }
};
