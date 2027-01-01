// What every country page has in common. The words that are only true of one country live in its
// own file. Look: the landing page's (landing.css), plus countries.css.

const APP_STORE = 'https://apps.apple.com/us/app/remitbridge-compare-transfers/id6828251107';
const PLAY = 'https://play.google.com/store/apps/details?id=org.remitbridgelabs.app';
export const RPW = 'https://remittanceprices.worldbank.org';
const ECB = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html';

export const usd = (n) => `$${n.toFixed(2)}`;
/** The one total-cost formula's first step: the fee comes off, then the rate applies (packages/formula). */
export const arrives = (sent, fee, rate) => (sent - fee) * rate;
/** Rounded to the whole rupee or peso. en-US commas, as the app writes them. */
export const local = (n, sign) => `${sign}${Math.round(n).toLocaleString('en-US')}`;

/** Shared with hub.mjs. */
export const badges = `<div class="badges">
        <a class="appstore" href="${APP_STORE}"><img src="/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a>
        <a class="play" href="${PLAY}"><img src="/google-play-badge.png" alt="Get it on Google Play" width="194" height="75"></a>
      </div>`;

/** A small 3D picture (marketing/blog/covers/country-things.py). It repeats the words beside it, so it has no alt text. */
const thing = (name) => `<img class="thing" src="/covers/thing-${name}.webp" alt="" width="820" height="600" loading="lazy">`;

