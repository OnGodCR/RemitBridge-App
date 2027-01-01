#!/usr/bin/env python3
"""The posts dashboard: every post, its script, its links and its numbers. Needs nothing installed.

The live one is https://remitbridge-posts.vercel.app, behind Angad's Vercel sign-in, and that is where he approves posts. This same file runs
it there, and runs a copy here for trying changes.

  dashboard.py                       a copy on this Mac (http://127.0.0.1:8090)
  dashboard.py live <share link>     send new pictures, links and readings up, bring his clicks down, and say what is waiting
  dashboard.py watch <share link>    wait until he clicks, writes or edits something there, then stop and say what. Run it in the background
  dashboard.py reply <share link> <id> "<words>" [rewrote]    answer what he asked, under his note. "rewrote" once a script he had edited is
                                     changed in the plan and live, so the new one shows. The id "all" is his general feedback
  dashboard.py script <id>           the script as it is now, with his own edits in it
  dashboard.py ok <id>               may this go up? Fails unless he approved it as it is now. Always run it before posting
  dashboard.py voice <id>            the words to record for an AI video. Fails until he approved the script (from February 26 on)
  dashboard.py made <id>             a post is finished, or finished again, so ask him to approve it
  dashboard.py posted <id> <platform> <link> [himself]      a post went up. "himself" when Angad posted it
  dashboard.py web <share link> < reading.json    put a website reading done by hand, or the app's accounts, on the live site
  dashboard.py answers <share link> < picks.json  put a day of posts to answer on the live site by hand, when Google Drive can't
  dashboard.py pull                  get the numbers from every platform connected on this Mac
  dashboard.py read <platform> < reading.json               save numbers that were read by hand. The platform "website" takes {"sites": ..., "people": ..., "stores": ...}

Claude's side is in git: calendar.json is the plan (../calendar/plan.py makes it), posts.json is what got made and where it's up, and
docs.json is the list of Google Docs, jobs.json is what Claude does over and over, songs.json is the trending songs, and music.json is the ones for his own videos. Angad's
side is marks.json: what he filmed, approved, rewrote or wants changed, and when Claude last read it. That, the numbers and the pictures are in data/ here and in a
private database on the live site (store.py). The live site never holds a video: data/drive.json has the Google Drive link of each one that isn't up yet ({id: link}). A reading is {"followers": 1, "posts": {"<id>": {"views": 4, "likes": 2}}}. Leave a number out when the platform
doesn't show it: a blank is honest, a made-up 0 isn't."""
import hashlib, json, os, re, subprocess, sys, threading, time, webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from http.cookiejar import CookieJar
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import mean, median
from urllib.error import HTTPError
from urllib.parse import parse_qs, unquote, urlencode, urlsplit
from urllib.request import HTTPCookieProcessor, Request, build_opener
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pull, store

HERE = Path(__file__).resolve().parent
DATA = Path(os.environ.get('DASHBOARD_DATA', HERE / 'data'))  # a test points this somewhere else
CALENDAR, POSTS = HERE / 'calendar.json', Path(os.environ.get('DASHBOARD_POSTS', HERE / 'posts.json'))
FONTS, PORT, LOCK = HERE.parents[1] / 'site/fonts' if len(HERE.parents) > 1 else HERE, int(os.environ.get('PORT', 8090)), threading.RLock()
LIVE, PART = bool(store.KEY), 4_000_000  # Vercel lets nothing bigger than 4.5 MB through at once
HOSTS = {os.environ.get(k) for k in ('VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL', 'VERCEL_BRANCH_URL')} - {None, ''} if LIVE else {f'127.0.0.1:{PORT}', f'localhost:{PORT}'}
HOME = f"https://{os.environ.get('VERCEL_PROJECT_PRODUCTION_URL', '')}" if LIVE else f'http://127.0.0.1:{PORT}'
PLATFORMS = {'tiktok': 'tiktok.com', 'youtube': 'youtube.com', 'instagram': 'instagram.com', 'facebook': 'facebook.com'}
METRICS = ('views', 'likes', 'comments', 'shares', 'saves', 'reach', 'viewers', 'watch_seconds', 'up')
PACIFIC = ZoneInfo('America/Los_Angeles')
SITES = {'reddit': 'reddit.com', 'quora': 'quora.com', 'stackexchange': 'stackexchange.com', 'facebook': 'facebook.com', 'instagram': 'instagram.com', 'youtube': 'youtube.com', 'tiktok': 'tiktok.com', 'x': 'x.com', 'threads': 'threads.com', 'linkedin': 'linkedin.com', 'blind': 'teamblind.com'}  # where a post to answer can be
VOICED = '2027-02-25'  # AI videos up to this day were recorded before he asked to approve the scripts first (2026-12-27)


class Wrong(Exception):
    """Something the person can fix. The message says how."""


# ---- where things are kept ----
def load(path, empty): return json.loads(path.read_text()) if path.exists() else empty


def save(path, value):
    """Write beside the file and swap, so a crash never leaves half a file."""
    path.parent.mkdir(parents=True, exist_ok=True); new = path.with_suffix('.new'); new.write_text(json.dumps(value, ensure_ascii=False, indent=1) + '\n'); new.replace(path)


def kept(name, empty):
    """marks, numbers, files or keys: from the live site's storage there, from data/ here."""
    if not LIVE: return load(DATA / f'{name}.json', empty())
    raw, _ = store.get(f'{name}.json'); return json.loads(raw) if raw else empty()


def keep(name, empty, change):
    if LIVE: return store.edit(f'{name}.json', empty, change)
    with LOCK: value = load(DATA / f'{name}.json', empty()); change(value); save(DATA / f'{name}.json', value); return value


if LIVE:  # no Keychain there
    pull.recall = lambda p: kept('keys', dict).get(p)
    pull.remember = lambda p, v: keep('keys', dict, lambda k: k.__setitem__(p, v)) and None
    pull.forget = lambda p: keep('keys', dict, lambda k: k.pop(p, None)) and None
    pull.connected = lambda: (lambda k: {p: bool(k.get(p) and ('secret' not in k[p] or k[p].get('refresh'))) for p in pull.ASKS} | {'google': bool(pull.PASS)})(kept('keys', dict))


