# For ChatGPT: you're doing the editing

Angad, December 28, 2026: "ChatGPT will take care of all the editing stuff, and Claude Duet is gonna take care of all of the posting on my computer." Claude Code has used 98% of its week, which resets January 2 at 1 am Pacific.

Repo: `/Users/vintibangkochar/Documents/GitHub/RemitBridge-App`, branch `main`. Start replies to him with "hi, angad".

## Read these first

1. `marketing/my-videos/README.md`: how his videos are cut (`cut.py`, then `effects.py`).
2. `marketing/hooks.md`, before you write any words people will read.
3. `marketing/dashboard/README.md`, the part "For Claude": how a finished video gets on his dashboard.
4. `marketing/my-videos/soft01.py` is the newest edit he approved. Copy how it's built.

## What he wants in an edit

- Whole words. Never cut before he finishes one, and put footage over every join.
- Mostly him talking, one plain white caption that sits still, hard cuts, real footage every few seconds. No AI-made footage, no bouncing words, no slow zooms.
- Never show him starting or stopping the camera.
- Full quality. His own footage first (`marketing/my-videos/work/broll-own/`, also in Drive under RemitBridge, 04 Videos, B-roll), stock after that.
- Sound effects with one build-up (`effects.py`). No song in the file: that gets added in each app when it's posted.
- The first frame has to make sense with the sound off, and say it's about sending money home.
- List and transcribe every clip he filmed before you cut. Four were missed once.
- No em dashes, and no "it's not X, it's Y".

## Job 1: three trial reels

These repost videos that are already up, with a new first line, and Instagram shows them to people who don't follow us. None of these is made yet. Trial 1 and 2 are up, and trial 3 is a draft on his iPhone.

Each one is the whole video, untouched, with a white card over the first 3 seconds. `marketing/my-videos/work/trial-text.py` draws the card from trials 1 and 2. Look at the frame first, so the card doesn't cover his eyes, the words already on screen at the top (about 170 to 390 down) or the caption (about 1395 down).

1. **trial-4**, from day one (`2026-12-25-2`, 1,250 views on Instagram, our best). The video is in Drive, 04 Videos.
   Card: "What's it called when you send money home?"
   Caption: "What does your family call it? The app is free, just look up RemitBridge. #remittance #sendingmoney #fintech"
2. **trial-5**, from day three (`2026-12-27-2`, 855 views). Video: https://drive.google.com/file/d/1irLSlCBPH-HMF_AhqcC0TO1ac4OEA5Db/view
   Card: "Sending money home has 4 costs. The ad tells you 1."
   Caption: "Which of the 4 have you paid? The app is free, just look up RemitBridge. #sendingmoney #exchangerate #fintech"
3. **trial-6**, from day four (`2026-12-28-2`, posted December 28, so check its views before you make it). File: `marketing/my-videos/work/day-04/day04-fx.mp4`
   Card: "You both send $200 home. One loses $3, one loses over $30."
   Caption: "What country do you send to? The app is free, just look up RemitBridge. #sendingmoney #remittance #exchangerate"

Angad hasn't seen these cards or captions. Put each version on his dashboard for his OK, laid out like `trial-1` and `trial-2` in `marketing/dashboard/posts.json`.

## Job 2: what he films next

- Day five, `2026-12-29-2`, for 4 pm December 29.
- The software video, `2026-12-29-4`, for 7 pm December 29, then one of each every day.

Scripts are on the dashboard, and in `marketing/calendar/scripts.md` and `software.md`. Neither December 29 video had been cut when this was written.

## When a video is done

1. Watch a frame every second or two, and transcribe the finished file to check that no word got cut.
2. Put the video in Drive, 04 Videos, and add its link to the dashboard. Videos never go on the live site itself: that used up its storage on December 27.
3. He presses OK on the dashboard. Never ask him to approve a post in chat.
4. Tell Claude Duet the post's id, the file and the Drive link. You don't post anything.

## Watch out for

- The Mac had about 940 MB free on December 28. Check `df -h /` before a render, keep 1 GB free, and never run two renders at once. A full disk cuts files off.
- Commits are in Angad's name only, with no AI co-author line. Leave `graphify-out/`, `.claude/agents/` and `.claude/skills/` out of them.
- Claude Duet may be using the same folder. Stay on `main`, and only commit your own files.
