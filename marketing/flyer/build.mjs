/**
 * The one-page flyer with a QR code (docs/outreach/emails-from-home.md, email 1).
 *
 *   node marketing/flyer/build.mjs uwkc        -> RemitBridge-flyer-uwkc.pdf, QR to /p/uwkc
 *   node marketing/flyer/build.mjs             -> RemitBridge-flyer.pdf, QR to the home page
 *
 * US Letter, printed by Chrome. The partner name only changes the QR code and the address
 * under it, so visits from each place are counted apart (D48).
 *
 * The example is worked with the one total-cost formula: fee first, then the markup on what
 * is left. $500 with a $3.99 fee and a rate 2% below mid-market: (500 - 3.99) x 2% = $9.92.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { toQR } from 'toqr';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(here, '../../site');
const { CONTACT_EMAIL } = JSON.parse(readFileSync(path.join(site, 'site.config.json'), 'utf8'));
const partner = process.argv[2];
if (partner && !/^[a-z0-9-]{1,40}$/.test(partner)) throw new Error('Partner names are lowercase letters, digits and dashes.');
const address = `app.remitbridgelabs.org${partner ? `/p/${partner}` : ''}`;

const SEND = 500;
const FEE = 3.99;
const MARKUP = 0.02;
const hidden = Math.round((SEND - FEE) * MARKUP * 100) / 100;
const usd = (x) => `$${x.toFixed(2)}`;

const modules = toQR(`https://${address}`);
const n = Math.sqrt(modules.length);
let dots = '';
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (modules[y * n + x]) dots += `M${x} ${y}h1v1h-1z`;
const qr = `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${address}"><path d="${dots}" fill="#1c2024"/></svg>`;

const face = (weight, file) =>
  `@font-face{font-family:"Plus Jakarta Sans";font-weight:${weight};src:url("${pathToFileURL(path.join(site, 'fonts', file))}")}`;
const arch = '<path d="M2 17Q24 3 46 17"/><path d="M14 30v-6q10-9 20 0v6"/>';

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>RemitBridge flyer</title><style>
${face(500, 'PlusJakartaSans_500Medium.ttf')}${face(700, 'PlusJakartaSans_700Bold.ttf')}${face(800, 'PlusJakartaSans_800ExtraBold.ttf')}
@page{size:8.5in 11in;margin:0}
*{box-sizing:border-box;margin:0}
body{width:8.5in;height:11in;font:500 13.5pt/1.42 "Plus Jakarta Sans";color:#1c2024;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;display:flex;flex-direction:column}
.top{position:relative;overflow:hidden;background:#14705a;color:#fff;padding:.5in .7in .5in}
.top .bg{position:absolute;right:-1.5in;top:.15in;width:6.6in;stroke:#fff;opacity:.09}
.brand{position:relative;display:flex;align-items:center;gap:.12in;font-weight:800;font-size:17pt;letter-spacing:-.01em}
.brand svg{width:.5in}
h1{position:relative;font-weight:800;font-size:47pt;line-height:1.04;letter-spacing:-.03em;margin-top:.4in;max-width:6.9in;text-wrap:balance}
.top p{position:relative;font-size:18pt;line-height:1.36;margin-top:.24in;max-width:6.1in}
.sum{padding:.36in .7in 0}
.sum h2,.scan h2{font-weight:800;letter-spacing:-.02em;line-height:1.12}
.sum h2{font-size:18pt;margin-bottom:.1in}
dl{font-variant-numeric:tabular-nums}
dl div{display:flex;justify-content:space-between;gap:.3in;padding:.07in 0;border-bottom:1px solid #d5dbd8}
dl div:last-child{border:0;font-weight:800;font-size:18pt}
.scan{flex:1;display:flex;gap:.45in;align-items:center;padding:0 .7in}
.code{flex:none;width:2.75in}
.qr{display:block;width:2.75in;height:2.75in}
.code p{font-weight:700;font-size:10.5pt;margin-top:.1in;text-align:center;white-space:nowrap}
.scan h2{font-size:24pt;margin-bottom:.13in;text-wrap:balance}
.scan p+p{margin-top:.12in}
b{font-weight:700}
footer{margin:0 .7in;padding:.16in 0 .42in;border-top:1px solid #d5dbd8;font-size:9.5pt;line-height:1.5;color:#4b545f}
</style></head><body>
<section class="top">
<svg class="bg" viewBox="0 0 48 32" fill="none" stroke-width="3" stroke-linecap="round">${arch}</svg>
<div class="brand"><svg viewBox="0 0 48 32" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round">${arch}</svg>RemitBridge</div>
<h1>Do you send money to family abroad?</h1>
<p>The fee is only part of the cost. The rest is hidden in the exchange rate.</p>
</section>
<section class="sum">
<h2>Example: sending ${usd(SEND).replace('.00', '')}</h2>
<dl>
<div><dt>The fee you see</dt><dd>${usd(FEE)}</dd></div>
<div><dt>The cost you don’t see, if the rate is ${MARKUP * 100}% too low</dt><dd>${usd(hidden)}</dd></div>
<div><dt>What it really cost</dt><dd>${usd(FEE + hidden)}</dd></div>
</dl>
</section>
<section class="scan">
<div class="code">${qr}<p>${address}</p></div>
<div>
<h2>See how much your family would get</h2>
<p>Pick a country and an amount. RemitBridge shows what each company would deliver, with the fee and the rate counted together.</p>
<p><b>Free on iPhone and Android.</b> No ads, and no account needed to compare.</p>
<p><b>On WhatsApp?</b> Text “500 to Mexico” to +1&nbsp;601&#8209;980&#8209;1089.</p>
</div>
</section>
<footer>For money sent from the US to more than 20 countries. Also in Hindi, Spanish, Tagalog and Vietnamese. RemitBridge only gives information: it never sends or holds money, and companies can’t pay to be ranked higher. Made by RemitBridge Labs, a nonprofit corporation. ${CONTACT_EMAIL}</footer>
</body></html>`;

// The page and Chrome's profile stay in the system's temporary folder, which clears itself.
const work = mkdtempSync(path.join(tmpdir(), 'remitbridge-flyer-'));
const page = path.join(work, 'flyer.html');
const out = path.join(here, `RemitBridge-flyer${partner ? `-${partner}` : ''}.pdf`);
writeFileSync(page, html);
execFileSync(
  process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--user-data-dir=${path.join(work, 'chrome')}`, '--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(page).href],
  { stdio: 'ignore', timeout: 60000 },
);
console.log(out);
