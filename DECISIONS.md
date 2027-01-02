# Decisions

This file logs what has been decided on top of [`docs/PRD.md`](docs/PRD.md).
Newest entries go at the bottom. Where an entry disagrees with the PRD, the entry
wins. Never delete an entry; if a decision changes, add a new one that
supersedes it and say which one.

Each entry gives the date, the decision, why it was made, and which PRD section
it touches.

---

## 2026-09-28: first round, after reading PRD v0.4

**D1. This repo holds the entire app, separate from the website.**
remitbridgelabs.org is a different project in a different repo. The two may have
similar tools, but they share no code or deploys.
*Touches:* PRD 14.1 (the PRD recommends putting the app inside the site at
`/compare`) and 5.7 (which moves the site's tools into the app). How much of
5.7 still applies is an open question; see `HANDOFF.md`.

**D2. Use whichever language fits each part.**
The scraping engine is Python, as the PRD says. Other parts don't have to be.
The hard requirement is that every part computes total cost with the same,
correct formula. That is enforced by a shared set of test cases that every
implementation must pass.
*Touches:* PRD 9.13 and 14.4 (formula consistency).

**D3. Tier 1 adapters:** Remitly, Wise, Xoom, Western Union, MoneyGram, Xe,
WorldRemit, and Ria.
*Touches:* PRD 6.6 and 12 (Phase 1's "8 adapters covering Tier 1").

**D4. Providers whose terms or robots.txt forbid automated access get no
adapter.** Their names go into `docs/MANUAL_RESEARCH.md` and Angad researches
them by hand.
*Touches:* PRD 9.12.

**D5. Supabase for database, storage, and auth. No Clerk.**
*Touches:* PRD 9.13.

**D6. Scheduling: GitHub Actions scheduled workflows (proposed, not
final).** Angad asked whether GitHub scheduled workflows can replace the
always-on worker in PRD 9.13. The tradeoffs are in `HANDOFF.md`; this becomes
final once he confirms.
*Touches:* PRD 9.2 (Redis queue) and 9.13 (scheduling).

**D7. WhatsApp: Meta Cloud API directly**, because it is cheaper than Twilio.
*Touches:* PRD 5.8, and answers PRD 13 open question 3.

**D8. American English** across the app, bot, and every written surface.
*Touches:* PRD 14.3 rule 8, and part of PRD 13 open question 1.

**D9. English only at launch.** UI strings stay in string files so languages
can be added later without code changes. Hindi is an open item in `CLAUDE.md`.
*Touches:* PRD 5.5, 5.7 (the Hindi version of every tool), and 14.5 (the
Devanagari font).

**D10. Claude sets the default validation thresholds.** This covers the anomaly
threshold, the tolerance for disagreement between FX sources, the rounding
tolerance, and similar values. Each default gets recorded here when it's set,
with its reasoning, so it can be tuned later.
*Touches:* PRD 9.7.

**D11. Commit straight to `main`.**

**D12. Build order: start with a bare-minimum scaffold, then refine.** Claude
picks the natural starting point.
*Touches:* PRD 12.

---

## 2026-09-28: second round

**D13. Scheduling on GitHub Actions is confirmed.** This makes D6 final.
There is no Redis queue: each scheduled run is one process, with per-domain
concurrency handled in memory. Circuit-breaker state, adapter health, and
response fingerprints live in Supabase, so each run picks up where the last
one stopped. Loose timing is accepted: GitHub may delay or skip scheduled runs,
and the "hourly" health check is really roughly hourly. The engine stays a plain
command-line tool, so a VM could run it later without changes.
*Supersedes:* PRD 9.2 (Redis and worker pool) and 9.13 (always-on worker).

**D14. There is no web app. The product is a mobile app published on the app
stores.** Angad's reason: app-store distribution gives the metrics he wants.
Every screen in PRD 14.7 becomes an app screen, and "Compare page" in the PRD
means the Compare screen. The server-rendering advice in PRD 14.10 doesn't apply;
its goal (fast answers on old phones and slow networks) still does.
*Supersedes:* the web parts of PRD 5.1, 5.4, 14.7, and 14.10. The partner web
widget (Phase B) is an open item.

**D15. The WhatsApp webhook runs on Supabase Edge Functions.**

**D16. The app uses Angad's existing domain.** Which domain it is, and what the
bot's "full list" link opens, are pending (see `HANDOFF.md`).

**D17. The website's tools are rebuilt for the app:** TrueCost, Fair rate,
Yearly cost, Rate history, and Scam check. They read live data where PRD 5.7
says they should.
*Touches:* PRD 5.7. It is still open whether the blog, papers, glossary,
workshops, and fellowships come into the app.

**D18. The app looks like the website.** Same brand green `#14705A`, Geist, and
the same semantic money colors. Claude may **read** the website repo, never
write to it, to copy the design tokens and the exact TrueCost formula.
*Touches:* PRD 14.4 and 14.5. The two repos still share no code (D1): tokens
and the formula are copied here and pinned by test cases.

**D19. Anyone can create an account (Supabase Auth)** to keep their history:
saved comparisons and past transfers they enter themselves. Comparing works
without an account.
*Supersedes:* PRD 5.6 and the privacy row of PRD 11 ("no personal financial
data"). Transfer amounts are now stored against signed-in users. The rules that
follow from that: storing anything is opt-in; every user table has row-level
security so only its owner can read it; deleting an account inside the app
deletes all of that user's data (Apple requires in-app account deletion); and
aggregate metrics never expose an individual user.

**D20. The new app gets its own new Supabase project**, separate from the
website's.

**D21. The repo should be private.** Angad left this to Claude. Reasons: the
adapters contain provider endpoints and terms-of-service notes that are better
left unpublished; the Tier 1 load (~1,000–1,500 Actions minutes a month) fits
the 2,000 free private minutes; and private repos don't have the 60-day
inactivity shutoff for scheduled workflows. The method is still public, on the
methodology screen. Opening the source later stays possible. **The repo was
public as of this entry; Angad flips it in GitHub settings.**

**D22. The contact email is remitbridgelabs@gmail.com.** It goes in the
scraper's user agent and on the methodology screen.

**D23. Engine alerts (PRD 9.9) go to Angad by email.** They're for maintainers,
not users. The triggers are: two failures in a row, a circuit breaker tripping,
schema drift, a route falling below 5 providers, and a missed coverage target.

**D24. Claude pushes to `origin` after each commit without asking.**
Force-pushes and history rewrites still need an explicit yes.

**D25. Reply conventions match the website repo:** every reply starts with
"hi, angad" and ends with the open-items checklist.

---

## 2026-09-28: third round

**D26. Ship on both iOS and Android.**

**D27. The app is built with Expo (React Native, TypeScript).** Angad left this to
Claude. One codebase serves both stores. It's React, like the website, so the
website's look (D18) carries over. It also runs on a phone through Expo Go
before any developer account exists (see D32).

**D28. The web pages the app needs live on a subdomain of remitbridgelabs.org,
served from this repo** (e.g. `app.remitbridgelabs.org`). They are: the privacy
policy, the support page, the links from the bot that open the app or the
store, and the association files that let links open the app. The website repo
stays untouched. The exact subdomain is confirmed when it's set up.
*Resolves:* D16.

**D29. Sign-in methods: email code, Sign in with Apple, and Google.** All go
through Supabase Auth.

**D30. Users enter past transfers by hand.** No bank connections and no
receipt scanning for now. Revisiting that is an open item.

**D31. Metrics: track as much as honestly possible.** The app's purpose
includes supporting Angad's college applications, so broad measurement is a
goal in its own right. How:
- **First-party events in Supabase, with no third-party analytics SDK.** We own
  the raw data, so every figure can be reproduced and defended if someone
  asks, and the store privacy labels stay simple.
- **What gets tracked:**
  - Usage: installs, sessions, daily/weekly/monthly active users, retention
    (day 1, 7, 30), screen views, and the funnel from route picked to results
    seen to quote detail opened.
  - Activity: comparisons by channel (app or WhatsApp), routes and amounts
    (bucketed), use of each tool, sign-ups, saved transfers, route requests,
    and reports of wrong prices.
  - Impact: estimated savings, the engine's quotes collected, providers and
    routes covered, the engine's reliability and accuracy, and partner
    organizations reached.
- **Honesty rules, so the numbers survive scrutiny:**
  - Every metric has a written definition.
  - Savings are always best option vs. the median option (PRD 10).
  - Internal and test devices and accounts are excluded.
  - App and WhatsApp counts are never double-counted.
  - No number is shown without a way to reproduce it from the raw events.
- **Privacy limits:** installs are identified by a random anonymous ID. There
  is no cross-app tracking (so no App Tracking Transparency prompt), no device
  fingerprinting, and no location beyond the route the user picks. Everything
  is disclosed in the store privacy labels.
- An **admin-only metrics screen** shows these totals, and it can be exported.
*Supersedes:* the "basic analytics" of PRD 5.6 in scope, while keeping its
aggregate-only principle.

**D32. The Apple and Google developer accounts come later.** Angad enrolls when
store submission is near. Until then, development runs in simulators and in
Expo Go.

**D33. Glossary in the app; blog, papers, workshops and fellowships stay on the
website, linked from the app.** *Resolves:* the D17 open point.

**D34. Rate alerts come after launch, as push notifications** rather than
WhatsApp template messages, since push is free. *Touches:* PRD 7 Phase A and 5.8.

---

## 2026-09-28: during the first build slice

**D35. Mid-market reference: Frankfurter, cross-checked against open.er-api.com.**
Both are free and keyless, and both are daily references, not live rates; the
methodology screen says so. Frankfurter is the reference because the website uses
it. On 2026-09-28 the two agreed within 0.12% on INR, MXN, PHP and VND. Coinbase
was tried and dropped: its MXN was 1.4% off both. A live keyed source (the
website uses Twelve Data) is an open option if daily references prove too coarse.
*Touches:* PRD 9.7 check 3 and 9.13.

**D36. Publish-gate defaults (the thresholds D10 asked for).** These live in
`engine/src/remitbridge_engine/config.py`. Change the code and this entry together.
- FX sources may disagree by up to **0.5%**; beyond that, the currency is held.
- Math tolerance: the larger of **0.2%** or **1 unit** of the receiving currency,
  because providers round.
- Markup range: **−0.5% to 15%**. The floor sits below zero because the reference
  is daily and the provider's rate is live; a bigger gap has to be a labelled promotion.
- A fee above **15%** of the amount sent is held.
- Tier consistency: markup may jump by at most **3 points** between neighboring grid amounts.
- Anomaly: total cost moving more than **2 points** from the provider's 7-day median
  is held.
- Circuit breaker: opens after **3** failed runs in a row, or at once on a block,
  with a **6-hour** cooldown.
- Manual quotes must be run within **6 hours** of being observed.
- Per domain: a delay of at least **3 s** between requests (more if robots.txt asks),
  a 20 s timeout, and 3 attempts for transient errors only.

**D37. Correction to D18: the website's typeface is Plus Jakarta Sans, not
Geist.** Plus Jakarta Sans is what the site's `index.html` loads and what its CSS
names; the Geist package in its `package.json` is unused. The app uses Plus
Jakarta Sans.

**D38. Wise and Remitly get no adapter (D4 applied).** Their terms forbid
automated access (see `docs/MANUAL_RESEARCH.md`). The other six couldn't be read with
a plain request. The engine ships with the manual adapter only, and the scraping
approach is waiting on Angad.

**D39. Manual quotes run when a file is added, not on the schedule.** A push to
`engine/manual/quotes/` triggers the Scrape workflow for the manual adapter.
Scheduled runs pass `--skip-manual`. Observations older than 6 hours are skipped
and reported, not failed.

**D40. Scheduled workflows stay off until the first scraping adapter exists.**
There's nothing for them to do yet, and each run spends private-repo Actions
minutes. The `schedule:` blocks are commented out in `scrape.yml` and `health.yml`.

---

## 2026-09-28: onboarding and the Compare controls

**D41. Onboarding leads with account creation, but "Skip for now" stays.** Angad
asked for onboarding where people create an account. It has three steps:
welcome, "Where do you send money?", then Apple / Google / email code. Skipping
remains possible because Apple rejects apps that force sign-up when the core
feature doesn't need an account (App Store guideline 5.1.1), and comparing
prices doesn't. The country picked in onboarding becomes Compare's default.
*Refines:* D19.

**D42. Email sign-in needs custom SMTP before launch.** On the free tier,
Supabase refuses email-template changes while using its built-in sender, and
that sender only mails the project's own team. So the 6-digit code email
(`supabase/templates/code.html`) can't go live until custom SMTP is set up.
Resend is the natural choice: the website already uses it. Until then, email
sign-in shows "isn't open yet". Apple and Google need their provider
credentials in the dashboard, and show "isn't set up yet" until then.

**D43. The amount is typed freely; prices are exact only at checked amounts.**
Angad asked for a typed amount and From/To dropdowns. The engine still checks
prices only at $100, $200, $500, $1,000 and $2,000 (PRD 9.11: each extra amount
multiplies request volume). For any other amount, the app takes each provider's
quote at the largest checked amount at or below it (the smallest one if the
amount is below the grid) and runs the same fee and rate through the shared
formula package, so it's the same arithmetic as the engine. Each card then says
"Estimated from the $500 check". Metrics record the checked amount, never the
exact figure typed. From lists the PRD 6.5 sending countries and To lists the
Tier 2 countries, all as "Soon" until they're live.
**Decimal commas (default picked by Claude, 2026-12-29):** a typed number is read the way
the phone's region writes it, because dropping commas turned "250,50" into 25050. The
region's own mark is the decimal one. The other mark groups thousands when exactly three
digits follow it, so "1,000" is a thousand on a US phone and "1.000" is on a German one;
otherwise it's a decimal. In a receipt correction "13,000" is thirteen thousand
everywhere, since that's how receipts print it. Results keep the American style (D8).
A chat carries no region, so in WhatsApp and Remmy exactly three digits after a lone mark
mean thousands ("1.000" is 1000) in an amount, while an exchange rate keeps its point.
*Touches:* PRD 5.1 and 14.6 (route picker, amount input).

**D44. Visual direction: restrained, like the website.** Angad said the app looked
"vibecoded". The fixes:
- No emoji anywhere. Countries get a two-letter code mark instead of a flag.
- Modest corners (6/10/12) instead of pills. Pills are kept only for tiny status marks.
- A segmented control for delivery method instead of pill chips.
- Divided lists instead of floating tiles, and a thin step bar in onboarding.
- Calmer headline sizes and weights.
- The ranking tag is plain green text, not a pill badge.

Keep new UI in this register: hairlines, not shadows; text labels, not
decoration.

**D45. Provider search on Compare.** A search field matches provider names
(case- and accent-insensitive) against the public `providers` table. Picking one
narrows the results to that provider, and clearing it shows everyone again.
Searches are logged as `provider_searched` (D31). The "Most to your family" tag
is hidden when a single provider is shown, since there's nothing to rank.

**D46. Provider search removed; the country dropdowns get search instead.**
Supersedes D45. Angad clarified that "search for companies" meant search inside
the From and To country lists. Each country sheet now has a search field that
matches on name, two-letter code or currency ("mex", "MX" and "MXN" all find
Mexico). The provider search component is deleted; it's in git history
(`acac6e0`) if it's ever wanted.

**D47. Color, in the website's own vocabulary.** Refines D44 after Angad found the
restrained pass "too basic". The colors used:
- **Brand green (#14705A) as a full-width header band** on every tab, running under
  a light status bar. On Compare it holds the countries and amount in white fields.
- **A green onboarding welcome.**
- **The selected delivery segment filled green.**
- **Country code marks in mint and green.**
- **"What this does not tell you" as a mint panel.**
- **A 4pt green left edge on the top-ranked quote** (the website's "rule" mark).
- **Mint icon tiles on How it works.**

Dark mode has its own deeper band (#0E4A3C). Still no emoji and no pills (D44).

---

## 2026-09-28: Angad's answers on partners, structure, and prices

**D48. Partners get a plain link, not an embed or a QR code.** A shareable link on
the app's subdomain (D28) opens the app if it's installed, and otherwise sends
people to the App Store or the website. It replaces PRD Phase B's embeddable
widget and QR code.

**D49. Structure: a personal project that runs like a nonprofit, not
registered.** Angad is the seller of record in the app stores and the name on the
data license. Nothing in the app, the store listings or the docs may call
RemitBridge a nonprofit, charity or 501(c)(3). It may say "free" and
"non-commercial". *Answers:* PRD 13 open question 4. *Replaced by D141 (2026-10-02).*

**D50. No partner organizations yet.** Outreach to Seattle-area organizations
(especially for the special-handling corridors, PRD 6.4) is an open item.
*Answers:* PRD 13 open question 2 (none yet).

**D51. Angad reviews and merges every adapter repair.** Claude drafts fixes
(PRD 9.6), and nothing merges without him. *Answers:* PRD 13 open question 5.

**D52. Prices: entered by hand, plus asking for permission.** On 2026-09-28 all
eight Tier 1 providers were checked on their live terms. Seven forbid automated
access outright. Western Union's US terms don't mention it, but its other
terms do and its site blocks automated requests. So under D4 no provider gets a
scraper for now. Prices come from people reading providers' public calculators
and entering them. Meanwhile Angad emails every provider asking for written
permission or an official feed (`docs/outreach/permission-request.md`). A
provider moves to automated collection only with permission in writing, recorded
here and in its adapter's `terms_note`.
*Supersedes:* the scraping parts of D3 and D38 for now. *Touches:* PRD 9 (the
engine's gate, archive and runner are unchanged; only where quotes come from changes).

**D53. Email sign-in goes through Resend on remitbridgelabs.org.** Connected
2026-09-28 with Resend's Supabase integration, so the API key went from Resend
into Supabase without passing through anyone's hands. The sender is
`RemitBridge <RemitBridge@remitbridgelabs.org>`, and the DNS records (DKIM,
plus SPF and MX on `send`) are in GoDaddy. The code template and sender name were
set through the Management API, not `supabase config push`: with the password
absent locally, a push could blank the SMTP settings. *Closes:* D42's blocker.

**D54. Prices entered in the app go through the engine's gate, not around it.**
The admin-only "Add a price" screen (Account tab, admins only) saves one quote per entry to
`manual_observations`, under RLS: admins insert as themselves and read all rows,
nobody else sees anything, and only the engine changes a row. The engine's manual adapter
takes pending rows alongside the JSON files, runs them through the same normaliser, gate and
archive, and writes each outcome (published, quarantined, rejected, or skipped as too old)
back to the row, where the screen shows it. The app checks only the arithmetic before saving,
with the shared formula and the engine's tolerance, to catch typos early; it never decides
what is shown. A new "Manual prices" workflow runs the check. The `process-prices` Edge
Function starts it right after an entry when `GITHUB_DISPATCH_TOKEN` (a fine-grained token,
this repo only, Actions read and write) is set in Supabase; otherwise a three-hourly
schedule catches it, inside the six-hour freshness limit. Chosen over re-implementing the
gate in TypeScript, which would have created a second gate that could drift from the first.
*Touches:* D52, PRD 9.4 strategy 5, PRD 9.7.

**D55. Flags are back, as bundled images.** Angad found the two-letter code badges didn't
say clearly enough which country was which. Flags return as small flat PNGs bundled in the
app (`mobile/assets/flags`, 1x/2x/3x, 240 KB total), not emoji: emoji flags don't render on
Windows or some Android builds and look different everywhere else. The images are flagcdn.com's
flat flags (public domain), downloaded once, so the app makes no third-party request for them.
Each keeps its real proportions at a fixed height, in a fixed-width column so names line up.
*Revises:* D44's "text labels over decoration" for countries only.

**D56. The app icon is the website's bridge mark.** Same look as the website (D18): the
white arch-and-pier mark from remitbridgelabs.org's favicon, on brand green #14705A. iOS
uses the layered `.icon` format with the mark as a vector layer; Android gets an adaptive
icon sized inside the launcher's safe zone plus a monochrome version for themed icons; the
splash shows the mark on green. `mobile/scripts/make-icons.py` regenerates the PNGs.

**D57. The app's web pages are a static site in `site/`, deployed as its own Vercel
project at app.remitbridgelabs.org.** The website is already on Vercel, so this adds one
more project from this repo (root directory `site`) rather than a new host. Pages: home,
privacy policy, support, and the partner link `/p/<partner>` (D48). The partner page
records a `partner_link_opened` event (D31, platform `web`, a random ID kept in the
browser) and offers "Open the app" with the partner passed along, plus "Learn more". It
doesn't auto-redirect: that is flaky across browsers, and a clear button is honest.
Universal links (the association files) wait for the Apple developer account (D32),
which provides the team ID they need. The privacy policy describes exactly what
`track()` and the schema store, including that signed-in events carry the account ID
until the account is deleted. *Resolves:* D28's hosting question. *Touches:* D48.

**D58. The website's tools move into the app, under four tabs.** Compare · Tools · Learn ·
Account. *Tools* groups them by when you'd use them: before sending (Fair rate, Scam
check), after (TrueCost, Yearly cost), and Rates (Rate history). *Learn* absorbs the old
"How it works" tab and adds the Glossary (all 80 terms, ported with American spelling and
"markup" for "margin") and RemitBench (the research design, results not yet claimed);
the blog, papers and workshops open on the website (D33). *Account* gains "Your checks":
TrueCost receipts saved to `saved_transfers`, costs recomputed from the saved inputs with
the one formula rather than stored. Each tool is a screen pushed on the root stack, so it
gets a native back button (nested stacks gave their first screen none) and a plain URL
(/fair-rate, /true-cost...; folders named tools/ and learn/ collided with the tabs of the
same name). Mid-market rates for the tools come straight from Frankfurter v2 (31
currencies, any date, date ranges); no user data goes over the wire. The chart and the
slider are plain views, so no new native dependency was added, with disk space short.
Every figure names its source (World Bank RPW Q3 2025 global average 6.36%, UN SDG 10.c
target 3%). *Ports:* the website's /truecost, /fair-rate, /reckoner, /rate-history,
/scam-check, /glossary, /remitbench.

**D59. The landing page is a scroll story, after hidewire.org.** At Angad's request,
app.remitbridgelabs.org opens on a dark hero, then a pinned phone that walks through five
steps (Fair rate, TrueCost, Rate history, Scam check, the app), swapping to the matching
real screenshot and shifting the glow color at each, with the step text alternating
sides and progress bars below. Plain CSS (sticky positioning) and a few lines of script;
no library. It reads top to bottom without script, turns motion off under
prefers-reduced-motion, and on phones stacks the text under the phone. Screenshots are
from the simulator with Expo Go's floating dev button painted out; they get replaced with
development-build captures before launch.

**D60. Sign in with Apple is native only, and needs no secret.** The app uses Apple's own
sheet (expo-apple-authentication) and hands the identity token to Supabase
(signInWithIdToken). Supabase trusts two audiences: `org.remitbridgelabs.app` (the app)
and `host.exp.Exponent` (Expo Go, for testing now). Expo Go is removed from the list
before launch. No Services ID or signing key is needed, since there's no web or Android
Apple sign-in; the button only shows on iOS devices that support it. The App ID's "Sign in
with Apple" capability gets switched on by EAS at the first build (`usesAppleSignIn` is
already in app.json). Enabled 2026-09-29, the day Angad's Apple Developer account came
through (D32).

**D61. Google sign-in uses a web OAuth client in the RemitBridge Google account.** The
client "RemitBridge via Supabase" (web application) lives in the Google Cloud project
"Remittances Benchmarking", owned by remitbridgelabs@gmail.com (which needed
2-Step Verification turned on first: Google Cloud enforces it since September 2, 2026).
Its only redirect URI is Supabase's `/auth/v1/callback`. The consent screen is named
"RemitBridge", links the home page and privacy policy, authorizes remitbridgelabs.org and
the Supabase domain, has no logo (a logo forces Google's review), asks only for basic
scopes, and is published to production. Angad pasted the ID and secret into Supabase
himself; the "Enable" switch had stayed off and was turned on through the Management API.
Checked: Supabase's authorize endpoint answers 302 to accounts.google.com, and the app opens
Google's sign-in page. Until Google verifies the brand, that page says "continue to
gmzljjdnwndvqciqicbx.supabase.co" rather than "RemitBridge"; brand verification (proving
remitbridgelabs.org in Search Console) fixes that for free.

**D62. Onboarding and sign-in use the website's own elements, not template ones.** Angad
called the first redesign vibe-coded. It had a glow blob, a shadowed "illustrative" card in
grey and amber, and icon-bullet promises. Rebuilt from the website's components instead: its
page ground (the bridge mark tiled at 6%, with a mint light) and green band, rendered by
`mobile/scripts/make-onboarding-art.py` from Backdrop.jsx; the outlined LogoMark; the
two-tone DisplayTitle; uppercase eyebrows; divided-index lists instead of card grids; the
green left-rule callout; its sourced figures ($905B, 6.36%, 3%) on a new "Why it matters"
step; its 0.55s, 12pt "rise" entrance; and fully rounded bold buttons, app-wide. Sign-in
buttons carry the providers' own marks (Apple's official button, Google's "G" per its
guidelines, an envelope for email). Onboarding is now four steps.

**D63. Lists everywhere are the website's divided index.** The Tools, Learn and Account
lists were grouped cards with an icon on a mint tile in every row: the settings-screen
template. They now follow the website's home-page index: hairline rules above and between,
a bold title, one plain line, the green arrow (up-right for pages that open on the website),
and the group's name as an uppercase eyebrow. No icons and no card. Decided 2026-09-29 under
Angad's "follow the anti-vibe coding practices" (D62).

**D64. Route requests and the route board (PRD 6.7).** Every country in the pickers can now
be chosen. A pair we don't check shows "Not covered yet", how many people have asked, and a
request form: how the money should arrive (optional) and an email to hear back at
(optional, never pre-filled, since storing it is opt-in). Requests go in `route_requests`,
which nobody but admins can read. The public route board shows every route with its
status (live, being built, under review, requested, not feasible) and a count per route
from `route_request_counts()`, which returns aggregates only and counts each account or
install once, leaving out internal installs. The same install can't ask for a route twice
(a unique index). An address is deleted when the launch email goes out (a check makes
keeping both impossible), or at once if the route is marked not feasible (a trigger).
Tier 3 and the special-handling countries (PRD 6.3, 6.4) joined the To list, so people can
ask for them; nine of them have no bundled flag yet and show a plain tile. Sending the
launch emails is not built yet: it has to exist before any requested route goes live.

**D65. The admin metrics screen reads one database function.** `admin_metrics(p_days)`
refuses anyone who isn't an admin (42501) and computes every figure on the screen, so each
is reproducible from raw rows and defined once; the app shows each definition under its
number, and Export shares them as CSV. Internal installs are those in `internal_installs`
plus every install ever signed in to an admin account. Savings are worked out in the
database from published quotes, never trusted from the app: per install, route, amount and
day compared, the most minus the median amount received among 3+ standing prices, in
dollars at the mid-market rate. Sessions come from a new `app_opened` event (launch, or a
return after 30 minutes away); `comparison_run` now also records how many prices came
back, for the "saw prices" step of the funnel.

**D66. Saved comparisons and the quote detail.** Signed-in people can save a comparison
(route, amount, delivery method) from Compare; Account lists them, a tap reopens Compare
on them with today's prices, and pressing and holding deletes one. Signed out, Save
explains what an account is for and offers sign-in. Tapping a quote opens its detail (PRD
14.7 screen 3): the breakdown bar, every figure in the total, delivery and payment,
promotions, source and check time, the provider's last 30 days of published prices for
the same route and amount, a link to Fair rate with the quote filled in (PRD 5.7), and
"This price looks wrong", which opens an email with the quote's details filled in.

**D67. Launch emails for route requests go through Resend's API, started by an admin.**
The `notify-route-launch` Edge Function sends the one email promised when someone asked
to hear about a route (D64), then deletes their address in the same update that marks
them notified. It refuses anyone who isn't an admin, and refuses a route that isn't
`live`, so nobody hears about a launch that hasn't happened. Admins start it from the
route board, which shows how many people each live route owes an email. Mail comes from
RemitBridge@remitbridgelabs.org, the sender auth mail already uses (D53), with replies
to the Gmail address. It needs a `RESEND_API_KEY` Supabase secret, which Angad sets;
until then it sends nothing and says so.

**D68. The WhatsApp bot is built; it waits on Meta.** Meta's Cloud API directly, as the
stack says. The logic (reading messy messages, deciding what to do, every reply in
English and Hindi) is `packages/bot`, with no Deno or network code, so it's tested with
vitest; the webhook is `supabase/functions/whatsapp`, which checks Meta's signature on
every delivery, looks up prices and sends the reply. It uses the app's own country, route
and number-formatting files and the one formula, and reads prices with the public key, so
RLS decides what it can show exactly as it does for the app. Commands per PRD 5.8: an
amount and a country in almost any form, UPI/cash/bank/wallet filters, WHY, HINDI and
ENGLISH, HELP, plus REQUEST, SCAM, CHECK and STOP. A route we don't cover gets "Reply YES
and we'll count your request", which files a route request with source `whatsapp` and no
contact (launch messages on WhatsApp need approved templates, so they're post-MVP).
What's kept per number, in `whatsapp_users`: an HMAC of the number with a secret, the
language, the last route and method, a route waiting for YES, and a rate-limit counter
(30 messages an hour). Never the number, a name or an amount; STOP deletes the row. That
resolves a tension in PRD 5.8 between "the user's last quote as the example" for WHY and
"no amounts tied to identities": WHY uses the $500 example on the person's last route.
The Hindi is Claude's and needs Angad's read before launch. To go live Angad needs a Meta
business account and app, a WhatsApp number, a system-user token, five secrets (listed at
the top of the function), the migrations pushed, the function deployed, and the webhook
registered in Meta.

## 2026-09-30: accessibility and languages

Angad asked for UI and UX that works for as many people as possible, and for the features
already discussed. These are the defaults Claude picked on his behalf; each can be changed.

**D69. Five languages, and a translation ships only once a named speaker stands behind
it.** PRD 5.5. Every word the app shows or reads aloud lives in `mobile/src/i18n/en.ts`,
and each language is a full copy of it (`es.ts`, `hi.ts`, `tl.ts`, `vi.ts`), checked by
the type system. The website's rule carries over and is enforced in code: a language is
offered in a release build only when `i18n/languages.ts` names its reviewer and the date
they agreed in writing. Until then it's a draft: it shows only in development builds,
marked Draft, so the reviewer can read it in the app. Today all four are Claude's drafts
with no reviewer, so a release build offers English alone and shows no language button.
- The language is the one picked in the app, else the phone's own if the app offers it,
  else English. Onboarding's first screen has a globe button; Account has a Language
  section and, in any language but English, a "wrong translation? tell us" link.
- Register, picked for Angad: Latin American Spanish with "tú", worded to avoid gendered
  adjectives about the reader; Hindi with आप and the money words people use (फ़ीस,
  मिड-मार्केट रेट); Filipino in the "mo/ka" register of Filipino money apps, keeping
  English where people say it (fee, bank, e-wallet, rate); Vietnamese with "bạn".
- Hindi uses Hind, a Devanagari face drawn to sit with Latin text (PRD 14.5), with
  taller lines and no negative letter spacing. Every piece of text declares its language,
  so VoiceOver reads it in the right voice.
- Money keeps US formatting ($1,234.56) in every language, to match provider sites and
  the bot; dates use the language's own format.
- Stays English: the admin screens and metrics, RemitBench's research write-up (which
  says so in the reader's language), and glossary definitions until translated. The
  English term shows under a translated one, since that's the word on receipts.
- To publish a language: a fluent speaker reads it in a development build, agrees in
  writing, and their name and the date go in `languages.ts`. Hindi first (PRD order).

**D70. The accessibility bar.** Checked in the simulator, not just written:
- Contrast: every text color passes WCAG AA (4.5:1) on the backgrounds it sits on, light
  and dark. Amber stays for bars and dots; text uses a darker amber token.
- Text size: the app works at the largest iOS accessibility size. Reading text scales in
  full; big figures and titles scale less (2x under 20pt, 1.6x from 20pt, 1.4x from 28pt)
  so they don't break mid-word. From 135% text, side-by-side fields and choices stack
  instead of truncating. Checked in English, Hindi and Vietnamese.
- Touch: 44pt minimum targets, and no action that needs press-and-hold (saved items
  have a visible delete button).
- Screen readers: headings are marked, outcomes are announced (saved, deleted, asked,
  errors), the rate chart is adjustable (swipe up and down to hear each day), and iOS
  Bold Text thickens the bundled font too.
- Slow or no connection: Compare keeps the last prices it loaded for 48 hours and shows
  them under "You're offline" with when they were loaded, rather than an error.
- Nothing fails silently: a mail link on a phone with no mail app shows the address to
  write to instead of doing nothing.

---

*Numbering note:* the Congressional App Challenge decisions below were first written as
D69–D87 on the branch `claude/gallant-hopper-51zhhm`, in parallel with D69–D70 on `main`.
When `main` was merged into the branch (2026-09-30), they were renumbered to D72–D90
(D71 was left to the other session), and every reference in code and docs was updated.

## 2026-09-30: the Congressional App Challenge build

**D72. Receipt scanning is in scope, for the 2026 Congressional App Challenge (internal
deadline 2026-10-23).** Angad asked for a receipt scanner (on-device OCR and redaction, a
rule-based parser, an LLM fallback for missing or low-confidence fields, validation with the
one formula, a confirmation screen), a scan result screen (true cost, advertised vs. paid,
the 1% federal remittance tax check, "next time" into Compare), a funding-method input in
TrueCost and Compare, a disclosure check, WhatsApp photo intake, receipt tables, a receipt
observatory, and an accuracy benchmark. It's built in phases, and each one stops for his
review. Rules that come with it: only the listed features; the one formula everywhere, never
a second version; new strings in English and Hindi; no names, addresses, phone numbers or
account numbers stored or logged; tests for everything; a running log in `docs/AI_USAGE.md`
for the CAC's AI-use disclosure. **Angad writes the parser's field-extraction heuristics
himself.** Claude builds only the interface, types, provider templates, test harness and
fixture loading, and leaves the heuristics as marked TODO stubs. The gap report
(`docs/cac-gap-report.md`) lists the decisions this needs before Phase 2.
*Supersedes:* D30's "no receipt scanning for now" (bank connections stay out).

**D73–D87: Angad's answers to the gap report (2026-09-30).** He said "go ahead with your
recommendations" to all fifteen decisions in `docs/cac-gap-report.md`. Where a
recommendation left a number open, Claude picked a default under D10, noted below.

**D73. OCR runs on the phone.** It uses Google ML Kit text recognition, through
`@infinitered/react-native-mlkit-text-recognition` (an Expo module, so it runs natively on
React Native's New Architecture; `@react-native-ml-kit/text-recognition` was tried first
and dropped because it only works through the old bridge's compatibility layer). It returns
each word with its box. The
redaction is drawn with `@shopify/react-native-skia`, and photos come from `expo-image-picker`.
ML Kit isn't in Expo Go, so scanning needs a development build, made with EAS in the cloud
(local native builds need disk space this Mac doesn't have). In Expo Go the scan screen says
so and does nothing else. *Answers:* gap report 1.

**D74. Redaction uses solid boxes, not blur, and hides too much rather than too little.** It
hides any line labeled as a sender, recipient or address; phone numbers; emails; card numbers
(Luhn); account, routing, CLABE, IFSC and UPI details; confirmation and tracking numbers; and
any run of seven or more digits that isn't formatted as money. The preview lets the person
tap any word to hide it or show it again. The text that leaves the phone has every hidden
word replaced, and the server runs the same detection again as a second line of defense.
*Answers:* 2.

**D75. Superseded by D69.** The CAC branch first had its own English/Hindi string
catalogue, a language setting on Account and Noto Sans Devanagari. When `main` was merged
on 2026-09-30, those were dropped for the app-wide system in D69: the receipt scanner's
strings now live in `mobile/src/i18n/en.ts` like every other screen's, with drafts in
Hindi, Spanish, Tagalog and Vietnamese under D69's reviewer rule, and Hindi uses Hind.
*Answers:* gap report 3.

**D76. The 1% remittance tax is part of the one formula.** `computeTransferCost` and its
Python twin take an optional `transferTax` (T, sending currency). It comes off before
conversion, like the fee, because S is everything the sender paid, and total cost is
F + T + markup + pickup. With T = 0, nothing changes. `remittanceTax()` and the list of taxed
funding methods live in the same package, so the rule exists once. The tax test cases are in
`vectors.tax.json`: they're derived by hand, because the website has no tax, and both
languages must pass them. *Answers:* 4.

**D77. What each receipt field means.** `amount_sent` is the transfer amount as printed,
before the fee and the tax. `total_paid` (new, optional) is the printed total. The formula's
S is amount_sent + fee + tax. Validation checks that received ≈ amount_sent × rate − pickup,
and that total_paid ≈ amount_sent + fee + tax when a total is printed. Both checks use the
engine's tolerance: the larger of 0.2% or one unit of the currency (D36), and 2 cents for the
total. `delivery_method` is also a new optional field, for matching prices (D82). *Answers:*
5, and part of 10.

**D78. Default tax base, unverified.** *Checked against the proposed regulations by D97.* 1% of the transfer amount (the fee and the tax
itself excluded), rounded half up to the cent. It applies to transfers on or after
2026-01-01 funded by cash, money order or cashier's check. Bank accounts and cards are
exempt. This matches the "$500, $5 tax" examples in public guides, but the IRS proposed
regulations (Federal Register 2026-07085) couldn't be read from Claude's sandbox. So the tax
check says it's an assumption until the base is checked. *Answers:* 6.

**D79. The model fallback runs only on the server, on Claude.** *Model and API superseded by
D92 (Qwen through OpenRouter); the scope, schema and cap rules stand.* The `scan-receipt` Edge
Function calls the Anthropic API with the official SDK. The key is the `ANTHROPIC_API_KEY`
Supabase secret, which Angad sets. Details:
- **Model:** `claude-opus-5-5` at `low` effort by default; `RECEIPT_MODEL` overrides it.
- **Output:** a strict JSON schema (structured outputs), checked again by our own validator.
- **Refusals:** server-side refusal fallbacks are on (`fallbacks: "default"`).
- **Scope:** it's asked only for fields the parser missed or read with confidence below
  **0.8**. It gets the redacted image and the redacted text, never the original.
- **Spend cap:** **300 model calls per calendar month** (`RECEIPT_MODEL_MONTHLY_CAP`),
  counted in the database. Past the cap, the person types the missing values.

At roughly 2–5 cents a call, the cap keeps it under about $15 a month. *Answers:* 7.

**D80. WhatsApp receipt photos are read by a GitHub Actions worker** (Phase 5). The webhook
acknowledges the photo, and a workflow downloads it from Meta, runs OCR and redaction, then
the same pipeline, and replies 1–3 minutes later. No new host. *Answers:* 8.

**D81. Receipts are anonymous and short-lived.**
- **No person attached:** receipts carry no user ID and no install ID. `channel` is `app` or
  `whatsapp`.
- **Reading a result:** anyone holding a receipt's unguessable ID can read its result
  through `receipt_result()`. Nobody can read the tables directly.
- **30 days:** 30 days after submission, a receipt's fields and comparison are deleted unless
  the person gave research consent.
- **Images:** the redacted image is never stored unless the person gave research consent;
  then it goes to the private `receipt-images` bucket.
- **Full result page:** it will live on the site at `/r/<id>` (a link page under D28).
- **Your checks:** saving a result there makes a separate, owner-only copy (D19).

*Answers:* 9.

**D82. How a receipt is matched to an advertised price** (built in Phase 3). The match is:
- same provider and route;
- the checked amount from `checkedAmountFor`;
- the same payment method, and the same delivery method, when the receipt shows them;
- the published quote captured nearest the transfer date, within ±24 hours.

The gap comes from the formula: markup cost at the receipt's rate minus markup cost at the
advertised rate, on the same converted amount, in the sending currency. When nothing matches,
the section says so. *Answers:* 10.

**D83. Funding methods are `bank_account`, `debit_card`, `credit_card`, `cash`,
`money_order` and `cashiers_check`.** They're the existing payment-method names plus two. Compare gets a funding input
that filters prices to that method (which also stops a provider showing twice), and a
cash-type method adds the tax through the formula. *Answers:* 11.

**D84. The app gets a test runner: `jest-expo` with `@testing-library/react-native`.** Logic
lives in plain TypeScript packages tested with vitest. *Answers:* 12.

**D85. Benchmark images of real receipts stay out of git** unless they've been through the
redactor and Angad has checked them. Their ground-truth JSON is committed. Synthetic
receipts are rendered from HTML with Playwright and read with tesseract.js in Node. That's a
different OCR from the phone's, so benchmark accuracy is a proxy. The model-only mode runs on
demand, never in CI. *Answers:* 13.

**D86. Who writes what.** Angad writes the field-extraction heuristics: the `TODO(angad)`
functions in `packages/receipt/src/extract/`. Claude writes everything around them,
including PII detection, validation and the disclosure check. *Answers:* 14.

**D87. The CAC work stays on the branch `claude/gallant-hopper-51zhhm` until Angad merges
it.** It's an exception to D11 and D24 for this work only. *Answers:* 15.

## 2026-09-30: Phase 3 defaults

Angad said "continue working" after Phase 2, so Phase 3 went ahead on the recommendations
already agreed (D73–D87). These are the defaults Claude picked on his behalf (D10):

**D88. Confirming a receipt.** Every value on the "to check" list must be answered before
the result is shown. Those are the likeliest misread value, anything required that's
missing, and anything below 0.8 confidence. The answer can be a correction, the suggested
value, or "This is right". Each answer is stored as `user_corrected`. Anyone with the
receipt's ID can confirm it, as they can read or delete it (D81). The server checks every
value again, looks up the day's mid-market rate, and stores the comparison and tax check
in `receipt_comparisons`.

**D89. Matching the advertised price, in detail** (refines D82). Only published standing
prices count; first-transfer promotions are one-time offers, not the advertised price. The
window is the transfer day plus 24 hours either side, measured from its midday UTC. When
the receipt shows a payment or delivery method, that method must match exactly, so a
money-order receipt has no match until money-order prices exist. The gap uses the day's
mid-market rate when it loads, otherwise the quote's own.

**D90. Funding method in TrueCost and Compare.** Both default to a bank account.
- **Tax:** for cash, money order and cashier's check, the 1% tax is added on top of what was
  paid, on the transfer amount (what's sent less the fee). It comes off before conversion,
  so it raises total cost and leaves the amount received, and the ranking, alone.
- **Compare** shows only prices checked for the chosen payment method. If there are none,
  it says so rather than showing another method's prices. This also ends the double listing
  of a provider with two payment methods.
- **A saved TrueCost check** folds the tax into the fee, since `saved_transfers` has no tax
  column and the formula treats the two identically.
- **The engine's payment methods** gain `money_order` and `cashiers_check`. A test pins
  them to the formula's funding list.

## 2026-09-30: the first automated prices

**D91. Wise's own prices come from its Comparison API, with Wise's written permission.**
Wise's website terms forbid automated access without prior written permission, so Wise
was manual (D52). Angad's permission request asked whether the Comparison API was open to
a small free project; on 2026-09-30 Simon Bruins of Wise answered that the current
documentation "is correct and you can use it. If you are a considerate user it shouldn't
be a problem." Angad then asked Claude to "just do everything", which included this.
- **What's used:** `GET https://api.wise.com/v4/comparisons/` for each route and amount,
  and from each answer only Wise's own quote (alias `wise`). The other providers in the
  answer are Wise's estimates of its competitors, not prices those providers published, so
  they are never stored in `quotes`, shown or used to rank (the raw response is archived
  whole, as every response is). wise.com's pages are never fetched.
- **What a quote means:** a bank transfer paid from a bank account, delivered to a bank
  account. Wise's comparison data covers only that; card pay-in costs more and needs
  another source. Source is `api`; the checked time is the `dateCollected` Wise gives,
  which is the moment of the request, and a quote priced more than 6 hours earlier is
  refused.
- **Considerate:** one request at a time, 5 seconds apart, 20 a run (4 routes × 5 amounts),
  4 runs a day on the Scrape schedule (every 6 hours at :17), with the honest user agent.
  The engine's rules still apply: no retry on 403 or 429, the circuit breaker, every
  response archived, the publish gate.
- **Drift check:** fingerprints only the envelope and Wise's own quotes. The whole response
  changes shape with whichever competitors Wise lists, which would hold every run.
- **A live rate beats a daily reference.** Frankfurter's mid-market rate is a daily fix
  while Wise's rate is live, so Wise's markup often comes out slightly below zero (−0.1% to
  −0.3% on the first run) and its total cost a little under its fee. That's the formula
  working, not an error. The quote detail now shows the markup with its sign, so the rows
  add up, and says the reference is a daily rate; the cost bar splits the amount sent
  exactly.
- **Not done:** Wise also documents an unauthenticated quote endpoint that prices each
  pay-in method. The permission was for the Comparison API, so that endpoint isn't used.
  The docs say future API versions will need authentication; when that lands, the adapter
  needs a Wise API token, which Angad would create.

## 2026-09-30: The receipt model

**D92. Receipts are read by Qwen3 VL 32B through OpenRouter, not Claude** (replaces D79's
model and API). Angad chose cost first, and asked for a cheaper Chinese model through
OpenRouter.
- **Model:** `qwen/qwen3-vl-32b-instruct` (Alibaba's Qwen3 VL 32B Instruct). It reads photos,
  supports a strict JSON schema, and lists at about $0.10 per million input tokens and $0.42
  per million output tokens. A receipt (photo, text and answer) is about 2,000–3,000 tokens,
  so roughly a tenth of a cent, against 2–5 cents on Claude. OpenRouter's site is blocked from
  Claude's sandbox, so these figures come from search results, not the live model list;
  check them on openrouter.ai before relying on them. Qwen3.7 Flash is cheaper still; the
  Phase 4 benchmark will show whether it reads well enough.
- **Why Qwen VL:** of the cheap Chinese models, DeepSeek's are text only, and the fallback
  sends the redacted photo as well as the text. Qwen's VL line is the established vision one.
- **API:** OpenRouter's chat completions endpoint over plain `fetch`, so no SDK. The key is
  the `OPENROUTER_API_KEY` Supabase secret, which Angad sets. `RECEIPT_MODEL` overrides the
  model and `RECEIPT_MODEL_FALLBACKS` (comma-separated) lists models to try if it fails; none
  by default.
- **Privacy:** every request asks OpenRouter for providers that don't store or train on what
  they're sent (`data_collection: "deny"`) and that honor every parameter, so the schema is
  enforced (`require_parameters: true`). Only the redacted photo and text are ever sent, as
  before. If no provider of a model meets both, OpenRouter refuses the request, and the
  person types the values; the fix is another model, not relaxing either rule.
- **Spend cap:** raised from 300 to **2,000 calls a month**, which is about $2 at the listed
  price.
- **Unchanged:** the strict schema, our own check of every value, the 0.8 threshold, and
  that only the scan-receipt Edge Function calls the model.

## 2026-09-30: Phase 4 defaults

**D93. How the benchmark is built** (details under D85; defaults Claude picked under D10).
- **Synthetic set:** 60 receipts, seeds 1–60, committed as JSON with tesseract.js's OCR of
  each. They cover all eight Tier 1 providers, all six funding methods, and five receiving
  currencies (MXN, INR, PHP, VND, GTQ). Numbers come from the one formula, so a correct
  reading passes every receipt check. Wording is Regulation E's labels and common variants,
  not any provider's real wording.
- **Scores:** accuracy (of the values shown, the share read right) and precision (of the
  values read, the share right), per field and overall, for each mode; plus the share read by
  the rules, the share of wrong values the checks flagged for the person, the model's
  failures, and redaction leaks.
- **Model modes** run only by hand, with `OPENROUTER_API_KEY` in the shell. They're never in
  CI. CI runs parser mode on the committed set.
- **Real receipts** go in `benchmark/receipts/`. Their JSON names personal details (so the
  redaction check has something to check), so it stays out of git unless every detail has been
  swapped for a made-up one. Photos stay out unless redacted and checked (D85).
- **Redaction fixes the generator found:** a heading ending in an ID word ("Transfer
  confirmation") hid the year on the next line; and a masked card that OCR read as `**+*4118`
  wasn't hidden. Both are fixed and tested.

## 2026-09-30: Phase 5, receipt photos on WhatsApp

**D94. How a WhatsApp receipt photo is read** (builds on D80; defaults Claude picked under
D10, with one privacy exception that needs Angad's yes before it's switched on).
- **Flow:** the whatsapp function queues the photo in `receipt_intake` and replies "got it".
  A GitHub Actions worker (`receipt-intake.yml`) downloads the photo from Meta, reads it with
  tesseract.js, hides personal details with the phone's redaction code, and sends only the
  redacted text through `scan-receipt` as channel `whatsapp`. It then reports back, and the
  whatsapp function sends the reply.
- **No photo leaves the worker.** WhatsApp receipts are read from the redacted text alone,
  with no image to the model. The photo is held in memory and never written to disk or
  stored. There's no research-consent question on WhatsApp, so no WhatsApp receipt is kept
  past 30 days.
- **The exception: the number is sealed for minutes.** The reply has to reach the person
  after the worker finishes, so the queue row holds the number encrypted (AES-GCM, with a key
  derived from `WHATSAPP_HASH_SECRET` that only the whatsapp function has). The worker never
  sees it. The row is deleted when the reply goes out, and every row is deleted after an hour
  regardless. This bends the rule "on WhatsApp, store only a hashed phone number", so photo
  intake stays off (`WHATSAPP_RECEIPTS`) until Angad agrees. **Angad agreed on 2026-10-01**,
  and CLAUDE.md's privacy rule now names the exception. It still needs the WhatsApp go-live
  and the secrets below before it runs.
- **Checking values:** the bot asks about unsure values one at a time (at most four), each
  answer confirmed through `scan-receipt`, and then sends the result. It names any values that
  weren't confirmed. While it's asking, `whatsapp_users` holds the receipt's ID and the field
  being asked. That's cleared when the checking ends, or when the person sends a new photo or
  an ordinary message instead.
- **Starting the worker:** a workflow dispatch per photo (`GITHUB_DISPATCH_TOKEN`), with no
  schedule. Rows expire in an hour, and a schedule often enough to matter would use most of
  the private repo's Actions minutes. Intake also needs `RECEIPT_INTAKE_SECRET`, shared by the
  two functions and the worker.
- **Language:** replies in the bot's language (English or Hindi). The Hindi needs the same
  read as the rest of the bot's (D68).
- **Limits:** photos up to 10 MB (JPEG, PNG or WebP). A photo with under four lines of text,
  or no digits at all, gets "couldn't read a receipt". OCR is tesseract's, not ML Kit's, so
  WhatsApp reads less well than the app. The benchmark's synthetic set measures that OCR.

## 2026-09-30: Phase 6, the disclosure check and the observatory

**D95. The disclosure check** (defaults Claude picked under D10).
- **Items:** the receipt items in Regulation E (12 CFR 1005.31(b)(2)): transfer amount, fees,
  taxes (only for a cash-type transfer), total, exchange rate, amount received, date
  available, recipient, error-resolution rights, cancellation, the provider's contact
  details, and the CFPB's.
- **How:** the amounts count as found when a value was read for them. The rest count as found
  when their usual words appear in the redacted text. The recipient's name is hidden, but its
  label stays.
- **When:** it's worked out once, at scan time, from what the parser and the model read. A
  value the person typed in wasn't on the receipt, so it doesn't count as found. It's stored
  in `receipts.disclosures_missing`.
- **Wording:** the only claim is "not found on this receipt", always with the note that a
  photo can cut part of it off. It never says a provider broke a rule. On the synthetic set
  it's right on every item. Those receipts use the wording the check looks for, which the
  benchmark says.

**D96. The receipt observatory.**
- **Which receipts:** only research-consented receipts that went through the result (a
  `receipt_comparisons` row), through one database function, `receipt_observatory()`, that
  anyone can read.
- **What it shows:** per provider and route, the median total cost and exchange-rate markup,
  and how many got a worse rate than advertised. Overall, the tax totals and how often each
  disclosure wasn't found.
- **Privacy:** no group smaller than **five** receipts is shown, and no breakdown at all
  while there are fewer than five receipts in all. The start date is given to the month only.
- **The screen:** Learn → "What people paid", labeled "Early results", with the sample size
  first. The method line says "typical" means the median. There's a "What this does not tell
  you" block: people who share receipts aren't a random sample.
- **Stored for it:** `receipt_comparisons` gains `total_cost_pct` and `markup_pct`, from
  the one formula at the day's mid-market rate, written when a receipt is confirmed.

## 2026-10-01: The remittance tax, checked

**D97. The tax follows the IRS proposed regulations** (REG-114499-25, Federal Register
2026-07085, April 13, 2026; proposed 26 CFR 49.4475-1). Claude checked these from search
summaries; the Federal Register itself is blocked from its sandbox.
- **Fees aren't taxed.** The taxed amount is what will reach the recipient. "Service fees,
  State taxes, and charges for other goods and services that are not ultimately transferred
  to the designated recipient" aren't part of it. That's D78's assumption, so the base
  doesn't change.
- **Small transfers aren't taxed.** Transfers of $15.00 or less are left out
  (`REMITTANCE_TAX_SMALL` in the formula, both languages, with test cases at $15.00 and
  $15.01). The receipt tax check says so in plain words.
- **Not final.** The rules apply from the quarter after they're published as final, and as
  of this check they weren't. The app's note now says we follow the proposed rules, which
  aren't final yet.

## 2026-09-30: The receipt model, again

**D98. Receipts are read by Qwen3.8 27B on Groq's free tier, not Qwen3 VL 32B on
OpenRouter** (replaces D92's model and API; its scope, schema and cap rules stand). Angad
asked for something free, since OpenRouter needs prepaid credit, and created the Groq key
the same day.
- **Why the switch was needed anyway:** on 2026-09-30 OpenRouter listed
  `qwen/qwen3-vl-32b-instruct` as going away on 2026-10-09, served by one provider (Alibaba
  Cloud, Singapore and China; no prompt training, retention "unknown").
- **Model:** `qwen/qwen3.8-27b`, Groq's only model that reads images and one of three it
  holds to a strict JSON schema (`strict: true`, with our `anyOf`-null fields). Thinking is
  off (`reasoning_effort: "none"`, `reasoning_format: "hidden"`, which Groq requires with a
  schema), and `max_tokens` is 1,500, since Groq counts what's asked for against the
  per-minute limit. `RECEIPT_MODEL` still overrides it.
- **Free tier, from Groq's docs:** 30 requests a minute, 1,000 a day, 8,000 tokens a
  minute, 200,000 a day for this model. A receipt is about 3,000 tokens (an image counts as
  2,048), so about 60 receipts a day and 2 a minute. Past that, Groq answers 429 and the
  rules read alone; the person types what's missing, as when the monthly cap is reached.
- **Privacy:** Groq keeps no inference data by default, except logs for up to 30 days when
  investigating errors or abuse; Zero Data Retention (Data Controls) removes that exception.
  Its docs don't say "no training" in so many words; third-party summaries say training is
  excluded by contract. The privacy policy says what Groq says.
- **Fallback models are gone** (`RECEIPT_MODEL_FALLBACKS`): Groq has no field for them, and
  no second model there reads images.
- **Other free options looked at:** OpenRouter's `:free` models (most endpoints may train
  on or publish prompts, which our privacy setting excludes; 50 a day); Gemini's free tier
  (prompts may be used to improve Google's products); Cloudflare Workers AI (schema mode only
  on text models, not guaranteed); GitHub Models (prototyping only).
- **Benchmark:** the workflow takes a `model` input and the `GROQ_API_KEY` secret, and the
  script waits out 429s instead of counting them as failures.

## 2026-10-01: Order of the go-live

**D99. Set up every feature first, test after, and pay Apple last.** Angad asked to finish
setting up all the features before exact testing, and to have everything else done before
paying the Apple Developer Program fee ($99 a year). The fee gates only the iPhone
development build, universal links (the Team ID), Sign in with Apple in a real build,
TestFlight and the App Store; Resend, WhatsApp (Meta's test number), the GitHub token, the
extractors, the reviews and Expo Go are free. The membership year starts at payment, so
waiting costs nothing. CLAUDE.md's open items are grouped to match: features to set up,
testing, the CAC submission, thank-yous and outreach, before launch, watching and later.

## 2026-10-01: WhatsApp parked, and the app's look

**D100. WhatsApp is parked.** Meta restricted the new WhatsApp Business Account at once
(error 131031; "Account Restricted, Duration: Permanent" until business verification), and
RemitBridge isn't a registered business (D49). Angad chose to park it rather than register a
business, use a parent's account, or add another channel. Everything on our side stays set
(secrets, webhook, subscription), so it works with no changes if Meta lifts the
restriction. Unofficial WhatsApp libraries were ruled out: they break WhatsApp's terms and
get numbers banned. Telegram stays an option if a chat channel is wanted later.

**D101. The receipt scanner is the first tab, and the app opens on it.** Angad: a real
receipt is a better lead-in than Compare, which "is kind of just math". The tabs are Scan ·
Compare · Tools · Learn · Account (replacing D58's four). Scan left Tools. Links that open
Compare (saved comparisons, TrueCost, the route board) now go to `/compare`; a partner link
and the sign-in callback land on `/`, so on Scan.

**D102. Fewer words, more icons** (Angad: "too much text, not enough... icons"). Reverses
D63's "no icon tiles" and softens D44/D47's "text labels over decoration": every list row
and card leads with an SF Symbol on a mint tile, but icons go next to words, never instead
of them, and there is still no emoji. Tools and Learn's "How it works" and "Go deeper"
become two-column cards (`components/tile-grid.tsx`) with a few words each; the tab
headers lose their subtitle line; the Scan tab leads with one large scan icon, two buttons,
three icon steps and one privacy line. In Expo Go the scan card shows as it will in the
app, and pressing it explains that scanning needs the full build.

**D103. Drawn illustrations in an editorial list, not icon tiles** (replaces D102's tiles
and cards). Angad found the mint-square icons and two-column cards "too vibecoded", and
chose a mix: the website's editorial index (divided list, big titles, no cards) with
custom illustrations. `components/illustrations.tsx` holds one set, drawn as SVG
(react-native-svg, which Expo Go includes): a 64-unit square, ink outlines 2 units wide, a
mint disc behind each, and colour only from the money palette, green for what arrives,
grey for the fee, amber for the hidden markup. So the pictures repeat what the numbers
say: Scan's lead is a receipt in a viewfinder with a name covered and the markup in amber;
the third step is Compare's own cost bar. Settings rows (Account, website links) keep a
small plain SF Symbol in ink, with no tile. Still no emoji (D44).

**D104. Learn is modules; How it works moves to Account.** Angad asked to split Learn into
modules and move "How it works" to Account.
- **Modules:** eight short topics built from the glossary's 80 terms, every term in exactly
  one (`src/data/modules.ts`, checked by a test): The basics; What a transfer really costs;
  How money arrives; Staying safe; Why remittances matter; How money moves between banks;
  Inside a provider; Crypto and stablecoins. Sender-facing topics come first, plumbing
  and crypto last. A module shows its drawing and one line, then its terms as numbered
  lessons that open to the glossary's definition, then a "Try it" tool where one fits
  (Fair rate, Compare, Scam check, What people paid). The A to Z glossary stays under
  "Go deeper". Definitions stay English in every language, as in the glossary.
- **How it works** (fee plus markup, checked prices, no affiliate deals, wrong price) is
  about RemitBridge, not a lesson, so it sits in Account above About.
- **No yellow in the drawings** (Angad, the same day): the hidden markup is a translucent
  green highlighter. The money colours in charts and cost bars (PRD 14.5's amber for the
  markup) are unchanged until Angad says otherwise.

**D105. No yellow anywhere** (replaces PRD 14.5's amber for the markup). Angad doesn't like
the yellow. The cost hidden in the rate is now a mid green (#46a085, 3.2:1 on white),
lighter than the green of what arrives (1.9:1 apart), with a deep green for text (#0e5c49,
7.9:1); pickup charges are a pale green; dark mode uses a pale mint. Every bar and dot has
a text legend, so colour never carries the meaning alone. On the receipt confirmation
screen, values to check are outlined in ink, heavier, instead of amber, since a green
outline would look like a confirmed one. The drawings use a translucent green highlighter
for the markup (D104).

**D106. The website's blog lives in the app too, formatted as on the website.** Angad asked
for the blogs in the app "with similar formatting as the way it is on the website".
- **Ported, not linked:** `mobile/scripts/port-blog.mjs` reads the website repo (never
  writes to it) and writes `src/data/blog.json`: all 30 posts' catalogue entries, and the
  17 written in full with their body blocks exactly as the website stores them. Rerun it
  when the website publishes or edits a post.
- **Figures:** on the website they're React components. The script captures each one
  from the live post page with headless Chrome at phone width (430 px, 2x) and checks the
  count against the data before saving (86 figures). Photo covers are copied and
  resized to 1200 px. 8.8 MB in `assets/blog` in all.
- **Layout:** the website's index (written-in-full count, series as text toggles that are
  also the colour key, cards with cover, series, title, summary, date and read time) and
  post page (cover, series, title, author, date, summary, body, sources, "Keep reading").
  Inline tokens work as on the site: bold, glossary terms (open the glossary), and links
  between posts (open the post in the app; TrueCost and the reckoner open the app's
  tools; anything else opens the website).
- **Colours:** the website's series hues are theme tokens; series 4's amber became a
  slate teal (D105), in the app and in its captured figures.
- **Not yet:** posts are English in every language (the app says so). Figures are
  pictures, so VoiceOver can't read the words inside them; the paragraphs around each
  figure carry the same points. Posts the website writes in its dashboard, if any, aren't
  in the port.

**D107. Learn shows progress, Duolingo-style, without the games.** Angad asked for Learn to
feel more like Duolingo, with "a level of progression" but no "crazy gamification".
- **The tab:** the green band shows terms learned out of 80 with a bar, and a Continue
  button to the first unread lesson; below it, the modules wind down the screen as a path
  of round nodes, each with its drawing inside a ring that fills as its lessons are read,
  a tick when finished, and an "Up next" tag on the next one.
- **A module:** a progress bar; opening a lesson counts it as learned and turns its
  number into a tick; once all are read, a "Module complete" card offers the next module.
- **What it isn't:** no points, streaks, hearts or locks; any module opens any time.
- **Privacy:** progress is kept on the phone (`lib/learn-progress.ts`, local storage),
  like the other preferences, and never sent.

**D108. Saved comparisons and checks get their own screen, reachable from where they're
made.** Angad asked where people find saved comparisons from the tools. They were only at
the bottom of Account, signed in. Now `/saved` holds both, and is reached from the top of
Tools, from Compare (a link under "Save this comparison", and the confirmation itself),
and from Account (one row instead of two lists). Signed out, it says saving needs a free
account and offers sign-in.
- **Also:** Compare's quote cards no longer print the source ("Official API"), at
  Angad's request, to cut text. The source stays on each price's own screen, a tap away,
  and in the card's spoken label, so every figure still names its source (PRD 14.6).

**D109. Depth in the drawings** (Angad: the app is "a tad bit bland"; "maybe something that
makes them look 3D"). Each illustration is drawn in three stacked layers: its disc, shaded
from mint to a deeper mint with a soft highlight at the top left; the drawing as a faded
deep-green silhouette a little down and right; then the drawing. The Learn path's nodes sit
on a darker rim they sink into when pressed, like Duolingo's buttons. All colours are
theme tokens (`depth`, `depthOpacity`, `accentDeep`, `glow`, `glowOpacity`), lighter in
dark mode.

**D110. The tax watch is automatic.** Checked 2026-10-01: the IRS rules on the 1% remittance
tax (IRC 4475) are still proposed (Federal Register 2026-07085); the latest step is Notice
2026-52, extending providers' deposit-penalty relief until final rules apply. So D97's
tax stands. Instead of someone remembering to look, `.github/workflows/tax-rules.yml` asks
the Federal Register API every Monday for an IRS final rule on remittance transfers and
fails, which emails the repo owner, when one appears. Then the final text gets checked
against D97 and the formula updated.

**D111. Learn has two parts, and the path climbs.** Angad: split the modules and the other
learning resources into two tabs, and start the modules at the bottom, going up. Learn's
green band stays fixed with a Modules | Library switch; Modules has the progress, Continue
and the path, now drawn from the bottom up (module 1 lowest) and opened scrolled to the
module you're on; Library has the blog, the glossary A to Z, the route board, What people
paid, RemitBench and the website's papers and workshops.

**D112. Learn's chunky, raised look, everywhere.** Angad: the Learn tab looks great, but the
rest is still too bland. The pieces that make Learn feel alive are now the app's shared
components, so every screen gets them:
- **Buttons** are chunky, like Duolingo's: a darker lip under each (deep green under
  green, a grey rim under outlined, deep green under white on the band) that the button
  sinks into while pressed. The lip and the sink trade the same height, so nothing moves.
- **Cards** sit on a soft rim along their bottom edge.
- **Rows that go somewhere** (Tools, Library, Account, a quote's links) are chunky cards on
  a rim, sinking when pressed, with the drawing or a symbol on a mint disc. Rows that
  state facts (a price breakdown, How it works, saved items) keep the website's thin
  dividers, since they're for reading, not tapping.
- **The green band** carries the website's bridge mark, large and faint, behind the title.
Tokens: `primaryDeep`, `rim`, `inverseRim`.

**D113. Rate alerts are push notifications, built now** (D34 said post-launch; Angad asked
for them now). "Tell me when it's better" on Compare opens a screen with a target in the
receiving currency, starting a little above today's best standing price for the checked
amount, method and payment, moved in round steps (₹100 near ₹47,000).
- **Storage:** `rate_alerts` (migration 20261001000000), owner-only by RLS like saved
  comparisons, at most ten each, deleted with the account; a client can't mark one sent.
  It holds the phone's Expo push token and the language, nothing else about the device.
- **Sending:** the "Rate alerts" workflow runs after every Scrape and Manual prices run.
  It calls `due_rate_alerts()` (service role only: it returns tokens), which matches each
  alert against the best standing, fresh, non-promotional price, and sends through Expo's
  push service in the person's language, at most once in 20 hours per alert. Phones that
  stopped taking notifications have their alerts deleted. Before the migration is pushed,
  the workflow finds nothing and passes.
- **Tapping one** opens Compare on that route, amount and method. Alerts are listed on
  the Saved screen, with delete.
- **Needs before it works for real:** the migration pushed, and the iPhone development
  build (Expo Go and simulators can't get a real push token; EAS sets up Apple's push key
  with the paid Apple account).
- Privacy policy updated: what's kept, and that Expo, Apple and Google deliver the message.

**D114. "Hi, [name]" on the home tab.** Angad asked for a greeting at the top. The Scan tab's
green band says "Hi, Angad" above its question, or "Hi there" with no name. The name is
the one typed in Account ("Your name", shown when signed in), else the one Google or Apple
gave, first name only, kept in the account's metadata and deleted with it. Also fixed:
the empty saved-comparisons "Compare prices" button still went to `/`, which is Scan since
D101; it goes to Compare.

**D115. Which other providers can be automated, checked 2026-10-01** (Angad: "check for more
prices and any ways to expand our aggregate database"). Read in a real browser, since plain
requests were blocked on 2026-09-28. Full quotes are in `docs/MANUAL_RESEARCH.md`.
- **Terms forbid automated access** (no adapter): Ria, MoneyGram, Xe, WorldRemit, Xoom
  (PayPal's user agreement), Pangea, Intermex, Taptap Send, and Remitly (2026-09-28).
  Sendwave is the same company as WorldRemit (Zepz) and is treated the same until its
  own sender terms are read.
- **Western Union:** neither its terms nor robots.txt forbids it, but its prices load
  through a call guarded by bot protection. Getting past that would break PRD 9.12, so
  it stays manual, waiting on the permission request sent 2026-09-28.
- **Instarem: cleared.** Its terms and US customer agreement have no automated-access
  clause, robots.txt allows everything but `/wp-admin/`, and its own site's quote endpoint
  (`/api/v1/public/transaction/computed-value`) answered one honest request with its rate,
  its fees and when the rate was updated. It is the next adapter to build, once Angad says
  go: a provider row (a migration he pushes), the adapter with archived raw responses,
  and care with its "first transfer" and "special FX rate" offers, which are promotions
  (the gate's `is_promotional`).
- **The World Bank's Remittance Prices Worldwide** publishes provider-by-provider prices for
  42 US routes (including MoneyGram, Ria, Western Union, WorldRemit, Pangea and banks),
  free to reuse with credit ("The World Bank, Remittance Prices Worldwide, available at
  http://remittanceprices.worldbank.org") and without implying endorsement. The newest
  survey is Q3 2025 (collected August 2025), so it never appears as a current price in
  Compare. It fits research, the observatory and Learn, labelled with its quarter. The
  Excel download needs Angad's yes (a plain request got 403; a browser can fetch it).

**D116. `host.exp.Exponent` removed from Apple sign-in's client IDs** (Angad, 2026-10-01; the
D60 "before launch" item, done early). Apple sign-in now accepts only the app's own bundle,
`org.remitbridgelabs.app`, changed live through Supabase's Management API and matched in
`supabase/config.toml`. Sign in with Apple no longer works inside Expo Go, which was only
ever a development convenience (the simulator hides Apple anyway); the development build
has the real bundle ID.

**D117. Two of Angad's calls, 2026-10-01.** The CAC entry waits until the app itself is
finished (the deadlines stay Oct 23 internal, Oct 26 official). The Hindi translation
review goes to Angad's mother: she reads `docs/translation-review/hi.md`, agrees in writing,
and is named with the date in `mobile/src/i18n/languages.ts` (D69).

**D118. Instarem is automated, and the World Bank survey is in the repo for research**
(Angad's yes to both, 2026-10-01).
- **Instarem adapter** (`engine/src/remitbridge_engine/adapters/instarem.py`): Instarem's
  public quote endpoint, 20 quotes a run (four routes, the amount grid), bank deposit paid
  from a bank account, 5 seconds between requests, on the same 6-hourly Scrape schedule.
  A signed-out visitor gets a first-transfer rate; the adapter publishes the standing
  (`regular_*`) rate and fees instead, working out the amount received the way Instarem
  does (fees off, then the rate), and refuses any quote where Instarem's own first-transfer
  figure doesn't match that calculation, or that carries a warning, a tax or a coupon. The
  first local run against the live endpoint published 20 of 20 through the gate: no fee,
  markups of 0.4% to 0.9%. Migration `20261001010000_instarem_provider.sql` adds the
  provider row, which quotes need; the smoke test now expects 9 providers.
- **World Bank Remittance Prices Worldwide**: `research/world-bank-rpw/` holds `extract.py`,
  the 28,532 US-sending rows from Q2 2016 to Q1 2025 as `us-sends.csv`, and `summary.md`
  (every service surveyed on the four Tier 1 routes in Q1 2025, and the median cost of a
  $200 transfer by year). The 49 MB workbook isn't committed. The website shows a newer
  round (Q3 2025) than the download. Nothing here reaches Compare; any use in the app names
  the World Bank and the quarter, and never implies the World Bank endorses RemitBridge.

**D119. A scanned receipt says what you could have kept** (Angad, 2026-10-01: "how much money
they could have saved if they chose the most efficient provider"). A new part of the result,
right after the true cost, built by `bestOption` in `packages/receipt/src/result.ts` (so the
app, the Edge Function and any later surface agree) and fed by `scan-receipt`.
- **The comparison:** every provider's published standing price for the same route and
  checked amount, the same way of receiving, and the same way of paying. Each option sends
  the receipt's own amount with its own fee and rate (and the same tax), costed with the one
  formula at the receipt day's mid-market rate; "could have kept" is the difference in true
  cost, in dollars, plus what the family would have received.
- **Which prices:** from within a day of the transfer when we have any; otherwise today's,
  and the screen says so ("We don't have prices from Sep 3, so these are today's").
- **Fair, or nothing:** a cash pickup is never compared with a bank deposit, and promotions
  never count. A card payer is also compared with paying from a bank account when that's
  all we have, and told so (they have a bank account); a cash or money-order payer isn't
  (they may not). With nothing fair to compare, the screen says why instead of a number.
- **Honest scope:** every result names the providers compared and says we don't have every
  provider yet; an amount we don't check is worked out from the nearest checked amount and
  labelled. When the receipt already had the best price, it says that.
- Not yet in the WhatsApp reply (parked, D100). `scan-receipt` redeployed 2026-10-01.

**D120. Swipe left or right to change tabs** (Angad, 2026-10-01). A sideways pan anywhere on
a tab moves to the next or previous tab in the bar's order (Scan, Compare, Tools, Learn,
Account), in `mobile/src/app/(tabs)/_layout.tsx`. It must be clearly sideways (a gesture
that starts vertical stays with the scroll view) and long or quick enough, so reading and
scrolling are unchanged. Native tabs switch without updating the layout's `usePathname`, so
each tab records itself when it comes into view (`lib/current-tab.ts`). The app now has
the gesture-handler root it needs (`GestureHandlerRootView` in the root layout).

**D121. Motion across the app** (Angad, 2026-10-01: "more animations that make the app
smoother"). In the website's register (D18, `components/motion.ts`): short, small,
ease-out, and off when the phone asks for reduced motion. In `components/motion-views.tsx`:
- **Tabs:** each tab's body rises into place when it comes into view (a fade and a 10pt
  lift after a tap; a 28pt slide from the side swiped from, D120). Native tabs switch with
  no motion of their own. A body starts hidden, and the tab coming into view hides the
  others (out of sight by then), so a tab only animates in from hidden: resetting on its
  own focus flashed the content first (Angad, 2026-10-01), and resetting on blur blanked a
  tab while a pushed screen slid over it.
- **Compare:** the price cards arrive in turn, best first, each time a new set loads, and
  each card's cost bar fills from the left.
- **Progress:** Learn's progress bar and a module's progress bar fill to their value.
- **Segmented choices** (delivery method, Modules | Library): one green thumb slides to the
  choice. When stacked for large text, the chosen row is filled as before.
Tests run with the stand-ins Reanimated ships (`mobile/jest.setup.js`).

**D122. Learn's path climbs a mountain** (Angad, 2026-10-01: "add a background to the learn",
then "make the learn icons more centered"). Behind the modules, a broad mint mountain with
its shaded side drawn the way the app's drawings show depth (D109), rolling hills at its
foot where module 1 sits, and a few dots in the sky; mint tokens only, so dark mode
follows, and it scrolls with the path (`LearnBackdrop` in `components/learn-path.tsx`).
The dashed line is green at low opacity so it reads on the mint, and each module's name
sits on a small card so it reads on the scene. The path's sideways swing is halved (at most
52pt either side of the middle), so the modules zigzag gently near the centre.

**D123. Store readiness without the accounts** (Angad, 2026-10-01: "finish everything except
the stuff that requires the accounts"; his dad will hold the Apple and Google accounts
until Angad is 18, then the apps transfer).
- **`docs/store/listing.md`:** every field both stores ask for, drafted to paste: names,
  descriptions, keywords, URLs, App Privacy and Data safety answers that follow
  `site/privacy.html`, age and content ratings, the financial-features declaration ("no
  financial features": the app shows information and never moves money), notes for App
  Review, the closed-test message for Google's 12 testers, and the screenshot plan.
- **Build config:** `usesNonExemptEncryption: false` (standard HTTPS only, so no export
  question on each upload); Android asks for the camera explicitly and no longer for the
  microphone, overlay or legacy storage writes it never used.
- **EAS:** the two public `EXPO_PUBLIC_SUPABASE_*` values now exist for preview and
  production builds too (they were development-only, so those builds would have shipped
  without a database).
- Not doable without accounts: Android push needs a Firebase project's FCM key uploaded to
  EAS; submission IDs go in `eas.json` once the store records exist.

**D124. The scanner's later screens can be seen before the iPhone build.** A development-
only screen, Account > "Preview the receipt screens" (`mobile/src/app/dev/receipt-preview.tsx`,
a release build sends the route home), shows the value check and the result three ways
(that day's prices, today's, nothing fair to compare) with made-up receipts and a drawn
stand-in for the covered photo (`mobile/src/dev/`). The samples' comparisons are worked out
by the real `bestOption`, so they agree with the true cost above them. First fix from it:
"what you could have kept" is a mint card with a green left edge, so it reads apart from the
dark true-cost block above it.

**D125. The glossary in Hindi** (Claude's draft, 2026-10-01). All 80 definitions, in the
Hindi app strings' own words (कंपनी for provider, फ़ीस for fee, मिड-मार्केट रेट), in
`mobile/src/data/glossary-translations.ts`. The glossary and the module lessons both show
the Hindi with the English term beneath it, since that's the word printed on receipts
(`termIn`). The Hindi review sheet now carries the glossary too, term and definition, 840
lines in all. Like the rest of Hindi, it shows only in development builds until the
reviewer signs off (D69). Spanish, Tagalog and Vietnamese glossaries wait for reviewers.

**D126. The receipt result shows rather than tells** (Angad, 2026-10-01: "way too much text…
add more data visualizations"). Each paragraph became a chart with a short label
(`mobile/src/components/receipt-charts.tsx`):
- **The cost on a scale:** the receipt's % as a dot, with the UN target (3%, the good zone
  shaded) and the world average (6.36%) marked.
- **Where the cost came from:** one bar split into fee, tax, markup and pickup, amounts
  beneath.
- **What arrived:** the whole bar is what the mid-market rate with no fee would have
  delivered; the filled part is what did; the end is marked as lost.
- **Could have kept:** your cost and the cheapest provider's as two bars.
- **Advertised vs. paid:** mid-market, advertised and the receipt's rate as dots on one
  line, so the gaps are distances.
- **Tax** and **"paid from a bank instead"** as a status line and two bars; **missing
  disclosures** as small chips.
Every chart's accessibility label carries the same facts in words, and the tests check
those labels. Red stays for real errors: a mismatch shows a neutral mark. The long "rule"
and "advertised" sentences are gone from all five languages.

**D127. Firebase for Android push** (Angad, 2026-10-01). Firebase project `remitbridge` on the
RemitBridge Google account (Spark, free; Analytics and the Developer Program sign-up off),
with the Android app `org.remitbridgelabs.app` registered. Its `google-services.json` is
config rather than a secret, but holds an API key, so it stays out of git: it's at
`mobile/google-services.json` (git-ignored) and on EAS as the secret file
`GOOGLE_SERVICES_JSON` for every environment, read by `mobile/app.config.ts`. Angad
generated the service account key and uploaded it with `eas credentials` as the FCM V1 key
(2026-10-01); it's a real secret, so it never passed through Claude.

**D128. A warmer greeting** (Angad, 2026-10-01: "Hi there" felt off-putting). The home tab
now greets by the phone's time of day, with the first name when we have one and an
exclamation mark: "Good morning, Angad!", "Good afternoon!", "Good evening!" (morning 4 am to
noon, afternoon to 5 pm). In all five languages (Spanish with its opening ¡).
Then moved out of the green band (Angad: "way too easy to ignore"): it sits at the top of the
page, 28pt extra-bold dark text with a green left edge, and the band's subtitle is full
white rather than the muted tint, for contrast. The privacy line under the steps now says
details are covered "before anything is sent to our database" (Angad's wording).

**D129. Native Google sign-in** (Angad, 2026-10-01: Google's page said "continue to
gmzljjdnwndvqciqicbx.supabase.co"). The browser flow shows the Supabase project's address;
Google's own sign-in sheet (`@react-native-google-signin/google-signin`) shows the app's
name and no address, and its ID token goes to `supabase.auth.signInWithIdToken`, as Apple's
does. A custom auth domain was the other way, at about $35 a month on Supabase's paid plan,
with the browser page still there. The Google clients live in the "Remittances
Benchmarking" Google Cloud project, beside the web client Supabase already trusts.
- Native runs on iPhone in the app build; Expo Go (no native module) and Android keep the
  browser flow. Android needs its own Google client with the signing key's SHA-1, which
  exists only after the first Android build.
- Set up 2026-10-01: the iOS OAuth client "RemitBridge iOS" (bundle `org.remitbridgelabs.app`,
  `526944791895-a408…`; public, as client IDs are), as `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
  locally and on EAS beside the web ID; Supabase's Google client IDs are now web then iOS,
  with the nonce check skipped (iOS tokens need it). The browser flow still uses the web
  client, checked. Seen for real in the iPhone build.

**D130. Claude writes the receipt extractors** (Angad, 2026-10-01: "go ahead and do the
extractamountsent and allat stuff"). Supersedes D86's split and D72's "Angad writes the
parser's field-extraction heuristics himself": all 13 functions in
`packages/receipt/src/extract/fields.ts` are Claude's, with shared reading helpers in
`extract/read.ts` (labels at the start of a line, longest label wins; amounts with their
currency; rates either way round; dates month first). **For the CAC's AI-use disclosure,
the rule-based parser is now AI-written**; `docs/AI_USAGE.md` says so, and the write-up
(`docs/cac/submission.md`) must not claim it as Angad's code.
- Results: the four fixtures 47 of 47. The 60 synthetic receipts read back with OCR, which
  weren't used to write the rules: 97.8% accuracy and 99.0% precision on the first run
  (model mode was 82.3% on Groq, D98). After handling OCR's usual slips (a currency sign
  read as a stray letter or as a "3", a name split in two, "=" stuck to a number), all but
  two values right, and the one wrong number is flagged for the person to check.
- Anything read through a smudge or a guess gets a confidence below 0.8, so the model and
  the person check it (D79); an amount received far from amount sent × rate is flagged.
- A cash pickup is inferred, at 0.5, from a pickup charge when the receipt doesn't print the
  delivery method.

**D131. A blurry receipt is turned back, with a reason** (Angad, 2026-10-01: "if a receipt is
ever too blurry, it should tell the user so"). Before, only a photo with no text at all was
caught; a blurry one gave garbled text that went through as if it were fine.
- **On the phone, before anything is covered or sent** (`packages/receipt/src/quality.ts`,
  `mobile/src/lib/receipt-scan.ts`): in each word OCR found, the steepest step from paper to
  ink is compared with the word's contrast, which estimates the blur's width; divided by the
  word's height, so it means the same at any photo size. The page's median word decides.
- **Calibrated, not guessed:** 8 synthetic receipts drawn at blurs from 0 to 5 px and read
  back with tesseract. At 0.075 or less the rules read every value; 0.075 to 0.095, 64% to
  100%; from about 0.095, half or fewer. So 0.09 and up is "too blurry to read, take it
  again", and 0.07 to 0.09 shows a warning on the preview but lets the person continue.
- **Backstop after the server reads it:** if neither the rules nor the model found the amount
  sent, the total or the amount received, the app says it couldn't read the amounts (the
  photo may be blurry or cut off), asks for another, and deletes the stored receipt.
- "No text found" now also says the photo may be blurry. If the pixels can't be measured, the
  scan goes on (the backstop still applies). Thresholds come from tesseract, not the phone's
  ML Kit: check them on real phone photos.

**D132. Smoother motion** (Angad, 2026-10-01: "make all the animations higher quality").
Springs replace fixed-time curves for things that move because of a touch or a choice
(`SNAPPY` and `GENTLE` in `components/motion.ts`, damped just short of a bounce); fills use one
long ease-out (`EASE_OUT`, expo). Specifically: chunky buttons now spring down onto their lip
as a transform (before, an instant border swap that jumped); the segmented thumb springs; a
tab arriving fades fast while it moves on a spring, with a slight scale from 98.5% after a tap;
lists reflow on a spring; bars fill on the longer curve; each Scan step rises in instead of
swapping in a frame. All of it still stops when the phone asks for reduced motion.

**D133. The confirmation screen doesn't say who read a value** (Angad, 2026-10-01: "remove
the read by AI thing"). The line under each value said "Read from the text" or "Read by AI";
now it shows only what the person can act on: "You entered" for a changed value, "Not found"
for a missing one, and "Please check" as before. Which reader found each value is still
stored (`receipt_fields.extraction_path`) and measured by the benchmark.

**D134. The Apple developer account is an individual one, in Angad's dad's name** (Angad,
2026-10-01, with his dad's permission). Individual / Sole Proprietor, so the App Store shows
his dad's legal name as the seller; an organization account would show "RemitBridge" but needs
a registered entity and a D-U-N-S number, which RemitBridge doesn't have (D49). Enrolled on
the web the same day: details confirmed, the Program License Agreement accepted and the $99
paid by Angad on his dad's account. Apple says a purchase can take up to 48 hours to process.
The app moves to Angad's own account when he's 18 (D123).

**D135. A security pass over every place sensitive data lives or moves** (Angad, 2026-10-01:
"go through every data security concern that could possibly arise and solve it"). The whole
list, with what stops each threat, is `docs/SECURITY.md`. What changed:
- **No password sign-in.** Supabase's email provider takes passwords even though the app
  never uses one, and sign-ups were auto-confirmed: anyone could register another person's
  address with a password and later read what that person saved. Email confirmation is now
  on (live), and `custom_access_token_hook` refuses a token for a password sign-in or a
  session that began with one (in the migration; switched on once it's pushed). Code
  sign-ups get a random password from Supabase, so "has a password" couldn't be the test.
- **Sign-in redirects** go only to `remitbridge://` and Expo Go on a private network
  (live); `exp://**` let any Expo server on the internet receive someone's sign-in.
- **The session on the phone** is AES-256-GCM encrypted with a Keychain/Keystore key that
  never leaves the device (`expo-secure-store`, expo-crypto's AES); a plain-text session
  from an older build is encrypted on first read. Android backup is off.
- **Apple sign-in** sends a one-time nonce. **Unredacted photo files** are deleted from the
  app's cache once OCR has read them.
- **Rate limits per network address** on what the public key can write and on
  scan-receipt (30 scans an hour); only an HMAC of the address with a daily random key is
  kept, for a day. The WhatsApp function and worker are exempt via the intake secret.
- **Images** must really be JPEG or PNG (first bytes) and at most 8 MB.
- **Promised deletions run on a clock** (pg_cron): expired receipts hourly, WhatsApp numbers
  within the hour, rate-limit counters daily. Before, they ran only when the next receipt or
  photo arrived.
- Trigger functions and `is_admin()` are no longer callable anonymously; every function has
  a fixed search_path; free-text columns are capped; push tokens are kept out of logs; the
  privacy policy now covers route-request emails, the network address and the safeguards.
- Found and fixed nothing in git history (one "Meta token" hit was bytes of a sample JPEG).
  `npm audit`'s three findings are inside Expo's build tools only.
- **An exposure of Claude's own making:** reading the project's API settings printed the
  legacy JWT secret into the session. It isn't public, but it is treated as compromised:
  rotating it (move functions and workflows to the new `sb_secret_` key, then Migrate,
  Rotate and Revoke under Settings > JWT) is Angad's next step with Claude.

**D136. Learn teaches by lessons, not fold-out definitions** (Angad, 2026-10-01: "make the
terms be taught in a more gamified way rather than just being basic dropdowns").
- A lesson (`app/lesson/[id].tsx`, logic in `lib/lesson.ts`) takes up to five new words:
  each on a card, then "Which word means this?" (four choices); then a review round the
  other way, "What does X mean?" (three definitions). A miss comes back once at the end.
  10 XP right first time, 5 on the retry; a combo counter; a day streak; a finish screen
  with XP, accuracy and the streak. Haptics on answers. Full screen with a close button.
- Wrong answers shake and grey; they're never red (red is for real errors, PRD 14.5).
- A word counts as learned when it's answered right. XP and the streak stay on the phone.
- The module screen has "Start lesson" (or "Practice these words") and a word list that
  opens each word in the glossary; Learn's Continue starts the next lesson directly, and the
  streak and XP show under its progress bar.
- **The dropped first tap, found:** a view with a Reanimated `entering` animation ignored
  taps for a few seconds after it appeared (Continue seemed broken in a lesson). Every
  `entering` in the app (onboarding, sign-in, Compare's cards, the Scan steps, lessons) is
  now `Rise` or a spring on the view's own transform, and taps land at once (checked in the
  simulator).

**D137. Off the legacy keys, so the exposed JWT secret can be revoked** (Angad, 2026-10-02:
"change the master key"). The legacy anon and service_role keys are tokens signed with the
JWT secret Claude printed into a session (D135), so revoking that secret switches them off.
First, everything was made to work with Supabase's newer keys as well:
- Edge Functions read `SUPABASE_SECRET_KEYS` / `SUPABASE_PUBLISHABLE_KEYS` when the platform
  provides them, else the legacy values (`supabase/functions/_shared/keys.ts`).
- The engine, the WhatsApp photo worker, the rate-alert sender and the workflows send an
  `sb_` key only in the apikey header (it isn't a token) and a legacy key as before; the
  GitHub secret `SUPABASE_SERVICE_ROLE_KEY` can hold either.
- `delete-account`, `process-prices` and `notify-route-launch` no longer rely on the
  gateway's JWT check (it only knows the legacy secret); each already checks the caller in
  code, and all three were tested refusing no login, a forged token and the public key (401).
- SSL enforcement is on for the database (Angad's ask, same day).
Then: a secret key into the GitHub secret from Angad's terminal; Migrate and Rotate under
Settings > JWT Keys; once everything runs on the new keys, disable the legacy keys and
revoke the old secret.
- 2026-10-02: done so far. The GitHub secret now holds the project's `sb_secret_` key (set from
  Angad's terminal, never displayed); rate alerts, manual prices and a full Scrape run (reads
  and raw-archive uploads) passed on it; a throwaway function confirmed Edge Functions get the
  newer keys, then was deleted. The project already signed logins with an ECC key, with the
  legacy HS256 secret "previously used". Disabling the legacy keys and revoking the secret
  are Angad's clicks: the browser step was refused for Claude.

**D138. WhatsApp in the app: link a chat to an account, chat with the bot, show its number**
(Angad, 2026-10-02: "it should do all of the above, but most specifically it should link
whatsapp to this account"). Built without storing phone numbers:
- **Linking:** Account > Link WhatsApp makes a one-time code (six characters without
  0/O/1/I, ten minutes, one live per person) and opens WhatsApp with "LINK <code>" typed in.
  Sending it proves the person holds the number; the bot calls `link_whatsapp()`, which
  points the chat's existing keyed-hash row at the account. Then "SAVE 500 to India" on
  WhatsApp adds that comparison to the account's Saved (the amount goes to the account the
  person chose, never to the chat's row). UNLINK on WhatsApp or Unlink in the app undoes it;
  deleting the account unlinks it (a check that tied the link and its date together made
  account deletion fail, caught by the local checks, so a trigger clears the date instead).
- **Chat on WhatsApp** with the bot's number, from the public `app_settings` table, so it
  switches on for everyone (`whatsapp_live` = true) without a new build once Meta lets the
  bot reply to anyone; until then only development builds show it.
- **Not built: rate alerts by WhatsApp.** Messaging someone first needs their real number,
  which the privacy rule doesn't allow to be stored; that's Angad's call.

**D139. Rate alerts by WhatsApp, with the number kept encrypted** (Angad, 2026-10-02: "you
can store numbers as long as its encrypted for whatsapp and abides by all data
protection/privacy"). This changes the privacy rule "on WhatsApp, store only a hashed phone
number" for one case: a chat the person has linked to their account.
- **When it's kept:** only when someone links WhatsApp (D138), which the app explains next to
  the button. The bot seals the number with AES-GCM under a key only the whatsapp function
  holds (derived from WHATSAPP_HASH_SECRET with its own label, separate from the photo
  queue's), and stores only the sealed text (`whatsapp_users.number_sealed`).
- **When it's deleted:** unlinking (app or UNLINK), STOP, or deleting the account clears the
  number and deletes that person's WhatsApp alerts, by trigger, so no path can leave either
  behind. Checked locally for all three.
- **Who can open it:** only the whatsapp function, when the "Rate alerts" workflow hands it
  due alerts (authenticated by RECEIPT_INTAKE_SECRET). Never logged; sent only to Meta.
- **Alerts:** `rate_alerts.channel` is 'push' or 'whatsapp'; a WhatsApp alert needs no push
  token and is refused without a linked chat. Messages go through the approved template
  `rate_alert` (`docs/whatsapp-templates.md`), English and Hindi.
- The privacy policy says all of this in plain words.
- 2026-10-02, done: Angad disabled the legacy API keys and revoked the legacy HS256 secret.
  Checked: the secret shows "revoked", the old anon key is refused as a key and as a token
  (401), the smoke test passes 63/63, and the Manual prices workflow passes on the new key.

**D140. Limits on AI spending, per person and per day** (Angad, 2026-10-02: "someone
shouldnt just be able to drain all my api because theyre spamming it. set a limit on number
of msgs maybe, and same for number of reciept uploads on the app"). Each receipt scan asks
the model at most once; answering its follow-up questions asks it nothing. Before this, one
person could spend the month's 2,000 model calls in a day: the app had only 30 scans an
hour per network address, and WhatsApp only 30 messages an hour per number. Defaults picked
on Angad's behalf:
- **App:** 10 scans a day per phone (the app's random install ID, sent with each scan), 10 a
  day per signed-in account across its phones, and 100 a day per network address, on top of
  30 an hour per address. The install ID can be left out or made up, so the address limit
  and the model caps are what bound someone set on spending. The Scan tab says which limit
  was hit: "try again in an hour" or "you can check more tomorrow".
- **WhatsApp:** 10 receipt photos a day per number (told so each time; the photo isn't
  queued), and 100 messages a day per number (one reply, then silence), on top of 30 an
  hour. The WhatsApp worker's own scans aren't counted again in scan-receipt.
- **Overall:** 200 model calls a day (`RECEIPT_MODEL_DAILY_CAP`), beside 2,000 a month, so a
  bad day spends at most a tenth of the month. Past either cap, receipts are still read by
  the rules and the person types what's missing.
- **Privacy:** the counters keep only an HMAC of the ID, number hash or address under the
  day's random key, deleted within a day (as D135's address limits). The privacy policy
  says so.
- **Fail open:** if a counter can't be reached, the request goes through; the model caps
  still hold, and they fail closed (no call without an allowance).
- 2026-10-02, live: the migration applied by Angad in the SQL editor (the CLI couldn't reach
  the database from his network), `whatsapp` and `scan-receipt` deployed, and the live smoke
  test passes 66/66 with the three new denials (42501).

**D141. RemitBridge Labs: the operator, its public details, and research receipts kept 24
months** (Angad, 2026-10-02). Replaces D49.
- **Structure.** The project is being incorporated as a Washington nonprofit corporation,
  "RemitBridge Labs" (the state stores REMITBRIDGE LABS). The Articles were filed on
  2026-10-02 and are not accepted yet. The old names "RemitBridge Systems Lab" and
  "RemitBridge System Labs" are retired; "RemitBridge" stays the short name (the app, the
  logo, the WhatsApp display name). Angad owns the code, the RemitBridge name and the
  domain. The code is MIT-licensed by him (`LICENSE`), which already covers the
  corporation's use; the name and the domain will be licensed to RemitBridge Labs under a
  written agreement that doesn't exist yet (`OWNERSHIP.md`). RemitBridge Labs publishes and
  operates the app, the site and the bot, and is the party in the privacy policy and terms.
- **Legal-status wording is gated.** `INCORPORATED` in `site/site.config.json` (false until
  Angad says the state has accepted the Articles) switches the site footer and the app's
  Account line from "© 2026 RemitBridge Labs" to "© 2026 RemitBridge Labs, a Washington
  nonprofit corporation". **Never say "charity", "501(c)(3)" or "tax-deductible" anywhere
  until Angad says the IRS has approved it.**
- **One config file** for the operator's public details: `site/site.config.json` holds
  `LEGAL_NAME`, `CONTACT_EMAIL`, `MAILING_ADDRESS`, `META_DOMAIN_VERIFICATION` and
  `INCORPORATED`. The site's build (`site/build.mjs`, run by Vercel) stamps them into the
  HTML, because Meta's domain check reads raw HTML and runs no JavaScript; the app, the Edge
  Functions (`_shared/site-config.ts`) and the engine's user agent read the same file. No
  home address ever goes in it.
- **Contact email moves to hello@remitbridgelabs.org** (forwarded to the Gmail), for Meta's
  verification to match the business to its domain. Everything reads `CONTACT_EMAIL`; the
  value stays the Gmail until Angad confirms forwarding works, then that one value changes
  (and the functions are redeployed). Past outreach logs keep the address they were sent from.
- **Privacy policy and terms describe what the code does** (Angad: "the policy must describe
  what the code actually does. Keep the features"). Both are marked "DRAFT: pending legal
  review" and stay English-only until that review; app strings get all five languages.
  WhatsApp numbers: hashed, except encrypted for up to an hour while a receipt photo is read
  (D94) and while a chat is linked, for alerts (D139). Receipts: covered text, and sometimes
  the covered photo, go to Groq with zero data retention; the text is never stored; the
  figures are kept 30 days. Price sources: providers' public websites, provider APIs used
  with permission (Wise), prices entered by RemitBridge staff, Frankfurter's mid-market
  rates. Found while writing it and added: GitHub runs the WhatsApp photo reader (the
  original photo, in memory only), Meta carries the bot's messages, Vercel hosts the site.
- **Research receipts end after 24 months**, image and figures, instead of never
  (`20261003010000_research_retention.sql`). Every receipt now has an end date. The hourly
  job deletes expired receipts without an image; one with an image is deleted by
  scan-receipt on the next scan, image first through the Storage API, row second, because
  Supabase doesn't allow deleting Storage files from SQL and deleting only the row would
  leave the image behind.
- **DCO:** `CONTRIBUTING.md` requires signed-off commits. The check that enforces it (pull
  requests and pushes to `main`) is turned on when the first outside contributor starts;
  until then Angad is the only committer and pushes straight to `main` (D24). Claude never
  adds a Signed-off-by line: that certification has to come from Angad.
- **Stores:** no change now. Once incorporated, RemitBridge Labs gets a D-U-N-S number and
  Organization developer accounts on Apple (converted from the individual one, D134) and
  Google, so it shows as the publisher.
- 2026-10-03: forwarding for hello@remitbridgelabs.org runs through ImprovMX's free plan
  (GoDaddy charges for forwarding). Angad made the ImprovMX account; Claude added the alias
  and three DNS records at GoDaddy (two MX, one SPF TXT), leaving every other record as it
  was. The domain had no MX before, so nothing that received mail could break. It only
  receives; sending as hello@ is a later step.
- 2026-10-03: live. The 24-month migration was run by Angad in the SQL editor and
  scan-receipt deployed (smoke test 67/67). hello@remitbridgelabs.org forwards (Angad's
  test arrived, first in Spam) and sends: Gmail's "Send mail as" through Resend's SMTP with
  a sending-only key Angad created for this domain (the permission system refused Claude
  creating the key, as a secret write), replying from the address a message was sent to.
  `CONTACT_EMAIL` switched to it.
- 2026-10-03, Angad: **no mailing address on the site** ("Lets not put a PO box and rather
  tell them to get in contact if there's a need for that"). `MAILING_ADDRESS` stays empty,
  and the Contact sections (support, privacy, terms) say "Need our mailing address? Email
  hello@remitbridgelabs.org and we'll send it." Setting a value later shows it instead.
- 2026-10-03, Angad: he has also started filing to register RemitBridge Labs as a
  nonprofit/charity, under review. The wording rule doesn't change until he says it's
  approved: no "charity", "501(c)(3)" or "tax-deductible", and "nonprofit corporation" only
  with `INCORPORATED`. A state charity registration and IRS 501(c)(3) recognition are
  separate approvals; "tax-deductible" needs the IRS one.

**D142. Hand price checks with Claude transcribing** (Angad, 2026-10-04: "im comfortable with
doing this since i am doing all the clicks so its not automated"). For the hand checks of
providers whose terms forbid automated access (D52), Angad drives each provider's page
himself, and Claude reads the numbers from screenshots of what he has on screen and fills
the sheet. Claude flagged that these terms ban copying prices by automated tools and that
reading the page this way could count; Angad decided it's acceptable because a person does
every navigation and click. Limits: Claude never navigates, clicks or types on a
provider's site, there's no schedule, and it's only the hand-check sheet. The evidence for
each price is its page address and check time (saving screenshots as files didn't work in
this setup). Where a page shows a first-transfer deal next to the struck-through regular
rate and fee, the regular price is loaded (received = (paid − fee) × regular rate) and the
deal goes in the promo text; where only the deal is shown, the deal is loaded, labelled
first transfer only. Prices still load as manual observations and pass the
same publish gate. Fee-on-top providers (Remitly) are recorded with the amount actually
paid (send amount plus fee), so (paid − fee) × rate matches what the page shows.
- 2026-10-04, first round: 27 hand prices (7 providers x 4 routes at $500, bank deposit;
  WorldRemit doesn't offer bank deposit to Vietnam), read by Claude from Angad's screen.
  Remitly, MoneyGram and WorldRemit pages didn't show the payment or delivery method;
  Angad confirmed bank account to bank deposit for those. Ria Philippines and Vietnam are
  debit card (the page's setting). Loaded by Angad in the SQL editor, run through the gate
  by the Manual prices workflow (run 37189113707): published 27, quarantined 0. Hand prices
  turn stale after 24 hours (STALE_AFTER_S), so they need re-checking to stay current.

**D143. Google Play waits for the RemitBridge Labs organization account** (Angad, 2026-10-04:
"I want to register it with a nonprofit for google so lets hold off for that"). No personal
Play account through Angad's dad; the app is published on Google Play by RemitBridge Labs as
an organization once Washington accepts the Articles and it has a D-U-N-S number. Side
effect: Google's 12-tester, 14-day closed test applies to new personal accounts, not
organization ones. Google for Nonprofits (a separate program) needs the IRS 501(c)(3) letter.
Replaces the personal-account plan in D32/D123 for Google Play only; Apple stays individual
for now (D134), so the CAC demo isn't held up.

**D144. Hand-checked prices stay in Compare for 7 days, as "Older prices"** (Angad,
2026-10-07: "add all the comparisions we previously sourced to the app as well", then
"Both": keep old hand prices visible, marked old, and re-check them). PRD 9.5 drops every
price from the rankings at 48 hours, which suits scraped and API prices that refresh every
few hours, but hand prices (D142) need Angad at the keyboard, so they vanished two days after
each check. Now a new view, `compare_quotes`, adds hand-checked prices up to 7 days old, with
`is_older` past 48 hours. Compare lists those under their own "Older prices" heading with a
line saying to check with the provider, ranked among themselves and never above a current
price; each card still says "Stale" and when it was checked. Only Compare uses the view:
`latest_quotes` is unchanged, so rate alerts, the WhatsApp bot and the receipt result stay on
the 48-hour window.
- Found while doing it: hand prices are stored at the total paid (D142: $501.99 for $500 plus
  a $1.99 fee), but Compare asked only for rows at exactly the checked amount, so fee-on-top
  hand prices never matched $500 (5 of the 7 hand-checked providers on India). Compare now
  takes each provider's price checked at up to 5% above the amount, keeps the nearest (a
  current one before an older one), and works it out at the amount with the one formula,
  labelled as an estimate from the checked amount, like any amount between checked ones.

**D145. Apple's privacy rules, checked before submission** (Angad, 2026-10-08: "check that
all the apple conditions are met with the privacy policy and everything"). Already met: the
privacy policy in App Store Connect and in the app, in-app account deletion, Sign in with
Apple beside Google, purpose strings for the camera and photos, no tracking, and a privacy
manifest assembled at build time from every library's own. Two gaps, fixed:
- **Third-party AI (guideline 5.1.2(i)):** Apple wants personal data sent to a third-party
  AI disclosed and permitted first. The covered receipt text (sometimes the covered photo)
  can reach Groq's model when the rules miss a figure (D98), and the app never said so. Now
  the scan preview says it every time ("An AI may read it"), and the first send asks once,
  Allow or Not now; Not now sends nothing. The choice is kept on the phone. The privacy
  policy says the same.
- **Sign in with Apple on deletion:** Apple asks apps to revoke a person's Sign in with Apple
  grant when they delete their account. Deleting an Apple account now opens Apple's sheet
  for a one-time code; delete-account swaps it for a token and revokes it through Apple's
  REST API, then deletes the account. Backing out of the sheet cancels; a failed or
  unconfigured revocation never blocks the deletion. No Apple token is stored. Needs a Sign
  in with Apple key from the developer account and four `APPLE_*` secrets, set by Angad.
- The App Store privacy answers (`docs/store/listing.md`) gained the phone number kept while
  WhatsApp is linked, the email on a route request, and the random install ID.

**D146. RemitBridge Labs is incorporated; claims go to it alone** (Angad, 2026-10-08: he has
the certificate; "make sure they can only sue this legal entity and not me or my parents"). Washington accepted
the Articles (Meta lists the business as REMITBRIDGE LABS), so `INCORPORATED` is true: the
site, the footer and the app say "RemitBridge Labs, a Washington nonprofit corporation"
(never "charity", "501(c)(3)" or "tax-deductible" until the IRS approves, D141). The terms
now say:
- the agreement is with RemitBridge Labs and no one else, a legal entity separate from the
  people who found, run, work or volunteer for, contribute to or support it, and their
  families;
- claims relating to RemitBridge may be brought only against RemitBridge Labs, none of those
  people is personally liable, and each can enforce that clause as if they'd signed;
- liability is capped at $50, no indirect or consequential damages, one year to bring a
  claim, Washington courts only, and a severability clause.
The privacy policy names RemitBridge Labs as the one responsible for the data. These clauses
do what contract terms can: courts can still hold a person liable for their own acts, or
look past a corporation that isn't kept separate (its own bank account, records and
decisions). The lawyer reviewing the drafts should confirm them. Two things that make the
separation real are outside this repo: the app is still published from an individual Apple
account in Angad's dad's name, and the code, name and domain are still owned by Angad
personally (OWNERSHIP.md). The store listing now says to publish only after the Apple account
is converted to an organization (which needs a D-U-N-S number).


**D147. The app's site takes the website's look, on white** (Angad, 2026-10-09: "make all
the website on app.remitbridge.org much more aesthetic as well. Stick with the consistent
color scheme"). The landing page leaves the dark ink of D59 for white, matching the
website's /app page, which he had just asked to be white: the glow is a faint green, the
phone frame stays dark, the TrueCost figure loses its amber (one green, no third accent),
and the closing section sits on the website's mint. Every page gets the website's sticky
white header with the bridge mark and links to Support, Privacy, Terms and the website's
/app page, and the website's dark ink footer. Privacy, terms and support become a white
sheet on a mint band, with green-dot lists and ruled section breaks. Light only, like the
website; the old dark-mode tokens are gone.

**D160. The document pages get a layout, and a green hero** (numbered D148 when written; renumbered, as another D148 landed the same day) (Angad, 2026-10-09: "make the
UI for support, Terms and privacy policy better", then "I don't like the minty background,
just stick with the green"). `docLayout()` in `site/build.mjs` lays out any page with
`<main class="wrap">` at build time, so the HTML stays a plain run of headings to edit and
nothing needs script: the title and date sit in a green hero (the green the header used to
be), each h2 gets an id and a number, a contents list built from the h2s sits beside the
sheet on wide screens and marks the section being read, and privacy's "In short" becomes a
summary card. The fonts load all five weights the website loads (400 to 800), with its
heading rule and no synthesised bold.

**D147. WhatsApp gets a tab; Account moves to the top right; Android gets its own tab bar**
(Angad, 2026-10-09, after his first look at the Android build: the bot is "a major feature",
and the stock Android bar "just doesn't have that feel"). Android's bottom bar holds five tabs
at most, so of three options he chose to move Account out of it: the tabs are Scan, Compare,
WhatsApp, Tools, Learn, and Account is a round button at the top right of every tab (the
name's first letter when signed in), opening Account as a pushed screen with its own back
button. The WhatsApp tab says what the bot does and that it needs no app, opens the chat,
lists the bot's commands, links a chat to an account, and says "coming soon" to everyone
until `app_settings.whatsapp_live`. iPhone keeps the system tab bar; Android draws its own
(flat, hairline on top, no Material pill, the colour easing between tabs), chosen over
restyling the stock one. The bot's replies now say "the WhatsApp tab > Link WhatsApp".
- Same day, found on Android: every icon was a bare SF Symbol name, which draws nothing on
  Android, so Android had no checkmarks, arrows or back buttons (the likely cause of Learn
  looking "very weird"). `components/icon.tsx` maps each SF name to its Material Symbol,
  with a test that fails when an icon has no Android match.

**D148. Rate alerts are push notifications only; a linked WhatsApp keeps no number** (Angad,
2026-10-09: "lets configure rate alerts to only be push notifications"). A WhatsApp alert is a
message RemitBridge starts, which Meta charges for and which needs a payment method and an
approved template; replies to people who write to the bot are free. So the alert screen no
longer offers "Tell me by WhatsApp", and the bot's LINK no longer seals the number: it was kept
only so those alerts could reach the person (D139), and with nothing to send there's no reason
to hold it. A linked chat is now just the keyed hash tied to an account, for SAVE. The
WhatsApp tab, the link note, the privacy policy and the App Store answers say so. The D139
sending code stays in place, unused, if WhatsApp alerts ever come back; any number sealed
before today should be cleared with one SQL line (Angad's to run). Supersedes D139.

**D149. A savings counter on the Scan tab, kept on the phone** (Angad, 2026-10-09: "a savings
counter in the app (the total of 'what you could have kept' across all scans)"). Each
confirmed scan adds its "could have kept" (D119) to a running total, shown at the top of Scan
in the same mint box as the receipt result's figure: the total, and how many receipts it
covers; if every receipt was already the cheapest we had, it says that instead. It's kept
in the app's local storage, one entry per receipt (never counted twice; deleting the receipt
takes it out), because scanned receipts carry no account or device ID on the server, and a
server-side total would need one. US dollars only, which is every route's sending currency
today. The privacy policy says the total stays on the phone. It doesn't follow a person to a
new phone or across reinstalls; an account-backed total would need receipts tied to accounts,
which the privacy policy rules out for now.

**D150. RemitBridge Labs gets an EIN and bylaws, not a bank account or 501(c)(3)** (Angad,
2026-10-10: "we are not doing bank account and 501c3, we only need bylaws and ein"). The EIN
(through the IRS online application, with his dad as responsible party) and the bylaws (with a
first board consent) go ahead; a bank account and the Form 1023-EZ application don't, for
now. What follows from that, recorded so it isn't forgotten:
- The wording rule stays as it is: never "charity", "501(c)(3)" or "tax-deductible" (D141).
- RemitBridge's costs stay on family cards. That weakens the money separation D146 relies
  on, so each cost's receipt should be kept and, ideally, the board consent should say the
  family pays them on the corporation's behalf.
- Without tax exemption, the corporation likely files a federal corporate return each year
  even with no income; an accountant should confirm before spring 2027.
- If he changes his mind on 501(c)(3), filing within 27 months of 2026-10-08 keeps the
  exemption reaching back to the start.
`docs/nonprofit-setup.md` marks the two as not doing.
Later the same day the EIN was put off too (Angad: "lets not set it up for now"), after
asking why it's needed: nothing in front of us needs one (neither store, Meta or D&B asks),
and it mainly matters for a bank account, 501(c)(3) or hiring. So only the bylaws go ahead
now; the EIN steps stay in `docs/nonprofit-setup.md` for when something asks for it. The
corporation's documents are kept in the RemitBridge Google Drive, folder "RemitBridge Labs"
(set up 2026-10-10).


**D161. The landing page matches the website's /app page** (first written as D149; renumbered for the same reason) (Angad, 2026-10-10: "update the
app.remitbridge.org page to look like this as well"). Same hero (two tilted phones: Rate
history behind, TrueCost in front), the same five story steps in the same order and words
(Tools, Fair rate, TrueCost, Rate history, Scam check), then the same "Everything in the
app" section on green: a phone whose tab bar switches Scan, Compare, Tools, Learn and
Account, each feature a row, and all 21 features listed beside it under their tabs, every
pick moving the phone and the list together. It is static HTML with lucide's icons inlined
and a few lines of script, since this site has no framework. The two pages share no code (this
repo never imports from the website), so a feature added to the app goes into both lists.
The closing section is white.

**D151. Spanish, Tagalog and Vietnamese ship before a review, marked Draft; Hindi takes its
reviewer's fixes** (Angad, 2026-10-10: "for now, add tagalog, spanish and vietnamese. in the
account section specifically state that we need volunteers who can go through this"). This
changes D69 for those three: release builds now offer them, still labeled Draft in the
picker, with a note that no fluent speaker has checked them. Account's Language section gets
a "We need volunteers" row that emails hello@ (subject "Translation volunteer"). Hindi stays
in development builds, because its review is under way and its reviewer can finish it; once
she signs off, her name and date go in `languages.ts` as before. A volunteer who reviews one
of the three is named there the same way, and the Draft label then goes. The risk accepted:
a draft could say something slightly wrong about money, so the numbers stay untranslated
(US format) and the "Something reads wrong? Tell us" row stays beside each.
Hindi fixes from Angad's mother's notes, the same day: सहेज (save) becomes सेव everywhere
(her request), and the lines she flagged are rewritten: Step {step} of {of}, What it
should be, Where do you send money?, Most to your family (it lacked "money"), Upfront fee,
Live, the account line, the glossary count and XP earned. Search (खोजें) and Sources (स्रोत)
were already spelled the standard way, so they're unchanged and noted back to her.
"Your comparisons, saved" was removed from the app on 2026-10-07.
Later the same day Angad moved Hindi to the store versions too ("move all of these to the
full build, not just the dev build"): all five languages ship, every one but English marked
Draft until its reviewer signs.

**D152. Learn's path, redrawn** (Angad, 2026-10-10: "the UI of the learn tab just isnt
aethetically pleasing enough. make it better"). Kept: the Duolingo-style path climbing from
module 1 at the bottom (D107, D111), the chunky nodes and Continue. Changed:
- Nodes alternate left and right, each with its label card beside it on the open side, so
  every row uses the full width. Before, the labels sat under the nodes in one column down
  the middle, and the gentle swing (kept narrow after Angad found a wide swing off-centre on
  2026-10-01) made the path read as a straight line.
- Each card shows "Module N", the name, a small progress bar and the count. A started
  module's card gets a green left edge.
- The trail is solid green where you've walked it and dotted beyond. Modules not yet
  started sit back a little, and the one you're up to has a soft pulse (still when the phone
  asks for less motion).
- The solid mint mountain is replaced with a sky that deepens to mint, soft clouds, a faint
  far ridge and the same hills at the foot. A flag at the top marks the finish.
- The header's three rows (count, bar, streak) become one: a percent ring with the count and
  the streak beside it.
- Library opens with the newest full post as a card with its cover, above "All posts".
It was checked in a web render of the app at phone size, in light and dark. The simulator
wouldn't boot on this Mac, so the check on a real phone is still Angad's.

**D153. The receipt result leads with two answers** (Angad, 2026-10-11: "after scanning a
reciept, there's too much text to digest and nobody who is using the app will be able to
digest these words. think about the audience and fix this"; "add a go back or option to
scan another reciept"). The result opens with:
- what the transfer cost, marked low (at or under the UN's 3%), about average (up to the
  world's 6.36%) or high;
- what could have been saved, and with whom.
Then Compare this route today and Scan another receipt. The six detailed sections, with
every source, limit and the delete button, sit behind "Show the details". Every step after
the first has a back arrow to the start. The audience is people sending money home, often
in a second language, who want the answer more than the method.

**D154. Fewer words everywhere** (Angad, 2026-10-11: "there's just too much text and too
many warnings everywhere. Reduce the amount of text everywhere on the app."). 154 strings
were shortened in all five languages, keeping each fact and dropping its explanation.
- Source lines still name the source and the day, as CLAUDE.md requires, in a parenthesis
  instead of a sentence.
- "What this does not tell you" stays on every tool, collapsed as before, with shorter
  items.
- New copy follows the same bar: one fact per line. If a note needs explaining, it goes
  behind details or into the limits list.
The Hindi rows are marked CHANGED 2026-10-11 for the reviewer.

**D155. Android's tabs are pages in a native pager** (Angad, 2026-10-11: swiping between
tabs "way too choppy"). The swipe used to change tabs only after the finger lifted, so
nothing followed the finger. On Android the tabs now sit in react-native-pager-view, behind
a small custom navigator on expo-router's useNavigationBuilder (components/pager-tabs.tsx),
with the same bottom bar. Tabs load when shown or next to the one shown.
- iPhone keeps its native tab bar and the old swipe; a pager there would mean giving up
  the system bar Angad likes.
- The tab entrance animation is off on Android, since it hid the tabs beside you.
- Native code, so it needs new Android builds.

**D156. Redaction leaves the fine print alone** (Angad, 2026-10-11: "the thing that adds
the black box is covering up way too much. fix this by making the classification model
better and feeding more data"). The redaction is rules, not a trained model, so "better"
meant tighter rules, measured on more data.
- A label like "sender" or "customer" now counts only at the start of a line or before a
  colon, and never when what follows reads as a sentence.
- The lines hidden under a label must be short.
- Headings ("Customer Receipt") and toll-free or CFPB numbers stay readable.
- The synthetic receipts now carry Regulation E-style fine print, and
  `packages/receipt/scripts/redaction-report.ts` measures both sides. Personal words
  missed: 0. Words hidden that should show: 5.4% before, 2.1% after, the rest being the
  made-up people's own addresses.
- A screenshot of a real over-covered receipt is the next best data, if Angad can share
  one with the personal details already covered.

**D157. The receipt model thinks before it answers** (Angad, 2026-10-11: "if think increased
accuracy than why wouldnt we want to turn it on?", then set RECEIPT_REASONING=default himself).
Groq has one vision model, qwen/qwen3.8-27b, and RemitBridge stays on its free tier (no paid
plan), so the lever left was Qwen's thinking, off since D98 to save tokens. Two pairs of
benchmark runs (20 synthetic receipts each, free tier):
- precision (values read right) 94.3% on vs 93.2% off;
- about twice the time per receipt;
- accuracy swung with how many receipts the rate limit let through, so it doesn't measure
  thinking.
The gain is small and the cost is time and free-tier tokens. Angad turned it on, then the
same evening chose no thinking after all ("lets proceed with the no thining mode for groq"):
RECEIPT_REASONING is unset, so the default (none) applies. The setting stays for a later
measurement on real receipts.

**D158. Wise and Instarem on every route they price; everyone else by hand on a few** (Angad,
2026-10-11: "Now that we have instarem and WISE's API, let's go ahead and set that up for every
single route since we have infinite data for them, and for all the other ones we will just
focus on manual scraping w a few"). One request per currency to each, that day:
- Wise's Comparison API prices 22 more countries from USD, Instarem's quote endpoint 15 of
  them, and both mid-market sources cover all 22.
- They join the first four as Tier 2 routes, bank deposit only, which is all either quotes.
- Somalia, Eritrea, Cuba, Afghanistan and Venezuela had neither, and El Salvador and Ecuador
  use dollars, so they stay request-only.
- Wise goes from 20 requests a run to 130, about 11 minutes at its 5-second spacing; Instarem
  to 95. Still one request at a time, four runs a day.
- A route goes live on its own when its first checked price is published (a trigger on
  quotes). The first four, published since 2026-09-30, had never left "building" and are
  set live.
- The other providers stay hand-checked (D142) on a few routes, not all 26.

**D159. The WhatsApp bot gets a model, on Cloudflare's free tier** (Angad, 2026-10-11: "i want
to connect an AI model to the whatsapp bot too, but not something from grok but still free",
then "yes lets set start setting everything up"; scope in `docs/whatsapp-ai-scope.md`).
- **Where it fits:** only messages the rule parser can't read go to the model. It sorts them
  into the parser's own commands (prices, a new country, a scam worry, a greeting), a
  question, a suggestion, or off topic.
- **Questions** are answered in a few sentences from our own notes: features, short
  answers, the glossary and the blog. Each answer goes out with one link.
- **The model never writes a price.** Its answers are refused if they carry a number the
  notes don't, a link, or too many words. Any failure falls back to the plain reply.
- **Suggestions** go to a `suggestions` table with no phone number, read in Account → Admin
  → Suggestions. A suggestion naming a country we don't cover becomes a route request, so
  it counts toward the next routes.
- **Defaults Claude picked:** suggestions in the app first, answers kept to RemitBridge and
  sending money (Meta's terms bar general-purpose assistants), links to the website until
  new builds can carry app links.
- **Model:** Cloudflare Workers AI's free allowance, because it states it doesn't train on
  what it's sent. Gemini's free tier does, and Groq was excluded at Angad's request.
  Qwen3 30B-A3B beat Gemma 4 26B on 150 labelled messages: about 97% of intents after the
  route-request rule, 39 of 40 questions answered, 0.6 s. Gemma mostly returned no text.
- **Limits:** 20 model calls a number and 400 a day, inside the free 10,000 neurons. The
  message text is all Cloudflare gets.
- The privacy policy says so (dated October 12). The bot's new Hindi lines wait for the
  same review as the rest of its Hindi.

**D160. The WhatsApp bot is an agent: the model decides, our backend supplies the data**
(Angad, 2026-10-12: "we dont need a parser ... it should just reply with our data while
answering questions in a natural way ... call our backend and get that ... everything else
should just be the ai making its own decisions and responding with its own natural text").
- **The model reads every message** and writes every reply in its own words. When it needs
  data or an action, it calls tools (packages/bot/src/agent.ts, a small JSON protocol of our
  own):
  - get_prices: the same published quotes, ranking and formula as Compare, every figure
    preformatted;
  - get_routes;
  - search_knowledge: the glossary, features, short answers and the blog;
  - request_route;
  - save_suggestion.
- **The model is gpt-oss-120b** on Cloudflare's free tier. Qwen3 now only runs the older
  understand step, which is kept for the test script.
- **The number rule still holds.** Every number in a reply must appear in a tool result,
  our basic notes or the person's own message, and links must be ours. One reply that
  breaks it goes back to the model with the stray numbers named; a second sends the person
  the plain bot's answer.
- **Still exact commands:** LINK, UNLINK, FORGET or STOP, HINDI or ENGLISH, SAVE …, and YES
  to a route the plain bot offered, where a misread would do harm. Receipt photos keep
  their pipeline.
- **The parser and templates stay only as the fallback** when the model is missing, fails
  its checks, or passes a cap: 25 conversations a number and 80 a day, about 100-120 free
  neurons each.
This replaces D159's parser-first routing. D159's knowledge, suggestions table, privacy text
and limits carry over.


**D162. Every page gets the website's pointer backdrop** (Angad, 2026-10-12: "add the cursor
background to the .app and also to the app page on the website"). The website's Backdrop,
rebuilt without React and injected by `site/build.mjs` into every page: the bridge mark
tiled at 6% behind everything, and a soft green light that follows the pointer. Green bands
(`data-band`: the landing's feature section, the document pages' hero) carry their own white
light, and the page light stands down inside one, so only one glows at a time. No light on
touch screens or under reduced motion. The landing's old fixed glows are hidden in its favour.

**D163. The WhatsApp agent falls back across free providers, and uses fewer tokens**
(written as D161, renumbered: D160 and D161 were already taken) (Angad, 2026-10-12: "lets go with what you suggested"). Cloudflare's free tier holds about
80 conversations a day, so each model call now tries, in order:
1. Cloudflare Workers AI, gpt-oss-120b, while the day's 80 have room;
2. Groq, `openai/gpt-oss-120b`;
3. Groq, `openai/gpt-oss-20b`;
4. the plain bot (parser and templates).
A provider that errors (a 429 at its daily limit, a timeout, an outage) is skipped for the
rest of that conversation. Groq's limits are per model, so the bot's two models never eat
into the receipt model's (Qwen3.8 27B) budget. Groq runs with `reasoning_effort: low`, and
the existing `GROQ_API_KEY` (Zero Data Retention on) serves both. Each answer records which
provider wrote it (`whatsapp_ai`, `provider`). The 25 a number a day still covers all
providers.
Tokens: the system prompt is about 30% shorter, and `get_prices` gives one line per provider
in place of repeated JSON keys, so a price conversation takes about 30% fewer tokens
(roughly 2,800 to 2,000). On Groq's 200,000 tokens a day per model, that is about 100
conversations on each.
Not done: several Groq accounts to multiply the limits (against Groq's terms; Angad agreed).
Asked Groq for a nonprofit tier instead (email drafted for Angad).
The privacy policy now names Groq for WhatsApp messages too.

**D164. Legal audit, Angad's list of six** (Angad, 2026-10-12: "Audit my app for legal
exposure and fix every issue"). Each item checked against the code first:
- **Age check at account creation (COPPA): added.** The sign-in screen, the one way into
  every account (Apple, Google, email), first asks the year of birth, in the FTC's neutral
  form (no hint of the cutoff). 13 or under by year (a 13 could still be 12) is told
  accounts are for 13 and up; the phone keeps `rb.ageGate` = ok or blocked so going back
  can't change it. The year is never stored or sent. Comparing needs no account, so no one
  loses the app. Privacy and terms say so. 13, not 18, because both policies already said 13
  and RemitBridge moves no money.
- **Fonts: self-hosted.** The site loaded Plus Jakarta Sans from Google on every page; it
  now serves the five weights itself (`site/fonts/`, with the SIL Open Font License), from
  the app's own font package. The app already bundled its fonts. The built site makes no
  outside requests.
- **Session replay: none exists.** No replay, analytics or tracking SDK in the app or the
  site; metrics are first-party (D31) and record no screens or keystrokes. Nothing to turn off.
- **Unsubscribe and address in marketing email: no marketing email exists.** Besides sign-in
  codes, the only email is the one-time route launch notice the person asked for, after
  which their address is deleted, so there is no list to leave. It now signs with the legal
  name and prints `MAILING_ADDRESS` automatically once one is set (empty by Angad's choice,
  2026-10-03). If RemitBridge ever sends newsletters, they need both.
- **Renewal terms by a subscribe button: no subscriptions exist.** The app is free, with no
  in-app purchases.
- **DMCA designated agent: not registered; Angad's call.** Registration is an account on the
  Copyright Office's DMCA directory and a fee (Angad's to do), it publishes a postal address,
  and it protects only content users post publicly, which RemitBridge doesn't host. The terms
  gained a Copyright section saying how to send a notice to hello@.

**D163. The app site gets the basics a real site has** (Angad, 2026-10-12, from a checklist:
"add anything from this list that you can"). A 404 page (Vercel serves `404.html` with a
real 404 status), `robots.txt` and `sitemap.xml` generated from `PUBLIC_PATHS` in
`build.mjs`, a canonical link and Open Graph and Twitter tags on every page read from that
page's own title and description, a 1200 by 630 share image in the website's style, and the
apple-touch icon and `favicon.ico`. Not done, on purpose: a cookie banner (the site sets no
cookies; the partner page keeps a random ID in local storage for one first-party count),
web analytics (needs turning on in Vercel's dashboard first), and a mailing address (Angad's
choice, 2026-10-03).

**D165. The landing page uses the real screenshots, and the app's real tabs** (Angad,
2026-10-12: "a lot of the screenshots have been taken so go ahead and check them"). The
story now runs eight real screens (Scan, Compare, a quote, Rate alerts, Fair rate, Yearly
cost, Learn, Scam check), and the hero shows Scan and Compare. The feature phone's bar
matches the app (Scan, Compare, WhatsApp, Tools, Learn; Account behind the avatar), with a
WhatsApp group from the app's own copy, and picking a feature that has a screenshot shows
it in the phone. The observatory screenshot ("0 shared receipts") is left out: an empty
state reads as an unused feature. Same change on the website's /app page.

**D166. Wise breaks a tie between the two mid-market rate sources** (Angad, 2026-10-12:
"Add a third source"). Mexico published no prices from Oct 9 and India none from Oct 12,
because Frankfurter (the central bank's once-a-weekday fixing) and open.er-api drifted more
than 0.5% apart while the peso and the rupee moved. The rule stays strict: when the two
disagree, the engine asks Wise's comparison API, which marks its own quote as the mid-market
rate and prices it live, for that one pair. If Wise agrees within 0.5% with exactly one of
the two, that source is used and all three rates are kept as checks; if it agrees with
neither, isn't available, or stops calling its rate mid-market (a markup above zero), the
pair is held as before. Pairs that agree never touch Wise, so it sees a few requests a run
at most, within the use Wise approved (D91). Loosening the limit to 1.5% was the other
option and was turned down: it would let a bigger gap into published total costs.

**D167. ChatGPT takes over the hand price checks from Claude, under D142's limit** (Angad,
2026-10-12: "describe all the workflow we have for scraping data manually ... have it add
onto that and take that task over from you"). The whole workflow is written up as a prompt
in `docs/outreach/chatgpt-price-checks.md`: the rules, one check step by step, how to read fee-on-top
prices and first-transfer deals, the arithmetic check, the allowed values, the SQL Angad runs
in the Supabase SQL editor, what the engine does with each row (6-hour load window, the
Manual prices workflow, the four outcomes), freshness (24 hours current, 7 days as Older
prices), a running log, and what to build on (more routes, a rotation, change checks, faster
rounds). D142's limit carries over unchanged: Angad does every navigation and click on a
provider's site, and ChatGPT works only from his screenshots, never in agent mode or by
browsing those sites. Prices still enter only as manual observations through the same gate.
Claude steps back from routine rounds and helps only when rows are quarantined or rejected
without a clear reason, or when the format has to change.

**D168. Google Play shows the organization's registered address** (Angad, 2026-10-12: "Keep
the home address"). Google Play lists an organization developer's address on its store page,
and it must match D&B's record for the D-U-N-S number, which is the Sammamish address Angad
gave D&B. Asked whether to switch to a registered-agent or mailbox address first, Angad chose
to keep it: faster and free. The app site still shows no mailing address (2026-10-03); only
the Play listing will.

**D169. A newsletter people opt into, from the app** (Angad, 2026-10-12: "add a newsletter
feature", choosing a newsletter for users over an internal digest). Off by default; a switch
under Account turns it on for a signed-in account, and it goes to the address that account
already signs in with, so nothing new is collected (`newsletter_subscribers` keeps the user,
the date, the app language and a random unsubscribe token; nobody can read the table from the
app). Admins write an issue in plain text on Account, Admin, Write a newsletter, send a test
to themselves, then send to everyone through the `send-newsletter` function (Resend, batches
of 100, each issue logged in `newsletter_issues`, a second full send within 10 minutes
refused). Every issue ends with why it came, a one-tap unsubscribe link (the site's
`/unsubscribe` page, which POSTs to `newsletter-unsubscribe`; a GET only redirects, so link
scanners remove nobody), List-Unsubscribe headers for Gmail and Apple Mail's own button, and
the legal name, postal address and email. Defaults picked on Angad's behalf: **a full send is
refused until `MAILING_ADDRESS` in `site/site.config.json` is set**, because CAN-SPAM asks for
a postal address in commercial email and a newsletter can count as that, while the config
says never a home address (so a PO box or mailbox service, or Angad's explicit choice
otherwise); no open or click tracking; English issues for now, with the language kept for
later. Resend's free plan sends 100 emails a day, which caps an issue at 100 people until
that changes. Sign in with Apple's "Hide My Email" addresses only receive mail once
remitbridgelabs.org is registered with Apple's private email relay. The privacy policy and
both stores' privacy answers now name the newsletter.

*Changed the same day (Angad: "a newsletter isn't meant to be for advertising, its just
updates and its ONLY opt in in settings and during onboarding"):* the postal-address block on
full sends is gone, since the newsletter is opted-in updates rather than advertising; an
address still prints in every issue once `MAILING_ADDRESS` is set. Onboarding's sign-in step
gains an "Email me updates now and then" switch, off by default, applied only once the
sign-in succeeds and dropped on "Not now".

**D170. Hindi ships as reviewed** (Angad, 2026-10-12: "my mom approved everything, drop the
label"). Angad's mother read every row of `docs/translation-review/hi.md`, the bot's Hindi,
the glossary and the six newsletter rows, and approved them; Angad relayed that in writing
the same day. `languages.ts` now records her as the reviewer with that date, so D69's rule is
met and Hindi loses the Draft label and leaves the "We need volunteers" list. The app doesn't
show reviewers' names, so none is needed on screen. Spanish, Tagalog and Vietnamese stay
drafts under D151. New Hindi strings from here on go into `hi.md` as NEW rows for her to read.

**D171. Compare is the first tab again, and the app opens on it; Scan is second** (Angad,
2026-10-12: "Make compare the main tab and scan the 2nd tab"). Reverses D101's order. The
route files swap: Compare is `(tabs)/index.tsx` (`/`) and Scan is `(tabs)/scan.tsx`
(`/scan`), so everything that lands on `/` (the app's launch, a partner link, the sign-in
callback, leaving sign-in) now lands on Compare, and every link that opened Compare
(`openCompare`, saved comparisons, the Learn module's tool link) uses `/`. The tab bar reads
Compare · Scan · WhatsApp · Tools · Learn on both platforms, and swiping follows that order.
The "Hi, [name]" greeting (D114) stays on Scan's band, where it was built.

**D172. Learn's lessons become six game modes** (Angad, 2026-10-12: "add game-modes or
something else cool that makes learning actually engaging"; he approved all six from
ChatGPT's proposal). Built by ChatGPT (Codex) from `docs/outreach/chatgpt-learn-games.md`,
reviewed and finished by Claude. Logic is pure in `lib/learn-games.ts`, the shared pieces in
`components/learn-lesson.tsx`, the screen in `app/lesson/[id].tsx`.
- **Match pairs:** up to three words and their meanings, matched by taps. A wrong pair stays
  on the board; getting it later earns the retry XP.
- **Quick fire:** true or false, does this meaning fit the word. The timer is opt-in, counts
  up only, pauses on feedback and in the background, and changes nothing about the score.
- **Spot the hidden cost** (Cost module): two labelled-fictional USD to MXN transfers;
  which leaves the family more. Worked out with `computeTransferCost`, so the arithmetic
  matches the rest of the app; ranked by amount received.
- **Read the receipt** (Basics and Cost): a fictional receipt in a provider's own wording
  ("Service charge", "FX rate applied", "Payout amount"), and the question uses ours (fee,
  exchange rate, amount received). Claude changed this in review: the first version labelled
  each line with the very word the question asked for, which gave the answer away.
- **Spot the warning sign** (Safety): four scenarios, including "Not enough information"
  for an ID check that proves nothing either way.
- **Final round:** every word in the module, in both recall formats, plus the module's
  applied questions.
The module screen lists its modes; the path names the recommended one, which rotates as
words are learned and becomes the final round once the module is done. Words count as learned
only when answered in a word game; applied questions earn XP without marking unrelated words.
Wrong answers still shake and grey, never red (D136). Library opens with post 1 under "Start
here" instead of the newest post, which was a technical one. Also restored in review:
`lesson_started` and `lesson_finished` events, which the rewrite had dropped, now with the
mode. Checked on Angad's phone before merging.

*Redesigned the same day* (Angad, after playing it: "too much text and jargon. Nobody would
actually want to do this. Think about duolingo"). Every question now works like Duolingo's:
one big prompt of a few words, chunky answer tiles, a Check button, and a sheet that slides up
green ("Nice!") or grey ("Not quite.") with one line and Continue. Match boards clear pair by
pair with no button between pairs. New words get the module's drawing and one sentence.
"Who sends more?" shows only each side's fee and rate, and reveals what arrives after Check;
in some puzzles the zero-fee side wins and in others it loses. "Spot the scam" is a chat
message and three choices (red flag, looks fine, can't tell) instead of four phrases. The
finish screen bounces in with counting stats. Gone: the timer, "Show the details", the mode
label over every question, the fictional-amount sentence (a small "Example" tag stays), and
the mode names under the path's cards. The module screen offers the games as icon tiles.
**D173. A receipt can include its fee in the amount sent** (Angad, 2026-10-12: the scanner
"simply needs to be better... It's simply not transcribing well enough right now OR the
calculation based formula is wrong"). Checked first: the shared formula's 56 test cases and
the engine's 107 tests pass, and the rule-based reader got every field right on all 60
synthetic receipts (99.7%) and on the sample receipt photo through OCR. The gap found:
everything assumed the fee sits on top of "amount sent". Some receipts take it out instead
("Amount $200.00, fee $5.00, total $200.00", and $195 is converted). Those failed both
consistency checks, so a correctly read value was flagged as a misread, and the cost counted
the fee twice. `packages/receipt/src/fee-included.ts` now decides from the receipt itself:
a total equal to the amount means the fee was inside it; with no total, whichever reading the
amount received fits. The cost, the checks and the WhatsApp reply all use it. Fee-on-top
receipts are unchanged. The next step is real receipts: the app's failures need the photos or
the misread values, added to `benchmark/receipts/` as test cases.

**D174. Rows the phone's OCR splits are put back together, and doubtful values go to the
model** (Angad, 2026-10-12: "basically nothing is found... I need to type everything out
manually... it might make sense to switch to a better model"). The cause wasn't the model.
ML Kit reads a receipt in blocks by layout, so a row like "Transfer fee ...... $5.00" came
back as two lines, label and value, and the value's box often starts a pixel above its
label's. Sorted by top edge, each value landed before its label and paired with the row
above: a test receipt read as amount sent $4.99, fee $504.99, total 1, rate 8,600. The checks
then failed everything and the person typed it all. The benchmark never saw it because its
synthetic receipts go through tesseract, which keeps rows whole. Now `joinRows` (ocr.ts)
joins lines that share most of their height and sit side by side, in the app's `fromMlKit`
and again in `readReceipt`, so scans from builds already installed are fixed once
`scan-receipt` is redeployed. Second: values the rules read confidently but that fail the
received or total check are now doubted and sent to the model with the photo, where before a
confident wrong value stood and the model was never asked. On the model itself: Groq's only
vision model is the one already in use (Qwen 3.8 27B, D98), so there's nothing better on the
free tier there; revisit once real receipts show what's still missed.

**D175. Remmy, an assistant inside the app that can act in it** (Angad, 2026-10-12: "a
little chatbot that can do everything that whatsapp bot does within the app itself... make
sure it can also be 'agentic' by taking actions within the app... a hovering icon in
remitbridge's style"). Remmy runs the WhatsApp agent (D160) on the same free models (D163),
through a new `remmy` Edge Function. The function and the WhatsApp one now share
`supabase/functions/_shared/agent.ts` for the model chain and the data tools, so both
surfaces answer the same way. Remmy also has four app tools: open Compare on a route, open
a screen, start a lesson, and offer a save. They don't act on the server. Each adds an
action to the reply, and the app shows it as a card, with an Open, Start or Save button.
When the person asked to go somewhere, the card opens it after a short pause. Actions are
checked against one list (`mobile/src/lib/remmy-actions.ts`) on both sides, so a model can
only name screens, routes and lessons that exist. A save always waits for a tap, and nothing
Remmy does moves money, changes a setting or contacts a provider. The prompt has Remmy's own
persona, and the conversation's last 8 turns go along so a follow-up makes sense. Their
numbers count as sources for the stray-number check. Nothing of the conversation is stored:
it lives in the app's memory until the app closes or the person starts a new chat. Metrics
record only which tools ran. Limits (D140): 40 messages a day per install and 200 per
network address, and the same daily model budget as WhatsApp. Past a limit, Remmy says it's
resting, and a plain "500 to India" still gets its Compare card. Before the first message
the app asks once, with Allow / Not now, as the receipt scanner does (Apple 5.1.2(i)), and
the chat says it uses an AI model. The button is a green speech bubble with the bridge mark
as a brow, hovering above the tab bar on every tab. It opens Remmy as a sheet.

**D176. Remmy's actions no longer depend on the model, it has a burst limit, and its
composer follows the keyboard** (Angad, 2026-10-13: "agentic stuff only works with the
prompt designed. I need the harness to work regardless of what the prompt is, may it be
'Open user settings'... enable rate limiting... the chatbox doesnt move at all"). One table
in `mobile/src/lib/remmy-actions.ts` names every screen the way people say it, in the five
app languages ("user settings", "profile", "log out", "privacy policy", "ajustes",
"settings kholo"). A short plain request ("open user settings", "where's the glossary", or
just "settings") is matched there and opened by the function without a model call. Price
questions still go to the model, so Compare opens on the route. Any screen name the model
uses goes through the same table. A name that fits nothing gets the real list back to choose
from. If the model answers a clear "take me to..." without acting, the table adds the card.
When no model can answer, a screen named in the message still comes back as a card to tap.
Remmy can now open sign-in and, in the browser, the privacy policy, terms and support. A
test table of 24 everyday phrasings, and four that must still reach the model, keeps this
honest. Limits: 8 messages a minute per install on top of the daily ones, with its own "slow
down" reply; the app also drops a second send within 1.5 seconds and caps a message at 500
characters. The composer now rides on Reanimated's live keyboard height. A
KeyboardAvoidingView measured from the window misplaced it in the iPhone sheet and did
nothing on Android, which draws edge to edge. Dragging the thread dismisses the keyboard,
and the thread scrolls to the end when the keyboard opens. The terms gain an "AI answers"
section: replies can be wrong, so check figures in Compare; what Remmy can and can't do; and
don't type passwords, codes or account numbers. The privacy policy says a plain screen
request never reaches a model, that the app asks before the first message, and what not to
type.

D176, live check the same day: screen requests worked on the first deploy, but every Mexico
price question failed. The reason: $300 to Mexico is estimated from the $200 check, so
amounts have cents ("MXN 5,457.84"); the model rounds them to 5,458, and the number check
threw out the reply. Rounding a checked figure (to one decimal or a whole number) now passes;
a different figure still doesn't. gpt-oss also once answered with its plan in plain text
("We need to call open_compare."). Plain text that names a tool, or opens with "we need to",
"let's call" or "the user is asking", is now sent back once for a proper answer. Two more
fixes: a price question always gets its Compare card, even when the model only talks; and a
failed answer says "Try asking another way" instead of "I'm taking a short break".


D176, later the same day, from the failure causes Angad read in `remmy_limited`: no figures
were refused, so the number check wasn't to blame. Four fixes, all in the shared agent code
(WhatsApp has them too):
- `readTurn` walks balanced JSON objects, because gpt-oss sometimes wrote a tool call and a
  guessed reply in one turn. An unreadable turn is sent back once.
- Groq's 400 `tool_use_failed` carries the model's text as `failed_generation`, and that is
  now used as the answer.
- gpt-oss spent the 700-token cap reasoning and returned nothing, so the cap is now 1500. It
  isn't higher because Groq's free tier may count the cap against 8,000 tokens a minute.
- Each provider's error goes into `props.causes`.

Since the free models still miss some turns, every Compare card Remmy shows now carries the
top three checked prices (the same quotes, ranking and formula as Compare). A price question
shows real figures even when the model's text doesn't come through.


**D177. Reviewed manual prices can enter the engine for seven days from observation**
(Angad, 2026-10-14: "this data can last a total of 7 days so this is fine").
The former six-hour intake rule is seven days, matching the existing manual-price display
window. Original observation timestamps remain unchanged, and Compare retains its stale
and older-price labels. The import-time cross-checked reference is used for cost calculation,
so its source remains recorded separately from the original provider observation. All other
publish checks remain active. Collection CSV outcomes alone do not publish a price: missing
methods, missing rates and payout currencies that differ from the app route stay held.
Regular terms reconstructed from observed regular rates retain promotional page evidence
in the archive without being incorrectly labelled first-transfer prices. Recipient pickup
charges were excluded from this collection by Angad; the archived blank and exclusion are
retained, and arithmetic compares the payout before recipient pickup charges.


**D178. Compare offers bank-account-funded prices only** (Angad, 2026-10-14,
clarified "I meant bank-account funding only"). Remove the payment-method selector and
show the existing bank-account label as plain text. Keep filtering actual quote
payment_method values; never relabel debit-card or credit-card quotes as bank-funded.
Receipt analysis and manual cost calculators still describe the transfer actually entered.


**D179. Eligible manual prices share the regular ranking; collection time is in details**
(Angad, 2026-10-14). Remove the Older prices section and rank all eligible standard
quotes by amount received. The highest standard payout is labelled RemitBridge choice,
including when there is only one result. First-transfer offers remain labelled separately.
Compare cards omit collection time and stale labels; opening a quote shows its original
collection date/time and source. Existing seven-day manual expiry and publish checks remain.


**D180. Update disclosures and publication readiness for the actual Remmy feature set**
(Angad, 2026-10-14). Privacy, terms, support and store drafts must reflect chat history,
third-party AI, operational identifiers, diagnostics, separate suggestions/reports, games,
newsletter and current Compare behavior. Add an in-app AI-reply report with confirmation,
using the existing private suggestions inbox, without storing prompt/history or attached
account/install identifiers in reports. Limits still use the installation ID in transit.
Version the corrected Remmy consent so prior users see it again. Make agent price tools
match bank-funded eligible Compare prices. Keep deployment/build/account/legal/security
and real-device gates explicit rather than claiming publication readiness from source alone.


**D181. Hand prices up to seven days old keep competing for RemitBridge choice**
(Angad, 2026-10-17: "For prices > 48 hours don't change anything. Only change if it is more
than 7 days"). Claude's review found a five-day-old hand price ranked as RemitBridge choice
for $500 to India, above a price checked that morning. Angad keeps D179 as it is: an
eligible hand price ranks with the live ones until it is seven days old, and then leaves.
No code change: the `compare_quotes` view already drops manual prices past seven days, and
Compare, Remmy and WhatsApp all read it. Each quote's details still show when it was checked.


**D182. Remmy and WhatsApp don't say when prices were checked** (Angad, 2026-10-17: "We
dont need to tell them when prices have been collected honestly. We will update them
manually every 7 days on our backend, but even for the remmy stuff no need to say that").
Hand prices are refreshed on the backend every seven days and leave at seven days (D181).
Remmy's Compare card no longer shows "Checked 5d ago", and its replies no longer say
"today's" prices, which wasn't true of hand prices. The shared agent's price tool stops
passing the check time to the model, so the AI can't mention it either, and WhatsApp's plain
price reply drops "Prices checked X ago". The quote detail screen still shows each price's
source and check time one tap away, as the store listing and reviewer notes describe;
this overrides the "every figure names when it was checked" rule only for Remmy and WhatsApp.


**D183. Compare cards: amount, dollar cost, and the estimate label** (Angad, 2026-10-17:
"keep it with the fixes you just proposed"). Each Compare card shows the amount received,
then "arrives · $X cost", and "Estimated from the $Y check" when the typed amount sits
between checked amounts. The % cost, the delivery time and the breakdown bar move to the
quote's details. An earlier uncommitted edit had dropped the estimate label and said
"Arrived", which read like a finished transfer; both are fixed. It reuses existing strings,
so no translation changes.


**D184. A password sign-in for App Review only** (Angad, 2026-10-17: "option B honestly",
and "dont start the build until I tell you"). Google Play and Apple ask for sign-in details
their reviewers can use, and reviewers can't create accounts or receive email codes.
RemitBridge refuses every password sign-in (D135). Now the token hook allows a password only
for an account listed in `private.review_accounts`, a table only the database owner can fill;
everyone else is still refused (local checks cover both). In the app, typing
review@remitbridgelabs.org on the email screen swaps the code step for a password field.
Angad creates the account in the Supabase dashboard with a password of his own and types it
into the store consoles himself; Claude never sees it. Saying nothing is restricted would
not have been true, since saving and alerts need an account. Needs the migration pushed and
a new build, which waits for Angad's go-ahead.
Live 2026-10-17: Angad ran the migration in the SQL editor and created the account. The
first sign-in was still refused because the project had switched row-level security on
for the new table, hiding it from Supabase Auth; a read policy for `supabase_auth_admin`
only fixed it, and the review account's password sign-in then returned a token.


**D185. The app fills the iPad screen** (Angad, 2026-10-17: "why doesnt it cover the full
iPad screen? it should cover the whole thing"). `supportsTablet` is now true, with
`requireFullScreen` so the portrait-only app passes App Store validation without
supporting every orientation and Split View. On wide screens a `useGutter` hook keeps content in a
640-point column centered on the screen while the green bands and backgrounds reach both
edges; phones are unchanged (the gutter is the old padding there). Remmy stays a sheet,
which iPadOS already draws as a centered card. Seen in the web render at 834 points wide.
It needs the next build to take effect, and App Store Connect will then ask for 13-inch
iPad screenshots.


**D186. Onboarding asks its questions first and ends on sign-up** (Angad, 2026-10-17:
"have the sign-up at the end and move all the questions to the beginning"). The order is
now Welcome (with the language), route, "About you" (year of birth and the newsletter
switch), why it matters, then sign-up with only the account buttons and "Not now". The age
check works as before: neutral, only pass or block is kept, never the year. "Not now" on
About you skips the questions, and the sign-up step then asks the year before any account
button, as it always did. The newsletter switch moved off the sign-up step, so "I already
have an account" no longer shows it (Account still has it).


**D187. Tablets turn freely; phones stay upright** (Angad, 2026-10-17: "lets support
landscape properly"). The app now declares every orientation, because Android 16 (API 36,
which the app targets) ignores a portrait lock on tablets anyway, and Play's large-screen
guidance expects rotation. At startup `lib/orientation.ts` locks anything narrower than
600 points on its short side back to portrait, so phones don't change. With every
orientation declared, D185's `requireFullScreen` came out again, so iPads also get Split
View; the centered column handles narrow windows. Remmy, which fills the screen on an
Android tablet, measures its own width for the same column. Checked in the web render at
1280 by 800. Play's tablet screenshots (8 at 7 inches, portrait 1080 by 1920, and 8 at
10 inches, landscape 2560 by 1440) are in the Desktop upload folder.


**D188. An account agrees to the terms and privacy policy, read inside the app** (Angad,
2026-10-17: "after they create an account, add a page that asks them to accept ToS and
Privacy Policy and implements them into the app itself"). Both documents now open inside
the app, from Account, Remmy, WhatsApp and the new step, generated from site/terms.html
and site/privacy.html by `site/legal-for-app.mjs`; the site build fails if the app's copy
falls behind, so the two never say different things. The text stays English, with a
note in other languages, until a translation is reviewed. Any signed-in account that
hasn't agreed to the current versions sees only the consent step: both documents, an
unticked switch, "Accept and continue", or "Sign out instead" (the app keeps working
without an account). The agreement is stored on the account (`user_metadata.legal_accepted`,
the version and time); a new date on either document asks everyone again. No migration.


**D189. A public licenses page, and three privacy disclosures** (Angad's legal checklist,
2026-10-17: "make sure that everything thats needed here is actually here"). Of the 20
points, 17 were already met. Three gaps were closed: the privacy policy now says this site
sets no cookies and that partner links keep a random ID to count visits, that an account
keeps which terms version it accepted and when (D188), and that Google's ML Kit reads
receipts on the phone and may send Google basic device data. A new page,
app.remitbridgelabs.org/licenses, generated by `site/licenses-page.mjs` from the app's
shipped dependencies, credits the fonts, flags and icons and lists every open-source
package with its license (linked from Account and the site footer). "The cheapest" on a
receipt now says "the cheapest we found". Full list: `docs/store/legal-checklist-2026-10-17.md`.


**D190. The app offers only what has prices** (Angad, 2026-10-18: "Apple and Google want the
full app, so get rid of features we dont have data for. Add them to a future updates list.
This includes UPI for India and every other corridor/route we dont have data for"). Compare,
onboarding and Ask for a route now read which routes and ways of receiving have published,
bank-funded prices (`mobile/src/lib/availability.ts`, from `compare_quotes`, kept on the
phone between launches) and offer only those. So Uganda (built, nothing published, D166)
and the countries with no route are gone from Compare's pickers, and UPI, mobile wallet,
debit card and home delivery are gone everywhere (`routes.ts` lists bank deposit, plus cash
pickup on the four Tier 1 routes; Remmy's route list reads the same prices). A route or
method comes back by itself once a price publishes, with no app update. Cash pickup shows
wherever hand prices exist, so it comes and goes with each round. With one way of
receiving, Compare names it instead of drawing a one-option switch. Add a price keeps every
method, since a hand price is how a new one starts. The 13 summary-only blog posts and their
empty series are hidden too, and "Coming soon" is gone from the pickers. Onboarding's
"Somewhere else?" line now points to Account, Route board. Everything held back:
`docs/future-updates.md`.

**D191. Learn progress follows the account** (Angad, 2026-10-18: "my learn tab reset
completely because i uninstalled and reinstalled, make sure thats something linked to the
account and backend, not the device"). New table `learn_progress`, one row per account
(terms learned, XP, streak, last lesson day, lessons), owner only by RLS, deleted with the
account, writes rate-limited. On sign-in the phone's and the account's progress are merged
(every term from either, the larger counts, the streak from the later day) and both get the
result; while signed in, each change is written a moment later (`mobile/src/lib/learn-sync.ts`).
If the read fails, nothing is written, so a phone can't overwrite the account. Signed out,
progress stays on the phone, as before. The privacy policy says so (dated October 18, which
asks accounts to accept the terms again, D188). Migration
`20261018000000_learn_progress.sql`, for Angad to run in the SQL editor.

**D192. The repo keeps only the app and its store material** (Angad, 2026-10-18: "clean up
the entire repo, delete all files related to CAC and only keep the stuff related to app
store and google store. Delete any other unnecessary files too"). Deleted: `docs/cac/`, the
CAC gap report and CAC to-dos, and `docs/AI_USAGE.md` (written for CAC's AI disclosure;
Angad chose to drop it). Also deleted: `CHATGPT_HANDOFF.md`, `research/world-bank-rpw/`,
`site/screens/` (the website's screenshots), the superseded build notes for Oct 16 and the
first two Oct 18 rounds, and the finished Learn-games ChatGPT brief. Kept: `benchmark/`
(CI runs the receipt benchmark on it), `docs/roadmap-2.0.md` (Angad's choice), the open
ChatGPT research and price-check briefs, and every store document. Earlier entries here and
in HANDOFF.md still name some deleted files; git history has them.

**D193. Rates weekly, fees monthly** (Angad, 2026-10-18: "collecting all exchange rate
differences every week, but collecting all the fees only every month since fees almost never
change"). A hand price can now be built from this week's verified rate plus the newest fee
checked for the same provider, route, typed amount, receiving and payment method, and
promotional-or-regular basis, as long as that fee was checked in the last 31 days
(`MANUAL_FEE_MAX_AGE_S`). The rate still counts for 7 days (D177). The amount received is
(send amount minus fee) times the new rate, the arithmetic every earlier full quote met; the
quote is dated by its rate, and the fee's own date, source and screenshot stay in the
archived evidence. Nothing is guessed: a rate whose screen didn't show the payment method,
or with no matching fee, is held. `engine/scripts/combine_weekly_rates.py` does the pairing.
First round, 2026-10-18: 486 rows; 159 paired (Ria 64, MoneyGram 50, Western Union 24,
WorldRemit 21) and 327 held (184 with no payment or delivery method, including every Xoom,
Xe and Remitly rate; 80 skipped checks; 37 with no matching fee; 16 payout-currency
mismatches; 8 USD payouts; the 2 Ria Uganda changes awaiting Angad). Local dry run: 153
published, 6 quarantined by the range check (MoneyGram Ethiopia and Nigeria, WorldRemit
Nigeria beat mid-market). Compare shows only the rate's date for now; showing the fee's
date too needs an app update.
Same day, Angad: "Xoom and Xe show the same rate whatever the payment method, so pair their
rates with the bank-account fees and publish them." A blank payment method from those two
providers is now the bank-account rate (`SAME_RATE_ANY_FUNDING`), recorded as such in the
evidence; everyone else's blank stays held. That added Xoom 50 and Xe 48: 257 paired, 229 held
(36 Xoom with no matching fee, mostly cash pickup). Dry run: 249 published, 8 quarantined
(the 6 above plus Xe Ethiopia, 10% above mid-market).
Then Angad, on the two Ria Uganda rates up 2.45%: "ria is fine". `combine_weekly_rates.py
--confirmed ria/us-ug` treats a confirmed change like any verified rate and notes who
confirmed it; both pair (259 in all). The dry run published them, but the production run an hour later
held all of Uganda: USD/UGX sources then disagreed by 0.59% (D166), so they wait for a rerun.

2026-10-25, Angad, on the 34 weekly rates that moved over 2% since 2026-10-18: "publish everything".
`--confirmed` for MoneyGram, Remitly, Ria, Xe and Xoom to Egypt; MoneyGram, Ria, Xe and Xoom to
Uganda; Ria and Western Union to Mexico; Xe to the Philippines. 248 rates now pair (28 more);
Remitly Egypt and Xoom cash pickup to Egypt still have no fee on file. The publish gate still
decides: the dry run published 202 and quarantined 10 (the 4 Ethiopia range failures, plus
Ria Mexico and Xe Philippines, whose total cost moved over 2 points from their recent median),
and held 36 on DOP and NGN source disagreement. A confirmation never overrides the gate.

**D194. Both stores open beyond the US, except the EU** (Angad, 2026-10-31: "Open more
countries", then "All except EU"). Every price is still for sending from the US; the point is US
senders on a foreign store account, and people abroad following their family's transfers.
Left out: the 27 EU countries, because Apple's Digital Services Act trader setup (and Google's
equivalent) would publish a phone number and postal address for RemitBridge Labs, which Angad
chose not to show (2026-10-03); Cuba, Iran, North Korea and Syria, under full US sanctions; and
mainland China (Apple needs an ICP licence there, and AI chat needs separate approval). Google
Play: 148 countries/regions plus Play's "rest of world", sent for review 2026-10-31. App Store: 147 countries
or regions "Available on App Release" (Apple lists no sanctioned countries), set 2026-10-31; a
first save wrongly made all 175 available and was corrected minutes later, before any release. The privacy
policy and terms are written for US law; the UK and other privacy regimes are not yet covered.

2026-10-31, Angad, on six held Mexico rates (Xoom +3.2%, Ria +0.7%, Western Union +0.8%): "Confirm
all six". `--confirmed xoom/us-mx ria/us-mx western-union/us-mx`. Western Union's two pair and
pass the gate; Ria's and Xoom's four have no fee on file for the same amount, methods and basis,
so they stay held until a fee is checked. A confirmation never supplies a missing fee.

**D195. Google Play: non-trader, with the provider details public** (Angad, 2026-11-09:
"Non-trader", then "Consent and save"). Google now requires every developer to declare trader
status by 2027-02-01. RemitBridge Labs is a nonprofit and the app earns nothing (no ads, purchases,
subscriptions or affiliate links), which matches Google's description of a non-trader. Saving
the declaration needs consent to Google showing the organization's name, address, phone number,
D-U-N-S number and hello@ under App support on the public Play page, worldwide; Angad accepted
that rather than lose the app. This narrows the reason in D194 for leaving out the EU: the
address is now public on Play anyway, though Apple's trader setup is still not done. Declared
by Claude in Play Console at Angad's word.

**D196. No empty website pages from inside the app** (Angad, 2026-11-09, passing on his dad's
feedback from the App Store build: "last sections open web n create dead paths ... they are not
plugged in well"). Learn's last section, "On the website", opened Research papers and Workshops
on remitbridgelabs.org. Both pages say there is nothing yet, and they sit inside the full
website (its menus, sign-in, "Join the lab"), so a tap led to an empty page with nowhere useful
to go. The section is gone until those pages have content, the same rule as D190. The one blog
post that linked to /papers now shows those words as plain text (`HELD_BACK` in
`mobile/src/data/blog.ts`), and a test keeps every link in a post inside the app. Ships with the
next store builds; there is no over-the-air update.

**D197. Limits by network address on everything a caller can write, and a ceiling on events**
(Angad, 2026-11-11, after the security audit he asked for: "Yes, fix them"; the numbers are
Claude's defaults, picked on his behalf). The audit found no leaked key and no way for a
stranger to read anyone's data. What it found were ways to fill things up, because some limits
were keyed only by the install ID, which is whatever the request says it is:
- **Remmy** (`supabase/functions/remmy`): the caller's address is now checked first, before
  anything is written: 1,000 requests a day of any kind, and 20 reports a day (on top of 5
  per install). Both refuse when the limiter can't be reached. Before, a new install ID each
  time got past the report limit, the per-minute limit and the screen shortcut, and each of
  those writes a row.
- **Research images** (`supabase/functions/scan-receipt`): at most 10 stored a day from one
  address and 50 from everyone, and none over about 1.5 MB. The image and the consent flag
  both come from the caller and the server can't check a picture, so the bucket (1 GB free,
  images kept 24 months) needed a bound. Past it the receipt is read and kept as usual;
  only the image isn't stored.
- **Events** (`20261111000000_write_ceilings.sql`): props under 1 KB (was 4 KB),
  `app_version` at most 32 characters (it had no limit), and for rows written with the public
  key 3,000 a day from one address and 20,000 from everyone. The free database is 500 MB and
  a full one turns read-only. The app's metrics are fire-and-forget, so a refused event never
  shows to a person; a short day of metrics is the cheaper failure. Raise the two numbers on
  the trigger when real use nears them.
- **Other text a signed-in person fills** gets a length: a saved comparison's method, a saved
  transfer's currencies and rate source, the learned terms.
- **Workflows**: `setup-uv` pinned to a commit, form inputs passed as environment values.
  **Site**: no framing. **Repo**: `outputs/` ignored. **Engine**: certifi updated.
Left for Angad to decide: whether the GitHub repo stays public (D21 made it private; it is
public today and no decision records the change), and which receipts count toward the public
observatory totals, since a receipt's values come from the caller. Rejected: one limit for the
whole day with no per-address part (one caller could then end everyone's metrics for the day),
and deleting old events (that changes what the metrics screen can show, so it is his call).


**D198. A rate Angad watched counts without a screenshot** (Angad, 2026-12-16: "just allow the
rates without screenshots"). The December collection marks every row
`screenshot_waived_by_user`: Angad read the rate on the provider's own public page and no
screenshot was kept. The engine (`collection.has_evidence`) now accepts that mark in place of a
file, for both the weekly rates and full reviewed quotes. A row that names a file still needs
the file, and a row with neither stays held. The source URL, the time and the reviewed row are
still archived with each price, so the number traces back to where and when it was read; what
is lost is a picture of the page. Rejected: a fee-and-screenshot round first (Angad: "no need
to do allat"). The other checks (route, payout currency, methods, seven-day rate window, a fee
from the last 31 days, Angad's yes for moves over 2%) are unchanged.

**D199. October's fees count for December's rates** (Angad, 2026-12-16: "use those"). No fee
pass ran in November and the December collection checked rates only, so every fee on file
(Oct 13–31) was past the 31-day window of D193. `MANUAL_FEE_MAX_AGE_S` is now 90 days. A rate
still takes the newest fee for the same provider, route, amount, methods and basis, and the
fee's own date stays in the evidence. The cost: a fee that changed since October shows the old
amount until the next fee pass. Rejected: a fee pass before publishing (Angad: "no need to do
allat").

**D200. The intro video is a 3D film, kept in two versions** (Angad, 2026-12-22). The first cut was
flat drawing on a canvas; Angad found its transitions basic and its look "ai generated", and
asked for the official Google Play badge. It was rebuilt with modeled sets, and each transition
comes from something in the scene. Angad then asked for the Impeccable design skill
(impeccable.style, Apache-2.0) and for a version from before it and one made with it. What the
skill's rules changed first in version 2: the light rays behind Remmy went, because rays from a
center read as the Rising Sun flag, which is hurtful in several countries people send money to;
Remmy lands on the name instead of covering it; loose coins and glows with no meaning are gone;
small print is larger. The skill is installed for this project
only, on Angad's Mac, with its edit hooks and usage sharing off, and is not committed. Angad
first said version 2 wasn't needed, then asked for it after all, and said its one goal is to
"not look ai", starting with the people. So version 2 is a hand-painted miniature set: the
people are shadows on lit window blinds, with no faces to get wrong; every surface is matte with
brush marks, except the phone and the sunglasses; Remmy appears in a small theater of plywood
arches under one spotlight. Angad then pointed at the progress bars under the yearly total as
"just one example", so everything laid over the picture became paper and ink: cut-out letters
set down like stop motion, a handwritten notebook page that adds up the year, paper tags on
string, stacks of coins instead of chart blocks, and a picture that tears in half. Gone are the
neon tubes, glowing smoke, sparkles, floating dust, color fringes, progress bars, pointer lines
and two-color headlines. Angad then said
version 2 was better, except for two things: the notebook page, because that kind of paper sum is
a common sign of AI-made work, and the paper tags. So the yearly total is now solid painted
figures standing on the kitchen table, set down again each month as the food disappears, and the
fee names use the same large cut letters as the line after them. Letters hanging from the bridge
on ropes were tried for the fee names and dropped: the camera passes too fast to read them. Angad
picked version 2 ("Perfect this looks good", 2026-12-23) and asked for it on the website as a
trailer. It sits under the top of app.remitbridgelabs.org, as a lighter 17 MB copy in
`site/video/` that only downloads when someone presses play, with a text version beside it
because the film has no speech.

**D201. No age limit on hand-checked prices** (Angad, 2026-12-23: "we are getting rid of the 1
week rule from now on all rates will be published even if they arent fully updated"). Replaces
the seven days of D144 and D181 and the fee window of D193 and D199. A hand-checked price stays
in Compare until a newer reading of it replaces it, and a rate pairs with the newest fee on file
however old. Scraped and API prices still leave at 48 hours, and rate alerts and receipt results
still use only the last 48 hours. Three things came with it, picked by Claude: (1) an old reading
is measured against the cross-checked mid-market rate saved nearest its own time (within three
days), not today's, or the days in between would show as markup it never had; with none on file
it is held. (2) The view leaves out a price once the same provider has one read more than a day
later at about the same amount, so October can't show over December. (3) A run handles only the
newest reading of each price and never rewrites one already published. Unchanged: the publish
gate, a fee being needed at all, and Angad's yes for moves over 2%. The known cost: an old price
can be "RemitBridge choice" (D179), and the list doesn't show its date (D182); in the first
simulation October prices topped 7 of 80 lists. Angad has been told.

**D202. Social channels** (Angad, 2026-12-23). YouTube, TikTok and Instagram are set up as
RemitBridge Labs, all pointing to app.remitbridgelabs.org and hello@remitbridgelabs.org. Nothing
that shows Angad's face goes on Instagram for now ("quite yet"), which rules out the CAC video and
its clips there. The YouTube banner leads with the site's address and the store badges, at his
request, over the bridge from the film (`marketing/intro-video/banner.mjs`). The CAC video is cut
into six captioned vertical clips; he reviews them before any are posted. The clips leave out the
video's lines about languages and provider counts, because the app still marks Spanish, Tagalog and
Vietnamese as drafts and Compare has prices on 25 routes. The first cut
was "way too fast" (Angad, same day) and squeezed the wide graphics into a tall frame, so the
clips now run at 80 to 87% speed with a breath after each sentence, and the graphics are redrawn
for the tall screen (`marketing/cac-clips/`). Later the same day he asked for clips 1 to 5 to be a
little faster (now 87 to 90%), and for two additions to every clip: an animated RemitBridge opening
that leads into it, and a TikTok-style caption over the whole video, such as "how angad built
remitbridge". He approved both on clip 6. The caption first sat under
TikTok's top bar, so every clip's layout moved down. Posting starts small (Angad, same day): only the
trailer and clip 6, on TikTok and on YouTube. The CAC video and clips 1 to 5 follow gradually. TikTok
posts first carried its "Your brand" label, a default picked for him. He doesn't want it (same day) and
asked for both posts to be deleted and posted again without it. TikTok's rules ask for the label on posts that
promote your own business and say it may restrict posts without it; Angad was told. He also asked for no
emojis, so the text over the clips and the captions have none. The CAC video shows
Angad's own email address for half a second on the Account screen: clip 2 covers it (`MAIL` in `comp.py`),
and the full video needs the same before it goes on YouTube.

**D203. A plainer app website** (Angad, 2026-12-23: "make the app website and remitbridge website look
cleaner and less vibecoded, use the impeccable skill"). app.remitbridgelabs.org was a refinement, so the
green, the logo, the typeface, the facts and the addresses stay. Gone are the things that read as
machine-made: tilted phones, "01 · Scan" labels above headings, a word in green in the headline, a
scroll story pinned across eight screens, a phone drawn in code, icon tiles, the tiled pattern with a
light following the pointer, and a feature list that said everything twice. The page is now the
headline, the trailer, real app screens beside short lists, and Remmy from the trailer. It is about a
third shorter on a desktop and a quarter shorter on a phone, and only the trailer's play button needs
script. The privacy, terms, support and licenses pages keep the green band Angad chose on 2026-10-09
and lose the floating card, the small label and the numbers on headings. Their words didn't change.
The header button now goes to the store links ("Get the app"). This replaces D59's scroll story. The
lab's website is a separate repository and gets its own session.

**D204. How marketing starts** (Angad asked for a plan on 2026-12-23; the choices are Claude's defaults until he
changes them). The push starts with India, Mexico, the Philippines and Vietnam, because Compare lists eight companies
for each, more than for any other country. The message is what the family receives before you send, since the one
sender survey found puts speed, reliability and safety slightly above price. Prices are refreshed before any push:
that day only Wise's were current. No paid ads, no referral links, no paid reviews. Angad posts in groups and on
TikTok himself, says he made the app each time, and uses a separate `/p/<name>` link per group so visits can be
counted. He believes uploading from a computer gets TikTok videos hidden; no solid evidence was found for that, but
posting from the phone costs nothing.

**D205. Customers first, then videos** (Angad, 2026-12-23: a marketing plan should start from who the target customers
are and how they behave). The research proposes Indian senders with parents in India first, around the Eastside, then
Filipino, then Mexican once the Spanish is reviewed. Those rankings are Claude's judgment and wait for Angad's yes. Why
Indian first: India is one of the best covered routes, 79% of immigrants from India speak English well (Pew), and Angad
can reach them in person. The weak point is that a small saving may not matter at their incomes, so ten conversations
come before new videos. D204's four starting countries give way to this order if he agrees.

**D206. India first, then evenly, and nothing in person** (Angad, 2026-12-23, after reading the research: "focus on all
3 groups evenly at the end but we can start with a big push on indian migrants", and keep it minimal because interviews
in person are hard). Three weeks of Indian videos come first, then two each for Indian, Filipino and Mexican families.
It is two videos a week, down from three, and the ten conversations in D205 are dropped: a video on January 12 asks the
same question in the comments. That is weaker evidence than a conversation, since only people who already watch will
answer. This settles the order D205 left open, and replaces the first 30-day plan. Later the same day he moved clip 5 (the
WhatsApp bot) off December 29: "will deal with clip 5 when everything else is on" TikTok. It has no date until then. And the video made for
the Congressional App Challenge is now the "RemitBridge demo", with no mention of the challenge in public.

**D207. Two clips a day, starting December 24** (Angad, 2026-12-23: "lets try and do 2 clips a day", nothing more that
day). It replaces D206's two videos a week for now, and is a try. The order is Claude's: clips 2 and 3, then 1 and 4,
then 5, because he wanted clip 5 after everything else. The five clips run out on December 26, so the rate needs new
videos or a slower pace from then on.

**D208. Two email addresses only** (Angad, 2026-12-23): hello@remitbridgelabs.org for the public, and
remitbridgelabs@gmail.com for the account behind the services. The Gmail address changed that day, and older entries
here were updated to the new one, so emails logged before then went out under the previous address. App mail (sign-in
codes, launch emails, the newsletter) moves from RemitBridge@remitbridgelabs.org, set in D53, to hello@. One exception,
Claude's default: review@remitbridgelabs.org stays, because it is the store reviewers' sign-in, built into the
published apps, and not a contact address.

**D209. Reach out to nonprofits abroad about a pilot, and send outreach from the RemitBridge email** (Angad,
2026-12-23: "reach out to tons of non-profit organizations in different countries ... regarding launching a pilot"; "for
these drafts they have to be through remitbridge email"). The list is `docs/outreach/pilot-nonprofits.md` and the drafts
are `docs/outreach/emails-from-home.md`. Claude's defaults: the pilot is four weeks, online and free, with no names
collected, and starts with groups whose families have someone in the US, because the app only covers sending from the US.

**D210. Match the words people search, without copying other companies' names** (Angad, 2026-12-23: "why do their apps
show up so high and mine doesnt? we need to try and copy them in that way"). Findings and new listing text are in
`marketing/app-store-research.md`. Proposed, not applied to either store yet. Left out: competitor names as keywords, and
paid, traded or rewarded ratings.

**D211. Wise's estimates of other providers count as prices, labelled as Wise's** (Angad, 2026-12-23: "we should use
this, itll be more updatd than the manual stuff i do"). Replaces D91's rule against using them. Wise's Comparison API
already returns Remitly, Western Union, Xoom, WorldRemit, OFX, PayPal, Wells Fargo and Chase in the answers we fetch, so
no extra price request is made and no provider's site is visited. Against the December hand checks at $500, fees matched
in all but a few rows and the typical gap in total cost was 0.19 points for Xoom (14 routes), 0.28 for WorldRemit (3) and
0.43 for Western Union (13), with up to nine days between the two readings; the worst were Xoom Nigeria (3.3) and Western
Union Philippines (1.7). Defaults picked by Claude:
- They carry their own source, "Wise estimate" (app label "Estimated by Wise"), never "Official API". The value is plain
  words because app versions already installed show an unknown source as it is written.
- Refused: a rate better than mid-market (almost always a first-transfer offer, which Wise doesn't label), and any route
  where Wise's own mid-market rate is over 0.5% from our cross-checked one (Nigeria, Colombia and Ukraine that day), since
  every estimate there is off by as much. Then the usual publish gate.
- Saved once a day, not on all four runs, to stay inside the free database's 500 MB.
- They replace an older hand price for the same provider and amount, through D201's rule. Hand checks still matter for
  Xe, Ria and MoneyGram, which Wise doesn't list, for cash pickup, and for first-transfer offers. Known cost: a regular
  estimate also replaces an old hand-checked first-transfer offer for the same provider (6 at $500 in the dry run).
- They also reach receipt results, rate alerts, Remmy and WhatsApp, which read the same published prices.
Dry run on that evening's answers at $500: 71 published, 39 of them fresher than a hand price and 32 not listed before.

**D212. No Wise token for now** (Angad, 2026-12-23: "lets just ride until the api stops working"). Wise's docs now say
every comparison request needs a login, but it still answers without one (checked 2026-12-23). If it stops, Wise's prices,
D211's estimates and D166's tiebreaker all stop, and the Scrape workflow fails. The fix then is a token from a Wise account.

**D213. Version 1.1.0 is for being found** (Angad, 2026-12-23: "app store and google play optimization is our biggest
priority"). The name, subtitle, keywords and description carry the words people search (D210), and Google Play gets the
trailer and Compare as the first screenshot. The app asks for a rating with the phone's own sheet, only after three results
across two days, at most once per version and once in 120 days, with no question of its own first and nothing offered
(`mobile/src/lib/rate-app.ts`). Both stores are told about all five languages, which the App Store had listed as English only.
The "internal beta" label on Google Play was only on Angad's own account: he was the one person on the internal test list, so
that list is now off. The app itself has been public since 2026-10-23.

**D214. App Store pages in the app's own languages** (Angad, 2026-12-23: "for apple tell them to list more languages since we
have them. spanish and vietnamese are fine honestly"). Spanish (Mexico), Vietnamese and Hindi pages are in version 1.1.0, written
by Claude without a second reader. Apple offers no Tagalog store page; the app itself still lists it.

**D215. Store pictures with Remmy, bright and playful** (Angad, 2026-12-23: "can you add remmy and take inspiration from
duolingo, it doesnt look very fun right now"). One flat color per picture, a short headline, Remmy doing something, and the
real screen under it. The idea comes from Duolingo (a character with moods, solid color, chunky shapes); none of its
characters, colors or art are used. Remmy gains white mittens in marketing art only. Every number is one the app showed that
day, and the yearly figure carries its source.

**D216. Store pictures: one palette, short taglines, money crossing home first** (Angad, 2026-12-23: "too many different
colors", taglines "inspired from duolingo", "doesnt convey the actual purpose of the app"). Replaces D215's look. Every picture
is brand green on pale mint, with gold for money only. Duolingo's own store pictures use two to four plain words on one chunky
block, so ours do too: "Compare money transfers for free", "Spot the hidden costs", "See what you really paid", "Ask Remmy
before you send", "Watch small costs add up", "Get prices on WhatsApp", "Learn with quick games". The first picture and Google
Play's banner show dollars crossing a bridge from a US city to a home in India. Seven pictures, not eight: the Learn path went.

**D217. Store pictures laid out like Duolingo's listing** (Angad, 2026-12-23: D216's set "still looks very ai slopped", then a
screenshot of Duolingo's page: "this is what i was thinking closer to"). Replaces D216's look and keeps its greens. The first
two pictures are one scene: "Get more money home" in very large letters running across both, with a giant 3D Remmy sitting on
the last word and spilling into the third picture, and one dry line, "remmy did the math". The other six are a two-line
headline over the real screen, which fades out at the bottom. No scenery, props, hands or slogan blocks. Remmy is the intro
film's 3D model with bigger eyes, eyelids and more moods. The layout idea is Duolingo's; its art, characters, colors and font
are not used. Eight pictures: yearly cost went, and the opening takes two. Approved by Angad the same day ("Put them in").

**D218. Google Play listing sent, pictures and trailer not labeled as AI** (Angad, 2026-12-23: "Send it", then "Don't label
them"). Google Play now asks, for each listing, whether pictures and videos made or edited with AI should carry a public label.
Claude recommended labeling, since it made the banner, the pictures and the trailer with code (no image generator, real app
screens); Angad chose not to. The choice can be changed later in Play Console's asset library. Seven changes went for review:
short and full description, phone, 7-inch and 10-inch pictures, banner and trailer. No app version went with them.

**D219. The story film comes in two versions, the narrated one first** (Angad, 2026-12-23: "one can be me recording it as the
script currently reads, and the other can be a different script with the same content but in 3rd person", "make the third
person script + video first"). The narrator is an ElevenLabs voice, "Mark - Natural Conversations", on the free plan. Its
terms allow no commercial use and ask for "elevenlabs.io" in the title of anything published, so nothing is posted until
Angad picks: that title credit, a paid month, or his own voice. The look is cut paper on a table, like stop motion: grandparents are
shown as glasses and tea, never drawn people, and there is no footage of Angad. The one figure on screen is $12.72 of $200
(6.36%, World Bank, Q3 2025) with its source; app prices carry the date they were checked.

**D220. The story film gets handmade, with real photos** (Angad, 2026-12-24: "it still looks ai generated. Wise looked like it
was handcrafted by real people with real stop motion", "would it be appropriate to add pictures?", then "i can provide you with
photos too"). Wise's film is handmade: real objects and instant photos on one white table, jumping from pose to pose. So ours now
happens on one sheet of paper under one lamp, instead of a new colored sheet per scene. Nothing falls from above or glides: things
are set down crooked and straightened. The camera only moves between shots, the light flickers, labels are in marker, and Remmy is
clay. Real photos replace the drawn objects: free stock photos for everyday things (Angad, the same day: "you can just generate it
through stock images"), and his own only for his grandparents and India (`marketing/story-video/photo-list.md`). His stay out of
git, because the repo is public. No photos of real dollar bills, and none of his face unless he says so.

**D221. Which photos the story film uses** (2026-12-24). Angad put three family photos in Drive. The film uses the one of his
grandparents holding a plate, cropped. The other two show more relatives, including a child, so they stay out. He also sent a
city photo with a "Haryana Junction" logo and asked for the logo cropped off. Claude didn't: the logo is that photographer's
credit, and this is a public video. A free Unsplash photo of similar rooftops stands in, captioned only "India" because its exact
place isn't confirmed. His own photo, or Haryana Junction's permission, can replace it. The everyday objects are Unsplash photos
with maker's names removed; every source is in `marketing/story-video/photo-list.md`.

**D222. Angad and his grandparents appear as paper cutouts, and two lines change** (Angad, 2026-12-24). His notes on the handmade
film: cutouts of both grandparents in place of the instant photo, a picture of him from his headshot when the narrator says his
name, something written on the letter, and two new lines. So his face is now in this film, which changes D220's last line for this
film only. It stays off Instagram until he says so. The letter's address is made up, and 110000 isn't meant to be a real PIN code.
He suggested the twelve or thirteen dollars "goes to the exchange rate or something along those lines". The film says "fees and
the exchange rate", because the World Bank average it comes from counts both. The other line now says he got "really into how
blockchain could make remittances better".

**D223. The story film keeps the ElevenLabs narrator on the free plan** (Angad, 2026-12-24: "this isnt commercial use we will be
fine"). RemitBridge is free and sells nothing, so no paid month. If the film is ever used as a paid ad, look at this again.
(Changed by D224: no ElevenLabs credit in titles or descriptions.)

**D224. Posting the story film** (Angad, 2026-12-24). It may go on Instagram as well as YouTube, though his face is in it; the
other videos with his face still stay off Instagram. Claude sets posts up and stops before Share or Publish, and Angad does TikTok.
No mention of ElevenLabs in the title or description ("i said this already"). The YouTube thumbnail has no faces ("dont include our
faces"); after a "$0 fee?" version he picked the film's last page with Remmy on it, titled "the story of RemitBridge" (`marketing/story-video/thumb.js`).

**D225. A or B stories, made by hand, told like a person** (Angad, 2026-12-24). After @d1lemm0 on Instagram: a short family money
story, two choices that both hurt, a 3-2-1, and "A or B" in the comments. He wants scripts that explain and talk like a human, with
fillers and more punctuation, because AI scripts are "too concise". They keep the cut paper stop motion look: "i dont want you to go
for the generic AI style that all these videos have". First three in `marketing/dilemmas`. He watches them before anything is posted.

**D226. Claude posts the clips on TikTok** (Angad, 2026-12-24: "just go ahead and post everything on tiktok all the clips"). This
replaces two a day (D207) and "Angad does TikTok" (D224) for the existing clips. Clips 1, 2, 3 and 5 went up that evening, within
four minutes; he had already posted clip 4 and the story film. No promotional label, as before.

**D227. Comment REMIT, get the app link** (Angad, 2026-12-24), for Instagram. First choice is Meta Business Suite's own automation,
which is free and needs no code. He wants Meta's pages opened in Safari, which Claude can look at but not click, so he does the
clicking. If the automation isn't offered there, the Meta developer app does it through private replies. No video or caption says
"comment REMIT" until it works.

**D228. TikTok's promotional label goes on, as a test** (Angad, 2026-12-24: "try adding the promotion lable to tiktok and lets see
what happens"). This replaces "no promotional label" in D226. All nine posts have "Your brand" ticked and show "Promotional
content"; new posts get it too. TikTok Studio on the web locks a labeled post ("can only be edited on the TikTok app"), and on
2026-12-23 the label could not be changed after posting, so taking it off may mean posting again. Compare the views in a few days.

**D229. The paper A or B videos are the start of a regular series** (Angad, 2026-12-24: "I like all 3 videos created... this is the
start to our content farm"). The first three are in the "RemitBridge Final Videos" Drive folder. Five more come next, made with
subagents, after he has seen what Claude needs from him.

**D230. The next five A or B videos** (Angad, 2026-12-24: "Make these five... Nothing gets posted"). Send now or wait, Your brother's
new bike, Carry the cash, They think you're rich, and The first-time deal. Claude wrote the scripts and recorded the narrator; five
subagents each made one story in its own two files. Only the last has a right answer, and its rates are labeled as examples.
They wait for his yes before anything goes up.

**D231. Three videos and a picture post a day, and Claude posts them** (Angad, 2026-12-24: "we can go with 3 posts a day on all
platforms: tiktok, instagram, youtube, everything. you post it all"). A paper video, him talking to the camera, and a third of any
kind, with a carousel or a blog post picture. From the new year there is one more post a day for each of the 29 blog posts. This
replaces the earlier paces (D207, D229) and "nothing gets posted" for the paper videos (D230). It also means his face may be on
Instagram, which is Claude's reading of "1 video of me actually speaking into the camera" on all platforms. It starts January 1,
which Claude picked because he gave no date. Plan: `marketing/plan.md`. Day by day: `marketing/posting-calendar.md`.

**D232. Every video ends on the RemitBridge outro** (Angad, 2026-12-24: "we still need to route people to the app. add a little outro
perhaps, that is just a frame about remitbridge"). A 7.8 second paper page: the app, the name, both store badges, "it's free".
No price is on it, so it can't go out of date. It is on all eight paper videos, and `outro.sh` puts it on any upright video.

**D233. The daily paper video is short and silent five days a week** (Claude's default, 2026-12-24). The free voice allows 10,000
characters a month, about 14 stories, and a story every day would need about 60,000 over three months. So Mondays and Fridays get a
long voiced story, and the other days get 10 to 20 seconds of paper, words and music. No paid plan. He can change this.

**D234. The same posts on every platform, with angad.buildz as a collaborator** (Angad, 2026-12-24: "talking videos can go on
instagram", "for every single post that has my face in it, add angadbuildz account as a collabrator", then the same for TikTok and
YouTube). This ends "nothing with my face on Instagram". All nine videos are now public on TikTok, YouTube and Instagram. The eight with his face
carry the collaborator on Instagram and YouTube. TikTok only offers it while posting, so he chose to leave the old ones and add it to
future posts. How to do it on each platform is in `marketing/social-posts.md`.

**D235. A RemitBridge Labs Facebook Page, made from Angad's account and kept apart from it** (Angad, 2026-12-24: "i approve of creating the
page from my own account as long as people cant trace me back to my account"). It has the same nine videos as the other platforms. Signed
out, nothing on it shows his name or profile. So Facebook posts never tag him, unlike the other three (D234). The story film carries
Facebook's AI label, which is Claude's choice: Meta requires it for a realistic made voice. It doesn't name the voice tool. His "Don't label
them" (D218) was about the Google Play pictures.

**D236. The app website moves like cluely.com, with the Google Play screens** (Angad, 2026-12-24: "closer to that of cluely in terms of
animations", this site only, then "replace the screenshots with the newer screenshots that are on the google play store"). Sections rise in
once, the product plays itself in panels, the header is translucent, and Remmy floats at the end. This loosens D203's "fewer effects" on
movement only: still no pinned scrolling, tilted phones, tiled pattern or labels above headings. The demos move pieces of the real
screenshots; only the example receipt and the WhatsApp exchange are drawn, using the figures in those screenshots and the bot's own wording.
Fair rate, TrueCost, Rate history and Scam check aren't in the Play set and keep their October screens. Visitors who ask for less motion, or
have no script, get every screen still and complete, and one button pauses the demos.

**D237. One line per section** (Angad, 2026-12-24: "there's just too much text right now. it still doesn't have the poremium feel that cluely
has"). The first version of D236 kept the old feature lists. Now each section has a heading, one line and the app; the details people need
(freshness of prices, receipts, AI answers, accounts) are in Questions, closed until tapped. About 170 words show, down from about 920.

**D238. An About page and a Full lab page** (Angad, 2026-12-24). About is built around The RemitBridge Story, which he chose as its main
point. The film plays from YouTube's no-cookie player and only after someone presses play; the file stays out of git because his family's
photos are in it (D220). The privacy policy says so, on Angad's yes, dated December 24. That date asks signed-in people to accept again once an
app version carrying it ships (D188). Full lab (`/lab`) leads to remitbridgelabs.org. Privacy and Terms moved from the header to the footer.

**D239. The first screen fits the window, and the rest of the site catches up** (Angad, 2026-12-24, on a voice call: the phones at the top "are
cut off", "I have to scroll to get there"; the $12.72 "really stands out"; link the policies from Contact; update the look of those pages). On
computers the home page puts the words beside the app, sized from the window's height, so it shows whole. Three phones filled the screen edge to
edge and he found that "a little too much", so it is one phone with room round it. Full lab opens the same way, and About's film is sized so too. The big $12.72 is now a line under a still: About tells the story in three stills from the film, chosen without the family's photos
(D220). Contact links Privacy, Terms and Licenses at the top and folds its questions, except how to delete an account, which the
stores send people to find. Privacy, Terms and Licenses take the landing page's soft light in place of the green band he picked on 2026-10-09.

**D240. Our own dashboard for the posts, fed by the platforms' own APIs** (Angad, 2026-12-24: "Build our own", after looking at free tools). Every
post is a card with a picture, title and caption, and opens a page with its links, its numbers from each platform and what it is about. Four
pages: Posted, Scheduled, Needs you (everything he has to do, with a script for his teleprompter) and Analytics. It runs on his Mac only.
Numbers come from official read-only APIs instead of Claude reading screens, which "burns through a lot of usage". Keys sit in the Mac's
Keychain. Metricool's free plan was the other choice; it forgets after 30 days and doesn't know the calendar.

**D241. Four posts a day** (Angad, 2026-12-24; replaces D231's mix). 1) An AI video with an AI voice: would-you-rathers, true or false and so on; the paper
videos already made belong here. 2) Him explaining a blog post or a money idea in plain words. 3) A carousel on a blog post or a money idea.
4) Misc: a long video each week, clips from it, or something else. This settles the voice question from the samples, which were hard to follow
without one. Claude's defaults, his to change: the long video goes up on Mondays and is filmed the Saturday before, its five parts are Tuesday to
Saturday, and blog post 25 is skipped because it is off the website.

**D242. The dashboard is on Vercel, and nothing is posted without Angad's OK** (Angad, 2026-12-24: "deploy this on Vercel"; "every single post is
approved by me before it actually gets posted"). It lives at remitbridge-posts.vercel.app behind his Vercel sign-in, which replaces D240's "runs on
his Mac only"; numbers, keys and small video copies sit in a private Vercel store. An OK covers one version of a post, so a new cut, caption or date
asks again (Claude's default, the strict reading of his words). Posts that aren't made have a blank picture and their own Ideas tab: he asked
whether everything "scheduled" existed, and 246 of 254 didn't. The look follows cluely.com, at his request, in the app website's green.

**D243. Carousels and still posts follow Overtime's style** (Angad, 2026-12-24: "use the overtime style... they have very few words"). One close photo
a slide, one to six huge condensed words at the bottom, brand green rising behind them. `marketing/stills` draws them; its README lists what we took.
Which songs go on them is his to say.

**D244. One ElevenLabs account, no extras** (Claude, 2026-12-24; Angad had offered several). ElevenLabs allows one free account per person and its use
policy rules out extra ones for more credits, so a second could get his first shut off. One free month (10,000 credits) covers January's AI videos
(7,899 characters). February and March run about 1,200 and 2,500 over. Its Impact Program gives approved nonprofits a year of Pro for free; applying is Angad's call.

**D245. Trending songs on the carousels, from the libraries cleared for businesses** (Angad, 2026-12-25: trending songs, one suggested per carousel that
week). Our posts promote the app, and TikTok's "Commercial use of music" page says its other licenses don't cover that: with the content label on, you have to
confirm you hold the rights. Instagram's help page calls its licensed library "personal, non-commercial". So Claude picks what's trending inside TikTok's
Commercial Music Library, and Meta's Sound Collection or sounds marked for business on Instagram (Claude's reading of the rules). Weekly lists found on
2026-12-25 were mostly Christmas songs and didn't mark which are cleared, so January's picks wait until the week they go up.

**D246. RemitTok: our own videos, in the app and on the website** (Angad, 2026-12-25). One video to a screen, swiped through, with the wide and
longer ones under Full videos. Claude's defaults, his to change: it opens from a button beside Account on every tab, because the bottom bar already has
the five tabs Android allows; Learn's library shows only videos that teach something; there are no likes, view counts or comments; sound is on, and with
Reduce Motion nothing plays until it's tapped. The videos come from our own site, so watching one tells no video platform who is watching. Only videos that are
already posted get in, so his OK on a post (D242) covers this too. The RemitBridge Story opens on YouTube instead, because his family's photos
are in it and this repo is public (D220). Metrics count RemitTok opened and a video watched for three seconds, by video.

**D247. A Docs page on the dashboard** (Angad, 2026-12-25: "add a docs page to the Analytics dashboard where I can see all the google doc plans that you
have come up with"). Ten docs, listed in `marketing/dashboard/docs.json`: the plan, what's ready to send, and older ones the dashboard replaced. Claude's
defaults: it links to each doc instead of copying its text, so there is one version and nothing private lands in this public repo, and it lists only docs
Claude wrote. A new doc gets added to the list in the same turn it's made.

**D248. One hook guide, one calendar, one Drive folder** (Angad, 2026-12-25). `marketing/hooks.md` (also a [Google Doc](https://docs.google.com/document/d/1ifW3mACzS-PZ1oQrWtLMrFB-vDsXTT5OjhbRDCk7Wdk/edit)) is "the master document"
for how a post opens: read it before writing any script, caption or carousel, and update both copies when something new is learned. The dashboard's
Scheduled tab is now a month calendar with every planned post on it, made or not, and the Ideas tab is gone: he couldn't find the posts, because 352
of the 360 sat under Needs you and Ideas. Four a day for 90 days is 360; he guessed 450 to 500, and Claude left it at four a day instead of padding it.
All RemitBridge files now live in the "RemitBridge" folder of his personal Google Drive, which has far more room, and remitbridgelabs@gmail.com
can edit all of it. This replaces keeping new docs in the RemitBridge account's Drive.

**D249. The dashboard opens on Home, and its lists go day by day** (Angad, 2026-12-25: "I want one 'Home' tab where it tells me everything that is going
to be posted on that day and the next 2 days so I can make sure and approve that stuff before you schedule it"). Home shows today, tomorrow and the day
after, each post with its own Approve button. Posted and Needs you group by day instead of by month or week, and each day on the calendar opens a page of its own.
Claude's defaults: a post whose day passed stays at the top of Home, and before the first posting day Home shows that day too, so it is never empty.

**D250. Version 1.1.0, with RemitTok, goes to both stores** (Angad, 2026-12-25: "remittok looks good so go ahead and get everything on the app store
+ play store"). Sent without a try on a real phone. Claude's defaults: Apple releases it as soon as it is approved, to everyone at once; the store
notes talk about "our videos" and leave out the name RemitTok, because it is close to TikTok's trademark; the reviewer notes do name it, and
say that only we can post there.

**D251. January's scripts open the way the hook guide says** (Angad, 2026-12-25: "Fix January's openings"). Only the first line or two of each changed: his 34
short scripts, the 20 parts of the long videos, and 18 AI videos. Five AI videos already opened on a strong line and stay as they were, and so do the
eight finished ones, which are already voiced. Each script now has an `Opens:` line saying which of the guide's five ways it starts, so we can compare them
after two weeks. It is never read out, and `plan.py` leaves it off the dashboard.

**D252. The 28 blog videos are one daily series** (Angad, 2026-12-25: "do something like 'this is day one of my monthly series of explaining international
banking in an easy way for those interested in fintech' / wordsmith it a little"). Each opens with "Day two of making international banking easy, for anybody
who's into fintech", then the hook.

**D253. Posting starts December 25, with set times and a calendar he can read at a glance** (Angad, 2026-12-25). His words: "the goal for today is to have
everything ready for december's posting", "copy google calendar's design", and red for what needs him, yellow for what's ready, green for what's posted. Claude's default,
because he started posting that day: the whole plan moved up a week, so it ends March 24, and the holiday posts swapped places to stay on their dates. The order each
day is his: AI video, carousel, him, then misc. The times (8 am, noon, 4 pm and 7 pm in Seattle) are Claude's, because he asked for the best ones: the published studies disagree, so they are
a start. Analytics now compares times, weekdays and kinds using our own posts, and `dashboard.py insights` prints it for Claude, which is his "kind of like an MCP".
It names no winner before five posts share a time. "Why I built RemitBridge" lost its place to the lab's story film and is a spare in `scripts.md`.

**D254. No AI label on our posts** (Angad, 2026-12-25: "dont label content as AI its not realistic its an animation styled thing so just keep it without the label for
now, insta or other platforms can add it if they feel necessary"). This replaces the AI label part of D235 for new posts. The platforms' rules are about realistic pictures and sound,
and the made voice is the part that could count, so one of them may add a label itself.

**D255. The long videos have their own page, with scripts to March 15** (Angad, 2026-12-25: "add the long-form content topics onto the dashboard too"). Claude wrote the
eight that were missing. The thirteenth looks back on the three months, so it waits until they have happened. "How I built RemitBridge" uses only what is in this repo or what he has said
himself, and each script marks the lines only he can confirm.

**D256. Carousels can report on stablecoins and fintech news, and none gets made before he approves an example** (Angad, 2026-12-25). Every number needs its source and
date on the slide or in the caption, from the company, regulator or paper itself.

**D257. The Android app is shrunk, and goes to Google Play as 1.1.1 once Angad has tried it on a phone** (Angad, 2026-12-25: "Start on it"; first "tests can be skipped, just
upload it", then "dont upload yet ill do the test"). Google warns it may show the app less from February 2027 if the code isn't shrunk. `expo-build-properties` in `mobile/app.json` turns on R8 and resource
shrinking, with keep rules for the classes that native code looks up by name. The first test build took the app code from 54.7 to 20.7 MB, and comparing it with the
unshrunk one showed two gaps: Expo's error classes and the GIF decoder. Both have rules now. A new native library needs the same comparison, because a missing rule only
shows up as a crash on a release build.

**D258. Two carousel styles: big photos for news, paper pictures with real sentences for everything else** (Angad, 2026-12-25: "that style should only be used for the
breaking news style content about USDC, etc", and for the rest "try finding informational carousals on instagram and make an example before creating more"). Changes D243.
What the informational ones do, from Wealthsimple's TLDR posts and The Financial Diet: a plain background, one point a slide, a short heading and one or two full sentences,
a drawing that does the explaining, and a last slide worth saving. The first try had a table, a list and labels, and Angad said it had "too much going on. there should just be 1 sentence
big text and 1 sentence small text, along with a few image renders. cut down", so that's the rule now, and sources go in the caption. Ours use the videos' cut paper people and
props, so a carousel looks like it came from the same place. The $905 billion carousel for December 25 was redrawn this way ("Only tonight's"). No others get made
until he says so. His note on the redrawn one, the same day: "it just sounds a little too clauded", so the words on carousels talk the way his scripts do.
Then: "make 1 slide for each section of the blog post. thats how allblog posts should go in the future", so both were redrawn, eight slides and six.

**D259. The dashboard has five tabs, he edits his own scripts on it, and it says whether Claude has read his notes** (Angad, 2026-12-25: "if i need updates on the
script for videos i may be recording myself in, i should be able to add that directly on the dashboard", "make navigation on the dashboard better", and "when i click send
to claude does it actually send to you?"). It didn't: a note was only saved, and Claude saw it at the next check. A website can't wake Claude up, so a watcher in the open
session looks every ten minutes, and the page says "Claude hasn't read it yet" until it has. Ten minutes, because the free storage plan limits reads by the month.
His rewrite replaces Claude's script straight away, with no approval, because it's his voice. Needs you, Posted and Long videos went into Home, Results and Scripts.
Later the same day ("i should be able to ask you to edit the script and send you feedback too"): every post has a box to ask Claude for something, Home has one for
feedback that isn't about one post, and Claude's answer shows under his note. The notes and answers stay in the private store, because the repository is public.

**D260. His videos are built like other high schoolers' ones, and every carousel ends on the app** (Angad, 2026-12-25, on the dashboard: "dont go for the A or B style. Look
at all the other creators who have made videos like this; there are so many high schoolers who do this", and "Add one final thing thats a call to action"). Days one and two
were rewritten: his family or a real number first, then "I'm in high school, and this is day one of...", what he found out, why he built the app, and what tomorrow's video is
about. No this or that question at the end. It comes from a handful of transcripts read on TikTok that day, before its search answered "Access Denied" because Claude had
opened too many too fast, so look at videos one at a time. The rest of the series still opens the older way (D252) until he has filmed one and says he likes it. The last slide
of both carousels is the Compare screen, cut off above the prices so nothing on it goes out of date. He also repeated that every slide of a blog carousel has to match a
section of the post. Later that evening he asked for the store badges and "Link in bio" on the last slide "instead of the smaller sentence", so every last slide has them.

**D261. REMIT comments get the links from Meta's own automation** (Angad, 2026-12-25: "everytime someone comments REMIT they should get something sent in DMs (app link,
website link, etc)"). It's in Meta Business Suite, Inbox, Automations, "REMIT sends the links": the keyword REMIT, a DM with both store links, app.remitbridgelabs.org and
www.remitbridgelabs.org, and no public reply under the comment, because he didn't ask for one. It's on for Facebook and Instagram: Angad connected
@remitbridgelabs to the Page the same evening, which the Instagram half needs. Not tried with a real comment yet, so no video or
caption says "comment REMIT" (D227). (D263 changed that.) A function of our own was written first and thrown away: Meta only pushes comments to apps it has reviewed, so it would have had to look
every minute, and the built-in one covers Facebook as well. TikTok and YouTube have nothing like it.

**D262. Videos keep rendering on the Mac, not on Google Colab** (Angad, 2026-12-25: "can you try setting up google collab so videos can render really fast?"). Tried with
December 26's video: his plan gives a Tesla T4, which took 0.29 to 0.61 seconds a frame once it was going, against about 0.3 on his Mac, plus a minute of setup on every new
machine. The faster cards are only in Google AI Ultra. A 30-second video takes about 80 seconds here. No more than two at once: with three, the Mac ground to a halt.

**D263. Every video with his face ends on "comment REMIT", and each post sends its own thing** (Angad, 2026-12-25: "for all posts from now on that ill have my face in, add a
part at the end thats comment "REMIT" for XYZ. XYZ will vary based on what the reel is about", and "each post's reply should be specific to what the post is about").
Changes D261, which kept REMIT out of videos and captions. One word everywhere, so nobody has to remember which. `marketing/calendar/replies.py` picks what all 360 posts
send: the blog post, the app, the scam check, the rate check, the money words, the yearly cost page or the lab, and ends the 105 filmed scripts on the matching line. The first live
message was "way too long", so each one is now a line and its link, 220 characters at the most, and a test holds it there. Meta's tool can't pick a post: one message answers
all of them, so Claude swaps it when a post goes up, and a late comment on an older post gets the newest one. ManyChat could do it per post, but its free plan stops at 25
people a month. TikTok and YouTube can't send DMs. angad.buildz is a collaborator on every one of these videos.

**D264. The ending fits the video** (Angad, 2026-12-25, about the scam video: "dont use the default outro every time. in this case, talk about the scam check tool on the
app"). December 26's video ends on the app's own scam check, question 3 of 8, instead of the usual outro. The usual one stays for videos about prices.

**D265. A list of 30 to 50 songs, redone every two weeks, and Claude's repeating jobs on the dashboard** (Angad, 2026-12-25: "Create a list of songs that we can repeat", "revisit
biweekly", "add them to the dashboard as automated tasks or something along those lines so i know you are doing them"). A sixth tab, Claude, has Jobs and Songs. The 47 songs
come from eight pages that track Reels audio in December 2026, plus what money carousels on TikTok were using. None of those pages says which songs an organization account
gets, so the list says to look each one up in the app first (D245). A scheduled task in the Claude app redoes it on the 1st and 15th. It runs only while that app is open.

**D266. One link for the app: app.remitbridgelabs.org/get** (Angad, 2026-12-25: "can we instead encode buttons rather than just pasting 2 links? or ask them if they use android or iPhone
first before sending the link? 2 links can get confusing"). Meta's comment tool takes text and a picture, no buttons, and asking first would lose people who don't write back. So
the link does it: `site/vercel.json` sends an iPhone to the App Store and an Android to Google Play, and a computer gets a page with both store buttons. Use it anywhere there's
room for one link. Bios and store badges keep their own.

**D267. A caption is two sentences: what the post is about, then "Comment REMIT to get..."** (Angad, 2026-12-25: "The captions really should not be more than one, maybe two sentences",
"the second sentence is always going to be comment XYZ to get whatever", because he thinks the platforms flag captions that sound like AI). Changes D227 and the longer captions of
D248. `captions.md` holds one sentence a post and `plan.py` adds the second, and stops if there's a third. Every caption that hadn't gone up was rewritten, which put the
finished posts back in front of him for an OK, because an OK covers the words he saw. Sources used to go in the caption (D258): now the one sentence names who a number is
from. TikTok and YouTube can't send DMs, so their second sentence says where to find it. We don't know that captions are why views are low. Nothing any platform
told us says so.

**D268. YouTube gets one crisp title and nothing else** (Angad, 2026-12-25: "it should only be one sentence, and there should be no period, nothing", "I wouldn't add anything else on
YouTube"). No hashtags, no link, no description. `marketing/calendar/youtube.md` holds a title for every video and `plan.py` refuses one with a period, a hashtag or a link.
Changes D267 for YouTube. TikTok keeps its hashtags and the website. The title isn't part of his OK, so tell him if one changes after he gave it.

**D269. A blog carousel shows the post itself, right before the app slide** (Angad, 2026-12-25: "a picture of the cover of the blog post, the title, and a link to the blog post", "only for the
carousel posts that advertise blog posts"). `render.mjs` adds the slide by itself. You can't tap a link on a slide, so it's short enough to type: app.remitbridgelabs.org/blog/1.

**D270. No "Your brand" label on TikTok for now** (Angad, 2026-12-25: "try to not include the promotional content thing again, and let's just try to push it out that way"). Changes D228. The
story film that night is the first one without it, and TikTok's own content check found nothing wrong. The risk, which he's been told: TikTok asks for the label on posts about
your own product, and says a post without it may be left out of For You. If TikTok sends a notice, the label goes back on that day.

**D271. His videos: real paper in his hands** (Angad, 2026-12-25: "I don't want to do the animations that we did for our earlier clips", "I want to keep it
consistent so that we can build a consistent brand"). He writes on paper and tears, folds or flips it while he talks, and the same paper moves by itself in our stop motion. The plan and day
one piece by piece are in `marketing/filming.md`. He approved it the same evening, after a mockup with a paper person in his place ("I like this idea"). Slides on a laptop he holds up stay for videos about reading a real screen.

**D272. Carousels are 1080 by 1350, and nothing the wrong size can be finished** (Angad, 2026-12-26: "make sure the resolution is never a problem moving forward"). They were 1080 by 1440,
which Instagram cut. 1350 is the tallest size Instagram, Facebook and TikTok all show whole. `dashboard.py made` now measures the slides or the video first and refuses the wrong size.
Facebook also crops the first slide to 900 wide when it lays several out together, so that slide's words sit further in. Post carousels to Facebook and Instagram together from
Meta Business Suite, which shows both before anything goes up. A song can only go on in the phone app, while making the post.

**D273. His own videos are him talking, with real footage over it** (Angad, 2026-12-26: "I feel like I do a decent job of just like talking on camera", "go for like more of a like less animated style",
"add more b-roll pictures or videos", "just don't make it AI Generated"). Changes D271: no stop motion and no moving graphics in videos with his face. Plain white captions, hard cuts, and stock
video or real photos every few seconds. Paper in his hands is welcome and never needed. Every take keeps its whole last word, because the first cut of day one clipped some of them ("I dont
finish my word"), and nothing gets denoised, zoomed far or squeezed ("this video has been compressed down"). The stock footage never goes in this public repo, and who made each clip is written
down next to it on his Mac. The AI videos stay cut paper. Day two goes up at 7 pm and "What's the catch?" at 4 pm on December 26; no post moves to another day ("dont move any posts").
The five carousels after December 26's got made the same night, at his word, so the hold from D256 is over.

**D274. The app site counts visits with Vercel Web Analytics** (Angad, 2026-12-26). It was left out before only because it had to be turned on in Vercel's dashboard, which he has now done.
`site/build.mjs` puts the script on every page through `<!--HEAD-->`, and the privacy policy says so (dated December 26). Partner links still keep their own count. The unsubscribe page
removes the code in its link before analytics sees the address, because that code can unsubscribe someone. The app carries the same policy, so its next version asks signed-in people to accept again.

**D275. Website numbers on the dashboard, and five tabs** (Angad, 2026-12-26: "add a website analytics tab", for "impact metrics"; "there's a lot of tabs right now"). Analytics holds Social,
Website and Posts, and Claude holds Docs, Jobs and Songs. Website shows visitors, page views, countries and app accounts for both sites, with a button that copies them. It's read once a
day, which is Claude's pick, because the timer already runs then and visits are few. The dashboard needs its own Vercel token, made by Angad. App accounts stay a hand count for now, because counting them
from outside needs a new door into the database. Repeat visitors on another day count again, and the page says so.

**D276. The song list is songs people know** (Angad, 2026-12-26: "I want to use songs that are like actually trending. Some of these like I've never heard of"). Changes D265's list: 35 songs from the Hot 100, Spotify's US
chart and three Reels lists, no unknown instrumentals. This runs into D245: Instagram's help page says its library is for "personal, non-commercial use" and that some business accounts can't open it. He
hasn't decided what to do about that yet, so no carousel gets one of these until he does.

**D277. One page with every impact number, for applications** (Angad, 2026-12-26: "literally just one page", "that I could potentially use on like scholarship applications or like college applications").
Analytics opens on Overall: price checks published, countries, views and visitors, then what was built, who it reached, and three texts to copy (one fits a 150-character activities list). Every number is
counted, dated and true, because an application can be checked. It gives no number of app users: our own events show 27 phones and 80 comparisons since October 23, but 12 of those phones first appeared on
December 25 and 26, while new versions were in store review, 3 iPhones came before the App Store release, and Google Play counts 1 new Android user through December 25. Real numbers come from the stores. Social and Website open with one plain sentence, show the top five of everything, and fold the rest away.

**D278. Uploads run in parallel, one agent per platform** (Angad, 2026-12-26: "I want you to have multiple agents clicking on my computer when you need to upload something, and it just needs to be a lot
faster"). Meta Business Suite posts to Facebook and Instagram at once, and TikTok and YouTube each get their own Chrome tab. A big video goes up in 9.5 MB pieces that the page joins and checks, so nothing is
squeezed (`marketing/dashboard/README.md`). His OK on the dashboard still comes first: a video he asked to change isn't approved again until he has seen the new version. TikTok's web page can't add
angad.buildz, so day one went up there without him. Instagram can still add him afterwards, and YouTube needs him to open an invite link.

**D279. Downloads come from the stores themselves** (Angad, 2026-12-26: "I would like for you to add downloads as well"). Analytics has an App page with first downloads from the App Store and Google Play, read
once a day. Overall shows them only when both stores are connected, so one store never looks like the whole number. Each store gets a key that can only read reports, and Angad puts the key files in
himself. The page says downloads and never users.

**D280. Overall is a board of graphs, and Google Play needs no key** (Angad, 2026-12-26: "add more graphs", "a more dashboard-like feel"; yes to Google trusting the live dashboard). Four tiles, then graphs of price
checks, visitors, views, followers and downloads; the texts for applications moved to the bottom. Changes D279: Overall shows downloads as soon as one store is read, always with that store's name. Google Cloud
blocks key files in our project, so Google trusts exactly one thing, the live `remitbridge-posts` site, for ten minutes at a time and only to read reports. Instagram's key now renews when it's a day old
and weekly after that, because it stopped working once and had to be pasted again. The dashboard has the app's icon in the browser tab.

**D281. Likes, comments and 2x speed on RemitTok** (Angad, 2026-12-26: "Make it like TikTok, except for remittance"; in the app and on remitbridgelabs.org). Changes D246, which had no likes or comments. Hold a video to
play it at 2x, double tap to like, and write comments over the video. Watching and reading need no account; liking and commenting do, so one person is one like. **Every like and comment is a real person's**
(Angad, the same day: "dont make up like/comments please"): everything starts at zero, previews included. Claude's picks, for safety, because transfer scams start in comments and Apple and Google both require it for
anything people post: links, emails, handles and phone numbers are refused, two reports hide a comment until an admin looks, anyone can hide a person, and an admin can stop an account. Admins write as RemitBridge
Labs. The app and the website keep separate databases (CLAUDE.md), so **their likes and comments are separate too**.

**D282. No free ElevenLabs year yet, and no second account** (2026-12-26; Angad had said to try both). The nonprofit year goes through Goodstack, whose definition
for the United States is tax exempt under 501(c)(3). RemitBridge Labs is a Washington nonprofit corporation without that, a rejection counts toward three tries a
year, so the form wasn't sent. Apply once the IRS approves it. His dad's account stays out of it: ElevenLabs' use policy forbids using another person's account and
making extra accounts to stretch free plans, and D244 already ruled that out. The free credits come back on January 24, and cover all but about 16 of the 65 videos still without a voice (January 19 to 23, a week in late February, the last days of March).

**D283. The voice for the other 65 AI videos comes from ElevenLabs' student offer** (Angad, 2026-12-26). It's three free months of the Creator plan, and he applied for it himself. It was still being checked that
night, with 272 free credits left. Drawing the videos before the voice is ready, on placeholder timing, was turned down the same evening: "its better if you work with the voices actually". So nothing past January 18
gets made until the real voice is recorded.

**D284. The app looks like the two websites: clean and classy** (Angad, 2026-12-26: "a much more classy UI, something like remitbridgelabs.org or the app website", with the navigation unchanged). **He said yes
the same day** ("perfect way better, upload to both google play and app store for an update"). Replaces the look of D47, D109 and D112: the solid green header, the chunky edges that sink when pressed and the green left edges are gone. Instead there's mint light
fading into white, larger and lighter headings, white cards with soft shadows, round lit-green buttons, and the top price on Compare in deep green. Screens, order, words and features are the same. The colors come from the
website's own list, and dark mode follows. White text on green measures at least 4.5 to 1.

**D285. On TikTok, videos with his face go up from angad.buildz** (Angad, by voice, 2026-12-26: "for the face videos, I want you to upload them through" angad.buildz, then add RemitBridge "as a collaborator, I feel like that could work better"). Changes D234 for TikTok only.
Everything without his face still goes up from remitbridgelabs, and Instagram, YouTube and Facebook stay as they were. He wants it in Chrome, not Claude's built-in browser. TikTok's website can't switch accounts, so angad.buildz gets its own Chrome profile and remitbridgelabs stays in his usual one. TikTok's website has no collaborator button, only its phone app does,
and not for everybody. So a video Claude uploads names @remitbridgelabs in the caption, and a real collaborator needs him to post it from his phone. The dashboard's TikTok numbers come from remitbridgelabs, so views on angad.buildz have to be read by hand.

**D286. Every script overexplains, starting with the first sentence** (Angad, 2026-12-27: the finished AI videos "underexplain, esp in the hook", clarity is "ABSOLUTELY NEEDED"). The first sentence tells an immigrant that it's about sending money home, or that it's a scam, and nothing is called "it" or "less" without saying what.
Changes the "start in the middle of the story" rule in `marketing/dilemmas/scripts.md`, and rule 0 in `marketing/hooks.md` now comes before the rest. It covers the 7 finished videos he hadn't approved (January 9, 10, 12, 13, 14, 16 and 17), whose scripts are written again, and the openings of the 65 after January 18. None of it is recorded or drawn yet. "Anything that has already been approved doesnt fall in this bucket" (Angad, the same day), so the approved ones keep their words and go up as they are.
On TikTok he wants RemitBridge as a full collaborator on every video with his face, never a caption tag (changes the fallback in D285). angad.buildz's upload page on the web has no such setting, checked with a test clip that was thrown away.

**D289. A mistyped email is questioned, and the code is easy to copy** (Angad, 2026-12-27: his dad "never got the one-time code"; "make the code delivery UI better", "let people copy directly from the email"). Resend's log showed why: the address ended in `gmail.con`, so the code bounced, while the app said "Sent". Sending itself worked, and three codes in four minutes went through, so the live hourly limit isn't the 2 in `supabase/config.toml`.
Now the app asks "Did you mean ...@gmail.com?" about likely slips (`mobile/src/lib/email-typo.ts`), and people can still keep what they typed. The code screen has six boxes, a Paste code button (`expo-clipboard`), a Change link beside the address and a line about spam. An email can't run a Copy button, so the code stands alone in it, one tap selects it where the mail app allows, and it's in the subject line too. The live hourly limit is 25 emails (seen in Supabase, 2026-12-27). The email says "paste it in the app", without naming the button, because older versions don't have it.

**D288. Guest sessions are counted** (Angad, 2026-12-27: "also count guest sessions, where people use the app without signing up"). Admin metrics gets Guest sessions (app opens on an install that had never signed in at that point) and Guest installs. Nothing new is collected, so it counts back to the first event, and the store privacy answers don't change. Someone who signs up later keeps their earlier guest sessions, and signing out doesn't make someone a guest again.

**D287. Every carousel through March 24 gets made first** (Angad, 2026-12-27: "focus on making all the carousals for the next 3 months"). He asked to drop December 28's long video for a fintech news carousel, then took it back the same night: "ignore everything i said before i just realized this is a long form". So the long video and its five clips stay on the calendar, and he'll want its script changed later, because he wants to do long ones differently. The news carousel is made and kept (`news-western-union` in `marketing/stills/posts/news.mjs`) without a day.
A carousel now goes to the dashboard as two pictures, the first slide and one long strip with every slide, because ten pictures each would run past what Vercel stores for free.

**D290. The live dashboard holds links, never videos, and moved to Upstash** (Angad, 2026-12-27: "just give me links instead of uploading the full videos"). The videos used up Vercel Blob's free allowance and Vercel suspended the store until about January 26, which took the dashboard down with it. A posted video now links to where it's posted, and one that isn't posted yet links to Google Drive.
What it still has to remember (his approvals, notes, script edits and the numbers) sits in a free Upstash Redis database connected to the Vercel project (`marketing/dashboard/store.py`), on the free plan with automatic upgrades off. Supabase was left alone because it runs the live app, and a new table there would have needed Angad at his computer. The platform keys stayed in the suspended store, so each platform has to be connected again.

**D291. Angad approves an AI video's script before it's recorded** (Angad, 2026-12-27: "I have to approve the script, and only then do you build it", so "there's only 1 take"). It starts with the February 26 script; everything through February 25 already has its voice and goes on as it was. `dashboard.py voice <id>` refuses to give out the words until he has approved them, and each approved script is recorded once.

**D292. The dashboard reads its numbers every 6 hours** (Angad, 2026-12-27: "refresh all numbers every 6 hours automatically"). It was once a day. Vercel's free plan runs a timer once a day at most, so there are four, at about 5 and 11, morning and night, Pacific. A platform is only read once it's connected.

**D293. TikTok was asked for the collaborator feature** (Angad, 2026-12-27, after a creator's video on how to get it). A support ticket went in from angad.buildz with a picture of a collaborator list, asking to post with @remitbridgelabs. TikTok doesn't publish who can have it, so it may say no. Until it answers, D285 stands.

**D294. Eight AI scripts use the "In this town" trend** (Angad, 2026-12-27: "I want you to make some of the scripts have that style"). March 3, 7, 9, 11, 16, 17, 18 and 20 keep their titles, dates and facts, and are now set in a town with one strange money rule, with the same girl, Mina, in each. They were picked because nothing after February 25 is recorded yet, so it cost no voice credits. They wait for his OK like every script from February 26 on. The research is in part 15 of `marketing/hooks.md`.

**D295. AI scripts from February 26 on are for a wider audience** (Angad, 2026-12-27: "make them applicable to a broader audience even outside remittance senders"). All 27 now open on something anyone knows, such as owing a friend money, a brother studying abroad or a mom on a video call, and get to sending money to another country from there. The slow, overexplained style, the facts and the titles stay. This changes the rule that a first line has to be about sending money home. Videos already made keep their words.

**D296. Videos of Angad talking get sound effects** (Angad, 2026-12-27: "add sound effects for build up and more"). `marketing/my-videos/effects.py` adds them after the edit: a swish when footage or a photo comes in, a pop for small pictures, a tick for big words, and one build-up a video that lands on the main moment. The sounds are made in code, so there is no license to worry about. They sit under his voice, and he approves the version with the sounds.

**D297. We make our own instrumentals** (Angad, 2026-12-27: "just make instrumentals then"). He first asked for downloads of popular songs under his talking videos. Turning a platform's own sound down to 0 gives no rights to a copy inside the file, so `marketing/my-videos/music.py` writes a quiet piano piece instead. It gets quieter while he talks. A trending sound can still be added inside each app, at volume 0.

**D298. Approved posts go through each platform's scheduler** (Angad, 2026-12-27). Only posts with his OK, at their usual times. The REMIT reply, the collaborator and the dashboard links are still done when each one goes live.

**D299. One REMIT message for every post** (Angad, 2026-12-27). It has the app and the lab's website, and nobody changes it post by post any more. Meta's tool sends one message for the whole account, and swapping it several times a day used up the plan. This replaces the one-link, post-by-post replies of D263 and D266.

**D300. Advice from a test of 3,098 Shorts** (Angad, 2026-12-27, who sent [the video](https://www.youtube.com/watch?v=mq-lTGn-ykM) and asked for every doc to follow it). The first frame has to make sense and look strange with the sound off, videos are as long as they need to be, and the look and the six kinds of AI video stay put. Every Sunday the middle of the last 20 posts on a platform is our normal, three times that is a hit, and the next five copy a hit. A kind with no hit after 20 to 30 posts gets a new idea. Posts don't move for a better hour. It's one creator's study of cartoon Shorts on YouTube, so it's a hint elsewhere. YouTube titles still have no hashtags (D268). Details: `marketing/hooks.md`, part 16.

**D301. No music under his videos unless he asks** (default, 2026-12-27). Angad had it taken out of day four ("get rid of music") after hearing it. The sound effects stay (D296).

**D302. 1.2.1 fixes two RemitTok videos playing at once, iPhone only** (Angad, 2026-12-27: "please fix and resumbit"). 1.2.0 set the 2x speed on every loaded video, and on an iPhone setting a speed also starts the video, so the hidden ones next to it played too. Now only the video on screen is given a speed. Android's player doesn't do this, so 1.2.0 stays in Google's review as it is. A test now copies how the iPhone behaves; the old one never loaded more than one video.

**D303. The fourth post of the day is about software and making apps** (Angad, 2026-12-27: "they have a much bigger niche"). It replaces the weekly long money video, its clips and the Sunday videos from December 28. He films them, they go up from angad.buildz, and RemitBridge is added as a collaborator. The 87 ideas, the research and the first two weeks of scripts are in `marketing/calendar/software.md`. The old scripts are kept in `marketing/calendar/long.md` and a Google Doc. Defaults I picked: not on Facebook, because angad.buildz isn't there and the Page can't lead back to him; not in RemitTok, which is about sending money; no REMIT line, because that message only works on RemitBridge's own account; and no script said how the code gets written until he decided (D306).

**D304. YouTube titles end in two hashtags** (Angad, 2026-12-27: "add hashtags on youtube honestly"). This changes D268, which had none. The rest of D268 stays: one short line, no period, no link, no description.

**D305. Landen Levine's songs on his videos, turned down low** (Angad, 2026-12-27). This replaces D301. Out of 82 of Landen's TikToks, only 8 have a song TikTok could name, and those are in `marketing/sounds.md`. A song gets added with each app's own music button and never goes inside our video file (D297). On his own videos that means his phone, for TikTok, Instagram and YouTube.

**D306. The software videos copy ones that already went viral, and he says he builds with AI** (Angad, 2026-12-28: "literally just find the most viral videos and ill just copy them with my own flare", and "Say I use AI"). The first two weeks each follow one TikTok, from 202,000 to 6.3 million views, with the link and how it goes on the dashboard. The order, length and kind of opening stay the same. The words and facts are his own, because theirs aren't true about him (what an app earned, for one), and an exact copy of somebody's words can be reported or pushed down. The scripts I'd already written moved to January 11 through February 7.

**D307. RemitBridge's Instagram is a creator profile, and his talking videos use his own angad.buildz song** (Angad, 2026-12-28: "switch to creator mode", and "do the one i used on my angad buildz account"). As a business account it only offered royalty-free songs. After the switch the full library showed up, and the posts already scheduled in Meta were still there. The song is "GONE, GONE / THANK YOU" by Tyler, The Creator, at a volume of 8, and Instagram stops it at 90 seconds. YouTube's app only takes a song on videos of 60 seconds or less, so longer ones go up there without one. It takes the place of "Fallen Down" from D305, which he said didn't fit the video. Songs go on in the phone app, which Claude reaches through iPhone Mirroring now that he has an iPhone. The way it's done is in `marketing/sounds.md`. Meta's terms describe the song library as being for personal use, so this can be switched back if a post ever gets muted.

**D308. Trial reels are on the dashboard as their own kind** (Angad, 2026-12-28: he wants their views there for his metrics). Each has its own entry and link. They stay out of the best-time findings, because only people who don't follow us see them, and out of RemitTok, because they repeat videos already in it.

**D309. Every post goes up from RemitBridge, with angad.buildz as the collaborator** (Angad, 2026-12-28: "all of these posts, honestly, even the ones that are more about app development, should go on RemitBridge, not my personal account"). Changes D303 for the software videos and D285 for TikTok. He still posts the TikTok ones with his face himself, because only the phone app can add a collaborator. The REMIT reply now works on the software videos, so their captions ask for it, and they go on the Facebook Page like his other videos, without his account named there. They stay out of RemitTok. Their scripts keep their own endings.

**D310. The first software video goes up from RemitBridge after all** (Angad, 2026-12-28). For a few minutes he wanted this one on angad.buildz with RemitBridge tagged, then said "I still want you to post on RemitBridge." So D309 holds with no exceptions. A post can still be moved with an `account` on it in `marketing/dashboard/posts.json`; none has one now.

**D311. GONE, GONE / THANK YOU starts at 4:37, as an instrumental** (Angad, 2026-12-28: "you're not using the right part of the song", then "4 minutes 37 seconds" and "find an instrumental and use that"). He looked for a song that makes people curious and came back to this one. The time is from the full 6:18 song. It still gets added inside each app, never in the video file (D297).

**D312. ChatGPT edits and Claude Duet posts for now** (Angad, 2026-12-28). Claude Code was at 98% of its weekly limit, which resets January 2. Each has its own page in `docs/handoffs/`. The next three trial reels come from day one, day three and day four, the first two because they have the most views on Instagram.

**D313. The screen behind a price card is a picture of the price, with a link to the provider** (Rahul, 2026-12-29: "Don't show when the price was checked and how it was checked. Don't include the estimated part. reduce the amount of text and make it more easily understandable through visuals"). It shows what arrives, a button to the provider's own website, a thick bar of where the money goes, the cost against the UN's 3% goal, and four short facts. This replaces PRD 14.3 rule 3 and 14.7 on that screen, and D211's "labelled as Wise's" in the app. The address comes from the `providers` table, so a new provider's link needs no app update, and it is never an affiliate link. Defaults Claude picked: the recent-prices chart and the "Is this rate fair?" row went too, because the chart plotted check dates at the checked amount rather than the one typed; "This price looks wrong" and "What this does not tell you" stayed; the Compare cards still say "Estimated from the $500 check", which the terms promise; and the terms, the site's FAQ and the store review notes no longer say a tap shows the source and check time. The terms keep their date, since nobody's rights changed, so nobody is asked to agree again.

**D314. Wise's API before hand checks, and every provider at every amount** (Angad, 2026-12-29: "if you enter an amount
that's bigger than $500, only one of the providers shows up", then "Rather than relying on hand measurements, the WISE API
should be used for as many paths as possible"). Hand prices exist only at about $200 and $500, so from $1,000 up a route had
only what Wise's API gave it, and on India that was refused: Wise's live rate and the once-a-day references were 0.58% apart
on December 28, over the 0.5% limit of D211. Changes D43, D166 and D211. Defaults picked by Claude:
- **The live rate in Wise's answer is the mid-market rate for prices from that answer**, as long as Frankfurter or
  open.er-api is within 1.5% of it. This isn't the 1.5% that D166 turned down: that would have measured prices against an
  old rate, and this measures them against the rate they were worked out from. Nigeria, 5.8% apart, is still held.
  Where Wise has no price of its own, the rate is worked back from its estimates (rate / (1 - markup)).
- **Estimates are saved about twice a day per route**, not once. A bank's markup may be up to 10 days old, because Wise reads
  those about weekly but prices them from the live rate each time (Chase and Wells Fargo). Everyone else keeps 48 hours. The
  saved time is when Wise worked the price out; when it read the markup is in the archived answer.
- **Any provider in Wise's answers is added by itself**, joined by name to one we already have. New ones must name the
  sending country. This includes Instarem if Wise lists it: no request goes to Instarem.
- **Compare hides a hand price while Wise has one** for the same provider and amount (migration
  `20261229000000_wise_before_hand_prices`). Hand prices remain for what Wise doesn't list.
- **A provider with no price at an amount is listed from its nearest one**, below first, through the one formula and labelled
  as an estimate, in the app, WhatsApp and Remmy alike (`mobile/src/lib/pick-quotes.ts`). The known cost: a fee that changes
  with the amount is off until that amount is priced. First-transfer offers are never carried over.
- **For more routes:** rates are keyed by currency pair, countries sharing a currency share one request, a route can ask for
  fewer amounts or a slower refresh (`RouteConfig`), and a run stops at 300 requests, longest wait first.
Live test on four routes that evening: India went from Wise alone to 8 providers at $1,000 and $2,000, Mexico to 7, Pakistan to 6.

**D315. 109 more routes: every US one we can price, and ten other sending countries** (Angad, 2026-12-29: "add more routes.
start with all USA routes and add other commonly remitted from countries as well"). 123 pairs were asked of Wise's API that day
(`engine/scripts/probe_wise_routes.py`), one request each. Extends D158; D190 still decides what shows. Defaults picked by Claude:
- **From the US:** 45 more countries, 71 in all: everywhere Wise answered with its own price and the rate could be checked. Left
  out: Senegal and Ivory Coast (Wise has no price of its own), Jordan (no answer) and Botswana (the rate sources are 3.7% apart).
- **From elsewhere, 64 routes:** Canada 13, the UK 13, Australia 9, Germany 8, Singapore 7, Spain 5, Italy 4, New Zealand 3,
  France 1, Hong Kong 1. The UK and Canada start with their largest destinations (Migration Observatory, Statistics Canada);
  the rest of the picks are Claude's judgment. A route needed at least two providers, or there is nothing to compare.
- **Not added: the UAE and Japan** (Wise was the only provider on every route asked), **Saudi Arabia and South Korea** (Wise
  doesn't price sending from there).
- **Lighter than the first 26:** checked at 500 and 2,000 once a day, about 200 requests to Wise in all. 500 is what
  Compare opens on. `checkedAmountFor` takes the route, so estimates and rate alerts use an amount that is really checked.
- **Banks abroad come with it:** Barclays, HSBC, Lloyds, ANZ, RBC, Deutsche Bank and others, 34 in all, as Wise estimates (D211).
- **Receipts:** a receipt names currencies, not countries, so one in euros isn't matched to a route: prices can differ by country.
- **`available_routes`,** a view with one row per route and method, replaces reading every price: the API stops at 1,000 rows.
- **The code can arrive before the migration:** the engine leaves out routes the database doesn't know, and says so.
Live test on 12 of the new routes that day: every one had prices, from 3 providers (Canada to Jamaica) to 14 (the UK to Poland).

**D316. Rate alerts start only from a price they can fire on** (Rahul, 2026-12-29: "do everything that doesnt require claude
in chrome", from the list of bugs found that day). Compare lists more than an alert counts: hand prices of any age (D201) and,
since D314, providers worked out from another amount. The alert screen took the best of those, so a target could sit above
anything `due_rate_alerts()` would ever see. For $500 it could even start from a provider's $2,000 figure. Defaults picked by Claude:
- **An alert starts from a price the engine checked itself, at exactly that amount, in the last 48 hours** (`alertStart` in
  `mobile/src/lib/rate-alerts.ts`). The sender still wants one under 24 hours old, and the next check brings it.
- **No such price, no alert:** "Tell me when it's better" is hidden, for example on cash pickup, which only has hand prices.
- **The screen says "Best in our latest check"**, not "Today's best", because Compare may list a higher hand price above it.
- **Not done:** letting old hand prices or estimates set off an alert. "Now gives" would not be true.
- **Notifications use the app's own country names, currencies and money format** (`.github/scripts/rate-alert-text.mjs`), so a
  new route needs nothing there. Before D315 only four countries had a name and the rest showed a currency code.

**D317. The Apple ads are on the dashboard, read by a key that can't change them** (Rahul, 2026-12-29: "hook this up to the
analytics dashboard that we developed as well"). They sit under Analytics, App, below the store downloads: times shown, taps, downloads,
spending, and what a download cost. Defaults picked by Claude:
- **Apple's new Ads Platform API**, because the older one stops on January 26, 2027.
- **The dashboard makes the key**, so the secret half never touches a chat, a file or a person's computer. Its user is read-only.
- **Downloads after a tap only**, and never added to the App Store total, which already has the same people in it.
Later that day Rahul skipped connecting it, because it needs a second Apple Account ("if all of that setup is needed, then skip it"). Claude
checks the ads by hand each day instead. The code stays, as one line under Connections, and nothing asks for it.

**D318. Three indexes, so the price list can't run out of time** (picked by Claude, turned on with Rahul's yes, 2026-12-29). After the first run with 135
routes, one public read of `compare_quotes` hit the 3 seconds a signed-out reader is allowed. It usually takes 0.2, but it touched about
174,000 blocks, and prices are never deleted, so it would keep growing. `20261229030000_faster_price_reads.sql` adds indexes only: on a
local copy the size of the live table it returned the same rows from 5,900 blocks instead of 184,000, and in 21 ms instead of 146.
- **Not done:** deleting old prices (every number must trace back), or a longer time limit, which would hide the problem.

**D319. The next store version is 1.3.0, for iPhone and Android together** (Rahul, 2026-12-29: "for app update, yeah, you can go ahead and do that", said about building overnight and sending it to both stores). It carries D313 to D316 and the decimal comma. Defaults picked by Claude:
- **1.3.0 rather than 1.2.2**, because it adds routes and a new screen, not only fixes.
- **The store text says "more than 50 countries" from the US.** The app has 71, but it shows a country only once it has a price (D190), and 17 of the new routes were still waiting for their first check.
- **The pictures stay**: they show Compare, which looks the same.
- **Nobody has tried this version on a phone yet.** It has only been seen in web renders and tests.

**D320. The app's site tells search engines and AI assistants what the app is** (Rahul, 2026-12-29: "Figure out how RemitBridgelabs.org can also be incoprorated more in AI answers, and how more and more AI chatbots can continue to scrape our websites"). remitbridgelabs.org has done this since 2026-12-24; this brings app.remitbridgelabs.org level. Defaults picked by Claude:
- **The home page's title and description say what the app does.** The title was only "RemitBridge", so nothing told a search that it compares remittance apps.
- **A new page, `/how-it-works`:** how prices are ranked, where they come from and what they can't tell you, in plain words with a made-up example. Linked from the footer, the home page's questions and Support.
- **Structured data on every page** (`site/search.mjs`): the app, its publisher and the questions a page answers. No ratings or user numbers. The lab's site uses the same ID for the organization, so both read as one publisher.
- **Every page is in the sitemap by itself** unless it says `noindex`, so `PUBLIC_PATHS` is gone. The build stops when two pages share a title or description.
- **`robots.txt` names the AI crawlers and lets them in, and there is an `llms.txt`.** Google says it ignores `llms.txt`. It costs nothing and other assistants may read it.
- **Bing hears about new pages once a day** through IndexNow (`.github/workflows/indexnow.yml`), for both sites.
- **"26 countries" became "more than 20 countries"**, the store listing's words, because the count changes as routes get prices (D315).
- **Not promised:** being named in an AI answer. Google says there is no special trick beyond good pages it can read, and mentions on other sites matter too.

**D321. A promotional blog on the app's site, with honest comparison pages** (Rahul, 2026-12-29: "separate these blog posts from the ones that are on RemitBridge Labs", "If they're more promotional, keep them on the RemitBridge App. Don't post informational blog posts to be honest; not yet", and "Write honest comparison pages"). It is at app.remitbridgelabs.org/blog. The research blog stays on the lab's site. Defaults picked by Claude:
- **No company's price is on it for now.** Wise's written yes was about the app, its figures for other companies are its estimates, and Remitly, Xoom, Ria and Xe bar showing their content elsewhere. The comparison pages that need prices are written and kept out of this public repo, as a private preview for Rahul. The public ones compare how the companies work, from their own pages and filings, each linked.
- **A comparison says when the other one is better**, says who wrote it, and ends with "What this does not tell you". Monito's page says plainly that it covers more companies and countries.
- **Posts are written in `marketing/blog/posts/`**, and `make.mjs` turns them into whole pages in `site/blog/`, because most AI crawlers run no script. A held post takes its prices from a file and lists the claims it makes, so it can't be published with a sentence that is no longer true. A price within 0.1% of another has no winner.
- **The WhatsApp number is in the post about the bot.** It was already public, in the picture on the home page.
- Rate alerts aren't promoted until the version that fixes them is out (D316).

**D322. People can sign up for the newsletter on the website** (Rahul, 2026-12-29: "Setup a RemitBridge Newsletter through resend too", "and obviously add it to the website"). It's the same newsletter as the app's switch (D169), with the same composer, sender and unsubscribe link. Defaults picked by Claude:
- **Confirmed by email first.** The app knows an address is yours because you signed in with it; a web form doesn't. An address waits in `newsletter_signups` until its owner presses a button behind an emailed link, and only then joins the list. Unconfirmed ones are deleted after 7 days. Nobody was added to the list for it.
- **One person, one issue.** An address that belongs to an account turns on that account's newsletter, and the app's switch shows and stops a website sign-up made with the same address.
- **The form gives the same answer** for a new address and one already on the list, so it can't be used to look people up.
- **Limits:** 5 sign-ups an hour from one network address, 3 emails a day to one person, 40 a day in all, because Resend's free plan sends 100 a day and sign-in codes share it. The same plan means an issue to more than about 100 people needs a paid one.
- **Our own list, not Resend's Audiences**, so addresses stay in one database and the app's rules for deleting them hold.
- **The form goes live only after its SQL and functions do.** Until then it waits on the branch `claude/project-thread-s8yeiu`.

**D323. Compare stays on the route it was opened on** (Rahul, 2026-12-31: "Continue working on whatever you can"; the bug came from the code review of December 29). Compare offers only routes with prices (D190), from a list the phone keeps from its last launch. An alert goes out when a route's prices come back, so that list could still miss the route, and the tap then opened another country's prices without saying so. Defaults picked by Claude:
- **The route Compare is opened on is always offered**, from a rate alert, a saved comparison or anywhere else. If it really has no prices, the screen says so instead of showing another country.
- **Everything else still follows D190**: the pickers add no other route without prices.

**D324. The blog names its writer and has its own look** (the name stands; the look was replaced the same day by D328) (Rahul, 2026-12-31: "Add my name to the blog posts and make them more likely cluely's website in ui")

- **Name:** every post says Angad Kochar, the name the lab's site already uses, on the page and in what search engines read. A round "AK" stands where a photo could go.
- **Look, taken from Cluely's blog:** a faded glass tile of our logo over the title, one large dark post first, a search box with filters, then a timeline of posts with a tile, the name and the date. Posts sit on a misty tint with a wide picture, a dark "get the app" card and a contents list beside the text. Ours keeps the app's green, our logo and our words. Only `/blog` changed; the rest of the site looks as before. A first version, made before we could open Cluely's site, had serif titles and a painted sky; it was live for under an hour.
- **Pictures are drawn, not bought:** `marketing/blog/covers.mjs` draws a landscape with the bridge from our logo and puts our own screens or plain words in front. Company names are plain text, never logos. Shared links show the post's own picture.
- **Font:** Geist, under the SIL Open Font License and served from our own site, like the others.

**D325. A 20-second Product Hunt video, as a draft** (2026-12-31, picked by Claude while Rahul was away: "Continue working on whatever you can"). From the to-do list made out of the reels. It opens on a made-up receipt instead of a real company's price, because Wise's permission doesn't cover pages outside the app yet, and it uses the market rate from Frankfurter so anyone can check it. The look is the store pictures' (D217). Not posted anywhere. Source and steps: `marketing/launch-video/README.md`.

**D326. The app has what Monito's has, except what we can't check or can't get** (Rahul, 2026-12-31: "Goal is to make the app better than monito so look for every single feature that they have that we don't. We need to add everything"). Read from Monito's site, its app page and its App Store listing that day. Defaults picked by Claude:
- **Built:** a currency converter, company pages, "I use this company", a bank details check, three more kinds of alert, arrival times on price cards, a week view in rate history, and a button that switches two currencies.
- **No score out of ten.** Monito rates each company. Ours says how often a company pays the most and how far behind the top price it is, at $500 by bank account, from the prices Compare already shows. A score would be a number we can't verify.
- **Licenses are looked up, not claimed.** Each company page links to the official register of the country the money is sent from, and never says a company is licensed.
- **"I use this company" stays on the phone.** It changes one line in Compare and never the order.
- **Bank numbers never leave the phone** and aren't saved. The app says "No typo found", never that an account is right or whose it is.
- **A different company has to pay at least 0.25% more** before that alert goes out, so two near-equal companies don't send one every day. A company whose check was missed keeps its place for two days.
- **No filter by speed.** Wise's API gave a delivery time only for Wise itself on the nine routes tried, so a filter would hide everybody else.
- **No switch button in Compare.** No route has prices in both directions yet.
- **Left out because they need a partner, money, a legal decision or people:** card, cash and wallet prices, more companies than Wise covers, exclusive promo codes, user reviews, eSIMs, airtime, bank and card comparisons, more languages, a web version. The full list is in the project's comparison document.

**D327. Every route Wise prices** (Rahul, 2026-12-31: "Add as many routes as the WISE API lets us"). 2,156 new routes as tier 4, so 2,291 in all: 42 countries to send from and 119 to send to. Reopens the UAE and Japan as senders, left out in D315. Defaults picked by Claude:
- **What was asked.** One request each on 2026-12-31 for 92 currencies the app didn't have. Kept: every one with Wise's own price whose rate is within 1.5% of a daily source. The first price runs decide the rest: a route shows only once it has a checked price.
- **Left out:** Turkey, China and Israel as senders (Wise answers, but we couldn't confirm people there can send with it); Saudi Arabia, South Korea, India and 13 others as senders, and 25 currencies to send to, because Wise gives no price; Botswana, where the rate is 1.6% to 4.3% off both daily sources; more Nigeria routes, for the reason in D315.
- **One company.** Many of the new routes have only Wise. Compare says "Only Wise has a checked price here, so there's nothing to compare it with yet" and drops the "RemitBridge choice" label. WhatsApp and Remmy say the same.
- **The other euro countries need a company to name them.** OFX taking euros doesn't mean it takes them from Malta.
- **Amounts fit the currency** (50,000 yen, 200,000 forints, 5,000 pesos), because 500 yen is about 3 dollars. The most Compare works out is 100 times that.
- **Asking Wise.** Countries sharing a currency share one request, so this is about 980 requests once a day, plus 130 in each run. Still one at a time and 5 seconds apart. The limit goes from 300 to 600 a run (about an hour). The busiest 26 routes always go first, then the 109 from D315, so the new ones never make those older.
- **Storage.** One archived answer serves every route it priced. Tier 4 prices are deleted after 16 days, which covers the two-week rate alerts (D326); Wise's answers stay, so a past price can still be worked out. The free database has 500 MB.
- **Old app versions.** Android 1.2.0 reads only the first 10,000 prices to learn which countries to show, so `compare_quotes` lists the main routes first.
- **Pickers are in alphabetical order**, and the route board lists only the main routes and what people asked for.
- **Euro receipts lose their price match**, since a receipt names a currency and not a country (the rule in D315).

**D328. The blog looks like the rest of the site, with a different 3D cover on every post** (Rahul, 2026-12-31: "The blog looks awful still; doesn't fit the green background of the rest of the site, moves the header for no reason and each one just has the same image. Make everything look extremely premium"). Replaces the look in D324; the byline stays.

- **Page:** the header, the green light behind it, the type and the footer come from `styles.css`, and `blog.css` may not touch them. The header measures the same on `/`, `/about` and `/blog`, on a computer and a phone. The front page has one big post, then two shelves of large covers; a post has the site's contents list and the home page's own ending. Gone with the old look: Geist, the search box, the filters and `blog.js`. Eighteen posts fit on one page without a search.
- **Covers:** 18 scenes modeled in code and rendered in Blender, in the style of the house in the trailer, each with its own subject, layout, light and main color (a night street, a sea bed, a meadow, a cinema, six doors, the globe). Before this, every post had the same bridge with small changes. Company names are plain letters, never logos; no company's price; and neither side of a comparison looks like the winner.

**D329. Every video Rahul is in moves two days later** (Rahul, 2026-12-31: "update the dashboard accordingly too, pushing back all IRL ideas 2 days"). He hadn't filmed anything since December 28. All 86 talking videos and 86 software videos that weren't up yet move, in the same order, so the last ones go up March 25 and 26. AI videos and carousels keep their days, because they're already made and scheduled. Defaults picked by Claude:
- **Four stay on their day** because their words name it: Tết (February 5), Eid (March 5), Holi (March 19) and Easter (March 23). The videos around them move three days instead of two.
- **Filming starts again December 31**, one session a day through January 5, the same sessions as before.
- **December 29 and 30 have two posts**, and a blog post's carousel now goes up two days before the video about it.
- The rule is `push_back` in `marketing/calendar/plan.py`. The moved posts took their new days as ids, captions and YouTube titles included. None had an edit or an approval on the dashboard, so nothing of his was left behind.

**D330. The next version is 1.4.0, built but not sent** (Rahul, 2026-12-31: "Find more needs and take action on them overnight... If something absolutely needs my approval, get everything ready but don't push it yet"). It has what was on `main` after 1.3.0: every route Wise prices (D327), the converter, company pages, "I use this company" and the bank details check (D326), and the alert and spinner fixes (D323). Defaults picked by Claude:

- **1.4.0, not 1.3.1**, because it adds screens and countries.
- **On Google Play, 1.4.0 (19) takes the place of 1.3.0 (18)**, which never got its file. Rahul drags in one file instead of two, and nobody on Android misses anything: 1.4.0 holds all of 1.3.0.
- **Neither store gets it for review without Rahul's yes.** He gave it the same day, on a card: "Send to both stores". Then: "lets go ahead and publish it on the app store", so the iPhone version went in the same hour with the pictures already there, and the new pictures wait for the next version.
- **Google Play gets Spanish (Latin America), Vietnamese and Hindi pages**, with the App Store's text. Before this it had English only.
- **The three new alerts stay hidden** until their SQL runs (D326). The build works either way, so it doesn't wait for that.
- **"More than 100 countries" and "more than 30"** in the store text are rounded well below what's set up (118 and 42), because a route shows only once it has a checked price. Counted in the live database at 14:06 UTC that day: 118 countries from the US, 42 to send from, and 2,283 of 2,291 routes with a price.
- **Store pictures in Spanish, Vietnamese and Hindi**, drawn from the app in each language. Before this those pages showed English pictures.

**D331. New AI videos are made to be watched first, not to teach** (Rahul, 2026-12-31: "make them more engaging than educational. Analyze the ones that went viral and base the posts scripts off that"). What the first six showed on December 31: "Did you eat?" had 1,071 views on YouTube and 475 on Instagram, "Dad says stop sending" 152 and 364, and the word and fee explainers 2 to 42 on YouTube. Six videos is a small sample. Defaults picked by Claude:
- **What the best one does:** opens on a line a parent really says, says who it's for, gets sillier with every line, ends on a feeling, and has no money lesson. New scripts follow that. The app shows up only in the ending.
- **Drawn first:** the "Things parents say" videos whose voices already exist (stories 38, 45, 52 and 59), before the explainers dated ahead of them.
- **The explainers aren't dropped.** Which ones give up their dates is Rahul's call.
- **Drawing in the cloud** is allowed at 12 light samples instead of 32, which is quicker. The one difference seen is that the soft shadow of something in the air looks a little stepped.

**D332. The provider button opens the provider's page for the route, not its homepage** (Rahul, 2026-12-31: "it shouldnt just be the company website it should be specific for that particular route"). Defaults picked by Claude:
- **Three steps:** the provider's page for this route (Remitly's US to India page), then its page for sending abroad, then the website in the `providers` table, so a button always goes somewhere real.
- **The addresses are in the app** (`mobile/src/lib/provider-pages.ts`), so no SQL is needed. The catch: fixing one takes an app build.
- **Found by web search and in the providers' own country lists, not by opening every page.** Each provider's address pattern was seen for real, and so were the countries listed for it, but not every pair of sending and receiving country. MoneyGram's countries go by its claim of a page for each of 200 and more. No affiliate or tracking codes.
- **Banks get one page**, their page for sending abroad, because they have none per country.
- **1.4.0 keeps the homepages.** It asks the database for one address per provider and never says which route, so no database change can fix it there.

**D333. The music in an AI video plays at one volume the whole way** (Rahul, 2026-12-31: "the actual video itself is perfect, just make the music a little louder and playing consistently. it doesnt have to play during the sad parts but it should be playing at a consistent volume for the rest"). It used to sit about 19 dB under the voice, dip under every word and stop between jokes. Defaults picked by Claude: one continuous tune per video, 14 dB under the voice with no dipping, quiet only in the one sad part, and the same level under the RemitBridge ending. Done for stories 38, 45, 52 and 59. Every new AI video uses it (`song()` in `marketing/dilemmas/music.py`). Videos already approved keep the sound they have.

**D334. One address for the app's site, and a plain answer about the name** (Rahul, 2026-12-31: "the remitbridge.org website beats ours which is really bad"). Several projects are called RemitBridge, and remitbridge.org is one: a one-page concept site with an address in Abuja and sample prices, not ours.
- **remitbridge-app-site.vercel.app redirects to app.remitbridgelabs.org.** It was a full second copy of the site, it turned up in search ahead of the real one, and this repo's public page on GitHub links to it.
- The home page says RemitBridge in its first sentence, and a new question says other projects use the name and which two websites are ours. That also helps someone who meets a fake one. It names no other site.
- The lab's site links to the app as "RemitBridge app" on every page, and its structured data says the lab is also called RemitBridge.
- Buying a RemitBridge domain is Rahul's call. Google says the words in an address earn no ranking bonus, and moving the site costs a few weeks of settling.

**D335. The four new "Things parents say" videos are approved, and two go up sooner** (Rahul, 2026-12-31: "videos are good, go ahead and schedule on all platforms you can and take care of business there"). Their yes came in the chat, so it counts without the button on the dashboard. Defaults picked by Claude:
- **"I saved the money you sent" goes up January 12 and "Don't tell your father" January 19,** because "Did you eat?" is the best AI video so far and the word videos do far worse. They trade days with "Exchange-rate markup" (now January 31) and "Amount received" (now February 7), which need a new OK, since a changed date asks again. "Did it arrive?" (February 14) and "When are you coming home?" (February 21) keep their days. The trade is `TRADED` in `marketing/calendar/plan.py`.
- **TikTok's upload page blocks files brought in from another site, and Claude leaves that block alone.** YouTube Studio allows it, so YouTube could be done from the cloud.

**D336. A page for each country people send to** (Rahul, 2026-12-29: "Build country pages on the RemitBridge website so people can find us on Google"). India, the Philippines and Mexico, from one template in `site/countries/`. Live since 2026-12-31, after Rahul saw the redesigned preview: "Perfect page looks good". Defaults picked by Claude:
- **One switch turns them all off again:** `LIVE` in `site/countries/index.mjs`. Off, a normal build writes no country page, picture or sitemap line.
- **No company's price on them.** The brief asked for what $200, $500 and $1,000 deliver with each company. Every current price comes from Wise's API, and Wise's yes covers the app only (D321). The template keeps one place for prices, `pricesSection()`, which sends people to the app for now.
- **What makes them worth a visit without prices:** what $200 cost in the World Bank's survey, split into the fee and the part hidden in the exchange rate; what the family needs for each way of receiving; and a box that compares two quotes a person types in, with the shared formula. Every fact has a source on the page.
- **Pictures:** a 3D scene of a home in each country, made like the blog's covers (D328). The app's screen in it is real down to the form; the price rows under it are blank.
- **No plain columns of text** (Rahul, 2026-12-31, about three columns between thin lines: "this is a very lazy UI style so make that better"). Each fact now gets a picture that shows it: a stopwatch, bills with the tax tied on, a magnifier on the account number, the trip on a globe, a hundred dots for a percentage. The small 3D things are in `marketing/blog/covers/country-things.py`; every number on their papers is a sample.
- **Store button taps** are counted as `store_tapped` in our events table, with a new random id each time. The privacy policy says so since 2026-12-31, and a test holds that. Its new date means signed-in people are asked to agree again, but only once they have an app build made after that day: the app carries its own copy.
- **Left out:** Directo a México, which Banco de México's site says has closed.

**D337. Answer "suggest an app to check rates from the US to India" on our own pages** (Rahul, 2026-12-31: "lets also focus on AEO", with an answer each from Claude and ChatGPT that left us out). Both answers drew on App Store pages and on Monito's page about the US to India. We had neither: no page on that question until the country pages went live that day, and our App Store page doesn't turn up in searches.
- **A post that compares five apps for this question**, ours included, saying which one is ours and what it's bad at. List pages are what assistants quote most. It names CompareRemit, Monito, RemitFinder and Xe, which the rule for store and directory listings doesn't cover.
- **Each country page answers "Is there an app to check exchange rates from the US to ...?"**, and the home page answers the same about any country. The words match how people ask, and the same text is on the page and in the structured data.
- **Every App Store link uses Apple's own address for the page** (`remitbridge-compare-transfers`). Ours used a shorter one that Apple doesn't list as the page's address.
- **The same page for Mexico and the Philippines, the same day.** Each has facts of its own: Mexico's has the government's own calculator (Profeco), the Philippines' says that we have no GCash or Maya prices. Both warn about two old apps that come up first in the App Store and that reviewers say stopped updating.
- Nothing is hidden for AI tools, and there are no made-up reviews. No company's price is shown.

**D338. A monthly price report on the app's site, with prices** (Rahul, 2026-12-31: "we can go ahead and publish the monthly price report on our website", with Wise's prices included, and "Publish it" after seeing the private preview). The first one is `/price-reports/december-2026`. It is the first public page with companies' prices; the blog and the country pages keep their rule (D321, D336). Defaults picked by Claude:
- **One night's prices, not a monthly average.** Only Wise was priced all month. The others start on December 23, so the report compares companies on December 31 and shows only Wise across the month.
- **What counts:** $500, bank account to bank account, at least three companies on a route, and amounts within 0.1% of each other count as a tie. The 21 euro countries count once, with Germany's prices.
- **Every company except Wise is labelled an estimate,** next to a line that says to check the final amount with the company. It never says or suggests that we tested them ourselves.
- **Left out:** OFX (its terms), hand-checked prices (their companies' terms), prices better than the mid-market rate, and Uganda, whose rate sources disagreed that day.

**D339. Ask for a rating a little sooner, and let people rate from Account** (2026-12-31, Claude's defaults after Rahul asked what's
next for App Store Optimization; changes D213). The phone's rating sheet now needs two results on two different days, not three, because with few
users three was rarely reached. It asks only after a result since the app was started: before, it could appear as the app opened, which
Apple's guide says to avoid. Account has a "Rate RemitBridge" row that opens our store page, not the sheet, because both stores say a button must
not open the sheet. Checked against both stores' rules: nobody is asked how they feel first, everyone sees the same row and the same
sheet, and nothing is offered for a rating. Still once per version and once in 120 days, and using the row counts as being asked.

**D340. Country pages go out in waves, and only for routes with something to say** (Rahul, 2026-12-31: "build pages for every single route we offer"). The second wave is Vietnam, the Dominican Republic, Colombia, Kenya, Pakistan and Bangladesh, with `/send-money` listing all nine. Defaults picked by Claude, after reading Google's spam policies (page dated 2026-11-23) that day:
- **Not all 2,291 at once.** Google names "pages targeted at specific regions or cities that funnel users to one page" as doorway pages, and "using generative AI tools ... to generate many pages without adding value" as scaled content abuse. It removes or lowers whole sites for them. This site is weeks old, has no links from others, and already has pages Google read and chose not to index.
- **A route gets a page when** it has current prices from at least three companies (Rahul's rule, 2026-12-29), a World Bank survey of its costs, and facts of its own with sources: how money arrives there, what the family needs, what goes wrong. Tests hold that no two countries share a card or an answer word for word.
- **How many qualify:** counted December 31 from Wise's comparison answers with the engine's own rules: 692 of the 2,291 routes have three companies or more, 73 of them from the US; 212 have two and 1,387 have one. Of the 692, 115 also have a survey, 22 of them from the US. Nine of those are live, Nigeria waits, and twelve are left: Brazil, China, Costa Rica, Egypt, Honduras, Indonesia, Jamaica, Nepal, Peru, South Africa, Thailand and Ukraine.
- **Waiting:** Guatemala has two companies with a current price. Nigeria's prices are held by the accuracy check (its rate sources disagree).
- **Next:** the other US routes that have a survey and three companies, once Google has indexed this wave; then US routes without a survey; then other sending countries. Routes with one or two companies stay off the site.
- **A list to browse.** `/send-money` shows what $200 cost to each country, fee and exchange rate apart, which no single page can. The footer names six countries and links to it, and each page links to three others.
- **Survey groups of one or two services are left out of the bars**, such as cash to Pakistan (two services).

**D341. Page titles use the words people type** (Rahul, 2026-12-31, through the search records: search and AI work follows what people really search). The three "apps to check rates" posts are now titled "Best app to send money to India from the USA? Check these 5", and the same for Mexico and the Philippines, because Google suggests those words and never "apps to check rates". Their addresses stay. The posts still don't name a best app: they say it changes with the day and the amount, which is why you check first. On the lab's site, Rate history got "historical exchange rates" in its title and the post on slow transfers opens with how long a transfer takes. Records: `/mnt/project-files/search-records/records-2026-12-31.md`. **Not to write:** more company against company posts, or a remittance tax page, because almost nobody searches for them.

**D342. The stores call the app "RemitBridge: Remittance Rates" from 1.5.0** (Rahul, 2026-12-31: "We can change the name", and "we can also go ahead and use the new description, search words"). It replaces "RemitBridge: Compare Transfers" (D210). The App Store subtitle, search words and promotional text, Google Play's short line and the description's first paragraph change with it, chosen from real searches (`marketing/app-store-research.md`, sections 9 and 10). Text: `mobile/store.config.json` and `docs/store/listing.md`.
- **"Money Transfer" and "Send Money" stay out of the name.** More people search for them, but they suggest we move money, and we'd rank too low to be seen. "Money transfer" stays in the subtitle.
- **What it may cost:** first place for "compare transfers", a search Apple gives its lowest score.
- **Other languages keep their names.** Spanish gets a new subtitle and search words, Vietnamese two more search words, and all three the new first paragraph. They are Claude's drafts.
- **Not in either store yet.** It goes in with 1.5.0, which needs its own yes. Only then do `site/how-it-works.html` and `site/search.mjs` switch to the new name, because both say what the stores call the app.

**D343. The next country pages follow what people search for, and a survey isn't required** (Rahul, 2026-12-31: "base your SEO/AEO/App store off actual stuff being searched; find records and build based off that", with Canada and the UK next). This changes two parts of D340. Defaults picked by Claude:
- **Canada and the UK came first.** Searches for sending money there are third and fifth of all countries, after Mexico and India (the Philippines are fourth). They have nine and eight companies with current prices.
- **A country without a World Bank survey from the US shows the market rate instead**: what $1,000 was worth each week of the year (the European Central Bank's reference rates), the highest and lowest day, and what markups of 0.5% to 4% take from it. The markups are labelled as examples. The page says there is no survey, so there's no average cost to show. Three companies and facts of its own are still required.
- **Next, in order of searches:** Israel, Australia, China, Brazil, Germany, Japan, Ukraine. Jamaica, South Africa, Nepal, Thailand, Indonesia, Egypt, Peru, Costa Rica and Honduras wait, because few people search for them. Nigeria and Ghana are searched more than most, and wait for prices.
- **India, the Philippines and Mexico now answer "how do I get the best exchange rate for USD to INR"** (PHP, MXN), and their descriptions say "cheapest way", because those are the phrases Google suggests.
- **The list and the footer are in search order too.**
- **Search descriptions read like a person wrote them** (Rahul, the same evening: "sound more human for all pages", and no em-dash in any page title).

**D344. Share a Compare result as a picture** (Rahul, 2026-12-29, the brief; 2026-12-31: "I also love the share idea; it can be a screenshot or the link to the app or anything else based on whats applicable. go ahead and build this for the next version of the app"). Ships in 1.5.0. **Share** sits under the results. It draws a 1080 by 1350 picture ("Your family could get ₹46,641", the top three companies, when the prices were checked, "Prices change, check before you send", our logo and address) and opens the phone's share sheet with a short message and `app.remitbridgelabs.org/p/share`. No package was added. Defaults Claude picked:
- **The picture is drawn with Skia**, which the scanner already uses, so it's the same on every phone: always light, and never the phone's text size. It uses the app's language.
- **Android has its own small piece of code** (`mobile/modules/share-picture`), because React Native's Share, which RemitTok uses, can only send text there. iPhone uses that same Share for both.
- **Every tap loads the newest published prices first.** If that fails, no prices are shared. A company checked over 24 hours ago is left out, so the picture can differ from the list, and with fewer than two left it says why and offers the link instead. It never starts a price check of its own (users never trigger scraping).
- **The check time is the oldest of the three.** Wise's estimates and amounts worked out from another check are named as such, because a picture travels without the app around it. This is stricter than D313.
- **Counting:** `compare_shared` holds the route only. Visits to `/p/share` inside the app no longer carry the account. Both keep the random install ID.
- **Where a picture doesn't fit, Share sends a link to the app** with one line and no numbers: when there's only one company, when the newest prices are missing or too old, when the picture can't be made, and from **Share RemitBridge** in Account. Claude picked these places. `app_shared` counts them, with the place and nothing else.
- **The link starts with `https://`.** Without it, WhatsApp and others open the address as `http://`, which Android's app links don't cover, so the website would open even with the app installed.
- **Wise:** its written yes answered a question about the app, and nobody has asked about pictures people pass on (Rahul dropped that email, 2026-12-31). Rahul saw this before saying yes.

**D345. Search descriptions sound like a person, and no title has a dash** (Rahul, 2026-12-31: "I think the metadata displayed below the site should be updated to sound more human for all pages" and "don't use an em-dash for any page's title"). Read as the text under each page in search results and link previews, on both sites. Every one is rewritten: "you" and "we", whole sentences, no list of topics, and nothing the page doesn't say. On a blog post it is also the line under the title. No title had an em-dash, so the builds of both sites now stop on one in a title, heading or description. The same evening Rahul saw us go from first to second on Google for "remit bridge" and "remitbridge app". Google hadn't read the new wording yet, so it wasn't the cause, but the rewrite had dropped the name from the descriptions of How it works and both About pages. They name RemitBridge again, and the app site's home page says "the RemitBridge app" in its first line: a page that people find by our name keeps the name in its description.

**D346. Version 1.5.0 is numbered and worded, and waits for a yes** (Rahul, 2026-12-31, agreed to what goes in: the Share button, and the new store name, description and search words). It also has the provider buttons (D332) and the rating changes (D339). Rahul hasn't said yes to sending it to a store. Defaults picked by Claude:
- **Both stores get the same What's New**, in four languages, because both have 1.4.0 behind it.
- **The iPhone app now says why it would add a picture to Photos** (`NSPhotoLibraryAddUsageDescription`). Share offers Save Image there, and iOS closes an app that lets someone tap it without that line. Nothing else uses it. Android saves through other apps, so it asks for nothing new.

**D347. Posts to answer are on the dashboard, and the inbox isn't** (Rahul, 2026-12-31: "a feature that pulls from my email and gives me all the posts I should reply to on reddit and any other social media
platforms"). They are under Home, To answer, because the dashboard keeps its places few. Defaults picked by Claude:
- **Picks, not every alert.** December 29 to 31 brought 294 alerts and four Reddit questions worth answering. The rest was mostly politics and taxes.
- **The dashboard never gets into the email account.** Claude reads the alerts, and only its picks and drafts reach the dashboard, through one private Drive folder. An app password would have opened the whole inbox.
- **Nothing on the page can post.** Rahul copies the reply, opens the post, and marks it as answered. Each one says what to check first and whether the app may be named.
- **Replies help first and also advertise RemitBridge** (Rahul, 2026-12-31: "they should be helpful but they should also advertise remitbridge"). The mention is the last paragraph and says he made the app. It's left out where a community bans it, and, since later the same evening, wherever the app can't help that person (Rahul: only where it's "genuinely a useful thing to bring up").
- **The picks stay out of this public repository.** Links only open the site they name, because what strangers write online ends up in those files.

**D348. Sharing, checked against Apple's and Google's rules** (Rahul, 2026-12-31: "make sure the share button complies with all android/apple rules"). Read that day: Apple's App Review Guidelines (last updated October 16, 2026) and App Privacy definitions; Google Play's Data safety, User Data, Intellectual Property, Impersonation and Deceptive Behavior pages; and Android's sharing guide. What changed:
- **A picture holds only prices from Wise's API** (its own, and its estimates of others). Prices read off a company's website stay on screen: several of those sites' terms bar showing them elsewhere, and Apple's 5.2.2 wants permission for another service's content. Where fewer than two prices qualify, Share sends the plain link. Almost nothing changes today, because hand prices are over a day old and were already left out.
- **The privacy policy describes sharing.** It said photo access is asked for only when scanning, which stopped being true when Save Image arrived.
- **Already right:** the system share sheet on both phones, no list of apps of our own, no reward for sharing (3.2.2(x), 5.6.3), no contacts (5.1.2(v)), a purpose line for adding to Photos, one-time read access to one file on Android and no new Android permission, company names without logos, estimates and check times named in the picture.
- **The stores' privacy forms stay the same:** the picture never reaches us, and taps are already declared. Notes are in `docs/store/listing.md`.
- **Not settled by any rule:** whether Wise's yes, given for the app, covers a picture people pass on. Apple can ask for proof at any time, for the app's own screens too.

**D349. The websites use the store pictures' screens** (Rahul, 2026-12-31: "Can you update the websites with the new screenshots"). Same screens, same prices and the date they were checked, so the sites and the stores tell one story. The price screen is the one from 1.4.0, which iPhones get once Apple approves it. Nothing from 1.5.0 is shown, so no Share button. Country pictures keep blank cards where companies' prices would be (D321), now with the app's green top card.

**D350. The trailers show the app's new look, and no company's name or price** (2027-01-01; the coordinator's go-ahead under Rahul's overnight rule, to match D349). Only the scenes with the app in them were drawn again: 29.2 to 41.95 seconds of the app's trailer, and 33.9 to 44.6 of the lab's. Defaults picked by Claude:
- **Compare has blank rows**, and the note on screen says so. Rahul's rule keeps company prices off public pages except the December price report, and a price in a film goes stale. The coin stacks still show that more arriving ranks higher.
- **"See the markup" uses the TrueCost tool** instead of a company's price page. It adds up a transfer somebody typed in, so it has real figures and no company.
- **The trailers already posted** on YouTube, TikTok, Instagram and Facebook stay as they are: those sites can't swap a video without losing its views and comments.
- **To switch back:** the old files are in commit 4c6bf5b (`site/video/trailer.mp4`, `site/videos/trailer.mp4` and its `?v=` in `feed.json`), and `fa1e89d` for the lab.

**D351. Six more blog posts, chosen from what people search for** (2027-01-01; Rahul: "Continue working on whatever you can", under his blog rule of promotional posts only, D321). The topics come from the search records: the best apps to compare transfer rates, the best exchange rate for dollars, whether Western Union's rate is good, the cheapest way to send money abroad, a bank wire or an app, and whether Remitly is safe. Defaults picked by Claude:
- **The blog's front page has three shelves now:** "Find your best price." (eight posts people find by searching, first), "Transfer companies, compared." and "Inside the app.". A post's `kind` picks the shelf: `find`, `compare` or `app`.
- **Averages from the World Bank are allowed, a company's price isn't.** The 3.54% is for five online companies together, as the World Bank prints it.
- **"Is Remitly safe?" says what public records say** (licenses, its annual report, the Better Business Bureau, federal rules) and doesn't tell anyone to use it or not.
- **Fixed in two live posts:** CompareRemit was backward. It's on Google Play, last updated in March 2022, and gone from the App Store. Another site had it the other way around, so facts about an app now come from the two stores' own pages.

**D352. The writer's name and photo on every blog post** (Rahul, 2027-01-01: "Add my name and picture under the blog posts"). It's the photo already public on the lab's team page, cropped to a circle, in place of the initials. It shows under the title, on every card, and in a small block at the foot of each post with the role from the team page and a link to the page about him (D353). To change the photo, replace `site/angad/face.webp` (240 by 240).

**D353. A page about Angad, and his bio on About** (Rahul, 2027-01-01: "make a page about just me; pull from angadkochar.me and write a bio for me", then "Add said bio to the about page too"). It's at app.remitbridgelabs.org/angad-kochar, and his name on every post opens it. Defaults picked by Claude:
- **Only facts on angadkochar.me or our own pages.** The bio keeps to his work and why he started. Scores, his school, his town and his email stay on his own site, one tap away. He had the line about studying economics taken out the same day.
- **No other student's face.** The greenhouse photo is a part without people.
- **One bio, written once** in `site/angad-kochar.html`. The build copies it into About, so the two can't drift apart.
- **The lab's site isn't changed.** Its posts name him but show no photo.

**D354. Version 1.5.0 goes to both stores, after 1.4.0** (Rahul, 2027-01-01, on a card: "Yes, after 1.4.0"). The iPhone's 1.4.0 keeps its place in Apple's review, and 1.5.0 follows once it's approved. Android doesn't have to wait. Default picked by Claude: Android 21 goes to Google Play's private test first, because Share runs its own code on Android and nobody has tried it there.

**D355. One run's answers from Wise are kept in a few files, not one file each** (2027-01-02, to make room for Rahul's "I want to have as many routes as possible"). Storage keeps a row of about 2 KB in the database for every file, and those rows were 121 of the 188 MB in use on December 31 (the free plan has 500 MB). Now up to 200 answers share a file, one a line, and a price's archive path ends in `#` and its line number, so every price still leads back to exactly what Wise sent. The files are saved before any price is, and a run that can't save them stops. Older files stay where they are.

**D356. Every pair of countries we can price, India to the US included** (Rahul, 2027-01-02: "for example, india to us... I want to have as many routes as possible"). 2,943 new routes as tier 5, so 5,234 in all: 48 countries to send from, 119 to send to. Defaults picked by Claude:
- **Six new countries to send from:** India, Indonesia, Israel, Turkey, Thailand and Chile. D327 said Wise had no price from India. That was wrong: Wise answers with an empty list unless it's told the money starts in India (Thailand is the same), so all six are named in the request. People there can really send with Wise: read in Wise's own pages and news (Chile, since July 2026) and independent guides (Turkey, Israel, Indonesia, Thailand).
- **Still left out as senders:** China, where Wise answers but residents can't send with it, and about 130 currencies asked again on 2027-01-02, each with its country named, that got no answer. Saudi Arabia, South Korea, South Africa and Nigeria are among them.
- **Not priced from India:** ten countries, Nepal, Pakistan and Kenya among them (`_NOT_PRICED`). From the other senders, 38 pairs likely to be refused were asked and all 38 had a price; the first price runs decide the rest, and a route shows only once it has one.
- **One amount, about every 30 hours**, after every older route. A run may now ask Wise 1,400 questions, still one at a time and 5 seconds apart, so up to about two hours. That's about 2,800 a day instead of 1,240.
- **India stops at 10 lakh rupees**, because India collects an advance tax (TCS) on money sent abroad past that in a year, and no price here includes it.
- **Storage:** prices on tier 5 go after 16 days like tier 4's, and so do the saved daily exchange rates of currency pairs no main route uses. Each price keeps the rate it was measured against.
- **No other source** for the countries Wise doesn't send from (`docs/MANUAL_RESEARCH.md`).
- **If the app's repository becomes private,** price checks run into GitHub's 2,000 free minutes a month: they already took about 3,200, and will take about 7,500.
