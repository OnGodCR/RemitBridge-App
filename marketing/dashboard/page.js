// The page. Everything it shows comes from /data, and it draws again after every change.
const $ = (s, el = document) => el.querySelector(s), main = $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NAMES = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook' }, SLOTS = { ai: 'AI video', camera: 'You explain', carousel: 'Carousel', misc: 'Misc' };
const STATES = { posted: 'Posted', ready: 'Ready to post', editing: 'Claude is editing it', making: 'Claude makes this one', waiting: 'Waits for the long video', needs: 'Needs you', skipped: 'Skipped' };
const TABS = { posted: { name: 'Posted', has: ['posted'] }, scheduled: { name: 'Scheduled', has: ['ready', 'editing', 'making', 'waiting'] }, needs: { name: 'Needs you', has: ['needs'] }, analytics: { name: 'Analytics', has: [] } };
const PALE = ['guess', 'truefalse', 'scam', 'howto', 'checklist', 'remmy'];
const day = (d) => new Date(d + 'T12:00'), fmt = (d, o) => day(d).toLocaleDateString('en-US', o), short = (d) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' }), full = (d) => fmt(d, { weekday: 'long', month: 'long', day: 'numeric' });
const moment = (t) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), num = (n) => n == null ? '<span class="soft">not shown</span>' : n.toLocaleString('en-US'), many = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
const seconds = (s) => Math.round(s.split(/\s+/).length / 2.5 / 5) * 5, long = (s) => s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`;
let D, by, find = { slot: 'all', month: 'all', q: '' }, spots = {}, was = '';

function take(data) { D = data; by = Object.fromEntries(D.posts.map((p) => [p.id, p])); }
const latest = (platform) => D.readings.filter((r) => r.platform === platform).at(-1);
const count = (p, platform, k = 'views') => latest(platform)?.posts[p.id]?.[k];
const views = (p) => D.platforms.reduce((a, x) => a + (count(p, x) ?? 0), 0);
function say(text) { const s = $('#say'); s.textContent = text; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 2600); }
async function send(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dashboard': '1' }, body: JSON.stringify(body) }).catch(() => null);
  if (!r) throw new Error("The dashboard isn't running any more. Start it again and reload this page."); const j = await r.json().catch(() => ({ error: `The dashboard answered with ${r.status}.` })); if (!r.ok) throw new Error(j.error); return j;
}
async function copy(text, what) { try { await navigator.clipboard.writeText(text); say(`${what} copied`); } catch { say("Couldn't copy. Select the text and copy it by hand."); } }

// ---- pieces ----
const picture = (p, lazy = true) => { const name = p.picture.split('/').pop().slice(0, -4); return `<img src="${esc(p.picture)}" alt=""${lazy ? ' loading="lazy"' : ''}>${p.drawn ? `<strong class="${p.title.length > 34 ? 'long' : ''}${PALE.includes(name) ? ' pale' : ''}">${esc(p.title)}</strong>` : ''}`; };
const state = (p) => p.late ? `<span class="state late">Late. ${esc(STATES[p.state])}</span>` : `<span class="state ${p.state}">${esc(STATES[p.state])}</span>`;
const kind = (p) => p.series === 'Blog post' && p.blog ? `Blog post ${p.blog}` : p.series;
function card(p) {
  const up = Object.keys(p.links).length, foot = p.state === 'posted' ? `${many(views(p), 'view')} on ${many(up, 'platform')}` : p.state === 'needs' ? (p.script ? `Film it, about ${long(seconds(p.script))}` : 'Film it. The script is coming') : state(p);
  return `<a class="post" href="#/post/${esc(p.id)}"><div class="pic">${picture(p)}</div><div class="words"><div class="when"><span>${short(p.date)}</span><span>${SLOTS[p.slot]}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.caption || p.about)}</p><div class="foot">${foot}</div></div></a>`;
}
const button = (act, label, more = '', cls = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${label}</button>`;

