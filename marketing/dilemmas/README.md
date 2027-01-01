# "What would you do?" videos

Upright A or B stories about family and money, 53 to 63 seconds each with the outro, made of cut paper like the story film
(`../story-video`). The scripts, and how they should sound, are in `scripts.md`. Angad likes the first three (2026-12-24).
Stories 4 to 8 were made the same evening. All eight are in his "RemitBridge Final Videos" Drive folder. None are posted yet.

| Story | Length | Choice |
|---|---|---|
| 1. Dad says stop sending | 53 s | Keep sending it, or call him back |
| 2. Zero fees or five dollars | 57 s | Zero fees, or a $5 fee. This one has an answer |
| 3. The wedding money | 47 s | Send the money, or keep it and show up |
| 4. Send now or wait | 55 s | Send it today at a bad rate, or hold off |
| 5. Your brother's new bike | 48 s | Tell your parents, or cover it up |
| 6. Carry the cash | 48 s | Hand a friend the $1,000, or pay to send it |
| 7. They think you're rich | 49 s | Tell them, or keep it up |
| 8. The first-time deal | 53 s | The big first-time rate, or the boring one. This one has an answer |

December 27, 29, 30 and 31 (made December 26). These are shorter, and each has its own ending in place of the usual one:

| Story | Length with ending | What it is | Ending |
|---|---|---|---|
| 10. Did you eat? | 39 s | What she's really asking | 99, the usual one |
| 11. Remittance | 31 s | The word, unfolded like a form | 97, the glossary in the app |
| 12. $0 fee or $3.99 fee? | 45 s | A guess. It's B | 96, Compare. Its numbers are story 12's, so change them before using it again |
| 13. No fee means it's free | 32 s | True or false. It's false | 95, TrueCost finds $10 in the rate |

January 2, 3, 5, 6 and 7 (finished December 26):

| Story | Length with ending | What it is | Ending |
|---|---|---|---|
| 14. You have ten minutes | 33 s | A scam's rush, and calling your bank | 98, the scam check |
| 15. Is the rate good today? | 26 s | What Dad is really saying | 99, the usual one |
| 16. Mid-market rate | 33 s | The word, as two people haggling | 97, the glossary |
| 17. A $5 fee on $50 | 27 s | A guess. It's 10% | 99, because 96 shows story 12's numbers |
| 18. Every company uses the same rate | 33 s | True or false. It's false | 95, TrueCost |
| 19. A new friend who needs money | 40 s | Weeks of good mornings, then the one text that matters. Tell somebody you trust | 98, the scam check |
| 20. We don't need anything | 32 s | Three levels of Mom saying it, and the cousin who tells you everything | 99 |
| 21. Exchange-rate markup | 31 s | The word is the piece cut out of Mom's money | 97, the word list |
| 22. Which took more, the fee or the rate? | 35 s | A guess. Two birds, and the rate took $8.91 of $297 | 99, because 96 shows story 12's numbers |
| 23. "Sent" means they can spend it | 27 s | True or false. It's false: the money is an envelope waiting at a bank | 99 |
| 24. The wrong number text | 37 s | "Hey, is this Jenny?", sent to thousands, as golf balls hit at a whole street | 98, the scam check |
| 25. Your cousin bought a house | 26 s | A four-second call, one chair, and Mom bragging back forty times | 99 |

January 31, February 7, 14 and 21 (finished December 31, drawn in the cloud). Angad asked for more like "Did you eat?", the one people watched most:

| Story | Length with ending | What it is | Ending |
|---|---|---|---|
| 38. I saved the money you sent | 38 s | An extra Saturday of work, asleep in Mom's drawer | 99 |
| 45. Don't tell your father | 43 s | Four secrets, all kept from the one person who's behind the door | 99 |
| 52. Did it arrive? | 43 s | Every text is a paper plane, and her house is full of them. Then one picture of a mango | 99 |
| 59. When are you coming home? | 45 s | She has kept every "soon" you ever said, and your room | 99 |