# ---- the posts ----
def targets(p):
    """Where a post has to be before it counts as up everywhere. YouTube Shorts takes no pictures, and TikTok on a computer takes only videos."""
    if p['slot'] == 'trial': return [x for x in PLATFORMS if x in p.get('links', {})] or ['instagram']  # Instagram's own test on people who don't follow us, so it isn't owed anywhere else
    return ['instagram', 'facebook'] if p['slot'] == 'carousel' else [x for x in PLATFORMS if x != 'facebook'] if p.get('account') else list(PLATFORMS)  # one he moved to angad.buildz, which has no Facebook, and the Page can't lead back to him (D310)


def version(p):
    """Changes when the post does, so an approval only ever covers what he actually looked at."""
    return hashlib.sha256(json.dumps([p['title'], p.get('caption'), p['date'], p.get('made')]).encode()).hexdigest()[:12]


def words(text):
    """Changes when a script does, so his OK on one only covers the words he read."""
    return hashlib.sha256(text.encode()).hexdigest()[:12]


def real_(p): return bool(p['links'] or p.get('made'))


def files():
    """{'media': {id: address}, 'thumbs': {id: address}, 'drive': {id: link}}. The live site has no videos of its own, only links to them."""
    if LIVE:
        f = kept('files', dict); return {'media': {}, 'drive': f.get('drive', {}), 'thumbs': {i: f"/thumbs/{i}.jpg?v={x['v']}" for i, x in f.get('thumbs', {}).items()}}
    return {k: {f.stem: f'/{k}/{f.name}?v={int(f.stat().st_mtime)}' for f in (DATA / k).glob(f'*.{end}')} for k, end in (('media', 'mp4'), ('thumbs', 'jpg'))} | {'drive': load(DATA / 'drive.json', {})}


def tune(p, music, songs):
    """The song on this post. The day picks it, so it stays put until songs.json is redone."""
    if p['slot'] == 'ai': return {'kind': 'own'}
    if p['id'] in music.get('booked', []): return {'kind': 'booked'}
    turn = (datetime.fromisoformat(p['date']) - datetime(2026, 12, 28)).days; mine = p['slot'] != 'carousel'
    every = {s['title']: s for s in (music if mine else songs).get('list', [])}; names = [t for t in music.get('picks', {}).get(p['slot'], []) if t in every] or list(every)
    if not names: return None
    s = every[names[turn % len(names)]]; return {'kind': 'talk' if mine else 'pictures', 'title': s['title'], 'artist': s['artist'], 'sings': s.get('sings', False)}

def build(today=None):
    with ThreadPoolExecutor(7) as pool: marks, numbers, web, have, on, ends, answer = [f.result() for f in (pool.submit(kept, 'marks', dict), pool.submit(kept, 'numbers', list), pool.submit(kept, 'web', dict), pool.submit(files), pool.submit(lambda: pull.connected()), pool.submit(lambda: pull.instagram_ends()), pool.submit(kept, 'answers', dict))]
    today = today or datetime.now(PACIFIC).date().isoformat(); done = load(POSTS, {}); planned = {p['id']: p for p in load(CALENDAR, [])}; out = {}
    for i in {**planned, **done}:
        p = {**planned.get(i, {}), **done.get(i, {}), 'id': i}; p['links'] = p.get('links', {}); p['need'] = targets(p); p['v'] = version(p)
        real = bool(p['links'] or p.get('made')); p['video'], p['watch'] = (have['media'].get(i), have['drive'].get(i)) if real and not p['links'] else (None, None); p['picture'] = have['thumbs'].get(i) if real else None; out[i] = p  # no picture until there is a post
        if p['picture'] and p['slot'] == 'carousel' and (all_ := have['thumbs'].get(f'{i}_all')): p['strip'] = all_  # every slide side by side in one picture, so it's 2 uploads a carousel (D287)
        elif p['picture'] and p['slot'] == 'carousel': p['slides'] = [p['picture'], *(have['thumbs'][s] for n in range(2, p.get('count', 20) + 1) if (s := f'{i}_{n}') in have['thumbs'])]
        if not real and p.get('blog'): p['cover'] = have['thumbs'].get(f"blog-{p['blog']}")  # the blog post's own picture, for the calendar
    for i, p in out.items():
        if p.get('slot') == 'ai' and p['date'] > VOICED and p.get('voice') and not real_(p): p['script'], p['toread'] = p.pop('voice'), True
        m = marks.get(i, {}); long = out.get(p.get('of')); ok, note = m.get('ok', {}), m.get('note', {}); mine = m.get('script')
        if mine and mine['text'] != p.get('script'): p['script'], p['edited'] = mine['text'], mine['at']  # his words win until the plan has them too
        if m.get('talk'): p['talk'] = m['talk']
        if m.get('at'): p['seen'] = None if m.get('unread') else m.get('read')  # when Claude read his last click, or that it hasn't
        if m.get('skipped'): p['state'] = 'skipped'
        elif p['links']: p['state'] = 'posted'
        elif p.get('made'):
            p['state'] = 'approved' if ok.get('v') == p['v'] else 'changes' if note.get('v') == p['v'] else 'review'
            if p['state'] == 'approved': p['ok'] = ok['at']
            if note: p['note'] = note['text']
        elif 'film' in p and not m.get('filmed'): p['state'] = 'needs'
        elif m.get('filmed'): p['state'] = 'editing'
        elif p.get('toread') and m.get('read_ok') != words(p['script']): p['state'] = 'script'
        elif long and not long['links'] and not long.get('made') and not marks.get(long['id'], {}).get('filmed'): p['state'] = 'waiting'
        else: p['state'] = 'idea'
        if p.get('toread'): p['w'] = words(p['script'])
        p['late'] = p['state'] not in ('posted', 'skipped') and p['date'] < today
        p['face'] = p.get('face', 'film' in p or 'of' in p)
    music, songs = load(HERE / 'music.json', {}), load(HERE / 'songs.json', {})
    for p in out.values():
        if p['state'] not in ('posted', 'skipped'): p['tune'] = tune(p, music, songs)
    every = marks.get('all', {})
    return {'talk': every.get('talk', []), 'seen': None if every.get('unread') else every.get('read'), 'today': today, 'live': LIVE, 'home': HOME, 'posts': sorted(out.values(), key=lambda p: (p['date'], p['id'])), 'readings': numbers, 'insights': insights(out, numbers), 'platforms': list(PLATFORMS), 'connected': on, 'ends': {'instagram': ends}, 'web': web, 'answers': to_answer(answer), 'music': music, 'docs': load(HERE / 'docs.json', []), 'jobs': load(HERE / 'jobs.json', []), 'songs': songs}


