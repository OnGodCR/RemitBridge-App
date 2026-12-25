# The posts dashboard

Every post from January to March 2027, plus what is already up: its picture, caption, script, links and numbers.

**Open it:** double-click `open.command`, or run this from the repo. It opens at http://127.0.0.1:8090 and only this Mac can see it.

```bash
python3 marketing/dashboard/dashboard.py
```

- **Posted:** what is up, with a link and the numbers for each platform.
- **Scheduled:** what isn't up yet, by week, and how far along it is.
- **Needs you:** what Angad has to film, by filming day. Each post lists what is needed and has a script to copy into a teleprompter.
- **Analytics:** every platform together, and where to connect them.

## For Claude

- `../calendar/plan.py` makes `../calendar/calendar.json`, the plan. What Angad says is in
  `../calendar/scripts.md` and `long.md`, what the AI voice says is in `voice.md`, and captions are in `captions.md`. Change those, never the JSON.
  Then run `python3 plan.py <website repo>/src/data/posts.js` there.
- `posts.json` is what happened: links, captions, how far along. `dashboard.py posted <id> <platform> <link>` after a post goes up, and
  `dashboard.py stage <id> filmed|ready|skipped|none`. Run `dashboard.py` with a wrong word to see every command.
- `data/` stays on this Mac: `numbers.json`, `media/<id>.mp4` for the player, `thumbs/<id>.jpg` for the picture. A post with no thumbnail
  shows a stand-in from `covers/` with its title on it. `thumbs/blog-<number>.jpg` are the website's own pictures.
- Tests: `python3 -m unittest marketing/dashboard/test_dashboard.py`. They use fake platforms and a throwaway folder.

## The numbers

`pull.py` asks each platform for them through its own free, official API, twice a day while the dashboard is open, or with the Refresh button. It
can only read. Angad connects each platform once, under Analytics, where the steps are. Keys go into the Mac's Keychain under "RemitBridge
dashboard", and never into a file or the chat.

- **YouTube:** an API key. Views, likes, comments, subscribers.
- **Instagram:** a token from the RemitBridge Meta app. No review is needed for our own account. It lasts 60 days and renews itself.
- **Facebook:** a Page token. It has no end date when it comes from an extended one.
- **TikTok:** a sandbox app, which needs no review. Not confirmed: TikTok's pages don't say outright that a sandbox can read video numbers. If
  it can't, the numbers come from TikTok Studio by hand, with `dashboard.py read tiktok`.

Not tried with real keys yet (2026-12-24). The four addresses answer, and refuse a wrong key as they should.