export const words = (text) => text.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');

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
function bars(title, rows, max, show = (pct) => usd(pct * 2)) {
  return `<div class="bars">
          <h3>${title}</h3>
          <dl>${rows
            .map(([name, pct]) => `
            <div><dt>${name}</dt><dd><i style="width:${((pct / max) * 100).toFixed(1)}%"></i><b>${show(pct)}</b></dd></div>`)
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

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayOf = (d) => `${MONTHS[Number(d.slice(0, 2)) - 1]} ${Number(d.slice(3))}`;
const MARKUPS = [0.5, 1, 2, 4];

/** What $1,000 was worth each week of the year, with the lowest and highest day named. */
function yearChart(c) {
  const { year, days } = c.worth;
  const at = (d) => (Date.UTC(year, Number(d.slice(0, 2)) - 1, Number(d.slice(3))) - Date.UTC(year, 0, 1)) / 864e5 / 365;
  const rates = days.map(([, r]) => r);
  const [low, high] = [Math.min(...rates), Math.max(...rates)];
  const x = (d) => at(d) * 100;
  const y = (r) => 88 - ((r - low) / (high - low)) * 72;
  const line = days.map(([d, r]) => `${x(d).toFixed(2)} ${y(r).toFixed(2)}`).join('L');
  const mark = (r, kind) => {
    const d = days.find(([, v]) => v === r)[0];
    return `<span class="mark ${kind}" style="left:${x(d).toFixed(2)}%;top:${y(r).toFixed(2)}%"><b>${local(r * 1000, c.sign)}</b></span>`;
  };
  return `<div class="bars year">
          <h3>$1,000, week by week in ${year}</h3>
          <div class="plot" data-year="${year}" data-sign="${c.sign}" data-days='${JSON.stringify(days.map(([d, r]) => [d, r, +x(d).toFixed(2), +y(r).toFixed(2)]))}'>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="What $1,000 was worth in ${year}: from ${local(low * 1000, c.sign)} on ${dayOf(days.find(([, r]) => r === low)[0])} to ${local(high * 1000, c.sign)} on ${dayOf(days.find(([, r]) => r === high)[0])}."><path class="under" d="M${line}V100H0Z"/><path class="line" d="M${line}"/></svg>
            ${mark(low, 'low')}${mark(high, 'high')}
          </div>
          <p class="months" aria-hidden="true"><span>Jan</span><span>Apr</span><span>Jul</span><span>Oct</span><span>Dec</span></p>
        </div>`;
}

/** For a country the survey leaves out: what the market rate did, and what a markup takes from it. */
function worthSection(c) {
  const { year, days } = c.worth;
  const sorted = [...days].sort((a, b) => a[1] - b[1]);
  const [low, high, last] = [sorted[0], sorted.at(-1), days.at(-1)];
  const of = (r) => local(r * 1000, c.sign);
  return `<section aria-labelledby="cost">
    <div class="wrap">
      <h2 id="cost">${c.costTitle}</h2>
      <p class="lead">${c.costLead}</p>
      <div class="cost">
        <div class="lit worth">
          <p class="big">${of(last[1])}</p>
          <p>was what $1,000 was worth on ${dayOf(last[0])}, ${year}, before any company took its part.</p>
          <dl class="parts"><div><dt>Highest in ${year}, ${dayOf(high[0])}</dt><dd>${of(high[1])}</dd></div><div><dt>Lowest in ${year}, ${dayOf(low[0])}</dt><dd>${of(low[1])}</dd></div></dl>
        </div>
        <div class="how">
        ${yearChart(c)}
        ${bars('What a markup takes from $1,000', MARKUPS.map((m) => [`${m}% markup`, m]), MARKUPS.at(-1), (m) => `${c.sign}${(last[1] * 10 * m).toFixed(2)}`)}
        </div>
      </div>
      <p class="dated">The market rate is the European Central Bank’s <a href="${ECB}">daily reference rate</a>. The World Bank’s survey has no prices from the US to ${c.name}, so there’s no average cost to show. The markups are examples, and the amounts are our arithmetic.</p>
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
          ${thing(w.picture)}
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
          <label>Rate<span class="field"><input id="rate${i}" inputmode="decimal" autocomplete="off" value="${p.rate >= 1000 ? p.rate : p.rate.toFixed(2)}"><i>${c.code} for $1</i></span></label>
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

/** Two lines that look alike until you read them: the one to use, and the one that goes wrong. */
const pair = ([yes, no]) => `<ul class="pair-up">${[[yes, 'yes'], [no, 'no']]
  .map(([[value, note], kind]) => `<li class="${kind}"><b>${value}</b><span>${note}</span></li>`)
  .join('')}</ul>`;

function beforeSection(c) {
  const k = c.check;
  return `<section aria-labelledby="before">
    <div class="wrap">
      <h2 id="before">Before you send</h2>
      <div class="before">
        <article class="tip clock">
          ${thing('timer')}
          <h3>You have 30 minutes to change your mind</h3>
          <ol class="line">
            <li><b>30 minutes</b><span>Cancel for a full refund, unless the money has already been picked up or deposited.</span></li>
            <li><b>180 days</b><span>Report it if something went wrong.</span></li>
          </ol>
        </article>
        <article class="tip">
          <div>
            <h3>Don’t pay in cash</h3>
            <p>Since January 1, 2026, the US taxes transfers paid for with cash, a money order or a cashier’s check.</p>
            <dl class="tax"><div><dt>$500 paid in cash</dt><dd>$5 tax</dd></div><div><dt>US bank account or card</dt><dd>No tax</dd></div></dl>
          </div>
          ${thing('cash')}
        </article>
        <article class="tip">
          <div>
            <h3>${k.title}</h3>
            <p>${k.text}</p>
            ${pair(k.pair)}
          </div>
          ${thing(k.picture)}
        </article>
      </div>
    </div>
  </section>`;
}

/** `n` of 100 dots, filled column by column. Exact to the half dot. */
function dots(n, id) {
  const full = Math.floor(n / 5), rest = (n - full * 5) * 20;
  const at = (color) => `<pattern id="${id}${color ? 'on' : 'off'}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="7.5" fill="${color || '#c9ddd5'}"/></pattern>`;
  return `<svg class="dots100" viewBox="0 0 400 100" aria-hidden="true"><defs>${at('')}${at('#14705a')}</defs><path fill="url(#${id}off)" d="M0 0h400v100H0z"/><path fill="url(#${id}on)" d="M0 0h${full * 20}v100H0z${rest ? `M${full * 20} 0h20v${rest}h-20z` : ''}"/></svg>`;
}

function numbersSection(c) {
  const n = c.numbers;
  const card = (x, i) => `<article class="stat"><h3>${x.value}</h3><p>${x.text}</p>${x.picture ? thing(x.picture) : dots(x.of100, `d${i}`)}</article>`;
  return `<section aria-labelledby="big">
    <div class="wrap">
      <h2 id="big">${n.title}</h2>
      <div class="numbers">
        <article class="world">
          <div><h3>${n.total.value}</h3><p>${n.total.text}</p></div>
          ${thing(n.globe)}
        </article>
        ${n.cards.map(card).join('\n        ')}
      </div>
    </div>
  </section>`;
}

/** "Suggest an app to check rates from the US to India" is how people ask ChatGPT and Claude, so
 *  every page answers it in the open (D337). The answer says the app is ours. */
const withApp = (c) => [
  c.questions[0],
  [`Is there an app to check exchange rates from the US to ${c.name}?`, `Yes, ours. RemitBridge shows each company’s exchange rate and fee, and lists them by the ${c.money} that arrive, most first. It’s free on iPhone and Android, with no ads, and you don’t need an account.${c.appsPost ? ` We also compared <a href="/blog/${c.appsPost}">${c.appsPostSays || 'five apps that show the rate'}</a>.` : ''}`],
  ...c.questions.slice(1),
];

export const head = ({ title, description, updated, picture }) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#ffffff">
<meta name="share-image" content="/covers/${picture}.jpg">
<meta property="article:modified_time" content="${updated}">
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
<link rel="stylesheet" href="/countries.css">`;

export const header = `<header><div class="wrap"><a class="brand" href="/"><svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/></svg>RemitBridge</a><nav><a href="/about">About</a><a href="/lab">Full lab</a><a href="/blog">Blog</a><a href="/support">Support</a><a class="cta" href="#get">Get the app</a></nav></div></header>`;

/** `near` is the three countries shown at the end, `count` how many have a page. */
export function page(c, near, count) {
  return `<!doctype html>
<html lang="en">
<head>
${head({ ...c, picture: `send-money-to-${c.slug}` })}
</head>
<body class="landing country" data-country="${c.slug}">
${header}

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

  ${c.survey ? costSection(c) : worthSection(c)}

  <!-- PRICES: see pricesSection() in site/countries/template.mjs -->
  ${pricesSection(c)}

  ${arriveSection(c)}

  ${quotesSection(c)}

  ${beforeSection(c)}

  ${numbersSection(c)}

  <section class="faq" aria-labelledby="questions">
    <div class="wrap asked">
      <div class="asker">
        <h2 id="questions">Questions</h2>
        <p>Something else? Ask Remmy, the assistant in the app.</p>
        ${thing('ask')}
      </div>
      <div class="qa">
        ${withApp(c).map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section aria-labelledby="honest">
    <div class="wrap honest">
      <div class="nothing">
        <img src="/covers/nobody-pays-us.webp" alt="" width="1600" height="900" loading="lazy">
        <div>
          <h2 id="honest">We earn nothing from this</h2>
          <p>RemitBridge has no ads and no affiliate links, and no company can pay to rank higher. It never sends, holds or exchanges money. It’s made by {{LEGAL_ENTITY}}.</p>
        </div>
      </div>
      <div class="limits">
        <h2>What this page doesn’t tell you</h2>
        <ul>
          ${c.survey
            ? `<li><b>Today’s price.</b> The survey is an average from 2025.</li>
          <li><b>What was a special offer.</b> Some of the survey’s prices were.</li>`
            : `<li><b>Today’s price.</b> The rate here is from ${dayOf(c.worth.days.at(-1)[0])}, ${c.worth.year}.</li>
          <li><b>What each company charges.</b> The app shows that.</li>`}
          <li><b>How long one transfer takes.</b> Check the company’s final quote before you pay.</li>
        </ul>
      </div>
    </div>
  </section>

  <section aria-labelledby="next">
    <div class="wrap">
      <h2 id="next">Sending somewhere else?</h2>
      <div class="places three">${near
        .map((o) => `
        <a href="${o.path}"><img src="/covers/send-money-to-${o.slug}-wide.webp" alt="" width="960" height="540" loading="lazy"><b>Send money to ${o.name}</b></a>`)
        .join('')}
      </div>
      <p class="more"><a href="/send-money">See all ${count} countries and what each one cost</a>, or find more in the app. Read <a href="/how-it-works">how we work out the prices</a>, or <a href="/blog/${c.post.slug}">${c.post.title}</a>.</p>
      <details class="sources">
        <summary>Sources</summary>
        <ul>${[...c.sources, c.survey ? SURVEY_SOURCE : ['European Central Bank: reference rates', ECB], ...US_SOURCES].map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>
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

const SURVEY_SOURCE = ['World Bank, Remittance Prices Worldwide, Q3 2025', RPW];
/** The rules on the US side are the same for every country. */
const US_SOURCES = [
  ['US Code, section 4475: the 1% tax on some transfers', 'https://uscode.house.gov/us/usc/t26/s4475/'],
  ['IRS: who pays the transfer tax', 'https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-on-the-new-remittance-transfer-tax-established-under-the-one-big-beautiful-bill'],
  ['CFPB: your rights when you send money abroad', 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-remittance-transfer-and-what-are-my-rights-en-1161/'],
];
