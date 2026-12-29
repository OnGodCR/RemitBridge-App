// Writes the blog on app.remitbridgelabs.org (D321): posts/*.html become site/blog/*.html, whole
// pages with every word in the HTML, because most AI crawlers run no script.
//
//   node marketing/blog/make.mjs             writes site/blog/
//   node marketing/blog/make.mjs check       writes nothing, fails if site/blog/ is out of date
//   node marketing/blog/make.mjs held DIR    adds DIR/posts and DIR/prices.json, writes DIR/pages
//
// No company's price goes on a public page until Wise says yes to that (D321), so prices.json and
// the posts that need it stay out of this public repo. `held` is how they're previewed.
//
// A post starts with a JSON comment: title (search result), h1, description, published, kind
// ("compare" or "app"), related (other posts), and `holds`, the claims its sentences make.
// Prices are never typed into a post. In a held post they come from prices.json, through these tokens:
//   {{table us-in remitly western-union}}   five amounts, two companies, who is ahead
//   {{all us-in 500}}                       every company we have a price for, most first
//   {{got|fee|cost us-in 500 remitly}}      one figure
//   {{gap us-in 500 remitly western-union}}, {{gapusd ...}}   the difference, never negative
//   {{score remitly western-union us-in us-ph}}   "9 to 8, with 3 too close to call"
//   {{asked}}                               the day the prices were checked
//   {{source}}                              where the prices came from, in one paragraph
// `holds` lines look like "us-in 500 western-union > remitly", or "~" for too close to call.
// When new prices make one false, this stops, and the post's words need changing first.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../../site/blog');
/** Closer than this share of the money and we don't call a winner: rates move more in an hour. */
const TIE = 0.001;
const AMOUNTS = [100, 200, 500, 1000, 2000];

export function loadPrices(data) {
  const by = new Map(data.prices.map((p) => [`${p.route_id} ${p.send_amount} ${p.provider_id}`, p]));
  const quote = (route, amount, who) => {
    const q = by.get(`${route} ${Number(amount)} ${who}`);
    if (!q) throw new Error(`no price for ${who}, ${route}, $${amount}`);
    return q;
  };
  return { ...data, quote };
}

const longDate = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const whole = (n) => Math.round(n).toLocaleString('en-US');
const MONEY = { INR: (n) => `₹${whole(n)}`, PHP: (n) => `₱${whole(n)}`, MXN: (n) => `${whole(n)} pesos`, PKR: (n) => `Rs ${whole(n)}`, VND: (n) => `${whole(n)} dong` };
const local = (n, q) => MONEY[q.receive_currency](n);
const usd = (n) => `$${n.toFixed(2)}`;
const sent = (n) => `$${whole(n)}`;

/** Which of two prices delivers more: 1, -1, or 0 when it's too close to call. */
export function ahead(a, b) {
  const gap = a.amount_received - b.amount_received;
  return Math.abs(gap) < TIE * Math.max(a.amount_received, b.amount_received) ? 0 : Math.sign(gap);
}

const wrap = (inner) => `<div class="scroll prices" role="region" tabindex="0" aria-label="Prices">${inner}</div>`;

