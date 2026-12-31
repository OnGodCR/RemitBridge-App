// What every country page has in common. The words that are only true of one country live in its
// own file. Look: the landing page's (landing.css), plus countries.css.

const APP_STORE = 'https://apps.apple.com/us/app/remitbridge/id6828251107';
const PLAY = 'https://play.google.com/store/apps/details?id=org.remitbridgelabs.app';
const RPW = 'https://remittanceprices.worldbank.org';

export const usd = (n) => `$${n.toFixed(2)}`;
/** The one total-cost formula's first step: the fee comes off, then the rate applies (packages/formula). */
export const arrives = (sent, fee, rate) => (sent - fee) * rate;
/** Rounded to the whole rupee or peso. en-US commas, as the app writes them. */
export const local = (n, sign) => `${sign}${Math.round(n).toLocaleString('en-US')}`;

const badges = `<div class="badges">
        <a class="appstore" href="${APP_STORE}"><img src="/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a>
        <a class="play" href="${PLAY}"><img src="/google-play-badge.png" alt="Get it on Google Play" width="194" height="75"></a>
      </div>`;

const words = (text) => text.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');

/**
 * PRICES. This is the one place on the page for what $200, $500 and $1,000 would deliver with each
 * company. It holds no company's price today: every current one comes from Wise's API, and Wise
 * said yes to the app, not to web pages (D321). To show them, give this function
 *   prices = [{ amount, checkedAt, rows: [{ company, arrives, fee, rate, checkedAt, source }] }]
 * from the database at build time, ranked by amount received, with nothing older than 48 hours, no
 * first-transfer offers, and the whole section left as it is now when fewer than three are left.
 */
function pricesSection(c) {
  return `<section aria-labelledby="today">
    <div class="wrap">
      <div class="band today">
        <h2 id="today">Today’s prices are in the app</h2>
        <p class="lead">Type an amount. Companies are ranked by how many ${c.money} arrive, with the fee and the exchange rate counted together.</p>
        ${badges}
        <p class="or">On a computer? Our <a href="https://www.remitbridgelabs.org/fair-rate">Fair rate tool</a> shows the market rate, and what a markup would take from it.</p>
      </div>
    </div>
  </section>`;
}

/** Bars share one scale, so the longest is the full width. */
function bars(title, rows, max) {
  return `<div class="bars">
          <h3>${title}</h3>
          <dl>${rows
            .map(([name, pct]) => `
            <div><dt>${name}</dt><dd><i style="width:${((pct / max) * 100).toFixed(1)}%"></i><b>${usd(pct * 2)}</b></dd></div>`)
            .join('')}
          </dl>
        </div>`;
}

function costSection(c) {
  const s = c.survey;
  const max = Math.max(...s.paidBy.map((r) => r[1]), ...s.receivedBy.map((r) => r[1]));
  return `<section aria-labelledby="cost">
    <div class="wrap">
      <h2 id="cost">${c.costTitle}</h2>
      <p class="lead">${c.costLead}</p>
      <div class="cost">
        <div class="lit">
          <p class="big">${usd(s.total * 2)}</p>
          <p>was the average cost of sending $200 from the US to ${c.name}, in a 2025 survey.</p>
          <div class="split" aria-hidden="true"><i style="flex:${s.fee}"></i><i style="flex:${s.rate}"></i></div>
          <dl class="parts"><div><dt>The fee you’re shown</dt><dd>${usd(s.fee * 2)}</dd></div><div><dt>Hidden in the exchange rate</dt><dd>${usd(s.total * 2 - Number((s.fee * 2).toFixed(2)))}</dd></div></dl>
        </div>
        <div class="how">
        ${bars('By how you pay', s.paidBy, max)}
        ${bars(`By how it’s received`, s.receivedBy, max)}
        </div>
      </div>
      <p class="dated">Averages of ${s.services} services checked from July 8 to September 10, 2025, not today’s prices. Source: <a href="${RPW}">The World Bank, Remittance Prices Worldwide</a>, available at http://remittanceprices.worldbank.org. The dollar amounts are our arithmetic.</p>
    </div>
  </section>`;
}