Story 12's rates (90 and 93) and ending 95's (19 and 20) are made up, and it says so on screen. 200 x 90 is 18,000; 196.01 x 93 is 18,229.

The rates in story 2 are examples, and it says so on screen: $500 at 93 rupees is 46,500; $495 at 95 is 47,025.
Story 8's are too: $500 a month for a year at 97 once and 91 after is 549,000; at 94 every time it is 564,000.

## Making them

Needs Google Chrome, ffmpeg and `npm install` in `../intro-video` (three.js). Everything made goes in `work/`, which stays out of git.

1. The narrator's takes go in `work/take1.mp3`, `work/take2.mp3` and `work/take4.mp3` (stories 4 to 8); `words.py` finds when each word is said.
2. `voice.py` picks the better take of each story and writes the voice and `cues.js`.
3. `STORY=1 node render.mjs events work/ev1.json`, then
   `uv run --no-project --python 3.12 --with numpy --with scipy python music.py 1`.
4. `STORY=1 Q=32 node render.mjs video work/silent1.mp4 -`, then `./finish.sh 1 work/story1.mp4`

For stories 4 and up, `./still.sh 4 events` does step 3 and `./full.sh 4 work/story4.mp4` does step 4. Both wait their turn, so no
more than two stories draw at once. To add a story, read `ADDING-A-STORY.md`.

**Without the Mac:** `render.mjs` also runs on a Linux machine with no graphics card. Install three.js in `../intro-video`, unpack the
`opentype.js` 1.3.4 npm package, and set `PW` to the Playwright folder and `OPENTYPE` to that package's `opentype.module.js`. Draw 5 seconds
at a time (`STORY=38 Q=12 node render.mjs video piece.mp4 - 0 5`) and join the pieces with ffmpeg's concat, so a stopped run
loses only one piece. A 30-second story takes about 40 minutes, and three pieces can draw at once on four processor cores without slowing down. The Mac's handwriting font isn't there, so `X.pen`, `X.label` and `tag()` come out wrong:
use the cut-out letters, as stories 38, 45, 52 and 59 do.

`story99.js` is the RemitBridge outro, made like a story (`./still.sh 99 events`, then `./full.sh 99 work/story99.mp4`). `./join.sh 1 2 3`
puts it on finished stories, in `work/final`. `./outro.sh in.mp4 all out.mp4` puts it on any other upright video. It shows no prices.

**Music, from story 38 on (D333):** write the tune with `song()`, one call from the first word to the last, or two with a gap where the sad part is.
`music.py` then holds it 14 dB under the voice (`UNDER`) without dipping, and prints the level for every second. `fill()` adds a run that fits the beat
and the chord. `resound.py 38 old.mp4 new.mp4` puts a new tune under a finished video without touching the picture, and evens out the ending's music too.
Use it on every new video after `join.sh`, because `finish.sh` and the ending still move the music up and down.

`finish.sh 1 out.mp4` joins the picture and the sound, and `patch.sh 1 134 end` redraws only one shot (between two word numbers).
`STORY=1 node render.mjs stills <folder> 10 2.4 17` makes still pictures at those seconds, and `sheet.sh` puts a folder of them on one page.

| File | What it holds |
|---|---|
| `stories.js` | The rooms, the props, and every shot of stories 1 to 3 |
| `story4.js` to `story13.js` | One story each |
| `story95.js` to `story99.js` | The endings |
| `music4.py` to `music13.py`, `music95.py` to `music99.py` | The tune for each of those |
| `puppets.js` | The paper people and their faces |
| `captions.js` | The paper strips with the words, and the badge |
| `film.js` | The camera and the light |
| `music.py` | The music and the table sounds. All our own |
| `resound.py` | A new tune under a finished video, with the picture copied as it is |

The idea of a two-choice story with a countdown comes from @d1lemm0 on Instagram. The art, the music and the stories are ours.