PARTS = [(5, 'Early morning', '5 to 8 am'), (8, 'Morning', '8 to 11 am'), (11, 'Midday', '11 am to 2 pm'), (14, 'Afternoon', '2 to 5 pm'), (17, 'Evening', '5 to 9 pm'), (21, 'Late night', '9 pm to 5 am')]
ENOUGH = 5  # posts at one time before it says anything about that time


def insights(posts, readings, now=None):
    """What the numbers say about when to post. Each platform is measured against its own middle post, because 60 views is slow on Instagram and huge on TikTok. Trial reels are left out, because only strangers see them."""
    now = now or datetime.now().timestamp(); last = {r['platform']: r['posts'] for r in readings}
    air = [{'id': i, 'platform': x, 'up': m['up'], 'views': m.get('views')} for i, p in posts.items() if p.get('slot') != 'trial' for x in p.get('links', {}) if (m := last.get(x, {}).get(i)) and 'up' in m]
    old = [a for a in air if now - a['up'] >= 86400 and a['views'] is not None]; usual = {x: median([a['views'] for a in old if a['platform'] == x]) for x in {a['platform'] for a in old}}
    names = {'ai': 'AI videos', 'camera': 'You explaining', 'carousel': 'Carousels', 'misc': 'Misc'}
    def part(a): h = datetime.fromtimestamp(a['up'], PACIFIC).hour; return next(n for s, n, _ in reversed(PARTS) if h >= s) if h >= 5 else 'Late night'
    looks = {'time': (part, [n for _, n, _ in PARTS]), 'day': (lambda a: f"{datetime.fromtimestamp(a['up'], PACIFIC):%A}", 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()), 'kind': (lambda a: names[posts[a['id']]['slot']], list(names.values()))}
    by, said = {}, []
    for k, (of, order) in looks.items():
        groups = {}
        for a in old: groups.setdefault(of(a), []).append(a)
        by[k] = [{'name': n, 'posts': len({a['id'] for a in groups[n]}), 'usual': round(100 * mean(a['views'] / max(usual[a['platform']], 1) for a in groups[n]))} for n in order if n in groups]
        known = [g for g in by[k] if g['posts'] >= ENOUGH]
        if len(known) > 1:
            top, low = max(known, key=lambda g: g['usual']), min(known, key=lambda g: g['usual'])
            if top['usual'] >= 1.3 * max(low['usual'], 1):
                what = {'time': 'Posts from the ' + top['name'].lower() if top['name'] != 'Midday' else 'Midday posts', 'day': f"{top['name']} posts", 'kind': top['name']}[k]
                said.append(f"{what} do best so far: {top['usual']}% of usual, from {top['posts']} posts. {low['name']} is the slowest, at {low['usual']}%.")
    if not said: said = [f"Too early to say. It takes {ENOUGH} posts at two different times before this picks a winner, and {len({a['id'] for a in old})} have been up for a day so far."]
    return {'usual': usual, 'by': by, 'findings': said, 'airings': sorted(air, key=lambda a: a['up'])}


def tell():
    """The same thing in words, for Claude: `python3 dashboard.py insights`."""
    d = build(); I = d['insights']; title = {p['id']: p['title'] for p in d['posts']}; print('\n'.join(I['findings']))
    print('\nThe middle post on each platform:', ', '.join(f'{x} {v:g} views' for x, v in I['usual'].items()) or 'nothing yet')
    for k, rows in I['by'].items(): print(f'\nBy {k}, where 100 is usual:'); [print(f"  {g['name']}: {g['usual']} ({g['posts']} posts)") for g in rows]
    print('\nWhen each one went up, in Seattle:'); [print(f"  {datetime.fromtimestamp(a['up'], PACIFIC):%a %b %-d, %-I:%M %p}  {a['platform']:<9} {a['views'] if a['views'] is not None else '-':>6}  {title[a['id']]}") for a in I['airings']]


def find(i):
    p = next((p for p in build()['posts'] if p['id'] == i), None)
    if not p: raise Wrong(f'No post has the id {i!r}. Ids look like 2026-12-25-1: the day, then its place in the day.')
    return p


def news(marks):
    """What he did that Claude hasn't read yet."""
    return [{'id': i, **n} for i, m in marks.items() for n in m.get('unread', [])]


def seen(marks, new):
    """Only what was in that answer. Something he sent a second later still counts as unread."""
    for i in {n['id'] for n in new}:
        m = marks[i]; m['unread'] = [n for n in m.get('unread', []) if {'id': i, **n} not in new]; m['read'] = time.time()


def reply(i, text, rewrote=False):
    """Claude's answer. It goes in the private store, because this repository is public."""
    if i != 'all': find(i)
    if not str(text).strip(): raise Wrong('Say something.')
    def edit(marks):
        m = marks.setdefault(i, {}); m['talk'] = [*m.get('talk', []), {'who': 'claude', 'at': datetime.now().astimezone().isoformat(timespec='minutes'), 'text': str(text).strip()[:2000]}][-40:]
        if rewrote and 'script' in m: m['before'] = m.pop('script')  # kept, in case he wants his own words back
    keep('marks', dict, edit)


def fits(i, files):
    """The size every platform takes without cutting it: slides 1080 by 1350, short videos 1080 by 1920, and a sideways film only in the misc slot (D272)."""
    if not files: raise Wrong(f'{i} has nothing to look at yet. Make it first.')
    ok = {'3': [(1080, 1350)], '4': [(1080, 1920), (1920, 1080), (1600, 900), (1080, 1350)]}.get(i[-1], [(1080, 1920)])
    for f in files:
        got = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip().strip(',').split(',')
        got = tuple(int(n) for n in got if n.isdigit())
        if got not in ok: raise Wrong(f"{f.name} is {' by '.join(map(str, got)) or 'not a picture or a video'}, and {i} has to be {' or '.join(f'{w} by {h}' for w, h in ok)}. Draw it again at that size.")


