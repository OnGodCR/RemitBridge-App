// Builds the site into dist/ (DECISIONS.md D141): every page as written, with the operator's
// details from site.config.json filled in. Vercel runs this on each deploy (vercel.json).
//
// The values go into the HTML itself, not in by script, because Meta's domain check reads
// the raw page and runs no JavaScript.
//
//   node build.mjs        writes dist/
//   node build.mjs check  only checks the config and the pages, writes nothing
//   node build.mjs preview  dist/ with the country pages even if countries/index.mjs has
//                           LIVE false, which takes them off the site (D336)
//
// In a page:
//   <!--HEAD-->                  Meta's domain verification tag, when the value is set, the
//                                share tags, and Vercel Web Analytics (D274). The finished page
//                                also gets its structured data here (search.mjs, D320)
//   <!--FOOTER-->                the footer: links, the © line, the email and the address
//   <!--BIO-->                   Angad's bio, copied from angad-kochar.html so the two can't differ (D353)
//   {{LEGAL_NAME}}               RemitBridge Labs
//   {{LEGAL_ENTITY}}             RemitBridge Labs, a Washington nonprofit corporation (the
//                                name alone until INCORPORATED)
//   {{CONTACT_EMAIL}}            the contact address
//   {{MAILING_ADDRESS_LINE}}     the mailing address, or, with none set (Angad's choice,
//                                2026-10-03), a line asking people to email for it
// An unknown {{TOKEN}} stops the build, so a typo can't ship as text.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { HUB, LIVE, PAGES, countryPages, pathOf } from './countries/index.mjs';
import { APP_LEGAL, appLegalText, checkAppLegal } from './legal-for-app.mjs';
import { ORIGIN, isListed, llmsTxt, robotsTxt, sitemapXml, structuredData } from './search.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');
/** Kept out of the published site, with every other dotfile except .well-known (Apple's
 *  apple-app-site-association for universal links, D48). */
const SKIP = new Set(['countries', '_png', 'site.config.json', 'vercel.json', 'dist', 'node_modules', '.vercel']);

