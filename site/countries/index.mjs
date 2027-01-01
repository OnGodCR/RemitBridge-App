// The country pages (D336): /send-money-to-india and the others. One template, one file of facts
// for each country, plain HTML that reads in full without script.
//
// Live since 2026-12-31. With LIVE false, a normal build, the one Vercel runs, writes no country
// page and lists none, and node build.mjs preview still builds them to look at.
//
// To add a country: copy the file of one like it, change every fact and its source, add it to PAGES,
// render its pictures (marketing/blog/covers: countries_more.py for the top, country-things.py for
// the cards), and run node --test site/countries. Only add one that has current prices from at least
// three companies in Compare and something of its own to say: how money arrives there, what the
// family needs, what goes wrong. Google removes pages that only change the country's name.
import bangladesh from './bangladesh.mjs';
import colombia from './colombia.mjs';
import { hub } from './hub.mjs';
import india from './india.mjs';
import kenya from './kenya.mjs';
import mexico from './mexico.mjs';
import pakistan from './pakistan.mjs';
import { page } from './template.mjs';
import dominicanRepublic from './the-dominican-republic.mjs';
import philippines from './the-philippines.mjs';
import vietnam from './vietnam.mjs';

export const LIVE = true;
export const PAGES = [india, philippines, mexico, vietnam, dominicanRepublic, colombia, pakistan, bangladesh, kenya];
export const HUB = '/send-money';
export const pathOf = (c) => `/send-money-to-${c.slug}`;

/** [{ path, html }], still holding <!--HEAD--> and <!--FOOTER--> for build.mjs to fill. */
export function countryPages() {
  const all = PAGES.map((c) => ({ ...c, path: pathOf(c) }));
  const find = (slug) => all.find((c) => c.slug === slug) ?? fail(slug);
  return [{ path: HUB, html: hub(all) }, ...all.map((c) => ({ path: c.path, html: page(c, c.near.map(find), all.length) }))];
}
const fail = (slug) => { throw new Error(`no country page called ${slug}`); };