def mark(i, what, v=None, text=''):
    """What Angad clicks. An approval has to name the version he was looking at."""
    p = {} if (i, what) == ('all', 'ask') else find(i); at = datetime.now().astimezone().isoformat(timespec='minutes')
    if what in ('approve', 'change') and p['state'] not in ('review', 'changes', 'approved'): raise Wrong("There is nothing to approve yet. This one isn't made, or it's already up.")
    if what in ('approve', 'change') and v != p['v']: raise Wrong('This post changed while you were looking. Reload the page and look again.')
    if what == 'read' and (p['state'] != 'script' or v != p['w']): raise Wrong('This script changed while you were reading. Reload the page and look again.')
    if what == 'script' and (p['links'] or not p.get('script')): raise Wrong('This one has no script to change, or it is already up.')
    text = str(text).replace('\r\n', '\n').strip()
    if what in ('change', 'ask') and not text: raise Wrong('Write something first.')
    if what == 'script' and not text: raise Wrong('The script is empty. Write something, or cancel to keep the old one.')
    if len(text) > (15_000 if what == 'script' else 2000): raise Wrong('That is too long to save.')
    def edit(marks):
        m = marks.setdefault(i, {})
        if what == 'approve': m['ok'] = {'v': v, 'at': at}; m.pop('note', None)
        elif what == 'change': m['note'] = {'v': v, 'at': at, 'text': text}; m.pop('ok', None)
        elif what == 'ask': pass
        elif what == 'undo': m.pop('ok', None); m.pop('note', None)
        elif what == 'script': m['script'] = {'at': at, 'text': text}
        elif what == 'unscript': m.pop('script', None)
        elif what == 'read': m['read_ok'] = v
        elif what == 'unread': m.pop('read_ok', None)
        elif what == 'filmed': m['filmed'] = at
        elif what == 'unfilmed': m.pop('filmed', None)
        else: raise Wrong('The page asked for something this dashboard does not do.')
        said = text if what in ('change', 'ask') else ''; m['at'] = time.time(); m['unread'] = [*m.get('unread', []), {'did': what, 'text': said, 'at': m['at']}][-40:]
        if said: m['talk'] = [*m.get('talk', []), {'who': 'you', 'at': at, 'text': said}][-40:]
    keep('marks', dict, edit)


def change(i, edit):
    """What Claude records, in git."""
    p = find(i); done = load(POSTS, {}); entry = done.setdefault(i, {}); edit(entry)
    if entry.get('links'): entry.setdefault('title', p['title'])  # keep the words it went up with, even if the calendar changes
    save(POSTS, done)


def allowed(i):
    p = find(i)
    if p['state'] not in ('approved', 'posted'): raise Wrong(f"Don't post it. {p['title']}: " + {'review': "Angad hasn't approved it yet.", 'changes': f"he asked for a change: {p.get('note')}"}.get(p['state'], "it isn't made yet."))
    return p


def voice(i):
    """The words to record, once he has said yes to them. One take, because the credits run out (2026-12-27)."""
    p = find(i)
    if p.get('slot') != 'ai' or not (p.get('script') or p.get('voice')): raise Wrong(f'{i} has no words for a voice.')
    if p['state'] == 'script': raise Wrong(f"Don't record it. {p['title']}: Angad hasn't approved the script yet.")
    return p.get('script') or p['voice']


def posted(i, platform, link, himself=''):
    if platform not in PLATFORMS: raise Wrong(f'Platforms are {", ".join(PLATFORMS)}.')
    if not re.match(r'https://(www\.)?' + re.escape(PLATFORMS[platform]) + '/', link): raise Wrong(f'That is not a {platform} link.')
    if himself != 'himself': allowed(i)
    change(i, lambda e: e.setdefault('links', {}).__setitem__(platform, link))


def read(platform, reading, at=None):
    """Check a reading and save it. Returns notes about anything odd."""
    whole = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0; notes = []
    if platform not in PLATFORMS: raise Wrong(f'Platforms are {", ".join(PLATFORMS)}.')
    if not isinstance(reading, dict) or set(reading) - {'followers', 'posts'}: raise Wrong('A reading has "followers" and "posts", nothing else.')
    if 'followers' in reading and not whole(reading['followers']): raise Wrong('Followers must be a whole number.')
    links = {i: p.get('links', {}) for i, p in load(POSTS, {}).items()}; readings = kept('numbers', list)
    last = next((r for r in reversed(readings) if r['platform'] == platform), {'posts': {}})
    for i, m in reading.get('posts', {}).items():
        if platform not in links.get(i, {}): raise Wrong(f"{i} has no {platform} link yet, so it can't have {platform} numbers.")
        bad = [k for k, v in m.items() if k not in METRICS or not whole(v)]
        if bad: raise Wrong(f'{i}: check {", ".join(bad)}. Numbers are whole, and one of {", ".join(METRICS)}.')
        before = last['posts'].get(i, {}).get('views', 0)
        if m.get('views', before) < before: notes.append(f'{i} went from {before} views to {m["views"]}. Platforms do correct counts, but look again.')
    missing = [i for i, l in links.items() if platform in l and i not in reading.get('posts', {})]
    if missing: notes.append(f'{platform} gave no numbers for {", ".join(missing)}.')
    new = {'at': at or datetime.now().astimezone().isoformat(timespec='minutes'), 'platform': platform, 'followers': None, 'posts': {}, **reading}
    keep('numbers', list, lambda old: old.__setitem__(slice(None), thin([*old, new]))); return notes


