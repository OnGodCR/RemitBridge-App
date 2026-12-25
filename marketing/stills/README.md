# Carousels and still posts

`posts.mjs` is the list: one calendar ID, then a photo and a few words per slide. `node marketing/stills/render.mjs [id]` draws them to
`out/<id>/`, 1080 by 1440. It needs Chrome and a Mac, because the letters are the Mac's Helvetica Neue.

There are two styles (D258). Pick by what the post is:

## Informational, for almost everything

The model is Wealthsimple's TLDR posts and The Financial Diet's lists, looked at on 2026-12-25. What they do, and what ours do:

- One plain paper background, the same on every inside slide. The first and the last are a strong color.
- The first slide says something that doesn't add up, then one line on what this is about.
- One point a slide: a short heading, then one or two full sentences, said the way Angad would say them.
- One picture that does the explaining. Six coins for a $6 fee, or the two rates next to each other. If it's only decoration, leave it out.
- A comparison is a plain table with thin lines. No boxes, badges or icons.
- The last slide is a short list worth saving, and one line about the app.
- Every slide with a figure has its source and date in small type at the top.

In `posts.mjs`, a slide has `art: [story, second]`, `title`, `body`, and `list`, `table` or `notes` if it needs them. The pictures are drawn by the video engine from
`../dilemmas/story301.js`, one second a slide, with paper people and props. Keep the art in the bottom half. Never put our logo on money: it looks like we charge the fee.

## News, for USDC, stablecoins and fintech

The look comes from @overtime's still posts, which Angad asked for on 2026-12-24 (D243). What they do:

- One full photo per slide, one thing in it, cropped close. No boxes, icons or drawings.
- One to six words, huge, all capitals, sitting on the bottom third. A one-word slide is best.
- A color rises from the bottom so the words read. Theirs is red or blue; ours is the brand green.
- The words that matter are in a second color. Theirs is yellow; ours is light green.
- A small logo top right, and a tiny credit top left. We put a figure's source there.
- The first slide makes you ask something, and the rest answer it one word at a time. Details go in the caption.

Take the idea, never their photos, logo or wording. No strangers' faces, no real dollar bills, no emojis. The last slide sends people to the app.
Photos stay out of git, like the story film's.

Songs: something trending that week from TikTok's Commercial Music Library or Meta's Sound Collection, never a chart song from the personal library (D245).

## The rest

Nothing past the example (`2026-12-26-3`) gets made until Angad says yes (D256). The list is in `../carousels.md`.

## Photos

From Unsplash, with Angad's yes on 2026-12-25. The license allows free use with no credit needed. They live in `photos/`, on this Mac only.
Each page is `https://unsplash.com/photos/` plus the ID, or the photographer's page where the ID wasn't kept.

| File | Photographer | ID |
| --- | --- | --- |
| `wallet.jpg` | @emkal | `K05Udh2LhFA` |
| `coins-hands.jpg` | @connorshoots | photo-1599461149326-2e9dd1113a02 |
| `rate-board.jpg` | @miracleday | `Sq9x7yg9wLY` |
| `column.jpg` | @chrishaun | `aZfc9j8AYEk` |
| `fruit.jpg` | @helloemilia | `QCSbDOsWfEw` |
