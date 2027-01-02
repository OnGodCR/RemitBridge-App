# Handoff

This file shows where the project stands right now. Read it first when you
resume. Update it at the end of every working session.

**Last updated:** 2027-01-02 (see the sections just below; the older status after them is kept for history)


## 2027-01-02: 2,943 more routes, India to the US included (D356)

On `main`, **not turned on yet: waits for Rahul's yes on a card.** Tier 5 is every pair left over, so the three lists hold only what's left out (`_NOT_PRICED` in `config.py`, `NOT_PRICED` in `routes.ts`, and `20270102000000_every_pair.sql`), and a test keeps them alike. Six new senders: India, Indonesia, Israel, Turkey, Thailand, Chile.
To turn on: run that SQL and record it, redeploy `whatsapp`, start a Scrape run. The whole list takes two or three runs to get its first prices. Then move any pair that still has none into the lists. `remmy` and `scan-receipt` follow the app build that has the routes, the first one after 1.5.0.
A run's Wise answers are now kept in a few files instead of one each (D355), which takes most of the growth out of the database (188 of 500 MB on December 31).

## 2026-12-31: both websites show the app's new look (D349)

`site/screens/` has the store pictures' screens (`marketing/store-pictures/screens/phone`, prices from December 26) in place of the December 23 ones, and the lab's site has the same files in `public/app`. The store set has no Fair rate, TrueCost, Rate history or Scam check, so those four were captured December 31 with `marketing/store-pictures/capture-tools.mjs`. `screens/lab.webp` is the lab's home page as it is now.
Changed with them, and to change again next time: the slice numbers, tap position, receipt, WhatsApp exchange and date in `site/index.html`; the typed amount's place in `site/motion.css`; the places in `marketing/blog/covers/country-screens.py`; and the date in the lab's `src/pages/Home.jsx`. The eleven country pictures and five blog covers that show the app were rendered again.
The trailers followed on January 1 (D350, `marketing/intro-video/README.md`). Not changed: the screens nothing links to in `site/screens/` (account, alert, blog, glossary, language, lesson, observatory, routes, saved, tools) are old too.

## 2026-12-31: posts to answer on the dashboard (D347)

Live: Home, To answer, on remitbridge-posts.vercel.app, with the best three under today on Home. Since January 1, 2:10 PM Pacific (Rahul's yes) it reads the private Drive folder "Posts to answer" by itself, when he opens the page and four times a day.
The Drive API is on in `remittances-benchmarking`, and `READER` in `pull.py` has view access to that one folder. Claude's daily run (3:40 PM Pacific) saves a file there. How it works and the file format: `marketing/dashboard/README.md`, "Posts to answer".

## 2027-01-01: version 1.5.0 is built and has Rahul's yes (D346, D348, D354)

Numbered 1.5.0, with What's New in four languages, the new store name and words (D342), Share (D344), provider buttons that open the route's page (D332) and the rating changes (D339). **Rahul said yes to both stores on 2027-01-01, the iPhone after 1.4.0 is approved (D354). Nothing is sent yet.** Order:
1. Built from eea8e29: iPhone 24, in TestFlight, and Android 21, on Expo. Both passed. **Never send iPhone 23 or Android 20 to a store**: they came first, from b058ce6, and lack the sharing rules changes (D348). `mobile/modules/share-picture` compiles. Rahul is the one tester in TestFlight's internal group "Team (Expo)", which gets every new iPhone build by itself.
2. Try it on both phones: the Share list just below, **Save Image on the iPhone** (new permission line), a few provider buttons, and "Rate RemitBridge".
   **iPhone done 2027-01-01:** Rahul installed build 24 and said "Looks all good". Android hasn't been tried.
3. Google Play's new name and descriptions are saved as a draft in four languages, not sent. Apple's can't be entered until 1.4.0 is out of review. Rahul uploads the new store pictures (two zips in the project's files), then Claude places them.
   Google Play's internal test is switched on for the list "RemitBridge internal testers" (one person), with a draft release waiting for Android 21, which Rahul uploads. Testers join at https://play.google.com/apps/internaltest/4701430448185471423. After a try of Share there, the same file goes to production.
4. Count the live countries again just before sending.
5. Once it's live: the name on the site, and the searches two weeks later (D342).

## 2026-12-31: the Share button on Compare (D344), on `main` for 1.5.0

Rahul said yes. The picture is `mobile/src/lib/share-picture.ts`, the rules and messages `share-compare.ts`, the button `components/share-comparison.tsx`, and Android's half `mobile/modules/share-picture` (a new native module, so it needs a new build). Where a picture doesn't fit, `shareApp` sends a link to the app with no prices: one company only, no fresh prices, a picture that failed, and **Share RemitBridge** in Account. To see the pictures: `cd mobile && SHARE_PICTURES=/tmp npx jest share-picture`.
Checked against both stores' rules the same day (D348): pictures hold only Wise API prices (`mayLeaveApp`), and the privacy policy covers sharing. **Build 1.5.0 from that commit or later**, because the app carries its own copy of the policy.
Tested: the picture drawn by the real Skia in five languages, the button and the Account row in web renders (iPhone and Pixel sizes, light, dark, large text), and the Android code compiled against Android 14 with stand-ins for Expo. **Not tested: the share sheet itself, on any phone.**
Left, with the 1.5.0 build, on an iPhone and an Android phone: share from Compare into WhatsApp, Messages and Instagram, and check that the picture and the message both arrive; tap Share in airplane mode; tap the link with the app installed and without it; Share RemitBridge in Account. Then thirteen new Hindi rows, and a fluent speaker for Spanish, Tagalog and Vietnamese.
The counts are in `events`: `compare_shared`, `app_shared`, and `partner_link_opened` where `props->>'partner'` is `share`. Admin's metrics screen doesn't show them yet.

## 2027-01-01: YouTube is filled through January 20

The 8 am AI videos for January 3 to 20 are scheduled, each at 8 am Pacific, checked in YouTube Studio (January 12 and 19 are in the table for the four new ones below). All were approved on the dashboard. The files came off the Mac by copying them into the project's shared files, `youtube-january/`.

| Post | YouTube |
|---|---|
| `2027-01-03-1` | https://www.youtube.com/shorts/-6lDL0jOy4M |
| `2027-01-04-1` | https://www.youtube.com/shorts/HIMCqUTcl5w |
| `2027-01-05-1` | https://www.youtube.com/shorts/-K98uEEkfPY |
| `2027-01-06-1` | https://www.youtube.com/shorts/XawMPXi85Sc |
| `2027-01-07-1` | https://www.youtube.com/shorts/_54HHeKIGoc |
| `2027-01-08-1` | https://www.youtube.com/shorts/qKqbX9Tc9zM |
| `2027-01-09-1` | https://www.youtube.com/shorts/S6DHSsk7qns |
| `2027-01-10-1` | https://www.youtube.com/shorts/QRaK-1DJOFc |
| `2027-01-11-1` | https://www.youtube.com/shorts/wu0M_XGJxBU |
| `2027-01-13-1` | https://www.youtube.com/shorts/4gFKvbvKhTE |
| `2027-01-14-1` | https://www.youtube.com/shorts/dsjHtnsa4o0 |
| `2027-01-15-1` | https://www.youtube.com/shorts/aCY8qbdT2Qs |
| `2027-01-16-1` | https://www.youtube.com/shorts/wnPCpMRG-do |
| `2027-01-17-1` | https://www.youtube.com/shorts/ef8J5s_PtlA |
| `2027-01-18-1` | https://www.youtube.com/shorts/mcL4Nx35IfE |
| `2027-01-20-1` | https://www.youtube.com/shorts/zw1AAGk2urQ |

- **Left on YouTube:** January 21 to 27, all approved, with titles and files ready. YouTube stopped at ten uploads again on January 1. It takes more 24 hours later. Rahul sent in the one-time verification on December 31, and the limit was still there a day later.
- **Instagram and Facebook** are scheduled through January 6 and wait for one file pick by Rahul in Meta Business Suite (the files are on the Mac, in Downloads, RemitBridge, Videos to schedule). Meta takes posts at most 29 days ahead, so February 14 and 21 go in after January 23. January 25 to 27 still have no caption, and adding one asks for a new yes on the dashboard.
- **YouTube turns a hyphen in a file name into a space,** so check the title after uploading ("first-time" became "first time", fixed).
- **RemitTok has December 29, 30 and 31.** `feed.py` ran in the cloud, without the story film, whose entry was kept as it was.
- **The branch `claude/project-thread-gbt33y` carries the videos to YouTube, encrypted, until those are up.** It's a few hundred megabytes, so on the Mac fetch only `main` (`git fetch origin main`). Delete the branch afterwards.

## 2026-12-31: the first monthly price report (D338)

app.remitbridgelabs.org/price-reports lists them, and the footer links to it. The pages are `site/price-reports/`, their charts are styled in `site/price-report.css`, and the cover is in `site/covers/`. The report's numbers are computed by a script from saved prices, so change the script and not the page; both are in the Claude project's files, under `price-reports/december-2026`, with the cover's Blender scene.
- **January's report** can compare a full month for every company. Prices on the less used routes are deleted after 16 days, so save them during the month.
- **Not a bug:** Wise's own rate for US to Pakistan has been 276.425 since November 24. Our data is right: Wise's API gave the same rate when asked fresh on December 31. Why Wise holds it is not known. The report leaves Pakistan out of the part about the month.

## 2027-01-01: Canada and the UK (D343)

`/send-money-to-canada` and `/send-money-to-the-uk`, chosen from search records. The World Bank has no survey of either from the US, so they use `worth` in their country file instead of `survey`: a year of ECB reference rates, drawn by `worthSection` in `site/countries/template.mjs`. The chart reads the nearest week on hover or touch. The charts end on December 31, 2026; by spring, read newer rates from api.frankfurter.dev (the comment at the top of each file says which days). `hub.mjs` leaves countries without a survey out of its cost chart and says so. Scenes: `marketing/blog/covers/countries_north.py`.

Vercel stopped taking deploys on December 31 after too many in one day, so push site changes in batches. It took them again the same evening, and these pages went live at about 8:20 PM Pacific.

## 2026-12-31: six more country pages, and a list of them (D340)

Vietnam, the Dominican Republic, Colombia, Kenya, Pakistan and Bangladesh, at app.remitbridgelabs.org/send-money-to-<country>, and `/send-money`, which lists all nine and compares what $200 cost. Everything follows `PAGES` in `site/countries/index.mjs`; the list is `hub.mjs`. Each country file also has `near` (the three countries shown at its end) and `card` (its line on the list). Their homes are drawn in `marketing/blog/covers/countries_more.py`.
- **Facts were read on December 31, 2026**, and each page lists its sources. Go stale first: Pakistan's free transfers of $200 or more, Bangladesh's 2.5% bonus (kept to June 2027), and the Dominican Republic's 24-hour bank transfers (due 2027).
- **Next wave:** pick from the US routes with a World Bank survey and three companies, after Google has indexed these. Don't add all of them at once; D340 says why.
- **Left:** Request indexing for the new addresses in Search Console, and a look on a real phone.

## 2026-12-31: country pages, live (D336)

India, the Philippines and Mexico, in `site/countries/`, at app.remitbridgelabs.org/send-money-to-india, /send-money-to-the-philippines and /send-money-to-mexico. The footer links and the sitemap follow `PAGES` by themselves. `LIVE` in `index.mjs` takes them all off again. Checked at widths from 320 to 1920, without script, and on a slowed-down phone; not on a real phone.
- **The privacy policy changed the same day** to say store button taps are counted. The app carries its own copy (`mobile/src/content/legal.json`), so signed-in people are asked to agree again when they get the next app build.
- **Taps** are `store_tapped` rows in `events`, with the page and the store.
- **Left:** press Request indexing for each address in Search Console once Google's daily limit resets.
Prices would go in `pricesSection()` in `template.mjs`, which lists the rules. To add a country, see the top of `index.mjs`.

## 2026-12-31: the rating box, and a "Rate RemitBridge" row (D339)

On `main` after 1.4.0 was built, so it needs the next app build. The phone's rating sheet now waits for two results on two days, and never shows as the app opens (`mobile/src/lib/rate-app.ts`). Account has a row that opens our page in the App Store or Google Play. Tested in code only. Left: tap the row on both phones, and a fluent reader for its two lines. The new store name and words have Rahul's yes (D342) and are in `mobile/store.config.json` and `docs/store/listing.md` for 1.5.0; neither store has them yet. Once 1.5.0 is live, change the name in `site/how-it-works.html` and in both places in `site/search.mjs`.

## 2026-12-31: provider links open the page for the route (D332)

On `main` after 1.4.0 was built, so it needs the next app build. The button behind a price card opens, say, Remitly's US to India page (`mobile/src/lib/provider-pages.ts`). Left: tap a few on a phone (Wise, Remitly, Xoom, Western Union, MoneyGram), since no address was opened from the app. The company page still opens the homepage, because it isn't about one route.

## 2026-12-31: the four new AI videos are scheduled on YouTube (D335)

Rahul approved all four in the chat. All go up at 8 am Pacific, and each time was checked in YouTube Studio:

| Post | Video | YouTube |
|---|---|---|
| `2027-01-12-1` | I saved the money you sent | https://www.youtube.com/shorts/UiXnVnUSIXg |
| `2027-01-19-1` | Don't tell your father | https://www.youtube.com/shorts/85WTtqPAo1M |
| `2027-02-14-1` | Did it arrive? | https://www.youtube.com/shorts/h4rsZjoquWA |
| `2027-02-21-1` | When are you coming home? | https://www.youtube.com/shorts/Tc1YZtWw88w |

- **Left: TikTok, Instagram and Facebook.** They need the files on the Mac. The full files are in the project's shared files, `ai-videos/`; they're too big for the Drive connector. Meta Business Suite also needs Rahul to sign in to Facebook in Claude's built-in browser.
- **Before the next `dashboard.py live` on the Mac, rename two old files,** or it puts the wrong pictures back: in `marketing/dashboard/data/media` and `data/thumbs`, `2027-01-12-1` becomes `2027-01-31-1` (Exchange-rate markup) and `2027-01-19-1` becomes `2027-02-07-1` (Amount received). Do the same to those ids in `data/drive.json`. Then add the four new videos, with the pictures from `marketing/dashboard/new/`.
- **`marketing/dashboard/new/`** holds pictures of posts finished in the cloud, so the live page can copy them into its store. Delete them once the Mac has them.

## 2026-12-31: four AI videos made to be watched, not to teach (D331)

- **"I saved the money you sent" (`2027-01-31-1`), "Don't tell your father" (`2027-02-07-1`), "Did it arrive?" (`2027-02-14-1`) and "When are you coming home?" (`2027-02-21-1`)** are drawn: `story38.js`, `story45.js`, `story52.js` and `story59.js` in `marketing/dilemmas`. Their captions and YouTube titles are in the plan. The finished files are in the project's shared files, not on the dashboard yet: putting them there needs `dashboard.py made` and `live` from the Mac. Scheduled on YouTube since (D335).
- **Rahul called the pictures perfect on 2026-12-31** and asked for louder, steadier music. That's done (D333): only the sound changed, and the new files took the place of the old ones under the same names. He approved them the same day (D335).
- **Every AI video through February 25 already has its voice** (recorded December 27 and 28, timings in `cues.js`). From January 28 on they only need drawing. They can now be drawn in the cloud, without the Mac: see `marketing/dilemmas/README.md`.
- **That's every "Things parents say" video with a recorded voice.** The next ones of that kind start with "You look thin" (February 28) and need Rahul's yes and a recording.
- **Six new scripts** wait for Rahul's yes in a Claude Doc (linked in the project thread "Make more engaging AI videos"). None is recorded or in the calendar.
- **Done (D335):** the first two moved up to January 12 and 19, and the word explainers planned there took January 31 and February 7, so the ids above are the old ones.