export function loadConfig(text = readFileSync(join(root, 'site.config.json'), 'utf8')) {
  const c = JSON.parse(text);
  const problems = [];
  if (typeof c.LEGAL_NAME !== 'string' || !c.LEGAL_NAME.trim()) problems.push('LEGAL_NAME is empty');
  if (typeof c.CONTACT_EMAIL !== 'string' || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(c.CONTACT_EMAIL)) {
    problems.push('CONTACT_EMAIL is not an email address');
  }
  if (typeof c.MAILING_ADDRESS !== 'string') problems.push('MAILING_ADDRESS must be a string ("" for none)');
  if (typeof c.META_DOMAIN_VERIFICATION !== 'string' || !/^[A-Za-z0-9]*$/.test(c.META_DOMAIN_VERIFICATION)) {
    problems.push('META_DOMAIN_VERIFICATION must be letters and digits only ("" for none)');
  }
  if (typeof c.INCORPORATED !== 'boolean') problems.push('INCORPORATED must be true or false');
  if (problems.length) throw new Error(`site.config.json: ${problems.join('; ')}`);
  return c;
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "RemitBridge Labs, a Washington nonprofit corporation", the status only once the state has accepted it. */
export function legalEntity(c) {
  return `${c.LEGAL_NAME}${c.INCORPORATED ? ', a Washington nonprofit corporation' : ''}`;
}

/** "© 2026 RemitBridge Labs, a Washington nonprofit corporation". */
export function copyrightLine(c) {
  return `© 2026 ${legalEntity(c)}`;
}

/** The country pages are in this build: they're live, or it's a preview. */
let withCountries = LIVE;

/** Angad's bio, as his own page has it. */
const bio = () => {
  const m = readFileSync(join(root, 'angad-kochar.html'), 'utf8').match(/<!--bio-->\n([\s\S]*?)\n\s*<!--\/bio-->/);
  if (!m) throw new Error('angad-kochar.html: needs <!--bio--> and <!--/bio-->');
  return m[1].trim();
};

/** Vercel Web Analytics on every page (D274). Vercel serves the script itself, at this path. */
const ANALYTICS = '<script defer src="/_vercel/insights/script.js"></script>';

export function render(html, c, pagePath = '/') {
  const email = escape(c.CONTACT_EMAIL);
  const address = c.MAILING_ADDRESS.trim();
  const verify = c.META_DOMAIN_VERIFICATION
    ? `<meta name="facebook-domain-verification" content="${c.META_DOMAIN_VERIFICATION}">`
    : '';
  const head = [verify, shareTags(html, pagePath), ANALYTICS].filter(Boolean).join('\n');
  const footer = [
    '<footer><div class="wrap">',
    '<nav><a href="/">Home</a><a href="/how-it-works">How it works</a><a href="/about">About</a><a href="/lab">Full lab</a><a href="/blog">Blog</a><a href="/price-reports">Price reports</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/licenses">Licenses</a><a href="/support">Contact</a><a href="https://www.remitbridgelabs.org">remitbridgelabs.org</a></nav>',
    withCountries && `<nav aria-label="Countries">${PAGES.slice(0, 6).map((c) => `<a href="${pathOf(c)}">Send money to ${c.name}</a>`).join('')}<a href="${HUB}">All countries</a></nav>`,
    `<p class="legal">${escape(copyrightLine(c))}<br><a href="mailto:${email}">${email}</a>${address ? `<br>${escape(address)}` : ''}</p>`,
    '</div></footer>',
  ].filter(Boolean).join('\n');
  const tokens = {
    LEGAL_NAME: escape(c.LEGAL_NAME),
    LEGAL_ENTITY: escape(legalEntity(c)),
    CONTACT_EMAIL: email,
    MAILING_ADDRESS_LINE: address
      ? `<p>${escape(address)}</p>`
      : `<p>Need our mailing address? Email <a href="mailto:${email}">${email}</a> and we'll send it.</p>`,
  };
  return html
    .replace('<!--HEAD-->', head)
    .replace('<!--FOOTER-->', footer)
    .replace('<!--BIO-->', bio)
    .replace(/\{\{([A-Z_]+)\}\}/g, (whole, name) => {
      if (!(name in tokens)) throw new Error(`unknown token ${whole}`);
      return tokens[name];
    });
}

/**
 * The document pages (privacy, terms, support) as written are a plain run of headings and
 * text, which is how they should be edited. This lays them out at build time, so it holds
 * without script: the title and date move into a green band above the text, every h2 gets
 * an id, and a contents list built from those headings sits beside the text
 * on wide screens. A page that opens with "In short" gets that list as a summary card.
 * Pages without <main class="wrap"> (the landing page, partner links) pass through.
 */
const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;|['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function docLayout(html) {
  const m = html.match(/<main class="wrap">\n?<h1>(.*?)<\/h1>\n?(?:<p class="muted">(.*?)<\/p>\n?)?([\s\S]*?)<\/main>/);
  if (!m) return html;
  const [whole, title, updated, body] = m;
  const heads = [];
  let content = body.replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
    const id = slug(text);
    heads.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  });
  content = content.replace(/(<h2 id="in-short">[\s\S]*?<\/h2>\n?<ul>[\s\S]*?<\/ul>)/, '<section class="summary">$1</section>');
  const toc = heads.map((h) => `<li><a href="#${h.id}">${h.text}</a></li>`).join('');
  return html.replace(whole, [
    '<div class="doc-hero"><div class="wrap">',
    `<h1>${title}</h1>`,
    updated ? `<p class="updated">${updated}</p>` : '',
    '</div></div>',
    heads.length ? '<div class="doc wrap">' : '<div class="doc solo wrap">',
    heads.length && `<aside class="toc" aria-label="On this page"><p>On this page</p><ol>${toc}</ol></aside>`,
    `<main class="sheet">${content}</main>`,
    '</div>',
    // Highlights the section being read. Only a class changes; without script the list
    // still works as plain links.
    `<script>(function(){var l=document.querySelectorAll('.toc a');if(!('IntersectionObserver'in window))return;var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){l.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id)})}})},{rootMargin:'-80px 0px -70% 0px'});document.querySelectorAll('.sheet h2[id]').forEach(function(h){o.observe(h)})})()</script>`,
  ].filter(Boolean).join('\n'));
}

/** The address a page is served at: privacy.html is /privacy (cleanUrls), index.html is /. */
const pathFor = (file) => '/' + file.replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');

/**
 * Canonical, Open Graph and Twitter tags for a page, read from its own <title> and
 * description so each page previews as itself when a link to it is shared. Pages marked
 * noindex get the image and title but no canonical.
 */
