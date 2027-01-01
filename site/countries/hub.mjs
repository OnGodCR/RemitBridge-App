// /send-money: every country page in one place, and the one thing only this page can show, which is
// how the countries compare. It keeps each country page one click from a list a person can browse.
import { RPW, badges, head, header, usd, words } from './template.mjs';

const TITLE = 'Send money abroad from the US: costs by country';
const DESCRIPTION = 'Where is your family? Pick a country to see what sending money from the US costs, how much hides in the exchange rate, and what they need to get it.';
const HERO = ['vietnam', 'colombia', 'kenya'];

/** Dearest first. The bar is split into the fee and the exchange rate, like the panel on each country's page. */
function chart(pages) {
  const rows = [...pages].sort((a, b) => b.survey.total - a.survey.total);
  const max = rows[0].survey.total;
  const width = (n) => ((n / max) * 100).toFixed(1);
  return `<ol class="ranks">${rows
    .map((c) => {
      const { total, fee, rate } = c.survey;
      return `
          <li><a href="${c.path}"><b>${c.name.replace(/^the /, '')}</b><span class="rank" aria-hidden="true"><i style="width:${width(fee)}%"></i><i style="width:${width(rate)}%"></i></span><span class="sum">${usd(total * 2)}</span></a></li>`;
    })
    .join('')}
        </ol>`;
}

const list = (names) => names.join(names.length > 2 ? ', ' : ' or ').replace(/, ([^,]*)$/, ' or $1');

export function hub(pages) {
  const named = (slug) => pages.find((c) => c.slug === slug);
  const updated = pages.map((c) => c.updated).sort().at(-1);
  const surveyed = pages.filter((c) => c.survey);
  const all = [...surveyed].sort((a, b) => a.survey.total - b.survey.total);
  const [low, high] = [all[0], all.at(-1)];
  const hidden = [...surveyed].sort((a, b) => b.survey.rate / b.survey.total - a.survey.rate / a.survey.total)[0];
  return `<!doctype html>
<html lang="en">
<head>
${head({ title: TITLE, description: DESCRIPTION, updated, picture: 'send-money-to-vietnam' })}
</head>
<body class="landing country hub" data-country="all">
${header}

<main>
  <section class="hero app" aria-label="Send money abroad from the US">
    <div class="wrap">
      <div>
      <h1>${words('Send money abroad from the US')}</h1>
      <p class="lead">Pick a country to see what it costs, how the money arrives and what your family needs.</p>
      ${badges}
      <p class="promise">Free. No ads, and no company pays us.</p>
      </div>
      <div class="fan">${HERO.map((slug, i) => `<img src="/covers/send-money-to-${slug}-small.webp" alt="${i === 1 ? 'Homes in Vietnam, Colombia and Kenya, each with a phone showing the RemitBridge app' : ''}" width="720" height="869"${i === 1 ? ' fetchpriority="high"' : ''}>`).join('')}</div>
    </div>
  </section>

  <section aria-labelledby="pick">
    <div class="wrap">
      <h2 id="pick">Where is your family?</h2>
      <div class="places three">${pages
        .map((c) => `
        <a href="${c.path}"><img src="/covers/send-money-to-${c.slug}-wide.webp" alt="" width="960" height="540" loading="lazy"><b>Send money to ${c.name}</b><span>${c.card}</span></a>`)
        .join('')}
      </div>
    </div>
  </section>

  <section aria-labelledby="compare">
    <div class="wrap">
      <h2 id="compare">What sending $200 cost, by country</h2>
      <p class="lead">From ${usd(low.survey.total * 2)} to ${low.name} up to ${usd(high.survey.total * 2)} to ${high.name}, on average, in a 2025 survey.</p>
      <div class="board">
        <p class="key"><span>The fee you’re shown</span><span>Hidden in the exchange rate</span></p>
        ${chart(surveyed)}
      </div>
      <p class="aside">On the way to ${hidden.name}, ${Math.round((hidden.survey.rate / hidden.survey.total) * 100)}% of the cost was in the exchange rate. A low fee alone tells you very little. Our <a href="/price-reports">price reports</a> show what each company delivered.</p>
      <p class="dated">Averages of ${surveyed.reduce((n, c) => n + c.survey.services, 0)} services checked from July 8 to September 10, 2025, not today’s prices. Source: <a href="${RPW}">The World Bank, Remittance Prices Worldwide</a>, available at http://remittanceprices.worldbank.org. The dollar amounts are our arithmetic. The survey has no prices to ${list(pages.filter((c) => !c.survey).map((c) => c.name))}.</p>
    </div>
  </section>

  <section class="get" id="get" aria-labelledby="get-heading">
    <div class="wrap">
      <img class="remmy3d" src="/screens/remmy-proud.webp" alt="" width="900" height="881" loading="lazy">
      <h2 id="get-heading">Somewhere else? Look in the app.</h2>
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
