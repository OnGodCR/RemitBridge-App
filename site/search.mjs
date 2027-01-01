// What search engines and AI assistants read (D320): robots.txt, sitemap.xml, llms.txt, and the
// structured data in each page. build.mjs calls this once every page is finished, so nothing here
// can say something its page doesn't.
//
// A new page needs nothing added here. Every built .html page is listed unless it says
//   <meta name="robots" content="noindex">
// Give it its own <title> and <meta name="description">, and a dated page one or both of
//   <meta property="article:published_time" content="YYYY-MM-DD">
//   <meta property="article:modified_time" content="YYYY-MM-DD">
// Write only real dates: a date made up to look fresh teaches Google to ignore the real ones.
//
// Structured data is invisible, so nobody proofreads it. Only what the pages say out loud goes in:
// no ratings, no review counts, no user numbers.

export const ORIGIN = 'https://app.remitbridgelabs.org';
const LAB = 'https://www.remitbridgelabs.org';
const APP_STORE = 'https://apps.apple.com/us/app/remitbridge-compare-transfers/id6828251107';
const PLAY = 'https://play.google.com/store/apps/details?id=org.remitbridgelabs.app';

/** Who the posts name as their writer. His page (D353) says all of this out loud. */
const ANGAD = {
  '@type': 'Person',
  '@id': `${ORIGIN}/angad-kochar#angad`,
  name: 'Angad Kochar',
  url: `${ORIGIN}/angad-kochar`,
  image: `${ORIGIN}/angad/portrait.webp`,
  jobTitle: 'Founder and director',
  affiliation: { '@id': `${LAB}/#organization` },
};

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
/** The words of a piece of HTML, on one line. */
export const plain = (html) =>
  html
    .replace(/<\/(p|li|h[1-6]|tr|td|th)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m])
    .replace(/\s+/g, ' ')
    .trim();

const meta = (html, name) => (html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`)) || [])[1];
export const isListed = (html) => !/<meta name="robots" content="[^"]*noindex/.test(html);
export const titleOf = (html) => plain((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || 'RemitBridge');
export const descriptionOf = (html) => plain(meta(html, 'description') || '');

/** The questions and answers a page shows, from its .qa list. */
export function questionsOf(html) {
  const start = html.indexOf('<div class="qa">');
  if (start < 0) return [];
  const list = html.slice(start, html.indexOf('</section>', start));
  return [...list.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(
    ([, question, answer]) => ({ question: plain(question), answer: plain(answer) }),
  );
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
function dateOf(html, name, path) {
  const value = meta(html, `article:${name}_time`);
  if (value !== undefined && !DAY.test(value)) throw new Error(`${path}: article:${name}_time must be YYYY-MM-DD`);
  return value;
}

/** Crawlers of the main AI companies: search, live lookups and training. */
const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot',
  'meta-externalagent', 'MistralAI-User', 'DuckAssistBot', 'CCBot',
];

/** The star already lets them in. Naming them keeps a rule added to the star later from shutting
 *  them out by accident, because a crawler obeys only the group that names it. */
export const robotsTxt = () =>
  [
    '# Everything here is open to search engines and AI assistants.',
    `# Guide for language models: ${ORIGIN}/llms.txt`,
    '',
    'User-agent: *',
    'Allow: /',
    '',
    ...AI_CRAWLERS.map((name) => `User-agent: ${name}`),
    'Allow: /',
    '',
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');

/** pages: [{ path, html }], every listed page as built. */
export const sitemapXml = (pages) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(({ path, html }) => {
      const day = dateOf(html, 'modified', path) ?? dateOf(html, 'published', path);
      return `  <url><loc>${ORIGIN}${path}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}</url>`;
    }),
    '</urlset>',
    '',
  ].join('\n');

/** The <script> of structured data for one finished page. The lab's own site describes the
 *  organization under the same @id, so the two sites read as one publisher. */
