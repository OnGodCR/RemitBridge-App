# The RemitBridge story film

A two-minute cut-paper film, made the way stop motion is: one table, one lamp, twelve poses a second. Everything is
modeled and moved in code. No image or video generator is used; the app screens are real. It copies how stop motion goes
wrong too: things land crooked, the lamp flickers, and the camera gets bumped (D220).

| File | What it is |
|---|---|
| `script.md` | The first-person script, for Angad to record |
| `script-third-person.md` | The narrated version, made first |
| `narration.mp3` (not in git) | The narrator's take, from ElevenLabs |
| `narration-fix.mp3` (not in git), `words-fix.json` | A second take, for the two sentences Angad changed |
| `narration.py`, `words.json` | Adds breaths between scenes, puts in the changed sentences, and writes when each word is said to `cues.js` |
| `paper.js` | Paper, coins, thread, and how things are moved by hand |
| `things.js` | Every object |
| `scenes.js` | The story, timed to the words |
| `film.js` | Camera and light |
| `soundtrack.py` | The music and table sounds, made with numpy, timed to `work/events.json` |
| `thumb.js` | The YouTube thumbnail: `THUMB=1 node render.mjs stills <dir> 90 0` |
| `render.mjs`, `film.sh` | Stills, a live preview, or the film |
| `photo-list.md` | Which photos the film needs, and where they come from |
| `photos/` (not in git) | Real photos. Angad and his grandparents are paper cutouts in `photos/cut/`, and `photos/india.jpg` fills the instant photo |
| `people.swift`, `people.py` | Cut people out one by one and give them a trimmed paper edge |
| `cutout.swift`, `cutthin.py` | Cut the object out of a photo; the second is for thin or see-through things |

To rebuild (needs Google Chrome, ffmpeg, `npm install` at the repo root and in `../intro-video`, which holds three.js):

```bash
uv run --no-project --python 3.12 --with numpy python narration.py
node render.mjs events work/events.json
uv run --no-project --python 3.12 --with numpy --with scipy python soundtrack.py work/events.json work/soundtrack.wav
bash film.sh RemitBridge-story-narrated.mp4   # delete work/pieces first if a scene changed
```

For the first-person version, put Angad's recording in place of `narration.mp3`, get its word times into `words.json`
(start, end, word), then move the times in `scenes.js` to match.
