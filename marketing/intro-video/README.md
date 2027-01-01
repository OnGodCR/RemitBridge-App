# The app's trailer

50 seconds, 1920x1080 at 60 frames a second, music and no speech. It is `site/video/trailer.mp4`,
and a 720p copy is in RemitTok (`site/videos/trailer.mp4`).

## When the app's look changes

1. Run `uv run --with pillow python screens.py`. It makes the three screens in `img/` from the
   website's. No company's name or price may show (D350): see the top of that file.
2. If a card moved, measure it again: `makeLift` in `sets.js` takes its x, y, width and height in
   `img/` pixels. The lab's trailer has its own copy of the Compare one (`film/sets.js` there).
3. Draw the scenes with the app in them, and put them into the current film as below.

## Drawing it

Needs Google Chrome, ffmpeg and playwright-core (`NODE_PATH` can point at any copy of it). From this folder:

    npm ci
    mkdir -p stills && node render.mjs stills stills 0.3 32.5 36.5 40.5

On a Mac, `node render.mjs video out.mp4 soundtrack.wav` draws the whole film. Without a graphics card
a frame takes about 15 seconds, so draw only what changed, four at a time, and join it to the rest:

    for n in 0 1 2 3; do node render.mjs frames frames 0.7 29.2 41.95 $n 4 & done; wait
    python3 patch.py ../../site/video/trailer.mp4 frames 60 out.mp4

`patch.py` keeps the sound and every other frame of the film it is given.
