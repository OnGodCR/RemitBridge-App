# Vertical clips from the CAC video

Six 1080x1920 clips for TikTok and YouTube Shorts, cut from Angad's Congressional App Challenge
video. Clips 1 to 5 run at 87 to 90% of the original speed, with 0.24 s of silence added after each
sentence. Clip 6 runs at 87% with 0.32 s. The graphics are redrawn for a tall screen. Each clip opens
with a short animation that leads into it, and has one line of text over the whole video. Keep the top
250 px empty: TikTok's own bar covers about y 120 to 245.

- `plan.py`: which parts each clip uses, the speed, the pauses and the captions (from `words.json`).
- `scenes.js`, `page.html`: the graphics, with times from the original video.
- `shot.mjs`: draws them in Chrome (uses `playwright-core` from `../intro-video`).
- `comp.py`: puts the video, graphics and slowed sound together. Writes `work/outN.mp4`.
- `intro.js`, `intro.html`: the opening, in 3D with the trailer's cast from `../intro-video`. A coin
  breaks dark glass, Remmy lands and puts on the sunglasses, and the camera goes through a lens into
  the clip. The times of the hit, the sunglasses, the dive and the end are at the top of `intro.js`.
- `intro.mjs`: renders the opening for one clip into `work/iN`, and the text over the video. The text
  for each clip is in `HOOK`. The clip starts 0.34 s before the opening ends (`LEAD`). Add times such
  as `0,1.2,2` after the clip number to render only those stills.
- `intro.py`: the opening's sound, made with the trailer's instruments. Same times as `intro.js`.
- `join.py`: puts the opening, its sound and the text on the clip. Writes `work/finalN.mp4`.

Clip numbers in the commands run from 0 to 5. The CAC video is read from `~/Downloads/RemitBridge`: always the cleaned copy, because the original shows Angad's email and his WhatsApp contacts; everything made here goes to `work/`, which git ignores.

```bash
ffmpeg -i "$HOME/Downloads/RemitBridge/RemitBridge full CAC video (upload this).mp4" -ac 1 -ar 16000 work/cac16.wav
uv run --no-project --python 3.12 --with pillow --with numpy python plan.py
node shot.mjs 0,1,2,3,4,5
uv run --no-project --python 3.12 --with numpy --with opencv-python-headless python comp.py 5
node intro.mjs 5
uv run --no-project --python 3.12 --with numpy python intro.py
uv run --no-project --python 3.12 --with numpy --with opencv-python-headless python join.py 5
```