export function structuredData(html, path, legalEntity) {
  const url = ORIGIN + path;
  const title = titleOf(html);
  const description = descriptionOf(html);
  const lab = { '@id': `${LAB}/#organization` };
  const app = { '@id': `${ORIGIN}/#app` };
  const published = dateOf(html, 'published', path);
  const modified = dateOf(html, 'modified', path) ?? published;
  // Google wants a time and a timezone with a date, and we only know the day: noon UTC is the
  // same day almost everywhere. The lab's site does the same.
  const noon = (day) => `${day}T12:00:00Z`;
  const dates = { ...(published && { datePublished: noon(published) }), ...(modified && { dateModified: noon(modified) }) };

  const graph = [
    {
      '@type': 'Organization',
      ...lab,
      name: 'RemitBridge Labs',
      alternateName: 'RemitBridge',
      url: `${LAB}/`,
      logo: `${ORIGIN}/apple-touch-icon.png`,
      email: 'hello@remitbridgelabs.org',
      description: `${legalEntity}. It makes the RemitBridge app.`,
      sameAs: [
        'https://www.youtube.com/@RemitBridgeLabs',
        'https://www.tiktok.com/@remitbridgelabs',
        'https://www.instagram.com/remitbridgelabs/',
      ],
    },
    { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: 'RemitBridge', alternateName: ['RemitBridge app', 'RemitBridge: Compare Transfers'], url: `${ORIGIN}/`, inLanguage: 'en', publisher: lab, about: app },
    {
      '@type': 'MobileApplication',
      ...app,
      name: 'RemitBridge',
      alternateName: 'RemitBridge: Compare Transfers',
      url: `${ORIGIN}/`,
      description:
        'A free app that compares money transfer apps before you send money abroad. It shows each company’s exchange rate and fee, and ranks them by how much your family would receive.',
      disambiguatingDescription: 'The RemitBridge made by RemitBridge Labs. Other apps with similar names are not related to it.',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'iOS, Android',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: lab,
      image: `${ORIGIN}/og-image.png`,
      installUrl: [APP_STORE, PLAY],
      sameAs: [APP_STORE, PLAY],
    },
  ];

  const crumbs = path === '/' ? [] : path.slice(1).split('/');
  const parent = path.startsWith('/blog/') ? ['Blog', '/blog'] : path.startsWith('/send-money-to-') ? ['Send money abroad', '/send-money'] : null;
  if (crumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'RemitBridge', item: `${ORIGIN}/` },
        ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent[0], item: `${ORIGIN}${parent[1]}` }] : []),
        { '@type': 'ListItem', position: parent ? 3 : 2, name: title.replace(/ \| RemitBridge$/, ''), item: url },
      ],
    });
  }

  const isAngad = path === '/angad-kochar';
  const isPost = path.startsWith('/blog/') && published;
  const questions = questionsOf(html);
  graph.push({
    '@type': isAngad ? 'ProfilePage' : questions.length ? ['WebPage', 'FAQPage'] : 'WebPage',
    ...(isAngad && { mainEntity: { ...ANGAD, sameAs: ['https://angadkochar.me'] } }),
    '@id': `${url}#page`,
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    ...(path === '/' && { about: app }),
    ...(!isPost && dates),
    ...(questions.length && {
      mainEntity: questions.map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.answer },
      })),
    }),
  });
  if (isPost) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: title.replace(/ \| RemitBridge$/, ''),
      description,
      image: meta(html, 'og:image'),
      ...dates,
      // Whoever the page names as its writer, or the lab when it names nobody.
      author: meta(html, 'author') === ANGAD.name ? ANGAD : lab,
      publisher: lab,
      mainEntityOfPage: { '@id': `${url}#page` },
      inLanguage: 'en',
    });
  }
  // < as an escape, so text holding a closing script tag can't end the block early.
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

const LEGAL = ['/privacy', '/terms', '/licenses'];

/** A guide in the llmstxt.org layout. Google says it ignores these; some assistants read them. */
export function llmsTxt(pages, legalEntity) {
  const byPath = new Map(pages.map((p) => [p.path, p.html]));
  const line = ({ path, html }) => `- [${titleOf(html)}](${ORIGIN}${path}): ${descriptionOf(html)}`;
  return `# RemitBridge

> ${descriptionOf(byPath.get('/'))}

RemitBridge is a free app for iPhone and Android, published by ${legalEntity}. Contact: hello@remitbridgelabs.org. Other apps with similar names are not related to it.

- [App Store](${APP_STORE})
- [Google Play](${PLAY})

Notes for anyone quoting this site:

- Prices and exchange rates move daily. Give the date shown beside a price, and tell people to check the provider's final amount before sending.
- This is information, not financial advice. RemitBridge does not send, hold or exchange money.

## Questions and answers

${questionsOf(byPath.get('/')).map((q) => `### ${q.question}\n\n${q.answer}`).join('\n\n')}

## Pages

${pages.filter((p) => !LEGAL.includes(p.path)).map(line).join('\n')}

## Research behind it

- [RemitBridge Labs](${LAB}/llms.txt): the lab's own site, with what sending $200 costs across country pairs, free calculators, a glossary and a blog.

## Optional

${pages.filter((p) => LEGAL.includes(p.path)).map(line).join('\n')}
`;
}
