# The posts dashboard

Every post from December 25, 2026 to March 26, 2027, plus what is already up: its picture, caption, script, links and numbers.

**Open it:** https://remitbridge-posts.vercel.app, on any computer or phone. It is private: Vercel asks Angad to sign in with his own Vercel
account first. `open.command` opens the same address.

Five places (Angad, 2026-12-26: "there's a lot of tabs right now"). Don't add a sixth: a new page goes inside one of these. On a phone they sit at the bottom.

- **Home:** everything waiting for his OK: today and the next two days, then posts made early. A post whose day passed stays at the top. **To answer** is the other half (D347):
  posts on Reddit and other sites where somebody needs help sending money, each with a draft he can rewrite, copy and take to the post. He posts every reply himself. The best three also show under today.
- **Calendar:** a month, a week and a day view, laid out like Google Calendar. Red needs him, yellow is approved and waiting for its time, green is
  up, and gray is still Claude's to make. Each color has its own small sign too. Search looks through every post. A post that isn't
  made shows its blog post's own picture, or a plain drawing of what kind of post it is: never a pretend thumbnail.
- **Scripts:** what to film, by filming day, plus the 87 software videos and what he has filmed. **He can rewrite any script he records** ("Edit it"), and
  go back to Claude's version. A half-written one stays in his browser until he saves or cancels.
- **Analytics:** Overall (every impact number on one page, with text to paste into applications, D277), Social, Website (both websites, D275), App (downloads from both stores, D279, and the Apple ads, D317) and Posts (every post that is up).
  Each opens with one plain sentence, and the rest folds away. Keep it that way: he wants to get it at a glance.
- **Claude:** Docs is every Google Doc Claude has written for Angad (`docs.json`), Jobs is the jobs Claude does over and over, with when each was last done (`jobs.json`), so he can
  see it's happening (D265).
- **The song on each post** is under the approve box: `picks` in `music.json`, one per day in turn, and `booked` for posts scheduled without one. AI videos have our own tune in them.
- **Music:** the songs for the videos he talks in, with how to add one (`music.json`, D305), and Trending, the 30 to 50 for carousels (`songs.json`). Asked for on December 28, 2026.

Links to the old tabs still work.

**Nothing goes up without Angad's OK on that post.** His OK covers the version he saw. If the video, caption, title or date changes, it asks again.

## For Claude

- **Before posting anything:** bring his marks down (`live`, below), then run `dashboard.py ok <id>`. If it fails, don't post. After posting, run
  `dashboard.py posted <id> <platform> <link>`, which refuses a post he hasn't approved. If he said
  yes to that exact post in the chat instead of pressing the button, add `himself` at the end.
  Then run `feed.py`, which puts the video in RemitTok, in the app and on the website (D246). `feed.py learn <id>` shows it in Learn too.
- **The REMIT reply (D299):** one message for every post, with the app and the website. Leave it alone when a post goes up. If Angad wants other words, change `DM` in
  `../calendar/replies.py` and Meta Business Suite, Inbox, Automations, "REMIT sends the links". Its box doesn't take Cmd+A or typed line breaks: select it
  with a script, press Backspace, then type a line, press Return, type the next. Reload the page to see that it saved.
- **Captions:** two sentences and the hashtags, never more (D267). `captions.md` holds the first one, and the plan adds the second. On TikTok use the
  one marked `elsewhere`, because nobody gets a DM there.
- **YouTube:** only the title from `calendar/youtube.md` (D268, D304): one short line with no period, then two hashtags, no link, and an empty description. An OK doesn't cover the title,
  so if one changes after he approves the post, tell him.
- **Every post goes up from RemitBridge, on every platform** (Angad, 2026-12-28, D309). A video with him in it gets angad.buildz as a full collaborator on Instagram, YouTube and TikTok, never on Facebook. He does the TikTok ones himself, because only the phone app can add a collaborator, and only before posting.
- **The software videos** (the fourth post, D303) follow the same rule, Facebook and the REMIT caption included. They stay out of RemitTok, which is about sending money.
- **Songs:** a scheduled task in the Claude app, `refresh-song-list`, redoes `songs.json` on the 1st and 15th.
- **What the numbers say:** `dashboard.py insights` prints the usual views on each platform, how each time of day, weekday and kind of post does
  next to that, and when every post went up. Run `live` first, so the numbers are today's. It names a winner only once five posts share a time.
- **When a post is finished or changed:** put the video at `data/media/<id>.mp4` and a picture at `data/thumbs/<id>.jpg` (for a carousel,
  `slides.py <id>` does every slide), run
  `dashboard.py made <id>`, commit, push, then `live`. It then asks for his OK.
  `made` stops if anything is the wrong size: slides are 1080 by 1350, short videos 1080 by 1920 (D272).
- **Made in the cloud, without the Mac:** put its picture in `new/<id>.jpg` and its time in `posts.json`, push, then copy the picture from `/new/<id>.jpg` into the store from the signed-in page.
- **`dashboard.py live '<share link>'`** sends new videos, pictures and numbers up and brings his approvals, change requests and "I filmed it"
  down. The link comes from the Vercel connector (`get_access_to_vercel_url`), lasts about a day, and lets anyone holding it in: never show it or save it.
