# Carousels and still posts

`posts.mjs` and every file in `posts/` are the list (January on is in `posts/`, one ID in one file only): one calendar ID, then a photo and a few words per slide. `node marketing/stills/render.mjs [id]` draws them to
`out/<id>/`, 1080 by 1350, which Instagram, Facebook and TikTok all show whole (D272). Don't change it. It needs Chrome and a Mac, because the letters are the Mac's Helvetica Neue.
`sheet.sh <id>` then puts every slide on one page, `out/<id>.jpg`, to look over.

There are two styles (D258). Pick by what the post is:

## Informational, for almost everything

The model is Wealthsimple's TLDR posts and The Financial Diet's lists, looked at on 2026-12-25. What they do, and what ours do:

- Every slide is one big sentence, one small sentence and one picture. Nothing else: no table, list, label or source line. Angad cut the first try down because it
  had "too much going on" (2026-12-25).
- Five slides is enough. The big sentence fits on two lines.
- It sounds like Angad talking to a friend: "Okay so", "like", "super normal stuff", a small sentence that runs on a little. His note on the first words was
  "a little too clauded", which meant neat, clipped facts ("It's called a remittance."). Read it out loud before drawing it.
- One plain paper background, the same on every inside slide. The first and the last are a strong color.
- The first slide says something that doesn't add up. Its words stay 120 in from both sides, because Facebook crops the first slide to 900 wide in the feed.
- The picture does the explaining. Six gold coins for a $6 fee, then four red ones on top for the exchange rate.
- The source and its date go in the caption, because they're no longer on the slides.

In `posts.mjs`, a slide has `art: [story, second]`, `title` and `body`. The pictures are drawn by the video engine from `../dilemmas/story300.js` and `story301.js`,
one second a slide. Keep the art in the bottom half. Never put our logo on money: it looks like we charge the fee.

## News, for USDC, stablecoins and fintech

The look comes from @overtime's still posts, which Angad asked for on 2026-12-24 (D243). What they do:

- One full photo per slide, one thing in it, cropped close. No boxes, icons or drawings.
- One to six words, huge, all capitals, sitting on the bottom third. A one-word slide is best.
- A color rises from the bottom so the words read. Theirs is red or blue; ours is the brand green.
- The words that matter are in a second color. Theirs is yellow; ours is light green.
- A small logo top right, and a tiny credit top left. We put a figure's source there.
- The first slide makes you ask something, and the rest answer it one word at a time. Details go in the caption.

Take the idea, never their photos, logo or wording. No strangers' faces, no real dollar bills, no emojis. The last slide sends people to the app: `badges: true` puts the two store badges and "Link in bio" in place of the small sentence. A carousel about a blog post gets one more slide right before that, drawn by itself: the post's cover (from the website repo next door), its title and
`app.remitbridgelabs.org/blog/<number>`, which `site/vercel.json` sends to the post. Carousels that aren't about a blog post don't get it (D269).
Photos stay out of git, like the story film's.

Songs: something trending that week from TikTok's Commercial Music Library or Meta's Sound Collection, never a chart song from the personal library (D245).

## The rest

A carousel about a blog post has an opening slide and then one slide for each section of the post, in the same order (Angad, December 25). Sub-headings and sources don't get their own.

December is made (D273). The list is in `../carousels.md`.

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

Frames of the stock footage in `../my-videos/work/broll`, free to use with no credit needed:

| File | From |
| --- | --- |
| `phone-hand.jpg` | Mixkit 4915 |
| `wing.jpg` | Mixkit 2684 |
| `calculator.jpg` | Mixkit 4533 |
| `hands.jpg` | Shopify Photos, Burst by Shopify |
| `doors.jpg` | Marcelo Colmenero, Burst by Shopify |
