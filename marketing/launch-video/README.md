# The Product Hunt launch video

20 seconds, 1920 by 1080, made from code. A draft from 2026-12-31: nobody has approved it, and it isn't on Product Hunt or YouTube.

```
cd marketing/launch-video
python3 soundtrack.py /tmp/sound.wav
node render.mjs stills /tmp/stills 1.5 6 8 16 19      # a few frames to look at
node render.mjs video /tmp/launch.mp4 /tmp/sound.wav  # about a minute
```

`index.html` is the pictures, `film.js` the timing (open `index.html` through a local server to watch it live, without sound), `soundtrack.py` the music, made from scratch.

## What it says

1. 0 to 7: "The fee said $1.99." "It really cost $15.98." Lost in the rate, $11.15. Charged at pickup, $2.83.
2. 7 to 9: "Sending money home? Check first."
3. 9 to 13.5: "Pick a country. Type an amount." "See what your family gets." Ranked by how much actually arrives.
4. 13.5 to 16.5: "Already sent it? Scan the receipt." Your details are covered on your phone.
5. 16.5 to 20: "Get more money home." Free. No ads. No company pays us. Both store badges and app.remitbridgelabs.org.

## Where the numbers come from

The receipt is made up (`site/review/sample-receipt.jpg`, shortened), and says so on screen. The market rate is Frankfurter's for June 26, 2026: 17.5156. `receiptCost` in `packages/receipt` gives $15.98, the same as the blog post about scanning a receipt. The black boxes are the words `detectPii` covers.

**No company's name or price is in it**, because Wise's permission doesn't cover pages outside the app yet. So the third part stops before the list of prices, and Remmy comes up in its place.

## The app's screens

`shots/` is the real app, run in a browser. To film them again: put `film-screen.tsx.txt` at `mobile/src/app/film.tsx` (the receipt's result, which a browser can't reach because it can't scan), add a `mobile/src/components/pager-tabs.web.tsx` that exports an empty `PagerTabs`, and set `EXPO_PUBLIC_SUPABASE_URL=http://localhost:9999` with any key in `mobile/.env.local`. Start `npx expo start --web --port 8088`, run `capture.cjs`, crop, and delete those three files. Never commit them.
