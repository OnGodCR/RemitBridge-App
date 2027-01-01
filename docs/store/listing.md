# Store listings: what to paste (D123)

Everything the App Store and Google Play ask for, drafted so the account holder can paste it
under the intended RemitBridge Labs organization accounts. Organization verification and D-U-N-S remain release gates. Answers
follow `site/privacy.html` exactly. If the app or the policy changes, change both.

Character limits are the stores' own, and every field below fits.

## Shared

| Field | Value |
|---|---|
| App name | RemitBridge: Remittance Rates (29 of 30, both stores; D342). Until 1.5.0 is live, both stores still say "RemitBridge: Compare Transfers" |
| Bundle ID / package | `org.remitbridgelabs.app` (both stores) |
| Category | Finance (Apple secondary: Education) |
| Price | Free. No in-app purchases, no ads, no subscriptions |
| Support URL | https://app.remitbridgelabs.org/support |
| Privacy policy URL | https://app.remitbridgelabs.org/privacy |
| Terms of use URL | https://app.remitbridgelabs.org/terms (D141) |
| Marketing / website URL | https://app.remitbridgelabs.org |
| Contact email | `CONTACT_EMAIL` in `site/site.config.json`: hello@remitbridgelabs.org (forwarding confirmed) |
| Developer / seller name | Comes from the developer account, not from here: today Angad's dad's name (individual accounts, D134). It becomes RemitBridge Labs only with Organization accounts, which need the corporation's D-U-N-S number (D141, D146). Publish only after the conversion, so the seller is the corporation, not a person |
| Copyright | 2026 RemitBridge Labs |

## App Store

**Subtitle** (30 max, this is 27):

```
Compare money transfer fees
```

**Promotional text** (170 max, this is 169):

```
Check exchange rates for sending money from the US to India, Mexico, the Philippines and more. Compare what your family would receive from each provider before you send.
```

**Keywords** (100 max, no spaces after commas; words already in the name or subtitle are left out, because Apple counts those anyway):

```
send,exchange,currency,converter,calculator,dollar,peso,remit,usd,inr,php,india,mexico,philippines
```

**Description** (4000 max; both stores. Angad approved the story on 2026-10-17; the headings and country list were added 2026-12-23 for search, D210; the first paragraph was rewritten from real searches, D342):

```
RemitBridge compares money transfer apps before you send money abroad. Check exchange rates and remittance fees to send money from the US to Mexico, India, the Philippines, Canada and more than 100 countries in all, or from more than 30 other countries. Pick an amount, and see how much your family would receive from each provider, with the fee and the exchange rate counted together. It's free, there are no ads, and you don't need an account to compare.

Say you send $300 home every month. The app shows a $3.99 fee, so that feels like the cost. But the exchange rate it gives you is lower than the real one, and that gap can take more than the fee does. Over a year, it adds up to money your family never sees.

RemitBridge shows you that gap.

COMPARE TRANSFERS
Providers are ranked by how much actually arrives. The one at the top is marked RemitBridge choice. No company can pay to be there, because none of them pay us anything. Tap any price to see the fee and the exchange-rate markup split apart, with a link to the provider's own website. Prices are for paying from a bank account.

CHECK A RECEIPT
Already sent money? Take a photo of the receipt. Your name, address and account numbers are covered on your phone before anything leaves it. Then you'll see what that transfer really cost, whether the 1% federal remittance tax was charged right, and what you could have kept with another provider.

ASK REMMY
Remmy is the assistant in the app. It answers from the prices we've checked and can take you to the right screen. It's an AI, so it can get things wrong, and it isn't financial advice.

LEARN AND PLAN
Short lessons and games cover rates, fees, markups and scams. There are tools to convert currencies, check a rate, see how often each company pays the most, catch a typo in bank details, look over a message asking for money, and add up a year of remittances. You can also set an alert for when a provider's price reaches your target.

WHERE IT WORKS
RemitBridge covers sending from the US to more than 100 countries, including India, Mexico, the Philippines, Vietnam, Pakistan, Nepal, Bangladesh, Guatemala, Colombia, Ghana, Nigeria and Kenya. You can also compare sending from more than 30 other countries, such as Canada, the UK, Australia, Germany, Spain, the United Arab Emirates and Japan. On some routes, only one company has a price so far.

WHAT IT WILL NEVER DO
It never sends or holds your money, and there's no send button. There are no affiliate links. We don't make anything when you pick a provider.

RemitBridge is made by RemitBridge Labs, a nonprofit corporation. Prices change, so check the final amount with the provider before you send.
```