def web_read(new, at=None):
    """Check a reading of the websites and save it. New days join the old ones, because Vercel forgets a day after a month and this doesn't."""
    whole = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0
    pair = lambda v: isinstance(v, list) and len(v) == 2 and all(map(whole, v))
    if not isinstance(new, dict) or not new or set(new) - {'sites', 'people', 'facts', 'stores', 'growth', 'ads'}: raise Wrong('A website reading has "sites", "people", "facts", "stores", "growth" and "ads", nothing else.')
    for s, x in new.get('sites', {}).items():
        if s not in pull.SITES or not (whole(x.get('visitors')) and whole(x.get('pageviews')) and re.fullmatch(r'\d{4}-\d\d-\d\d', x.get('since', ''))): raise Wrong(f'{s}: check the name, the first day and the totals.')
        if not all(re.fullmatch(r'\d{4}-\d\d-\d\d', d) and pair(v) for d, v in x.get('days', {}).items()): raise Wrong(f'{s}: a day is [visitors, page views].')
        if not all(isinstance(r, list) and len(r) == 3 and isinstance(r[0], str) and pair(r[1:]) for k in pull.LISTS for r in x.get(k, [])): raise Wrong(f'{s}: a line in a list is [name, visitors, page views].')
    if not all(whole(v) for k in ('people', 'facts') for v in new.get(k, {}).values()): raise Wrong('People and facts are whole numbers.')
    if not all(s in pull.STORES and isinstance(x, dict) and all(re.fullmatch(r'\d{4}-\d\d-\d\d', day) and whole(n) for day, n in x.items()) for s, x in new.get('stores', {}).items()): raise Wrong('A store reading is {"apple": {day: downloads}}, and the same for google.')
    if not all(re.fullmatch(r'\d{4}-\d\d-\d\d', day) and whole(n) for day, n in new.get('growth', {}).items()): raise Wrong('Growth is {day: prices so far}.')
    if not all(re.fullmatch(r'\d{4}-\d\d-\d\d', day) and isinstance(n, list) and len(n) == 4 and all(map(whole, n)) for day, n in new.get('ads', {}).items()): raise Wrong('An ads reading is {day: [times shown, taps, downloads, cents spent]}.')
    at = at or datetime.now().astimezone().isoformat(timespec='minutes')
    def edit(web):
        if new.get('growth'): web['growth'] = dict(sorted({**web.get('growth', {}), **new['growth']}.items()))
        if 'ads' in new: web['ads'] = {'at': at, 'days': dict(sorted({**web.get('ads', {}).get('days', {}), **new['ads']}.items()))}
        for s, x in new.get('stores', {}).items(): web.setdefault('stores', {})[s] = {'at': at, 'days': dict(sorted({**web.get('stores', {}).get(s, {}).get('days', {}), **x}.items()))}
        for s, x in new.get('sites', {}).items():
            old = web.setdefault('sites', {}).get(s, {}); seen = {**{r[0]: at[:10] for r in x.get('countries', []) if len(r[0]) == 2}, **old.get('seen', {})}
            web['sites'][s] = {**old, **x, 'days': dict(sorted({**old.get('days', {}), **x.get('days', {})}.items())), 'seen': seen}; web['at'] = at  # every country so far, with when it was first read
        for k in ('people', 'facts'):
            if new.get(k): web[k] = {**web.get(k, {}), **new[k], 'at': at}
    keep('web', dict, edit)


def answers_read(files, at=None):
    """Save the posts to answer that Claude picked. A file is {"at", "read": how many alerts, "picks": [...]}, and the same link twice is the same post, so nobody is asked to answer it again."""
    at = at or datetime.now().astimezone().isoformat(timespec='minutes'); runs, posts = {}, []
    for f in files.values():
        if not isinstance(f, dict) or not isinstance(f.get('picks'), list) or not isinstance(f.get('read'), int): raise Wrong('A day of posts to answer has "at", "read" and "picks".')
        try: when = datetime.fromisoformat(f['at']).astimezone(PACIFIC)
        except (KeyError, TypeError, ValueError): raise Wrong('A day of posts to answer needs the time it was made.') from None
        runs[when.date().isoformat()] = {'at': when.isoformat(timespec='minutes'), 'read': f['read']}
        for n, p in enumerate(f['picks']):
            if not isinstance(p, dict) or not all(isinstance(p.get(k), str) and p[k].strip() for k in ('site', 'link', 'title', 'draft')): raise Wrong('A post to answer needs a site, a link, a title and a draft.')
            u = urlsplit(p['link']); host = u.hostname or ''; home = SITES.get(p['site'])
            if not home: raise Wrong(f"{p['site']!r} isn't a site this page knows.")
            if u.scheme != 'https' or not (host == home or host.endswith('.' + home)): raise Wrong(f"That link doesn't go to {home}.")  # what people wrote online ends up in these files, so a link only ever opens the site it names
            day = p.get('date')
            if day is not None and not re.fullmatch(r'\d{4}-\d\d-\d\d', str(day)): raise Wrong('The day of a post looks like 2026-12-30, or is null.')
            i = hashlib.sha256(f'{host}{u.path}'.rstrip('/').lower().encode()).hexdigest()[:12]
            posts.append((i, {'site': p['site'], 'idea': p.get('idea') is True, 'app': p['app'] if p.get('app') in ('yes', 'no') else 'unknown', 'link': p['link'], 'date': day, 'found': when.date().isoformat(), 'rank': n, **{k: str(p.get(k) or '').strip()[:most] for k, most in (('place', 80), ('title', 300), ('topic', 60), ('gist', 400), ('draft', 4000), ('check', 400))}}))
    def edit(a):
        a['at'] = at; a['files'] = [*a.get('files', []), *files][-90:]; have = a.setdefault('posts', {})
        for i, p in posts:
            old = have.get(i, {}); have[i] = {**p, **{k: old[k] for k in ('found', 'did', 'did_at') if k in old}}  # a better draft never undoes what he did
            if old and old['draft'] != p['draft']: have[i]['updated'] = p['found']
            elif 'updated' in old: have[i]['updated'] = old['updated']
        a['runs'] = dict(sorted({**a.get('runs', {}), **runs}.items())[-60:])
        gone = (datetime.fromisoformat(at).date() - timedelta(60)).isoformat(); a['posts'] = {i: p for i, p in a.get('posts', {}).items() if p['found'] >= gone}
    keep('answers', dict, edit)


def answered(i, did):
    """What he did with a post he could answer. He writes every reply himself: nothing here can post."""
    if did not in ('replied', 'skipped', 'undo'): raise Wrong('The page asked for something this dashboard does not do.')
    def edit(a):
        p = a.get('posts', {}).get(i)
        if not p: raise Wrong("That post isn't on the list any more. Reload the page.")
        if did == 'undo': p.pop('did', None); p.pop('did_at', None)
        else: p['did'] = did; p['did_at'] = datetime.now().astimezone().isoformat(timespec='minutes')
    keep('answers', dict, edit)