export function tokens(p) {
  const pair = (route, amount, a, b) => [p.quote(route, amount, a), p.quote(route, amount, b)];
  return {
    asked: () => longDate(p.asked_at),
    got: (r, amount, who) => { const q = p.quote(r, amount, who); return local(q.amount_received, q); },
    fee: (r, amount, who) => { const q = p.quote(r, amount, who); return q.fee ? usd(q.fee) : '$0'; },
    cost: (r, amount, who) => usd(p.quote(r, amount, who).total_cost),
    gap: (...x) => { const [a, b] = pair(...x); return local(Math.abs(a.amount_received - b.amount_received), a); },
    gapusd: (...x) => { const [a, b] = pair(...x); return usd(Math.abs(a.amount_received - b.amount_received) / a.mid_market_rate); },
    score: (a, b, ...routes) => {
      const n = { 1: 0, '-1': 0, 0: 0 };
      for (const r of routes) for (const amount of AMOUNTS) n[ahead(...pair(r, amount, a, b))]++;
      return `${n[1]} to ${n[-1]}${n[0] ? `, with ${n[0]} too close to call` : ''}`;
    },
    table: (route, a, b) => {
      const rows = AMOUNTS.map((amount) => {
        const [x, y] = pair(route, amount, a, b);
        const w = ahead(x, y);
        const by = Math.abs(x.amount_received - y.amount_received) / x.mid_market_rate;
        const cell = (q, won) => `<td${won ? ' class="win"' : ''}>${local(q.amount_received, q)}<small>costs ${usd(q.total_cost)}</small></td>`;
        return `<tr><th scope="row">${sent(amount)}</th>${cell(x, w > 0)}${cell(y, w < 0)}<td>${w ? `${(w > 0 ? x : y).provider}<small>by about ${usd(by)}</small>` : `Too close to call<small>${usd(by)} apart</small>`}</td></tr>`;
      });
      const [x, y] = pair(route, 500, a, b);
      return wrap(`<table><thead><tr><th scope="col">You send</th><th scope="col">${x.provider} delivers</th><th scope="col">${y.provider} delivers</th><th scope="col">More arrives with</th></tr></thead><tbody>${rows.join('')}</tbody></table>`);
    },
    all: (route, amount) => {
      const list = p.prices.filter((q) => q.route_id === route && q.send_amount === Number(amount) && !q.is_promotional)
        .sort((x, y) => y.amount_received - x.amount_received);
      if (list.length < 3) throw new Error(`only ${list.length} prices for ${route} at ${amount}`);
      const rows = list.map((q, i) => `<tr><th scope="row">${q.provider}</th><td${i ? '' : ' class="win"'}>${local(q.amount_received, q)}</td><td>${q.fee ? usd(q.fee) : '$0'}</td><td>${usd(q.total_cost)}</td></tr>`);
      return wrap(`<table><thead><tr><th scope="col">Company</th><th scope="col">What arrives</th><th scope="col">Fee</th><th scope="col">Total cost</th></tr></thead><tbody>${rows.join('')}</tbody></table>`);
    },
    source: () =>
      `<p class="source">Prices from ${longDate(p.asked_at)}, for paying from a US bank account into a bank account abroad. They come from Wise’s API, which we have permission to use. Wise’s price is its own. Every other company’s price is Wise’s estimate, worked out from the fee and rate that company advertised that day. Wise competes with these companies, so check the final amount yourself. Total cost is the fee plus what the exchange rate takes, against the mid-market rate.</p>`,
  };
}

export function fill(html, p, used = { prices: false }) {
  const t = p ? tokens(p) : {};
  return html.replace(/\{\{([a-z]+)((?: [^\s}]+)*)\}\}/g, (whole, name, args) => {
    if (!t[name]) throw new Error(p ? `unknown token ${whole}` : `${whole} needs prices, and this is a public post`);
    used.prices = true;
    return t[name](...args.trim().split(/\s+/).filter(Boolean));
  });
}

/** Throws unless every claim still matches the prices. "*" checks all five amounts. */
export function checkHolds(holds, p, name) {
  if (holds?.length && !p) throw new Error(`${name}: makes claims about prices, and this is a public post`);
  for (const line of holds ?? []) {
    const [route, amount, a, sign, b] = line.split(' ');
    for (const n of amount === '*' ? AMOUNTS : amount.split(',').map(Number)) {
      const [x, y] = [p.quote(route, n, a), p.quote(route, n, b)];
      const ok = sign === '~' ? ahead(x, y) === 0 : sign === '>' && ahead(x, y) > 0;
      if (!ok) throw new Error(`${name}: "${line}" is no longer true at $${n} (${x.amount_received} and ${y.amount_received}). Change the words, then this line.`);
    }
  }
}

const shell = ({ title, description, published, modified, main }) => `<!doctype html>
<html lang="en">
<!-- Written by marketing/blog/make.mjs. Change the post there, not here. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | RemitBridge</title>
<meta name="description" content="${description}">
${published ? `<meta property="article:published_time" content="${published}">\n` : ''}<meta property="article:modified_time" content="${modified}">
<meta name="theme-color" content="#ffffff">
<!--HEAD-->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="preload" href="/fonts/PlusJakartaSans_400Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/blog.css">
</head>
<body>
<header><div class="wrap"><a class="brand" href="/"><svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/></svg>RemitBridge</a><nav><a href="/about">About</a><a href="/lab">Full lab</a><a href="/blog">Blog</a><a href="/support">Support</a><a class="cta" href="/#get">Get the app</a></nav></div></header>
${main}
<!--FOOTER-->
</body>
</html>
`;