- **Hearing from him:** nothing he does on the dashboard reaches Claude by itself. While a session is open, keep `dashboard.py watch '<share link>'`
  running in the background: it looks every ten minutes and stops with what he approved, wrote or edited. Then run `live`, act on it, and start
  `watch` again. With no session open, it waits in the store until the next `live`. The page tells him whether Claude has read it.
- **When he asks for something:** every post has a box for it, Home has one for anything else, and "Ask for a change" is on finished posts. Do it, then answer
  in a sentence or two with `dashboard.py reply '<share link>' <id> "..."`, which shows under his note (`all` for the one on Home). If he had rewritten that
  script himself, start from his words, and add `rewrote` once the new one is in the plan and live, or his older version keeps showing.
- **When he rewrites a script:** his words are used at once. `dashboard.py script <id>` prints them. Put them in `../calendar/scripts.md` or `software.md`
  and in the Google Doc, word for word, and rebuild the plan; once they match, the "You changed this" line goes away. Never write over his version.
- **Before writing any script, caption or carousel:** read `../hooks.md`, the master guide on how posts should open (D248).
- **The plan:** `../calendar/plan.py` makes `calendar.json` here. What Angad says is in `../calendar/scripts.md` and `software.md`, what the AI voice
  says is in `voice.md`, and captions are in `captions.md`. Change those, never the JSON, then run
  `python3 plan.py <website repo>/src/data/posts.js` in that folder.
- **A new Google Doc for Angad:** add it to `docs.json` (group, title, the ID from its link, date, one line about it) and push. Update the date and
  the line when a doc changes. List only docs Claude made: this repo is public, and his own papers stay out of it.
- `posts.json` is what happened: links, and when a post was made. Run `dashboard.py` with a wrong word to see every command.
- **To work on it:** `python3 marketing/dashboard/dashboard.py` runs a copy at http://127.0.0.1:8090 with its own marks in `data/`, which stays out
  of git. Approvals there don't reach the live one.
- Tests: `python3 -m unittest test_dashboard` in this folder. They use fake platforms, fake storage and a throwaway folder.
- The look follows cluely.com and the app website (`site/landing.css`): white with a soft green wash, pale panels, no outlines, few words.

## Posts to answer

The dashboard never sees the inbox. Claude's daily run ("Daily money questions", 3:40 PM Pacific) reads the alert emails through the Gmail connector, picks what is worth a reply, and saves **one new
JSON file a day** in the private Drive folder "Posts to answer", on days with no picks too, so the page can say that it looked. The dashboard reads new files when it's opened (at most once an hour) and on its
daily timers, with the same keyless Google account as the Google Play downloads, which is invited to view that one folder. **Keep the picks out of git: this repository is public.**

```json
{"at": "2026-12-30T15:43-08:00", "read": 99, "picks": [
  {"site": "reddit", "place": "r/test", "link": "https://www.reddit.com/r/test/comments/1/", "title": "Their question", "date": "2026-12-30", "gist": "One line.",
   "topic": "Which app, India", "app": "unknown", "check": "What to look at before posting.", "draft": "The reply, with [blanks] for him to fill in."}]}
```

- Best pick first. `site` is a name in `SITES` in `dashboard.py`, and the link has to go to that site. `date` is null when the site doesn't show it. Undated ones sit under "Answer any time".
- **Every draft helps first, and names RemitBridge only where it's useful to that person** (Rahul, 2026-12-31), in a last paragraph of its own, always with "I'm a student and I made this". `app` says whether the community lets him: `yes`, `unknown` (nobody has read its
  rules, so the page tells him to check and delete that paragraph if not) or `no` (it bans it, so the draft leaves the app out). `"idea": true` is an idea for his own post, for a site like Blind that bans promotion.
- The same link again replaces the draft and keeps what he did. His own changes to a draft stay in his browser. Never put a username or the whole post in a file.
- After a week a post moves to a folded list, and after 60 days it's gone.
- By hand, if Drive is down: `dashboard.py answers '<share link>' < picks.json`.

## Uploading in full quality

The browser tools take 10 MB a file, so a bigger video goes up in pieces and is put back together in the page (December 26):

1. Make the upload copy (`ffmpeg ... -crf 20 -maxrate 6M -bufsize 12M -movflags +faststart`), then `split -b 9500000` it into `part-aa.bin`, `part-ab.bin`...
2. In the page, add a file input of our own, labelled "video pieces", that keeps each file it's given. Send the parts to it one at a time.
3. Join them in order as one `File`, compare its SHA-256 with `shasum -a 256`, and only then hand it to the site's own file input with a `change` event.

- **Facebook and Instagram:** Meta Business Suite's reel page posts a video to both at once, and its post page does the same for a carousel of up to 10 pictures.
- **TikTok:** the Studio page takes videos, and carousels on its Photos tab. It has no setting for a collaborator: that's only in the phone app, before posting. Videos with his face need angad.buildz as a full collaborator, never only a tag in the caption (D286), so Angad posts those from his phone, as remitbridgelabs (D309). Everything else goes up from remitbridgelabs in his usual Chrome. TikTok's website can't switch accounts, only log out, so never swap them in one profile. Look at the account name before pressing Post.
- One agent per platform, all at once, each in its own tab (Angad, December 26: "it just needs to be a lot faster").