**What's New, both stores** (1.5.0; 354 of 500; all four languages are in `mobile/store.config.json`. Each store already has 1.4.0, so they share one text):

```
You can now share a comparison with your family as a picture. Tap Share under the results, then pick WhatsApp, Messages or any other app.

The button on a price now opens that company's page for your route, when it has one, instead of its home page.

Also new in Account: send RemitBridge to family or friends, or rate it. Good or bad, your review helps.
```

**What's New** (1.4.0, App Store; all four languages are in `mobile/store.config.json`):

```
You can now compare sending from more than 30 countries, to more than 100. On some newer routes, only one company has a price so far.

New in Tools: a currency converter, a page for each company that shows how often it pays the most, and a check that catches typos in bank details. Tell the app which company you use, and Compare shows how it did.

Compare also shows how long the money takes, when we know. And it no longer gets stuck loading when you switch countries.
```

**Google Play's other languages**: Spanish (Latin America, es-419), Vietnamese (vi) and Hindi (hi-IN). Copy each title and description from `mobile/store.config.json` (`es-MX`, `vi` and `hi`), where they're written once. Their first paragraphs changed for 1.5.0 (D342); their titles and these short descriptions did not: "Compara comisiones y tipos de cambio antes de enviar dinero al extranjero.", "So sánh phí chuyển tiền và tỷ giá trước khi gửi tiền ra nước ngoài." and "विदेश पैसे भेजने से पहले फ़ीस और एक्सचेंज रेट की तुलना करें।"

**What's New on Google Play** (1.4.0; 500 max, this is 432. Google Play goes from 1.2.0 straight to 1.4.0, so it includes 1.3.0's price screen):

```
You can now compare sending from more than 30 countries, to more than 100. On some newer routes, only one company has a price so far.

Tap a price to see what arrives, where the money goes, and a button to the company's own website.

New in Tools: a currency converter, a page for each company that shows how often it pays the most, and a check that catches typos in bank details.

Amounts typed with a comma, like 250,50, now work.
```

**What's New** (1.3.0, iPhone only):

```
You can now compare sending from the US to more than 50 countries, and from Canada, the UK, Australia, Germany, Singapore and a few other places too.

Tap a price and the screen is much simpler. You see what arrives, where the money goes, and a button to the provider's own website.

There are more providers at every amount. Rate alerts now start only from prices we check ourselves, and amounts typed with a comma, like 250,50, work.
```

**What's New** (1.2.1, iPhone only):

```
Fixed RemitTok playing two videos at once. Now you only hear the one you're watching.
```

**What's New** (1.2.0):

```
The whole app has a cleaner look. Everything is where you left it, it's just easier on the eyes, and the best price stands out right away.

RemitTok got better too. Hold a video to play it at double speed, like the ones that helped, and leave a comment if you have a question or a story of your own.
```

### App Privacy ("nutrition label")

Tracking: **No**. The app doesn't track people across other companies' apps or websites.