const arriveSection = (c) => `<section aria-labelledby="arrives">
    <div class="wrap">
      <h2 id="arrives">${c.waysTitle}</h2>
      <p class="lead">${c.waysLead}</p>
      <div class="ways">${c.ways
        .map((w) => `
        <article class="way">
          <h3>${w.title}</h3>
          <p>${w.text}</p>
          <div class="slip"><h4>${w.needTitle ?? 'Ask your family for'}</h4><ul>${w.need.map((n) => `<li>${n}</li>`).join('')}</ul></div>
        </article>`)
        .join('')}
      </div>
    </div>
  </section>`;

/** Two quotes side by side. The numbers are the reader's own; nothing is sent or saved. */
function quotesSection(c) {
  const q = c.quotes;
  const out = q.pair.map((p) => arrives(q.sent, p.fee, p.rate));
  const best = out[0] >= out[1] ? 0 : 1;
  const gap = Math.abs(out[0] - out[1]);
  const card = (p, i) => `<fieldset class="quote${i === best ? ' best' : ''}">
          <legend>Quote ${'AB'[i]}</legend>
          <label>Fee<span class="field"><i>$</i><input id="fee${i}" inputmode="decimal" autocomplete="off" value="${p.fee}"></span></label>
          <label>Rate<span class="field"><input id="rate${i}" inputmode="decimal" autocomplete="off" value="${p.rate.toFixed(2)}"><i>${c.code} for $1</i></span></label>
          <p class="out"><span>Arrives</span><output id="out${i}" for="sent fee${i} rate${i}">${local(out[i], c.sign)}</output></p>
        </fieldset>`;
  return `<section aria-labelledby="hidden">
    <div class="wrap">
      <h2 id="hidden">A $0 fee can still cost more</h2>
      <p class="lead">${c.hiddenLead}</p>
      <form class="quotes" data-sign="${c.sign}">
        <label class="sent">You send<span class="field"><i>$</i><input id="sent" inputmode="decimal" autocomplete="off" value="${q.sent}"></span></label>
        <div class="pair">${q.pair.map(card).join('')}</div>
        <p class="verdict" id="verdict" aria-live="polite">Quote ${'AB'[best]} gets <b>${local(gap, c.sign)}</b> more to your family.</p>
      </form>
      <p class="dated">The numbers above are made up. Type over them with two real quotes to compare. Nothing you type leaves this page.</p>
    </div>
  </section>`;
}

const facts = (list) => `<div class="facts">${list.map(([h, p]) => `<div class="fact"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;

export function page(c, others) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.description}">
<meta name="theme-color" content="#ffffff">
<meta name="share-image" content="/covers/send-money-to-${c.slug}.jpg">
<meta property="article:modified_time" content="${c.updated}">
<!--HEAD-->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="preload" href="/fonts/PlusJakartaSans_600SemiBold.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/styles.css">
<script>
// Movement only where it's wanted, and only if motion.js arrives to finish what this starts.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion');
  setTimeout(function () { if (!window.remitMotion) document.documentElement.classList.remove('motion'); }, 4000);
}
</script>
<link rel="stylesheet" href="/landing.css">
<link rel="stylesheet" href="/motion.css">
<link rel="stylesheet" href="/countries.css">
</head>
<body class="landing country" data-country="${c.slug}">
<header><div class="wrap"><a class="brand" href="/"><svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/></svg>RemitBridge</a><nav><a href="/about">About</a><a href="/lab">Full lab</a><a href="/blog">Blog</a><a href="/support">Support</a><a class="cta" href="#get">Get the app</a></nav></div></header>

