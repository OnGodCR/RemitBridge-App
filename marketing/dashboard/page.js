// The page. Everything it shows comes from /data, and it draws again after every change.
const $ = (s, el = document) => el.querySelector(s), main = $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NAMES = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', website: 'Vercel', apple: 'App Store', google: 'Google Play', ads: 'Apple Ads' }, SLOTS = { ai: 'AI video', camera: 'You explain', carousel: 'Carousel', misc: 'Misc', trial: 'Trial reel' };
const STATES = { posted: 'Posted', review: 'Needs your OK', changes: 'You asked for a change', approved: 'Approved', editing: 'Claude is editing it', idea: 'Not made yet', script: 'Script needs your OK', waiting: 'Waits for the long video', needs: 'Needs you to film it', skipped: 'Skipped' };
// Five places (Angad, 2026-12-26: "a lot of tabs"). Approvals are on Home, filming is in Scripts, every number is in Analytics, and Claude's own side is in Claude.
const TABS = { home: 'Home', calendar: 'Calendar', scripts: 'Scripts', music: 'Music', results: 'Analytics', claude: 'Claude' };
const MOVED = { scheduled: ['calendar'], ideas: ['calendar'], day: ['calendar', 'day'], needs: ['home'], posted: ['results', 'posts'], long: ['scripts', 'software'], analytics: ['results'], docs: ['claude'], website: ['results', 'website'] };  // links from before
const ICONS = { home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>', calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', scripts: '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 12.5h6M9 16h3.5"/>', music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>', results: '<path d="M4 19.5h16M6 16l4-5 3.5 3L19 7"/>', claude: '<path d="M19.5 11a7.6 7.6 0 0 0-13.6-3.600M4.500 13a7.6 7.600 0 0 0 13.6 3.6"/><path d="M5.500 3.500v4h4M18.500 20.500v-4h-4"/>' };
// What a color means everywhere: red waits on Angad, yellow is ready for its time, green is up, and plain is still Claude's to make
const MARKS = { ask: ['Needs you', ['review', 'needs', 'script']], ready: ['Ready to go up', ['approved']], done: ['Posted', ['posted']], none: ["Claude's making it", ['idea', 'editing', 'waiting', 'changes', 'skipped']] };
const nth = (p) => p.slot === 'camera' && p.blog ? p.blog - (p.blog > 25) : 0, sort = (p) => nth(p) ? `Day ${nth(p)}, you explain` : SLOTS[p.slot];  // his series: the carousel about the same blog post has the same title. Post 25 has no day of its own
const KINDS = { ai: 'AI.', camera: 'You.', carousel: 'Carousel.', misc: 'Misc.' };  // short enough for a square on the calendar
const markOf = (p) => p.state === 'needs' && !p.script ? 'none' : Object.keys(MARKS).find((k) => MARKS[k][1].includes(p.state));
const SIGNS = { ask: '<path d="M8 3.6v5.2"/><path d="M8 12.2v.01"/>', ready: '<circle cx="8" cy="8" r="5.6"/><path d="M8 5v3.2l2 1.3"/>', done: '<path d="M3.4 8.4l3 3 6.2-6.6"/>', none: '<circle cx="8" cy="8" r="5.6" stroke-dasharray="2.2 2.4"/>' };
const sign = (p) => `<svg class="sign" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SIGNS[markOf(p)]}</svg>`;
const DRAWN = { ai: '<rect x="3" y="4.5" width="18" height="15" rx="4"/><path d="M10.2 9.2v5.6l4.8-2.8z" fill="currentColor"/>', camera: '<circle cx="12" cy="8.4" r="3.9"/><path d="M4.6 20c.8-4 3.7-6 7.4-6s6.6 2 7.4 6"/>', carousel: '<rect x="3" y="6" width="11.5" height="14" rx="3"/><path d="M9 3.5h8.5a3 3 0 0 1 3 3V16"/>', misc: '<path d="M12 4v16M4 12h16M6.5 6.5l11 11M17.5 6.5l-11 11"/>' };
const LOGOS = {
  tiktok: '<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
  youtube: '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>',
  instagram: '<g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="1.6" y="1.6" width="20.8" height="20.8" rx="6"/><circle cx="12" cy="12" r="4.9"/></g><circle cx="18" cy="6" r="1.45"/>',
  facebook: '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>',
  reddit: '<path d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z"/>',
  quora: '<path d="M7.3799.9483A11.9628 11.9628 0 0 1 21.248 19.5397l2.4096 2.4225c.7322.7362.21 1.9905-.8272 1.9905l-10.7105.01a12.52 12.52 0 0 1-.304 0h-.02A11.9628 11.9628 0 0 1 7.3818.9503Zm7.3217 4.428a7.1717 7.1717 0 1 0-5.4873 13.2512 7.1717 7.1717 0 0 0 5.4883-13.2511Z"/>',
  stackexchange: '<path d="M21.728 15.577v1.036c0 1.754-1.395 3.177-3.1 3.177h-.904L13.645 24v-4.21H5.371c-1.704 0-3.099-1.423-3.099-3.181v-1.032h19.456zM2.275 10.463h19.323v3.979H2.275v-3.979zm0-5.141h19.323v3.979H2.275V5.322zM18.575 0c1.681 0 3.023 1.42 3.023 3.178v1.034H2.275V3.178C2.275 1.422 3.67 0 5.375 0h13.2z"/>',
  x: '<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>',
  threads: '<path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/>' };
const logo = (x) => `<svg class="logo" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${LOGOS[x]}</svg>`;
const day = (d) => new Date(d + 'T12:00'), fmt = (d, o) => day(d).toLocaleDateString('en-US', o), short = (d) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' }), full = (d) => fmt(d, { weekday: 'long', month: 'long', day: 'numeric' });
const moment = (t) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), many = (n, w, ws = w + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? w : ws}`;
const seconds = (s) => Math.round(s.split(/\s+/).length / 2.5 / 5) * 5, long = (s) => s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`;
let D, by, find = { slot: 'all', q: '' }, spots = {}, was = '', from = { tab: '', at: '' }, writing = '', rest = false, shown = { view: innerWidth < 704 ? 'day' : 'week', date: '' };

function take(data) { D = data; by = Object.fromEntries(D.posts.map((p) => [p.id, p])); }
const latest = (platform) => D.readings.filter((r) => r.platform === platform).at(-1);
const count = (p, platform, k = 'views') => latest(platform)?.posts[p.id]?.[k];
const views = (p) => D.platforms.reduce((a, x) => a + (count(p, x) ?? 0), 0);
function say(text) { const s = $('#say'); s.textContent = text; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), Math.max(2600, text.length * 70)); }
async function send(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dashboard': '1' }, body: JSON.stringify(body) }).catch(() => null);
  if (!r) throw new Error("The dashboard isn't running any more. Check the internet and reload this page."); const j = await r.json().catch(() => ({ error: `The dashboard answered with ${r.status}.` })); if (!r.ok) throw new Error(j.error); return j;
}
async function copy(text, what) { try { await navigator.clipboard.writeText(text); say(`${what} copied`); } catch { say("Couldn't copy. Select the text and copy it by hand."); } }

// ---- pieces ----
const picture = (p, lazy = true) => p.picture ? `<div class="pic"><img src="${esc(p.picture)}" alt=""${lazy ? ' loading="lazy"' : ''}></div>` : '<div class="pic blank"></div>';
const thumb = (p) => { const src = p.picture || p.cover; return `<span class="thumb">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${DRAWN[p.slot]}</svg>`}</span>`; };
const state = (p) => `<b class="${p.late ? 'late' : ['review', 'needs'].includes(p.state) ? 'you' : ''}">${p.late ? 'Late. ' : ''}${esc(STATES[p.state])}</b>`;
const kind = (p) => p.series === 'Blog post' && p.blog ? `Blog post ${p.blog}` : p.series;
function card(p) {
  const foot = p.state === 'posted' ? `<b>${many(views(p), 'view')}</b><span>${fmt(p.date, { month: 'short', day: 'numeric' })}</span>` : p.state === 'idea' || p.state === 'waiting' ? `<span>${sort(p)}</span><span>${short(p.date)}</span>` : p.state === 'needs' && !p.late ? `<b class="you">${p.script ? long(seconds(p.script)) : 'Script coming'}</b><span>Up ${fmt(p.date, { month: 'short', day: 'numeric' })}</span>` : `${state(p)}<span>${fmt(p.date, { month: 'short', day: 'numeric' })}</span>`;
  return `<a class="post" href="#/post/${esc(p.id)}">${picture(p)}<div class="words"><h3>${esc(p.title)}</h3><p>${esc(p.caption || p.about)}</p><div class="foot">${foot}</div></div></a>`;
}
const button = (act, label, more = '', cls = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${label}</button>`;

const lead = (title, lead, more = '') => `<header class="lead"><div><h1>${title}</h1>${lead ? `<p>${lead}</p>` : ''}</div>${more}</header>`;
const inside = (tab, views, now) => `<nav class="pick" aria-label="${TABS[tab]}">${Object.entries(views).map(([k, v]) => `<a href="#/${tab}${k ? '/' + k : ''}"${k === now ? ' aria-current="true"' : ''}>${v}</a>`).join('')}</nav>`;
const filters = (all) => `<div class="filters"><div class="pick" role="group" aria-label="Kind of post">${Object.entries({ all: 'All', ...SLOTS }).filter(([k]) => k === 'all' || all.some((p) => p.slot === k)).map(([k, v]) => `<button data-slot="${k}" aria-pressed="${find.slot === k}">${v}</button>`).join('')}</div>${searchBox('Search every post')}</div>`;
const searchBox = (words) => `<input type="search" id="q" placeholder="${words}" aria-label="${words}" value="${esc(find.q)}">`;
const matches = (p) => { const q = find.q.trim().toLowerCase(); return !q || [p.title, p.series, p.about, p.caption, p.script, p.voice, p.part].join(' ').toLowerCase().includes(q); };
const nothing = () => `<div class="empty"><h2>Nothing matches</h2><p class="soft">Try another word.</p>${button('clear', 'Show all of them')}</div>`;
const seen = (p) => p.seen === undefined ? '' : p.seen ? `Claude read this ${moment(p.seen * 1000)}.` : "Sent. Claude hasn't read it yet.";