| Data type (Apple's name) | Collected | Linked to the person | Used for tracking | Purposes |
|---|---|---|---|---|
| Contact Info: Email Address | Yes, with an account; or given on a route request (deleted once the launch email is sent) | Yes | No | App Functionality, Developer's Advertising or Marketing (the opt-in newsletter, D169) |
| Contact Info: Name | Yes, if given or shared by Apple/Google | Yes | No | App Functionality |
| Financial Info: Other Financial Info (saved transfers, receipt values) | Yes | Yes for saved items; No for scanned receipts | No | App Functionality, Analytics (receipt totals) |
| User Content: Photos or Videos (the covered receipt photo, kept only with "Keep for research") | Yes | No | No | App Functionality, Other Purposes (research totals) |
| User Content: Other User Content (saved comparisons, notes, submitted suggestions and reported AI replies) | Yes | Yes for saved items; suggestions/reports have no attached account ID but may contain personal text | No | App Functionality, Other Purposes (moderation) |
| Identifiers: User ID (account, and the random install ID) | Yes | Yes | No | App Functionality, Analytics |
| Identifiers: Device ID (notification token, for rate alerts) | Yes | Yes | No | App Functionality |
| Usage Data: Product Interaction | Yes | Yes when signed in; otherwise pseudonymous install ID | No | Analytics |
| Diagnostics: Other Diagnostic Data (Remmy failures/limits) | Yes | Pseudonymous install ID; treat as linked unless identity is irreversibly removed | No | App Functionality, Analytics |

Not collected: location, contacts, browsing or search history, health, sensitive info,
purchases, advertising data.

Remmy chat text and recent history reach our backend and Cloudflare/Groq for immediate processing. Apply Apple's collection definition to transient processing, but declare retained suggestions/reports as user content and operational diagnostics. Do not omit data merely because accounts are optional. Installation IDs can remain after account deletion. Check the final SDK inventory and production configuration before completing the form.

Reviewed against current Apple guidance on 2026-10-14; final forms must match the submitted build:

- **Third-party AI (5.1.2(i)):** the covered receipt text, and sometimes the covered photo,
  can go to Groq's model. The scan screen says so every time, and the app asks once, with
  Allow / Not now, before the first receipt is sent. The policy says the same.
  Remmy, the in-app assistant (D175), sends what the person types to Cloudflare's or Groq's
  model; it asks the same way, once, before the first message, and says under the chat
  box that it uses an AI model.
- **Account deletion (5.1.1(v)):** in the app, Account > Delete account. For Sign in with
  Apple accounts, the app gets a fresh code from Apple's sheet and the server revokes the
  grant through Apple's REST API (needs the `APPLE_*` secrets).
- **Sign in with Apple (4.8):** offered alongside Google and email, first in the list.
- **Privacy manifest:** the build assembles the app's PrivacyInfo.xcprivacy from every
  library's own (React Native's "Privacy Manifest Aggregation"); inspect the final merged archive for required-reason declarations used by app and SDK code. Do not assume source configuration proves the manifest is complete. Tracking: none, so no App Tracking Transparency prompt.
- **Permissions:** camera and photos only when scanning, notifications only when turning
  on an alert, each with a purpose string; no location, microphone or contacts.
- **Privacy policy:** linked in App Store Connect and in the app (Account > Privacy policy).