const BADGES = `<div class="badges"><a class="appstore" href="https://apps.apple.com/us/app/remitbridge/id6828251107"><img src="/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a><a class="play" href="https://play.google.com/store/apps/details?id=org.remitbridgelabs.app"><img src="/google-play-badge.png" alt="Get it on Google Play" width="194" height="75"></a></div>`;
const day = (iso) => iso.slice(0, 10);

/** With no `held` folder there are no prices, so a price token in a public post stops the build. */
export function pages(held) {
  const p = held ? loadPrices(JSON.parse(readFileSync(join(held, 'prices.json'), 'utf8'))) : null;
  const dirs = [join(HERE, 'posts'), ...(held ? [join(held, 'posts')] : [])];
  // A held post replaces the public one with the same name: the same page, now with prices.
  const files = [...new Map(dirs.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.html')).map((file) => [file, dir]))).entries()].map(([file, dir]) => [dir, file]);
  const posts = files.map(([dir, file]) => {
    const text = readFileSync(join(dir, file), 'utf8');
    const m = text.match(/^<!--(\{[\s\S]*?\})-->\n([\s\S]*)$/);
    if (!m) throw new Error(`${file}: must start with its details in <!--{...}-->`);
    const post = { slug: file.slice(0, -5), ...JSON.parse(m[1]) };
    checkHolds(post.holds, p, file);
    const used = { prices: false };
    post.description = fill(post.description, p, used);
    post.body = fill(m[2].trim(), p, used);
    if (/["<>]/.test(post.title + post.description)) throw new Error(`${file}: no quotes or tags in the title or description`);
    post.modified = [post.published, post.updated ?? '', used.prices ? day(p.asked_at) : ''].sort().at(-1);
    return post;
  });
  const bySlug = new Map(posts.map((x) => [x.slug, x]));
  const link = (slug) => {
    const x = bySlug.get(slug);
    if (!x) throw new Error(`no post called ${slug}`);
    return `<li><a href="/blog/${slug}">${x.h1}</a></li>`;
  };
  const out = new Map();
  for (const x of posts) {
    const dates = `${longDate(x.published)}${x.modified > x.published ? `, updated ${longDate(x.modified)}` : ''}`;
    out.set(`${x.slug}.html`, shell({ ...x, main: `<main class="wrap">
<h1>${x.h1}</h1>
<p class="muted">${dates}</p>
${x.body}
<h2>Check your own transfer</h2>
<p>${x.holds ? 'The prices above are from one day. ' : ''}Type your amount in the app and see what would arrive. It’s free, there are no ads, and you don’t need an account to compare.</p>
${BADGES}
<h2>Read next</h2>
<ul>${x.related.map(link).join('')}</ul>
</main>` }));
  }
  const order = (kind) => posts.filter((x) => x.kind === kind).sort((a, b) => a.order - b.order);
  const card = (x) => `<li><a href="/blog/${x.slug}"><b>${x.h1}</b><span>${x.description}</span></a></li>`;
  out.set('index.html', shell({
    title: 'Blog: money transfer apps compared',
    description: 'Honest comparisons of money transfer apps, and how to use RemitBridge to see what arrives before you send.',
    modified: posts.map((x) => x.modified).sort().at(-1),
    main: `<div class="doc-hero"><div class="wrap">
<h1>Blog</h1>
<p class="updated">How to get more of your money home.</p>
</div></div>
<main class="wrap posts">
<h2>Compared</h2>
<p class="muted">No company here pays us.</p>
<ul>${order('compare').map(card).join('')}</ul>
<h2>The app</h2>
<ul>${order('app').map(card).join('')}</ul>
<p class="muted">Looking for the research? That’s on <a href="https://www.remitbridgelabs.org/blog">the lab’s own blog</a>.</p>
</main>` }));
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, dir] = process.argv.slice(2);
  const held = mode === 'held' ? resolve(dir) : undefined;
  const made = pages(held);
  if (mode === 'check') {
    const old = [...made].filter(([name, html]) => !existsSync(join(OUT, name)) || readFileSync(join(OUT, name), 'utf8') !== html);
    const extra = readdirSync(OUT).filter((f) => !made.has(f));
    if (old.length || extra.length) throw new Error(`site/blog/ is out of date (${[...old.map(([n]) => n), ...extra].join(', ')}): run node marketing/blog/make.mjs`);
  } else {
    const to = held ? join(held, 'pages') : OUT;
    mkdirSync(to, { recursive: true });
    for (const [name, html] of made) writeFileSync(join(to, name), html);
  }
  console.log(`${made.size} pages`);
}
