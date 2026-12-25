// The sea: [id, name, where it lives (0 = top, 100 = bottom), size, how it moves, what the sea book says]
CONTENT.sea = [
  ['clown', 'Clownfish', 60, 7, 'swim', 'It lives between the arms of the sea anemone. They tickle everybody else, but never the clownfish.'],
  ['octo', 'Octopus', 82, 12, 'float', 'It has three hearts and eight arms. Hugs take a very long time.'],
  ['turtle', 'Sea turtle', 40, 13, 'swim', 'It always finds its way back to the beach where it was born. No map, no phone.'],
  ['star', 'Starfish', 91, 7, 'sit', 'It has no brain at all, and it is perfectly happy.'],
  ['horse', 'Seahorse', 66, 6, 'float', 'It holds on to the seaweed with its tail, so that it does not float away while it sleeps.'],
  ['jelly', 'Jellyfish', 34, 9, 'float', 'It was here before the dinosaurs. It is made almost completely of water, and a little bit of glow.'],
  ['crab', 'Hermit crab', 92, 8, 'walk', 'When it grows, it moves into a bigger shell. This one is looking for a shell with a balcony.'],
  ['puffer', 'Pufferfish', 55, 8, 'swim', 'When it is frightened, it becomes a ball. When it is happy, it also becomes a ball. Nobody knows why.'],
  ['ray', 'Manta ray', 28, 16, 'swim', 'It flies through the water like a big, soft kite.'],
  ['dolphin', 'Dolphin', 20, 17, 'swim', 'Every dolphin has its own whistle, like a name. This one whistles yours now.'],
  ['whale', 'Baby whale', 30, 26, 'swim', 'It weighs as much as a bus and it is afraid of the dark. It likes it when somebody sings.'],
  ['shark', 'Vegetarian shark', 46, 18, 'swim', 'It only eats seaweed. Nobody believes it. Please be nice to it.'],
  ['narwhal', 'Narwhal', 24, 17, 'swim', 'The unicorn of the sea. The horn is really a very long tooth. It never goes to the dentist.'],
  ['sockfish', 'Sock fish', 74, 8, 'swim', 'So THAT is where all the socks go.']
];
// what can be in a treasure chest
CONTENT.treasure = [['crown', 'The crown of a very small king'], ['envelope', 'A letter in a bottle: “Dear finder, well done.”'], ['shell', 'A shell that hums'], ['boot', 'A golden boot. Only the left one.'], ['goldmiso', 'A statue of a cat. It looks familiar.'], ['teddy', 'A teddy with diving goggles'], ['star', 'A star that fell into the sea'], ['ball', '{bro}’s football. “SO THERE IT IS!”'], ['clock', 'A clock that only shows bathing time'], ['duck', 'The Captain of all the ducks']];
// The Pearl Song: the mermaid story in three chapters
CONTENT.song = [
  { t: 'The silent sea', before: [['sealyra', 'Oh! You can hear me? I am Lyra. I look after the Pearl Song.'], ['sealyra', 'It makes the sea shine. But one night it broke into notes, and now everything here is quiet.'], ['layla', 'Then we will find it again!'], ['sealyra', 'Take this tail. It is a bit big. It belonged to my aunt, who was a very good dancer.']], how: 'Listen to the singing shells. Then swim to them in the same order!', after: 'The first notes are back! Far away, a tiny light comes on in the castle.' },
  { t: 'Three song pearls', before: [['sealyra', 'The middle of the song hides in three pearls. They roll away when nobody looks after them.'], ['layla', 'I will carry them to the castle. One at a time.'], ['sealyra', 'Be careful of the jellyfish. They do not hurt, but they TICKLE. And who can hold a pearl while laughing?']], how: 'Bring three pearls to the castle in the middle, one after the other. Do not touch the jellyfish!', after: 'The pearls begin to hum. Do you hear it? It sounds a little like your name.' },
  { t: 'The great concert', before: [['sealyra', 'Only the end of the song is missing. It is not lost. It was never written.'], ['layla', 'Never written? Who is supposed to write it?'], ['sealyra', 'You, of course. Swim through the lights, just as you like. Every light is a note. And I will listen.']], how: 'Swim through all nine lights, in any order you like. You are writing the end of the song!', after: 'The whole sea begins to shine. The whale hums, the crabs clap, and Lyra has tears in her eyes. Nobody can see them, under water. But you know.' }
];
