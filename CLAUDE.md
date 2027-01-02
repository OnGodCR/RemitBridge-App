# RemitBridge App

A free, non-commercial tool that compares what it really costs to send money
from the US. It ranks providers by **amount received** and splits the total cost
into the upfront fee and the exchange-rate markup. The core is a scraping engine
that collects provider quotes. On top of it sit a **mobile app for the app
stores** (there is no web app; see D14), a WhatsApp bot, and research built from
the collected data.

This repo holds the whole app. It is **separate from the remitbridgelabs.org
website** (`RemitBridge-System-Labs---Website`). The two share an owner and some
ideas, but not code, deploys, or a database. Do not import from, edit, or
deploy the website repo from here.

The rest of the documentation:

- [`docs/PRD.md`](docs/PRD.md): what the product should be (PRD v0.4, kept as written).
- [`DECISIONS.md`](DECISIONS.md): what has been decided since. Where it disagrees with the PRD, it wins.
- [`HANDOFF.md`](HANDOFF.md): where things stand right now and what comes next.
- [`README.md`](README.md): what the project is, and how to set it up and run it.
- [`docs/MANUAL_RESEARCH.md`](docs/MANUAL_RESEARCH.md): providers that get no adapter, left for Angad to research.

## Talking to Angad

Start every reply with `hi, angad`.

Keep the open items below current. Don't repeat the list at the end of replies: Angad
asked on 2026-10-04 to stop ("dont regurgiate open items, just keep them in a .md file"),
until he asks for it again. Mention only what changed.

## Keeping the docs current

These files are the project's memory between sessions. Update them as part of
the work, not afterwards:

- **HANDOFF.md:** at the end of every working session, and after any change that
  alters what exists, how to run it, or what comes next.
- **DECISIONS.md:** whenever Angad makes a decision, or a default is picked on his
  behalf. Record it with the date, the decision, and why.
- **Open items (below):** add each deferred item when it comes up, and tick it
  with a date when it lands.
- **docs/todo.md:** the whole to-do list in one place, grouped by who acts (Angad,
  2026-10-12). The RemitBridge pane shows it. Keep it in step with
  the open items: add, tick or remove there whenever they change.
- **README.md:** whenever setup, commands, environment variables, or layout change.
- **docs/MANUAL_RESEARCH.md:** whenever a provider gets no adapter because
  its terms or robots.txt forbid automated access.