export function shareTags(html, pagePath) {
  const title = (html.match(/<title>(.*?)<\/title>/) || [])[1] || 'RemitBridge';
  const description = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
  const url = ORIGIN + (pagePath === '/' ? '/' : pagePath);
  const canonical = isListed(html);
  // A page can bring its own 1200x630 picture: <meta name="share-image" content="/covers/x.jpg">.
  const own = (html.match(/<meta name="share-image" content="([^"]*)">/) || [])[1];
  const image = `${ORIGIN}${own ?? '/og-image.png?v=2'}`;
  return [
    canonical && `<link rel="canonical" href="${url}">`,
    // Without this Google may show a small picture and decides itself how much text it can quote.
    canonical && '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    `<meta property="og:type" content="${html.includes('article:published_time') ? 'article' : 'website'}">`,
    '<meta property="og:site_name" content="RemitBridge">',
    `<meta property="og:title" content="${title}">`,
    description && `<meta property="og:description" content="${description}">`,
    canonical && `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${own ? title : 'RemitBridge: see what your family really receives.'}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    description && `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
  ].filter(Boolean).join('\n');
}

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name) || name.endsWith('.mjs') || (name.startsWith('.') && name !== '.well-known')) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

/** The country pages with their own styles, script and pictures, or nothing while they're held. */
function countries() {
  if (!withCountries) return { pages: [], assets: [] };
  const dir = join(root, 'countries');
  const pictures = readdirSync(join(dir, 'pictures')).map((name) => [join(dir, 'pictures', name), join('covers', name)]);
  return {
    pages: countryPages().map(({ path, html }) => ({ file: `${path.slice(1)}.html`, html })),
    assets: [...['countries.css', 'countries.js'].map((name) => [join(dir, name), name]), ...pictures],
  };
}

function build({ write, preview = false }) {
  const config = loadConfig();
  if (write) {
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
  }
  const built = [];
  withCountries = LIVE || preview;
  const extra = countries();
  const sources = [
    ...files(root).map((path) => ({ path, file: relative(root, path) })),
    ...extra.pages,
    ...extra.assets.map(([path, file]) => ({ path, file })),
  ];
  for (const { path, file, html: made } of sources) {
    const target = join(out, file);
    if (file.endsWith('.html')) {
      const html = made ?? readFileSync(path, 'utf8');
      if (!html.includes('<!--HEAD-->') || !html.includes('<!--FOOTER-->')) {
        throw new Error(`${file}: needs <!--HEAD--> and <!--FOOTER-->`);
      }
      const pagePath = pathFor(file);
      let page = docLayout(render(html, config, pagePath));
      checkDashes(file, page);
      if (isListed(page)) {
        page = page.replace('</head>', () => `${structuredData(page, pagePath, legalEntity(config))}\n</head>`);
        built.push({ path: pagePath, html: page });
      }
      if (write) {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, page);
      }
    } else if (write) {
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(path, target);
    }
  }
  checkSearchText(built);
  built.sort((a, b) => a.path.localeCompare(b.path));
  const crawlerFiles = { 'robots.txt': robotsTxt(), 'sitemap.xml': sitemapXml(built), 'llms.txt': llmsTxt(built, legalEntity(config)) };
  if (write) for (const [name, text] of Object.entries(crawlerFiles)) writeFileSync(join(out, name), text);
}

/**
 * No em-dash in any title or description (Angad, 2026-12-31, D345), and no spaced en-dash in its
 * place. The title is also the tab's and the link preview's, and the h1 is the title on the page.
 */
const DASH = /\u2014|&mdash;|&#(?:8212|x2014);|\s(?:\u2013|&ndash;|&#(?:8211|x2013);)\s/i;
export function checkDashes(file, html) {
  const texts = [...html.matchAll(/<title>([\s\S]*?)<\/title>|<h1[^>]*>([\s\S]*?)<\/h1>|<meta (?:name|property)="(?:og:|twitter:)?(?:title|description)" content="([^"]*)"/g)];
  for (const [, title, h1, meta] of texts) {
    const text = title ?? h1 ?? meta;
    if (DASH.test(text)) throw new Error(`${file}: a title or description can't have a dash: "${text}"`);
  }
}

/** Two pages with the same title or description compete with each other in a search. */
function checkSearchText(pages) {
  for (const tag of [/<title>(.*?)<\/title>/, /<meta name="description" content="([^"]*)">/]) {
    const seen = new Map();
    for (const { path, html } of pages) {
      const text = (html.match(tag) || [])[1];
      if (!text) throw new Error(`${path}: needs a <title> and a <meta name="description" content="...">`);
      if (seen.has(text)) throw new Error(`${path} and ${seen.get(text)} share a title or description: "${text}"`);
      seen.set(text, path);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build({ write: process.argv[2] !== 'check', preview: process.argv[2] === 'preview' });
  // The app carries the terms and privacy policy as text (D188): keep it the same words.
  // Skipped where only site/ is checked out (Vercel's project root), which has no app.
  if (existsSync(dirname(APP_LEGAL))) {
    if (process.argv[2] === 'check') checkAppLegal();
    else writeFileSync(APP_LEGAL, appLegalText());
  }
}