## 2026-12-31: version 1.4.0 is being sent to both stores (D330)

**Rahul said yes to sending it to both stores, 2026-12-31, 1:15 pm Pacific. Android is live; iPhone is in review.** iPhone: build 22, sent to Apple at 1:30 pm; the App Store still had 1.3.0 at 5:10 pm. Android: 19, sent to Google at 2:07 pm and **live the same afternoon** (the public page has the 1.4.0 notes, updated December 31), full rollout, with the new English text and new Spanish es-419, Vietnamese and Hindi pages. Both go live by themselves once approved. Both kept the old pictures so they could go right away; the new ones (`marketing/store-pictures/pictures`) go in with the next version. On Google Play's "AI asset declaration" the setting stayed at "Don't label assets", because this update added no pictures or videos. An old tab saved over the release notes once: if two people have the draft open, read the notes again before sending.
- **Fixed on the way:** arrival times ("about 3 hours") stayed in English in the other four languages.
- **Ready:** store text in four languages (`mobile/store.config.json`, and `docs/store/listing.md` for Google Play and App Review), and store pictures in four languages (`marketing/store-pictures/pictures`).
- **The country counts in the text are true:** 2,283 of the 2,291 routes had a price in the live database at 14:06 UTC, so 118 countries from the US and 42 to send from. Eight routes still have none.
- **Google Play:** put 19 in the open draft instead of 18, and change the draft's name and notes to 1.4.0.
Order once Rahul says yes: (1) the alert SQL, done 2026-12-31; (2) App Store: sign in to App Store Connect, add version 1.4.0, choose build 22, paste the text and pictures, submit; (3) Google Play: drag 19 in, new notes, description and pictures, submit; (4) when it's live, deploy `remmy` and `scan-receipt`; (5) done 2026-12-31: the site and the two blog posts give Android's new counts. When iPhone 1.4.0 is live, take the iPhone line out of the same four places (`site/index.html`, `site/how-it-works.html`, and the posts `check-before-you-send` and `remitbridge-vs-monito`).

## 2026-12-31: posts checked on every account, and his videos moved two days (D329)

Checked on each platform at about 5 am Pacific. **No finished post was missed**: everything due through December 31 at noon is up on Instagram, Facebook, YouTube and TikTok, and the links are in `posts.json`. The dashboard only looked late because nobody had recorded them. Trial 3 went up December 28 at 6:30 pm; it also went to the Facebook Page, and its Instagram link still has to be found.
- **Held:** the TikTok copies of the four videos with his face (`2026-12-27-2`, `2026-12-27-4`, `2026-12-28-2`, `2026-12-28-4`). The account gets 0 views, so they wait for Account check, and he posts them from his phone anyway (D309).
- **YouTube** was only scheduled through January 2 then. It now runs through January 20: see the section on it above.
- TikTok is scheduled through January 8 (seen in TikTok Studio). Instagram and Facebook should be through January 6; not seen, because Meta Business Suite is signed out in Claude's built-in browser.
- **RemitTok is behind:** run `feed.py` on the Mac, where the video files are, for `2026-12-29-1`, `2026-12-30-1` and `2026-12-31-1`.
- **He films next:** 11 scripts for December 31, on the dashboard under Scripts. The first two go up that day: "Why families often send small amounts frequently" at 4 pm and "You can make an app without writing code" at 7 pm.

## 2026-12-31: 2,156 more routes (D327)

Everything Wise's API prices: 42 countries to send from, 119 to send to. Turned on in Supabase 2026-12-31, after Angad's yes on a card: `20261231010000_every_wise_route.sql` run and recorded, `whatsapp` redeployed as one bundled file, and a Scrape run started. `remmy` and `scan-receipt` wait for the next app build, because they'd name routes that 1.3.0 doesn't have. After two runs 2,283 of the 2,291 routes had a price (118 countries from the US; 1,381 routes have one company). The other eight are to Nigeria and Ghana, held because the daily rate sources disagree. People see the routes with the next app build.
The lists are in three places that a test keeps alike: `config.py`, `mobile/src/lib/routes.ts` and the migration. A price run now takes up to an hour (limit 130 minutes). The database was 177 MB of the free 500 MB that day; 121 MB of it is the list of archived answers, which grows with every run. After the two runs it was 188 MB, so look again in mid-January; keeping tier 4 prices for fewer than 16 days is the easy fix.

## 2026-12-31: the features Monito had and we didn't (D326)

On `main`, for the version after 1.3.0. Seen in web renders with made-up prices (light, dark, Hindi on a narrow phone), not on a phone.
- **New screens:** `converter`, `companies`, `company/[id]`, `bank-details`, all in Tools. "I use this company" is in `mobile/src/lib/my-companies.ts`, on the phone only.
- **Company standings** (`mobile/src/lib/companies.ts`) are worked out on the phone from `compare_quotes` at 500, bank account to bank account. No new table.
- **New alerts are on.** Rahul said yes on a card, and `20261231000000_alert_kinds.sql` was run and recorded 2026-12-31, 8:34 pm Pacific. Checked right after: both functions match the file, only the sender may call the one that lists due alerts, and a run of the Rate alerts workflow passed with 0 due. Nobody had an alert yet, so no real one has gone out. `supabase/tests/rls_smoke.sh` wasn't run: the cloud can't reach Supabase.
- People on Android 1.4.0 can pick them now, and iPhone when Apple approves 1.4.0.
Left to do: once iPhone 1.4.0 is live, deploy `remmy`, so it can open the new screens. Not before: older apps don't have them.
Left: a look on both phones, and 75 new Hindi rows (at the end of `docs/translation-review/hi.md`).

## 2026-12-31: a draft of the Product Hunt video (D325)

`marketing/launch-video/` makes a 20-second video for the launch page. The MP4 is in the project's shared files, `product-hunt/video/`. Left: Rahul's or Angad's yes, then a link to put on Product Hunt (its page takes videos by link).

## 2026-12-31: a stuck Compare spinner and alerts that opened the wrong country (D323)

On `main`, for the version after 1.3.0; nothing to run on the server.
- **Stuck spinner:** a refresh that ended after someone changed the country replaced the new prices, and Compare kept loading. Late answers are now dropped (`mobile/src/hooks/use-quotes.ts`, moved out of the Compare screen so it can be tested).
- **Alert taps:** the review thought a tap with the app closed lost its route. It doesn't: with the real root layout and tabs, the router holds the tap until the app is ready, on iPhone and Android code. The real fault was the kept list of routes (D323).
Left: tap a real alert on a phone with the app closed.

## 2026-12-29: newsletter sign-ups on the website (D322), built, not live

The app's newsletter (D169) can now take people from app.remitbridgelabs.org too. The saving part is on `main`; the form, the `/newsletter-confirm` page and the privacy wording wait on the branch `claude/project-thread-s8yeiu`, so nobody meets a form that can't save. To turn it on, in this order:
1. Run `supabase/migrations/20261229040000_newsletter_website.sql`, and record it in the migration history.
2. Deploy `newsletter-signup` (new, JWT check off) and `send-newsletter` (its footer now fits website readers). `RESEND_API_KEY` is already set.
3. Run `supabase/tests/rls_smoke.sh` (3 new checks), then merge the branch. If `site/privacy.html` conflicts, set its date to the day it goes live and run `node site/build.mjs`.
4. Sign up with our own address, confirm, and unsubscribe.
Tested on a throwaway database with the real functions and pages in a browser; no real email was sent.

## 2026-12-29: a blog on the app's site (D321)

Twenty-seven posts and an index at app.remitbridgelabs.org/blog, on three shelves (`kind` in a post: `find`, `compare`, `app`; D351): eight for people looking for a price, nine comparisons and ten about the app. Six were added 2027-01-01 from the search records. Two posts play a RemitTok video from `site/videos/`, so if `feed.py` ever drops `2026-12-25-1` or `2026-12-26-1`, change those posts. When 1.3.0 is live on Google Play, change the Countries row on the Monito page. The priced Wise vs Remitly replaces the public one if Wise says yes. Write or change a post in `marketing/blog/posts/`, run `node marketing/blog/make.mjs`, and never edit `site/blog/` by hand (CI checks). No company's price is on any of them until Wise says yes. The pages with prices wait in the project's shared files, under `blog-preview/`: `node marketing/blog/make.mjs held <that folder>` builds them.

