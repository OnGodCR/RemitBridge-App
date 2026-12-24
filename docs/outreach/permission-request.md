# Permission request: pricing data

The request Angad sent from remitbridgelabs@gmail.com to each Tier 1 provider
(D52). Log every send and every reply in the table
at the bottom, and record any written permission in DECISIONS.md before building
an adapter.

## What was sent

Sent 2026-09-28 from remitbridgelabs@gmail.com, one email per provider. Most
got the standard version below. Wise's asked about its Comparison API instead,
Western Union's noted that its US terms are silent on automated access, and Xoom's
went to PayPal's media desk with a line saying so.

**Subject:** Question about showing {Provider} prices in a free comparison app

```
Hi {Provider} team,

My name is Angad Kochar, and I'm building RemitBridge, a free app that helps people in the US compare the cost of sending money to family abroad. We're starting with India, Mexico, the Philippines and Vietnam.

For each provider the app shows the fee and the exchange rate, then sorts the list by how much the recipient ends up with. There are no ads, affiliate links or paid placements, and the app never handles anyone's money.

I went through your terms of use and saw that automated access to your website isn't permitted, so I wanted to ask before doing anything. Would you be open to us checking {Provider}'s public quotes for those four countries on a light schedule? It would be a handful of amounts a few times a day, with our contact email in every request. If you already share a rate feed or API with comparison sites, we'd be glad to use that instead.

In the meantime, any {Provider} prices in the app will be ones someone looked up by hand on your public site, shown with the date and time they were checked.

If this should go to someone else on your team, I'd appreciate a pointer. Thanks for taking a look.

Best,
Angad Kochar
RemitBridge
remitbridgelabs@gmail.com
```

Wise's third paragraph:

```
I saw in your documentation that Wise offers a Comparison API for sites like ours. Your terms don't allow automated access to the website, so an official source is what we'd prefer anyway. Is the API open to a small free project, and if so, what does the process look like?
```

Western Union's third paragraph opened: "Your US terms don't say much about automated
access, but some of your other terms prohibit it, so I wanted to ask before doing anything."

## Where to send

Use each provider's own published contact. Don't guess addresses. Checked 2026-09-28;
"page" means the address was read on the company's own site, "release" means it
appears as the media contact on the company's own press releases.

