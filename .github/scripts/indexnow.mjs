// Tells Bing, and the other engines that share IndexNow, which pages of our two sites are new or
// changed (D320). Bing's index feeds Copilot, and ChatGPT's search has used it. Google doesn't take part.
//
//   node .github/scripts/indexnow.mjs           pages dated in the last two days
//   node .github/scripts/indexnow.mjs --all     every page in both sitemaps
//   node .github/scripts/indexnow.mjs --dry     prints them, sends nothing
//
// The key isn't a secret: it proves we run the site because the same text is served at /<key>.txt.
import { pathToFileURL } from 'node:url';

const KEY = '9b2f59502c418cc8df06b2e971da4ea8';
const HOSTS = ['app.remitbridgelabs.org', 'www.remitbridgelabs.org'];

/** The addresses in a sitemap, only those dated on or after `since` (YYYY-MM-DD) when it's given. */
export function pagesIn(xml, since) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, url]) => ({
      loc: url.match(/<loc>(.*?)<\/loc>/)[1].replace(/&amp;/g, '&'),
      day: (url.match(/<lastmod>(\d{4}-\d{2}-\d{2})/) || [])[1],
    }))
    .filter(({ day }) => !since || (day && day >= since))
    .map(({ loc }) => loc);
}

async function main(args) {
  const since = args.includes('--all') ? undefined : new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  let failed = false;
  for (const host of HOSTS) {
    try {
      const sitemap = await fetch(`https://${host}/sitemap.xml`);
      if (!sitemap.ok) throw new Error(`sitemap answered ${sitemap.status}`);
      const urlList = pagesIn(await sitemap.text(), since);
      console.log(`${host}: ${urlList.length} pages`);
      if (!urlList.length || args.includes('--dry')) {
        urlList.forEach((u) => console.log(`  ${u}`));
        continue;
      }
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList }),
      });
      // 200 is taken; 202 is taken, with the key still to be checked.
      if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
      console.log(`  sent (${res.status})`);
    } catch (e) {
      failed = true;
      console.error(`${host}: ${e.message}`);
    }
  }
  if (failed) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2));