// ---- when ----
const plus = (d, n) => { const x = day(d); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const ups = (p) => D.platforms.filter((x) => p.links[x]).map((x) => [x, count(p, x, 'up')]).filter(([, t]) => t).sort((a, b) => a[1] - b[1]);  // [platform, seconds], as each platform reports it
const inSeattle = (t) => { const [h, m] = new Date(t * 1000).toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit' }).split(':'); return h * 60 + +m; };
const mins = (p) => { const [first] = ups(p); if (first) return inSeattle(first[1]); if (!p.time) return null; const [h, m] = p.time.split(':'); return h * 60 + +m; };
const clock = (m) => m == null ? '' : `${(m / 60 | 0) % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${m < 720 ? 'am' : 'pm'}`;
const inOrder = (ps) => ps.slice().sort((a, b) => (mins(a) ?? 0) - (mins(b) ?? 0) || (a.id < b.id ? -1 : 1));

// ---- the calendar: a month, a week or a day, like the calendar he already uses ----
const VIEWS = { month: 'Month', week: 'Week', day: 'Day' }, WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monday = (d) => plus(d, -day(d).getDay());  // weeks start on Sunday, as his calendar does
const go = (view, d) => `#/calendar/${view}/${d}`;
const label = (p) => `${clock(mins(p))} ${sort(p)}, ${MARKS[markOf(p)][0]}: ${p.title}`;
function turn(n) {  // the date the arrows lead to
  if (shown.view !== 'month') return plus(shown.date, n * (shown.view === 'week' ? 7 : 1));
  const x = day(shown.date.slice(0, 7) + '-01'); x.setMonth(x.getMonth() + n); const m = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; return D.today.startsWith(m) ? D.today : m + '-01';
}
function calendar(posts) {
  const { view, date } = shown, days = {}; for (const p of posts) (days[p.date] ||= []).push(p);
  const first = view === 'month' ? monday(date.slice(0, 7) + '-01') : view === 'week' ? monday(date) : date, span = view === 'day' ? 1 : view === 'week' ? 7 : Math.ceil((day(date.slice(0, 7) + '-01').getDay() + new Date(+date.slice(0, 4), +date.slice(5, 7), 0).getDate()) / 7) * 7;
  const dates = Array.from({ length: span }, (_, i) => plus(first, i)), end = dates.at(-1), inside = dates.filter((d) => view !== 'month' || d.slice(0, 7) === date.slice(0, 7)).flatMap((d) => days[d] || []);
  const title = view === 'day' ? full(date) : view === 'month' ? fmt(date, { month: 'long', year: 'numeric' }) : first.slice(0, 7) === end.slice(0, 7) ? fmt(first, { month: 'long', year: 'numeric' }) : `${fmt(first, { month: 'short' })} to ${fmt(end, { month: 'short', year: 'numeric' })}`;
  const bar = `<header class="cal-top"><a class="btn" href="${go(view, D.today)}">Today</a><div class="arrows"><a href="${go(view, turn(-1))}" aria-label="Earlier">${arrow('M10 3 5 8l5 5')}</a><a href="${go(view, turn(1))}" aria-label="Later">${arrow('m6 3 5 5-5 5')}</a></div><h2>${title}</h2>
    <nav class="pick" aria-label="How much to show">${Object.entries(VIEWS).map(([k, v]) => `<a href="${go(k, date)}"${k === view ? ' aria-current="true"' : ''}>${v}</a>`).join('')}</nav></header>
    <p class="key">${Object.entries(MARKS).map(([k, [name, has]]) => `<span class="is-${k}">${sign({ state: has[0] })}${name} <b>${inside.filter((p) => has.includes(p.state)).length}</b></span>`).join('')}</p>`;
  return `<div class="cal">${bar}${view === 'month' ? monthView(dates, days) : view === 'week' ? weekView(dates, days) : dayView(date, inOrder(days[date] || []))}</div>`;
}
const arrow = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
function monthView(dates, days) {
  return `<div class="month"><div class="names" aria-hidden="true">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div><ol>${dates.map((d) => {
    const ps = inOrder(days[d] || []), most = ps.length > 4 ? 3 : 4, off = d.slice(0, 7) !== shown.date.slice(0, 7);
    return `<li class="${[d === D.today && 'today', off && 'off', !ps.length && 'none'].filter(Boolean).join(' ')}"><h3><a href="${go('day', d)}" aria-label="${full(d)}"><span>${+d.slice(8)}</span><em>${full(d)}</em></a></h3>${ps.slice(0, most).map((p) => `<a class="chip is-${markOf(p)}" href="#/post/${esc(p.id)}" aria-label="${esc(label(p))}" data-tip="${esc(label(p))}">${thumb(p)}<span class="what">${esc(p.title)}</span>${sign(p)}</a>`).join('')}${ps.length > most ? `<a class="more" href="${go('day', d)}">${ps.length - most} more</a>` : ''}</li>`;
  }).join('')}</ol></div>`;
}
function weekView(dates, days) {
  const every = dates.flatMap((d) => days[d] || []).map(mins).filter((m) => m != null), from = 7, to = Math.max(22, ...every.map((m) => Math.ceil(m / 60) + 1)), TALL = 150, now = inSeattle(Date.now() / 1000);
  const column = (d) => {
    const groups = []; for (const p of inOrder(days[d] || [])) { const m = Math.max(from * 60, mins(p) ?? 720), g = groups.at(-1); if (g && m - g.m < 45) g.ps.push(p); else groups.push({ m, ps: [p] }); }  // posts minutes apart share a place, and one from the night goes at the top with its real time
    return `<div class="col${d === D.today ? ' today' : ''}"><h3><a href="${go('day', d)}" aria-label="${full(d)}"><small>${WEEKDAYS[day(d).getDay()]}</small><span>${+d.slice(8)}</span></a></h3><div class="lane">${groups.map((g, i) => {
      const [p, ...rest] = g.ps, tall = Math.min(TALL, (groups[i + 1]?.m ?? to * 60 + 30) - g.m - 6), y = `--y:${(g.m - from * 60) / 60};--t:${tall / 60}`;
      return `<div class="at" style="${y}"><a class="ev is-${markOf(p)}${tall < 120 ? ' low' : ''}" href="#/post/${esc(p.id)}" aria-label="${esc(label(p))}">${thumb(p)}<span class="what"><b>${clock(mins(p) ?? g.m)}${sign(p)}</b><em>${(nth(p) ? `Day ${nth(p)}.` : KINDS[p.slot])}</em> ${esc(p.title)}</span></a>${rest.length ? `<a class="more" href="${go('day', d)}">${rest.length} more</a>` : ''}</div>`;
    }).join('')}${d === D.today && now >= from * 60 && now <= to * 60 + 30 ? `<i class="nowline" style="--y:${(now - from * 60) / 60}"></i>` : ''}</div></div>`;
  };
  return `<div class="week"><div class="grid-w" style="--n:${to - from + .5}"><div class="hours" aria-hidden="true">${Array.from({ length: to - from }, (_, i) => `<span style="--y:${i + 1}">${clock((from + i + 1) * 60)}</span>`).join('')}</div>${dates.map(column).join('')}</div></div>`;
}
function dayView(d, ps) {
  const film = D.posts.filter((p) => p.state === 'needs' && p.film === d);
  return `<div class="oneday">${ps.map((p) => `<div class="hour"><time>${clock(mins(p))}</time>${slip(p, true)}</div>`).join('') || '<p class="soft empty">Nothing goes up this day.</p>'}${film.length ? `<p class="film">You ${ps.length ? 'also ' : ''}have ${many(film.length, 'video')} to film this day. <a href="#/scripts">See the scripts</a></p>` : ''}</div>`;
}

// ---- one day at a time: Home is today and the next two ----
const onDay = (d) => inOrder(D.posts.filter((p) => p.date === d && p.state !== 'skipped'));
function homeDays() {  // today, tomorrow and the day after. Before the first posting day, that day too, so there is something to approve
  const three = [0, 1, 2].map((n) => plus(D.today, n)), next = D.posts.find((p) => p.date > three[2] && p.state !== 'posted' && p.state !== 'skipped');
  return next && !three.some((d) => onDay(d).length) ? [...three, next.date] : three;
}
const homePosts = () => [...D.posts.filter((p) => p.late), ...homeDays().flatMap(onDay)];
function slip(p, timed) {
  const act = p.state === 'review' ? `${button('mark', 'Approve it', `data-what="approve" data-id="${esc(p.id)}"`, 'main')}<a class="btn" href="#/post/${esc(p.id)}">${p.video || p.watch ? 'Watch it' : 'See it'}</a>` : p.state === 'script' ? `<a class="btn" href="#/post/${esc(p.id)}">Read the script</a>` : p.state === 'needs' ? `<a class="btn" href="#/post/${esc(p.id)}">See the script</a>` : p.state === 'approved' ? button('mark', 'Take back my OK', `data-what="undo" data-id="${esc(p.id)}"`) : '';
  const where = p.state === 'posted' ? `Up, with ${many(views(p), 'view')}` : p.state === 'needs' ? `You film it, by ${short(p.film)}` : p.state === 'approved' ? 'Approved, ready to go up' : STATES[p.state];
  return `<article class="slip is-${markOf(p)}"><a href="#/post/${esc(p.id)}">${thumb(p)}<div><p>${[!timed && !homeDays().includes(p.date) && short(p.date), !timed && clock(mins(p)), sort(p)].filter(Boolean).join(', ')}</p><h3>${esc(p.title)}</h3><b>${sign(p)}${p.late ? `Was meant for ${short(p.date)}. ` : ''}${esc(where)}</b></div></a>${act ? `<div class="row">${act}</div>` : ''}</article>`;
}
function dayOf(d, name) {
  const ps = onDay(d), ok = ps.filter((p) => p.state === 'review').length, film = D.posts.filter((p) => p.state === 'needs' && p.film === d);
  const says = [name && full(d), ps.length ? many(ps.length, 'post') + (ps.every((p) => p.state === 'posted') ? ' up' : ok ? `, ${ok} to approve` : '') : 'Nothing goes up'].filter(Boolean).join('. ');
  return `<section class="oneday"><header><h2>${name || full(d)}</h2><span class="soft">${says}</span></header>${ps.map((p) => slip(p)).join('')}${film.length ? `<p class="film">You ${ps.length ? 'also ' : ''}have ${many(film.length, 'video')} to film. <a href="#/scripts">See the scripts</a></p>` : ''}</section>`;
}
const later = () => { const here = new Set(homePosts()); return D.posts.filter((p) => p.state === 'review' && !here.has(p)); };  // made early, so he can approve them early
function home() {
  const reads = toRead().filter((p) => p.state === 'script').length, days = homeDays(), late = D.posts.filter((p) => p.late), more = later(), ask = D.posts.filter((p) => p.state === 'review').length, film = toFilm().filter((p) => p.film <= D.today).length, name = (d, i) => ['Today', 'Tomorrow'][i] || (i === 2 ? fmt(d, { weekday: 'long' }) : 'First day of posting');
  const says = [ask && `${many(ask, 'post')} to approve`, film && `${many(film, 'video')} to film today`, reads && `${many(reads, 'AI script')} to read`, soon().length && `${many(soon().length, 'reply', 'replies')} to post`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const list = (title, says, ps) => ps.length ? `<section class="oneday"><header><h2>${title}</h2><span class="soft">${says}</span></header>${ps.map((p) => slip(p)).join('')}</section>` : '';
  return `${lead('Home', says ? `${says}. Nothing goes up until you say yes.` : 'Nothing is waiting for you.', inside('home', HOME(), ''))}${list('Not up yet', 'Their day has passed', late)}${days.map((d, i) => dayOf(d, name(d, i)) + (i ? '' : answerTeaser())).join('')}${reads ? `<section class="oneday"><header><h2>AI scripts</h2><span class="soft">${many(reads, 'script')} to read before anything is recorded</span></header><p><a class="btn" href="#/scripts/ai">Read them</a></p></section>` : ''}${list('Ready early', 'Approve these whenever you like', more)}${talk({ id: 'all', talk: D.talk, seen: D.seen ?? null }, 'Tell Claude anything', 'Feedback that isn\'t about one post')}`;
}

// ---- posts to answer: what people ask online that Claude picked from the alert emails. He posts every reply himself (D347) ----
const PLACES = { reddit: ['Reddit', '#ff4500'], quora: ['Quora', '#b92b27'], stackexchange: ['Money Stack Exchange', '#1e5397'], facebook: ['Facebook', '#0866ff'], instagram: ['Instagram', '#c32aa3'], youtube: ['YouTube', '#e60000'], tiktok: ['TikTok', '#111'], x: ['X', '#111'], threads: ['Threads', '#111'], linkedin: ['LinkedIn', '#0a66c2'], blind: ['Blind', '#111'] };
const HOME = () => ({ '': 'Your posts', answer: `To answer${soon().length ? ` <b>${soon().length}</b>` : ''}` });
const daysAgo = (d) => Math.round((day(D.today) - day(d)) / 864e5), ago = (d) => { const n = daysAgo(d); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
const open_ = () => D.answers.posts.filter((p) => !p.did), LATE = 7;  // after a week the person has their answer, or has given up
const soon = () => open_().filter((p) => p.date && daysAgo(p.date) <= LATE), anytime = () => open_().filter((p) => !p.date), tooLate = () => open_().filter((p) => p.date && daysAgo(p.date) > LATE);
const mine = (p) => stored(`reply ${p.id}`) || p.draft, blanks = (t) => t.match(/\[[^\]\n]{2,80}\]/g) || [];
const badgeOf = (p) => `<span class="site" style="--c:${PLACES[p.site][1]}">${LOGOS[p.site] ? logo(p.site) : `<b aria-hidden="true">${PLACES[p.site][0][0]}</b>`}</span>`;
const fromWhere = (p) => `${esc(p.place || PLACES[p.site][0])}, ${p.date ? `asked ${ago(p.date)}` : 'date not shown'}`;
const fillIn = (t) => { const b = blanks(t); return b.length ? `<b>${b.length === 1 ? 'One blank' : `${b.length} blanks`} to fill in:</b> ${[...new Set(b)].map((x) => esc(x.slice(1, -1))).join(', ')}` : ''; };
const APP = { yes: 'You can name RemitBridge here, as long as you say you made it.', no: 'RemitBridge is left out of this reply.', unknown: "Check that this community lets you name your own app. If it doesn't, delete the part about RemitBridge." };
function answerCard(p, open) {
  const t = mine(p), own = t !== p.draft, id = `data-id="${p.id}"`, lines = t.split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length / 78)), 0);
  return `<details class="answer" name="answer" id="a-${p.id}"${open ? ' open' : ''}><summary>${badgeOf(p)}<div><p>${fromWhere(p)}</p><h3>${esc(p.title)}</h3>${p.gist ? `<p class="gist">${esc(p.gist)}</p>` : ''}</div>${arrow('M4 6l4 4 4-4')}</summary>
    <div class="reply"><div class="head"><label for="r-${p.id}">${p.idea ? 'An idea for your own post' : 'Your reply'}</label><span class="soft">${p.updated ? `Claude improved this draft ${ago(p.updated)}. ` : ''}<span class="whose">${own ? `Your words. <button class="link" data-act="redraft" ${id}>Go back to Claude's draft</button>` : "Claude's draft. Change it until it sounds like you."}</span></span></div>
      <textarea id="r-${p.id}" ${id} rows="${Math.min(lines + 1, 24)}" maxlength="6000">${esc(t)}</textarea><p class="blanks"${blanks(t).length ? '' : ' hidden'}>${fillIn(t)}</p>
      ${p.idea ? '' : `<div class="before"><b>Before you post</b><p>${esc([p.check, p.app === 'unknown' && /naming your own app/.test(p.check) ? '' : APP[p.app]].filter(Boolean).join(' '))}</p></div>`}
      <div class="row"><a class="btn main" data-act="answer" ${id} href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${p.idea ? 'See what they asked' : 'Copy it and open the post'}</a>${button('copyreply', 'Just copy it', id)}<span class="gap"></span>${button('did', p.idea ? 'I used it' : 'I replied', `${id} data-did="replied"`)}${button('did', 'Skip it', `${id} data-did="skipped"`, 'quiet')}</div></div></details>`;
}
let site = 'all';
function looked() {  // proof that somebody looked, on the days nothing was worth answering too
  const runs = Object.entries(D.answers.runs).sort().reverse(), [last] = runs; if (!last) return ''; const [d, r] = last, week = runs.filter(([x]) => daysAgo(x) < 7), got = D.answers.posts.filter((p) => p.found === d).length, sum = (ns) => ns.reduce((a, b) => a + b, 0);
  const fig = (n, w) => `<div><dt>${w}</dt><dd>${n.toLocaleString('en-US')}</dd></div>`;
  return `<section class="looked"><div><h2>${got ? `${many(got, 'post')} picked ${ago(d)}` : `Nothing new ${ago(d)}${soon().length ? `, ${soon().length} still waiting` : ''}`}</h2><p>Claude read ${many(r.read, 'alert')} from your email on ${short(d)} at ${new Date(r.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' })}. It looks again every day before 4 PM.</p></div><dl>${fig(sum(week.map(([, x]) => x.read)), 'alerts read this week')}${fig(D.answers.posts.filter((p) => daysAgo(p.found) < 7).length, 'worth answering')}${fig(D.answers.posts.filter((p) => p.did === 'replied' && daysAgo(p.did_at.slice(0, 10)) < 7).length, 'you answered')}</dl></section>`;
}
function answerPage(pick) {
  const nav = inside('home', HOME(), 'answer'), all = D.answers.posts, of = (ps) => ps.filter((p) => site === 'all' || p.site === site), sites = [...new Set([...soon(), ...anytime()].map((p) => p.site))]; if (!sites.includes(site)) site = 'all';
  const now = of(soon()), any = of(anytime()), late = of(tooLate()), done = all.filter((p) => p.did).sort((a, b) => a.did_at < b.did_at ? 1 : -1), first = all.some((p) => p.id === pick && !p.did) ? pick : (now[0] || any[0])?.id;
  const list = (title, says, ps) => ps.length ? `<section class="answers"><header><h2>${title}</h2><span class="soft">${says}</span></header>${ps.map((p) => answerCard(p, p.id === first)).join('')}</section>` : '';
  const fold = (title, ps, line) => ps.length ? `<details class="fold"><summary>${title}</summary>${ps.map(line).join('')}</details>` : '';
  return `${lead('Home', soon().length ? `${many(soon().length, 'post')} to answer. You post every reply yourself.` : 'No new posts to answer. You post every reply yourself.', nav)}${looked()}
    ${sites.length > 1 ? `<div class="filters"><div class="pick" role="group" aria-label="Site">${[['all', 'All'], ...sites.map((x) => [x, PLACES[x][0]])].map(([k, v]) => `<button data-site="${k}" aria-pressed="${site === k}">${v} ${[...soon(), ...anytime()].filter((p) => k === 'all' || p.site === k).length}</button>`).join('')}</div></div>` : ''}
    ${!all.length ? '<div class="empty"><h2>Nothing here yet</h2><p class="soft">Posts show up here the first time Claude finds some worth answering.</p></div>' : ''}
    ${list('Answer these first', 'Best ones at the top', now)}${list('Answer any time', "These sites don't show when somebody asked", any)}
    ${fold(`${many(late.length, 'post')} from over a week ago`, late, (p) => answerCard(p, p.id === pick))}
    ${fold(`${many(done.length, 'post')} you're done with`, done, (p) => `<div class="finished">${badgeOf(p)}<div><a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a><p class="soft">${p.did === 'replied' ? p.idea ? 'You used it' : 'You replied' : 'You skipped it'} ${moment(p.did_at)}</p></div>${button('did', 'Undo', `data-id="${p.id}" data-did="undo"`)}</div>`)}`;
}
function answerTeaser() {  // on Home, under today: the best three
  const ps = soon(); if (!ps.length) return '';
  return `<section class="oneday"><header><h2>People to answer</h2><span class="soft">${many(ps.length, 'post')}, with a reply ready for each</span></header><div class="lines asks">${ps.slice(0, 3).map((p) => `<a class="line" href="#/home/answer/${p.id}">${badgeOf(p)}<div><h3>${esc(p.title)}</h3><p>${fromWhere(p)}</p></div>${arrow('M6 3l5 5-5 5')}</a>`).join('')}</div>${ps.length > 3 ? `<p class="more-asks"><a href="#/home/answer">See all ${ps.length}</a></p>` : ''}</section>`;
}

// ---- the lists of posts ----
function calendarPage() {
  const all = D.posts.filter((p) => p.state !== 'skipped'), kind = all.filter((p) => find.slot === 'all' || p.slot === find.slot), hits = kind.filter(matches), days = {}; for (const p of hits) (days[p.date] ||= []).push(p);
  return `${lead('Calendar', 'Four posts a day. Press one to open it.')}${filters(all)}${!find.q.trim() ? calendar(kind) : !hits.length ? nothing() : `<p class="soft found-n">${many(hits.length, 'post')}</p>${Object.entries(days).map(([d, ps]) => `<section class="oneday"><header><h2>${full(d)}</h2></header>${inOrder(ps).map((p) => slip(p)).join('')}</section>`).join('')}`}`;
}
const toFilm = () => D.posts.filter((p) => p.state === 'needs' && p.script).sort((a, b) => a.film < b.film ? -1 : a.film > b.film ? 1 : a.id < b.id ? -1 : 1);
const gist = (p) => p.script.replace(/^Day [\w-]+ of making international banking easy[^.]*\.\s*/i, '');  // they all open the same way, so show what comes next
const line = (p) => `<a class="line" href="#/post/${esc(p.id)}"><div><h3>${esc(p.title)}</h3><p>${esc(gist(p))}</p></div><span>${p.edited ? '<b>Your words</b>' : ''}${long(seconds(p.script))}</span></a>`;
function scripts(view) {
  const film = toFilm(), done = D.posts.filter((p) => p.state === 'editing'), nav = inside('scripts', { '': 'To film', ai: 'AI scripts', software: 'Software videos', filmed: 'Filmed' }, view); if (view === 'software') return softwarePage(nav); if (view === 'ai') return toReadPage(nav);
  if (view === 'filmed') return `${lead('Scripts', done.length ? `${many(done.length, 'video')} filmed. Claude adds the captions and the outro next.` : '', nav)}${done.map((p) => slip(p)).join('') || '<div class="empty"><h2>Nothing filmed yet</h2><p class="soft">Press "I filmed it" on a script and it moves here.</p></div>'}`;
  const hits = film.filter(matches), days = [...new Set(hits.map((p) => p.film))], few = find.q.trim() || rest ? days : days.slice(0, 5), left = hits.filter((p) => !few.includes(p.film)).length;
  return `${lead('Scripts', film.length ? `${many(film.length, 'video')} to film. Open one to read it or change the words.` : 'Everything is filmed.', nav)}${film.length ? `<div class="filters">${searchBox('Search your scripts')}</div>` : ''}${film.length && !hits.length ? nothing() : ''}
    ${few.map((d) => { const ps = hits.filter((p) => p.film === d); return `<section class="oneday"><header><h2>${d === D.today ? 'Today' : d < D.today ? `${full(d)}, already passed` : full(d)}</h2><span class="soft">${many(ps.length, 'video')}, about ${long(ps.reduce((a, p) => a + seconds(p.script), 0))} of talking</span>${button('scripts', ps.length > 1 ? `Copy all ${ps.length}` : 'Copy it', `data-film="${d}"`)}</header><div class="lines">${ps.map(line).join('')}</div></section>`; }).join('')}
    ${left ? `<p class="all">${button('rest', `Show the other ${left}`)}</p>` : ''}`;
}
const RESULTS = { '': 'Overall', social: 'Social', website: 'Website', app: 'App', posts: 'Posts' };
function postedPage() {
  const all = D.posts.filter((p) => p.state === 'posted').reverse(), kind = all.filter((p) => find.slot === 'all' || p.slot === find.slot), hits = kind.filter(matches);
  return `${lead('Analytics', `${many(all.length, 'post')} up, with ${many(all.reduce((a, p) => a + views(p), 0), 'view')} so far.`, inside('results', RESULTS, 'posts'))}${filters(all)}${hits.length ? `<div class="grid">${hits.map(card).join('')}</div>` : nothing()}`;
}
const toRead = () => inOrder(D.posts.filter((p) => p.toread));  // AI videos nobody has recorded yet. He reads the words first, so there is only one take (2026-12-27)
function toReadPage(nav) {
  const all = toRead(), left = all.filter((p) => p.state === 'script'), done = all.filter((p) => p.state !== 'script'), list = (t, ps) => ps.length ? `<section class="oneday"><header><h2>${t}</h2><span class="soft">${many(ps.length, 'script')}</span></header><div class="lines">${ps.map(line).join('')}</div></section>` : '';
  return `${lead('Scripts', left.length ? `${many(left.length, 'AI script')} to approve. Claude records one only after you say yes.` : 'Every AI script is approved.', nav)}${list('Needs your OK', left)}${list('Approved, ready to record', done)}`;
}
const teleprompter = (p) => `${p.title}\n\n${p.script}`;

// ---- one post ----
function tuneOf(p) {
  const t = p.tune; if (!t) return '';
  const song = `<p class="tune"><b>${esc(t.title)}</b> by ${esc(t.artist)}. ${t.title ? find1(t) : ''}</p>`;
  const says = t.kind === 'own' ? '<p>Our own tune, made for this video and already inside it. Nothing to add.</p>'
    : t.kind === 'booked' ? "<p>No song. It was scheduled without one.</p>"
    : t.kind === 'talk' ? `${song}<p class="soft">Your voice stays at 100, and the song goes ${t.sings ? 'to about 5, because it has singing' : 'around 5 to 10'}. It isn't in the video file. It gets added with the music button in the app.</p>`
    : `${song}<p class="soft">A trending one for the pictures. On Instagram it only goes on from your phone. The song can change on ${nextOf([1, 15])}, when the list is redone.</p>`;
  return `<section><div class="head"><h2>Music</h2>${t.title ? `<a class="btn" href="#/music${t.kind === 'pictures' ? '/trending' : ''}">See all the songs</a>` : ''}</div>${says}</section>`;
}
const TAKE = ['Hold the phone upright, about an arm away, and face a window.', 'Clap once at the start, so Claude can find the cut. One or two takes is plenty.'];
const noteForm = (p) => `<form class="note" hidden><label for="note">What should change?</label><textarea id="note" name="text" rows="3" maxlength="2000" required>${p.state === 'changes' ? esc(p.note) : ''}</textarea>${p.state === 'approved' ? '<p class="soft">Sending this takes back your OK until you see the new version.</p>' : ''}<button class="btn main">Send it to Claude</button></form>`;
function needs(p) {
  if (p.state === 'editing') return `<section class="ask"><h2>You filmed this one</h2><p>Claude adds the captions and the outro next. Nothing else is needed from you.</p>${button('mark', "Undo, I haven't filmed it", 'data-what="unfilmed"')}</section>`;
  if (p.state === 'review' || p.state === 'changes') return `<section class="ask"><h2>${p.state === 'review' ? 'Is this good to go?' : 'You asked for a change'}</h2>${p.note ? `<p class="said">${p.state === 'review' ? 'It was changed after you said: ' : ''}${esc(p.note)}</p>` : ''}<p>${p.state === 'review' ? `${p.video || p.watch ? 'Watch it and read the caption' : p.slides?.length > 1 ? 'Look at every slide and read the caption' : 'Read the caption'}. It goes up ${full(p.date)}, and only if you approve it.` : `${seen(p)} It comes back here for your OK once it is redone.`}</p>
    <div class="row">${button('mark', 'Approve it', 'data-what="approve"', p.state === 'review' ? 'main' : '')}${button('ask', p.state === 'review' ? 'Ask for a change' : 'Change what you asked for')}</div>
    ${noteForm(p)}</section>`;
  if (p.state === 'approved') return `<section class="ask"><h2>You approved this</h2><p>It goes up ${full(p.date)}. ${seen(p)} If the video or the caption changes before then, it asks you again.</p><div class="row">${button('ask', 'Ask for a change')}${button('mark', 'Take back my OK', 'data-what="undo"')}</div>${noteForm(p)}</section>`;
  if (p.state === 'script') return `<section class="ask"><h2>Is this script good to record?</h2><p>Read it below. You can change the words yourself, or ask Claude to. It gets recorded once, and only after you approve it.</p><div class="row">${button('mark', 'Approve the script', 'data-what="read"', 'main')}</div></section>`;
  if (p.toread && p.state === 'idea') return `<section class="ask"><h2>You approved this script</h2><p>Claude records it and makes the video next. The finished video comes back here for your OK.</p>${button('mark', 'Take back my OK', 'data-what="unread"')}</section>`;
  if (p.state !== 'needs') return '';
  const steps = [`Film yourself saying the script below. It takes about ${long(seconds(p.script))}.`, ...TAKE];
  return `<section class="ask"><h2>What I need from you, by ${full(p.film)}</h2><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}<li>Put the video in your Google Drive and name it <code>${esc(p.id)}</code></li></ol>${button('mark', 'I filmed it', 'data-what="filmed"' + (p.script ? '' : ' disabled'), 'main')}</section>`;
}
const draft = { key: (p) => `script ${p.id}`, get: (p) => { try { return localStorage.getItem(draft.key(p)); } catch { return null; } }, set: (p, v) => { try { v == null ? localStorage.removeItem(draft.key(p)) : localStorage.setItem(draft.key(p), v); } catch { /* private window */ } } };
// His notes to Claude on a post, and the answers. A finished post already asks "Ask for a change" at the top, so there it only shows what was said.
const asking = (p) => `ask ${p.id}`, stored = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { return ''; } };
const said = (p) => (p.talk || []).length ? `<ol class="talk">${p.talk.map((t) => `<li class="${t.who}"><b>${t.who === 'you' ? 'You' : 'Claude'} <span class="soft">${moment(t.at)}</span></b><p>${esc(t.text)}</p></li>`).join('')}</ol>${p.talk.at(-1).who === 'you' ? `<p class="soft waiting">${seen(p)}</p>` : ''}` : '';
function talk(p, title, hint) {
  const form = !['review', 'changes', 'approved'].includes(p.state); if (!form && !p.talk) return '';
  return `<section id="talk-box"><h2>${form ? title : 'What you and Claude said'}</h2>${said(p)}${form ? `<form class="tell" data-id="${esc(p.id)}"><label for="tell" hidden>${title}</label><textarea id="tell" name="text" rows="3" maxlength="2000" required placeholder="${hint}">${esc(stored(asking(p)))}</textarea><button class="btn main">Send it to Claude</button></form>` : ''}</section>`;
}
function scriptOf(p) {
  if (!p.script) return ''; const mine = ('film' in p || p.toread) && !Object.keys(p.links).length, open = mine && (writing === p.id || draft.get(p) != null);
  if (open) { const words = draft.get(p) ?? p.script; return `<section><form class="edit"><div class="head"><h2><label for="script">Change your script</label></h2><span class="soft" id="talk">About ${long(seconds(words))}</span></div><textarea id="script" name="text" maxlength="15000" required>${esc(words)}</textarea><div class="row"><button class="btn main">Save the script</button>${button('cancel', 'Cancel', 'type="button"')}</div></form></section>`; }
  const viral = p.viral ? `<section class="viral"><h2>Watch this one first</h2><p><a href="${esc(p.viral.link)}" target="_blank" rel="noopener">${esc(p.viral.who)} on TikTok</a>, ${esc(p.viral.views)}. ${esc(p.viral.how)}</p><p class="soft">Copy how it goes. The script below is that video with your app in it.</p></section>` : '';
  return `${viral}<section><div class="head"><h2>${p.toread ? 'What the voice will say' : 'Your script'}</h2><div class="row">${mine ? button('write', 'Edit it') + button('tell', 'Ask Claude to change it') : ''}${button('copy', p.toread ? 'Copy' : 'Copy for the teleprompter', 'data-what="script"')}</div></div>${p.edited ? `<p class="mine soft">You changed this ${moment(p.edited)}. ${seen(p)} <button class="link" data-act="mark" data-what="unscript">Go back to Claude's version</button></p>` : ''}<div class="script">${esc(p.script)}</div></section>`;
}
function steps(p) {
  const film = 'film' in p, at = { needs: 0, script: 0, waiting: 0, idea: 1, editing: 1, changes: 1, review: 2, approved: 3, posted: 4 }[p.state];
  const names = [film ? 'You film it' : p.of ? 'The long video is filmed' : p.toread ? 'You approve the script' : 'Idea', p.slot === 'carousel' ? 'Claude makes it' : film || p.of ? 'Claude edits it' : 'Claude makes it', 'You approve it', `Goes up ${short(p.date)}`];
  return at == null ? '' : `<ol class="steps">${names.map((n, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}>${n}${i < at ? '<span hidden>, done</span>' : ''}</li>`).join('')}</ol>`;
}
const sum = (p, m) => { const v = p.need.map((x) => count(p, x, m)).filter((n) => n != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
const figure = (n, w) => `<div><dt>${w}</dt><dd${n == null ? ' class="none"' : ''}>${n == null ? 'Not shown' : n.toLocaleString('en-US')}</dd></div>`;
const meter = (v, most) => `<div class="meter"><i style="width:${most ? (v || 0) / most * 100 : 0}%"></i></div>`;
const extras = (n) => [['likes', 'like'], ['comments', 'comment'], ['shares', 'share'], ['saves', 'save']].filter(([k]) => n[k] != null).map(([k, w]) => many(n[k], w)).join(', ');
function platformCard(p, x, most) {
  const up = p.links[x], n = latest(x)?.posts[p.id];
  if (!up) return `<div class="plat"><h3>${logo(x)}${NAMES[x]}</h3><p>Not up here</p></div>`;
  return `<a class="plat" href="${esc(up)}" target="_blank" rel="noopener"><h3>${logo(x)}${NAMES[x]}</h3>${n ? `<div class="big">${n.views == null ? '<small>Views not shown</small>' : `${n.views.toLocaleString('en-US')} <small>${n.views === 1 ? 'view' : 'views'}</small>`}</div>${meter(n.views, most)}<p>${extras(n)}</p>${n.up ? `<p>Went up ${moment(n.up * 1000)}</p>` : ''}` : '<p>No numbers read yet</p>'}<span class="go">Open</span></a>`;
}
function results(p) {
  const up = D.posts.filter((x) => x.state === 'posted'), order = up.slice().sort((a, b) => views(b) - views(a)), mean = up.reduce((a, x) => a + views(x), 0) / up.length, v = views(p), most = Math.max(...p.need.map((x) => count(p, x) || 0));
  const near = order.slice(0, 6); if (!near.includes(p)) near.splice(-1, 1, p); const best = p.need.reduce((a, x) => (count(p, x) || 0) > (count(p, a) || 0) ? x : a), read = p.need.map((x) => latest(x)).filter((r) => r?.posts[p.id]).map((r) => r.at).sort()[0];
  const time = trend(p.need.map((x) => D.readings.filter((r) => r.platform === x && r.posts[p.id]).map((r) => ({ x, at: r.at, n: r.posts[p.id].views || 0 }))).flat());
  return `<section><dl class="totals">${figure(v, 'views')}${figure(sum(p, 'likes'), 'likes')}${figure(sum(p, 'comments'), 'comments')}</dl><p class="soft" style="margin-top:1rem">${v ? `Most views come from ${NAMES[best]}. ` : ''}${up.length > 1 && mean ? `That's ${v >= mean * 1.15 ? 'above' : v <= mean * .85 ? 'below' : 'about'} your average of ${Math.round(mean)}.` : ''}</p></section>
  <section><h2>On each platform</h2><div class="plats">${p.need.map((x) => platformCard(p, x, most)).join('')}</div>${read ? `<p class="soft tiny" style="margin-top:.875rem">Numbers read ${moment(read)}.</p>` : ''}</section>
  <section><h2>Next to your other posts</h2><div>${bars(near.map((x) => ({ name: x.title, n: views(x), href: `#/post/${x.id}`, on: x === p })))}</div></section>
  <section><h2>Views over time</h2>${time || '<p class="soft">There is one reading so far. This becomes a line after the next one.</p>'}</section>`;
}
// The video lives in one place: where it's posted, or Google Drive until then. Copies here filled the free storage in three days.
const watchAt = (p) => { const x = p.slot !== 'carousel' && ['instagram', 'youtube', 'tiktok', 'facebook'].find((k) => p.links[k]); return x ? [NAMES[x], p.links[x]] : p.watch ? ['Google Drive', p.watch] : null; };
const natural = (p) => p.state === 'posted' ? 'results' : p.state === 'review' ? 'home' : p.state === 'script' || p.state === 'needs' && p.script ? 'scripts' : 'calendar';
const tabOf = (p) => from.tab || natural(p);
function onePost(id) {
  const p = by[id]; if (!p) return `<div class="empty"><h2>That post isn't here</h2><p class="soft">It may have moved to another day.</p><a class="btn" href="#/calendar">See the calendar</a></div>`;
  const tab = tabOf(p), near = tab === 'home' ? [...homePosts(), ...later()] : from.at === '#/scripts/software' ? software() : p.toread ? toRead() : tab === 'scripts' ? toFilm() : tab === 'results' ? D.posts.filter((x) => x.state === 'posted').reverse() : D.posts.filter((x) => x.state !== 'skipped'); const k = near.indexOf(p), before = near[k - 1], after = k < 0 ? null : near[k + 1], done = p.state === 'posted', real = done || p.made;
  const wide = !p.slides && (p.wide || ['demo', 'story', 'trailer'].includes(p.id)), parent = by[p.of], clips = D.posts.filter((x) => x.of === p.id), twin = p.blog && D.posts.filter((x) => x.blog === p.blog && x.id !== p.id);
  const other = [parent && ['The long video it comes from', parent], ...clips.map((c) => ['Clip', c]), ...(twin || []).map((t) => [SLOTS[t.slot] + ' about the same post', t])].filter(Boolean);
  return `<a class="back" href="${esc(from.at || '#/' + tab)}">${arrow('M10 3 5 8l5 5')}${TABS[tab]}</a><article class="one${wide ? ' flat' : ''}">
    <div class="media">${p.video ? `<video controls playsinline preload="metadata"${p.picture ? ` poster="${esc(p.picture)}"` : ''} src="${esc(p.video)}"></video>` : watchAt(p) ? `${picture(p, false)}<a class="btn main watch" href="${esc(watchAt(p)[1])}" target="_blank" rel="noopener">Watch it on ${watchAt(p)[0]}</a>` : p.strip ? `<div class="slides" tabindex="0" role="group" aria-label="${p.count} slides, scroll sideways">${Array.from({ length: p.count }, (_, i) => `<i role="img" aria-label="Slide ${i + 1}" style="background:url('${esc(p.strip)}') ${i / (p.count - 1) * 100}% 0 / ${p.count * 100}% 100%"></i>`).join('')}</div><p class="soft">${p.count} slides. Scroll sideways to see them all.</p>` : p.slides?.length > 1 ? `<div class="slides" tabindex="0" role="group" aria-label="${p.slides.length} slides, scroll sideways">${p.slides.map((s, i) => `<img src="${esc(s)}" alt="Slide ${i + 1}"${i > 1 ? ' loading="lazy"' : ''}>`).join('')}</div><p class="soft">${p.slides.length} slides. Scroll sideways to see them all.</p>` : picture(p, false)}${real ? '' : '<p class="soft">No picture yet, because this post isn\'t made yet.</p>'}</div>
    <div class="about"><header><h1>${esc(p.title)}</h1><p>${full(p.date)}${done || !p.time ? '' : ` at ${clock(mins(p))}`}. ${sort(p)}${SLOTS[p.slot] === kind(p) ? '' : `, ${esc(kind(p).toLowerCase())}`}${/[?!.]$/.test(kind(p)) ? '' : '.'}</p></header>
    ${done ? results(p) : steps(p) + needs(p) + tuneOf(p)}
    ${scriptOf(p)}
    ${p.script && !done ? talk(p, 'Ask Claude to change the script', 'Like: make the start funnier, or cut it to 30 seconds') : talk(p, 'Send Claude feedback', done ? 'What worked, what didn\'t, what you want more of' : 'Anything you want this one to do, say or look like')}
    ${p.part ? `<section><h2>What you say in this clip</h2><div class="script">${esc(p.part)}</div></section>` : ''}
    ${p.voice ? `<section><div class="head"><h2>What the voice says</h2>${button('copy', 'Copy', 'data-what="voice"')}</div><div class="script">${esc(p.voice)}</div></section>` : ''}
    <section><div class="head"><h2>Caption</h2>${p.caption ? button('copy', 'Copy', 'data-what="caption"') : ''}</div>${p.caption ? `<p class="caption">${esc(p.caption)}</p>${p.elsewhere && p.slot !== 'carousel' && p.elsewhere !== p.caption ? `<p class="soft">${p.account ? `It goes up from ${esc(p.account)}, which can't send DMs, so it says` : "TikTok can't send DMs, so there it says"}: ${esc(p.elsewhere.replace(/ #.*/, ''))}</p>` : ''}` : '<p class="soft">Not written yet. Claude writes it with the post.</p>'}</section>
    ${p.youtube && !done ? `<section><div class="head"><h2>YouTube title</h2>${button('copy', 'Copy', 'data-what="youtube"')}</div><p class="caption">${esc(p.youtube)}</p><p class="soft">The title with two hashtags. No link and no description.</p></section>` : ''}
    ${p.reply ? `<section><div class="head"><h2>If somebody comments REMIT</h2></div><p class="soft">Every post sends the same message, with the app and the website. Instagram and Facebook only.</p><p class="caption">${esc(p.reply.dm)}</p></section>` : ''}
    <section><h2>What it's about</h2><p>${esc(p.about)}</p>${done ? '' : `<p>It goes on ${p.need.map((x) => NAMES[x]).join(', ').replace(/, ([^,]*)$/, ' and $1')}.${p.slot === 'carousel' ? ' YouTube Shorts takes no pictures.' : ''}</p>`}${p.facts ? `<p><b>Where the facts come from:</b> ${esc(p.facts)}</p>` : ''}${p.blog ? `<p><a href="${esc(p.read)}" target="_blank" rel="noopener">Read blog post ${p.blog} on the website</a></p>` : ''}
      ${p.account && !done ? `<p>This one goes up from ${esc(p.account)}, with RemitBridge tagged in it.</p>` : p.face && !done ? `<p>You're in it, so it goes up from RemitBridge with angad.buildz added as a collaborator, except on Facebook. On TikTok you add it yourself, in the phone app, before posting.</p>` : ''}
      ${other.length ? `<ul class="others">${other.map(([w, x]) => `<li><span class="soft">${esc(w)}:</span> <a href="#/post/${esc(x.id)}">${esc(x.title)}</a> <span class="soft">${short(x.date)}</span></li>`).join('')}</ul>` : ''}</section>
    <nav class="turn" aria-label="More posts">${before ? `<a href="#/post/${esc(before.id)}">Previous<b>${esc(before.title)}</b></a>` : ''}${after ? `<a href="#/post/${esc(after.id)}">Next<b>${esc(after.title)}</b></a>` : ''}</nav></div></article>`;
}

// ---- analytics ----
const bars = (rows) => { const top = Math.max(1, ...rows.map((r) => r.n)); return `<div class="bars">${rows.map((r) => `<${r.href ? `a href="${r.href}"` : 'span'}${r.on ? ' class="on" aria-current="true"' : ''} data-tip="${esc(r.tip || `${r.name}: ${many(r.n, 'view')}`)}"><em>${esc(r.name)}</em><i style="--w:${r.n / top}">${r.n.toLocaleString('en-US')}</i></${r.href ? 'a' : 'span'}>`).join('')}</div>`; };
function trend(marks, word = 'view') {  // the total each day, with a platform's last reading carried forward
  const seen = {}, days = {}; for (const m of marks.sort((a, b) => a.at < b.at ? -1 : 1)) { seen[m.x] = m.n; days[m.at.slice(0, 10)] = Object.values(seen).reduce((a, b) => a + b, 0); }
  const pts = Object.entries(days).map(([d, n]) => ({ d, n, t: +day(d) })); if (pts.length < 2) return '';
  const W = 420, H = 170, top = Math.max(1, ...pts.map((p) => p.n)), a = pts[0].t, b = pts.at(-1).t, x = (p) => 34 + (p.t - a) / (b - a) * (W - 74), y = (p) => H - 24 - p.n / top * (H - 44), md = (d) => fmt(d, { month: 'short', day: 'numeric' });
  return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="${pts[0].n} ${word}s on ${md(pts[0].d)}, ${pts.at(-1).n} on ${md(pts.at(-1).d)}"><path d="M34 ${H - 24}H${W - 40}M34 20H${W - 40}" stroke="var(--line)"/><text x="28" y="24" text-anchor="end">${top.toLocaleString('en-US')}</text><text x="28" y="${H - 20}" text-anchor="end">0</text><path d="M${pts.map((p) => `${x(p)} ${y(p)}`).join('L')}" fill="none" stroke="var(--green)" stroke-width="2" stroke-linejoin="round"/>${pts.map((p, i) => `${pts.length < 15 || i === pts.length - 1 ? `<circle cx="${x(p)}" cy="${y(p)}" r="4" fill="var(--green)" stroke="var(--panel)" stroke-width="2"/>` : ''}<circle cx="${x(p)}" cy="${y(p)}" r="${pts.length < 15 ? 14 : 7}" fill="transparent" data-tip="${md(p.d)}: ${many(p.n, word)}"/>`).join('')}<text class="end" x="${W - 32}" y="${y(pts.at(-1)) + 4}">${pts.at(-1).n.toLocaleString('en-US')}</text><text x="34" y="${H - 6}">${md(pts[0].d)}</text><text x="${W - 40}" y="${H - 6}" text-anchor="end">${md(pts.at(-1).d)}</text></svg>`;
}
// Two charts for the Overall page. The words are HTML, so they stay readable at any width. pts: [day, number]
const round = (n) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, n))); return Math.max(4, [1, 2, 3, 4, 5, 6, 8, 10].find((m) => m * p >= n) * p); }, brief = (n) => n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${n}`, md = (d) => fmt(d, { month: 'short', day: 'numeric' });
function chart(pts, word, kind = 'climb') {
  if (pts.length < 2) return '<p class="soft">The graph starts once there are two days of numbers.</p>';
  const top = round(Math.max(...pts.map((p) => p[1]))), a = +day(pts[0][0]), b = +day(pts.at(-1)[0]), x = (p) => (+day(p[0]) - a) / (b - a) * 100, y = (p) => 100 - p[1] / top * 100, tip = (p) => `${md(p[0])}: ${many(p[1], word)}`;
  const line = pts.map((p) => `${x(p).toFixed(2)} ${y(p).toFixed(2)}`).join('L'), edge = (i) => i < 0 ? 0 : i >= pts.length - 1 ? 100 : (x(pts[i]) + x(pts[i + 1])) / 2;
  return `<div class="chart ${kind}" role="img" aria-label="${kind === 'climb' ? `${many(pts[0][1], word)} on ${md(pts[0][0])}, ${many(pts.at(-1)[1], word)} on ${md(pts.at(-1)[0])}` : `Each day from ${md(pts[0][0])} to ${md(pts.at(-1)[0])}. The most was ${many(Math.max(...pts.map((p) => p[1])), word)}`}"><div class="ax"><span>${brief(top)}</span><span>${brief(top / 2)}</span><span>0</span></div><div class="plot">${kind === 'climb'
    ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="M0 100L${line}L100 100Z"/><path class="ln" d="M${line}" vector-effect="non-scaling-stroke"/></svg>${pts.map((p, i) => `<i class="hit" style="left:${edge(i - 1)}%;width:${edge(i) - edge(i - 1)}%;--x:${edge(i) === edge(i - 1) ? 0 : (x(p) - edge(i - 1)) / (edge(i) - edge(i - 1)) * 100}%;--y:${y(p)}%" data-tip="${tip(p)}"></i>`).join('')}`
    : pts.map((p) => `<i class="col" style="--h:${p[1] / top * 100}%" data-tip="${tip(p)}"></i>`).join('')}</div><div class="dates"><span>${md(pts[0][0])}</span><span>${md(new Date((a + b) / 2).toISOString().slice(0, 10))}</span><span>${md(pts.at(-1)[0])}</span></div></div>`;
}
const spark = (ns) => { const lo = Math.min(...ns), hi = Math.max(...ns); return ns.length < 2 || hi === lo ? '' : `<svg class="spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${ns.map((n, i) => `${i / (ns.length - 1) * 100} ${94 - (n - lo) / (hi - lo) * 88}`).join('L')}" vector-effect="non-scaling-stroke"/></svg>`; };
const HOW = {
  website: { time: 'about 2 minutes', fields: { token: 'Token' }, steps: ['Open <a href="https://vercel.com/account/settings/tokens" target="_blank" rel="noopener">your Vercel tokens</a>.', 'Name it RemitBridge dashboard, pick your team as the scope, choose the longest expiration, and press Create.', 'Copy the token and paste it here. It can do more than read, so don\'t put it anywhere else.'] },
  youtube: { time: 'about 3 minutes', fields: { key: 'API key' }, steps: ['Open <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">YouTube Data API v3</a> in Google Cloud, signed in with the RemitBridge Gmail, and press Enable.', 'Go to Credentials, Create credentials, API key. Under API restrictions, choose only YouTube Data API v3.', 'Copy the key and paste it here.'] },
  instagram: { time: 'about 5 minutes', fields: { token: 'Access token' }, steps: ['In Safari, open <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">your Meta apps</a> and pick RemitBridge.', 'Add the Instagram product if it isn\'t there, then open API setup with Instagram login.', 'Next to remitbridgelabs press Generate token, and allow the insights permission.', 'Copy the token and paste it here. It renews itself after that.'] },
  facebook: { time: 'about 5 minutes', fields: { token: 'User access token' }, steps: ['Open the <a href="https://developers.facebook.com/tools/explorer/1004249319342214/" target="_blank" rel="noopener">Graph API Explorer</a>. Use Safari or Claude\'s browser, since Facebook doesn\'t work in your Chrome.', 'Under User or Page, press Configurations and choose RemitBridge posts. Don\'t use the Permissions side: Facebook leaves the Page out there.', 'Press Generate Access Token, then Continue, and keep the RemitBridge Labs Page and everything else ticked.', 'Press the blue i next to the token, open it in the Access Token Tool, and press Extend Access Token at the bottom, so it lasts.', 'Copy the new token and paste it here.'] },
  tiktok: { time: 'about 10 minutes', fields: { key: 'Client key', secret: 'Client secret' }, steps: ['Open <a href="https://developers.tiktok.com/apps" target="_blank" rel="noopener">TikTok for Developers</a>, connect an app, and make a sandbox in it. A sandbox needs no review.', `Add Login Kit ${location.protocol === 'https:' ? 'for web' : 'for desktop'} with this redirect address: <code>${location.origin}/tiktok/callback/</code>`, 'Add the scopes <code>user.info.stats</code> and <code>video.list</code>, and add remitbridgelabs as a target user.', 'Paste the sandbox\'s client key and secret here. TikTok then asks you to say yes.'] },
  apple: { time: 'about 5 minutes', fields: { issuer: 'Issuer ID', id: 'Key ID', vendor: 'Vendor number', key: 'The .p8 file' }, steps: ['Open <a href="https://appstoreconnect.apple.com/access/integrations/api" target="_blank" rel="noopener">the App Store Connect API page</a>, signed in with the account that owns the app. The first time, it asks to request access.', 'Under Team Keys, press the plus. Name it RemitBridge dashboard and pick only the Sales and Reports role.', 'Download the key. Apple only lets you do that once. Copy the issuer ID above the list, and the key ID next to the key.', 'Open <a href="https://appstoreconnect.apple.com/itc/payments_and_financial_reports" target="_blank" rel="noopener">Payments and Financial Reports</a>. The vendor number is at the top left, under the name.', 'Put all four in here.'] },
  ads: { time: 'about 10 minutes', fields: { client: 'Client ID', team: 'Team ID', id: 'Key ID' }, steps: ['Open <a href="https://app-ads.apple.com" target="_blank" rel="noopener">Apple Ads</a>, then Account Settings, then User Management. Invite a user with the role API Account Read Only. It can see the numbers and change nothing. Use an email with its own Apple Account, not the one that runs the ads.', 'Press this button. The dashboard makes a key and keeps the secret half to itself. <span class="adkey"><button type="button" class="btn" data-act="adkey">Make the key</button></span>', 'Sign in to Apple Ads as the user you invited, open Account Settings, then API, paste the key there and save it.', 'Apple then shows a client ID, a team ID and a key ID. Put all three in here.'] },
};
const plug = (x, open) => x === 'google' ? `<div class="on">${logo(x)}${NAMES[x]}<span>${D.connected.google ? 'Connected without a key. Runs a few days behind' : 'Only on the live dashboard'}</span></div>` : D.connected[x] ? `<div class="on">${logo(x)}${NAMES[x]}<span>${D.ends?.[x] ? `Renews itself. Good until ${fmt(new Date(D.ends[x] * 1000).toISOString().slice(0, 10), { month: 'long', day: 'numeric' })}` : 'Connected'}</span>${button('unplug', 'Disconnect', `data-platform="${x}"`)}</div>` : `<details${open ? ' open' : ''}><summary>${logo(x)}${NAMES[x]}<span>Takes ${HOW[x].time}</span></summary><ol>${HOW[x].steps.map((s) => `<li>${s}</li>`).join('')}</ol><form data-platform="${x}">${Object.entries(HOW[x].fields).map(([k, v]) => `<label>${v}<input ${v.endsWith('file') ? 'type="file"' : 'type="password"'} name="${k}" autocomplete="off" spellcheck="false" required></label>`).join('')}<button class="btn main">Connect</button></form></details>`;  // one connection: its box, or that it's on
function analytics(failed, open) {
  const up = D.posts.filter((p) => p.state === 'posted'), add = (v) => v.length ? v.reduce((a, b) => a + b, 0) : null;
  const rows = D.platforms.map((x) => { const r = latest(x), old = D.readings.filter((q) => q.platform === x).at(-2), all = (q, m) => add(Object.values(q?.posts || {}).map((o) => o[m]).filter((n) => n != null)); return { x, r, views: all(r, 'views'), likes: all(r, 'likes'), comments: all(r, 'comments'), more: old && r ? all(r, 'views') - all(old, 'views') : null, posts: up.filter((p) => p.links[x]).length }; });
  const all = (m) => add(rows.map((r) => r[m]).filter((n) => n != null)), most = Math.max(1, ...rows.map((r) => r.views || 0));
  const group = (key, names) => { const g = {}; for (const p of up) (g[p[key]] ||= []).push(views(p)); return Object.entries(g).map(([k, v]) => ({ name: names?.[k] || k, n: Math.round(v.reduce((a, b) => a + b, 0) / v.length), tip: `${names?.[k] || k}: ${many(v.reduce((a, b) => a + b, 0), 'view')} over ${many(v.length, 'post')}` })).sort((a, b) => b.n - a.n); };
  const time = trend(D.readings.map((r) => ({ x: r.platform, at: r.at, n: add(Object.values(r.posts).map((m) => m.views || 0)) || 0 }))), any = Object.values(D.connected).some(Boolean);
  const best = up.slice().sort((a, b) => views(b) - views(a)), top = rows.slice().sort((a, b) => (b.views || 0) - (a.views || 0))[0], connected = D.platforms.every((x) => D.connected[x]);
  const says = best.length ? `${NAMES[top.x]} brings the most views. Your best post is "${esc(best[0].title)}", with ${many(views(best[0]), 'view')}.` : 'Nothing is up yet.';
  return `${lead('Analytics', 'Every platform together.', inside('results', RESULTS, 'social'))}<p class="says">${says}</p>
  <dl class="totals">${figure(all('views'), 'views')}${figure(all('likes'), 'likes')}${figure(all('comments'), 'comments')}${figure(rows.reduce((a, r) => a + (r.r?.followers || 0), 0), 'followers')}</dl>
  <div class="plats">${rows.map(({ x, r, ...n }) => `<div class="plat"><h3>${logo(x)}${NAMES[x]}</h3>${r ? `<div class="big">${n.views == null ? '<small>Views not shown</small>' : `${n.views.toLocaleString('en-US')} <small>${n.views === 1 ? 'view' : 'views'}</small>`}</div>${meter(n.views, most)}<p>${extras(n)}${extras(n) ? ', ' : ''}${many(r.followers || 0, 'follower')}</p>` : `<p>${many(n.posts, 'post')} up. No numbers read yet.</p>`}</div>`).join('')}</div>
  <div class="panels"><div class="panel"><h2>Your best posts</h2><p class="soft">Views, all platforms together.</p>${up.length ? bars(up.map((p) => ({ name: p.title, n: views(p), href: `#/post/${p.id}`, tip: D.platforms.filter((x) => count(p, x) != null).map((x) => `${NAMES[x]} ${count(p, x)}`).join(', ') })).sort((a, b) => b.n - a.n).slice(0, 5)) : '<p>Nothing is up yet.</p>'}</div>
  <div class="panel"><h2>Views over time</h2>${time ? `<p class="soft">All platforms together.</p>${time}` : '<p class="soft">There is one reading so far. This becomes a line after the next one.</p>'}</div></div>
  <details class="fold"><summary>Best times to post, and views by kind</summary>${timing()}<div class="panel"><h2>Average views by kind</h2><p class="soft">For one post of each kind.</p>${bars(group('series'))}</div></details>
  <details class="fold"${!connected || failed || open !== 'social' ? ' open' : ''}><summary>Connections</summary><section class="connect"><h2>Get the numbers on their own</h2><p>Connect a platform once and its numbers come in every 6 hours. It's free, it only reads, and the keys stay ${D.live ? "in this dashboard's private storage" : "in this Mac's Keychain"}.</p>${any ? `<p>${button('pull', 'Refresh the numbers', '', 'main')}</p>` : ''}${failed ? '<p class="bad">TikTok didn\'t finish connecting. Try it once more.</p>' : ''}
  ${D.platforms.map((x) => plug(x, x === open)).join('')}</section></details>`;
}

function timing() {  // worked out by insights() in dashboard.py, so the page and Claude never disagree
  const I = D.insights; if (!I) return '';
  const chart = (title, rows) => `<div><h3>${title}</h3>${rows.length ? bars(rows.map((r) => ({ name: r.name, n: r.usual, tip: `${r.name}: ${r.usual}% of usual, from ${many(r.posts, 'post')}` }))) : '<p class="soft">Nothing to show yet.</p>'}</div>`;
  const air = I.airings.slice().sort((a, b) => b.up - a.up), each = [...new Set(air.map((a) => a.id))];
  return `<section class="panel timing"><h2>When you post</h2><p class="soft">100 is the usual for that platform, so a slow platform doesn't drag a good time down. A post counts once it has been up for a day.</p>
    <ul class="found">${I.findings.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    <div class="three">${chart('Time of day', I.by.time)}${chart('Day of the week', I.by.day)}${chart('Kind of post', I.by.kind)}</div>
    ${each.length ? `<details><summary>When each post went up</summary><div class="scroll"><table><thead><tr><th scope="col">Post</th>${D.platforms.map((x) => `<th scope="col">${NAMES[x]}</th>`).join('')}</tr></thead><tbody>${each.map((i) => `<tr><th scope="row"><a href="#/post/${esc(i)}">${esc(by[i].title)}</a></th>${D.platforms.map((x) => { const a = air.find((r) => r.id === i && r.platform === x); return `<td>${a ? `${moment(a.up * 1000)}<br><span class="soft">${a.views == null ? 'Views not shown' : many(a.views, 'view')}</span>` : '<span class="soft">Not here</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}</section>`;
}

// ---- the software videos, one a day ----
const software = () => D.posts.filter((p) => p.software);
function softwarePage(nav) {
  const all = software(), ready = all.filter((p) => p.script).length, kinds = [...new Set(all.map((p) => p.series))], when = (p) => p.state === 'idea' && !p.script ? short(p.date) : `<b>${p.state === 'needs' ? 'Script ready' : STATES[p.state]}</b>${short(p.date)}`;
  return `${lead('Scripts', `${many(all.length, 'video')} about software and making apps, one a day at 7 pm. The first two weeks copy videos that already went viral, with the link in each one. ${many(ready, 'script')} ready so far.`, nav)}${kinds.map((k) => { const ps = all.filter((p) => p.series === k); return `<section class="oneday"><header><h2>${esc(k)}</h2><span class="soft">${fmt(ps[0].date, { weekday: 'long' })}s</span></header><div class="lines">${ps.map((p) => `<a class="line" href="#/post/${esc(p.id)}"><div><h3>${esc(p.title)}</h3><p>${p.viral ? `Copies ${esc(p.viral.who)}, ${esc(p.viral.views)}` : esc(p.about.replace(/^It opens with: /, ''))}</p></div><span>${when(p)}</span></a>`).join('')}</div></section>`; }).join('')}`;
}

// ---- the Google Docs ----
function docs(nav) {
  return `${lead('Claude', "Every Google Doc Claude has written for RemitBridge. They're private, so open them signed in to your Google account.", nav)}${[...new Set(D.docs.map((d) => d.group))].map((g) => `<section class="docs"><h2>${esc(g)}</h2>${D.docs.filter((d) => d.group === g).map((d) => `<a href="https://docs.google.com/document/d/${esc(d.id)}/edit" target="_blank" rel="noopener"><div><h3>${esc(d.title)}</h3><p>${esc(d.about)}</p></div><span>${fmt(d.date, { month: 'short', day: 'numeric' })}</span></a>`).join('')}</section>`).join('')}`;
}

// ---- the websites, from Vercel Web Analytics ----
const SITE = { main: ['remitbridgelabs.org', 'https://www.remitbridgelabs.org'], app: ['app.remitbridgelabs.org', 'https://app.remitbridgelabs.org'] };
const country = (c) => { try { return new Intl.DisplayNames('en', { type: 'region' }).of(c) || c; } catch { return c || 'Not known'; } };
const pageName = (x) => x === '/' ? 'Home page' : x.replace(/^\/blog\/(.+)/, (_, t) => t.replaceAll('-', ' ').replace(/^./, (l) => l.toUpperCase()));
const source = (x) => /(^|\.)instagram\.com$/.test(x) ? 'Instagram' : /(^|\.)facebook\.com$/.test(x) ? 'Facebook' : /(^|\.)tiktok\.com$/.test(x) ? 'TikTok' : /(^|\.)youtube\.com$/.test(x) ? 'YouTube' : /^(www\.)?google\./.test(x) ? 'Google' : /(^|\.)bing\.com$/.test(x) ? 'Bing' : x || 'Typed it in, or not known';
const DEVICES = { desktop: 'Computer', mobile: 'Phone', tablet: 'Tablet' };
function webFacts() {  // every total, in one place, so no two pages disagree
  const W = D.web, sites = Object.values(W.sites || {}), sum = (k) => sites.reduce((a, s) => a + s[k], 0), up = D.posts.filter((p) => p.state === 'posted');
  return { visitors: sum('visitors'), pageviews: sum('pageviews'), countries: new Set(sites.flatMap((s) => Object.keys(s.seen))).size, since: sites.map((s) => s.since).sort()[0], posts: up.length, views: up.reduce((a, p) => a + views(p), 0), followers: D.platforms.reduce((a, x) => a + (latest(x)?.followers || 0), 0), ...W.people, ...W.facts };
}

// ---- everything RemitBridge Labs can point to, on one page (Angad, 2026-12-26: for scholarships and colleges) ----
function impactLines() {  // [what it's for, the text]. Only things that are true and counted: an application can be checked
  const f = webFacts(), n = (x) => x.toLocaleString('en-US'), short = `Built a free app comparing the cost of sending money from the US to ${f.routes} countries. ${n(f.prices)} price checks. On the App Store and Google Play.`;
  return [[`Activities list, ${short.length} characters`, short],
    ['One sentence', `RemitBridge is a free app on the App Store and Google Play that shows what it really costs to send money home, with ${n(f.prices)} price checks across ${f.companies} companies and ${f.routes} countries.`],
    ['A short paragraph', `RemitBridge Labs is a Washington nonprofit corporation that helps families see what it really costs to send money home. Its free app has published ${n(f.prices)} price checks across ${f.companies} companies, for sending money from the US to ${f.routes} countries, and works in five languages. Its ${f.articles} articles explain how money moves across borders. So far its websites and videos have been viewed ${n(f.pageviews + f.views)} times, and its website visitors came from ${f.countries} countries.`]];
}
function overall() {
  const W = D.web, f = webFacts(), got = downloads(); if (!W.facts || !W.sites) return `${lead('Analytics', 'The numbers are being read for the first time. Refresh in a minute.', inside('results', RESULTS, ''))}<p>${button('pull', 'Refresh the numbers', '', 'main')}</p>`;
  const adds = (ds) => { let n = 0; return Object.entries(ds).sort().map(([d, v]) => [d, n += v]); }, end = (pts, k) => pts.length > k ? pts.at(-1)[1] - pts.at(-1 - k)[1] : null, sum = (pts) => pts.reduce((a, p) => a + p[1], 0);
  const prices = Object.entries(W.growth || {}).sort(), days = {}, apps = {};
  for (const s of Object.values(W.sites)) for (const [d, [v]] of Object.entries(s.days)) days[d] = (days[d] || 0) + v;
  for (const x of Object.keys(got)) for (const [d, n] of Object.entries(W.stores[x].days)) apps[d] = (apps[d] || 0) + n;
  const visits = Object.entries(days).sort().slice(-30), loads = adds(apps), stores = Object.keys(got), all = stores.reduce((a, x) => a + got[x], 0);
  const seen = {}, watched = {}; for (const r of D.readings.slice().sort((a, b) => a.at < b.at ? -1 : 1)) { seen[r.platform] = Object.values(r.posts).reduce((a, m) => a + (m.views || 0), 0); watched[new Date(r.at).toLocaleDateString('en-CA')] = Object.values(seen).reduce((a, b) => a + b, 0); }
  const views$ = Object.entries(watched).sort(), week = end(prices, 7), up = D.posts.filter((p) => p.state === 'posted'), by = (x) => Object.values(latest(x)?.posts || {}).reduce((a, m) => a + (m.views || 0), 0);
  const where = {}; for (const s of Object.values(W.sites)) for (const [c, v] of s.countries || []) if (c !== 'Others') where[country(c)] = (where[country(c)] || 0) + v;
  const tile = (n, what, more, line, href) => `<a class="tile" href="${href}"><h2>${what}</h2><b>${n.toLocaleString('en-US')}</b><p>${more}</p>${line}</a>`, card = (cls, title, sub, body, href) => `<section class="card ${cls}"><header><h2>${title}</h2>${href ? `<a href="${href}">See more</a>` : ''}</header><p class="soft">${sub}</p>${body}</section>`;
  const fact = (n, what) => `<li><b>${n.toLocaleString('en-US')}</b>${what}</li>`, plat = (g) => Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `${lead('Analytics', 'Everything RemitBridge Labs can point to, on one page.', inside('results', RESULTS, ''))}
  <div class="board">
  ${tile(f.prices, 'Price checks', week ? `${week.toLocaleString('en-US')} more in the last 7 days` : 'Published in the app', spark(prices.slice(-30).map((p) => p[1])), 'https://app.remitbridgelabs.org')}
  ${tile(f.views, 'Views on posts', `${many(f.posts, 'post')}, four platforms`, spark(views$.map((p) => p[1])), '#/results/social')}
  ${tile(f.visitors, 'Website visitors', `${sum(visits.slice(-7)).toLocaleString('en-US')} in the last 7 days`, spark(visits.map((p) => p[1])), '#/results/website')}
  ${stores.length ? tile(all, stores.length === 2 ? 'App downloads' : `${NAMES[stores[0]]} downloads`, stores.length === 2 ? `App Store ${got.apple}, Google Play ${got.google}` : 'The other store isn\'t read yet', spark(loads.map((p) => p[1])), '#/results/app') : tile(f.followers, 'Followers', 'All four platforms', '', '#/results/social')}
  ${card('two', 'Price checks published', 'Every price the app has shown, added up since the first one.', chart(prices, 'price check'))}
  ${card('', 'Views by platform', 'All posts so far.', bars(D.platforms.map((x) => ({ name: NAMES[x], n: by(x) })).sort((a, b) => b.n - a.n)), '#/results/social')}
  ${card('two', 'Website visitors each day', 'Both websites, last 30 days.', chart(visits, 'visitor', 'cols'), '#/results/website')}
  ${card('', 'Where visitors are', 'Last 30 days.', bars(plat(where).map(([name, n]) => ({ name, n, tip: `${name}: ${many(n, 'visitor')}` }))), '#/results/website')}
  ${card('titles', 'Your best posts', 'Views on all platforms together.', bars(up.map((p) => ({ name: p.title, n: views(p), href: `#/post/${p.id}` })).sort((a, b) => b.n - a.n).slice(0, 5)), '#/results/posts')}
  ${card('', 'Followers', `${f.followers.toLocaleString('en-US')} on all four together.`, bars(D.platforms.map((x) => ({ name: NAMES[x], n: latest(x)?.followers || 0, tip: `${NAMES[x]}: ${many(latest(x)?.followers || 0, 'follower')}` })).sort((a, b) => b.n - a.n)), '#/results/social')}
  ${card('', 'Downloads', stores.length === 2 ? 'Both stores, added up.' : `${stores.map((x) => NAMES[x]).join('') || 'No store'} only, added up.`, chart(loads, 'download'), '#/results/app')}
  <ul class="facts">${fact(f.routes, 'countries to send to')}${fact(f.companies, 'companies compared')}${fact(f.countries, 'countries with visitors')}${fact(f.articles, 'articles')}${fact(5, 'languages in the app')}${fact(2, 'app stores')}</ul>
  <section class="card two paste"><h2>Ready to paste</h2><p class="soft">For applications, always with today's numbers.</p>${impactLines().map(([k, t], i) => `<div><h3>${k}</h3><p>${esc(t)}</p>${button('impact', 'Copy', `data-line="${i}"`)}</div>`).join('')}</section>
  <section class="card"><h2>Before you send one</h2><ul class="limits"><li>Write the date next to a number, because they change every day.</li><li>Lead with the price checks and the countries. They're the strongest, and anyone can open the app and see the prices.</li><li>Views count every time, so one person can be several. Your own phone and Claude's tests can be in there too.</li><li>Say downloads, not users. Nobody can tell from a download who still uses the app, and your own phones are in there.</li><li>Spanish, Tagalog and Vietnamese are still drafts in the app.</li></ul></section>
  </div>
  <p class="soft tiny readat">Prices and articles read ${moment(W.facts.at)}. Websites read ${moment(W.at)}.</p><p class="readat">${button('pull', 'Refresh the numbers')}</p>`;
}

function website() {
  const W = D.web, on = D.connected.website, sites = Object.entries(W.sites || {}), connect = `<section class="connect"><h2>Keep it up to date</h2><p>${on ? 'Vercel is connected. Both websites are read every 6 hours, on their own.' : 'Connect Vercel once and both websites are read every 6 hours.'}</p>${on ? `<p>${button('pull', 'Refresh the numbers', '', 'main')}</p>` : ''}${plug('website')}</section>`;
  if (!sites.length) return `${lead('Analytics', 'Nothing has been read yet.', inside('results', RESULTS, 'website'))}${connect}`;
  const f = webFacts(), most = Math.max(1, ...sites.map(([, s]) => s.visitors)), start = new Date(Date.parse(W.at) - 29 * 864e5).toISOString().slice(0, 10), days = {};
  for (const [, s] of sites) for (const [d, [v, n]] of Object.entries(s.days)) { days[d] ||= [0, 0]; days[d][0] += v; days[d][1] += n; }
  const lately = Object.entries(days).filter(([d]) => d >= start), month = lately.reduce((a, [, [v]]) => a + v, 0);
  let left = f.visitors; const line = Object.entries(days).sort().reverse().map(([d, [v]]) => { const m = { x: 'all', at: d, n: left }; left -= v; return m; });  // back from today's total, a day at a time
  const list = (k, name, n = 5) => { const g = {}; for (const [, s] of sites) for (const [x, v, p] of s[k] || []) if (x !== 'Others' && !(k === 'from' && /(^|\.)remitbridgelabs\.org$/.test(x))) { const w = name(x); g[w] ||= [0, 0]; g[w][0] += v; g[w][1] += p; } return Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).slice(0, n).map(([w, [v, p]]) => ({ name: w, n: v, tip: `${w}: ${many(v, 'visitor')}, ${many(p, 'page view')}` })); };
  const first = (k, name) => list(k, name, 1)[0], says = `${many(month, 'visitor')} in the last 30 days. Most are in ${/^(United|Nether|Phil|Dom)/.test(first('countries', country)?.name) ? 'the ' : ''}${first('countries', country)?.name || 'places Vercel can\'t tell'}, and most start on the ${(first('pages', pageName)?.name || 'home page').toLowerCase()}.`;
  const panel = (title, rows) => `<div class="panel"><h2>${title}</h2><p class="soft">Visitors, last 30 days.</p>${rows.length ? bars(rows) : '<p>Nothing yet.</p>'}</div>`;
  return `${lead('Analytics', 'Both websites together.', inside('results', RESULTS, 'website'))}<p class="says">${says}</p>
  <dl class="totals">${figure(f.visitors, 'visitors')}${figure(f.pageviews, 'page views')}${figure(f.countries, f.countries === 1 ? 'country' : 'countries')}</dl>
  <div class="panels"><div class="panel"><h2>Visitors in total</h2><p class="soft">Both websites, since ${fmt(f.since, { month: 'long', day: 'numeric' })}.</p>${trend(line, 'visitor')}</div>${panel('Pages people open', list('pages', pageName))}${panel('Where they are', list('countries', country))}${panel('How they found it', list('from', source))}</div>
  <details class="fold"><summary>Each website, devices, and what counts</summary><div class="plats sites">${sites.map(([k, s]) => `<a class="plat" href="${SITE[k][1]}" target="_blank" rel="noopener"><h3>${SITE[k][0]}</h3><div class="big">${s.visitors.toLocaleString('en-US')} <small>${s.visitors === 1 ? 'visitor' : 'visitors'}</small></div>${meter(s.visitors, most)}<p>${many(s.pageviews, 'page view')}</p><p>Counting since ${fmt(s.since, { month: 'long', day: 'numeric' })}</p></a>`).join('')}</div>
  <div class="panels">${panel('What they use', list('devices', (x) => DEVICES[x] || 'Not known'))}<div class="panel"><h2>What this doesn't tell you</h2><ul class="limits"><li>Someone who comes back on another day counts as a new visitor.</li><li>Your own visits and Claude's tests are in here too.</li><li>Countries are counted from ${fmt(Object.values(W.sites).flatMap((s) => Object.keys(s.days)).sort()[0], { month: 'long', day: 'numeric' })}. Vercel doesn't show us older ones.</li><li>The app website was up from late September, but it didn't count anybody until December 26.</li></ul></div></div></details>
  <p class="soft tiny readat">Read ${moment(W.at)}</p>${on ? `<details class="fold"><summary>Connections</summary>${connect}</details>` : connect}`;
}

// ---- downloads, from the stores themselves ----
const STORE = { apple: 'https://apps.apple.com/us/app/remitbridge-compare-transfers/id6828251107', google: 'https://play.google.com/store/apps/details?id=org.remitbridgelabs.app' };
const downloads = () => Object.fromEntries(Object.keys(STORE).filter((x) => D.web.stores?.[x]).map((x) => [x, Object.values(D.web.stores[x].days).reduce((a, b) => a + b, 0)]));
function adsPart() {  // what the App Store ads cost and brought in. A day is [times shown, taps, downloads, cents]
  const A = D.web.ads, days = Object.entries(A?.days || {}).sort(), [seen, taps, got, cents] = [0, 1, 2, 3].map((i) => days.reduce((a, [, n]) => a + n[i], 0)), usd = (c) => (c / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  if (!A) return '';  // connecting it is one quiet line under Connections, because Rahul skipped it (2026-12-29)
  return `<section class="ads"><h2>Apple ads</h2><p class="says">${!days.length ? "Nobody has seen an ad yet, so nothing is spent." : got ? `${usd(cents)} spent for ${many(got, 'download')}. That's ${usd(cents / got)} each.` : `${usd(cents)} spent, and no downloads yet.`}</p>
  ${days.length ? `<dl class="totals pairs">${figure(seen, 'times shown')}${figure(taps, 'taps')}${figure(got, 'downloads')}<div><dt>spent</dt><dd>${usd(cents)}</dd></div></dl>
  <div class="panels"><div class="panel"><h2>Downloads from ads each day</h2><p class="soft">After a tap on the ad.</p>${chart(days.map(([d, n]) => [d, n[2]]), 'download', 'cols')}</div><div class="panel"><h2>What this doesn't tell you</h2><ul class="limits"><li>These people are in the App Store downloads above too, so don't add them together.</li><li>Somebody getting the app again counts here, but not above.</li><li>Apple can add a download days later, when the person who tapped comes back.</li><li>Spending is before sales tax. The $100 credit doesn't cover the tax.</li></ul></div></div>` : ''}
  <p class="soft tiny readat">Apple Ads read ${moment(A.at)}.</p></section>`;
}
function appPage() {
  const S = D.web.stores || {}, got = downloads(), on = Object.keys(STORE).filter((x) => x in got), total = on.reduce((a, x) => a + got[x], 0), days = {};
  for (const x of on) for (const [d, n] of Object.entries(S[x].days)) days[d] = (days[d] || 0) + n;
  let sum = 0; const line = Object.entries(days).sort().map(([at, n]) => ({ x: 'all', at, n: sum += n }));
  const last = (x) => Object.keys(S[x].days).sort().at(-1), plugs = `<section class="connect"><h2>Get the downloads on their own</h2><p>Connect a store once and its downloads come in every 6 hours. It's free, and it only reads.</p>${[...Object.keys(STORE), 'ads'].map((x) => plug(x)).join('')}</section>`, every = Object.keys(STORE).every((x) => D.connected[x]);
  return `${lead('Analytics', 'How many people downloaded the app.', inside('results', RESULTS, 'app'))}
  ${on.length ? `<p class="says">${many(total, 'download')} so far${on.length === 1 ? ` on ${on[0] === 'apple' ? 'the ' : ''}${NAMES[on[0]]}. The other store isn't connected yet` : ''}.</p>
  <div class="plats">${Object.keys(STORE).map((x) => `<a class="plat" href="${STORE[x]}" target="_blank" rel="noopener"><h3>${NAMES[x]}</h3>${x in got ? `<div class="big">${got[x].toLocaleString('en-US')} <small>${got[x] === 1 ? 'download' : 'downloads'}</small></div>${meter(got[x], Math.max(1, ...Object.values(got)))}<p>${last(x) ? `Counted through ${fmt(last(x), { month: 'long', day: 'numeric' })}` : 'No days in yet'}</p>` : '<p>Not connected yet</p>'}</a>`).join('')}</div>
  ${line.length > 1 ? `<div class="panels"><div class="panel"><h2>Downloads in total</h2><p class="soft">${on.map((x) => NAMES[x]).join(' and ')} together.</p>${trend(line, 'download')}</div><div class="panel"><h2>What this doesn't tell you</h2><ul class="limits"><li>A download isn't the same as somebody using the app.</li><li>Getting the app again and updates aren't counted.</li><li>Google Play runs a few days behind, and Apple about one.</li><li>Your own phones are in here too.</li></ul></div></div>` : ''}
  <p class="soft tiny readat">${on.map((x) => `${NAMES[x]} read ${moment(S[x].at)}.`).join(' ')}</p>${on.some((x) => D.connected[x]) ? `<p class="readat">${button('pull', 'Refresh the numbers')}</p>` : ''}` : ''}
  ${every ? `<details class="fold"><summary>Connections</summary>${plugs}</details>` : plugs}
  ${adsPart()}`;
}

// ---- music: the songs for his videos, and the trending ones for carousels ----
const MUSIC = { '': 'For your videos', trending: 'Trending' }, find1 = (s) => `<a href="https://www.tiktok.com/search?q=${encodeURIComponent(`${s.title} ${s.artist}`)}" target="_blank" rel="noopener">Find it on TikTok</a>`;
function music(view) {
  const nav = inside('music', MUSIC, view), M = D.music, S = D.songs, groups = [...new Set((S.list || []).map((s) => s.for))];
  if (view) return `${lead('Music', `${many(S.list.length, 'song')} for carousels, checked ${short(S.checked)}. Claude goes through them again on ${nextOf([1, 15])}.`, nav)}<p class="soft songnote">${esc(S.note)}</p>
    ${groups.map((g) => { const list = S.list.filter((s) => s.for === g); return `<section class="docs songs"><h2>${esc(g)}</h2><p class="soft">${esc(S.uses[g] || '')}</p><ul>${list.map((s) => `<li><div><h3>${esc(s.title)}</h3><p>${esc(s.artist)}</p></div><p>${esc(s.why)} ${S.from[s.from] ? `<a href="${esc(S.from[s.from])}" target="_blank" rel="noopener">${esc(s.from)}</a>` : `<span class="soft">${esc(s.from)}</span>`}</p></li>`).join('')}</ul></section>`; }).join('')}`;
  const songs = (some) => `<ul>${M.list.filter(some).map((s) => `<li><div><h3>${esc(s.title)}</h3><p>${esc(s.artist)}</p></div><p>${esc(s.use)} ${find1(s)}<br><span class="soft">${s.yours ? '' : 'His video: '}${esc(s.where)}</span></p></li>`).join('')}</ul>`;
  return `${lead('Music', `The songs for the videos you talk in. The first one is yours, and the rest are the ones <a href="${esc(M.link)}" target="_blank" rel="noopener">${esc(M.who)}</a> uses.`, nav)}
    <section class="ask howto"><h2>How to add one</h2><ol>${M.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>
    <section class="docs songs"><h2>Yours</h2><p class="soft">The one you kept using on angad.buildz.</p>${songs((s) => s.yours)}</section><section class="docs songs"><h2>Easiest to talk over</h2><p class="soft">Claude can't hear music, so play each one before you use it.</p>${songs((s) => !s.yours && !s.sings)}</section><section class="docs songs"><h2>With singing</h2><p class="soft">Somebody else's words under yours get confusing fast, so go even quieter.</p>${songs((s) => !s.yours && s.sings)}</section>`;
}

// ---- what Claude does over and over ----
const JOBS = { '': 'Docs', jobs: 'Jobs' };
const nextOf = (days) => { const t = day(D.today); do t.setDate(t.getDate() + 1); while (!days.includes(t.getDate())); return t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const lastOf = (j) => j.last === 'facts' ? (D.web.facts ? moment(D.web.facts.at) : '') : j.last === 'answers' ? (Object.values(D.answers.runs).at(-1) ? moment(Object.values(D.answers.runs).at(-1).at) : '') : j.last === 'songs' ? short(D.songs.checked) : j.last === 'numbers' && D.readings.length ? moment(D.readings.map((r) => r.at).sort().at(-1)) : '';
function claude(view) {
  const nav = inside('claude', JOBS, view);
  if (!view) return docs(nav);
  const kinds = [['auto', 'Runs by itself', "You don't have to do anything for these."], ['post', 'Every time something goes up', 'Claude does these in the chat, when it posts.']];
  return `${lead('Claude', 'The jobs Claude does over and over, so you know they are being done.', nav)}${kinds.map(([k, name, says]) => `<section class="docs jobs"><h2>${name}</h2><p class="soft">${says}</p>${D.jobs.filter((j) => j.kind === k).map((j) => `<div class="job"><div><h3>${esc(j.title)}</h3><p>${esc(j.about)}</p></div><span>${esc(j.when)}${lastOf(j) ? `<br>Last done ${lastOf(j)}` : ''}${j.days ? `<br>Next on ${nextOf(j.days)}` : ''}</span></div>`).join('')}</section>`).join('')}`;
}

// ---- moving around ----
function where() {  // [page, the rest], with old links sent to their new place
  const [, page = 'home', ...more] = location.hash.split('/'); if (page === 'post') return ['post', ...more]; if (page === 'claude' && more[0] === 'songs') return ['music', 'trending']; if (MOVED[page]) return [...MOVED[page], ...more]; return TABS[page] ? [page, ...more] : ['home'];
}
function draw(keep) {
  const [page, id, extra] = where(), y = scrollY, p = page === 'post' && by[decodeURIComponent(id || '')], here = page !== 'post' ? page : p ? tabOf(p) : 'home'; if (page !== 'post') from = { tab: page, at: location.hash || '#/home' };
  if (page === 'calendar') { if (VIEWS[id]) shown.view = id; if (/^\d{4}-\d\d-\d\d$/.test(extra)) shown.date = extra; } shown.date ||= D.today; main.classList.toggle('wide', page === 'calendar');
  const badge = { home: D.posts.filter((x) => x.state === 'review').length, scripts: toFilm().filter((x) => x.film <= D.today).length }, means = { home: 'to approve', scripts: 'to film today' };
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, name]) => `<a href="#/${k}"${k === here ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg><span>${name}</span>${badge[k] ? `<b aria-label="${badge[k]} ${means[k]}">${badge[k]}</b>` : ''}</a>`).join('');
  main.innerHTML = page === 'post' ? onePost(decodeURIComponent(id || '')) : page === 'calendar' ? calendarPage() : page === 'scripts' ? scripts(['ai', 'software', 'filmed'].includes(id) ? id : '') : page === 'results' ? (id === 'posts' ? postedPage() : id === 'website' ? website() : id === 'app' ? appPage() : id ? analytics(id === 'tiktok-failed', id) : overall()) : page === 'music' ? music(MUSIC[id] ? id : '') : page === 'claude' ? claude(JOBS[id] ? id : '') : id === 'answer' ? answerPage(extra) : home();
  document.title = (page === 'post' ? p?.title || 'Post' : TABS[here]) + ' | RemitBridge posts'; scrollTo(0, keep ? y : page === 'post' ? 0 : spots[location.hash] || 0); was = location.hash;
  if (page === 'home' && extra && !keep) $(`#a-${CSS.escape(extra)}`)?.scrollIntoView({ block: 'start' });
  const box = page === 'results' && !keep && D.platforms.includes(id) && $(`form[data-platform="${id}"]`); if (box) { box.scrollIntoView({ block: 'center' }); $('input', box).focus({ preventScroll: true }); }  // #/results/instagram goes straight to its key
}
addEventListener('scroll', () => { $('.top').classList.toggle('on', scrollY > 8); if (location.hash === was) spots[was] = scrollY; }, { passive: true });
history.scrollRestoration = 'manual'; addEventListener('hashchange', () => { $('#tip').hidden = true; const turned = /^#\/calendar\//.test(location.hash) && /^#\/calendar/.test(was); if (where()[0] !== 'post' && from.tab !== where()[0]) find = { slot: 'all', q: '' }; writing = ''; site = 'all'; draw(turned); main.focus({ preventScroll: true }); });
main.addEventListener('input', (e) => { if (e.target.id === 'q') { find.q = e.target.value; const at = e.target.selectionStart; draw(true); const q = $('#q'); q.focus(); q.setSelectionRange(at, at); } if (e.target.id === 'tell') stored(`ask ${e.target.form.dataset.id}`, e.target.value); if (e.target.closest('.reply')) { const t = e.target, box = t.closest('.reply'), b = fillIn(t.value), p = D.answers.posts.find((x) => x.id === t.dataset.id); stored(`reply ${p.id}`, t.value === p.draft ? '' : t.value); $('.blanks', box).innerHTML = b; $('.blanks', box).hidden = !b; $('.whose', box).innerHTML = t.value === p.draft ? "Claude's draft. Change it until it sounds like you." : `Your words. <button class="link" data-act="redraft" data-id="${p.id}">Go back to Claude's draft</button>`; }
  if (e.target.id === 'script') { draft.set(by[where()[1]], e.target.value); $('#talk').textContent = `About ${long(seconds(e.target.value))}`; } });
main.addEventListener('click', async (e) => {
  const slot = e.target.closest('[data-slot]'); if (slot) { find.slot = slot.dataset.slot; draw(true); return $(`[data-slot="${find.slot}"]`).focus(); }
  const where_ = e.target.closest('[data-site]'); if (where_) { site = where_.dataset.site; draw(true); return $(`[data-site="${site}"]`).focus(); }
  const b = e.target.closest('[data-act]'); if (!b) return; const q = D.answers.posts.find((x) => x.id === b.dataset.id);
  if (q && b.dataset.act === 'answer') { if (q.idea) return; const left = blanks(mine(q)).length; return copy(mine(q), left ? `Fill in the ${left === 1 ? 'blank' : 'blanks'} before you post. Your reply is` : 'Your reply is'); }  // the link itself opens the post
  if (q && b.dataset.act === 'copyreply') return copy(mine(q), 'Your reply is');
  if (q && b.dataset.act === 'redraft') { if (!confirm('Throw away what you changed?')) return; stored(`reply ${q.id}`, ''); return draw(true); }
  const p = by[b.dataset.id || location.hash.split('/')[2]], act = b.dataset.act;
  if (act === 'clear') { find = { slot: 'all', q: '' }; return draw(); }
  if (act === 'tell') { $('#talk-box').scrollIntoView({ block: 'center' }); return $('#tell').focus({ preventScroll: true }); }
  if (act === 'rest') { rest = true; return draw(true); }
  if (act === 'write') { writing = p.id; draw(true); return $('#script').focus({ preventScroll: true }); }
  if (act === 'cancel') { if (draft.get(p) != null && draft.get(p) !== p.script && !confirm('Throw away what you changed?')) return; draft.set(p, null); writing = ''; return draw(true); }
  if (act === 'copy') return copy(p[b.dataset.what], ({ caption: 'Caption', youtube: 'Title' })[b.dataset.what] || 'Script');
  if (act === 'copykey') return copy($('.adkey code').textContent, 'Key');
  if (act === 'impact') return copy(impactLines()[b.dataset.line][1], 'Text');
  if (act === 'scripts') { const ps = D.posts.filter((x) => x.film === b.dataset.film && x.state === 'needs' && x.script); return copy(ps.map(teleprompter).join('\n\n\n'), many(ps.length, 'script')); }
  b.disabled = true; const label = b.textContent;
  try {
    if (act === 'ask') { b.disabled = false; const f = $('.note'); f.hidden = !f.hidden; if (!f.hidden) $('textarea', f).focus(); return; }
    if (act === 'did') { const w = b.dataset.did; take(await send('/answer', { id: b.dataset.id, did: w })); if (w === 'replied') stored(`reply ${b.dataset.id}`, ''); draw(true); return say({ replied: q?.idea ? 'Marked as used' : 'Marked as replied', skipped: 'Skipped', undo: 'Back on your list' }[w]); }
    if (act === 'mark') { const w = b.dataset.what; take(await send('/mark', { id: p.id, what: w, v: w === 'read' ? p.w : p.v })); draw(true); say({ approve: 'Approved', undo: 'Not approved any more', filmed: 'Marked as filmed', unfilmed: 'Back on your list', read: 'Script approved', unread: 'Not approved any more', unscript: "Claude's version is back" }[w]); }
    if (act === 'adkey') { const { key } = await send('/adkey', {}); $('.adkey').innerHTML = `<code>${esc(key.trim())}</code>${button('copykey', 'Copy the key', 'type="button"')}`; return; }
    if (act === 'pull') { b.textContent = 'Reading the numbers'; const r = await send('/pull', {}); take(r.data); draw(true); say(Object.entries(r.said).map(([k, v]) => v === 'ok' ? `${NAMES[k]} is up to date` : v).join('. ') || 'Up to date'); }
    if (act === 'unplug') { take((await send('/disconnect', { platform: b.dataset.platform })).data); draw(true); say(`${NAMES[b.dataset.platform]} is disconnected`); }
  } catch (err) { b.disabled = false; b.textContent = label; say(err.message); }
});
main.addEventListener('submit', async (e) => {
  e.preventDefault(); if (e.target.matches('.edit')) {
    const p = by[where()[1]], b = $('button', e.target); b.disabled = true;
    try { take(await send('/mark', { id: p.id, what: 'script', text: e.target.text.value })); draft.set(p, null); writing = ''; draw(true); say('Saved. This is your script now'); } catch (err) { b.disabled = false; say(err.message); } return;
  }
  if (e.target.matches('.tell')) {
    const id = e.target.dataset.id, b = $('button', e.target); b.disabled = true;
    try { take(await send('/mark', { id, what: 'ask', text: e.target.text.value })); stored(`ask ${id}`, ''); draw(true); say('Sent. The answer shows up right here'); } catch (err) { b.disabled = false; say(err.message); } return;
  }
  if (e.target.matches('.note')) {
    const p = by[location.hash.split('/')[2]], b = $('button', e.target); b.disabled = true;
    try { take(await send('/mark', { id: p.id, what: 'change', v: p.v, text: e.target.text.value })); draw(true); say('Sent. This page says when Claude has read it'); } catch (err) { b.disabled = false; say(err.message); } return;
  }
  const f = e.target, x = f.dataset.platform, b = $('button', f); b.disabled = true; $('.bad', f.parentElement)?.remove();
  try { const r = await send('/connect', { platform: x, keys: Object.fromEntries(await Promise.all([...new FormData(f)].map(async ([k, v]) => [k, v instanceof File ? await v.text() : v]))) }); if (r.go) return location.assign(r.go); take(r.data); draw(true); say(`${NAMES[x]} is connected`); }
  catch (err) { b.disabled = false; f.insertAdjacentHTML('afterend', `<p class="bad" role="alert">${esc(err.message)}</p>`); }
});
main.addEventListener('pointermove', (e) => { const t = e.target.closest?.('[data-tip]'), tip = $('#tip'); tip.hidden = !t; if (t) { tip.textContent = t.dataset.tip; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY + 16 + 'px'; } });
main.addEventListener('pointerleave', () => { $('#tip').hidden = true; });
main.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
fetch('/data').then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error); take(j); draw();
  const old = (D.live && !(Date.now() - new Date(D.answers.at) < 36e5)) || !(Date.now() - new Date(D.web.facts?.at) < 6 * 36e5) || (D.connected.website && !(Date.now() - new Date(D.web.at) < 6 * 36e5)) || Object.keys(STORE).some((x) => D.connected[x] && !(Date.now() - new Date(D.web.stores?.[x]?.at) < 6 * 36e5)) || (D.connected.ads && !(Date.now() - new Date(D.web.ads?.at) < 6 * 36e5)) || D.platforms.some((x) => D.connected[x] && !(Date.now() - new Date(latest(x)?.at) < 6 * 36e5)); if (old) send('/pull', { hours: 6 }).then((n) => { take(n.data); if (!$('.note:not([hidden]), .edit, details[open]:not(.answer)') && document.activeElement?.tagName !== 'TEXTAREA') draw(true); const bad = Object.values(n.said).filter((v) => /stops working|said no|posts? to answer/.test(v)); if (bad.length) say(bad.join(' ')); }).catch(() => {}); })).catch((e) => { main.innerHTML = `<div class="empty"><h2>The dashboard couldn't load</h2><p class="soft">${esc(e.message)}</p></div>`; });
