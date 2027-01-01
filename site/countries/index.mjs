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
// Costs come from the World Bank's survey (`survey`). A country it leaves out has `worth` instead: a
// year of the market rate, as in canada.mjs.
import bangladesh from './bangladesh.mjs';
import canada from './canada.mjs';
import colombia from './colombia.mjs';
import { hub } from './hub.mjs';
import india from './india.mjs';
import kenya from './kenya.mjs';
import mexico from './mexico.mjs';
import pakistan from './pakistan.mjs';
import { page } from './template.mjs';
import dominicanRepublic from './the-dominican-republic.mjs';
import philippines from './the-philippines.mjs';
import uk from './the-uk.mjs';
import vietnam from './vietnam.mjs';

export const LIVE = true;
/** In the order people in the US search for them (Google Trends, 2023 to 2025). The footer names the first six. */
export const PAGES = [mexico, india, canada, philippines, uk, pakistan, colombia, kenya, vietnam, dominicanRepublic, bangladesh];
export const HUB = '/send-money';
export const pathOf = (c) => `/send-money-to-${c.slug}`;

/** [{ path, html }], still holding <!--HEAD--> and <!--FOOTER--> for build.mjs to fill. */
export function countryPages() {
  const all = PAGES.map((c) => ({ ...c, path: pathOf(c) }));
  const find = (slug) => all.find((c) => c.slug === slug) ?? fail(slug);
  return [{ path: HUB, html: hub(all) }, ...all.map((c) => ({ path: c.path, html: page(c, c.near.map(find), all.length) }))];
}
const fail = (slug) => { throw new Error(`no country page called ${slug}`); };
