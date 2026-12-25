# "What would you do?" videos

Upright A or B stories about family and money, 47 to 58 seconds each, made of cut paper like the story film
(`../story-video`). The scripts, and how they should sound, are in `scripts.md`. Angad likes all three (2026-12-24) and they are in
his "RemitBridge Final Videos" Drive folder. Not posted yet.

| Story | Length | Choice |
|---|---|---|
| 1. Dad says stop sending | 53 s | Keep sending it, or call him back |
| 2. Zero fees or five dollars | 57 s | Zero fees, or a $5 fee. This one has an answer |
| 3. The wedding money | 47 s | Send the money, or keep it and show up |

The rates in story 2 are examples, and it says so on screen: $500 at 93 rupees is 46,500; $495 at 95 is 47,025.

## Making them

Needs Google Chrome, ffmpeg and `npm install` in `../intro-video` (three.js). Everything made goes in `work/`, which stays out of git.

1. Two takes of the narrator go in `work/take1.mp3` and `work/take2.mp3`; `words.py` finds when each word is said.
2. `voice.py` picks the better take of each story and writes the voice and `cues.js`.
3. `STORY=1 node render.mjs events work/ev1.json`, then
   `uv run --no-project --python 3.12 --with numpy --with scipy python music.py 1`.
4. `STORY=1 Q=32 node render.mjs video work/silent1.mp4 -`, then `./finish.sh 1 work/story1.mp4`

`finish.sh 1 out.mp4` joins the picture and the sound, and `patch.sh 1 134 end` redraws only one shot (between two word numbers).
`STORY=1 node render.mjs stills <folder> 10 2.4 17` makes still pictures at those seconds, and `sheet.sh` puts a folder of them on one page.

| File | What it holds |
|---|---|
| `stories.js` | Every shot of the three stories |
| `puppets.js` | The paper people and their faces |
| `captions.js` | The paper strips with the words, and the badge |
| `film.js` | The camera and the light |
| `music.py` | The music and the table sounds. All our own |

The idea of a two-choice story with a countdown comes from @d1lemm0 on Instagram. The art, the music and the stories are ours.