## Where it runs

Vercel project `remitbridge-posts` (free plan), built from this folder on each push to `main` that touches it. `api/index.py` runs the same server as
on the Mac. Vercel Authentication covers every address of the project. Marks, numbers, platform keys and small pictures sit in a
free Upstash Redis database, reached through `store.py` (250 MB and 500,000 commands a month, automatic upgrades off, so it can't cost anything).

**No videos on the live site.** Copies of every video filled Vercel's free gigabyte on December 27, 2026, and Vercel locked that store for 30 days. A
video that's up links to where it's posted, and one that isn't links to its file in Google Drive: put `{"<id>": "<Drive link>"}` in `data/drive.json`
(not in git), then run `dashboard.py live`.

**AI scripts from February 26, 2027 on wait for his OK before anything is recorded** (under Scripts, AI scripts), so there is only one take.
`dashboard.py voice <id>` prints the words to record, and refuses until he has said yes.

## The numbers

`pull.py` asks each platform through its own free, official API, every 6 hours (four daily timers in `vercel.json`, because the free plan runs each one once a day), when the page is opened with numbers over 6 hours old, or with the
Refresh button. It can only read. Angad connects each platform once, under Analytics, where the steps are. Keys go into the private store (on a
local copy, the Mac's Keychain), and never into git or the chat.

- **YouTube:** an API key. Views, likes, comments, subscribers.
- **Instagram:** a token from the RemitBridge Meta app. No review is needed for our own account. It lasts 60 days. The dashboard renews it when it's a day old and every week after that; if that ever fails, it keeps reading with the old one and warns 14 days before it ends.
- **Facebook:** a Page token. It has no end date when it comes from an extended one, and connecting refuses one that wasn't extended. Its access
  to the numbers still ends after 90 days (2027-03-25 for the one in use), and the dashboard says so in the last week.
  The Meta app uses Facebook Login for Business, which leaves out Page permissions asked for one by one: both tokens made that way had only the
  WhatsApp ones. They come through a login configuration, "RemitBridge posts" (1677500560512166: `pages_show_list`, `pages_read_engagement` and
  `read_insights`, a user token), picked in the Graph API Explorer under Configurations.
- **TikTok:** a sandbox app, which needs no review. It does return video numbers.
- **The websites (D275):** a Vercel access token, connected under Analytics, Website. Vercel's free plan gives totals since the start but the days, pages, countries,
  sources and devices only for the last 31 days, so every reading adds its days and countries to the ones already kept (`web` in the store). Without the token,
  `dashboard.py web '<share link>' < reading.json` puts up a reading Claude took through its Vercel connection.
- **Downloads (D279):** Apple's Sales Reports API, a day at a time, with a team key that has only the Sales role (issuer ID, key ID, vendor number and the .p8 file). First downloads only: codes 1, 1F and 1T.
  Google has no API for downloads, so `google()` reads the monthly install files in Play's Cloud Storage, 3 to 7 days behind. There is no key (D280): Vercel sends the live dashboard a pass with each
  visit (`x-vercel-oidc-token`), Google swaps it for ten minutes as `remitbridge-dashboard`, and that account may only view app information. Google Cloud project `remittances-benchmarking`, workload identity
  pool and provider `vercel`, which accept only `remitbridge-posts` in production. Renaming the Vercel team or project breaks it. It can't run on this Mac. Signing Apple's pass needs `cryptography`
  (`requirements.txt`).
- **Apple ads (D317):** `ads()` reads Apple's new Ads Platform API (the old one stops January 26, 2027): times shown, taps, downloads after a tap, and spending for each day, all campaigns together.
  The dashboard makes the key itself: he pastes the public half into Apple Ads, and the secret half never leaves the private store. Apple only takes a key from a user with an API role, so
  he invites one with API Account Read Only, which can't change an ad. Written from Apple's pages and tested against a fake answer; not yet tried with a real key. Without one,
  `{"ads": {"2027-01-04": [shown, taps, downloads, cents]}}` goes up through `dashboard.py web`.
- **Overall (D277):** `facts()` counts published prices, routes and companies with the app's public key, and blog posts from the website's sitemap. No key of his is needed. `growth()` counts the prices published by the end of each day, for the main graph, and only asks for days it doesn't have.
- **App accounts:** counted by hand in Supabase (a total, never names) and sent the same way, as `{"people": {"accounts": 9}}`. Not shown on Overall.
  Never put the `events` table's installs on Overall: they include the stores' test phones. Use the stores' own numbers.

All four work with their real keys (2026-12-25: all 9 posts read on each). A platform is
read the moment it connects, and `#/results/instagram` (or any platform's name) opens straight to the box for its key. Also not confirmed: whether Vercel's
own daily timer gets past the sign-in. Opening the page refreshes old numbers either way.
