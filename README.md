# ASL Dungeon

A roguelike study guide for ASL 1 (Units 2, 3 and 4). Students watch sign clips, pick what they mean, and fight their way down three floors (one per unit) to the Midterm Dragon.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The game |
| `js/data.js` | **The vocab and sentences.** Edit this to change words. |
| `clips/words/<id>.mp4` | One clip per word (file name = the word's `id` in `data.js`) |
| `clips/sentences/<id>.mp4` | One clip per boss sentence |
| `hoops/index.html` | **ASL Hoops**, a basketball assessment game that uses the same clips and `data.js` (open `/hoops/` on the site). Quarter length and point values are at the top of its script. |
| `empire/index.html` | **ASL Hoop Empire**, a coin-collecting basketball game with six hoops, a shop, hired players and court upgrades. Uses the same clips and `data.js` (open `/empire/` on the site). Progress saves in each browser. |
| `kitchen/index.html` | **ASL Kitchen**, a restaurant game. Name your restaurant, pick a type (Diner, Pizzeria, Taqueria, Bakery Café, Noodle House), and cook breakfast, lunch and dinner orders by answering sign questions. Faster answers make better food, more money and more reputation. Timing windows, prices and reputation are in `TUNE` at the top of its script; menus are in `TYPES`. Uses the same clips and `data.js` (open `/kitchen/` on the site). Progress saves in each browser. |
| `verify.html` | Teacher page to check a student's victory code |
| `js/game.js` | Game logic. Difficulty settings are in `TUNE` at the top. |
| `tools/cut-clips.py` | Cuts word clips out of a long recording using a timings file (`tools/*-timings.json`) |
| `tools/build-sentences.py` | Builds boss sentence clips by joining word clips (edit `signs` in `data.js`, then run it) |
| `tools/make-placeholders.sh` | Makes labeled placeholder clips for any word that has no clip yet |

## Swapping in real clips

Replace each placeholder with your real clip, using the **same file name**. MP4 (H.264) plays on Chromebooks. Keep clips small: about 480p and a few seconds long.

## Adding or changing words

1. Add or edit a line in `js/data.js`.
2. Add a clip named `clips/words/<id>.mp4`.
3. Wrong answers come from words with the same `cat`, so give each new word a category with at least 3 other words.

## Victory codes

In Adventure mode, beating the dragon shows a code tied to the student's name, accuracy and date. Open `verify.html` and type those in to check that the code is real.

## Hosting

The site is fully static, so GitHub Pages serves it as-is: Settings → Pages → Deploy from branch → `main` / root.
