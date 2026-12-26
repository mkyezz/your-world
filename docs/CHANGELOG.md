# Changelog

## Clearer instructions (published 2026-12-26)

- A yellow ? on every screen and in every game opens a "How to play" card: one goal, then numbered steps. Clocks stand still while it is open. Texts live in `guide.js`.
- All 17 building games start with the same kind of card, and the star goals say what they count ("13, 21, 30 sorted").
- First puzzle: a finger draws the way, Go! pulses when a line is there. After three tries the ? offers "Show me a way". New players go straight to this page.
- Town: the sign has a "Go" button and says "Tap the market to build it" while a building is waiting. Requests with a joke also have a plain "Your task" line.
- Kitchen Rush explains the whole recipe before the first round, and in the pause menu.
- Names under the round pictures (Adventures, Notebook, Mystery). Puzzle texts and Candy's welcome rewritten.
- Players with an older saved game see no pop-ups, only the ? buttons.

## The Big Tidy-Up in 2.5D (published 2026-12-26)

- Rooms are seen from above at an angle, with things standing on, under and behind each other and real shadows.
- Difficulty tuned again: a tray of 5 in every room.

## The Big Tidy-Up (published 2026-12-26)

- A new game with its own look: five photo-real rooms full of clutter (Layla's room, kitchen, living room, laundry, attic), 56 to 120 things in a room.
- Every box asks for one kind of thing. Things on top go first. What no box wants waits on the tray (5 places, 4 in the attic). Full tray and nothing to do: stuck.
- Every mess can be tidied without help: a robot plays it first and its result sets the goal for three stars.
- Two helpers per room (third box, two more places). Each costs a star. No clock, no ads, no payments.
- "Same mess again", "A new mess", a hint that glows after 15 quiet seconds, a closer look with +.
- After all five rooms: a Golden Broom for the house and an extra messy mode.
- Found in the magical notebook and as "Tidy up!" in the living room and the studio. Files: `tidy.js`, `tidy.css`, `art/tidy/`.

## Finding the way, and penalties that work (published 2026-12-26)

- Pages that belong to a menu (art studio, library, noodle house, Aqua Club, channel, clubhouse) have a back button in the top left corner. The × still closes everything.
- A page opened from the magical notebook closes back to the same notebook section.
- Tapping the name of a room opens "Where shall we go?", a list with pictures of all rooms, the town and the city. The city and the Moon room appear only once they are found.
- Fixed: the options of Kitchen Rush were covered by the help text (a style name was used twice).
- Fixed: signs and buttons on top of each other on phones (city, library door, name sign, hidden books, building tray).
- Fixed: "Beat the keeper" (Adam's penalties). One shot was counted many times and the game never ended. Now it is ten shots, each counted once.
- Fixed: closing the secret stadium with × during the opening left the game stuck on the title. The notebook no longer stays open behind the penalties.
- Clearer words: "Next gift: Football, in 2 stars", "Page before" in books, American spelling.

## Names (published 2026-12-26)
- The cat is called Candy. Older saved games and family files change by themselves.
- A parent can give all 14 town neighbors real names: For grown-ups > People > Town neighbors, or `hood` in the private family file.

## Game icon (2026-12-26)
- A game icon for the browser tab and the iPad, iPhone and Android home screen.

## Sprint 2: personal interests (published 2026-12-25)
- **Art studio**: free painting with 6 tools, stickers, undo and redo, 10 coloring pages, character maker, outfits and a fashion show, comic maker, art exhibitions. A finished picture can hang as a poster, stand as a cut-out or become a small living friend in a room.
- **Secret library**: story books, choose-your-path books, mysteries, a story maker, bookmarks, reading badges. Five books are hidden in the house. Three of them open a green door to a new moon room with a telescope.
- **Noodle house**: guests with picture orders and riddles, 12 funny recipes, omelettes for breakfast, own menu and decoration, and six chapters of Team Noodles against Team Pizza.
- **Aqua Club**: sea exploring with a sea book, treasure hunts, ten rings, a rescue for two, the three-chapter Pearl Song, races, pool decoration.
- **Channel**: a pretend channel with posts, polls, comics, recipes, interviews and a banner. No follower numbers, nothing leaves the device.
- **Clubhouse**: eight secret missions with coded messages, a handshake, a shared wall, talks, silly stories, a friendship scrapbook, invented friends.
- Four new rooms: clubhouse, secret library, moon room, noodle house.
- Notebook: stories, channel and clubhouse pages. 10 more medals, 4 more letters.
- Hidden books stay clear of the buttons on every screen.
- Nothing creative is locked behind the town story.

## Sprint 1: personal identity (published 2026-12-25)
- Opening: the notebook wakes up, drawings come alive, the city gets its colors, a letter arrives. Plays once, can be skipped and watched again.
- Letters from Dad: 13 letters that arrive after things the child does.
- Private family file, parent area, letter and people editor, backup, restore and undo.
- Family and friends visit the rooms, with things to say and do.
- Layla's room: name sign, family picture, medal board, reading corner, drawing desk, secret box with a picture code.
- Magical notebook with 13 sections and favorites.
- Giggle Collection: 36 scenes, the noodles or pizza debate, more jokes from Adam.
- 16 medals, Dad's challenges, a secret behind the first letter.
- Old saved games keep working. The new parts are added to them.