**Sharing (1.5.0, checked against both stores' rules 2026-12-31, D348): no answers change.** The picture is made on the phone and goes only where the person sends it, so neither store counts it as collected or shared by us. Taps on Share (`compare_shared`, `app_shared`) are Product Interaction on Apple's form and App interactions on Google's, both already declared. Adding to Photos collects nothing. Google Play has no new permission to declare. If Apple asks for proof that we may show Wise's prices (guideline 5.2.2), attach the email from Simon Bruins at Wise, 2026-09-30, logged in `docs/outreach/permission-request.md`.

### Age rating

Complete the current App Store Connect questionnaire truthfully for the submitted build,
including AI/chat capabilities, safety controls and linked content. Do not answer None to
all questions or promise a 4+ result. Use the rating Apple calculates and any required
regional declarations. Made for Kids stays off. Accounts require age 13+, while Play's
intended audience is adults sending money. These are separate from the content rating.

### Notes for App Review

```
RemitBridge is a free information tool. It compares the cost of sending money to family abroad, from the US and 41 other countries, and never moves money: there is no send button, no payments and no affiliate links.

No account is needed: open the app, go to Compare, and prices load for the US to more than 100 countries, including India, Mexico, the Philippines and Vietnam. Signing in (email code, Sign in with Apple, or Google) is optional and enables saved comparisons, manually entered transfers and rate alerts. Scans do not require an account.

Scan (the second tab, after Compare) reads a photo of a money-transfer receipt. To test it without a receipt of your own, open this sample on another screen and photograph it, or save it to Photos and use "Choose a photo": https://app.remitbridgelabs.org/review/sample-receipt.jpg (every name and number on it is made up). Personal details are covered on the phone before anything is sent. When our own rules can't read a figure, the covered text (and sometimes the covered photo) goes to Groq's AI model with zero data retention; the app asks permission before the first receipt is sent.

Creating an account first asks for a year of birth (a neutral age screen; accounts are for 13 and older). The year is never stored or sent.

The WhatsApp tab links to our WhatsApp bot (+1 601-980-1089), which answers the same price questions in a chat.

Prices come from Wise's API (with Wise's written permission), which also gives its estimates for other providers, and from prices checked by hand. Tap a price for its cost breakdown and a link to the provider's own page for that route (no affiliate links). Compare shows bank-account funding only. RemitBridge choice marks the highest listed standard amount received; promotions are separate. A hand-checked price stays listed until a newer one replaces it.

Remmy: tap the assistant, allow the AI disclosure, and ask "open account settings", "compare 500 to India" or "start a lesson about scams". Saving requires a separate tap and optional sign-in. Use Report reply below an AI answer; cancel sends nothing, confirm submits only that answer for moderation. AI limits can make replies unavailable; the rest of the app still works.

Signing in: on the Account tab choose Continue with email and enter the review address given in the sign-in details; a password field appears in place of the code. Use the password given there.

Account deletion: Account > Delete account.
Contact: hello@remitbridgelabs.org

New in 1.5.0: Share, under Compare's results, draws a picture of the top three companies on the phone and opens the system share sheet. It uses only prices from Wise's API. Nothing is uploaded. Save Image there is the only use of the add-to-photos permission. Account has Share RemitBridge (a link to the app) and Rate RemitBridge (opens the App Store review page; nothing is offered for a review).

Also in the Tools tab and all free: a currency converter (mid-market rates from Frankfurter), a page for each company worked out from the prices Compare shows, and a check of the format and check digits of an IBAN, CLABE, IFSC, SWIFT code or US routing number. That check runs on the phone; what's typed is not saved or sent.

RemitTok: a feed of our own short videos about fees, exchange rates and scams. Tap the video button at the top of Compare and swipe up for the next one. Every video is made by RemitBridge Labs, and people can't upload any.

New in 1.2.0: signed-in people can like a video or leave a comment (user-generated content). To test it, sign in with the review account and open the comments on any video. Every comment is filtered before it is posted, and its menu has Report and Hide this person. Two reports hide a comment until we look at it, and we can delete comments and stop an account from commenting. The rules are in our terms: https://app.remitbridgelabs.org/terms
```

Export compliance: answered in the app's config (`usesNonExemptEncryption: false`), so App
Store Connect won't ask on each upload. The app uses HTTPS, and encrypts its own sign-in
session on the phone with the operating system's AES (CryptoKit on iOS, through expo-crypto,
D135): encryption that only protects the app's own data is exempt, so the answer stays no.

**Other languages on the App Store** (2026-12-23, D214): Spanish (Mexico), Vietnamese and Hindi pages, each with its own name,
subtitle, keywords and description, in `mobile/store.config.json`. Written by Claude; Angad said Spanish and Vietnamese are fine
without another reader. Apple has no Tagalog store page. The pictures fall back to the English ones.

## Google Play

**Short description** (80 max, this is 80):

```
Compare money transfer apps, fees and exchange rates before you send money home.
```