Latest phone feedback, 2026-11-09 (Angad's dad, App Store build): Learn's website rows led to
empty pages; removed until they have content (D196). 2026-10-14: Compare offers
bank-account-funded prices only (D178).
Remmy navigation actions must not replay when the chat sheet reopens.

## Open items

These are deferred on purpose, not forgotten. Update this list as things land. Grouped
by kind (Angad's request, 2026-10-01): set every feature up first, then test.

### Features to set up

- [ ] **WhatsApp: parked (D100).** The first real messages wait on Meta (D68, D94). Set up 2026-10-01: Meta app
      "RemitBridge" with a business portfolio (unverified), Meta's free test number
      +1 555 184 5383 (Phone number ID 1399186246604217) with Angad's phone as the one
      allowed recipient; all five `WHATSAPP_*` secrets plus `WHATSAPP_RECEIPTS=on`,
      `RECEIPT_INTAKE_SECRET` and `GITHUB_DISPATCH_TOKEN` in Supabase; `WHATSAPP_ACCESS_TOKEN`
      (system user `remitbridge-bot`, never expires) and `RECEIPT_INTAKE_SECRET` in GitHub
      Actions; webhook verified and subscribed to `messages`. Never change
      `WHATSAPP_HASH_SECRET` now, or every stored hash stops matching. **Blocked by Meta:**
      the first sends failed with error 131031 "Business Account locked"; Business Support
      Home shows the WhatsApp account (ID 1656013116119219) "Account Restricted, Duration:
      Permanent" until the business is verified (2026-10-01). Verification asks for a
      business's legal documents: RemitBridge Labs' Articles were filed 2026-10-02 (D141), so
      once Washington accepts them they can verify it, with hello@remitbridgelabs.org and the
      `facebook-domain-verification` tag (`META_DOMAIN_VERIFICATION`). Nothing else on our
      side needs to change once Meta lifts it. 2026-10-03: the Meta portfolio is renamed
      RemitBridge Labs; domain verification uses a DNS TXT record on `@` at GoDaddy
      (`facebook-domain-verification=...`, live), so the site's meta tag isn't needed.
      **remitbridgelabs.org is Verified in Meta (2026-10-04)**: the www entry was dropped
      (www is a CNAME and can't hold the record) and its old code removed from GoDaddy; keep
      the remaining code, which Meta re-checks. Portfolio email confirmed and two-factor
      required for everyone (Angad, 2026-10-04); his own Facebook account must have
      two-factor on to keep access. Left: Start verification with the accepted Articles
      (or an EIN letter).
- [ ] **Apple Developer Program ($99 a year), then the iPhone development build** (D73).
      Angad's dad holds it until Angad is 18 (D123): an individual account in his name (D134),
      enrolled and paid 2026-10-01; **active 2026-10-07** (Team ID QS9F7JU6H2, Program License
      Agreement accepted the same day). It must land
      by about Oct 10. EAS is ready: account
      `ongodcr`, project @ongodcr/remitbridge linked, the two `EXPO_PUBLIC_SUPABASE_*`
      variables created for development. 2026-10-07: Angad signed in to Apple from
      `eas build`, which registered `org.remitbridgelabs.app` (Associated Domains, Push,
      Sign in with Apple), made the distribution certificate, the ad hoc profile with his
      iPhone (UDID ...801E) and an APNs key, all stored on EAS, so later builds need no
      Apple sign-in. The first build failed on ML Kit's `Text` clashing with SwiftUI's
      (patched, `patches/`); the second build (ad0d3252) finished 2026-10-07. Installed on Angad's
      iPhone; **a real receipt scanned end to end, 2026-10-08** ("it all works").
- [ ] **WhatsApp in the app (D138):** built 2026-10-02: link a chat to an account with a
      one-time code (no number stored), SAVE from WhatsApp into Saved, UNLINK, Chat on
      WhatsApp with the bot's number (development builds until `app_settings.whatsapp_live`).
      Migration pushed 2026-10-02 (smoke test 63/63). LINK and SAVE work from Angad's Samsung (2026-10-12, after the Android
      sign-in fix ad1afdc); `whatsapp_live` is on (2026-10-11).
- [x] **Rate alerts by WhatsApp (D139): dropped for push-only (D148, 2026-10-09).** No
      template or Meta payment method needed; LINK keeps no number. Angad cleared the numbers
      sealed before then, 2026-10-12.
- [ ] **WhatsApp on its real number (2026-10-11):** Google Voice +1 601-980-1089, Phone Number ID
      1401205103074407, in the new messaging account "RemitBridge Labs" (2494223487766004).
      Webhooks subscribed on that account (the toggle was off, which is why the test number's
      message never reached us), `remitbridge-bot` given full access, `WHATSAPP_PHONE_NUMBER_ID`
      set, `app_settings.whatsapp_number` = 16019801089. Angad's "500 to India" and "500 to
      Vietnam" got replies, and so did his dad's phone (not an app admin). App icon, category
      and policy URLs set and the Meta app published; `whatsapp_live` = true (Angad's SQL,
      2026-10-11). LINK + SAVE tried from the app and working, and Meta approved the display name (2026-10-12).
- [ ] **WhatsApp going live (2026-10-09):** the account is **Approved** and the business
      **Verified** (restriction lifted). Meta app: RemitBridge, App ID 1004249319342214 (no
      icon yet; needed before Live). A test "500 to India" was delivered but the whatsapp
      function got **no call**: check the webhook's `messages` subscription and use Meta's
      Test button. Then: a real number (Angad's thinking Google Voice), app icon, app Live,
      `whatsapp_live` on.
- [ ] **An AI model in the WhatsApp bot (scoped 2026-10-11, `docs/whatsapp-ai-scope.md`):** free,
      not Groq; it understands the message and picks what to show, answers from our content
      with links, and logs feature suggestions for Angad. The model never writes a number.
      **Live 2026-10-12 (D159):** Cloudflare Workers AI, Qwen3 30B-A3B, secrets set by
      Angad, suggestions migration run (smoke test 70/70), `whatsapp` v27 deployed. Since
      then an agent with tools (D160, v28), and **D163 (v29): Cloudflare gpt-oss-120b, then
      Groq gpt-oss-120b, then Groq gpt-oss-20b, then the plain bot; about 30% fewer tokens.**
      2026-10-12: the agent writes like a person (prompt rules plus `humanize()`), and
      receipt replies are short blocks; the tax lines no longer contradict; pesos show as
      MXN; a fee read twice as a pickup charge is dropped (whatsapp, scan-receipt deployed).
      2026-10-12: LINK and SAVE work from the app; the bot's Hindi read by Angad's mother
      with nothing to change; no rerun of the model test (Angad); Groq email sent. Left:
      Angad's live test (a question, a suggestion, a new country, off topic, a receipt); app
      links (`/open/...`, needs builds) later.
- [ ] **Remmy, the assistant in the app (D175, 2026-10-13):** built on branch `remmy`: the
      hovering button, the chat sheet, the `remmy` function (the WhatsApp agent plus four app
      actions, checked on both sides), a one-time AI permission, the privacy section. Deployed and
      checked live, and merged with the Learn games (2026-10-13). `whatsapp` redeployed with
      the bold fix the same day. Round 1 of Angad's feedback (D176, all deployed 2026-10-13):
      any wording of "open X" works without the model, 8 messages a minute, the composer
      follows the keyboard, "AI answers" in the terms; then agent fixes found live (rounded
      figures, a turn reader that handles two objects, Groq's failed_generation, a 1500-token
      cap for gpt-oss's reasoning, failure causes in `remmy_limited`), and Compare cards that
      carry the top three checked prices. Left: Angad tries it in Expo Go.
- [ ] **Receipt scanning accuracy (Angad, 2026-10-11):** "could still use more work". To revisit
      once the other features are set up, with more real data. The $9.99-read-as-$999.99 fee
      no longer happens, per Angad.
- [ ] **Universal links** (D48): the app side is in (the associated domain, the
      `p/[partner]` route, 2026-09-30). `site/.well-known/apple-app-site-association` is
      live with Team ID QS9F7JU6H2 (read from Membership details, 2026-10-07; the site build
      now publishes `.well-known`). Left: a partner link opening the app on the iPhone
      development build; Android's `assetlinks.json` after the first Android build.
- [ ] **"What you could have kept" on the receipt result (D119):** built and `scan-receipt`
      deployed 2026-10-01, all tests pass. Left: seen for real once the iPhone build can scan. It
      grows more useful as prices pile up.
- [x] **Receipt parser extractors (D130):** Claude wrote all 13 at Angad's request; 47 of 47
      on the fixtures, 97.8% on 60 OCR'd synthetic receipts before the OCR fixes. The model
      now reads only what the rules miss or doubt. Done 2026-10-01.
- [ ] **Wise and Instarem on 26 routes (D158, 2026-10-11):** 22 new Tier 2 routes; migration run
      by Angad, and the first run published 179 prices (Wise 99, Instarem 80). 23 routes live.
      2026-10-12: the Dominican Republic and Nicaragua are live with prices. Uganda is still
      building: its three rate sources are 2.6% apart (Frankfurter 4,075, open.er-api 4,027,
      Wise 4,135), so D166 rightly holds it. Left: a rule for thin currencies, if Angad wants one.
- [ ] **More prices** (D115). Wise's are live (D91, every 6 hours). Terms read in a browser
      2026-10-01 (`docs/MANUAL_RESEARCH.md`): Ria, MoneyGram, Xe, WorldRemit, Xoom, Remitly,
      Pangea, Intermex and Taptap Send forbid automation; Western Union's terms don't, but its
      prices sit behind bot protection. **Instarem is live** (D118): migration pushed by Angad,
      smoke test 55/55 with 9 providers, and the first Scrape run published 20 of 20; it
      tops Compare for $500 to India (2026-10-01). Paysend is cleared but not built: its public pages show one
      amount and one price for several ways of receiving, so its numbers can't be verified yet;
      asked press@paysend.com for a feed on 2026-10-01 (`docs/outreach/permission-request.md`). The rest: Add a price, or their permission.
      **2026-10-04: 27 hand prices live** (Remitly, Western Union, MoneyGram, Xoom, WorldRemit,
      Ria, Xe to all four routes at $500; D142). They go stale after 24 hours, so they need a
      regular re-check (the sheet: `RemitBridge-prices-filled-2026-10-04.csv` in Angad's
      Downloads). Instarem showed as stale on 2026-10-04 (fresh again 2026-10-07).
      **D144 (2026-10-07):** hand prices now stay 7 days in Compare as "Older prices", and
      fee-on-top hand prices match $500 at last. `20261007000000_compare_quotes.sql` run by
      Angad in the SQL editor 2026-10-08, smoke test 68/68; $500 to India now lists 9
      providers (Wise and Instarem current, 7 hand-checked under Older prices). The Oct 4
      prices leave Compare on Oct 11. Left: a fresh round of hand checks.
      **D166 (2026-10-12):** Mexico (from Oct 9) and India (from Oct 12) published nothing
      because Frankfurter and open.er-api drifted past 0.5%; Wise now breaks the tie. Mexico
      came back at 17:51 UTC. India is still held: all three disagree (Frankfurter 96.24,
      open.er-api 96.96 and stale, Wise 95.73; Wise is 0.53% from Frankfurter). India returned on
      its own (published 2026-10-13 00:46 UTC); no rule change needed.

- [ ] **RemitBridge Labs (D141):** built 2026-10-02: one config file (`site/site.config.json`)
      for the operator's public details, the site build, footer, Contact, new privacy policy
      and terms (drafts, pending legal review), Terms and © in the app, `LICENSE`,
      `OWNERSHIP.md`, `CONTRIBUTING.md`, research receipts kept 24 months. Left:
      - [x] `20261003010000_research_retention` run by Angad in the SQL editor, `scan-receipt`
        deployed, smoke test 67/67 (2026-10-03).
      - [x] `CONTACT_EMAIL` is hello@remitbridgelabs.org (2026-10-03): site, functions
        redeployed; the app with its next build, the engine on its next run.
        Forwarding set up 2026-10-03: ImprovMX (free; Angad's account, signed up with the
        RemitBridge Gmail), alias hello@ to remitbridgelabs@gmail.com, plus ImprovMX's
        catch-all `*` (Angad to decide whether to keep it); GoDaddy DNS gained MX
        mx1.improvmx.com (10), mx2.improvmx.com (20) and TXT `v=spf1 include:spf.improvmx.com
        ~all`; ImprovMX shows the domain Active; Angad's test arrived (in Spam at first, marked
        not spam; the second went straight to the Inbox). Sending: Gmail "Send mail as" hello@
        through smtp.resend.com:587 (TLS) with a Resend key Angad created ("Gmail send-as
        hello", sending access, this domain only); replies go from the address a message was
        sent to. A reply from hello@ reached Angad's Inbox (Resend: Delivered; DKIM via
        resend._domainkey, DMARC p=quarantine already on the domain). ImprovMX's catch-all `*`
        alias deleted at Angad's go-ahead ("make sure everything else looks good"), so only
        hello@ forwards. Done 2026-10-03.
      - [x] The website (separate repo) shows hello@ (3cc1ba5) and is renamed to RemitBridge
        Labs (06c37cd), live 2026-10-03. Its `notify-message` function (only the header of
        contact-form notifications to Angad) wasn't deployed: the token Angad made lacked
        `edge_functions_write`; Angad chose to leave it and deleted the token (2026-10-03).
        It goes live with the website's next function deploy from an account with access.
      - [x] `INCORPORATED` is true (Angad has the certificate, 2026-10-08; D146), with
        entity-only liability terms; `OWNERSHIP.md` updated. The website (separate repo)
        has no privacy policy, terms or © line yet: handed to a website session.
      - [x] Meta business verification submitted 2026-10-08 as an Institution; **Meta emailed
        "Verification successful for REMITBRIDGE LABS" the same evening.** Next for WhatsApp:
        request a review of the restriction in Business Support Home, then a real number.
      - [x] **D-U-N-S received**, confirmed by Angad 2026-10-14 (case #11089990).
        Apple organization-conversion request submitted, approval pending; Google Play
        verification in progress. New Hindi additions approved. Angad confirmed support
        mailbox testing, will review reports, and confirmed 2FA and Groq ZDR.
      - [x] No mailing address on the site (Angad, 2026-10-03): the Contact sections ask
        people to email for it. Charity registration also filed by Angad, under review;
        the wording rule holds until he says it's approved.
      - Legal review of `site/privacy.html` and `site/terms.html`; the written license of
        the name and domain to RemitBridge Labs; then the site's Hindi.
      - The DCO check, when the first outside contributor starts.

- [ ] **Only what has data, and Learn on the account (D190, D191, 2026-10-18):** built: Compare,
      onboarding and Ask for a route offer only routes and ways of receiving with published
      prices; everything held back is in `docs/future-updates.md`. Learn progress is kept with
      the account (`learn_progress`, merged on sign-in). Migration run by Angad, smoke test 81/81
      (2026-10-18); `remmy` and `whatsapp` redeployed by Angad; Android 1.0.0 (12) tested by Angad and
      **sent to Google Play for review 2026-10-18**. **Live on Google Play** (production release Oct 23, 100% rollout, public listing checked
      2026-10-31); iOS 1.0.0 (13) submitted
      to Apple for review 2026-10-30, as RemitBridge Labs; expedite requested 2026-11-09 and
      **live on the App Store** the same day (apps.apple.com/us/app/remitbridge/id6828251107,
      seller RemitBridge Labs). The App Store badge is on app.remitbridgelabs.org (home,
      `/p/<partner>`, support). Google Play: declared non-trader 2026-11-09 (D195).

- [ ] **Weekly rates, monthly fees (D193, 2026-10-18):** `engine/scripts/combine_weekly_rates.py`
      pairs each week's reviewed rates with the newest fee from the last 31 days. First round:
      257 of 486 paired and pushed (Xoom and Xe count as bank-account rates, Angad). Second round 2026-10-24: 248 of 533 paired (over-2% moves confirmed by Angad 2026-10-25), dry run 202 published, 10 quarantined, 36 held on DOP/NGN sources. Third round 2026-10-31 (partial): 104 of 170 paired (Mexico moves confirmed by Angad), dry run 94 published, 6 quarantined, 4 held on GHS; Ria and Xoom Mexico still need a fee. December round 2026-12-16 (partial, no screenshots D198, October fees D199): 159 of 409 paired and pushed, dry run 132 published, 6 quarantined (Ethiopia), 21 held on COP/GHS/KRW/NGN. **2026-12-23: no age limit any more (D201)**; the 113 moves confirmed, 114 more rates pushed, the view live (305 hand prices, 25 routes). Left: Angad's yes on Xoom Uganda and Xe Egypt, Remitly fees, the WU gaps,
      the fee's date in Compare (app update), a fee pass.

- [x] **Wise's estimates of other providers (D211):** live 2026-12-23, migration run, 344 prices on 20
      routes, smoke test 83/83. No Wise token until the API stops answering (D212).

- [ ] **More providers at every amount (D314, 2026-12-29):** Wise's API before hand prices. Merged, SQL run, `whatsapp` and
      `remmy` redeployed 2026-12-29. Left: the next app build.

- [ ] **109 more routes (D315, 2026-12-29):** 71 countries from the US, and 64 routes from ten other sending countries. Merged and
      turned on in Supabase 2026-12-29 (SQL, Max rows 10000, four functions). Left: the next app build, and the store and
      site wording that still says "from the US".

- [ ] **Every route Wise prices (D327, 2026-12-31):** 2,156 more, 42 countries to send from. Turned on in Supabase the same day. Left: the next app build, and his mother's Hindi for the new names and `compare.onlyOne`.

- [ ] **Every pair of countries we can price (D356, 2027-01-02):** 2,943 more, India to the US included, 48 countries to send from. Left: Rahul's yes, then the SQL, `whatsapp` and a price run; and the first app build after 1.5.0.

- [ ] **Rate alerts that could never fire (D316, 2026-12-29):** merged the same day, and notifications
      use the right names from the next price check. Left: the next app build, his mother's Hindi for `alerts.latest`, and one real alert arriving on a phone.

- [ ] **Share button on Compare (D344, 2026-12-31):** Rahul said yes; on `main` for 1.5.0, with a plain link to the app where a picture doesn't fit. Left: a try on both phones, his mother's Hindi for thirteen rows.

- [ ] **Instarem blocked us (HTTP 403) on 2026-12-04**, so it has no prices in Compare. Left alone for
      now (Angad, 2026-12-23): the engine retries one request per cooldown; never work around it.

### Testing (once the features are set up)

- [x] **Scan a real receipt** on the iPhone development build. Done 2026-10-08 (Angad).
- [ ] **A blurry receipt on a real phone (D131):** the blur limits were calibrated on
      tesseract, not ML Kit; check that a shaky photo is turned back and a sharp one isn't.
- [ ] **Apple and Google sign-in** on a real iPhone (the simulator hides Apple).
- [ ] **Dropped first tap:** found and fixed 2026-10-01 (D136): Reanimated `entering`
      animations kept views from taking taps for a few seconds; all replaced. Confirm on a real phone.
- [ ] **WhatsApp:** text "500 to India", then send a receipt photo.
- [ ] **Launch email:** the first real send, when a requested route goes live.

- [x] **Email change (D208, 2026-12-23):** only hello@ and remitbridgelabs@gmail.com (review@ stays for
      the store reviewers). Docs and code done. ImprovMX forwarding and Supabase's sender are live too. The admin account
      moved to the new Gmail. All tested with real emails. The website's `NOTIFY_TO` is set (Angad, 2026-12-23).

### Thank-yous and outreach (Angad sends)

- [ ] **Emails, nonprofit pilot and store wording (D209, D210, 2026-12-23):** drafted in
      `docs/outreach/emails-from-home.md`, `docs/outreach/pilot-nonprofits.md` and
      `marketing/app-store-research.md`. 19 drafts are in the RemitBridge Gmail
      (2026-12-23). The inbox was cleaned the same day. Left: Angad sends them.
- [ ] **The RemitBridge story video (Angad's first priority, 2026-12-23):** like Wise's "The Wise Story". Script in
      `marketing/story-video/script.md`. Two versions (D219): the narrated one is made (`marketing/story-video/README.md`).
      The handmade version, with real photos, was sent 2026-12-24 (D220, D221), then redone with his five notes (D222). **He called it final the same day.** He put the full file in Drive (now RemitBridge, 04 Videos, D248). The free ElevenLabs voice stays (D223), with no credit in titles or descriptions, and the film may go on Instagram (D224). **On Instagram and YouTube since 2026-12-24.** Left: TikTok (Angad), then
      his voiceover for the first-person one.
- [ ] **Four posts a day from December 25 (D241, D253; it started a week early):** an AI video with a voice, Angad explaining something, a carousel, and a
      software video (D303, `marketing/calendar/software.md`). 360 posts. Claude makes and posts them. Everything goes up from RemitBridge; posts with his face get angad.buildz as a
      collaborator, TikTok included (D309). **The dashboard is live (D240, D242)** at remitbridge-posts.vercel.app, behind his Vercel sign-in: `marketing/dashboard/README.md`. **Never post anything he hasn't approved there** (`dashboard.py ok <id>`). Approvals happen there, never in chat (Angad, 2026-12-25). **Read `marketing/hooks.md` before writing any script, caption or carousel (D248)**; its calendar shows all 360. Every script
      is written except the last long one (D255), with the first month's captions. No AI label on posts (D254). Left: his yes on December 27 to 31's carousels, then January's; the AI videos from January 28 on (voices are recorded through February 25; the four for January 12 and 19 and February 14 and 21 are approved and scheduled on YouTube only, D335); slides are 1080 by 1350 (D272); his own videos are him talking with real stock footage over it, never AI-made, whole words, full quality (D273, `marketing/my-videos`); the REMIT reply is one message for every post, the app and the website (D299); captions stay at two sentences (D267), YouTube gets only a title with two hashtags (D268, D304), and TikTok goes without the brand label as a test (D270); his videos moved two days later on 2026-12-31, so the plan ends March 26 (D329); YouTube is scheduled through January 20, plus those four, and the approved ones through January 27 follow as its daily upload limit allows; the song list is redone on the 1st and 15th (D265); captions for February and March; Angad's filming (92 short scripts and 12 long ones are ready); a new Facebook key
      by 2027-03-25 (all four platforms are connected, 2026-12-25); a trending song cleared for businesses on each carousel, picked that week (D245); carousels come in two styles (D258, `marketing/stills`): Overtime's big photos for fintech news only, one big sentence, one small one and a paper picture a slide for the rest.
- [ ] **Website numbers on the dashboard (D275, D276, 2026-12-26):** Analytics, Website shows both sites and the app's accounts; five tabs now. Left: Angad connects a Vercel token
      there (it only updates by itself after that), and decides about famous songs, because Instagram's library is for personal use.
- [x] **Posts to answer on the dashboard (D347, 2026-12-31):** live: Home, To answer. Claude's daily run saves its picks in a private Drive folder that the dashboard reads by itself since 2027-01-01; never in git.
- [ ] **Version 1.1.0 and the store listings (D213-D217, 2026-12-23):** the pictures were redrawn like Duolingo's listing (D217), approved by Angad. **Google Play's new listing is live (approved 2026-12-23, D218).** The App Store's text and pictures (English, Spanish, Vietnamese, Hindi) are entered as 1.1.0; the rating box and five languages are in the code; **1.1.0 (15), with RemitTok, was sent to Apple 2026-12-25 (D250)** and 14 has been live on Google Play since the same day; Apple's goes live on its own once approved. The tax-help flyer is in
      `marketing/flyer/`. Left: Apple's approval, then a try on an iPhone. 1.1.1 (15) shrinks the Android code (D257); Angad tried it, and it went to Google Play for review 2026-12-25.

- [ ] **RemitTok (D246, 2026-12-25):** our own videos to scroll through, in the app and on remitbridgelabs.org. The list is live and the app side is
      built, tested and checked in a web render. **Run `marketing/dashboard/feed.py` after every `dashboard.py posted`.** Left: a try on both phones,
      new store builds (`expo-video` is native), his mother's Hindi for 16 rows. The website's page is live at /remittok (2026-12-25).

- [ ] **RemitTok likes, comments and 2x (D281, 2026-12-26):** built and tested in the app; never make up a like or comment. The migration is live and the smoke test is 93/93 (2026-12-26). Left: a try on both phones, new
      store builds with the store answers changed for user comments, his mother's Hindi for the new rows, and someone checking Account, Admin, Comments. The website has the same (its own database and counts), live since 2026-12-26. **Don't submit this to the App Store or Google Play until Angad says so** (2026-12-26).

- [ ] **Version 1.4.0 (D330, 2026-12-31):** Rahul said yes to both stores. **iPhone 22 went to Apple 2026-12-31, 1:30 pm Pacific, goes live by itself. Android 19 has been live on Google Play since the same afternoon.** Both have the old pictures; the new ones wait for the next version. Left: Apple's approval, then `remmy` and `scan-receipt` and the iPhone line on the site, and a try on both phones. Steps in `HANDOFF.md`.

- [ ] **Version 1.5.0 (D346, 2027-01-01):** built as iPhone 24 and Android 21 (never send 23 or 20, D348); Rahul said yes to both stores, iPhone after 1.4.0 (D354); not sent yet. Left: Android 21 into Google Play's test, a try of Share there, the new pictures, then both reviews. Steps in `HANDOFF.md`.

- [ ] **Version 1.2.0 (D284, D288, D289, 2026-12-27):** the new look, RemitTok comments, and the email sign-in fix. Angad said yes to both stores. The guest sessions migration and the new
      sign-in email are live. **1.2.0 (17) was sent to Apple 2026-12-27** (goes live by itself once approved; never submit 16). Sent to Google Play the same day, with the new pictures and content rating. **Live on the App Store 2026-12-27**, with a bug: RemitTok played two videos at once on iPhones. **1.2.1 (20) fixes it and went to Apple the same day (D302)**; Android doesn't have the bug, so 17 stays in Google's review. Left: both approvals, a try of 1.2.1's RemitTok on an iPhone, and of the email sign-in on a real phone.

- [ ] **Blog on the app's site (D321, 2026-12-29):** promotional posts and comparison pages at app.remitbridgelabs.org/blog, written in
      `marketing/blog/posts/`. 27 posts since 2027-01-01, the newest six from search records (D351). His name and photo are on each, and open `/angad-kochar` (D352, D353). No informational posts there yet (Rahul). Left: Wise's yes, then the comparison pages with prices.

- [ ] **Country pages for Google (D336, D340, D343, 2027-01-01):** eleven countries are live at `/send-money-to-<country>`, listed at `/send-money`, from `site/countries/`.
      More go out in waves, never all at once: Google removes pages that only change the country's name. Left: the next wave, Google's indexing requests (its daily limit was used up that day), and a look on a real phone.

- [ ] **Monthly price reports (D338, 2026-12-31):** December's is at `/price-reports/december-2026`, with companies' prices, by Rahul's yes. Left: January's, with
      prices saved by mid-January (some are deleted after 16 days).

- [ ] **Product Hunt launch video (D325, 2026-12-31):** a 20-second draft, made by `marketing/launch-video/`. Left: a yes, then a link on the launch page.

- [ ] **Permission requests:** all 8 sent 2026-09-28; Wise said yes, the rest only
      auto-replies (Xoom's media desk, Xe ticket 26724746). Follow-ups sent 2026-10-04 to
      all seven (Angad's request). **Second follow-ups to all 14 silent providers sent 2026-10-11**
      from hello@ (log in `permission-request.md`); if still silent by 2026-10-25, find a named
      partnerships contact for each. Xe Care
      redirected us to data@xe.com (2026-10-06); emailed them 2026-10-08. Round 2
      (shorter email, from hello@) to six more on 2026-10-04: Viamericas, Instarem, Pangea,
      Félix Pago, Taptap Send, BOSS Money. Log replies in `docs/outreach/permission-request.md` (D52).
- [x] **Partner emails** (D50): all nine sent. Eight from the RemitBridge Gmail (Horn of
      Africa Services 2026-09-30, the other seven 2026-10-01); El Centro de la Raza through its
      web form by Angad, 2026-10-01. Log replies in `docs/outreach/partners.md`.
- [ ] **Newsletter (D169, 2026-10-12):** built: an Account switch (off by default), the admin
      composer (Account, Admin, Write a newsletter), `send-newsletter` and
      `newsletter-unsubscribe`, the site's `/unsubscribe` page, privacy policy and store answers.
      Migration run by Angad and both functions deployed 2026-10-12, smoke test 76/76.
      No postal-address block (opted-in updates, not ads); an opt-in switch on onboarding's
      sign-in step too. Redeployed. Apple's private email relay registered
      (four sources, all SPF) and Resend tracking confirmed off. Left: the new build (520e9e31).
- [ ] **Newsletter sign-up on the website (D322, 2026-12-29):** built and tested, not live. Left: its SQL, two
      function deploys, then the form (on branch `claude/project-thread-s8yeiu`). Steps in `HANDOFF.md`.
- [ ] **Translation reviewers** (D69): Angad's mother reviews Hindi (D117), from
      `docs/translation-review/hi.md` (840 lines, now with the glossary, D125). Hindi, Spanish, Tagalog and Vietnamese
      are Claude's drafts. A fluent speaker reads each, agrees in writing, and is named with
      the date in `mobile/src/i18n/languages.ts`. **D151 (2026-10-10):** all four ship in store
      builds before that, marked Draft, with "We need volunteers" in Account (Hindi too, at
      Angad's word the same day). Her first notes are applied
      (सहेज → सेव, 10 flagged lines; rows marked CHANGED 2026-10-10 in `hi.md`).
      **Latest Hindi rows, including Learn games and Remmy, approved by Angad’s mother, relayed by Angad 2026-10-13. Hindi review finished 2026-10-12** (Angad: his mother "reviewed all the hindi stuff
      and had nothing else to add"), the bot's Hindi included; Hindi no longer shows Draft
      (`languages.ts`, consent 2026-10-12, relayed by Angad; her name isn't shown in the app). **The review is under way in
      `hi.md` itself** (Angad marked "ENDED HERE" at `fairRate.yourTransfer`, 2026-10-03):
      never regenerate it with `scripts/review-sheet.ts`, which rewrites the whole file and
      would wipe the reviewer's column. Add new strings as rows by hand instead. The glossary is drafted in
      Hindi (D125); still English in Spanish, Tagalog and Vietnamese.

- [ ] **Features Monito had and we didn't (D326, 2026-12-31):** converter, company pages, "I use this company", bank details check, three new
      alerts. In 1.4.0; the alert SQL is live (2026-12-31). Left: iPhone approval, then `remmy`, a look on both phones, 75 Hindi rows. Steps in `HANDOFF.md`.

- [ ] **Store search ranking (2026-12-31):** 13th for "compare money transfer" on the App Store, not in Google Play's first 30. New name "RemitBridge: Remittance Rates",
      subtitle and keywords: Rahul said yes the same day (D342), and the text is in the repo. Left: 1.5.0, then the name on the site, then the same searches two weeks later.

- [ ] **Rating box and "Rate RemitBridge" (D339, 2026-12-31):** built and tested. Left: the version after 1.4.0, a tap on both phones, and his mother's Hindi for
      `account.rate` and `account.rateSub`.

- [ ] **Search and AI answers (D320, 2026-12-29):** the app's site now says what the app is to search engines and AI
      assistants (`site/search.mjs`), and both sites tell Bing about new pages daily. Google read both sitemaps
      without errors on 2026-12-31. remitbridge.org (not ours) is first for "remitbridge", the lab second; Google knows of no
      links to us (D334). Left: links from other sites (outreach), a SourceForge listing (no link in the free one), and a look on 2027-01-12 at whether we show up yet.
      For "an app to check rates from the US to India", assistants quoted App Store pages, Monito and list articles; our own post and answers are live (D337). Left: getting into those articles, ratings, the App Store text.

### Before launch

- [ ] **Nonprofit setup: `docs/nonprofit-setup.md`** (2026-10-10): only the bylaws (D150);
      the EIN put off the same day (nothing needs it yet); no bank account or 501(c)(3).
      Left: the bylaws and board consent read, officers chosen, three signatures. Yearly:
      Washington's annual report, and an accountant's check on a federal return.
- [x] **Corporate documents in Drive** (2026-10-10; since 2026-12-25 inside the
      "RemitBridge" folder of Angad's personal Drive, D248): "RemitBridge Labs" with 00 Read me first, then 01 Corporate
      records, 02 Registrations and accounts, 03 Policies, 04 App store and launch, 05 Brand,
      06 Prices and research, 07 Costs and receipts. No passwords or keys in it. Signed bylaws,
      the CP 575 (if the EIN happens) and the D-U-N-S letter go into 01 and 02 when they exist.
- [ ] **Launch checklist: `docs/launch-checklist.md`** (2026-10-10), everything left before
      each store submission, with who does what. The D-U-N-S number gates both stores.

- [ ] **A logo next to emails from hello@ (parked 2026-10-09):** Gmail shows a blank avatar for
      hello@remitbridgelabs.org because the address has no Google account photo. A Google
      account for hello@ already exists ("username is taken"); signing in needs a reset code
      (sent to hello@, which forwards to the RemitBridge Gmail) and Google then asked for a
      phone number that has hit its limit. Retry later, or use a different number; then
      upload `RemitBridge-profile-picture.png` (Angad's Downloads) as its photo.
      2026-10-10: the taken name is an unfinished Google Workspace signup for the domain
      ("Workspace account is not active"; the admin console loops). Fix: Google's
      no-admin-access form to delete it, then a free account via "use your existing email".
      Filed 2026-10-10: case #76360017 (CNAME `76360017` -> google.com added at GoDaddy;
      Google asked to keep it until the case closes); knowledge-test passed 2026-10-11, now
      asking Google to delete the org on their side.

- [x] **Sign in with Apple key for account deletion (D145):** delete-account revokes the
      Apple grant. Key VN43KBGHT6 (Sign in with Apple, org.remitbridgelabs.app) created by
      Angad; all four `APPLE_*` secrets set from his terminal; Apple accepted the signed client
      secret (a dummy code got `invalid_grant`, not `invalid_client`). Done 2026-10-08. Left:
      one real deletion of an Apple-signed-in test account on the iPhone build.

- [ ] **Legal audit (D164, 2026-10-12):** age check, self-hosted fonts and the email's
      sign-off done; no replay, marketing email or subscriptions exist. Left: see the age
      screen on a phone (seen working on the simulator 2026-10-12); Angad decides on a DMCA agent
      (an account and fee at the Copyright Office's DMCA directory, and a public postal
      address; only matters if users ever post public content); the store age ratings
      should say the app isn't for children.
- [ ] **Security audit, 2026-11-11 (D197):** no leaked key, no way to read someone else's
      data (smoke test 81/81). Fixed in code: address-based limits in `remmy` and
      `scan-receipt`, a migration that keeps events small with a daily ceiling, pinned
      `setup-uv`, no framing of the site, `outputs/` ignored. The migration is
      live, smoke test 83/83 (2026-12-23). `remmy` and
      `scan-receipt` deployed and checked live the same day. For Angad to decide: the GitHub repo is public (D21 says
      private), and which receipts count in the observatory. Also his: remove the `exp://`
      redirect addresses, turn on Dependabot alerts, open Supabase's security advisor.
- [ ] **Security review (Angad):** read `docs/security-review.md`, every change from the
      security pass in plain words, and tick or comment on each (Angad hadn't seen it, 2026-10-01).
- [x] **Limits on AI spending (D140):** app: 10 scans a day per phone and per account, 100
      per address; WhatsApp: 10 photos and 100 messages a day per number; 200 model calls a
      day overall. Migration applied by Angad in the SQL editor (the CLI's connections were
      reset by his network), both functions deployed, smoke test 66/66. Done 2026-10-02.
- [ ] **Security (D135, `docs/SECURITY.md`):** the code and the live auth settings are done
      (2026-10-01). Left:
      - [x] Migration pushed by Angad, sign-in hook on, smoke test 58/58 (2026-10-02).
      - [x] SSL enforcement on (2026-10-02).
      - [x] **Exposed legacy JWT secret retired (D137):** everything moved to the newer keys,
        legacy keys disabled and the HS256 secret revoked by Angad; the old key now gets 401,
        smoke test 63/63, workflows pass on the new key. Done 2026-10-02.
      - Two-factor on every account that can reach data (Supabase, GitHub, Expo, the
        RemitBridge Gmail, Google Cloud, Vercel, GoDaddy, Resend, Groq, Meta), Angad's.

- [x] **Store listing drafted** (`docs/store/listing.md`), store build config tidied, and
      the public Supabase values set for preview and production builds (D123). Done 2026-10-01.
- [x] **Android push notifications set up (D127):** Firebase project `remitbridge`, its Android
      app wired in, and the FCM V1 key uploaded to EAS by Angad. Done 2026-10-01. A real
      Android notification waits on an Android build.
- [ ] **D147 (2026-10-09): WhatsApp tab, Account top-right, Android's own tab bar, Android
      icons.** Built and pushed; Hindi rows added by hand; bot wording deployed. Left: Angad
      checks both phones (Learn on Android especially); a preview (release) Android build to
      judge real smoothness, since development builds run unoptimized JavaScript.
- [ ] **Android readiness (2026-10-08):** never built or run on Android before today. Fixed:
      broad photo permissions blocked (Play's photo/video policy; the system photo picker needs
      none) and an email route to deletion on /support (Play's deletion-URL rule). Left: the
      first Android build and a run on a real Android phone (ML Kit, Skia redaction, Google
      sign-in, notifications); `site/.well-known/assetlinks.json` with the signing key's
      SHA-256 (EAS's key, plus Play App Signing's once on Play); Play screenshots and the
      1024x500 feature graphic; the Play account (D143). **2026-10-08: the first Android
      build (development, bc602593) compiled on the first try**, signed with a keystore EAS
      made (SHA-256 5D:02:45:...:E3:AC, SHA-1 89:8B:A7:E9:14:CC:23:31:65:AA:3D:1C:9D:9B:06:2C:E2:87:F1:05,
      read from the APK's v2 signing block). `assetlinks.json` is live with that SHA-256; add
      Play App Signing's SHA-256 once the app is on Play.
- [ ] **Native Google sign-in on Android (D129):** the browser flow crashed the Android build
      on the way back from Google (2026-10-09), so Android now uses the native sheet (7906dc8).
      Android OAuth client "RemitBridge Android (EAS key)" created by Claude with Angad's yes in
      Google Cloud project remittances-benchmarking (package org.remitbridgelabs.app, SHA-1
      89:8B:A7:E9:14:CC:23:31:65:AA:3D:1C:9D:9B:06:2C:E2:87:F1:05), 2026-10-09. Left: confirm
      on Angad's Android; add a second Android client with Play App Signing's SHA-1 once on
      Play. iPhone is set up (2026-10-01).
- [ ] **Angad's Android feedback, 2026-10-11 (D153-D156), all built and pushed:** the
      receipt result as two answers and two buttons, with details behind a toggle and a back
      arrow; 154 strings shortened in five languages; Android tabs in a native pager; the
      redaction rules leaving fine print, headings and toll-free numbers alone
      (`scan-receipt` redeployed). Left: Angad tries the new Android builds (development
      d41936d6, preview a5686cd5) for the swipe, and a real receipt for the black boxes; the
      iPhone needs a new build for the pager module only when its JS next updates past this.
- [ ] **Learn redrawn (D152, 2026-10-10):** zigzag path with side cards, walked trail, a
      flag at the top, one-row header, the newest post in Library. Checked in a web render
      only; left: Angad looks on both phones.
- [x] **Screenshots:** the store sets are in `docs/store/screenshots/` and uploaded to both
      stores' listings. The website's set (`site/screens/`) was deleted in the
      2026-10-18 cleanup.
- [ ] **Google Play developer account (D143):** on hold for an organization account in
      RemitBridge Labs' name (Angad, 2026-10-04), not a personal one through his dad. Needs the
      accepted Articles and a D-U-N-S number. Organization accounts skip the personal-account
      rule of a 12-tester, 14-day closed test.
- [ ] **Stores publish as RemitBridge Labs (D141):** once incorporated, get a D-U-N-S number,
      then convert the Apple account to an Organization (Apple Developer Support) and create
      or convert a Google Play Organization account, so RemitBridge Labs shows as publisher.
- [ ] **Disk space and memory.** 12 GB free on 2026-09-30; native builds and real store
      screenshots need 15–20 GB. With 8 GB of RAM, the simulator takes 1–2 minutes to boot.

### Watching and later

- [ ] **Remittance tax: final IRS regulations.** Still proposed on 2026-10-01 (Notice
      2026-52 extended penalty relief). Watched automatically: the weekly "Remittance tax
      rules" workflow fails and emails Angad when a final rule appears (D110); then update
      the formula against the final text.
- [ ] **Bank connections or receipt scanning for past transfers.** Manual entry only (D30).
- [ ] **Rate alerts (D113): live 2026-10-01** (migration pushed by Angad, smoke test 55/55,
      the sender reads it). Left: a real push needs the iPhone development build (Expo Go
      and simulators get no token).

### Done

- [x] Thank-you to Simon Bruins at Wise sent (it also declines the affiliate program).
      Done 2026-10-01.
- [x] `host.exp.Exponent` removed from Supabase's Apple client IDs, live and in
      `supabase/config.toml` (D116). Done 2026-10-01.

- [x] `GITHUB_DISPATCH_TOKEN` in Supabase (fine-grained, RemitBridge-App only, Actions read
      and write), checked against GitHub before saving: receipt photos on WhatsApp can start
      their worker, and price entries are checked in minutes. Done 2026-10-01.

- [x] Launch emails: `notify-route-launch` deployed and `RESEND_API_KEY` set (sending
      access, remitbridgelabs.org), checked against Resend before saving (D67). Done 2026-10-01.
- [x] Receipt model on Groq's free tier (D98): Qwen3.8 27B replaces OpenRouter's Qwen3 VL
      32B (retiring 2026-10-09); `GROQ_API_KEY` in Supabase and GitHub Actions, Zero Data
      Retention on, `scan-receipt` deployed. Benchmark, 20 synthetic receipts, text only
      (run 36800320699): model 82.3% accuracy, 93.0% precision; the misses are mostly
      free-tier 429s, not misreadings. Done 2026-10-01.
- [x] The two receipt migrations pushed by Angad; smoke test 52/52. Done 2026-09-30.
- [x] All seven migrations on `main` pushed by Angad (route requests, metrics, WhatsApp,
      receipts, the Wise provider row); smoke test 48/48, and the route board loads in the
      app. Done 2026-09-30.
- [x] Wise adapter on its Comparison API (D91): 20 live quotes passed the gate on the first
      local run; Scrape schedule on. Google brand verified and published: the sign-in page
      now says "RemitBridge App". Done 2026-09-30.
- [x] Flags for the nine request-only countries, from flagcdn.com with Angad's yes.
      Every country has one now. Done 2026-09-30.
- [x] Accessibility pass (D70): AA contrast, the largest text sizes (checked in English,
      Hindi and Vietnamese), VoiceOver announcements and headings, 44pt targets, Bold
      Text, offline prices, no press-and-hold-only actions. Done 2026-09-30.
- [x] Every string in `mobile/src/i18n/`, with the reviewer gate, Hind for Hindi, and
      drafts in Hindi, Spanish, Tagalog and Vietnamese (D69). Done 2026-09-30.
- [x] Onboarding rebuilt from the website's own elements and checked in the simulator
      (D62); Tools, Learn and Account lists as the website's divided index (D63).
      Done 2026-09-29.
- [x] Quote detail, saved comparisons, and TrueCost's "compare what $X gets today" link
      (D66). Done 2026-09-29.
- [x] Route requests, the route board and "Ask for a route" (D64), with launch emails
      (D67). Built 2026-09-29; migrations live 2026-09-30.
- [x] Admin metrics screen with a definition under every number and CSV export, from one
      database function (D65). Built 2026-09-29; migrations live 2026-09-30.
- [x] WhatsApp bot built and tested: parser, replies in English and Hindi, webhook with
      signature checks and a keyed hash in place of the number (D68). Built 2026-09-29;
      going live is Meta setup.
- [x] remitbridgelabs@gmail.com made an admin (Angad, 2026-09-29), so Add a price
      shows on its Account tab.
- [x] Email sign-in through Resend on remitbridgelabs.org, code template live
      (D53). Done 2026-09-28.
- [x] GitHub Actions secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set
      (piped from the Supabase CLI, never displayed); a scrape run read the database
      with them. Done 2026-09-28.
- [x] Admin "Add a price" screen, `manual_observations` table with RLS (26/26
      smoke checks), engine write-back of each outcome, Manual prices workflow, and the
      `process-prices` Edge Function (D54). Done 2026-09-28.
- [x] Country flags as bundled images in the pickers, fields and onboarding (D55).
      Done 2026-09-29.
- [x] App icon and splash: the website's bridge mark on brand green, for iOS (layered
      .icon), Android (adaptive + monochrome) and the splash (D56). Done 2026-09-29.
- [x] Store-required pages and the partner link, built as `site/` (home, privacy,
      support, `/p/<partner>` with a counted visit) (D57). Done 2026-09-29.
- [x] `site/` live at https://app.remitbridgelabs.org (Vercel project, root `site`;
      GoDaddy CNAME `app`), SSL valid, all pages 200; Privacy and Support linked from
      the Account tab. Done 2026-09-29.
- [x] The website's tools rebuilt in the app under Compare · Tools · Learn · Account:
      Fair rate, Scam check, TrueCost (with saved checks), Yearly cost, Rate history,
      Glossary, RemitBench (D58). Done 2026-09-29.
- [x] Landing page at app.remitbridgelabs.org rebuilt as a scroll story with a pinned
      phone, after hidewire.org (D59). Done 2026-09-29.
- [x] Sign in with Apple enabled in Supabase (native; app + Expo Go audiences) (D60).
      Done 2026-09-29.
- [x] Google sign-in: OAuth client, consent screen published, enabled in Supabase (D61).
      Done 2026-09-29.
- [x] graphify installed: CLAUDE.md rules, search hooks, and post-commit and
      post-checkout rebuild hooks. The graph builds once code exists. Done 2026-09-28.
- [x] PRD v0.4 read end to end. Decisions D1–D52 are recorded in
      `DECISIONS.md`. Done 2026-09-28.
- [x] Project docs set up and pushed to `origin/main`. Done 2026-09-28.
- [x] First build slice: formula (pinned to TrueCost), engine core, schema, and
      the Compare and How it works screens, plus CI. Done 2026-09-28.
- [x] Repo made private (D21). Done 2026-09-28.
- [x] Supabase linked (`gmzljjdnwndvqciqicbx`), both migrations applied, RLS smoke
      test 24/24, and the app reads the live project. Done 2026-09-28.
- [x] Onboarding with account creation, the Account tab with in-app deletion
      (the `delete-account` Edge Function), and far less text. Done 2026-09-28.
- [x] Compare has From/To dropdowns and a typed amount, estimated between
      checked amounts with the shared formula (D43). Done 2026-09-28.
- [x] No emoji, a restrained visual pass, then brand color in the website's
      vocabulary (D44, D47). Search inside the country dropdowns (D46). The country
      sheet's close button moved clear of Expo Go's dev button. Done 2026-09-28.

## Product rules that are also code rules

Everything below comes from the PRD. Breaking one of these rules is a bug, not
a style choice.

- **Never publish a number we can't verify.** A missing quote is better than a
  wrong one. A quote reaches users only after it passes the publish gate
  (PRD 9.7). Anything that fails is quarantined, not dropped silently.
- **Rank by amount received.** Never rank by fee, never use affiliate links,
  and never let a provider pay for placement.
- **Use one total-cost formula everywhere.** Use the TrueCost method: take the
  fee off first, apply the markup to the converted amount, convert pickup charges
  at the mid-market rate, and add the three. It lives in one canonical place,
  plus shared test cases that every language's copy must pass. No two surfaces
  may ever disagree about the same transfer.
- **Never move money.** No "send" button, and no holding or touching funds.
  RemitBridge gives information only.
- **Privacy.** Accounts are optional, and comparing works without one (D19).
  - Signed-in users can save comparisons and the past transfers they enter.
    Every user table has row-level security so only its owner can read it.
  - Deleting an account inside the app deletes all of that user's data.
  - Metrics are aggregate only.
  - On WhatsApp, store only a hashed phone number. The one exception (D94, Angad's yes on
    2026-10-01): while a receipt photo is being read, the number is kept encrypted for at
    most an hour, and deleted as soon as the reply goes out.
  - Delete the contact details from a route request once its launch
    notification has gone out.
- **Scraper conduct** is a reliability rule (PRD 9.12):
  - Public pricing only: no logins, account creation, CAPTCHA bypassing, or rotating proxies.
  - Per-domain concurrency of 1, with a delay between requests and jitter on the schedule.
  - An honest user agent that includes a contact email.
  - Users never trigger scraping. They read from the database.
  - A 403 or 429 is never retried. It goes to the blocked path and pauses the adapter.
- **If a provider's terms or robots.txt forbid automated access, don't build an
  adapter.** Record the provider in `docs/MANUAL_RESEARCH.md` for Angad to research.
- **Keep every raw response.** Every published number must trace back to an
  archived raw response.

## Words and voice

Visual register (D284, after both websites; D44, D103): no emoji, segmented controls over pill
chips. Pages start with mint light fading into white (`Wash`), a large semibold title set tight,
and dark text. Cards are white with a hairline and a soft shadow; rows that go somewhere share one
panel, and rows that state facts sit on the page, both with thin dividers. Buttons are full pills,
lit green. The one answer a screen is about gets the lit green panel (`Lit`), one per screen. No
chunky rims, no colored left edges, no capitals for section names. Few words: rows lead with the
app's own illustrations (`components/illustrations.tsx`, one style, money colours only) or, for
settings, a small ink symbol, never an icon in place of a label. Use tokens from
constants/theme.ts, never a hex value.

- Fewer words (D154): one fact per line. An explanation goes behind "Show the details" or into
  "What this does not tell you", not under every figure.
- American English is the source. Every string lives in `mobile/src/i18n/en.ts`, never
  inline in a screen; each other language is a full copy, shipped only once reviewed (D69).
- Use the terminology table in PRD 14.4: *mid-market rate*, *exchange-rate
  markup*, *total cost*, *amount received*, *provider*. Say *route* in the UI and
  *corridor* in docs and research.
- Page titles on the site never have an em-dash, and search descriptions sound like a person
  talking: "you" and "we", whole sentences, no list of topics (D345). The site build checks for dashes.
- Plain words and short sentences. No hype: never "Best deal!". The top standard result
  is "RemitBridge choice" (D179), ranked only by amount received.
- Every figure names its source and when it was checked, except on a provider's price screen (D313). Every tool gets a
  "What this does not tell you" section.

## Stack

- **Mobile app:** Expo (React Native, TypeScript), for iOS and Android. No web app.
  The pages the store requires (privacy policy, support, link handling) live on a
  remitbridgelabs.org subdomain served from this repo (D28).
- **Auth:** email code, Sign in with Apple, and Google, through Supabase Auth.
- **Metrics:** first-party events in Supabase, with the honesty and privacy rules in D31.
- **Supabase** (a new project, not the website's) for Postgres, storage (the raw
  archive), auth, and Edge Functions (the WhatsApp webhook). **No Clerk.**
- **Engine:** Python, run by GitHub Actions scheduled workflows. No Redis;
  state lives in Postgres (D13).
- **WhatsApp:** Meta Cloud API directly, not Twilio.
- **Receipt scanning:** OCR and redaction on the phone (ML Kit, Skia); the pipeline in
  `packages/receipt`; Qwen3.8 27B on Groq's free tier, only from the `scan-receipt` Edge
  Function (D73–D78, D98).
- **Maintainer alerts:** email to Angad.
- Use whichever language fits each part. Every part must use the same total-cost formula.
- **Look:** same as the website (D18). The website repo
  (`../RemitBridge-System-Labs---Website`) may be **read** for design tokens and
  the TrueCost formula. Never write to it.
- **Contact** (scraper user agent, methodology screen, every page): `CONTACT_EMAIL` in
  `site/site.config.json`, read everywhere (D141): hello@remitbridgelabs.org, which
  forwards to remitbridgelabs@gmail.com (the account behind every service).
- **Name:** RemitBridge Labs in full; RemitBridge for short. Never "charity", "501(c)(3)" or
  "tax-deductible" until Angad says the IRS approved it; "nonprofit corporation" only once
  `INCORPORATED` is true (D141).

## Secrets

- Never commit `.env` files or keys. Check `.gitignore` before adding
  anything that holds a secret.
- Never ask Angad to paste an API key into the chat. Keys go straight into the
  platform (`supabase secrets set`, GitHub Actions secrets, host env).
- The Supabase service-role key never goes into a browser bundle.
- Row-level security is what protects the data, not the UI. Write the policy
  before the feature, and test it with curl: extend and run
  `supabase/tests/rls_smoke.sh`. A denial only counts if Postgres returns `42501`;
  a bare 4xx can be a malformed request passing for a policy.

## Git

- Commit straight to `main`, and push to `origin` after each commit without
  asking (D24).
- Commit messages explain **why**, in prose, including what was tried and failed.
  Never claim a change the diff doesn't contain.
- Force-pushes and history rewrites need an explicit yes.
- Every commit is authored and committed as Angad Kochar only: no AI co-author trailers
  (Angad, 2026-10-17; history rewritten that day, old IDs in `docs/commit-id-map-2026-10-17.md`).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).


## Publication audit, 2026-10-14 (D180)

App-domain privacy/terms/support/overview and store drafts reflect the new features.
Remmy reporting, consent v2 and bank-funded agent price parity are in source, pending
Angad's remmy/whatsapp deploys. Updated Expo patches and Vitest; 785 tests, typecheck,
lint/site validation pass and Expo Doctor is 21/21. Full npm audit remains 70 advisories
(54 high, 16 moderate, no critical); not release-approved. Current gates and operator
commands: docs/launch-checklist.md; evidence: docs/store/publication-audit.md. Separate
marketing repository remains untouched, with docs/store/website-handoff.md prepared.
