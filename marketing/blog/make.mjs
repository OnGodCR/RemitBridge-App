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
// Each post has a picture in site/covers/: a 3D scene of its own, made by covers/ (see covers/README.md).
//
// A post starts with a JSON comment: title (search result), h1, description, published, kind
// ("find", "compare" or "app", the three shelves of the front page), related (other posts), and `holds`, the claims its sentences make.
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
/** The photo on the lab's team page, cropped. The name is always beside it, so it needs no alt. */
const face = (size) => `<img class="face" src="/angad/face.webp" alt="" width="${size}" height="${size}">`;
const missing = (slug) => {
  throw new Error(`${slug} has no picture: add a scene to covers/scenes.py and render it first`);
};

/** Google cuts a title at about 60 characters and prints the site's name above it anyway. */
const searchTitle = (title) => (title.length + 14 > 60 ? title : `${title} | RemitBridge`);

/** `cover` is a picture in site/covers/, rendered by covers/. */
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

const BADGES = `<div class="badges"><a class="appstore" href="https://apps.apple.com/us/app/remitbridge-compare-transfers/id6828251107"><img src="/app-store-badge.svg" alt="Download on the App Store" width="159" height="53"></a><a class="play" href="https://play.google.com/store/apps/details?id=org.remitbridgelabs.app"><img src="/google-play-badge.png" alt="Get it on Google Play" width="194" height="75"></a></div>`;

const TAG = { find: 'Before you send', compare: 'Compared', app: 'The app' };
const picture = (x, { big = false } = {}) => `<span class="pic"><img src="/covers/${x.cover}${big ? '' : '-small'}.webp" alt="" width="${big ? 1600 : 960}" height="${big ? 900 : 540}"${big ? ' fetchpriority="high"' : ' loading="lazy"'}></span>`;
const byline = (x, tag = 'p') => `<${tag} class="byline">${face(44)}<span class="who">${tag === 'p' ? `<a href="/angad-kochar">${AUTHOR}</a>` : AUTHOR}<span class="when">${x.modified > x.published ? `Updated ${longDate(x.modified)}` : longDate(x.published)} · ${x.minutes} min read</span></span></${tag}>`;
const card = (x, big = false) => `<li${big ? ' class="big"' : ''}><a href="/blog/${x.slug}">${picture(x)}<b>${x.h1}</b><small>${face(24)}${AUTHOR} · ${longDate(x.published)}</small></a></li>`;
/** At the foot of every post. The role is in the words of the lab's team page. */
const writer = `<div class="writer">${face(72)}<p><b>${AUTHOR}</b><span>Founder and director of RemitBridge Labs</span><a href="/angad-kochar">More about Angad</a></p></div>`;
const shelf = (name, line, list, big = 0) => `<section class="shelf wrap"><h2>${name}</h2>${line ? `<p class="dek">${line}</p>` : ''}<ul>${list.map((x, i) => card(x, i < big)).join('')}</ul></section>`;
/** The end of the home page, word for word. */
const getApp = (line) => `<section class="get"><div class="wrap"><img class="remmy3d" src="/screens/remmy-proud.webp" alt="" width="900" height="881" loading="lazy"><h2>Get more money home.</h2><p>${line}</p>${BADGES}</div></section>`;

/** Every h2 gets an id, and the list beside the text is made from them. */
function contents(body) {
  const list = [];
  const html = body.replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
    const id = text.toLowerCase().replace(/<[^>]+>|['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    list.push(`<li><a href="#${id}">${text}</a></li>`);
    return `<h2 id="${id}">${text}</h2>`;
  });
  return { html, list: `<aside class="toc" aria-label="On this page"><p>On this page</p><ol>${list.join('')}</ol></aside>` };
}

/** Marks the section being read, as docLayout() in site/build.mjs does. */
const HIGHLIGHT = `<script>(function(){var l=document.querySelectorAll('.toc a');if(!('IntersectionObserver'in window))return;var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){l.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id)})}})},{rootMargin:'-80px 0px -70% 0px'});document.querySelectorAll('.sheet h2[id]').forEach(function(h){o.observe(h)})})()</script>`;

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
    out.set(`${x.slug}.html`, shell({ ...x, main: `<main>
<div class="blog-top post"><div class="wrap">
<p class="kind"><a href="/blog">${TAG[x.kind]}</a></p>
<h1>${x.h1}</h1>
<p class="dek">${x.description}</p>
${byline(x)}
${picture(x, { big: true })}
</div></div>
<div class="doc wrap post-body">
${list}
<article class="sheet">
${html}
${writer}
</article>
</div>
${shelf('Read next', '', x.related.map(find))}
${getApp(`${x.holds ? 'The prices above are from one day. ' : ''}Type your amount and see how much would get there. It’s free, with no ads, and you don’t need an account.`)}
</main>
${HIGHLIGHT}` }));
  }
  const first = find('check-before-you-send');
  const kind = (name) => posts.filter((x) => x.kind === name && x !== first).sort((a, b) => a.order - b.order);
  // Rows of three, with the first posts bigger so that no row is left short.
  const big = (list) => [0, 4, 2][list.length % 3];
  const [before, compared, app] = [kind('find'), kind('compare'), kind('app')];
  out.set('index.html', shell({
    title: 'Blog: money transfer apps compared',
    description: 'We compare money transfer apps and tell you who each one is good for, even when it isn’t us. We also show you how to see what arrives before you send.',
    modified: posts.map((x) => x.modified).sort().at(-1),
    main: `<main>
<div class="blog-top index"><div class="wrap">
<h1>Blog</h1>
<p class="dek">How to get more of your money home.</p>
<a class="first" href="/blog/${first.slug}">${picture(first, { big: true })}<div><span class="kind">Start here</span><h2>${first.h1}</h2><p>${first.description}</p>${byline(first, 'div')}</div></a>
</div></div>
${shelf('Find your best price.', 'Where to look, and what to look at.', before, big(before))}
${shelf('Transfer companies, compared.', 'No company here pays us.', compared, big(compared))}
${shelf('Inside the app.', 'What it does, and how to use it.', app, big(app))}
<p class="lab-note wrap">Looking for our research? It’s on <a href="https://www.remitbridgelabs.org/blog">the lab’s own blog</a>.</p>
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
