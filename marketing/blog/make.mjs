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
// Each post has a picture in site/covers/: add it to covers.mjs and run that before this.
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

const AUTHOR = 'Angad Kochar';
const missing = (slug) => {
  throw new Error(`${slug} has no picture: add it to covers.mjs and run that first`);
};

/** Google cuts a title at about 60 characters and prints the site's name above it anyway. */
const searchTitle = (title) => (title.length + 14 > 60 ? title : `${title} | RemitBridge`);

/** `cover` is a picture in site/covers/, drawn by covers.mjs. */
const shell = ({ title, description, published, modified, cover, main }) => `<!doctype html>
<html lang="en">
<!-- Written by marketing/blog/make.mjs. Change the post there, not here. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${searchTitle(title)}</title>
<meta name="description" content="${description}">
${published ? `<meta name="author" content="${AUTHOR}">\n<meta property="article:published_time" content="${published}">\n<meta name="share-image" content="/covers/${cover}.jpg">\n` : ''}<meta property="article:modified_time" content="${modified}">
<meta name="theme-color" content="#ffffff">
<!--HEAD-->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="preload" href="/fonts/Geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/blog.css">
<script src="/blog.js" defer></script>
</head>
<body class="blog${published ? '' : ' front'}">
<header><div class="wrap"><a class="brand" href="/"><svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/></svg>RemitBridge</a><nav><a href="/about">About</a><a href="/lab">Full lab</a><a href="/blog">Blog</a><a href="/support">Support</a><a class="cta" href="/#get">Get the app</a></nav></div></header>
${main}
<!--FOOTER-->
</body>
</html>
`;

const BADGES = `<div class="badges"><a class="appstore" href="https://apps.apple.com/us/app/remitbridge/id6828251107"><img src="/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a><a class="play" href="https://play.google.com/store/apps/details?id=org.remitbridgelabs.app"><img src="/google-play-badge.png" alt="Get it on Google Play" width="194" height="75"></a></div>`;

const TAG = { compare: 'Comparisons', app: 'The app' };
const shortDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const month = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const picture = (x, { small = false, eager = false } = {}) => `<img src="/covers/${x.cover}${small ? '-small' : ''}.webp" alt="" width="${small ? 640 : 1600}" height="${small ? 360 : 900}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const writer = `<span class="who"><span class="face" aria-hidden="true">${AUTHOR.split(' ').map((w) => w[0]).join('')}</span>${AUTHOR}</span>`;
const byline = (x) => `<p class="byline">${writer}<span>${x.modified > x.published ? `Updated ${shortDate(x.modified)}, ${x.modified.slice(0, 4)}` : longDate(x.published)}</span><span>${x.minutes} min read</span></p>`;
const card = (x) => `<li><a href="/blog/${x.slug}">${picture(x, { small: true })}<div><small>${longDate(x.published)} · ${x.minutes} min read</small><b>${x.h1}</b><p>${x.description}</p><span class="tag">${TAG[x.kind]}</span></div></a></li>`;
const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICON = {
  compare: icon('<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>'),
  app: icon('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),
};
const row = (x) => `<li data-kind="${x.kind}"><a href="/blog/${x.slug}"><span class="tile ${x.kind}">${ICON[x.kind]}</span><span class="what"><b>${x.h1}</b><span>${writer}<time datetime="${x.published}">${shortDate(x.published)}</time></span></span></a></li>`;
const MARK = '<svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/></svg>';
const getApp = (line) => `<section class="get"><span class="mark">${MARK}</span><h2>Check it before you send</h2><p>${line}</p>${BADGES}</section>`;

/** Every h2 gets an id, and the list beside the text is made from them. */
function contents(body) {
  const list = [];
  const html = body.replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
    const id = text.toLowerCase().replace(/<[^>]+>|['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    list.push(`<li><a href="#${id}">${text}</a></li>`);
    return `<h2 id="${id}">${text}</h2>`;
  });
  return { html, list: `<nav class="toc" aria-label="On this page"><p>On this page</p><ol>${list.join('')}</ol></nav>` };
}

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
    post.minutes = Math.max(1, Math.round(post.body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));
    // A held post has no picture of its own yet, so its preview borrows one.
    post.cover = existsSync(join(OUT, `../covers/${post.slug}.webp`)) ? post.slug : dir === join(HERE, 'posts') ? missing(post.slug) : 'wise-vs-remitly';
    post.modified = [post.published, post.updated ?? '', used.prices ? day(p.asked_at) : ''].sort().at(-1);
    return post;
  });
  const bySlug = new Map(posts.map((x) => [x.slug, x]));
  const find = (slug) => {
    if (!bySlug.has(slug)) throw new Error(`no post called ${slug}`);
    return bySlug.get(slug);
  };
  const out = new Map();
  for (const x of posts) {
    const { html, list } = contents(x.body);
    out.set(`${x.slug}.html`, shell({ ...x, main: `<main class="post">
<p class="tags"><a class="tag" href="/blog">${TAG[x.kind]}</a></p>
<h1>${x.h1}</h1>
${byline(x)}
<p class="dek">${x.description}</p>
<div class="cover">${picture(x, { eager: true })}</div>
<div class="read">
<article class="sheet">
${html}
</article>
<aside><div class="try"><p>See what arrives before you send</p><a href="/#get">Get the free app</a></div>${list}</aside>
</div>
<section class="more"><p>Other posts</p><h2>Read next</h2><ul>${x.related.map(find).map(card).join('')}</ul></section>
${getApp(`${x.holds ? 'The prices above are from one day. ' : ''}Type your amount and see how much would get there. It’s free, with no ads, and you don’t need an account.`)}
</main>` }));
  }
  const first = find('check-before-you-send');
  // Newest first; posts from the same day keep the order in their headers, comparisons before the app.
  const rest = posts.filter((x) => x !== first).sort((a, b) => b.published.localeCompare(a.published) || b.kind.localeCompare(a.kind) || a.order - b.order);
  const months = [...Map.groupBy(rest, (x) => month(x.published))];
  out.set('index.html', shell({
    title: 'Blog: money transfer apps compared',
    description: 'Honest comparisons of money transfer apps, and how to use RemitBridge to see what arrives before you send.',
    modified: posts.map((x) => x.modified).sort().at(-1),
    main: `<main class="list">
<div class="open"><span class="mark ghost">${MARK}</span><h1>Blog</h1><p>Money transfer apps compared, and how to get more of your money home.</p></div>
<a class="lead" href="/blog/${first.slug}">${picture(first, { eager: true })}<div><p><span class="tag">Start here</span><small>${longDate(first.published)}</small><small>${first.minutes} min read</small></p><h2>${first.h1}</h2><span class="go">Read the post</span></div></a>
<div class="find" hidden><input type="search" placeholder="Search posts" aria-label="Search posts"><div role="group" aria-label="Show"><button type="button" data-kind="" aria-pressed="true">All</button>${Object.entries(TAG).map(([kind, name]) => `<button type="button" data-kind="${kind}" aria-pressed="false">${ICON[kind]}${name}</button>`).join('')}</div></div>
${months.map(([name, list]) => `<section><h2>${name}</h2><ul>${list.map(row).join('')}</ul></section>`).join('\n')}
<p class="none" role="status" hidden>No posts match that.</p>
<p class="lab">No company here pays us. Looking for our research? It’s on <a href="https://www.remitbridgelabs.org/blog">the lab’s own blog</a>.</p>
${getApp('Pick a country, type an amount, and see how much each company would get there. It’s free, with no ads, and you don’t need an account.')}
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
