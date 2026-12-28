# Adding a story

One story is two files: `storyN.js` (the pictures) and `musicN.py` (the tune). Don't change any other file. If a shared
helper seems wrong, say so instead of editing it, because every story uses it.

## The look

Paper people on a table, moved by hand twelve times a second, filmed from above. It has to look handmade. Angad's words:
"i dont want you to go for the generic AI style". So: paper, tape, coins, pen, cloth. No glow, no gradients, no floating
UI cards, no emoji, no printed receipts, no price tags on strings, no chart bars, no real banknotes (use `X.bill`). Keep to the colours in `C`
(greens, gold, cream), plus the one dark red `#a83c2e` for something that matters. No provider names or logos.

- Something new to look at every 1 to 4 seconds: a new shot, or a prop landing on the word that names it. Cut on the word.
- The first second must already show the story, with the hook readable. No fade in, no logo. Look at the very first frame with the sound off: somebody should see what's going on and
  why it's strange. Put the strangest moment of the story there and explain it after (`../hooks.md`, part 16). Keep the look the same from story to story, and only as long as the story needs.
- Act the joke. When the narrator says something dry, the picture is where the joke is.
- Faces do the work: a look sideways, brows up, a held pause. Change the face when the feeling changes.
- Show the thing the narrator names, on that word (`w(i)`), and make it big enough for a phone.

## Where things go

The picture is about 9 wide and 16 tall: x from -4.5 to 4.5, y from -8 to 8, z toward the camera (up to about 2.5).

- The badge covers y 5.5 to 6.1, up to 2 either side. Words from the narrator sit on a strip at about y -2.4 to -3.7. Keep faces and
  anything you want read out of both. On the A or B page the strip drops to about y -4.5.
- TikTok's own buttons cover the right edge below the middle and the bottom fifth. Nothing important there.
- A person at (0, -1.35) and size 1.4 fills the middle. The head is about 1.6 above the shoulders, times the size.
- The table starts around y -4 and hides everything lower. Props held up belong between y -1.5 and 4.8.
- `tag(text, size)`: with 10 letters, size 0.8 is about 4.5 wide. Check that nothing runs off the sides.

## `storyN.js`

```js
export function tell(k) {
  const { C, w, e, shot, US, INDIA, talk, inHand, phoneBack, tag, ding, big, pick, END, EAR, CHEST, SHRUG } = k;
  shot(0, w(8), (s) => {               // from the start until word 8 is said
    US(s);                              // his room: US(s, true) is night. INDIA(s) is the house back home
    s.who('you', 0, -1.35, 1.4, 0.2,    // name in WHO, x, y, size, z
      [[0, { ...EAR, mouth: 'smile' }], [w(4), { lx: 0.8, wide: 0.5 }]],   // when, what changes
      talk(5, 7), inHand(1, phoneBack(), 0.1));                             // mouth moves on words 5 to 7; holds a phone
    s.pop(tag('$800', 1.1, C.gold), w(3), { x: -2, y: 4, z: 1 });           // lands on the table at word 3
    s.put(thing, [[w(5), { x: 8, y: 1, z: 1 }], [w(5) + 0.35, { x: 2 }]]);  // slides in
    ding(w(5), 'slide');
  });
  big('A', w(20), w(21));               // the letter, full screen, only while it is being said
  pick(w(60), ['SEND', 'IT NOW'], ['WAIT'], END + 1);   // the last page, with the 3-2-1
  return { pickAt: w(60) };
}
```

- Shots must cover the whole time with no gaps: each starts where the last ends, the last one goes to `END + 1`.
- `w(i)` is when word i starts, `e(i)` when it ends. Word numbers are in `work/words.txt`.
  They run through the whole recording, so a story in the middle doesn't start at 0. Count from its own first word with `const N0 = cue.words[0][3], w = (i) => k.w(i + N0)`, the
  same for `e`, `talk` and `word(i)` in the music. `story12.js` does it.
- `pick` always draws A and B. For true or false, copy the signs from `story13.js`.
- Pose: `lx ly` where the eyes look (-1 to 1), `wide`, `shut`, `tiltB` (brows: 1 angry, -1 worried), `lift` (brows up), `mouth`
  (flat, smile, sad, o, grin, side), `tilt nod breath shrug`, and arms in degrees out from hanging: `ls le` (left shoulder,
  elbow), `rs re` (right). `EAR` is a phone at the right ear, `CHEST` is arms folded in, `SHRUG` is a shrug.
- `s.still(thing, x, y, z, turn, size)` puts something down and leaves it. `s.zoomAt = [time, { x, y, zoom }]` moves the camera once.
- Sounds for `ding`: whoosh, thump, slide, flip, tear, buzz, bell, clink. Every move also makes its own small sound.
- `tell` may also return `badge`, `note` (small print: `[[from, to, 'text']]`) and `quiet` (times with no caption strip, `[[from, to]]`).
- Everything in `X` (`../story-video/things.js`) is ready to use: bill, phone, label, needle, pine, chai, marigold, envelope,
  backpack, headphones, pencil, calculator, airplane, umbrella, wave, house, key, pillBottle, paperPage, block, scissors, plate, bowl,
  roti, rice, pickle, clay (check what each takes). Build new props from `rect`, `disc`, `oval`, `poly`, `cut`, `letters`, `print`.
- Small text on paper: `print(w, h, (g) => T(g, 'text', x, y, size))`, or `X.pen(g, 'text', x, y, size)` for handwriting.
- An `I` next to an `M` ("HIM") runs together too.
- A garland on someone's photo means they have died. Don't hang one on a living person's picture.
- `s.who` starts from arms down at every cut. Date the first pose before the shot starts if it should already be held.
- A `W` or `M` cut small in paper can close up. Look at every big word, and pick another word if a letter isn't clear.

Stories 1 to 3 in `stories.js` are the examples. Read them first and match how busy they are.

## `musicN.py`

About five to ten lines, run in the middle of `music.py`, which has the instruments. Look at `if n == 1:` there. `word(i)` is
when a word starts. `music.py` sets the level from the whole track, so turning the talking parts down turns the countdown up:
lower the countdown as well (`mus[int(count*SR):] *= .5`), and check that it isn't louder than the voice was. Start light, build, stop dead at the turn, tick through the countdown with `countdown('Am')`.

## Silent shorts and picture posts

A story with no voice exports its own times beside `tell`: `export const cue = { words: [], count, end, dur }` (story101.js, story102.js).
It needs no `work/cues.json` entry and no voice file, and `music.py` turns the music up. `ending(k, t0)` from `short.js` is its last three
seconds, with the store badges, so it doesn't take the voiced videos' outro. Then `./still.sh N events` and `./full.sh N out.mp4` as usual.

Picture posts are a story with one picture a second (story201.js). `./pictures.sh N <folder> <how many>` cuts each to 1080x1350, so keep
everything between y -5.2 and 5.2, less for things close to the camera. Put titles at z -0.45 or their shadow lands on the next line.

## Looking at it

`./still.sh N work/sN 10 2.4 17` makes pictures at those seconds (quality 10 is enough). `./still.sh N events` makes the music and prints any error in
`musicN.py`. Always use this script, never `node render.mjs`
directly: it makes the stories take turns, because the Mac has 8 GB of memory. Then `./sheet.sh work/sN work/sheetN.jpg 6` puts the
folder on one page. Use a new folder each round
(work/sNb, work/sNc). Look at a moment in every shot, about 0.6 seconds after things land.
