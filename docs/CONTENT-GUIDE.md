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

## Conditions (`when`)
`art>=1`, or several joined with ` & `. Names: `art hung films gig stars swim swimwin cook recipes give tries b (buildings) ch (chapter) paws seen noodle pizza letter secret dares stadium hour pets coins`. They are worked out in `stats` in `heart.js`.

## A letter
`{ id, when, t: title, x: text }`. An empty line starts a new paragraph. At most one new letter waits at a time.

## A giggle
`{ id, room, at: [left %, top %], t: name, pic: picture, c: what the notebook remembers, s: [steps] }`

Steps: `['L', text, move]` Layla, `['A', text, move]` Adam, `['M', text]` Miso, `['@', left, top, text]` a voice, `['go', 'A', left]`, `['fly', picture, x1, y1, x2, y2, ms, size]`, `['pop', left, top, [pictures], how many]`, `['wait', ms]`, `['team', 'noodle' or 'pizza']`, `['ask', question, [[button, steps], ...]]`, `['ha']`. Moves: `hop jig spin`.

Never change an `id` later: saved games use it.
