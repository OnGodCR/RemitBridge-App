# Angad's own videos

He films himself talking, drops the clips in Drive, and `cut.py` puts them together. The look (D273, 2026-12-26): mostly him talking, one plain white
caption that sits still, hard cuts, and a few still things on top (a photo, a number, the page he's talking about). No stop motion, no bouncing words, no slow zooms.

```
cd marketing/my-videos
uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 final
```

- One small file a video (`day01.py`, `catch.py`): which clips, from which second to which, the caption lines, and what goes on top.
- Clips go in `work/<name>/clips/`, with word times from `../dilemmas/words.py` next to them. `work/` never goes to GitHub, because it's his face.
- The phone's front camera films a mirror, so every shot is flipped back. Paper with writing on it reads backwards otherwise.
- The caption lines have to use up every word the clip's word list heard. `word~2` covers two heard words, `_` is a space.
- Afterwards: look at a frame every second or two, and transcribe the finished file to make sure no word got cut.