// ---- the three lists of posts ----
function list(tab) {
  const all = D.posts.filter((p) => TABS[tab].has.includes(p.state)), months = [...new Set(all.map((p) => p.date.slice(0, 7)))], q = find.q.trim().toLowerCase(); if (!months.includes(find.month)) find.month = 'all'; if (!all.some((p) => p.slot === find.slot)) find.slot = 'all';
  const shown = all.filter((p) => (find.slot === 'all' || p.slot === find.slot) && (find.month === 'all' || p.date.startsWith(find.month)) && (!q || [p.title, p.series, p.about, p.caption, p.script, p.voice, p.part].join(' ').toLowerCase().includes(q)));
  const bar = `<div class="filters"><div class="pick" role="group" aria-label="Kind of post">${Object.entries({ all: 'All', ...SLOTS }).filter(([k]) => k === 'all' || all.some((p) => p.slot === k)).map(([k, v]) => `<button data-slot="${k}" aria-pressed="${find.slot === k}">${v}</button>`).join('')}</div>
    ${months.length > 1 ? `<select id="month" aria-label="Month"><option value="all">Every month</option>${months.map((m) => `<option value="${m}"${find.month === m ? ' selected' : ''}>${fmt(m + '-01', { month: 'long', year: 'numeric' })}</option>`).join('')}</select>` : ''}
    <input type="search" id="q" placeholder="Search posts" aria-label="Search posts" value="${esc(find.q)}"></div>`;
  let body;
  if (!all.length) body = `<div class="empty"><h2>${tab === 'needs' ? "Nothing needs you right now" : tab === 'posted' ? 'Nothing is up yet' : 'Nothing is planned'}</h2><p class="soft">${tab === 'needs' ? 'Every video you had to film is filmed. New ones show up here with their scripts.' : 'Posts land here on their own.'}</p></div>`;
  else if (!shown.length) body = `<div class="empty"><h2>No posts match</h2><p class="soft">Try another word, or look at every kind of post.</p>${button('clear', 'Show all of them')}</div>`;
  else if (tab === 'posted') body = `<div class="grid">${shown.slice().reverse().map(card).join('')}</div>`;
  else {
    const groups = new Map(), key = tab === 'needs' ? (p) => p.film : (p) => { const d = day(p.date); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    for (const p of shown) { const k = key(p); groups.has(k) ? groups.get(k).push(p) : groups.set(k, [p]); }
    body = [...groups].sort(([a], [b]) => a < b ? -1 : 1).map(([k, ps]) => {
      const talk = ps.reduce((a, p) => a + (p.script ? seconds(p.script) : 0), 0), done = ps.filter((p) => p.script).length;
      const head = tab === 'needs' ? `<h2>Film on ${full(k)}</h2><span class="soft">${many(ps.length, 'video')}${talk ? `, about ${long(talk)} of talking` : ''}</span>${done ? button('scripts', done > 1 ? `Copy ${done} scripts` : 'Copy the script', `data-film="${k}"`) : ''}` : `<h2>Week of ${fmt(k, { month: 'long', day: 'numeric' })}</h2><span class="soft">${many(ps.length, 'post')}</span>`;
      return `<section class="group"><header>${head}</header><div class="grid">${ps.map(card).join('')}</div></section>`;
    }).join('');
  }
  return `<h1 hidden>${TABS[tab].name}</h1>${bar}<div id="body">${body}</div>`;
}
const teleprompter = (p) => `${p.title}\n\n${p.script}`;

// ---- one post ----
const TAKE = ['Hold the phone upright, about an arm away, and face a window.', 'Clap once at the start, so Claude can find the cut. One or two takes is plenty.'];
function needs(p) {
  if (p.state === 'editing') return `<section class="ask"><h2>You filmed this one</h2><p style="margin-bottom:1rem">Claude adds the captions and the outro next. Nothing else is needed from you.</p>${button('stage', "Undo, I haven't filmed it", 'data-stage="none"')}</section>`;
  if (p.state !== 'needs') return '';
  const steps = p.parts ? [p.script ? `Film the whole script below, about ${long(seconds(p.script))}. Stop for a second between parts.` : `Wait for the script. Claude writes it before ${full(p.film)}, and it shows up right here.`, 'Film it sideways this time, in 4K if your phone has it, and sit in the middle of the picture. The clips get cut out of the middle.', 'Face a window, and put the phone somewhere it won\'t move.']
    : [`Film yourself saying the script below. It takes about ${long(seconds(p.script))}.`, ...TAKE];
  return `<section class="ask"><h2>What I need from you, by ${full(p.film)}</h2><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}<li>Put the video in your Google Drive and name it <code>${esc(p.id)}</code></li></ol>${button('stage', 'I filmed it', 'data-stage="filmed"' + (p.script ? '' : ' disabled'), 'main')}</section>`;
}
function onePost(id) {
  const p = by[id]; if (!p) return `<div class="empty"><h2>That post isn't here</h2><p class="soft">It may have moved to another day.</p><a class="btn" href="#/scheduled">See what's planned</a></div>`;
  const tab = Object.keys(TABS).find((t) => TABS[t].has.includes(p.state)) || 'scheduled', near = D.posts.filter((x) => TABS[tab].has.includes(x.state)), at = near.indexOf(p); if (tab === 'posted') near.reverse(); const k = tab === 'posted' ? near.indexOf(p) : at, before = near[k - 1], after = near[k + 1];
  const wide = p.video && ['demo', 'story', 'trailer'].includes(p.id), rows = p.need.map((x) => {
    const n = latest(x)?.posts[p.id], up = p.links[x]; return `<tr><td>${up ? `<a href="${esc(up)}" target="_blank" rel="noopener">${NAMES[x]}</a>` : NAMES[x]}</td>${up ? ['views', 'likes', 'comments'].map((m) => `<td class="n">${n ? num(n[m]) : '<span class="soft">not read yet</span>'}</td>`).join('') + `<td class="soft">${n ? moment(latest(x).at) : ''}</td>` : `<td class="soft" colspan="4">${p.state === 'posted' ? 'Not up here yet' : 'The link goes here once it is up'}</td>`}</tr>`; }).join('');
  const total = (m) => { const v = p.need.map((x) => count(p, x, m)).filter((v) => v != null); return v.length ? v.reduce((a, b) => a + b, 0).toLocaleString('en-US') : ''; };
  const parent = by[p.of], clips = D.posts.filter((x) => x.of === p.id), twin = p.blog && D.posts.filter((x) => x.blog === p.blog && x.id !== p.id);
  const other = [parent && ['The long video it comes from', parent], ...clips.map((c) => ['Clip', c]), ...(twin || []).map((t) => [SLOTS[t.slot] + ' about the same post', t])].filter(Boolean);
  return `<a class="back" href="#/${tab}">Back to ${TABS[tab].name}</a><article class="one${wide ? ' flat' : ''}">
    <div class="media">${p.video ? `<video controls playsinline preload="metadata" poster="${esc(p.picture)}" src="/media/${esc(p.id)}.mp4"></video>` : `<div class="pic">${picture(p, false)}</div>${p.state === 'posted' ? '' : '<p class="soft">A stand-in picture. The real thumbnail replaces it once the post is made.</p>'}`}</div>
    <div class="about"><header><div class="meta"><span>${full(p.date)}</span><span>${SLOTS[p.slot]}</span>${SLOTS[p.slot] === kind(p) ? '' : `<span>${esc(kind(p))}</span>`}</div><h1>${esc(p.title)}</h1>${state(p)}</header>
    ${needs(p)}
    ${p.script ? `<section><div class="head"><h2>Your script</h2>${button('copy', 'Copy for the teleprompter', 'data-what="script"')}</div><div class="script">${esc(p.script)}</div></section>` : ''}
    ${p.part ? `<section><h2>What you say in this clip</h2><div class="script">${esc(p.part)}</div></section>` : ''}
    ${p.voice ? `<section><div class="head"><h2>What the voice says</h2>${button('copy', 'Copy', 'data-what="voice"')}</div><div class="script">${esc(p.voice)}</div></section>` : ''}
    <section><div class="head"><h2>Caption</h2>${p.caption ? button('copy', 'Copy', 'data-what="caption"') : ''}</div>${p.caption ? `<p class="caption">${esc(p.caption)}</p>` : '<p class="soft">Not written yet. Claude writes it with the post.</p>'}</section>
    <section><h2>${p.state === 'posted' ? "Where it's up" : 'Where it goes'}</h2><div class="scroll"><table class="links"><thead><tr><th>Platform</th><th class="n">Views</th><th class="n">Likes</th><th class="n">Comments</th><th>Read</th></tr></thead><tbody>${rows}</tbody>${p.state === 'posted' ? `<tfoot><tr><td>Together</td><td class="n">${total('views')}</td><td class="n">${total('likes')}</td><td class="n">${total('comments')}</td><td></td></tr></tfoot>` : ''}</table></div>${p.slot === 'carousel' ? '<p class="soft" style="margin-top:.75rem">YouTube Shorts takes no pictures, and TikTok only takes them from a phone.</p>' : ''}</section>
    <section><h2>What it's about</h2><p>${esc(p.about)}</p>${p.facts ? `<p style="margin-top:.75rem"><b>Where the facts come from:</b> ${esc(p.facts)}</p>` : ''}${p.blog ? `<p style="margin-top:.75rem"><a href="${esc(p.read)}" target="_blank" rel="noopener">Read blog post ${p.blog} on the website</a></p>` : ''}
      ${p.face && p.state !== 'posted' ? `<p style="margin-top:.75rem">Your face is in it, so angad.buildz gets added as a collaborator. On TikTok that has to happen before it's posted.</p>` : ''}
      ${other.length ? `<ul class="others">${other.map(([w, x]) => `<li><span class="soft">${esc(w)}:</span> <a href="#/post/${esc(x.id)}">${esc(x.title)}</a> <span class="soft">${short(x.date)}</span></li>`).join('')}</ul>` : ''}</section>
    <nav class="turn" aria-label="More posts">${before ? `<a href="#/post/${esc(before.id)}">Previous: ${esc(before.title)}</a>` : ''}${after ? `<a href="#/post/${esc(after.id)}">Next: ${esc(after.title)}</a>` : ''}</nav></div></article>`;
}

// ---- analytics ----
const bars = (rows) => { const top = Math.max(1, ...rows.map((r) => r.n)); return `<div class="bars">${rows.map((r) => `<${r.href ? `a href="${r.href}"` : 'span'} data-tip="${esc(r.tip || `${r.name}: ${many(r.n, 'view')}`)}"><em>${esc(r.name)}</em><i style="--w:${r.n / top}">${r.n.toLocaleString('en-US')}</i></${r.href ? 'a' : 'span'}>`).join('')}</div>`; };
function line(platform) {
  const pts = D.readings.filter((r) => r.platform === platform).map((r) => ({ t: +new Date(r.at), at: r.at, n: Object.values(r.posts).reduce((a, m) => a + (m.views || 0), 0) })); if (pts.length < 2) return '';
  const W = 300, H = 110, top = Math.max(1, ...pts.map((p) => p.n)), a = pts[0].t, b = pts.at(-1).t || 1, x = (p) => 4 + (p.t - a) / (b - a || 1) * (W - 44), y = (p) => H - 18 - p.n / top * (H - 34);
  return `<div><h3>${NAMES[platform]}</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${NAMES[platform]}: ${pts[0].n} views on ${moment(pts[0].at)}, ${pts.at(-1).n} on ${moment(pts.at(-1).at)}"><path d="M4 ${H - 18}H${W - 40}" stroke="var(--line)"/><path d="M${pts.map((p) => `${x(p)} ${y(p)}`).join('L')}" fill="none" stroke="var(--bar)" stroke-width="2" stroke-linejoin="round"/>${pts.map((p) => `<circle cx="${x(p)}" cy="${y(p)}" r="4" fill="var(--bar)" stroke="var(--card)" stroke-width="2"/><circle cx="${x(p)}" cy="${y(p)}" r="12" fill="transparent" data-tip="${moment(p.at)}: ${many(p.n, 'view')}"/>`).join('')}<text x="${W - 34}" y="${y(pts.at(-1)) + 4}">${pts.at(-1).n}</text><text x="4" y="${H - 3}">${esc(moment(pts[0].at).split(',')[0])}</text><text x="${W - 40}" y="${H - 3}" text-anchor="end">${esc(moment(pts.at(-1).at).split(',')[0])}</text></svg></div>`;
}
const HOW = {
  youtube: { time: 'about 3 minutes', fields: { key: 'API key' }, steps: ['Open <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">YouTube Data API v3</a> in Google Cloud, signed in with the RemitBridge Gmail, and press Enable.', 'Go to Credentials, Create credentials, API key. Under API restrictions, choose only YouTube Data API v3.', 'Copy the key and paste it here.'] },
  instagram: { time: 'about 5 minutes', fields: { token: 'Access token' }, steps: ['In Safari, open <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">your Meta apps</a> and pick RemitBridge.', 'Add the Instagram product if it isn\'t there, then open API setup with Instagram login.', 'Next to remitbridgelabs press Generate token, and allow the insights permission.', 'Copy the token and paste it here. It renews itself after that.'] },
  facebook: { time: 'about 5 minutes', fields: { token: 'User access token' }, steps: ['In Safari, open the <a href="https://developers.facebook.com/tools/explorer" target="_blank" rel="noopener">Graph API Explorer</a> and pick the RemitBridge app.', 'Add the permissions <code>pages_show_list</code>, <code>pages_read_engagement</code> and <code>read_insights</code>, press Generate Access Token, and choose the RemitBridge Labs Page.', 'Open that token in the Access Token Debugger and press Extend, so it lasts.', 'Copy the longer one and paste it here.'] },
  tiktok: { time: 'about 10 minutes', fields: { key: 'Client key', secret: 'Client secret' }, steps: ['Open <a href="https://developers.tiktok.com/apps" target="_blank" rel="noopener">TikTok for Developers</a>, connect an app, and make a sandbox in it. A sandbox needs no review.', `Add Login Kit for desktop with this redirect address: <code>${location.origin}/tiktok/callback/</code>`, 'Add the scopes <code>user.info.stats</code> and <code>video.list</code>, and add remitbridgelabs as a target user.', 'Paste the sandbox\'s client key and secret here. TikTok then asks you to say yes.'] },
};
function analytics(failed) {
  const up = D.posts.filter((p) => p.state === 'posted'), rows = D.platforms.map((x) => { const r = latest(x), old = D.readings.filter((q) => q.platform === x).at(-2), sum = (q, m) => { const v = Object.values(q?.posts || {}).map((o) => o[m]).filter((n) => n != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; }; return { x, r, views: sum(r, 'views'), likes: sum(r, 'likes'), comments: sum(r, 'comments'), more: old && r ? sum(r, 'views') - sum(old, 'views') : null, posts: up.filter((p) => p.links[x]).length }; });
  const group = (key, names) => { const g = {}; for (const p of up) (g[p[key]] ||= []).push(views(p)); return Object.entries(g).map(([k, v]) => ({ name: names?.[k] || k, n: Math.round(v.reduce((a, b) => a + b, 0) / v.length), tip: `${names?.[k] || k}: ${many(v.reduce((a, b) => a + b, 0), 'view')} over ${many(v.length, 'post')}` })).sort((a, b) => b.n - a.n); };
  const trend = D.platforms.map(line).join(''), any = Object.values(D.connected).some(Boolean);
  return `<div class="head"><h1>Analytics</h1>${button('pull', 'Refresh the numbers', any ? '' : 'disabled title="Connect a platform first"', 'main')}</div>
  <div class="panel"><h2>Every platform</h2><div class="scroll"><table class="links" style="margin-top:.875rem"><thead><tr><th>Platform</th><th class="n">Followers</th><th class="n">Posts up</th><th class="n">Views</th><th class="n">Since last time</th><th class="n">Likes</th><th class="n">Comments</th><th>Read</th></tr></thead><tbody>${rows.map(({ x, r, ...n }) => `<tr><td><b>${NAMES[x]}</b></td><td class="n">${r ? num(r.followers) : ''}</td><td class="n">${n.posts}</td>${r ? `<td class="n">${num(n.views)}</td><td class="n">${n.more == null ? '<span class="soft">first reading</span>' : (n.more > 0 ? '+' : '') + n.more.toLocaleString('en-US')}</td><td class="n">${num(n.likes)}</td><td class="n">${num(n.comments)}</td><td class="soft">${moment(r.at)}</td>` : '<td class="soft" colspan="5">Not read yet</td>'}</tr>`).join('')}</tbody></table></div></div>
  <div class="two"><div class="panel"><h2>Views by post</h2><p class="soft">All platforms together.</p>${up.length ? bars(up.map((p) => ({ name: p.title, n: views(p), href: `#/post/${p.id}`, tip: D.platforms.filter((x) => count(p, x) != null).map((x) => `${NAMES[x]} ${count(p, x)}`).join(', ') })).sort((a, b) => b.n - a.n).slice(0, 12)) : '<p>Nothing is up yet.</p>'}</div>
  <div class="panel"><h2>Views by platform</h2><p class="soft">Each platform decides for itself what counts as a view.</p>${bars(rows.filter((r) => r.r).map((r) => ({ name: NAMES[r.x], n: r.views || 0 })))}<h2 style="margin:1.75rem 0 .25rem">Views per post, by kind</h2><p class="soft" style="margin-bottom:1rem">The average for one post of each kind.</p>${bars(group('series'))}</div></div>
  <div class="panel"><h2>Views over time</h2>${trend ? `<p class="soft">Each chart has its own scale.</p><div class="lines">${trend}</div>` : '<p class="soft" style="margin:0">This starts drawing at the second reading. There is one so far.</p>'}</div>
  <div class="panel"><h2>Get the numbers on their own</h2><p class="soft">Connect a platform once, and the dashboard reads its numbers twice a day while it's open. It's free, it only reads, and the keys stay in this Mac's Keychain.</p>${failed ? '<p class="bad">TikTok didn\'t finish connecting. Try it once more.</p>' : ''}
  ${D.platforms.map((x) => `<div class="plug" id="plug-${x}"><div class="head"><h3>${NAMES[x]}</h3>${D.connected[x] ? `<span><span class="state ready">Connected</span> ${button('unplug', 'Disconnect', `data-platform="${x}" style="margin-left:.75rem"`)}</span>` : '<span class="state">Not connected</span>'}</div>${D.connected[x] ? '' : `<details><summary>How to connect it, ${HOW[x].time}</summary><ol>${HOW[x].steps.map((s) => `<li>${s}</li>`).join('')}</ol><form data-platform="${x}">${Object.entries(HOW[x].fields).map(([k, v]) => `<label>${v}<input type="password" name="${k}" autocomplete="off" spellcheck="false" required></label>`).join('')}<button class="btn main">Connect</button></form></details>`}</div>`).join('')}</div>`;
}

// ---- moving around ----
function draw(keep) {
  const [, page = 'posted', id] = location.hash.split('/'), here = page === 'post' ? Object.keys(TABS).find((t) => TABS[t].has.includes(by[id]?.state)) : TABS[page] ? page : 'posted', y = scrollY;
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, t]) => `<a href="#/${k}"${k === here ? ' aria-current="page"' : ''}>${t.name}${t.has.length ? ` <b>${D.posts.filter((p) => t.has.includes(p.state)).length}</b>` : ''}</a>`).join('');
  main.innerHTML = page === 'post' ? onePost(decodeURIComponent(id || '')) : here === 'analytics' ? analytics(id === 'tiktok-failed') : list(here);
  document.title = (page === 'post' ? by[id]?.title || 'Post' : TABS[here].name) + ' | RemitBridge posts'; scrollTo(0, keep ? y : page === 'post' ? 0 : spots[location.hash] || 0); was = location.hash;
}
addEventListener('scroll', () => { if (location.hash === was) spots[was] = scrollY; }, { passive: true });
history.scrollRestoration = 'manual'; addEventListener('hashchange', () => { $('#tip').hidden = true; draw(); main.focus({ preventScroll: true }); });
main.addEventListener('input', (e) => { if (e.target.id === 'q') { find.q = e.target.value; const at = e.target.selectionStart; draw(true); const q = $('#q'); q.focus(); q.setSelectionRange(at, at); } if (e.target.id === 'month') { find.month = e.target.value; draw(true); $('#month')?.focus(); } });
main.addEventListener('click', async (e) => {
  const slot = e.target.closest('[data-slot]'); if (slot) { find.slot = slot.dataset.slot; draw(true); return $(`[data-slot="${find.slot}"]`).focus(); }
  const b = e.target.closest('[data-act]'); if (!b) return; const p = by[location.hash.split('/')[2]], act = b.dataset.act;
  if (act === 'clear') { find = { slot: 'all', month: 'all', q: '' }; return draw(); }
  if (act === 'copy') return copy(p[b.dataset.what], b.dataset.what === 'caption' ? 'Caption' : 'Script');
  if (act === 'scripts') { const ps = D.posts.filter((x) => x.film === b.dataset.film && x.state === 'needs' && x.script); return copy(ps.map(teleprompter).join('\n\n\n'), many(ps.length, 'script')); }
  b.disabled = true; const label = b.textContent;
  try {
    if (act === 'stage') { take(await send('/stage', { id: p.id, stage: b.dataset.stage })); draw(true); say(b.dataset.stage === 'filmed' ? 'Marked as filmed' : 'Back on your list'); }
    if (act === 'pull') { b.textContent = 'Reading the numbers'; const r = await send('/pull', {}); take(r.data); draw(true); say(Object.entries(r.said).map(([k, v]) => v === 'ok' ? `${NAMES[k]} is up to date` : v).join('. ')); }
    if (act === 'unplug') { take((await send('/disconnect', { platform: b.dataset.platform })).data); draw(true); say(`${NAMES[b.dataset.platform]} is disconnected`); }
  } catch (err) { b.disabled = false; b.textContent = label; say(err.message); }
});
main.addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, x = f.dataset.platform, b = $('button', f); b.disabled = true; $('.bad', f.parentElement)?.remove();
  try { const r = await send('/connect', { platform: x, keys: Object.fromEntries(new FormData(f)) }); if (r.go) return location.assign(r.go); take(r.data); draw(true); say(`${NAMES[x]} is connected`); }
  catch (err) { b.disabled = false; f.insertAdjacentHTML('afterend', `<p class="bad" role="alert">${esc(err.message)}</p>`); }
});
main.addEventListener('pointermove', (e) => { const t = e.target.closest?.('[data-tip]'), tip = $('#tip'); tip.hidden = !t; if (t) { tip.textContent = t.dataset.tip; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY + 16 + 'px'; } });
main.addEventListener('pointerleave', () => { $('#tip').hidden = true; });
main.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
fetch('/data').then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error); take(j); draw(); })).catch((e) => { main.innerHTML = `<div class="empty"><h2>The dashboard couldn't load</h2><p class="soft">${esc(e.message)}</p></div>`; });
