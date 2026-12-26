# Content guide

Everything here is public. Use no real names besides the two already in the game, and no other family details.
Words in `{curly brackets}` come from `words` in `content/family.js`, or from the private file.

| File | Holds |
|---|---|
| `content/family.js` | default family, friends, challenges, tales, words |
| `content/letters.js` | letters from Dad |
| `content/giggles.js` | the Giggle Collection |
| `content/medals.js` | medals |
| `content/notes.js` | what the notebook says on its first page |
| `content/library.js` | books, story maker parts, star pictures |
| `content/noodles.js` | ingredients, funny recipes, breakfast wishes, the pizza battle |
| `content/aqua.js` | sea animals, treasures, the Pearl Song |
| `content/club.js` | clubhouse missions, talks, silly stories, wall themes |

## Conditions (`when`)
`art>=1`, or several joined with ` & `. Names: `art hung films gig stars swim swimwin cook recipes give tries b (buildings) ch (chapter) paws seen noodle pizza letter secret dares stadium hour pets coins`. They are worked out in `stats` in `heart.js`.

## A letter
`{ id, when, t: title, x: text }`. An empty line starts a new paragraph. At most one new letter waits at a time.

## A giggle
`{ id, room, at: [left %, top %], t: name, pic: picture, c: what the notebook remembers, s: [steps] }`

Steps: `['L', text, move]` Layla, `['A', text, move]` Adam, `['M', text]` Candy, `['@', left, top, text]` a voice, `['go', 'A', left]`, `['fly', picture, x1, y1, x2, y2, ms, size]`, `['pop', left, top, [pictures], how many]`, `['wait', ms]`, `['team', 'noodle' or 'pizza']`, `['ask', question, [[button, steps], ...]]`, `['ha']`. Moves: `hop jig spin`.

Never change an `id` later: saved games use it.

## A hidden book
Give a book `hide: [room, left %, top %]`. It then waits in that room until it is tapped. `library.js` keeps it above the buttons on small screens. Three hidden books outside the moon room open the green door.

## People in stories
`layla`, `adam`, `kinmum`, `kindad`, `kingran` and the others become the people of the family file. `pal0` to `pal4` are the friends in `content/family.js`, or the private ones. Never write a real friend's name into `content/`.