**Full description**: the App Store description above (it fits Play's 4000 too).

### Data safety

- Is data collected or shared? **Collected: yes. Shared: no.** Supabase, Resend, Expo,
  Apple, Google, Cloudflare and Groq process data on RemitBridge's behalf, which Google counts as
  service providers, not sharing.
- Is all data encrypted in transit? **Yes.**
- Can people ask for their data to be deleted? **Yes**: in the app (Account > Delete
  account) and by email. Account deletion URL for the form:
  https://app.remitbridgelabs.org/support

| Data type (Google's name) | Collected | Optional | Purposes |
|---|---|---|---|
| Personal info: Email address | Yes | Yes (accounts are optional) | Account management, App functionality, Developer communications (the opt-in newsletter, D169) |
| Personal info: Name | Yes | Yes | App functionality |
| Personal info: User IDs | Yes | No (a random install ID) | Analytics, App functionality |
| Financial info: Other financial info | Yes | Yes | App functionality, Analytics |
| Photos and videos: Photos | Yes | Yes (only when scanning; kept only with consent) | App functionality, Analytics |
| App activity: App interactions | Yes | No | Analytics |
| App activity: Other user-generated content (Remmy prompts/history, suggestions and reported replies) | Yes; chats processed ephemerally, suggestions/reports retained | Yes | App functionality, Fraud prevention/security, Analytics (moderation) |
| App info and performance: Diagnostics | Yes | No | App functionality, Analytics |
| Device or other IDs | Yes | Yes (rate alerts only) | App functionality |

Not collected: location, contacts, audio, calendar, health, web browsing, purchase history.

Declare chat input even when processed ephemerally, following the form's ephemeral-processing question. Use Other user-generated content for AI chat and reports; classify any developer-support messages in the category the current form specifies. Random install IDs are mandatory operational identifiers, not only optional alert tokens. Recheck each service-provider sharing exemption against actual contracts; do not treat every third party as exempt automatically.

### Financial features declaration

Complete the current financial-features declaration for the informational comparison,
financial education and calculators actually provided. Do not automatically choose no
financial features. If the form's available categories require Other, describe these
functions and explain that RemitBridge does not execute transfers, hold funds, lend or
invest. Resolve the console's classification before submission.

### Content rating (IARC questionnaire)

- Category: **Reference, News, or Educational**.
- Violence, sexuality, language, controlled substances, gambling: **No** to all.
- Do users interact or exchange content with each other? **No.**
- Does the app share the user's location? **No.**
- Does the app allow digital purchases? **No.**
- Declare AI-generated answers and reporting/safety controls wherever asked. Use the assigned result, not a predetermined rating.

### Target audience and content

- Target age group: **18 and over** (people sending money). This keeps the app out of the
  Families program, which it isn't designed for.
- Contains ads: **No.**
- Government app: **No.** News app: **No** (the blog is learning material).

### App access (Sign in details)

Entered by Angad 2026-10-17: Yes, parts are restricted; name "App Review account", username
review@remitbridgelabs.org, the password he set (never written here), and these instructions:

> On the first screen tap "I already have an account", then "Continue with email", and enter
> review@remitbridgelabs.org. A password field appears for this address only; enter the
> password above and tap Sign in. Compare, Learn, Remmy and receipt scanning also work
> without signing in. A sample receipt for Scan:
> https://app.remitbridgelabs.org/review/sample-receipt.jpg

Apple's App Review Information takes the same account and text.

### Advertising ID

"Does your app use advertising ID?" **No.** The app has no ads and no analytics SDK, and
the build blocks the `AD_ID` permission so no library can add it.

### Store settings and graphics

- App category: **Finance**. Tags: Finance, Personal finance (Google has no money-transfer tag; checked 2026-12-23).
- Screenshot order: compare, true cost, scan, Remmy, WhatsApp, games, learn, yearly cost. Until 2026-12-23 the live page showed yearly cost first and Compare fifth.
- Video: the trailer, https://www.youtube.com/watch?v=mrIK1KUyOSg.
- Contact: hello@remitbridgelabs.org, website https://app.remitbridgelabs.org.
- App icon: `docs/store/play-icon-512.png` (512 × 512).
- Feature graphic: `docs/store/play-feature-graphic.png` (1024 × 500).
- Phone screenshots: 2 to 8, PNG or JPEG, each side 320 to 3840 px, and the long side no
  more than twice the short side. Take them on the Android phone (Play wants the Android
  app as it looks there); most phones' screenshots fit, but a 20:9 phone's full-height shot
  is over 2:1, so crop a little from the bottom.

### First release

App bundle: the production build's `.aab` from EAS (signed with the upload key EAS holds;
choose Google-generated app signing key when Play Console asks). Release name: use the new production version and actual auto-incremented build number. Older builds predate Remmy and must not be submitted.
Release notes:

```
First release. Compare what it costs to send money from the US to more than 20 countries, ranked by how much your family receives. Scan a transfer receipt to see what it really cost.
```

After the first upload, copy Play App Signing's SHA-256 and SHA-1 (Setup > App signing)
to Claude: the SHA-256 goes into `site/.well-known/assetlinks.json` (links open the app) and
the SHA-1 into a second Android sign-in client in Google Cloud (Google sign-in keeps working
on Play installs).

### Closed test (required before the first public release)

Only for a personal account; the organization account in RemitBridge Labs' name (D143)
skips it. New personal accounts must run a closed test with **at least 12 testers, opted in for 14
days in a row**, before applying for production. Message for testers:

```
Thanks for testing RemitBridge! It shows what it really costs to send money abroad.

1. Join the test with the link I sent, using the Google account on your Android phone.
2. Install RemitBridge from the Play Store page the link opens.
3. Keep it installed for at least 14 days, and open it a few times: try Compare, a tool or two, and Learn.
4. If anything looks wrong or confusing, tell me what you were doing and what you expected.

You don't need an account, and the app never asks for money or bank details.
```

## Pictures (2026-12-23, D217)

Eight, in this order: the opening in two halves (1 and 2 must stay side by side, in order), Compare (Remmy spills into it from
picture 2), hidden costs, Remmy, receipt, WhatsApp, games. Angad approved them on 2026-12-23. Google
Play's went live that day (D218); Apple's went in with 1.1.0 (2026-12-25). In `marketing/store-pictures/pictures/`: `iphone-6.9` (1320 x 2868), `ipad-13` (2064 x 2752), `play-phone`
(1080 x 1920), `play-tablet` (1440 x 2560, both tablet sizes) and `play-feature-graphic.png`. The screens in `screens/` are
real, captured with live prices on 2026-12-23 by `capture.mjs`. `eas metadata:push` uploads Apple's; Google Play's go in by
hand. `iphone-6.3` (1206 x 2622) is the same set for medium iPhones, resized with `sips -z 2622 1206`; without it Apple keeps whatever is in that slot. Redraw: `node marketing/store-pictures/remmy3d.mjs` (Remmy), then
`node marketing/store-pictures/render.mjs marketing/store-pictures/screens marketing/store-pictures/pictures`.

**Redrawn for 1.4.0 (D330, 2026-12-31):** picture 4 shows the new price screen, with the price the other English pictures already have.
Spanish, Vietnamese and Hindi now have their own sets, in `pictures/es`, `pictures/vi` and `pictures/hi`: seven pictures each, without
Remmy, since nobody has asked the live Remmy in those languages. Spanish and Vietnamese end with the bank details check, because the
words in their games are still in English. Not uploaded anywhere yet. To redraw one: `capture-language.mjs`, then
`LANG_CODE=es node marketing/store-pictures/render.mjs <screens> <out>`; `offline.mjs` says what has to be running.

## Older screenshots (from a development build, D59)

- **iPhone 6.9" (required):** 1320 × 2868, captured 2026-10-12, now requiring refresh for Remmy, games and revised Compare, in
  `docs/store/screenshots/iphone-6.9/`: Scan, Compare, a quote's detail, Yearly cost, Learn,
  WhatsApp.
- **Android phone:** see Store settings and graphics above.
- **Play feature graphic:** done, `docs/store/play-feature-graphic.png`.
- No device frames needed; no Expo Go dev button in any shot.

## Final submission gates (2026-10-14)

See [launch-checklist.md](../launch-checklist.md). These are drafts for the account holder,
not evidence that console forms, legal review or signed production builds are complete.
Refresh screenshots from the actual production UI, include Remmy and its safety/reporting
controls in review instructions, and verify all legal URLs without signing in.

Primary policy references:
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), especially 5.1.1 and 5.1.2.
- [Apple App Privacy definitions](https://developer.apple.com/app-store/app-privacy-details/).
- [Google Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en).
- [Google AI-generated content](https://support.google.com/googleplay/android-developer/answer/13985936?hl=en).

## RemitTok comments (D281): change these before the next submission

People can now post comments others read, so earlier answers are out of date.

- **Apple, age rating:** done 2026-12-27: user-generated content yes, social media no (comments sit under our own videos and don't spread through a feed), shared location no, dating no. Still 13+. Apple says it won't sell the app in Afghanistan and Morocco with these answers.
- **Apple, App Privacy, Other User Content:** checked 2026-12-27, already declared as linked, no tracking, App Functionality, so nothing to change. It covers RemitTok comments and likes, linked to the account, no tracking, App Functionality.
- **Apple, review notes:** comments are filtered before posting; every comment has Report and Hide this person; two reports hide a comment; admins delete comments and stop accounts; contact is on the support page and in the terms.
- **Google Play, content rating (IARC):** done 2026-12-27 (Angad agreed to the terms): people interact yes; block, report and moderation yes; online content yes; everything else no. Everyone / PEGI 3, with "Users Interact".
- **Google Play, Data safety, Other user-generated content:** collected, linked, optional, App functionality. Comments are public.
- **Google Play, user-generated content policy:** terms are agreed to at sign-in, and reporting and blocking are in the app.
- **DMCA agent (D164):** this question matters now, because people post public content.