def to_answer(a):
    """The best of the newest day first. What he did stays with the post."""
    posts = sorted(({'id': i, **p} for i, p in a.get('posts', {}).items()), key=lambda p: p['rank']); posts.sort(key=lambda p: p['found'], reverse=True)
    return {'at': a.get('at'), 'runs': a.get('runs', {}), 'posts': posts}


def thin(readings, now=None):
    """One reading a day for each platform, and one a week once they're over two weeks old, so the page stays quick."""
    now = now or datetime.now().astimezone(); out = {}
    for r in sorted(readings, key=lambda r: datetime.fromisoformat(r['at'])):
        at = datetime.fromisoformat(r['at']); d = at.astimezone(PACIFIC); out[r['platform'], d.date() if (now - at).days < 14 else d.isocalendar()[:2]] = r
    return sorted(out.values(), key=lambda r: datetime.fromisoformat(r['at']))


def pull_all(hours=0, only=None):
    """Ask each connected platform for its numbers. With hours, skip one that was read more recently than that. Returns {platform: message}."""
    said = {}; numbers = kept('numbers', list); web = kept('web', dict); read_at = web.get('facts', {}).get('at')
    if not only and not (hours and read_at and (datetime.now().astimezone() - datetime.fromisoformat(read_at)).total_seconds() < hours * 3600):
        for k, get in (('facts', pull.facts), ('growth', lambda: pull.growth(web.get('growth', ())))):
            try: web_read({k: get()})
            except (pull.Failed, Wrong) as e: said[k] = str(e)
    if pull.PASS and not only:
        a = kept('answers', dict)
        if not (hours and a.get('at') and (datetime.now().astimezone() - datetime.fromisoformat(a['at'])).total_seconds() < 3600):  # asked for more often than the numbers, because a post is worth answering the day it goes up
            try: answers_read(pull.answers(a.get('files', ()))); said['answers'] = 'ok'
            except (pull.Failed, Wrong) as e: said['answers'] = str(e)
    for platform, on in pull.connected().items():
        alone = platform in ('website', 'ads', *pull.STORES); web = kept('web', dict) if alone else {}; store = web.get('ads', {}) if platform == 'ads' else web.get('stores', {}).get(platform, {})
        last = ({'at': at} if (at := web.get('at') if platform == 'website' else store.get('at')) else None) if alone else next((r for r in reversed(numbers) if r['platform'] == platform), None)
        if not on or (only and platform != only) or (hours and last and (datetime.now().astimezone() - datetime.fromisoformat(last['at'])).total_seconds() < hours * 3600): continue
        links = {i: p['links'][platform] for i, p in load(POSTS, {}).items() if platform in p.get('links', {})}
        try:
            if platform == 'website': web_read({'sites': pull.website()}); said[platform] = 'ok'; continue
            if platform == 'ads': web_read({'ads': pull.ads()}); said[platform] = 'ok'; continue
            if platform in pull.STORES: web_read({'stores': {platform: pull.google() if platform == 'google' else pull.apple(have=store.get('days', ()))}}); said[platform] = 'ok'; continue
            notes = read(platform, pull.PULL[platform](links))
            if platform == 'facebook' and (ends := pull.facebook_ends(pull.recall(platform)['token'])) and ends < datetime.now().timestamp() + 7 * 86400: notes.append(f"Facebook's key stops working on {datetime.fromtimestamp(ends, PACIFIC):%B %-d}. Connect it again with a new one.")
            if platform == 'instagram' and (ends := pull.instagram_ends()) and ends < datetime.now().timestamp() + 14 * 86400: notes.append(f"Instagram's key hasn't renewed and stops working on {datetime.fromtimestamp(ends, PACIFIC):%B %-d}. Connect it again with a new one.")
            said[platform] = ' '.join(notes) or 'ok'
        except (pull.Failed, Wrong) as e: said[platform] = str(e)
    return said


def keep_fresh(stop=threading.Event()):
    while True:
        try: pull_all(hours=6)
        except Exception as e: print('Could not refresh the numbers:', e, flush=True)
        if stop.wait(3600): return


class Server(ThreadingHTTPServer):
    request_queue_size = 64  # a page of cards asks for many pictures at once


