# Vertical clips from the CAC video

Six 1080x1920 clips for TikTok and YouTube Shorts, cut from Angad's Congressional App Challenge
video. Speech runs at 80 to 87% of the original speed, with a third of a second of silence added
after each sentence. The graphics are redrawn for a tall screen.

- `plan.py`: which parts each clip uses, the speed, the pauses and the captions (from `words.json`).
- `scenes.js`, `page.html`: the graphics, with times from the original video.
- `shot.mjs`: draws them in Chrome (uses `playwright-core` from `../intro-video`).
- `comp.py`: puts the video, graphics and slowed sound together.

The CAC video is read from `~/Downloads/RemitBridge`; everything made here goes to `work/`, which git ignores.

```bash
ffmpeg -i "$HOME/Downloads/RemitBridge/RemitBridge CAC v11 1440p (upload this).mp4" -ac 1 -ar 16000 work/cac16.wav
uv run --no-project --python 3.12 --with pillow --with numpy python plan.py
node shot.mjs 0,1,2,3,4,5
uv run --no-project --python 3.12 --with numpy --with opencv-python-headless python comp.py 0
```
