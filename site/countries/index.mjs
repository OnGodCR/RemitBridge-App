// The country pages (D336): /send-money-to-india and the others. One template, one file of facts
// for each country, plain HTML that reads in full without script.
//
// Live since 2026-12-31. With LIVE false, a normal build, the one Vercel runs, writes no country
// page and lists none, and node build.mjs preview still builds them to look at.
//
// To add a country: copy india.mjs, change every fact and its source, add it to PAGES, render its
// pictures (marketing/blog/covers: countries.py for the top, country-things.py for the cards), and run node --test site/countries. Only add one
// that has current prices from at least three companies in Compare.
import india from './india.mjs';
import mexico from './mexico.mjs';
import philippines from './the-philippines.mjs';
import { page } from './template.mjs';

export const LIVE = true;
export const PAGES = [india, philippines, mexico];
export const pathOf = (c) => `/send-money-to-${c.slug}`;

/** [{ path, html }], still holding <!--HEAD--> and <!--FOOTER--> for build.mjs to fill. */
export const countryPages = () =>
  PAGES.map((c) => ({ path: pathOf(c), html: page(c, PAGES.filter((o) => o !== c).map((o) => ({ ...o, path: pathOf(o) }))) }));
