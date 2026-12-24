# The RemitBridge story film

A two-minute cut-paper film, made the way stop motion is: one table, one lamp, twelve poses a second. Everything is
modeled and moved in code. No image or video generator is used; the app screens are real.

| File | What it is |
|---|---|
| `script.md` | The first-person script, for Angad to record |
| `script-third-person.md` | The narrated version, made first |
| `narration.mp3` (not in git) | The narrator's take, from ElevenLabs |
| `narration.py`, `words.json` | Adds breaths between scenes and writes when each word is said to `cues.js` |
| `paper.js` | Paper, coins, thread, and how things are moved by hand |
| `things.js` | Every object |
| `scenes.js` | The story, timed to the words |
| `film.js` | Camera and light |
| `soundtrack.py` | The music and table sounds, made with numpy, timed to `work/events.json` |
| `render.mjs` | Stills, a live preview, or the film |

To rebuild (needs Google Chrome, ffmpeg, `npm install` at the repo root and in `../intro-video`, which holds three.js):

```bash
uv run --no-project --python 3.12 --with numpy python narration.py
node render.mjs events work/events.json
uv run --no-project --python 3.12 --with numpy --with scipy python soundtrack.py work/events.json work/soundtrack.wav
bash film.sh RemitBridge-story-narrated.mp4   # delete work/pieces first if a scene changed
```

For the first-person version, put Angad's recording in place of `narration.mp3`, get its word times into `words.json`
(start, end, word), then move the times in `scenes.js` to match.