class Page(BaseHTTPRequestHandler):
    def mine(self):
        """Only the dashboard's own page may talk to the server: a website open in another tab can't fake the Host or the header. On the live
        site Vercel has already asked who it is."""
        return self.headers.get('Host') in HOSTS

    def give(self, body, kind='application/json', status=200, cache='no-store', extra=()):
        self.send_response(status); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', cache)
        self.send_header('X-Content-Type-Options', 'nosniff'); self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        for k, v in extra: self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD': self.wfile.write(body)

    def answer(self, value, status=200): self.give(json.dumps(value, ensure_ascii=False).encode(), status=status)

    def film(self, path):
        """A video, in pieces when the player asks for a range, so it can jump around."""
        size = path.stat().st_size; m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', '')); a, b, status = 0, size - 1, 200
        if m and (m[1] or m[2]):
            a, b, status = (int(m[1]), min(int(m[2] or size - 1), size - 1), 206) if m[1] else (max(0, size - int(m[2])), size - 1, 206)
            if a > b: return self.give(b'', 'video/mp4', 416, extra=[('Content-Range', f'bytes */{size}')])
        self.send_response(status); self.send_header('Content-Type', 'video/mp4'); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Length', str(b - a + 1))
        if status == 206: self.send_header('Content-Range', f'bytes {a}-{b}/{size}')
        self.end_headers()
        with path.open('rb') as f:
            f.seek(a); left = b - a + 1
            while left > 0 and (part := f.read(min(left, 1 << 18))): self.wfile.write(part); left -= len(part)

    def do_GET(self):
        pull.PASS = self.headers.get('x-vercel-oidc-token') or pull.PASS
        if not self.mine(): return self.give(b'', status=403)
        url = urlsplit(self.path); path = unquote(url.path)
        try:
            if path == '/': return self.give((HERE / 'index.html').read_bytes(), 'text/html; charset=utf-8')
            if path in ('/page.js', '/page.css'): return self.give((HERE / path[1:]).read_bytes(), 'text/javascript; charset=utf-8' if path.endswith('js') else 'text/css; charset=utf-8')
            if m := re.fullmatch(r'/(favicon\.(ico|svg)|apple-touch-icon\.png)', path): return self.give((HERE.parents[1] / 'site' / m[1]).read_bytes(), {'ico': 'image/x-icon', 'svg': 'image/svg+xml'}.get(m[2], 'image/png'), cache='max-age=86400')  # live, vercel.json puts them beside the page
            if path == '/data': return self.answer(build())
            if path.rstrip('/') == '/tiktok/callback':
                q = {k: v[0] for k, v in parse_qs(url.query).items()}
                try: pull.tiktok_back(q, HOME); pull_all(only='tiktok'); where = '/#/results'
                except pull.Failed as e: print('TikTok:', e, flush=True); where = '/#/results/tiktok-failed'
                return self.give(b'', status=302, extra=[('Location', where)])
            if path == '/news': return self.answer(news(kept('marks', dict)))  # one read, because it is asked often
            if path == '/cron': return self.answer(pull_all(hours=4))  # every six hours, but Vercel's free timers can run up to an hour late
            if LIVE and (m := re.fullmatch(r'/thumbs/([\w-]+)\.jpg', path)):
                body, _ = store.get(f'thumbs/{m[1]}'); return self.give(body, 'image/jpeg', cache='private, max-age=31536000, immutable') if body else self.give(b'Not here', 'text/plain', 404)
            for start, folder, kind in (('/fonts/', FONTS, 'font/ttf'), ('/thumbs/', DATA / 'thumbs', 'image/jpeg'), ('/media/', DATA / 'media', 'video/mp4')):
                if path.startswith(start) and re.fullmatch(r'[\w-]+\.(ttf|jpg|mp4)', path[len(start):]) and (folder / path[len(start):]).exists():
                    f = folder / path[len(start):]; return self.film(f) if kind == 'video/mp4' else self.give(f.read_bytes(), kind, cache='max-age=86400')
            self.give(b'Not here', 'text/plain', 404)
        except (BrokenPipeError, ConnectionResetError): pass  # the player moved on
        except (ValueError, KeyError) as e: self.answer({'error': f'One of the data files is broken: {e}'}, 500)

    do_HEAD = do_GET

    def do_POST(self):
        pull.PASS = self.headers.get('x-vercel-oidc-token') or pull.PASS
        if not self.mine() or self.headers.get('X-Dashboard') != '1': return self.give(b'', status=403)
        try:
            size = int(self.headers.get('Content-Length', 0)); url = urlsplit(self.path)
            if size > (PART if url.path == '/upload' else 2_000_000 if url.path == '/sync' else 90_000): raise Wrong('That is too long.')
            raw = self.rfile.read(size)
            if url.path == '/upload' and LIVE:
                name = parse_qs(url.query).get('name', [''])[0]
                if not re.fullmatch(r'thumbs/[\w-]+', name): raise Wrong('That is not a name for a picture.')
                store.put(name, raw); return self.answer({})
            body = json.loads(raw or b'{}')
            if url.path == '/mark': mark(body['id'], body['what'], body.get('v'), body.get('text', '')); return self.answer(build())
            if url.path == '/answer': answered(body['id'], body['did']); return self.answer(build())
            if url.path == '/pull': said = pull_all(int(body.get('hours', 0))); return self.answer({'said': said, 'data': build()})
            if url.path == '/connect': go = pull.connect(body['platform'], body['keys'], HOME); go or pull_all(only=body['platform']); return self.answer({'go': go, 'data': build()})
            if url.path == '/adkey': return self.answer({'key': pull.ads_key()})  # the public half only
            if url.path == '/disconnect': pull.forget(body['platform']); return self.answer({'data': build()})
            if url.path == '/sync':  # from "dashboard.py live": the files it just sent, and readings done by hand
                if body['files']: keep('files', dict, lambda f: [f.setdefault(k, {}).update(body['files'].get(k, {})) for k in ('thumbs', 'drive')])
                for name, was in body.get('start', {}).items():  # only ever into an empty place, so it can't undo a click
                    if name == 'marks' and was: keep(name, dict, lambda now: now or now.update(was))
                    elif name == 'web' and was: keep(name, dict, lambda now: [now.setdefault(k, v) for k, v in was.items()])  # the page may have read some of these by itself already
                have = kept('numbers', list); add = [r for r in body['numbers'] if r not in have]
                if add: keep('numbers', list, lambda old: old.__setitem__(slice(None), thin([*old, *add])))
                if body.get('web'): web_read(body['web']['new'], body['web']['at'])
                if body.get('answers'): answers_read(body['answers'])
                if body.get('reply'): reply(body['reply']['id'], body['reply']['text'], body['reply'].get('rewrote'))
                new = news(kept('marks', dict)) if body.get('read') else []
                if new: keep('marks', dict, lambda m: seen(m, new))
                return self.answer({'new': new, 'marks': kept('marks', dict), 'numbers': kept('numbers', list), 'files': kept('files', dict), 'answers': kept('answers', dict)})
            self.give(b'', status=404)
        except (Wrong, pull.Failed) as e: self.answer({'error': str(e)}, 400)
        except (ValueError, KeyError, TypeError) as e: self.answer({'error': f'The page sent something odd: {e}'}, 400)

    def log_message(self, *a): pass


def visit(link):
    """The link comes from Vercel's connector (get_access_to_vercel_url) and lasts a day. It stands in for signing in."""
    web = build_opener(HTTPCookieProcessor(CookieJar())); u = urlsplit(link); home = f'https://{u.netloc}'
    def go(path, data=None, kind='application/json'):
        try:
            with web.open(Request(path if path.startswith('https:') else home + path, data=data, headers={'X-Dashboard': '1', 'Content-Type': kind, 'User-Agent': 'RemitBridge dashboard'}), timeout=60) as r: return r.read()
        except HTTPError as e: raise Wrong(f'The live dashboard said no ({e.code}). {e.read().decode(errors="replace")[:200]}') from None
    go(link); return go


DID = {'approve': 'approved', 'undo': 'took back his OK for', 'change': 'wants a change to', 'ask': 'wrote about', 'filmed': 'filmed', 'unfilmed': "hasn't filmed", 'script': 'rewrote the script of', 'unscript': "put Claude's script back for", 'read': 'approved the script of', 'unread': 'took back his OK for the script of'}
def told(new, title=lambda i: ''): return '\n'.join(f"He {DID[n['did']]} {n['id']} {title(n['id'])}".rstrip() + (f": {n['text']}" if n['text'] else '') for n in new)


