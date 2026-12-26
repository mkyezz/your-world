# Personalization

The game on the public page holds only safe, invented defaults. Real family details live in a **private family file** that a parent loads on the child's own device.

## Load the family file
1. Put the file on the device (AirDrop, Files, or a mail to yourself).
2. In the game, tap the Music button (or the last button in the magical notebook) and choose **For grown-ups**.
3. Answer the multiplication question.
4. Tab **File**: choose the file, or paste its text and tap **Use this text**.
5. Tap **Watch the opening** to see the opening with your own letter.

The home screen version and Safari keep their data apart on an iPad. Load the file in the one the child uses.

## Change things without a file
- **Letters**: read, rewrite or reset every letter.
- **People**: names, what they say, and who visits.
- **Town neighbors** (in the People tab): real names for the 14 neighbors in the town. An empty line keeps the made-up name.
- **Backup**: save everything, bring a backup back, undo the last restore.

## The new places use it too
Family and friends from the private file also appear in the library stories, the noodle house, the channel and the clubhouse. Drawings, comics, books, posts and characters are kept with the child's world, so a backup holds them.

## Where it is kept
| Browser storage key | What |
|---|---|
| `your-world-ink-1` | the child's world and progress |
| `your-world-family-1` | the private family file |
| `your-world-before-restore` | the world as it was before the last restore |

The game never sends any of it anywhere. The parent question keeps small children out. It is not a password.

## The file
JSON with `"app": "your-world-family"`, and any of: `words`, `people`, `friends`, `adam` (extra lines), `giggles`, `letters`, `hood`. `hood` names the town neighbors, for example `"hood": { "bob": "Sam" }`; the ids are in `names.js`. Missing parts use the defaults in `content/`. The game limits lengths and turns `<` into a harmless sign.

**Never put a family file or a backup in the public repository.**