| Provider | Send to | Where it's published | Sent | Reply |
|---|---|---|---|---|
| Wise | comparison@wise.com | Wise Platform Comparison API docs (the address for comparison sites) | 2026-09-28 | **Replied 2026-09-30** (Simon Bruins, simon.bruins@wise.com): the current Comparison API documentation is correct and we can use it, "if you are a considerate user it shouldn't be a problem". Later API versions will require authentication, so keep up with the docs. He also suggested partnerwise@wise.com for API questions and their affiliate program; the affiliate part doesn't apply (we never use affiliate links). Angad said to go ahead (2026-09-30): the `wise` adapter now uses the API for Wise's own quote only (D91). A thank-you reply is still Angad's to send. |
| Remitly | press@remitly.com | page: news.remitly.com, Contact | 2026-09-28 | No for now, 2026-11-23: they read it as a partner and affiliate application, and said the app is too new and has too little traffic. They would look again once it has steady use. Hand prices only |
| MoneyGram | media@moneygram.com | page: corporate.moneygram.com/contact, "Media inquiries" | 2026-09-28 | waiting |
| Western Union | media@westernunion.com | page: corporate.westernunion.com/media-contacts.html (our fetch was blocked; confirmed through search of that page) | 2026-09-28 | waiting |
| Xoom (PayPal) | mediarelations@paypal.com | page: newsroom.paypal-corp.com/contact, "General and U.S. local media inquiries" (no Xoom-specific contact exists) | 2026-09-28 | waiting (2026-09-28: the media desk's standard auto-reply, no answer yet) |
| WorldRemit (Zepz) | corpcomms@worldremit.com | page: zepz.io, press contact | 2026-09-28 | waiting |
| Ria (Euronet) | comms@riafinancial.com | release: Euronet's Ria press releases (e.g. the Sikhona acquisition) | 2026-09-28 | waiting |
| Paysend | press@paysend.com | release: "Media enquiries" on Paysend's own press release (paysend.com/news/rebrand-launch, read 2026-10-01); no partnerships address is published | 2026-10-01, by Claude at Angad's request | waiting. Its terms don't forbid reading the pages, so this one asks for a feed or endpoint instead: the public pages show one amount and one price for several ways of receiving (docs/MANUAL_RESEARCH.md). |
| Xe (Euronet) | Xe Help Centre request form (help.xe.com/hc/en-gb/requests/new); no press or partnerships email is published | Xe's contact page lists only chat (needs an account) and phone | 2026-09-28 | redirected (2026-10-06: Xe Care, Federico, ticket #26851453, said API questions go to data@xe.com or +1 416 214-5606 option 1, 9:00-5:00 EST; 2026-10-08: Claude emailed data@xe.com from hello@ asking for a Xe Money Transfer quote feed, a nonprofit tier, or permission for light checks of public quotes, signed as RemitBridge Labs, a Washington nonprofit corporation) |

Follow-ups sent 2026-10-04 at Angad's request (earlier than the 2026-10-12 reminder), by Claude from the RemitBridge Gmail, as replies in each original thread: Remitly, MoneyGram, Ria, WorldRemit, Xoom (PayPal media desk), Western Union, and Xe by replying to ticket #26724746 as its auto-reply asks. Each restates the ask (light-schedule checks or a feed/API), says prices are entered by hand until then, asks for a pointer, and signs as RemitBridge Labs, hello@remitbridgelabs.org. Paysend (asked 2026-10-01) not followed up yet. Next nudge: 2026-10-12 if still silent. Ria and Xe are both Euronet companies. If neither answers, one
follow-up to Euronet corporate communications covers both.

**Second follow-ups, 2026-10-11** (Angad: "send follow-up emails to every single one of the
companies"), sent by Claude from hello@remitbridgelabs.org as replies in each existing
thread, after checking that none had replied: Remitly, MoneyGram, Western Union, Xoom (PayPal
media desk), WorldRemit, Ria, Paysend, Xe (data@xe.com), Viamericas, Instarem, Pangea,
Félix Pago, Taptap Send and BOSS Money. 14 in all; Wise already said yes. Each says RemitBridge
Labs is now a Washington nonprofit corporation, asks for a rate feed or API or an okay for
light checks of public prices, and asks for the right person. The variations:
- Paysend: its pages can't be verified, so a feed or endpoint.
- Félix: prices only in WhatsApp, so a feed.
- Instarem: says we read its public quote page and are about to cover more of its countries.
- Pangea and Taptap Send: asks the support inbox to pass it on.
Next step if still silent by 2026-10-25: stop emailing press desks and look for a named
partnerships person (LinkedIn or the company's site) for each.

## Round 2: shorter ask to more providers (2026-10-04)

At Angad's request ("make the cold email shorter and more to the point"), sent by Claude from
hello@remitbridgelabs.org on 2026-10-04, about 90 words instead of 220. Addresses are each
company's own published contact (read on its site or its press releases that day). Skipped:
Intermex (being bought by Western Union, already asked) and Sendwave (same company as
WorldRemit, already asked).

**Subject:** Listing {Provider} in a free remittance comparison app

```
Hi {Provider} team,

I run RemitBridge, a free app that shows people in the US how much their family actually receives when they send money abroad. There are no ads, affiliate links or paid placements: providers are ranked only by the amount received.

We'd like to include {Provider}. Do you have a rate feed or API we could use? If not, would you be okay with us checking your public prices a few times a day?

Who would be the right person to talk to about this?

Thanks,
Angad Kochar
RemitBridge Labs
hello@remitbridgelabs.org
app.remitbridgelabs.org
```

Instarem's version says we already read its public quote page (its terms allow it) and asks
whether that's okay and whether it has a feed. Félix's says its prices live in WhatsApp, so
only a feed would work. Pangea's and Taptap Send's go to support inboxes and ask to be passed
to partnerships.

| Provider | Sent to | Where it's published | Sent | Reply |
|---|---|---|---|---|
| Viamericas | press@viamericas.com | corporate.viamericas.com/press-media | 2026-10-04 | waiting |
| Instarem (Nium) | press@nium.com | nium.com/contact-us, "Media inquiries" | 2026-10-04 | waiting |
| Pangea | help@gopangea.com | pangeamoneytransfer.com/help (no press address on its site) | 2026-10-04 | waiting |
| Félix Pago | holafelix@us.felixpago.com | felixpago.com/en/help | 2026-10-04 | waiting |
| Taptap Send | support@taptapsend.com | help.taptapsend.com, "How do I contact Taptap Send" | 2026-10-04 | waiting |
| BOSS Money (IDT) | william.ulrey@idt.net | IDT's own press releases (idt.net), corporate communications | 2026-10-04 | waiting |

## From 2026-10-08: signing as an incorporated nonprofit

RemitBridge Labs is a Washington nonprofit corporation (D146). Emails now sign:

```
Angad Kochar
Founder, RemitBridge Labs
A Washington nonprofit corporation
hello@remitbridgelabs.org
https://app.remitbridgelabs.org
```

and say "I run RemitBridge Labs, a Washington nonprofit corporation" where the old template
said "I run RemitBridge". Never "charity", "501(c)(3)" or "tax-deductible" (D141).

## 2026-10-12: inbox check

- **Xoom (PayPal):** the 2026-10-11 follow-up to mediarelations@paypal.com **bounced**. PayPal's
  media desk now runs through Asana, which answered "Your email could not be delivered ...
  contact the recipient via an alternative channel". Next: the contact form on
  newsroom.paypal-corp.com/contact, or a named PayPal or Xoom partnerships contact.
- **No other provider has replied** to the 2026-10-11 follow-ups yet.
- **Groq** (nonprofit-tier request, 2026-10-12) sent only an automatic reply: Developer Tier
  onboarding is paused for capacity, and only dedicated enterprise deployments are being
  discussed. No nonprofit tier on offer; the free tier stays (free-tier only, per Angad).