**How it looks (D328, 2026-12-31):** the site's own page: `site/blog.css` adds only cards, pictures and the inside of an article, and must never style `header` or `footer`. Each post has Angad Kochar's name and photo (`site/angad/face.webp`) at the top and the foot, and on its card (D352), opening `/angad-kochar`, the page about him (D353). His bio is written there once, between `<!--bio-->` marks; About gets it at `<!--BIO-->` when the site is built, and a 3D cover of its own, rendered in Blender by `marketing/blog/covers/` (its README has the steps; January's six scenes are in `scenes_searches.py`). `make.mjs` stops if a cover is missing.

## 2026-12-29: search and AI answers for the app's site (D320)

app.remitbridgelabs.org now has a title that says what the app does, a `/how-it-works` page, structured data, an `llms.txt`, a sitemap that lists every page by itself, and a daily note to Bing (`.github/workflows/indexnow.yml`, by hand with "all" after a change to every page). All of it is made by `site/search.mjs`; its opening comment says what a new page needs. Tests: `node --test site/search.test.mjs`. Both sitemaps are in Search Console, read without errors on 2026-12-31 (22 and 49 pages). Google reads them again by itself.

**Checked again 2026-12-31:** a blog title too long for Google drops "| RemitBridge" (`searchTitle` in `marketing/blog/make.mjs`), and the newer posts are linked from more of the older ones. When a new post goes up, put it in `related` of two older ones.

**The question people ask assistants (D337):** `apps-to-check-us-to-india-rates`, `-mexico-rates` and `-the-philippines-rates` in the blog each compare five, and `withApp` in `site/countries/template.mjs` answers it on every country page. Facts about the other apps, also in `best-apps-to-compare-money-transfer-rates`, were read from the two stores and their own sites by January 1, 2027; check them there again before changing the date. Always link the App Store as `remitbridge-compare-transfers/id6828251107`.

**The name (D334):** other projects are called RemitBridge, remitbridge.org among them. The site's vercel.app address redirects to the real one; never link to it.

## 2026-12-31: version 1.3.0 is live on iPhone, Google Play waits for its file (D319)

**Apple:** 1.3.0 (21) was sent for review 2026-12-29, 4:43 am Pacific, and was live on the App Store by 2026-12-30 (seen on its public page). **Google Play:** 18 (1.3.0) is built, and the release draft (name and notes) and the new description are saved. Left: Rahul drags the .aab in, because Claude's browser tools stop at 10 MB, then it goes for review.
Both builds are from commit 871fa3b. All tests pass (333 app, 228 packages), but nobody has tried it on a phone. Google Play still has 1.2.0 (17), so the site and two blog posts give the iPhone and Android country counts separately: take the Android line out once 1.3.0 is there.
**Builds no longer need a Mac:** Expo is connected to this repo (base directory `/mobile`). On expo.dev, Builds, Build from GitHub: give the commit, choose the platform and the `production` profile, and tick "Automatically submit" for iPhone only, which uploads it to App Store Connect. Apple then took about 30 minutes to process it.

## 2026-12-29: Apple ads on the dashboard (D317)

Rahul skipped connecting Apple Ads to the dashboard, because it needs a second Apple Account. Claude reads the ads by hand each day while they run (January 4 to 14). The reading code stays, unused and untried with a real key: Analytics, App, Connections has the steps if anyone wants it later.

## 2026-12-29: the provider screen redrawn, with website links (D313)

Merged as PR 7, and in 1.4.0. Tapping a price card opens a shorter screen: what arrives, a button to the provider's website, a cost bar, a cost meter and four facts. No check time, source or estimate line. Checked in a web render with made-up prices only. Left: a look on both phones and three Hindi rows for Angad's mother.

## 2026-12-29: Product Hunt draft, and the site's share picture

The Product Hunt launch page is a finished draft, not scheduled (suggested: January 12). Left: Angad's own first comment, his or Rahul's yes, and a choice about the video. The second picture is now `marketing/product-hunt/2-compare-and-remmy-no-prices.png` (swapped on the draft 2026-12-31, drawn by `2-no-prices.html` next to it at 1270x760, twice the pixels). The old one showed a company's price, which Wise's permission doesn't cover outside the app. The draft's YouTube demo (`W_eArDmC6X0`) has the same problem: companies and their October prices at about 1:04 to 1:12, 1:39 to 1:41 and 1:55 to 1:58.
`site/og-image.png`, the picture people see when somebody shares a link to app.remitbridgelabs.org, said "Coming soon to iPhone and Android". It now says "On iPhone and Android". Its address ends in `?v=2` in `site/build.mjs`, so apps that saved the old picture fetch the new one: raise the number whenever the picture changes.

## Who does what until January 2 (D312)

ChatGPT edits and Claude Duet posts, because Claude Code used 98% of its week (it resets January 2, 1 am Pacific). Their instructions: `docs/handoffs/chatgpt-editing.md` and `docs/handoffs/claude-duet-posting.md`. Trial reels 4 to 6 are planned there, with their first lines and captions, but not made or approved.

## 2026-12-29: rate alerts that could never fire (D316)

Merged 2026-12-29 (PR 10). No SQL to run. The notification wording works from the next Scrape run; the alert screen needs the next app build. Alerts people already made keep their targets, so one made from an old hand price may still never fire. Tested with a stand-in for the database and Expo; no real alert was sent.

## 2026-12-29: faster price reads (D318)

`20261229030000_faster_price_reads.sql` is run on Supabase and recorded in the migration history (Rahul's yes, 2026-12-29). Three indexes, no data changed. Reading the whole list now takes 24 ms in the database instead of 182, with the same rows, and 40 loads in a row had no timeout.

## 2026-12-29: 109 more routes (D315)

After two price runs on 2026-12-29 (the second started by hand), 106 of the 109 new routes have prices, and 132 of all 135. The other three are Nigeria from Canada, the UK and Germany: Wise's mid-market rate is about 6% above Frankfurter and open.er-api, so the publish gate holds them on purpose. Nigeria from the US still shows older hand prices. A run asks Wise at most 300 times, and GitHub skips one or two of the four daily runs most days, which still covers every route.

Merged as PR 9 and turned on in Supabase 2026-12-29, by Claude in Angad's Chrome: both SQL files run and recorded in the migration history, Max rows is 10000 (Integrations, Data API, Settings), and `remmy`, `whatsapp`, `scan-receipt` and `notify-route-launch` are live from `main` at 2fa74b7. Prices for the new routes arrive over the next Scrape run or two; each route goes from building to live by itself. People see them with the next app build, because the route list is in the app.
Those four functions were deployed as one bundled file each (esbuild), through the dashboard's code editor, because there was no terminal. The dashboard shows the bundle, not the source files. The next `supabase functions deploy` from the repo puts the source files back; nothing else is different. To add another route: `engine/scripts/probe_wise_routes.py`, then `config.py`, `routes.ts`, `countries.ts` and a migration; `engine/tests/test_routes.py` checks that they agree.
Checked in a web render with real prices from the live test, not on a phone. The store listing and site still say "from the US": change them when the build ships.

## 2026-12-29: more providers at every amount (D314)

Merged as PR 8. Its SQL is run and `whatsapp` and `remmy` are redeployed (2026-12-29). The engine half works with the app already on phones, from the next Scrape run. The app half needs the next build. Not seen on a phone yet.

## 2026-12-29: amounts typed with a decimal comma (D43)

Merged as PR 11. "250,50" was read as 25050 in Compare, the calculators, Add a price and receipt corrections, on any phone set to a region with a decimal comma. All of them now read numbers through `mobile/src/lib/typed-number.ts`. It needs the next app build, and a try on a phone with its region set to Germany. The WhatsApp bot and Remmy read them too (`plainNumbers` in `packages/bot/src/parse.ts`), typed receipt answers included, live since both were redeployed on 2026-12-29. Checked on the live Remmy; no real WhatsApp message sent yet.

## Marketing, night of 2026-12-27

- **The fourth post of the day is now a software video** (D303), from RemitBridge like the rest (D309): `marketing/calendar/software.md`, on the dashboard under Scripts, Software videos. December 28 to January 10 each copy a viral TikTok, with its link (D306); scripts are written through February 7, except February 4. The first one, December 28 at 7 pm, is filmed and approved. Next: find more viral ones for January 11 on, once the weekly usage resets on January 2.
- YouTube titles have two hashtags now (D304), and `marketing/sounds.md` lists the songs Angad wants, turned down low (D305).
- Instagram is a creator profile now, so songs work there, and Claude adds them on his iPhone through iPhone Mirroring (D307).
- **Trial reels (D308):** 1 and 2 went up December 28 and are on the dashboard as their own kind, Trial reel. Trial 1 also went to the Facebook Page by mistake (Instagram's "Also share on" was on), and its song fades out over 38 seconds. Trial 3 is a draft on his iPhone with its caption: he picks the song and shares it, with Facebook turned off. Then add its link.
- **The first software video (December 28, 7 pm) is approved** (`marketing/my-videos/soft01.py`, 31 seconds). YouTube is scheduled for 7 pm, without a song. The Instagram reel uses GONE, GONE from 4:37, the real song, because Instagram has no instrumental of it. Every post goes up from RemitBridge with angad.buildz as the collaborator (D309).
- **Day four is up on Instagram and Facebook** (December 28, 4:35 pm), shared from the draft on his iPhone with GONE, GONE at 8, the approved "over 16%" cover and angad.buildz invited as collaborator. He posts the TikTok copy.
- **B-roll:** what he films goes in Drive under RemitBridge, 04 Videos, B-roll, named with the number on the "B-roll to film" list. Copies to cut from are in `marketing/my-videos/work/broll-own/` (this Mac only). Clips 1 to 6 are done. The October recordings in "CAC Video" show the old dark green app and his email, so don't use them for clips 38 to 50.
- **Clips 38 to 50, the app on his iPhone, were filmed December 28** through iPhone Mirroring: 21 upright files (1080 by 1920, no sound), in Drive and in `broll-own/`, with his name and email cropped out. **Clip 42, scanning a pretend receipt, is the one left:** the app's photo access went to Full Access during the recordings, maybe by a stray key of Claude's, so ask him before using it. The receipt to use is `site/review/sample-receipt.jpg` (delete the scan afterwards). Clip 47, the first questions, was filmed from a web render of the app's own code, because his phone only shows those to somebody new, so it has no clock or battery at the top. Clips 39 and 40 have the keyboard's Done key covered.
- RemitBridge's TikTok is already a personal account (checked December 28: the business switch is off), so the full music library is open to it and the account type isn't why views are low.
- **TikTok support, December 31, 4:37 pm:** a new low views ticket is in for @remitbridgelabs and In progress. Account check on his phone found no outstanding issues, yet 9 posts in a row (December 27, 1:39 pm to December 31, noon) have 0 views, with 0% from For You over the week. To open a ticket: tiktok.com/support, Chat with us, type "I want to talk to an agent", then Submit a ticket; it takes 140 characters. The first ticket was closed December 28 with a stock answer about suspensions. The collaborator ticket is under angad.buildz, which the connected Chrome isn't signed in to, so its last known status is still December 28's: In progress, no reply.
- Day three and "Who do you send money to?" are posted on Instagram, Facebook and YouTube (Angad does TikTok for videos with his face).
- Scheduled on the platforms, December 28 to January 1 (D298): the 8 am AI videos on all four, the noon carousels on Instagram, Facebook and TikTok. The December 28 carousel has 11 slides and Meta's page takes 10, so it went up from his iPhone at 4:03 pm that day. His iCloud is full, so files reach the phone by dragging them onto the iPhone Mirroring window with Photos open, never through iCloud. Notes: `marketing/dashboard/data/scheduled.json` (this Mac only).
- **Checked on each platform after a crash, December 28, 3 am:** Instagram and Facebook are scheduled through January 6, TikTok through January 8, YouTube through January 2. YouTube stopped at its daily upload limit, which lifts after 24 hours or once he verifies the channel. Still missing: YouTube from January 3.
- The REMIT reply is one message for every post now, the app and the website (D299), so leave it alone.
- Still by hand when each post goes live: the angad.buildz collaborator, `dashboard.py posted`, then `feed.py`.
- Waiting for his OK: day four with sound effects and no music, at his request (December 28, 4 pm), and the January 27 AI video.
- The hooks guide has a new part 16 from a test of 3,098 Shorts (D300). On Sunday, January 3, work out our normal and our hits again.
- Next: schedule from January 2 on and draw story 35 (January 28), once the weekly usage limit resets on January 2.

## 2026-12-27: email sign-in fixed, and guest sessions counted (D288, D289)

The missing code was a typo (`gmail.con`), and the app now asks about those. The code screen and email are redrawn. Seen in a web render in light and dark; pasting and autofill haven't been tried on a phone.
1.2.0 (16) was built before this, so **don't submit build 16**: use 17 (both finished 2026-12-27). The guest sessions migration is live (2026-12-27). The new email is live too (Supabase, Authentication, Emails: Confirm signup and Magic link), and a real code arrived with the code in its subject.
Store status: **1.2.0 (17) is live on the App Store, and 1.2.1 (20) is waiting for Apple's review** (2026-12-27; it releases itself, and Apple agreed to expedite it). 1.2.1 stops RemitTok playing two videos at once (D302): never set `playbackRate` on a video that isn't playing, because on an iPhone that starts it. Builds need about 500 MB free on the Mac, or the upload fails. Google Play: 17, the new pictures and the new content rating were sent together the same day, and also go live by themselves.

## 2026-12-27: carousels for January to March (D286, D287)

Angad wants all 83 carousels from January 1 to March 24 made before anything else. Words are in `marketing/stills/posts/*.mjs`, pictures in `marketing/dilemmas/story4NN.js` (400 plus the day of the year), and `marketing/stills/sheet.sh <id>` lays a finished one out on one page to check.
Each goes to the dashboard for his OK. A finished fintech news carousel (`news-western-union`) has no day yet.
After the carousels: new voices and new pictures for the 7 AI videos he hasn't approved (January 9, 10, 12, 13, 14, 16, 17), then the other 65. The disk is nearly full, mostly from memory swap, so check `df -h` before drawing: a full disk cuts files off.

## 2026-12-26: a cleaner look for the app, going out as 1.2.0 (D284)

Angad said yes, so the look modelled on the two websites is in `main`, and 1.2.0 carries it together with RemitTok's likes, comments and 2x (D281). Checked in a web render at phone size: light, dark, Hindi on a narrow phone, onboarding, the receipt steps with a made-up receipt, and text at
double size. Not seen on a real phone yet. The store pictures are redrawn (7d0b137).

## 2026-12-27: his talking videos go on TikTok from angad.buildz (D285)

A second Chrome profile is signed in to TikTok as angad.buildz and has the Claude extension; its upload page opens, and nothing has been posted from it yet. RemitBridge's TikTok stays in his usual profile. Two browsers are connected now, so pick the right one (`list_connected_browsers`, `select_browser`) and read the account name on the page before posting. The names Browser 1 and Browser 2 swap around, the ids don't. The first one due is day three, December 27 at 4 pm, once he has filmed it.
The ElevenLabs voice for the other 65 AI videos is his to sort out; he said not to worry about it for now.

## 2026-12-26, night: AI videos through January 18 (D282, D283)

Seven new ones are finished and wait for his OK on the dashboard: January 9, 10, 12, 13, 14, 16 and 17 (stories 19 to 25 in `marketing/dilemmas`). With the ones he already approved, every 8 am AI video through January 18 is made. **The next 65, January 19 to March 24, wait for a voice:**
he applied for ElevenLabs' student plan and will say when it's on. Then record the scripts in date order and make them from the real voice, starting at story 26. Don't draw them before the voice is there (his call).
Nobody has listened to the seven new ones' music, only measured it. This Mac runs out of disk while two videos render, and a render can freeze when it does: check for 1 GB free first, and if `work/silentN.mp4` stays at 48 bytes, stop it and start again.

## 2026-12-26: likes, comments and 2x on RemitTok (D281)

Built and tested in the app. The database side is live (2026-12-26, smoke test 93/93); people get it with the next store builds. The five migrations Angad had run by hand in the SQL editor
are now marked as applied, so a plain `supabase db push` works again: never use `--include-all`. Admins review comments in Account, Admin, Comments. Not tried on a phone yet: holding a full video for 2x over the phone's own player, and the keyboard
under the comment box. Before the next submission, change the store answers (`docs/store/listing.md`, "RemitTok comments"). Privacy policy and terms are updated, so signed-in people are asked to agree again.

The website has the same since ffaf011: 2x, likes and comments are live on remitbridgelabs.org/remittok, with its own migration pushed the same day and the refusals checked by curl. **Angad said not to submit the app to either store yet** (2026-12-26). The parts for signed-in people there haven't been tried in a browser.

## 2026-12-26, evening: what's up and what waits (D278)

A power outage took out the 8 am, noon and 4 pm times, so everything went up in the evening instead. **All of December 26 is up:** the prize video, day one, the $200 carousel (not on YouTube), "What's the catch?" and day two.
Links are in `posts.json`, and the videos are in RemitTok. Day two was cut again before it went up, because four of his seven clips, his real hook among them, had been missed in Drive: **list every clip in Drive before cutting.**
**Next:** "Did you eat?" at 8 am December 27 (approved), the carousel at noon (approved), then day three at 4 pm and "Who do you send money to?" at 7 pm, which he still has to film. He approved every post that was finished by the evening of December 26, through January 8's AI video and three later ones.
Meta Business Suite takes at most 10 pictures, and December 28's carousel has 11. Instagram is signed out in his Chrome but signed in as remitbridgelabs in Claude's built-in browser, so invites to angad.buildz go from there (the reel's menu, Manage post, Edit, Add collaborators).

## 2026-12-26: website numbers on the dashboard (D275, D276)

The posts dashboard has five tabs. Analytics opens on Overall, one page of impact numbers with text for applications (D277); its prices, countries, companies and articles update by themselves. Website shows both websites. It starts from a reading Claude took by hand on December 26. **It updates by itself only once Angad
connects a Vercel token there.** App (D279) shows store downloads: Apple's through its key, Google Play's is linked without one (D280) but still refused with a 403 on 2026-12-26, so no numbers from it yet. Overall is a board of graphs. The song list is all well-known songs now, and he still has to decide whether to use them, because of Instagram's rule on business use.

## 2026-12-26: visits to the app site (D274)

app.remitbridgelabs.org counts visits with Vercel Web Analytics: the numbers are in Vercel, project remitbridge-app-site, Analytics. `site/build.mjs` adds the script to every page.
**Vercel only builds when the last commit of a push changes `site/`** (`ignoreCommand` in `site/vercel.json`), so push a site change on its own or last.

## 2026-12-26: his own videos (D273)

Day one, day two and "What's the catch?" are cut from his takes by `marketing/my-videos/cut.py`, with real stock footage over him. Finished files and footage stay on his Mac (`work/`, git-ignored).
The dashboard shows a 1080p copy of a video of his until it's posted, then the small one. Each needs his OK there before it goes up. The carousels for December 27 to 31 are made; December 28's has 11 slides, which Meta Business Suite may not take.
This Mac has well under 1 GB free, so finished copies share disk space (`cp -c`) and old renders get deleted. Stop-motion paper in his videos (D271, below) is over.

## 2026-12-25: posting started, a week early (D252 to D256)

The plan runs December 25 to March 24. `calendar/plan.py` holds the dates, the times and who films what when; post ids are the date plus 1 (AI), 2 (Angad),
3 (carousel) or 4 (misc), so moving the plan renames them everywhere, including pictures and videos in `dashboard/data`. The dashboard has a month, week and day calendar, the scripts,
and "When you post" in Results. **TikTok can't be scheduled from the computer** without letting it keep the videos on its servers, which Angad hasn't been asked to
accept, so somebody presses Post at the time. Instagram is the same; YouTube and Facebook schedule fine. The lab's story film is `film/story` in the website repo.
No more carousels until he approves the example, which is December 26's in the new informational style (D258). The $905 billion one for December 25 is redrawn in it too. **Tonight and tomorrow (written 9 pm, December 25):** the 4 pm video and the lab's story film are up on all four
platforms, the film on TikTok without the brand label as a test (D270). The $905 billion carousel is up on Facebook, and Instagram waits on Angad adding a song from his phone (the slides and caption are in Drive). Every caption was cut to two
sentences (D267), so the nine finished posts left needed his OK again; he gave it on all nine that evening. December 26's AI video ends on the scam check (D264). Days one and two were rewritten
again, less about him (D263). The AI videos for December 27, 29, 30 and 31 are made (stories 10 to 13, endings 95 to 97) and wait for his OK on the dashboard; nobody has listened to them yet, only measured the sound. Next to make: January 2.
**Carousels are 1080 by 1350 now (D272).** The $905 billion one went up on Instagram and Facebook together on December 26, without a song. The two older copies in the old size went to Facebook's trash the same night, at Angad's word (kept there 30 days). December 26's carousel was redrawn, so it needs his OK again.
**REMIT comments** get the same message on every Facebook and Instagram post, the app and the website (D299). The steps to change it are in
`marketing/dashboard/README.md`. Tested with a real comment on Instagram on December 25: the DM came in about ten seconds. Facebook's hasn't been tried, because a comment there would show his own account. The Google Doc of captions has the old, longer ones and says so.
**How his own videos look:** real paper in his hands (D271, `marketing/filming.md`, days one and two piece by piece). He approved it on December 25 after a mockup, and rewrote day one's script himself, twice; it now opens on the torn $200.
The dashboard now has six tabs (Claude has the repeating jobs and the song list, D265), and Angad can rewrite any script he films on it (D259). Keep `dashboard.py watch` running while a session is open, or his notes
wait until the next `live`.

## 2026-12-24: the app website redone, with About and Full lab (D236 to D238)

`site/index.html`, `about.html` and `lab.html` share `landing.css` (layout), `motion.css` (what each step of a demo looks like) and
`motion.js` (when). A demo is a list of waits; the CSS answers to `.s1`, `.s2` and so on. **Compare and Remmy cut their screenshots into slices
by position, so replacing `compare.webp` or `remmy-chat.webp` means redoing the `--t`/`--h` numbers in `index.html`**, the figures in the example
receipt and the WhatsApp exchange, and the "checked on December 23, 2026" line. `screens/lab.webp` is a picture of the lab's home page and
goes stale when that page changes. Checked in Chrome from 320 to 1280, with reduced motion and with no script. Not tried on a real phone.
First screens are sized from the window (`--sh` and `--pw` in `landing.css`, D239); check 1280x720 after changing anything above the fold.
The next app version carries the new privacy date, so signed-in people will be asked to accept again.

## 2026-12-25: smaller Android code, version 1.1.1 (D257)

Code shrinking is on for Android release builds (`expo-build-properties` in `mobile/app.json`). The store build is 1.1.1 (15), 753c013c on EAS; Angad tried the
phone build of the same code the same day ("It all works"), and it was sent to Google Play for
review that evening (full rollout, no warnings, 41.1 MB to download, 11.3 MB less than 1.1.0). It goes live on its own once approved. Tests, typecheck and lint passed after shrinking was turned on; the last two keep rules came after that. Google asks for at least 25% of the code renamed: 1.1.0 had 1%, this file has 93% of its classes renamed. If Android
crashes after 1.1.1, look here first: receipt scan and its black boxes, Google sign-in, RemitTok, saved items, rate alerts. Turning shrinking off is the two `true` values.
Waiting for a later version: 12 small Expo package updates (`npx expo install --check`).

## 2026-12-25: version 1.1.0 sent to the stores (D250)

**Apple:** 1.1.0 (15) submitted, "Waiting for Review", up to 48 hours. It releases on its own once approved. **Google Play:** 14 (1.1.0)
sent for review the same day, full rollout, and **live since 3:40 PM that day**. Angad had to
drag the .aab in (145 MB; Claude's browser tools stop at 10 MB). Its one warning, no deobfuscation file, is the optional one 1.0.0 had.
Both builds are from commit 9493484 and were opened to check that RemitTok is inside. 256 of 256 tests pass. RemitTok has not been tried on a real phone.
**The App Store pictures were half old:** the approved set (D217) was only in the large-iPhone slot, and the medium one, which most iPhones use, still had
October's. `iphone-6.3` (1206 x 2622, resized from `iphone-6.9`) now fills it in all four languages through `mobile/store.config.json`. After any redraw,
make that folder again. Also seen: Apple's new age rating questions are due 2027-01-15, and Play wants code shrinking by February 2027 (docs/todo.md).

## 2026-12-25: RemitTok (D246)

The list is `site/videos/feed.json`, written by `marketing/dashboard/feed.py` and live at app.remitbridgelabs.org/videos/feed.json. **Run `feed.py` after
each `dashboard.py posted`**, and a new video shows up with no app update. In the app: `src/app/remittok.tsx` (the scroll and Full videos),
`src/app/video/[id].tsx` (the full player), `src/lib/remittok.ts` (reads the list, drops anything it can't show or that isn't on our site), and a Watch
row in Learn's library. Checked in a web render at phone size: it plays, only the video on screen makes sound, and the whole frame fits.
**Not tried on a phone yet.** `expo-video` is a native module; the 1.1.0 store builds 14 (Android) and 15 (iPhone) are the first with it. Expo Go has it.
The app doesn't run on the web as it is: `getLastNotificationResponse`, `isBoldTextEnabled` and `Image.resolveAssetSource` each need a guard
for a render, which was put in and taken out again. The website's page is live at remitbridgelabs.org/remittok (website repo, c0e9348).

## 2026-12-25: connecting the platforms, and the Overtime look

Angad asked Claude to connect the analytics from his computer. Everything up to the keys is set; keys, sign-ins and new accounts are his.
YouTube: the Data API is on in the Google Cloud project, and the key form is filled in, waiting for Create. Instagram: the Meta app has the basic and
insights permissions, and `remitbridgelabs` was invited as an Instagram tester; the invitation has to be accepted from that account, then the token is
made under "API setup with Instagram login". Facebook: the app has `pages_show_list`, `pages_read_engagement` and `read_insights`, and the Graph API
Explorer is set to ask for only those. TikTok: needs a developer account, which he has to sign up for. The Meta app is the live WhatsApp one; its
WhatsApp use case wasn't touched. Later the same day: YouTube and
Instagram are connected, and all 9 posts read on each. TikTok's app is built: "RemitBridge posts" on
developers.tiktok.com (owner: Individual, under the RemitBridge Gmail), with a sandbox called Dashboard: Login Kit, the dashboard's callback address,
`user.info.stats` and `video.list`. Connected 2026-12-25, and it returns video numbers (all 9 posts). Facebook is connected too (2026-12-25, all 9
posts), so all four platforms read on their own. Its key has no end date, but its access to the numbers ends 2027-03-25; the dashboard warns a week before. Before that, two tokens came back with only the WhatsApp permissions: the Meta app uses Facebook Login for
Business, which gives Page permissions only through a login configuration. "RemitBridge posts" (1677500560512166) fixed it.
The dashboard also has a Docs page: every Google Doc Claude has written for Angad (D247).
Carousels: `marketing/stills`, in two styles (D258): one big sentence, one small one and a paper picture a slide, and big photos for fintech news only. Voice credits: D244.

## 2026-12-25: the hook guide, the calendar and one Drive folder (D248)

- **Hooks:** `marketing/hooks.md`, also a [Google Doc](https://docs.google.com/document/d/1ifW3mACzS-PZ1oQrWtLMrFB-vDsXTT5OjhbRDCk7Wdk/edit). Read it before writing a script, caption or carousel. The short version: open on a
  feeling or a person, never on "fees". Not checked: which sounds and voices work. January's scripts open by its rules since 2026-12-25
  (D251). February and March's short scripts and AI videos still have their old openings.
- **Calendar:** the dashboard's Calendar tab shows all 360 posts.
- **Drive:** everything is in "RemitBridge" in Angad's personal Drive (the old "RemitBridge Final Videos" folder, same link), and the RemitBridge
  account can edit it: 01 Plans and research, 02 Scripts, captions and blog posts, 03 Emails and posts to send, 04 Videos (with his raw footage),
  05 Pictures and carousels, 06 Older versions, and RemitBridge Labs (the company papers, still owned by the RemitBridge account). The full-quality trailer and demo are only on his Mac, too big for Claude to upload.
- **He wants the outro changed on all eight AI videos:** the brown at the end doesn't match our colors (his notes on 2027-01-04-1 and 2027-01-08-1).
  **Done 2026-12-25:** redrawn in `story99.js` in our greens, and on all eight after he saw it on one and said yes. The dashboard plays the new ones and
  asks for his OK again on each; the Drive copies are replaced under the same links. The old outro is in `work/outro-1`, on this Mac only.
- **Home tab (D249):** the dashboard opens on today and the next two days, with Approve buttons. 

## 2026-12-24: the posts dashboard, and four posts a day

Angad's new plan (D241): each day an AI video with a voice, him explaining something, a carousel, and a misc post. 360 posts, in
`marketing/calendar/calendar.json`, made by `plan.py`. The dashboard is live at https://remitbridge-posts.vercel.app,
behind Angad's Vercel sign-in (D240, D242). Each post needs his OK before it goes up: `dashboard.py ok <id>` first, always. The eight finished
paper videos are waiting for it. How it works: `marketing/dashboard/README.md`.
He asked for the dashboard and post pages first, then scripts, and no thumbnails yet.
Done: Posted, Scheduled, Needs you and Analytics, a page for every post, his 93 short scripts, and the part that gets numbers from the platforms.
Then the words: `voice.md` (all 82 new AI videos), `long.md` (January's four long videos, whose five parts are also the clips) and `captions.md`
(January), all in `marketing/calendar`. Left: long scripts and captions for February and March, making the posts, and thumbnails when he says go.
Posts that aren't made show a blank picture. All four platforms are connected since 2026-12-25.
For him to decide: where the AI voice comes from, since the free allowance doesn't cover 82 videos at once.
The Google Docs for the calendar and for recording session 1 are out of date; the dashboard replaced them.

## 2026-12-24: samples of the new post types, and the dashboard on hold

Angad asked for samples before the January posts are made. Sent the same day, none posted: a silent true or false short (story 101), an app
screen short on Yearly cost (story 102), the swipe-through for blog post 1, a word card and a question post (all story 201). They are in
`marketing/dilemmas/work/samples` and `work/p1b` on his Mac, not in git. How to make more: "Silent shorts and picture posts" in
`marketing/dilemmas/ADDING-A-STORY.md`. Price checks can't be sampled early, since their prices must be checked that week.
The dashboard is not started: he asked for free tools to be looked at first. Findings: `marketing/analytics-tools.md`. Next: his notes on the
samples, and which tool.

## 2026-12-23: RemitBridge's Google Docs moved to the RemitBridge Drive (replaced on 2026-12-25 by D248)

Eleven docs that were in Angad's personal Google account now belong to remitbridgelabs@gmail.com, in its My Drive: the
marketing plan, Marketing ideas, Customer research, Facebook group posts, Emails and posts to send, Captions to copy,
Nonprofits for a pilot, Why other apps rank above RemitBridge, Blog Posts, Remitbridge App and Hindi App Corrections.
Links are unchanged and his personal account can still edit them. The videos stay in his own Drive folder "RemitBridge
Final Videos". Make new RemitBridge docs in the RemitBridge account; the Drive connector signs in as his personal one.

## 2026-12-24: the story film, Angad's five changes made

His grandparents and he are paper cutouts now, the letter has a made-up address, a stamp and a postmark, and two lines are new (D222).
The new lines came from a second ElevenLabs take (`narration-fix.mp3`, not in git; word times in `words-fix.json`), which
`narration.py` puts into the first one. The blockchain shot moved about half a second later to fit, and the film is still 1:59.
Same file on his Mac: `marketing/story-video/RemitBridge-story-handmade.mp4`. He called it final the same day. He put the full file in the
"RemitBridge Final Videos" Drive folder himself (Claude can upload only up to 10 MB). The free ElevenLabs voice stays (D223). Claude set it up on
Instagram and YouTube and stopped before posting (D224). Instagram refused the first try with "post could not be shared", no reason
given, so it was loaded again from a fresh 30 fps copy, and he shared that one: it is live on Instagram. Angad published it on YouTube the same day.
He verified the channel's phone number, and the custom thumbnail from `thumb.js` (the last page with Remmy, "the story of
RemitBridge") is on the video. Description links aren't clickable until YouTube's further channel verification is done (optional).
Next: TikTok, then he records `script.md`.

## 2026-12-24: the story film, handmade version sent

Rendered in full (1:59) and sent to Angad: `marketing/story-video/RemitBridge-story-handmade.mp4` on his Mac, not in git. One paper
table, jumpy hand-placed motion (D220), his grandparents' photo, and photos of real objects instead of drawn ones (D221). Sources
are in `marketing/story-video/photo-list.md`. Nothing is posted. Next: his notes, his own India photo if he wants one, how he says
his name, and the ElevenLabs license choice; then his recording of `script.md`. The first version's code is in git at 6fda890.

## 2026-12-23: the story film, narrated version made

Two versions (D219). The narrated one is done, 1:59, cut-paper stop motion made in code: `marketing/story-video/README.md`
says how to rebuild it; the film is `marketing/story-video/RemitBridge-story-narrated.mp4` on Angad's Mac, not in git. Nothing
is posted. Next: Angad's notes, how he says his name in it, and the ElevenLabs license choice; then his own recording of `script.md`.

## 2026-12-23: the RemitBridge story video (the first-person version, waiting for his recording)

Modeled on Wise's "The Wise Story". The voiceover script is `marketing/story-video/script.md`: about 400 words, two minutes, first person,
read by Angad (ElevenLabs is the backup), no face. Second version: long spoken sentences, with the jokes in the pictures. Waiting on his edits, two facts only he can confirm (listed at the end of the script), and his recording.
No pictures or animation exist yet.

## 2026-12-23: version 1.1.0 and the store listings (D213)

**Google Play:** the new text, trailer, pictures and banner went live 2026-12-23 with Angad's yes (D218), without an
app version. The public page has been live since 2026-10-23; the "internal beta" label
showed only for Angad's own account, the one tester on the internal track, and that track is now inactive.
**App Store:** the new name, subtitle, keywords, promotional text and description are in App Store Connect as version 1.1.0,
entered with `eas metadata:push` (its key is on EAS, so no Apple sign-in is needed). Nothing is submitted and no build is attached.
**In the app:** a rating box (`mobile/src/lib/rate-app.ts`) and all five languages declared to both stores. Not tried on a
phone yet. The 1.1.0 production builds were started 2026-12-23.
**Flyer:** `marketing/flyer/` (`node marketing/flyer/build.mjs uwkc`); the QR code reads back as /p/uwkc.
**Other languages (D214):** Spanish (Mexico), Vietnamese and Hindi pages are on the same unsent App Store version.
**Pictures (D217):** the third set, laid out like the Duolingo listing Angad sent: eight, for phones and tablets, plus Google
Play's banner, in `marketing/store-pictures/`. Angad approved them the same day, and both store pages have them
(`eas metadata:push` for Apple, by hand for Google Play). **Google Play's listing was sent and approved 2026-12-23** (D218), and
the public page shows it. Apple's waits for 1.1.0.
**On a phone:** Android build 56d079e3 (preview, 1.1.0) installs directly; the production build is an .aab, which can't.
**Angad's own marketing jobs** are one section of `docs/todo.md`; the `my-marketing` mod shows only that section.

## 2026-12-23: Wise's estimates of other providers (D211)

`engine/src/remitbridge_engine/adapters/wise_estimates.py` reads Remitly, Western Union, Xoom, WorldRemit, OFX, PayPal,
Wells Fargo and Chase from the answers the Wise adapter already gets, once a day. **Live
2026-12-23:** the migration was run in the SQL editor at Angad's request, and the first run published 344 prices on 20
routes. Smoke test 83/83. Installed apps show the source as "Wise estimate"; the translated label comes with the next build. No Wise token for now (D212).

## 2026-12-23: two email addresses only (D208)

The Gmail is now remitbridgelabs@gmail.com, updated across the docs. Launch emails and the newsletter send from
hello@ (both functions deployed 2026-12-23). The live sign-in sender and ImprovMX's
forwarding were changed the same day. The admin account moved to the new
Gmail too. All tested with real emails. The website's
Supabase project had been paused since 2026-12-12, so its contact form was down; resumed 2026-12-23. The website repo's
"Keep database awake" workflow reads from it every other day so it isn't paused again.

## 2026-12-23: outreach drafts, a pilot list, and app store research (D209, D210)

Three files, each also a Google Doc in the RemitBridge Final Videos folder: `docs/outreach/emails-from-home.md` (every
email and post), `docs/outreach/pilot-nonprofits.md` (nonprofits by country, ten to email first) and
`marketing/app-store-research.md` (why other apps rank higher, new listing text). **Nothing has been sent and neither
store listing has changed.** The 19 emails are drafts in the RemitBridge
Gmail; none of the Seattle groups had replied. That connector turns every link into a Google redirect page, so Angad swaps
in the direct link before sending. Remitly said no for now on 2026-11-23 (`docs/outreach/permission-request.md`). The inbox
was cleaned the same day (101 emails to Trash). Supabase paused the website's project on 2026-12-13, by its own email; not checked further.

## 2026-12-23: the app website redone (D203)

`site/index.html`, `site/styles.css` and `docLayout()` in `site/build.mjs`. One landing page of plain
sections with real screens from `site/screens/`, plus `remmy.webp`, a frame of the trailer. Checked at
six widths from 320 to 1440 on every page: nothing scrolls sideways, text contrast passes, keyboard
focus is visible, and it reads without script. remitbridgelabs.org (separate repository) is waiting: its
session couldn't start because the Mac had too little free disk space (it needs about 5.4 GB).

## 2026-12-23: no age limit on hand-checked prices (D201)

The seven-day rule is gone from the engine, the app's offline copy and the site's wording.
`supabase/migrations/20261223000000_no_price_age_limit.sql` changes the `compare_quotes` view;
**live 2026-12-23**, run by Claude at Angad's word through the Supabase CLI, on its own (a plain
`supabase db push` would also run five files the live history doesn't list). Compare now has 305
hand prices on 25 routes. `20261111000000_write_ceilings.sql`
(D197) went live the same way that day; smoke test 83/83. The function half of
D197 went live the same day: `remmy` v15 and `scan-receipt` v32, checked with live requests. `whatsapp`
v45 followed: its help text now says the app is on both stores (no message was sent to test it). Compare, Remmy and WhatsApp all read the view, so no deploy or app
update is needed; the app's offline copy follows with its next build.
`engine/manual/quotes/2026-12-23-weekly-rates.json` has 114 rates: 85 of the 113 moves Angad
confirmed, 21 recovery rows, and 8 from the Nov 5 round where nothing newer exists. Dry run: 131
published (21 of them last week's holds, now measured against their own day), 14 quarantined
(Ethiopia and Nigeria beat mid-market). Held for Angad: recovery rates for Xoom to Uganda
(+8.1%, 4 rows) and Xe to Egypt (-3.3%, 1 row).

## 2026-12-22: the intro video

`marketing/intro-video/` makes a 50-second, 1080p60 intro with sound: $200 crossing a bridge and
losing $12.72 (the World Bank's 6.36% average, Q3 2025, from `figures.ts`), $152.64 over a year,
then Remmy, three app screens and the official store badges. It is a 3D film (three.js in
headless Chrome). `kit.js` has the materials (including the paint) and helpers, `props.js` Remmy,
the coin and the phones, `shadows.js` the people, `world.js` the city, bridge and home, `sets.js` the kitchen,
Remmy's entrance and the app stages, `type.js` the cut-paper lettering,
`film.js` the cameras, transitions and
renderer. `soundtrack.py` synthesizes the audio (no licensed music) and `render.mjs` writes the
MP4 (about 11 minutes on Angad's Mac). README has the commands. MP4s, WAVs and `node_modules`
are gitignored, so the videos are only on Angad's Mac.

Two finished videos: `RemitBridge-intro-v1.mp4` (source at commit `7776687`) and
`RemitBridge-intro-v2-impeccable.mp4` (the current source, with `soundtrack-2.wav`), reworked with
the Impeccable design skill into a hand-painted miniature set with paper lettering (D200). Each has a `-small.mp4`
copy under 30 MB for sending. The app screens were the October store screenshots until D350, and the receipt
is a labeled sample. Angad picked
version 2 (2026-12-23). It is the trailer on app.remitbridgelabs.org (`site/video/trailer.mp4`,
a lighter copy, with its still `trailer-poster.jpg`).

**Social channels (2026-12-23):** The long video is called the "RemitBridge demo"; Angad wants no
mention of the CAC anywhere public. Chrome has two profiles connected: the YouTube channel is signed in on "Browser 2",
his Google Drive on "Browser 1".
 YouTube @RemitBridgeLabs, TikTok @remitbridgelabs and Instagram
@remitbridgelabs are set up. The trailer is on all three, and clip 6 ("How I built it") is on TikTok
and YouTube Shorts. Since 2026-12-24 all nine videos are public on TikTok, YouTube and Instagram, the same on each. Angad's face is
fine everywhere now, and every post with it gets angad.buildz as a collaborator (D234): done on Instagram and YouTube; on TikTok it has
to be added while posting, so it starts with the next post. Links, titles and captions are in
`marketing/social-posts.md`. All clips now use a lower layout, because TikTok's top bar covered the
caption (about y 120 to 245 of 1920). Clips 1 to 5 are rendered on it with the opening and went to Angad
for review; the current versions are in `~/Downloads/RemitBridge/CAC clips`. No emojis in them (Angad).
Clip 1's caption must stay serious. The original recording of the demo shows Angad's email for a quarter second and his WhatsApp
contacts for four frames, so only the cleaned copies in `~/Downloads/RemitBridge` ("RemitBridge demo") may be
posted. Clip 5 had the contacts too and is fixed; `marketing/cac-clips/comp.py` does it now if it's rendered again.
Claude's Chrome upload stops at 10 MB a file and the Drive connector at about 7 MB, so the RemitBridge demo in his Drive
folder is a 9.3 MB copy (1080p, H.265), uploaded through the Drive website. The trailer, clip 6 and
the demo are on TikTok (Angad, from his phone, 2026-12-23), and since 2026-12-24 so are all six clips and the story film (D226).
TikTok had shown them to almost nobody by then; what was checked and what to change is at the end of `marketing/social-posts.md`.

**A or B videos (2026-12-24, D225, D230):** eight cut paper stories in `marketing/dilemmas`. Angad likes the first three; 4 to 8 were
made with five subagents the same evening, and he likes them all ("overall videos are great"). All eight end on the RemitBridge outro (D232: `story99.js`, `join.sh`, `outro.sh`) and are in his "RemitBridge Final Videos" Drive
folder (phone-size copies) and in `~/Downloads/RemitBridge/What would you do` (full quality). None are posted; they start January 1 (D231). How to add one:
`marketing/dilemmas/ADDING-A-STORY.md`. ElevenLabs has about 1,730 free credits left, two more scripts.
All nine TikTok posts carry the promotional label since that evening, as a test (D228).
The REMIT reply is set up (D261). The RemitBridge
Labs Facebook Page is live with all nine videos (D235, `marketing/facebook-page.md`), so all four platforms match. His personal
Facebook account must not be deleted: the Meta business portfolio behind the WhatsApp bot hangs on it.

**Customer research (2026-12-23):** `marketing/customer-research.md` (Google Doc
1uT6ZJgiwgjxOb076TUPJ-RY-kAbRWC5lVy38IsLWWXI): who sends money, with profiles, sources and kinds of video. Angad's
answer (D206): a big push on Indian senders first, then all three groups evenly, and nothing in person.

**Marketing (2026-12-24, D231):** `marketing/plan.md` is the current plan: from January 1 to March 31, three videos and a picture
post a day on TikTok, Instagram and YouTube, plus one post for each of the 29 blog posts in January. Claude posts. Angad reads the
Google Doc copy (Drive file 1w7-JtuMDNouj4iHNKyvLfUevwetFPaSbkFo-dUffVnE), so change both. The day by day list is
`marketing/posting-calendar.md`, made by `marketing/calendar/plan.py` (Google Doc 1EutC6K3902_I0kq_Lw1zD5A9uXklqYesZySx4day8Ks).
**Next:** he records session 1 (15 videos, scripts in `marketing/calendar/scripts-1.md`, Google Doc
1_id8dmcE1bZaORQEpfDa35FH-yjnAcb25CtKG77Fhj4). Claude writes sessions 2 to 8 and makes the 18 new stories, 64 silent shorts, 77 third videos
and 81 picture posts over winter break. None of those exist yet. December 26 to January 3 is a guess at his break.
Every Google Doc for him is a plain numbered list like his Carnegie Changemakers doc; he called the first version, full
of tables, an eyesore. `marketing/marketing-plan.md` is the longer list of ideas, and `marketing/group-posts.md` has
drafts for Facebook groups. Nothing in either has been posted or sent. Videos for his phone are in
his Google Drive folder "RemitBridge Final Videos". He wants Facebook in Safari, which Claude can only read, not
click.

## 2026-12-16: December rates, without screenshots and with October's fees (D198, D199)

Source: `~/Downloads/remitbridge-exchange-rates-2026-12-16-partial.xlsx`, Current rates (409
rows, observed Dec 14–15), turned into `outputs/2026-12-16-weekly-rate/fresh-observations-reviewed.csv`
(Source cell links as source URLs). No row has a screenshot; Angad waived them (D198). No fee
pass ran in November, so the fee window is 90 days (D199) and the Oct 13–31 fees pair. 159
paired into `engine/manual/quotes/2026-12-16-weekly-rates.json` and pushed, which runs the
Scrape workflow's manual publish. Local dry run: 132 published, 6 quarantined (Ethiopia beats
mid-market), 21 held on COP/GHS/KRW/NGN rate-source disagreement. Not loaded: the 113 Confirm
change rows (need Angad's yes) and tonight's `remitbridge-recovery-2026-12-16.xlsx`, which was
still being collected in `/private/tmp/remitbridge-dec13`.

## 2026-11-11: security audit and fixes (D197)

A full audit at Angad's request: database policies, every Edge Function, the app, the engine,
the workflows, the site, dependencies, and the live project with the public key (smoke test
81/81; all 15 server-only database functions refuse the public key; both storage buckets
closed). No leaked key, no way to read someone else's data. The fixes are about floods:
address-based limits in `remmy` and `scan-receipt`, and a migration that keeps events small
and gives them a daily ceiling. Tests: bot 206, receipt 296, engine 114, typecheck, and every
migration plus `local/checks.sql` on a local Postgres.

**All live 2026-12-23** (run by Claude at Angad's word):

1. **Done 2026-12-23.** The migration. `supabase db push --project-ref gmzljjdnwndvqciqicbx`, or paste
   `supabase/migrations/20261111000000_write_ceilings.sql` into the SQL editor and then record
   it with `supabase migration repair --status applied 20261111000000`.
2. `supabase functions deploy remmy --project-ref gmzljjdnwndvqciqicbx`
3. `supabase functions deploy scan-receipt --project-ref gmzljjdnwndvqciqicbx`
4. Tell Claude, who runs `supabase/tests/rls_smoke.sh` (83 checks now; the two new ones fail
   until step 1 is done).

Pushed already (eda1343): the workflow, site header, `.gitignore` and certifi changes, which
need no deploy. The site redeploys by itself with the no-framing headers.

Open, for Angad: the GitHub repo is public (D21 says private, and nothing records the change);
which receipts count toward the observatory's public totals; the Expo Go `exp://` sign-in
addresses still in Supabase's redirect list; Dependabot alerts are off. For Claude, later: the
unused WhatsApp alert endpoint (alerts went push-only in D148), and a Content-Security-Policy
for the site's scripts. The Supabase connector in Claude's app is signed in to a different
account, so Supabase's own security advisor wasn't run; Angad can open it in the dashboard
(Advisors, Security).

## 2026-11-09: Dead ends in Learn (D196)

Angad's dad, on the App Store build: the last sections open the web and lead nowhere. Learn's
"On the website" rows (Research papers, Workshops) opened remitbridgelabs.org pages that say
nothing exists yet, inside the full website. The section is removed, and the blog's one link
to /papers is plain text. Tests 244/244, typecheck and lint pass; not seen on a phone yet.
Needs new iOS and Android store builds to reach people. Account's Support and Licenses rows
still open app.remitbridgelabs.org pages in a browser sheet (working pages, but with the site's
own menu and store badges).

## 2026-11-09: Live on the App Store

Apple approved iOS 1.0.0 (13) the day an expedited review was requested from Rahul Kochar's
account (`docs/outreach/apple-review-status.md`). Listing:
https://apps.apple.com/us/app/remitbridge/id6828251107 (seller RemitBridge Labs, Finance, 13+).
app.remitbridgelabs.org now shows Apple's official App Store badge (`site/app-store-badge.svg`,
self-hosted, from developer.apple.com) next to Google Play on the home page, `/p/<partner>` and
support; badge styles moved to `styles.css`. The WhatsApp bot's "Getting the app" answer no
longer says the app is on its way (needs a `whatsapp` and `remmy` redeploy by Angad to go live).
Google Play: declared non-trader with the provider details public (D195). The main website's /app page got
the badge too (website repo, 94463da).

## 2026-10-28: App Store submission started

Apple finished the organization conversion: the developer account is RemitBridge Labs,
enrolled as Organization (Team ID QS9F7JU6H2). The App Store Connect record exists
(RemitBridge, app ID 6828251107, company RemitBridge Labs, SKU `remitbridge`), its ID is in
`mobile/eas.json`, and iOS 1.0.0 (8) was uploaded with `eas submit` (Angad signed in to Apple
in the terminal; an App Manager API key now lives on EAS, so later uploads need no sign-in).
The store text now says "more than 20 countries", since Compare had prices for 25 that day
and the number moves. Later the same day: the listing text, categories, copyright and version 1.0.0 went up with
`eas metadata:push` (`mobile/store.config.json`, using the EAS API key, no browser); price
Free, US only; privacy answers saved as a draft; age rating 13+ (Apple's 9+ raised to the
terms' minimum); build 8 attached; iPhone shots (resized to the now-required 6.3-inch size)
and new 13-inch iPad shots (web render at 2064x2752; the iPad simulator ran the app but
ignored taps) uploaded. Left for Angad: publish the privacy answers and Content Rights (both
are his attestations), the review account's password, a TestFlight check, then Submit for
Review. 2026-10-29: the review contact is Angad's dad (Rahul Kochar, hello@ as the email).
`eas metadata:push` created the review details with the contact, username and notes, then
failed: Apple's API refuses review details with sign-in required unless the password comes
in the same request. So no review block is kept in `store.config.json` (it would hold the
password and his phone); Angad checks the section, pastes the notes from `listing.md` if
they are missing, and types the password in App Store Connect. Sign-in required and the username were
filled in by Claude; the password is Angad's. The iPhone icon's Liquid Glass effects were
turned off so the bridge reads as flat white (6793578); build 1.0.0 (11) carries it,
uploaded 2026-10-29 and attached to version 1.0.0 in place of build 8. App Review Information is complete (Angad reset the review account's password in Supabase and saved it in App Store Connect). 2026-10-30: the icon was still cut off. App Store Connect clipped each stroke of
bridge.svg to its centre line (square ends, flat arch top). Angad wants the glass look, so the
build-8 glass icon.json is back and the bridge is drawn as filled outlines on the full canvas
(eee2a79); build 1.0.0 (13) carries it. Build 12 (a flat icon, e178162) is not used. Listing
audited 2026-10-30: text, URLs, copyright, review sign-in and contact, 8 iPhone and 8 iPad
screenshots, Finance/Education, 13+, US only, privacy answers (9 types) all in. Content Rights set and
privacy answers published by Angad, and build 13 attached to the version (2026-10-30). **Submitted for review
2026-10-30** (status Waiting for Review) with build 13. Google Play: live in production (release Oct 23, 100%, "RemitBridge: Compare Transfers" by
RemitBridge Labs, public page checked 2026-10-31). Both stores open outside the US except the EU, China and sanctioned countries (D194,
2026-10-31): Apple 147 countries on release, Play 148 plus rest of world, in Google's review. Left: Apple's decision; the icon in App
Store Connect's header (build 8's render) should switch to build 13's once processed. Left: privacy Publish, Content Rights, a TestFlight check, Submit for Review. Builds 9 and 10
were never uploaded (EAS numbering). Upload size: `.easignore` keeps `outputs/` out; the Mac
had about 1 GB free that day.

## 2026-10-24: Google Play badge on the site

The Android app is on Google Play but not yet in Play search. The site links to the listing with Google's badge (`site/google-play-badge.png`) on the home page, `/p/<partner>` and support. iPhone still says coming soon (waits on Apple's organization conversion).

## 2026-10-31: third weekly round, partial (D193)

The collection's browsers failed partway, so this round has 170 rows and 478 checks unfinished.
Source: `outputs/2026-10-30-full-refresh/fresh-observations-reviewed.csv` (the workbook in
Downloads is a view of it). 102 paired into `engine/manual/quotes/2026-10-31-weekly-rates.json`;
dry run 92 published, 6 quarantined (beat mid-market), 4 held on GHS source disagreement. Angad
confirmed the six Mexico change holds: Western Union's two publish (104 paired, 94 in the dry
run); Ria's and Xoom's four have no matching fee yet.

## 2026-10-24: second weekly round (D193)

`~/Downloads/remitbridge-exchange-rates-2026-10-24.csv` (533 rows) paired with the Oct 12–18
fees: 248 rates (the 34 over-2% moves confirmed by Angad, 2026-10-25) in `engine/manual/quotes/2026-10-24-weekly-rates.json`, pushed so the Scrape
workflow publishes them. Local dry run: 202 published, 10 quarantined (MoneyGram and Xe Ethiopia beat mid-market; Ria Mexico and Xe Philippines tripped the anomaly check), 36 held for rate-source disagreement on DOP and NGN (a Manual prices rerun picks them up once the sources agree). Remitly still has no fees on file.

## 2026-10-18: weekly rates with monthly fees (D193)

The price round came back rate-only (fees are checked monthly). New
`engine/scripts/combine_weekly_rates.py` pairs each reviewed rate with the newest matching fee
from the last 31 days; 257 of 486 paired (Xoom and Xe count as bank-account rates, Angad), written to
`engine/manual/quotes/2026-10-18-weekly-rates.json` and pushed, which runs the Scrape
workflow's manual publish. Local dry run: 249 published, 8 quarantined. Next week: run
`uv run python scripts/combine_weekly_rates.py <reviewed.csv> --fees manual/quotes/*.json
--output manual/quotes/<date>-weekly-rates.json --report <somewhere>` from `engine/`.

## 2026-10-18: repo cleanup

At Angad's request, everything for the Congressional App Challenge is gone (`docs/cac/`, the
CAC gap report, the AI usage log, the CAC to-dos), along with the ChatGPT handoff, the
World Bank research data, the website's screenshots (`site/screens/`), superseded build
notes and the finished Learn-games brief. The repo now holds the app, its backend and
engine, the store pages and the store material. Older sections below still name some of
those files; they live on in git history.

## 2026-10-18: only what has data; Learn on the account (D190, D191)

Compare, onboarding and Ask for a route read which routes and ways of receiving have
published prices (`mobile/src/lib/availability.ts`) and offer only those: Uganda, the
uncovered countries, UPI, wallet, card and home delivery are gone, as are the 13
summary-only blog posts and "Coming soon". They come back by themselves when prices
publish; the list is `docs/future-updates.md`. Learn progress is kept with the account in
`learn_progress` and merged on sign-in (`mobile/src/lib/learn-sync.ts`). The privacy policy
is dated October 18. Left for Angad: run `20261018000000_learn_progress.sql` in the SQL
editor and the smoke test (81 checks), redeploy `remmy` and `whatsapp`, then new builds.
**Update, same day:** all of that is done. Android 1.0.0 (12) was tested by Angad and sent
to Google Play for review (US, publishes on approval); iOS 1.0.0 (8) is built and waits on
Apple's organization conversion.

## 2026-10-17: security audit

`docs/security-audit-2026-10-17.md`: no exposed secrets (repo, history, app bundle, EAS
env), RLS smoke test 79/79 live, Edge Function auth reviewed, sign-in settings and phone
storage checked, npm audit sorted (one app-side low issue, waiting on Expo). Fixed: Remmy's
spoofable address limit and fail-open limiters (needs Angad's deploy of `remmy` and
`scan-receipt`), three new smoke checks. Left: drop the `exp://` sign-in addresses after
Expo Go testing.

## 2026-10-17: tablets in landscape, and the terms step (D187, D188)

- Every orientation declared; phones locked upright at startup (`mobile/src/lib/orientation.ts`,
  new module `expo-screen-orientation`, so it needs the next build). `requireFullScreen` removed.
- Play tablet screenshots: 8 at 7 inches and 8 at 10 inches in
  `Desktop/RemitBridge-App-Store/play-upload/`, for Angad to upload.
- Terms and privacy inside the app (`app/legal/[doc].tsx`, text in `src/content/legal.json`
  from `node site/legal-for-app.mjs`; `node site/build.mjs check` fails if it is stale).
  A signed-in account that hasn't agreed sees `app/consent.tsx` until it accepts or signs out.
- 237 app tests, typecheck, lint and the site check pass. Seen in the web render only.

## 2026-10-17: iPad full screen and onboarding reordered (D185, D186)

- The app now declares iPad support (`supportsTablet`, `requireFullScreen`); on wide screens
  `mobile/src/hooks/use-gutter.ts` centers content in a 640-point column, bands stay full
  width. Phones are unchanged. Before this, the dev build ran on the iPad simulator in
  iPhone compatibility mode and worked.
- Onboarding: Welcome, route, About you (`onboarding/about.tsx`: year of birth, newsletter),
  why it matters, sign-up (buttons only).
- Checked in the web render at 834 points; 234 app tests, typecheck and lint pass. Not yet
  seen on a native build: both take effect with the next build, which waits for Angad.
  App Store Connect will need 13-inch iPad screenshots.

## 2026-10-17: history rewritten under Angad's name

At Angad's request every commit on main, remmy, chatgpt/learn-game-modes,
claude/gallant-hopper-51zhhm (and local codex/publish-reviewed-rates-20261014) was rewritten
with git-filter-repo: Angad Kochar (GitHub noreply address) is the only author and committer,
and all 321 Claude co-author lines are gone. File contents are identical; IDs changed. All
four remote branches were force-pushed. Old to new IDs: `docs/commit-id-map-2026-10-17.md`
(the Oct 16 builds' ff6af09 is now 6ba381d). Backups on Angad's Desktop:
`RemitBridge-App-backup-2026-10-17.bundle` and `RemitBridge-App-git-backup-2026-10-17/`.
**Any other clone must re-clone or `git fetch && git reset --hard origin/main`** before
committing, or it will push the old history back. The build worktree at
`/private/tmp/remitbridge-release-ff6af09` still sits on the old commit; remove it with
`git worktree remove --force /private/tmp/remitbridge-release-ff6af09` when done.

## 2026-10-17: Claude reviewed ChatGPT's work; new store screenshots

Claude read ChatGPT's Oct 14 to 16 commits and ran the app. Not ready to submit. Findings and
the ordered next steps: `~/Desktop/RemitBridge-App-Store/NEXT-STEPS.md`, tracked in
`docs/todo.md` ("Before submitting"). The main three: a 5-day-old hand price is "RemitBridge
choice" for India (D179), Remmy calls 5-day-old prices "today's", and the uncommitted
quote-card edit drops the estimate label. Eight new store screenshots per platform
(iPhone 6.9-inch 1320x2868, Android 1080x1920) and an interactive walk-through are in
`~/Desktop/RemitBridge-App-Store/`, captured from the web render (`.claude/launch.json`, now
`--no-dev`, since the dev bundle fails on a React Native devtools import). The capture patches
three native-only calls at load and blocks analytics writes; it doesn't change the repo.

## 2026-10-16: both production builds complete; Google Play verified

Angad confirmed Google Play organization verification fully complete; first-app creation
is available. Fresh store builds from clean committed ff6af09 both FINISHED:
Android 1.0.0 (8), 27908f86-1347-4fd0-9d45-0bfb457f330e;
iOS 1.0.0 (5), b44747b9-818f-4850-a1ad-591e4ceaebc9.
Clean source passed 231 mobile tests, typecheck and lint. Both artifacts' metadata checked;
since superseded by `docs/store/release-builds-2026-10-18c.md`.
User completed Apple signing in the visible terminal. Fixed its npx PATH problem with
/opt/homebrew/bin; after signing, a local ENOSPC upload failure was resolved by removing
only an obsolete EAS CLI download cache and retrying with saved credentials. No personal
files deleted. Signing is still the current individual Apple team, pending org conversion.
No store upload/submission or public release performed. Main checkout's existing quote-card
edit remains unmodified and excluded; temporary build checkout retained for now.

## 2026-10-15: visible Remmy advice disclaimer

At Angad's request, added "Not financial advice" to Remmy's existing localized notice.
It appears on the welcome screen and stays visible during chats. Updated all five
languages; appended only the changed Hindi row for fresh review. No backend changes.

## 2026-10-14: Android feature testing passed

Angad reports testing all new features on his Android and that everything works perfectly.
Record this as user-confirmed Android feature testing. The known setup is the development
app; this does not establish Play-installed production behavior, iPhone testing, or every
adversarial/permission/deletion scenario in the release acceptance checklist. No new bug
reported. An unrelated local change to mobile/src/components/quote-card.tsx was left intact.

## 2026-10-14: Angad confirms publication prerequisites

D-U-N-S received; Apple organization-conversion request submitted, approval pending.
Google Play verification is in progress, not yet confirmed approved. Angad confirmed the
new Hindi additions/choice label review, support mailbox test and his role as reports
reviewer, plus account two-factor authentication and Groq zero-data-retention setting.
These confirmations do not mark legal review, device/build tests, report-delivery smoke
checks, Cloudflare configuration/log inspection or store submission complete.

## 2026-10-14: production deployment explicitly authorized

Angad asked Codex to deploy the two functions. remmy v11 and whatsapp v41 deployed
successfully and are ACTIVE. Live smoke checks: Remmy account navigation 200 with correct
action; malformed body 400; unsigned WhatsApp webhook 401. No WhatsApp messages sent.
This completes the earlier pending function deployment, not store publication. CI for
77475f3 passed, and revised privacy/terms/support are confirmed live.

## 2026-10-14: privacy and publication audit (D180)

Updated app-domain legal/support/overview pages and store listing for Remmy, reports,
privacy identifiers/retention, games, bank funding and choice. Added in-app reply reporting
using suggestions, corrected/versioned consent, safe diagnostic categories and agent-price
parity. Both remmy and whatsapp need operator deployment; commands in launch-checklist.
Six Expo patch updates and Vitest 4.1.11; 785 tests pass, workspace typecheck/lint/site pass,
Expo Doctor 21/21. Full npm audit still has 70 advisories (54 high, 16 moderate, no critical).
Submission is not ready: see docs/store/publication-audit.md and docs/launch-checklist.md.
Separate marketing site remains out of scope; concrete handoff prepared. New Hindi rows
appended without changing previous approvals. No production deployment/build/submission.

## 2026-10-14: unified Compare ranking and RemitBridge choice (D179)

- Eligible manual prices share the standard ranking instead of an Older prices section. Top standard payout is labelled RemitBridge choice. Promotions remain separate.
- Collection time is removed from Compare cards; quote details show the original date/time and source. Seven-day manual expiry remains.
- Badge translations updated in all five languages; new Hindi review row appended manually.

## 2026-10-14: Remmy replay fixed and Compare funding simplified (D178)

- Remmy action execution is tracked with the session conversation by message ID and action index. Reopening the sheet no longer repeats the last navigation; a fresh prompt can run the same command. A regression test unmounts/reopens the chat and verifies both behaviors.
- Compare now has a fixed bank-account funding label and no payment-method selector. Actual quote funding remains filtered to bank_account.
- All 230 app tests and workspace typechecks pass; lint verified before commit. Metro is running in Android development-build mode on port 8082. Reload the installed app to test.

## 2026-10-14: reviewed price collection publication (D177)

- Angad authorized publication of the reviewed collection and seven-day intake from original observation. The Supabase import contains 425 rows: 379 verified, 5 incomplete, 39 skipped, 2 superseded.
- Local CSV matched the database fingerprint (379 verified rows). Preparation accepted 310 and held 69 verified rows with missing methods or route/payout-currency mismatches; all 46 nonverified rows remain excluded.
- Local engine preview: 282 published, 16 quarantined, 12 Uganda rows held for disagreeing reference sources, zero arithmetic rejects. Production publication completed through the push-triggered Scrape workflow (run 38675351253): 282 published, 16 quarantined, 12 Uganda FX holds. Public Compare confirms 279 visible manual quotes across six providers; three published observations are superseded by newer matching quotes. CI 38675351390 passed.

## 2026-10-13: ChatGPT resumes, Hindi approved, Android Remmy testing

- Angad confirmed no new developments and no D-U-N-S number yet.
- His mother approved every Hindi row, including Learn games and Remmy. No wording changes requested.
- No other session is working on the repository. Expo Go is running on LAN port 8082 for Samsung Remmy testing. The 43 Remmy harness tests, workspace typecheck and Expo lint pass.
- Angad confirmed the unfinished Google Workspace was deleted. Free Google account setup for hello@ is in progress, followed by its profile picture.

## 2026-10-13 evening: Remmy hardened, ChatGPT handoff refreshed

- The live failures were model-side: two JSON objects in one turn, Groq's tool_use_failed,
  and gpt-oss reasoning past the token cap. All three are handled now, and failure causes are
  recorded. Compare cards carry the top three checked prices. `remmy` and `whatsapp` are
  deployed; Mexico, Vietnam and "open user settings" answer live.
- `CHATGPT_HANDOFF.md` is updated with a Remmy guide (files, server order, debugging) and the
  current next steps.

## 2026-10-13: Remmy, round 1 of Angad's feedback (D176)

- Screen requests in any wording go through one alias table (`remmy-actions.ts`), with no
  model call; 8 messages a minute per install; the composer rides the keyboard (Reanimated);
  the terms gain "AI answers". App 228 tests, bot 193. Needs `remmy` deployed again; the site
  updates on push.

## 2026-10-13: Remmy, the assistant in the app (D175)

- **Built on branch `remmy`** (from `chatgpt/learn-game-modes`, so it includes the Learn
  games): the hovering button on every tab (`components/remmy.tsx`), the chat sheet
  (`app/remmy.tsx`), the store and actions (`lib/remmy.ts`, `lib/remmy-actions.ts`), and the
  `remmy` Edge Function. `whatsapp` was refactored onto `_shared/agent.ts`; its 152 tests
  still pass. App tests 225, bot tests 159; tsc and lint clean.
- **Live 2026-10-13:** `remmy` and `whatsapp` deployed by Angad. The first live test found
  gpt-oss answering with junk (now a chain failure, 44a53f7) and price questions failing
  the number check (open_compare now returns the prices, 0f26e6e). After that, all three
  test messages answered correctly.
- Expo Go shows it after a reload; no new native module.
- Privacy policy has a Remmy section; Hindi rows added to `hi.md` by hand (Remmy, 2026-10-13).

## 2026-10-12: Android sign-ins fixed, WhatsApp linking confirmed, the newsletter (D169)

- **Android sign-ins (ad1afdc):** expo-crypto's Android `fromCombined` takes only bytes, so
  every Android session was sealed, then unreadable, then deleted; the server saw a signed-out
  caller. Fixed, with a test that fails on the old code. Production build 3d995a29
  (versionCode 3) has the fix; eb1d1d43 and preview a5686cd5 don't.
- **WhatsApp:** Link to your account and SAVE work on Angad's Samsung; Meta approved the
  display name; the bot's Hindi passed his mother's review.
- **Hindi:** her review is finished; `languages.ts` needs her name and the date to drop Draft.
- **Newsletter (D169), built, not live:** an Account switch, an admin composer, two functions,
  `/unsubscribe` on the site, privacy policy and store answers. Waiting on Angad: the
  migration, the two deploys, a postal address before any full send, Resend tracking off,
  Apple's email relay, and a new build. Local migration checks pass, bot tests 152, app 162.
  Later the same day: the migration is live (smoke 76/76), both functions deployed, no
  postal-address block, and an opt-in switch on onboarding's sign-in step.
- **Learn game modes (D172):** six modes built by ChatGPT (Codex) in this checkout on
  `chatgpt/learn-game-modes`, reviewed and finished by Claude (receipt labels no longer give
  the answer away, lesson events restored, tests fixed: 216 pass). PR open; merge after Angad
  checks it on his phone (Expo Go, Metro in the "Metro (Expo Go)" terminal tab).
- **Hindi reviewed (D170)** and **Compare is the first tab again (D171)**. Android production
  build 520e9e31 (versionCode 6) has all of it; 604edbb8 and 92f12877 were canceled for it.

## 2026-10-12: screenshots, Mexico's prices, the code email, WhatsApp replies, store prep

- **Screenshots:** 15 of 18 for the website in `site/screens/`; six App Store shots in
  `docs/store/screenshots/iphone-6.9/`. Taken on a new `simulator` build profile without ML
  Kit (it can't run on Apple Silicon simulators). The three scan shots need Angad's iPhone.
- **Prices (D166):** Wise breaks ties between the two mid-market sources, which had held
  Mexico since Oct 9 and India since this morning.
- **Sign-in email:** redesigned and live (Management API, D53).
- **WhatsApp:** receipt replies in short blocks, tax lines fixed, MXN for pesos, the
  double-counted fee dropped, the agent told to write like a person. Deployed.
- **Store prep:** a sample receipt for App Review, review notes updated, 12 Expo packages
  patched (doctor 21/21, 156 app tests). The production build waits for Angad's Apple
  sign-in, best after the organization conversion.

## 2026-10-12: legal audit (D164)

Sign-in asks the year of birth before a phone's first account (nothing stored but a pass or
block flag on the phone); the site serves its own fonts; the launch email signs with the legal
name. No session replay, marketing email or subscriptions exist. The DMCA agent is Angad's call.

## 2026-10-12: the WhatsApp agent's fallbacks (D163)

`whatsapp` v29: each model call tries Cloudflare (gpt-oss-120b, the first 80 conversations a
day), then Groq's gpt-oss-120b and gpt-oss-20b on the existing `GROQ_API_KEY`, then the plain
bot. A failed provider is skipped for the rest of the conversation. The prompt and the price
tool's output are about 30% smaller. The privacy policy names Groq for bot messages.

## 2026-10-11: Android feedback

Angad tried the Android preview and asked for five things; all are built and pushed
(D153-D156):
- **The scan result** opens on two answers (what it cost, what could have been saved) and
  two buttons (Compare, Scan another). Everything else is behind "Show the details". Each
  step after the first has a back arrow.
- **154 strings** are shorter, in all five languages.
- **Android tabs** are pages in a native pager (`components/pager-tabs.tsx`), so a swipe
  follows the finger. New Android builds: development d41936d6, preview a5686cd5.
- **Redaction** leaves fine print, headings and toll-free numbers readable. Measure it
  with `node packages/receipt/scripts/redaction-report.ts`.

## 2026-10-10: where things stand

- **What's left before the stores:** `docs/launch-checklist.md`. The D-U-N-S number (D&B
  case #11089990) gates both store accounts.
- **The corporation:** `docs/nonprofit-setup.md`. Only the bylaws for now (D150); the EIN is
  put off. The bylaws and first board consent are drafted as Claude Docs, unsigned.
- **Documents:** the RemitBridge Google Drive (signed in as the RemitBridge Gmail, not
  Angad's personal account, which is the one the Drive connector reaches) holds "RemitBridge
  Labs": a read-me, then seven folders (corporate records, registrations, policies, store and
  launch, brand, prices, costs). No passwords or keys go there.
- **Builds:** iPhone development build installed and a real receipt scanned (2026-10-08);
  Android development build runs on Angad's phone; an Android preview APK exists (801115b4).
- **WhatsApp:** business verified; the webhook isn't receiving messages yet (check Configure
  Webhooks in the Meta app), then a real number.

## Status: every MVP screen is built; the database needs one push, and there are no prices yet

The app has all the screens PRD 14.7 lists, in the website's own look (D62, D63):
onboarding (four steps), Compare, quote detail, "not covered yet" with the request form,
the route board, the tools, Learn, Account with saved comparisons and receipts, Add a price
and the metrics screen for admins. The WhatsApp bot is built and tested, waiting on Meta.

It meets the accessibility bar in D70 (AA contrast, the largest text sizes, VoiceOver,
44pt targets, offline prices), and it speaks five languages: English, plus drafts in
Hindi, Spanish, Tagalog and Vietnamese that only development builds show until a named
speaker signs off on each (D69).

What stands between this and a working product, in order:

1. **Few prices.** Wise's come automatically from its Comparison API, with permission
   (D91), every 6 hours. The first run (2026-09-30, Actions run 36767752853) published 20:
   the app shows Wise on all four routes, e.g. $500 to India, ₹47,102, 1.7% total cost. The other seven providers forbid
   automated access (D52): Add a price, or follow up on 2026-10-12.
2. **Sign-in on a real iPhone** hasn't been tried (Apple and Google are enabled, D60, D61).

**Supabase:** project ref `gmzljjdnwndvqciqicbx`. All nine migrations applied (Angad pushed
the last two, `20260930020000_whatsapp_receipts` and `20260930030000_receipt_observatory`,
on 2026-09-30 evening). RLS smoke test: 52/52 after that push. Edge Functions deployed: `delete-account`, `process-prices`, `scan-receipt` (2026-09-30),
`notify-route-launch` and `whatsapp` (2026-10-01; both do nothing until their secrets are set). Not deployed:
`notify-route-launch` (needs `RESEND_API_KEY`), `whatsapp` (needs Meta).

## 2026-09-30 evening (local session, the go-live list)

- `supabase db push --dry-run` listed exactly `20260930020000_whatsapp_receipts` and
  `20260930030000_receipt_observatory`. Claude's `supabase db push` was refused as a
  production deploy; Angad ran it, and the smoke test passed 52/52.
- **The receipt model is going away.** OpenRouter lists `qwen/qwen3-vl-32b-instruct` as
  retired on 2026-10-09 (suggesting Qwen3.7 Plus). One provider serves it: Alibaba Cloud
  Int. (Singapore and China), no prompt training, retention "unknown", $0.104 in and
  $0.416 out per million tokens. Candidates with vision and structured outputs and no
  end date: `qwen/qwen3-vl-30b-a3b-instruct` ($0.15/$0.60), `qwen/qwen3.8-flash`
  ($0.15/$0.47), `qwen/qwen3.7-plus` ($0.32/$1.28). `qwen/qwen3.7-flash` is cheaper but
  doesn't list structured outputs, which D92 requires. The benchmark workflow now takes a
  `model` input to compare them.
- Universal links, app side: `ios.associatedDomains` and an Android intent filter in
  `app.json`, and a `p/[partner]` route that counts the visit and goes to `/`. The page's
  "Open the app" button now opens `remitbridge://p/<partner>`. The
  `apple-app-site-association` file went live 2026-10-07 (Team ID QS9F7JU6H2).
- Disk: 12 GB free.
- `GITHUB_DISPATCH_TOKEN` (Angad, checked against GitHub first) and `WHATSAPP_RECEIPTS=on`
  are set in Supabase. WhatsApp now needs only Meta's four values.
- **WhatsApp is set up** (Meta app "RemitBridge", test number +1 555 184 5383, Phone number
  ID 1399186246604217, system-user token, webhook verified and subscribed to `messages`).
  The verify token was made twice (the first was lost from the clipboard); only the second
  is stored. **But Meta restricted the WhatsApp account at once** (error 131031, "Business
  Account locked"; Business Support Home: "Account Restricted, Duration: Permanent" until
  business verification), so no message can be sent or answered yet. RemitBridge isn't a
  registered business (D49). Update 2026-10-02: RemitBridge Labs' Articles were filed (D141);
  once Washington accepts them, they're what Meta's verification asks for.
- **UI pass (D101, D102), in progress:** Scan is the first tab and the app opens on it;
  Compare moved to `(tabs)/compare.tsx`; rows lead with drawn illustrations (D103, after
  Angad called the first icon tiles "too vibecoded"); shorter captions in all five languages.
  No yellow in the drawings; larger text on Scan. Learn is eight modules built from the
  glossary, with numbered lessons that open on tap (D104); How it works is in Account.
  No yellow anywhere, money colours included (D105). The website's blog is in the app,
  Learn → Blog (D106): `cd mobile && node scripts/port-blog.mjs` re-ports it (needs
  Google Chrome); then rerun the Hindi sheet script. Learn shows progress as a path of
  modules with Continue (D107, kept on the phone); saved comparisons and checks have
  their own screen, reached from Tools, Compare and Account (D108); the drawings have
  depth (D109).
- **2026-10-01, later:** the Wise thank-you and seven partner emails sent; `host.exp.Exponent`
  removed from Apple sign-in (D116); providers' terms read in a browser, Instarem cleared,
  the World Bank survey found (D115). Then, with Angad's yes: the Instarem adapter (20 of
  20 live quotes through the gate locally) and the survey's US rows in `research/` (D118).
- **2026-10-02, night: RemitBridge Labs (D141).** The operator's public details in one file,
  `site/site.config.json`, read by the site's new build step (`site/build.mjs`, run by
  Vercel), the app, the functions and the engine. Footer on every page with the © line
  (legal status gated by `INCORPORATED`), Contact and support page, new privacy policy and
  terms (drafts pending legal review), Terms and © in the app's Account tab, the blog's
  author name, `LICENSE` (MIT), `OWNERSHIP.md`, `CONTRIBUTING.md` (DCO). Research receipts
  now end after 24 months: needs `20261003010000_research_retention` run in the SQL editor,
  then `scan-receipt` deployed (not before: the new code gives research receipts an end
  date, which the old database rule refuses). The contact email stays the Gmail until Angad
  confirms hello@remitbridgelabs.org forwards.
- **2026-10-02, evening: limits on AI spending (D140).** App: 10 scans a day per phone, 10
  per account, 100 per network address (plus 30 an hour). WhatsApp: 10 receipt photos and 100
  messages a day per number (plus 30 an hour). Overall: 200 model calls a day beside 2,000 a
  month. Live: Angad ran the migration in the dashboard's SQL editor, with a row in
  `supabase_migrations.schema_migrations` so the CLI counts it as applied (`supabase db push`
  from his Mac kept failing with "connection reset by peer", likely his network, while
  Supabase also reported US East latency). Both functions deployed; smoke test 66/66.
  If `db push` keeps failing from that network, the SQL editor plus the history row works.
- **2026-10-02: rate alerts by WhatsApp (D139).** Numbers kept sealed only while a chat is
  linked; the alert job hands WhatsApp alerts to the whatsapp function; template text in
  `docs/whatsapp-templates.md`. Needs `supabase db push` of `20261002020000_whatsapp_alerts`.
- **2026-10-02: WhatsApp in the app (D138).** Linking by one-time code (no number stored),
  SAVE and UNLINK in the bot, Chat on WhatsApp in Account (development builds until
  `whatsapp_live`). Needs `supabase db push` of `20261002010000_whatsapp_link`.
- **2026-10-02: off the legacy keys (D137).** Everything runs on the newer keys; SSL
  enforced; the sign-in hook on; smoke test 58/58. Legacy keys disabled and the HS256
  secret revoked by Angad the same night; the old key now gets 401.
- **2026-10-02, early: gamified Learn (D136).** Lessons with cards, quizzes, XP, combo,
  streak and a finish screen replace the fold-out definitions; the dropped-first-tap cause
  (Reanimated `entering` animations) found and removed app-wide.
- **2026-10-01, late night: security pass (D135, `docs/SECURITY.md`).** Live now: email
  confirmation on, sign-in redirects narrowed, scan-receipt and whatsapp redeployed (image
  check, per-address limit). In code: encrypted session on the phone, Apple nonce, photo
  files deleted after OCR, Android backup off, privacy policy updated. Waiting on Angad's
  `supabase db push` of `20261002000000_security_hardening` (password sign-in refused via
  a token hook, rate limits, pg_cron deletions, function grants); then switch the hook on
  (`hook_custom_access_token_enabled`, uri `pg-functions://postgres/public/custom_access_token_hook`)
  and run the smoke test. The legacy JWT secret was printed into the session and must be rotated.
- **2026-10-01, night:** blurry receipts are turned back with a reason, calibrated on synthetic
  receipts at increasing blur (D131); springs and smoother motion across the app (D132); the
  "Read by AI" line removed from the confirmation screen (D133). Checked in the simulator:
  buttons, the Compare selector and the preview screens.
- **2026-10-01, evening:** the 13 receipt extractors written by Claude at Angad's request
  (D130): 47 of 47 on the fixtures, 97.8% accuracy and 99.0% precision on 60 OCR'd synthetic
  receipts on the first run. The scan now calls the model only for what the rules miss or
  doubt. `scan-receipt` redeployed with them the same evening. El Centro de la Raza's site was
  down (connection reset from this Mac and from outside), so its form waits.
- **2026-10-01, afternoon (accounts on hold: Angad's dad will hold Apple and Google until
  Angad is 18):** store pack in `docs/store/listing.md` and build config tidied (D123);
  scanner screens previewable in Expo Go via Account > Preview the receipt screens (D124);
  Hindi glossary drafted, 840-line review sheet (D125); Learn's mountain (D122); Paysend
  cleared but not built (fee on top, see `docs/MANUAL_RESEARCH.md`). This Mac was on a
  network with an iboss filter that blocks app.remitbridgelabs.org and changes the LAN
  address; open Expo Go with `exp://127.0.0.1:8081` from the simulator when that happens.
- **Swipe between tabs (D120) and motion (D121):** a sideways swipe changes tab; tab bodies
  rise in on focus, Compare's cards arrive in turn, bars fill, segmented choices slide.
  `components/motion-views.tsx`, `lib/current-tab.ts`. One swipe over Learn's path didn't
  register in the simulator: check on a phone.
- **What you could have kept (D119):** the receipt result now names the cheapest way we had
  prices for to send the same amount, and the difference in true cost. Pure logic in
  `packages/receipt/src/result.ts` (`bestOption`), fed by `scan-receipt` (`cheapest`). `scan-receipt`
  deployed 2026-10-01 (it answers); not in the WhatsApp reply yet.
- **Rate alerts (D113)** and a greeting (D114) are live. Angad pushed
  `20261001000000_rate_alerts.sql` on 2026-10-01; smoke test 55/55, and the next
  `rate-alerts.yml` run read the function ("0 alert(s) due"). A real push still needs the
  iPhone development build (Expo Go and simulators get no token). The sender is `.github/scripts/send-rate-alerts.mjs`, run by `rate-alerts.yml` after
  each price update. Remittance tax: still proposed; `tax-rules.yml` watches weekly (D110). WhatsApp is
  parked (D100). The Hindi review sheet is regenerated from the string files by
  `npx tsx scripts/review-sheet.ts hi` (in `mobile/`); rerun it after any string change.
- **Scrape schedule:** Angad confirmed it's running (2026-10-01). Earlier note: the `17 */6` cron added on 2026-09-30 had produced no
  scheduled run by 04:00 UTC on 2026-10-01 (00:17 was due); Claude started one by hand
  (run 36813213444, success). Check that 06:17 and later runs appear on their own; if
  not, look at the Health checks workflow's staleness alert.
- **Order of work (D99):** every free setup first (Resend done; GitHub token and Meta
  next), then the Apple Developer Program fee, the iPhone build and universal links, then
  testing. CLAUDE.md's open items are now grouped that way.
- **The receipt model moved to Groq's free tier (D98):** `qwen/qwen3.8-27b`, `GROQ_API_KEY`
  (set by Angad in Supabase and GitHub Actions). No more OpenRouter, no fallback models.
  About 60 receipts a day free; past that the rules read alone. The privacy policy names Groq.
  `scan-receipt` is deployed (2026-09-30). The first key was refused (401: the value had
  stray spaces); Angad made a new one and set it with a command that checks it against Groq
  first and reads it from the clipboard, so it never shows (README). The first live call
  (run 36800253679) read all 11 fields of one synthetic receipt right. Zero Data Retention
  is on (Angad, 2026-10-01).
- **Benchmark on Groq** (run 36800320699, 20 synthetic receipts, redacted text only, now
  `benchmark/results.md`): model mode 82.3% accuracy, 93.0% precision; combined 68.1%
  accuracy, 93.9% precision. Parser mode was 0% then; the extractors landed later that day (D130). The gap
  between accuracy and precision is the free tier: the run hit 112 rate-limit waits, and
  6 receipts in combined mode (3 in model mode) gave up after five. What it reads, it
  reads right; how much it can read at once is the limit. Only 1 of 14 wrong values was
  flagged for checking, which is worth a look once the extractors exist.
- `RECEIPT_INTAKE_SECRET` (Supabase and GitHub Actions) and `WHATSAPP_HASH_SECRET`
  (Supabase) set by Claude with `openssl rand`, never displayed.
- EAS: Angad signed in (`ongodcr`); Claude ran `eas init` (project @ongodcr/remitbridge,
  ID 4f77369f-d571-441a-831d-f29591585375) and created `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as plaintext variables for `development`. Next:
  `eas device:create` and the build, which need Angad's Apple sign-in.
- The app runs in Expo Go on the iPhone 18 Pro simulator (`npx expo start --lan`, then
  `exp://192.168.1.25:8081`); Compare shows Wise's live price.

## 2026-10-01 (cloud session)

- The remittance tax now follows the IRS proposed rules (D97): no tax at $15 or less.
- `.github/workflows/benchmark.yml` runs the full receipt benchmark on GitHub, by hand. It
  needs an `OPENROUTER_API_KEY` Actions secret.
- `docs/translation-review/hi.md` is the Hindi review sheet.
- Still Angad's: `supabase db push` for the two receipt migrations (refused for Claude as a
  production deploy, from the cloud and through a local session alike), the OpenRouter key,
  and the EAS build.

## CAC receipt scanner (all six phases on `main`: PR #1 on 2026-09-30, PR #2 on 2026-10-01)

Built by the cloud session for the Congressional App Challenge (D72–D90, D92), on the branch
`claude/gallant-hopper-51zhhm`; later phases reach `main` the same way, by PR (D87). `main` (languages D69, accessibility D70, flags) was merged into
the branch on 2026-09-30; the scanner uses the app-wide string catalogue.
- Phases 1–3 done: gap report (`docs/cac-gap-report.md`); `packages/receipt` (redaction,
  parser frame with Angad's 13 `TODO(angad)` extractors, model fallback, validation,
  result logic); `supabase/migrations/20260930000000_receipts.sql`; the `scan-receipt` Edge
  Function; the Scan a receipt screen with confirmation and result; the funding method and
  1% remittance tax in TrueCost and Compare. Every file is listed in `docs/AI_USAGE.md`.
- Tests: `npm test -w @remitbridge/receipt`, `npm test -w @remitbridge/mobile` (jest-expo),
  and `supabase/tests/local_migrations.sh` (77 checks, also in CI). The live smoke test has
  52 checks; the 4 for the photo queue and the observatory need their migrations.
- The model fallback is Qwen3 VL 32B through OpenRouter (D92), no longer Claude.
- Phase 4 done (2026-09-30): the accuracy benchmark in `benchmark/` (D85, D93). 60 synthetic
  receipts, drawn in Chromium and read back with tesseract.js; `npm run benchmark -w
  @remitbridge/receipt` scores parser, model and combined modes into `benchmark/results.md`.
  Parser mode is 0% until Angad's extractors land; the model modes need `OPENROUTER_API_KEY`
  in the shell and haven't been run (the key isn't in the cloud sandbox). The generator
  found two redaction bugs, both fixed.
- Phase 5 built (2026-09-30), approved by Angad 2026-10-01 but off until its secrets are set
  (D94): receipt photos on WhatsApp. The
  webhook queues a photo (`receipt_intake`, migration `20260930020000_whatsapp_receipts.sql`,
  not pushed), `.github/workflows/receipt-intake.yml` reads and redacts it, `scan-receipt`
  reads the redacted text, and the bot replies or checks unsure values one at a time. To turn
  it on: push the migration; `supabase secrets set RECEIPT_INTAKE_SECRET=... GITHUB_DISPATCH_TOKEN=... WHATSAPP_RECEIPTS=on`;
  the same `RECEIPT_INTAKE_SECRET` and `WHATSAPP_ACCESS_TOKEN` as GitHub Actions secrets;
  redeploy `whatsapp` and `scan-receipt`.
- Phase 6 built (2026-09-30): the disclosure check (D95), on the result screen and in the
  WhatsApp reply, scored in the benchmark; and the receipt observatory (D96), Learn → "What
  people paid", from `receipt_observatory()`. Migration `20260930030000_receipt_observatory.sql`,
  not pushed. All six CAC phases are built; Angad's extractors and the live setup are what's
  left.
- Angad's next steps: review, write the extractors, set `OPENROUTER_API_KEY`
  (`supabase secrets set OPENROUTER_API_KEY=...` in his own terminal), make an EAS development build (scanning needs ML Kit, not in
  Expo Go), check the tax base (D78).
- Known limit: `scan-receipt` runs without JWT verification (scanning works signed out); the
  monthly model cap bounds spend.

## What changed on 2026-09-30

- Accessibility pass (D70): contrast measured and fixed, layouts that stack at large text,
  announcements, an adjustable rate chart, Bold Text, visible delete buttons, offline prices.
- Every string moved into `mobile/src/i18n/en.ts`; drafts in Hindi, Spanish, Tagalog and
  Vietnamese; the reviewer gate; Hind for Devanagari (D69).
- Mail links now show the address when the phone has no mail app, instead of doing nothing.
- Flags for the nine request-only countries (Angad's yes); every country has one.
- remitbridgelabs.org verified in Google Search Console on the RemitBridge Google account,
  with a second google-site-verification TXT record at GoDaddy (the older one is untouched).
- Partner outreach: Horn of Africa Services sent; East African Community Services in Drafts.
- Wise answered the permission request: its Comparison API may be used (logged in
  `docs/outreach/permission-request.md`).

## What changed on 2026-09-29

- Onboarding rebuilt from the website's elements (D62) and checked in the simulator;
  Tools, Learn and Account lists became the website's divided index (D63).
- Route requests, the route board, "Ask for a route" (D64); launch emails (D67).
- Quote detail, saved comparisons, TrueCost's "compare what $X gets today" link (D66).
- Admin metrics screen and the `admin_metrics()` function, sessions via `app_opened` (D65).
- The WhatsApp bot: `packages/bot` + `supabase/functions/whatsapp` (D68).
- Google and Apple sign-in enabled (D60, D61); site and landing page live (D57, D59).

## What's next (Angad)

1. **Future migrations:** turn ProtonVPN off first (it resets connections to Supabase's
   database port), test with `supabase/tests/local_migrations.sh`, then `supabase db push`
   and the smoke test (commands in README).
2. **More prices:** Instarem is live (D118; Angad pushed the migration 2026-10-01, smoke
   test 55/55, Scrape run 36828590283 published 20 of 20 for Wise and for Instarem). The
   World Bank survey's US rows are in `research/world-bank-rpw/`. Compare now refetches
   when its tab or the app comes back after two minutes, so a screen left open doesn't
   keep old prices (it only refetched on a route, amount or method change before). Everyone else: Add a price
   (Account tab) or their permission; `docs/MANUAL_RESEARCH.md` quotes each clause.
3. **Launch emails:** done 2026-10-01 (`notify-route-launch` deployed, `RESEND_API_KEY`
   set). The first real send is when a requested route goes live.
4. **WhatsApp** (D68), when ready: a Meta business account and app with the WhatsApp
   product, a phone number, and a system-user token. Set the five `WHATSAPP_*` secrets
   listed at the top of `supabase/functions/whatsapp/index.ts`, deploy with
   `supabase functions deploy whatsapp --use-api`, register
   `https://gmzljjdnwndvqciqicbx.supabase.co/functions/v1/whatsapp` as the webhook with
   your verify token, and subscribe to the `messages` field. Read the Hindi replies in
   `packages/bot/src/messages.ts` first.
5. **Google brand verification** is done (verified and published 2026-09-30). The consent
   screen's app name is "RemitBridge App"; rename it to "RemitBridge" in Google Cloud →
   Google Auth Platform → Branding if you prefer (that may need a new check).
6. **Apple Team ID:** QS9F7JU6H2 (2026-10-07), now in
   `site/.well-known/apple-app-site-association`, so partner links can open the app (D48).
7. **Disk:** 5.3 GB free on 2026-09-30; native builds (and so real store screenshots)
   need 15–20 GB. Most of the space is app caches in `~/Library/Caches` (17 GB): Chrome
   6.5 GB, ChatGPT Atlas 2.0 GB, Spotify 1.9 GB, and two app updaters' leftovers
   (`...ShipIt`) 1.6 GB. Clearing them from each app's own settings frees about 12 GB.
   The iOS 27 simulator runtime (7.5 GB) is needed; keep it.
   2026-12-24: every simulator was erased to free space (Angad). They held the only copies
   of the October simulator builds (the EAS downloads expired), so using the app on one needs
   a new `--profile simulator` build.
8. **Partners:** eight of nine sent (2026-09-30 and 2026-10-01). El Centro de la Raza's web
   form is yours: it needs a phone number and an anti-spam answer. Replies go in the log
   in `docs/outreach/partners.md`.
9. **Translation reviewers** (D69): one fluent speaker each for Hindi, Spanish, Tagalog
   and Vietnamese, Hindi first. They read the draft in a development build (Account →
   Language), send corrections, and agree in writing to stand behind it; then their name
   and the date go in `mobile/src/i18n/languages.ts` and the language ships. Partner
   organizations (item 8) are a natural place to ask. Hindi: Angad's mother (D117).
10. **Wise:** the adapter is built and scheduled (D91); the thank-you to Simon Bruins went
   out 2026-10-01.

## The shape of the product

- **Mobile app** (Expo SDK 57, iOS and Android) on the app stores. No web app (D14).
- **Optional accounts** (email code, Apple, Google) to save comparisons and receipts.
  Comparing works without one (D19).
- **Metrics:** first-party events, an admin screen with a definition under every number,
  CSV export (D31, D65).
- **Engine:** Python on GitHub Actions. Every Tier 1 provider is manual for now (D52).
- **WhatsApp bot:** Meta Cloud API, webhook on Supabase Edge Functions (D68).
- **Supabase:** Postgres with RLS on every table, storage (raw archive), auth, Edge Functions.
- **Look:** the website's (D18, D62): brand green `#14705A`, Plus Jakarta Sans, the tiled
  bridge mark, eyebrows, two-tone titles, divided lists, the green left rule. The app's website is plainer (D203).

## What exists

| Path | What it is |
|---|---|
| `CLAUDE.md` | How to work on this repo: reply conventions, rules, voice, stack, secrets, git, open items |
| `DECISIONS.md` | Decisions on top of the PRD (D1–D114; D71 unused) |
| `docs/PRD.md` | PRD v0.4, kept as written |
| `docs/MANUAL_RESEARCH.md` | Every provider checked, with the terms clause quoted (D115) |
| `docs/outreach/permission-request.md` | The permission email and the send/reply log |
| `packages/formula/` | The one total-cost formula, TypeScript and Python, pinned to `vectors.json` |
| `packages/bot/` | The WhatsApp bot's logic: parser, planner, replies in English and Hindi. 58 vitest tests, including the real webhook run against a fake database |
| `engine/` | Python engine: adapters, publish gate, raw archive, manual adapter, `rb-engine` CLI |
| `supabase/migrations/` | Schema, RLS and seed. The last two (route requests and metrics; WhatsApp) are **not applied yet** |
| `supabase/functions/` | `delete-account`, `process-prices` (deployed); `notify-route-launch`, `whatsapp` (not deployed) |
| `supabase/tests/rls_smoke.sh` | curl-based RLS test with the public key, 37 checks |
| `mobile/src/app/` | Screens: `onboarding/`, `sign-in/`, `(tabs)/` (Compare, Tools, Learn, Account), the tools, `quote/[id]`, `routes`, `request-route`, `admin`, `metrics` |
| `mobile/src/i18n/` | Every string: `en.ts` is the source, `es`/`hi`/`tl`/`vi` are drafts; `languages.ts` holds the reviewer gate (D69) |
| `mobile/src/lib/` | Data and helpers. `routes.ts`, `countries.ts` and `format.ts` have no imports on purpose: the bot imports them |
| `mobile/scripts/` | `make-icons.py` (app icon, splash), `make-onboarding-art.py` (the website's ground and band) |
| `site/` | app.remitbridgelabs.org on Vercel: landing page, privacy, support, partner links |
| `.github/workflows/` | `ci.yml` (engine, formula, bot, typecheck, lint), `scrape.yml`, `manual-prices.yml`, `health.yml` |

The remote is `https://github.com/OnGodCR/RemitBridge-App.git` (private). Branch `main`.

### How to run things

- Tests: `npm test -w @remitbridge/formula`, `npm test -w @remitbridge/bot`,
  `cd engine && uv run pytest -q`, and `npm run typecheck` for every workspace.
- App: `cd mobile && npx expo start --lan`, then open `exp://<LAN IP>:8081` in Expo Go
  (`ipconfig getifaddr en0` gives the IP; it changes between networks, and Expo Go then
  loses Metro until it's reopened on the new address). `--localhost` doesn't work on this
  Mac: Metro binds to IPv6 `[::1]` only, while Expo Go asks for 127.0.0.1.
- Replaying onboarding: Account → "Replay onboarding (dev only)".
- Simulator quirk: the first tap after a screen change often seems dropped. At least some
  of the time the tap landed and the simulator screenshot was a step behind (a mail alert
  turned up once per tap, late). Wait about two seconds before judging.
- Languages: Account → Language switches the app. Text size: `xcrun simctl ui booted
  content_size accessibility-extra-extra-extra-large` (and `large` to reset); relaunch
  the app after changing it, since the live change leaves a few frames half laid out.

### Local toolchain (checked 2026-09-29)

Xcode, Homebrew, Node 25, uv 0.12 (Python 3.12 managed by uv), Supabase CLI 2.75 (2.118
available). No Deno and no Docker: Edge Functions are typechecked with tsc against Deno
stubs, and the bot's webhook is tested under vitest. The system `python3` is 3.9; don't
use it for the engine.

## Known gaps between the PRD and the decisions

- PRD 14.1 puts the app inside the website. D1 and D14 make it a separate mobile app.
- PRD 5.6 and 11 say no personal financial data. D19 allows opt-in accounts with saved
  receipts under RLS and in-app deletion. D31 widens analytics, first-party and aggregate.
- PRD 9.2 and 9.13 assume Redis and an always-on worker. D13 uses GitHub Actions and Postgres.
- PRD 14.11 assumes a design system shared with the website. Under D18 the tokens are copied.
- PRD 5.8 wants WHY to use "the user's last quote" but also no amounts tied to a number.
  D68 keeps the privacy rule: WHY uses the $500 example on the last route.
- PRD Phase B's partner web widget has no web app to live in (D48 uses plain links instead).