<main>
  <section class="hero app" aria-label="${c.h1}">
    <div class="wrap">
      <div>
      <h1>${words(c.h1)}</h1>
      <p class="lead">${c.lead}</p>
      ${badges}
      <p class="promise">Free. No ads, and no company pays us.</p>
      </div>
      <picture class="place">
        <source media="(max-width: 900px)" srcset="/covers/send-money-to-${c.slug}-small.webp" width="720" height="869">
        <img src="/covers/send-money-to-${c.slug}-tall.webp" alt="${c.pictureAlt}" width="1160" height="1400" fetchpriority="high">
      </picture>
    </div>
  </section>

  ${costSection(c)}

  <!-- PRICES: see pricesSection() in site/countries/template.mjs -->
  ${pricesSection(c)}

  ${arriveSection(c)}

  ${quotesSection(c)}

  <section aria-labelledby="before">
    <div class="wrap">
      <h2 id="before">Before you send</h2>
      ${facts(c.before)}
    </div>
  </section>

  <section aria-labelledby="big">
    <div class="wrap">
      <h2 id="big">${c.pictureTitle}</h2>
      ${facts(c.picture).replace('class="facts"', 'class="facts figures"')}
    </div>
  </section>

  <section class="faq" aria-labelledby="questions">
    <div class="wrap">
      <h2 id="questions">Questions</h2>
      <div class="qa">
        ${c.questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section aria-labelledby="honest">
    <div class="wrap honest">
      <div>
        <h2 id="honest">We earn nothing from this</h2>
        <p>RemitBridge has no ads and no affiliate links, and no company can pay to rank higher. It never sends, holds or exchanges money. It’s made by {{LEGAL_ENTITY}}.</p>
      </div>
      <div>
        <h2>What this page doesn’t tell you</h2>
        <p>${c.limits}</p>
      </div>
    </div>
  </section>

  <section aria-labelledby="next">
    <div class="wrap">
      <h2 id="next">Sending somewhere else?</h2>
      <div class="places">${others
        .map((o) => `
        <a href="${o.path}"><img src="/covers/send-money-to-${o.slug}-wide.webp" alt="" width="960" height="540" loading="lazy"><b>Send money to ${o.name}</b></a>`)
        .join('')}
      </div>
      <p class="more">The app covers many more countries. Read <a href="/how-it-works">how we work out the prices</a>, or <a href="/blog/${c.post.slug}">${c.post.title}</a>.</p>
      <details class="sources">
        <summary>Sources</summary>
        <ul>${[...c.sources, ...US_SOURCES].map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>
        <p>Checked on ${c.checked}.</p>
      </details>
    </div>
  </section>

  <section class="get" id="get" aria-labelledby="get-heading">
    <div class="wrap">
      <img class="remmy3d" src="/screens/remmy-proud.webp" alt="" width="900" height="881" loading="lazy">
      <h2 id="get-heading">${c.getTitle}</h2>
      ${badges}
    </div>
  </section>
</main>

<!--FOOTER-->
<script src="/countries.js"></script>
<script src="/motion.js"></script>
</body>
</html>
`;
}

/** The rules on the US side are the same for every country. */
const US_SOURCES = [
  ['World Bank, Remittance Prices Worldwide, Q3 2025', RPW],
  ['US Code, section 4475: the 1% tax on some transfers', 'https://uscode.house.gov/us/usc/t26/s4475/'],
  ['IRS: who pays the transfer tax', 'https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-on-the-new-remittance-transfer-tax-established-under-the-one-big-beautiful-bill'],
  ['CFPB: your rights when you send money abroad', 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-remittance-transfer-and-what-are-my-rights-en-1161/'],
];
export const TAX = ['Don’t pay in cash', 'Since January 1, 2026, the US adds a 1% tax when you pay with cash, a money order or a cashier’s check. Paying from a US bank account or with a US card isn’t taxed.'];
export const CANCEL = ['You have 30 minutes', 'You can cancel for a full refund within 30 minutes of paying, unless the money has already been picked up or deposited. If something goes wrong, you have 180 days to report it.'];
