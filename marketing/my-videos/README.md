# Angad's own videos

He films himself talking, drops the clips in Drive, and `cut.py` puts them together. The look (D273, 2026-12-26): mostly him talking, one plain white caption that
sits still, hard cuts, and real stock video or photos over him every few seconds. No stop motion, no bouncing words, no slow zooms, and never AI-made footage.

```
cd marketing/my-videos
uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 plan
uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 listen
uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 final
```

- `plan` prints when each line and each piece of footage lands. `listen` makes only the sound, to check the joins before drawing anything.
- One small file a video (`day01.py`, `day02.py`, `catch.py`): which clips, from which second to which, the caption lines, and what goes on top.
- **Whole words.** Whisper's end times come early, so look at the sound itself to find where a last word fades out. When he runs straight into the next word, `hush` adds a breath of the room's own quiet after it, with footage on top of his face.
- **Full quality.** His phone's picture goes through once: no denoising, no zoom past 1.14, and a high bitrate.
- Clips go in `work/<name>/clips/`, with word times from `../dilemmas/words.py` next to them, and stock footage in `work/broll/` with `credits.json`. `work/` never goes to GitHub.
- **His own b-roll** is in Drive under RemitBridge, 04 Videos, B-roll, with copies in `work/broll-own/`. Each name starts with its number on the "B-roll to film" list, so look there before any stock footage. In clip 2 the last second or two swings away to the window, and in clip 6 he turns to face the camera at the end.
- **The app on screen:** `appfilm.mjs` films the real app in dark mode, with live prices and nobody's name, picking a country and typing an amount. Darken the bottom third before using it, so the caption can be read.
- Stock footage: no logos, no dollar bills, and nobody's face you could recognize.
- The phone's front camera films a mirror, so every shot is flipped back. Paper with writing on it reads backwards otherwise.
- `hide` blurs a spot in a take, for the family photo behind him.
- The caption lines have to use up every word the clip's word list heard. `word~2` covers two heard words, `_` is a space.
- Afterwards: look at a frame every second or two, and transcribe the finished file to make sure no word got cut.

## Sound effects (D296)

After the cut, `uv run --no-project --python 3.12 --with numpy python -B effects.py <day>` adds the sounds and writes `<day>-fx.mp4`, which is the one that goes on the dashboard. `SOUNDS` in the day's file says where the build-up lands. Transcribe the result before showing it to Angad.

`MUSIC = 'warm'` or `'curious'` in the day's file puts one of our own instrumentals under his voice (`music.py`, D297). Leave it out unless Angad asks: he had it removed from day four (D301).