def watch(link, every=600):
    """Storage is only free up to so many reads a month, so it looks every ten minutes."""
    go, missed = visit(link), 0
    while True:
        try: new, missed = json.loads(go('/news')), 0
        except OSError:  # this Mac went to sleep or lost its connection
            missed += 1; new = []
            if missed > 12: raise Wrong('No connection to the live dashboard for two hours.') from None
        if new: return print(told(new))
        time.sleep(every)


def live(link):
    """Send new pictures, links and readings up, and bring his clicks down. Never a video: he watches those in Drive, or where they're posted."""
    go = visit(link); sync = lambda sent, **more: json.loads(go('/sync', json.dumps({'files': sent, 'numbers': kept('numbers', list), **more}).encode()))
    there = sync({}, start={'marks': kept('marks', dict), 'web': kept('web', dict)})['files']  # a new database gets what this Mac last had
    real = {i for i, p in load(POSTS, {}).items() if p.get('links') or p.get('made')} | {f"blog-{p['blog']}" for p in load(CALENDAR, []) if p.get('blog')}  # the blog's own pictures too, for the calendar
    new = [f for f in sorted((DATA / 'thumbs').glob('*.jpg')) if f.stem.partition('_')[0] in real and there.get('thumbs', {}).get(f.stem, {}).get('v') != int(f.stat().st_mtime)]
    def send(f): raw = f.read_bytes(); v = int(f.stat().st_mtime); go('/upload?' + urlencode({'name': f'thumbs/{f.stem}'}), raw, 'image/jpeg'); return f.stem, {'v': v, 'size': len(raw)}
    for n in range(0, len(new), 40):  # saved every 40, so a dropped connection never starts over
        with ThreadPoolExecutor(4) as pool: sync({'thumbs': dict(pool.map(send, new[n:n + 40]))})
        print(f'Sent {min(n + 40, len(new))} of {len(new)} pictures', flush=True)
    got = sync({'drive': load(DATA / 'drive.json', {})}, read=True)
    for name in ('marks', 'numbers'): save(DATA / f'{name}.json', got[name])
    posts = build()['posts']; print(told(got.get('new', []), {p['id']: p['title'] for p in posts}.get) or 'Nothing new from him'); say = lambda what, state, more=lambda p: '': print(f'{what}:', ', '.join(f"{p['id']} {p['title']}{more(p)}" for p in posts if p['state'] == state) or 'none')
    say('Approved', 'approved'); say('Waiting for his OK', 'review'); say('Scripts waiting for his OK', 'script'); say('He wants a change', 'changes', lambda p: f" ({p['note']})"); say('He filmed', 'editing'); print('His own words in the script:', ', '.join(p['id'] for p in posts if p.get('edited')) or 'none')
    print('He answered:', ', '.join(p['link'] for p in to_answer(got.get('answers', {}))['posts'] if p.get('did') == 'replied') or 'none')


def serve(show=True):
    url = f'http://127.0.0.1:{PORT}'
    try: server = Server(('127.0.0.1', PORT), Page)  # this Mac only
    except OSError:
        print(f'It is already open at {url}'); show and webbrowser.open(url); return
    print(f'The dashboard is at {url}. Press Control and C to stop it.', flush=True)
    threading.Thread(target=keep_fresh, daemon=True).start()
    if show: threading.Timer(0.3, webbrowser.open, [url]).start()
    try: server.serve_forever()
    except KeyboardInterrupt: print()


if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        if not a or a == ['--quiet']: serve(show=not a)
        elif a[0] == 'live' and len(a) == 2: live(a[1])
        elif a[0] == 'watch' and len(a) == 2: watch(a[1])
        elif a[0] == 'reply' and len(a) in (4, 5): visit(a[1])('/sync', json.dumps({'files': {}, 'numbers': [], 'reply': {'id': a[2], 'text': a[3], 'rewrote': a[4:] == ['rewrote']}}).encode()); print('He can see it under', a[2])
        elif a[0] == 'script' and len(a) == 2: print(find(a[1]).get('script', 'It has no script.'))
        elif a[0] == 'ok' and len(a) == 2: print('Yes. Angad approved', allowed(a[1])['title'])
        elif a[0] == 'voice' and len(a) == 2: print(voice(a[1]))
        elif a[0] == 'made' and len(a) == 2: fits(a[1], sorted((HERE.parent / f'stills/out/{a[1]}').glob('*.jpg')) or [f for f in [DATA / f'media/{a[1]}.mp4'] if f.exists()]); change(a[1], lambda e: e.update({'made': datetime.now().astimezone().isoformat(timespec='seconds')} | ({'count': n} if (n := len(list((HERE.parent / f'stills/out/{a[1]}').glob('*.jpg')))) else {}))); print(f'{a[1]} now waits for his OK')
        elif a[0] == 'posted' and len(a) in (4, 5): posted(*a[1:]); print(f'{a[1]} is up on {a[2]}')
        elif a == ['insights']: tell()
        elif a == ['pull']: print('\n'.join(f'{k}: {v}' for k, v in pull_all().items()) or 'Nothing is connected on this Mac.')
        elif a[0] == 'web' and len(a) == 2: new = json.load(sys.stdin); web_read(new); visit(a[1])('/sync', json.dumps({'files': {}, 'numbers': [], 'web': {'new': new, 'at': datetime.now().astimezone().isoformat(timespec='minutes')}}).encode()); print('The Website tab has it')
        elif a[0] == 'answers' and len(a) == 2: new = json.load(sys.stdin); answers_read({f"by hand {new.get('at')}": new}); visit(a[1])('/sync', json.dumps({'files': {}, 'numbers': [], 'answers': {f"by hand {new['at']}": new}}).encode()); print('Home, To answer has them')
        elif a == ['read', 'website']: web_read(json.load(sys.stdin)); print('Saved')
        elif a[0] == 'read' and len(a) == 2: print('\n'.join(read(a[1], json.load(sys.stdin))) or 'Saved')
        else: raise SystemExit(__doc__)
    except (Wrong, pull.Failed) as e: raise SystemExit(str(e))
