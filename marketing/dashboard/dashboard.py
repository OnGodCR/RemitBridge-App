#!/usr/bin/env python3
"""The posts dashboard. Needs nothing installed.

  python3 marketing/dashboard/dashboard.py                      open it (http://127.0.0.1:8090)
  python3 marketing/dashboard/dashboard.py posted <id> <platform> <link>       a post went up
  python3 marketing/dashboard/dashboard.py stage <id> recorded|ready|skipped   how far along a post is
  python3 marketing/dashboard/dashboard.py read <platform> < reading.json      save numbers read from a platform

A reading is {"followers": 1, "posts": {"<id>": {"views": 4, "likes": 2, "comments": 0}}}. Leave a number out when the platform
doesn't show it: a blank is honest, a made-up 0 isn't. What is planned comes from ../posting-calendar.md, what is up from posts.json
(both in git), and the numbers from data/numbers.json, which stays on this Mac."""
import json, os, re, sys, threading, webbrowser
from datetime import date, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
CALENDAR, POSTS, NUMBERS = HERE.parent / 'posting-calendar.md', HERE / 'posts.json', Path(os.environ.get('DASHBOARD_NUMBERS', HERE / 'data/numbers.json'))
FONTS = HERE.parents[1] / 'site/fonts'
PLATFORMS = {'tiktok': 'www.tiktok.com', 'youtube': 'youtube.com', 'instagram': 'www.instagram.com', 'facebook': 'www.facebook.com'}
METRICS = ('views', 'likes', 'comments', 'shares', 'saves', 'viewers', 'watch_seconds')
STAGES = ('recorded', 'ready', 'skipped')


def load(path, empty):
    return json.loads(path.read_text()) if path.exists() else empty


def calendar():
    """Every planned post as (id, kind, title). The id is the day and the post's place in it, so keep the order of past days."""
    out, day, year = [], None, 2027
    for line in CALENDAR.read_text().splitlines():
        if m := re.fullmatch(r'- \*\*\w+, (\w+ \d+)\*\*', line): day, n = datetime.strptime(f'{m[1]} {year}', '%B %d %Y').date(), 0
        elif day and (m := re.fullmatch(r'  - (Carousel: how to|[^:]+): (.+)', line)): n += 1; out.append((f'{day}-{n}', m[1], m[2]))
    return out


def save(path, value):
    """Write beside the file and swap, so a crash never leaves half a file. The last version is kept as .bak."""
    path.parent.mkdir(parents=True, exist_ok=True); new = path.with_suffix('.new')
    new.write_text(json.dumps(value, ensure_ascii=False, indent=1) + '\n')
    if path.exists() and path.parent.name == 'data': path.with_suffix('.bak').write_text(path.read_text())
    new.replace(path)


def group(kind):
    return 'Blog post, you on camera' if kind.startswith('Blog post') else kind


def targets(kind):
    """Where a post has to be before it counts as up. Pictures don't fit YouTube Shorts."""
    return [p for p in PLATFORMS if not (p == 'youtube' and kind in PICTURES)]


PICTURES = {'Picture', 'Word card', 'Question', 'Price card', 'Checklist', 'Carousel: how to', 'Blog carousel', 'Country carousel'}


def build(today=None):
    today = today or date.today().isoformat(); done = load(POSTS, {}); readings = load(NUMBERS, [])
    planned = {i: {'date': i[:10], 'kind': k, 'title': t} for i, k, t in calendar()}; out = []
    for i in sorted({**planned, **done}, key=lambda i: (done.get(i, {}).get('date') or i[:10], i)):
        p = {**planned.get(i, {}), **done.get(i, {})}; links = p.get('links', {}); need = targets(p['kind'])
        up = [x for x in need if x in links]
        state = 'skipped' if p.get('stage') == 'skipped' else 'up' if len(up) == len(need) else 'late' if p['date'] < today else p.get('stage') or 'todo'
        out.append({'id': i, 'date': p['date'], 'kind': group(p['kind']), 'title': p['title'], 'state': state, 'links': links, 'need': need, 'planned': i in planned,
                    'camera': 'you on camera' in p['kind'].lower()})
    return {'today': today, 'posts': out, 'readings': readings, 'platforms': list(PLATFORMS)}


def known(i):
    ids = {x['id'] for x in build()['posts']}
    if i not in ids: raise SystemExit(f'No post has the id {i!r}. Ids look like 2027-01-01-1 (the day, then its place in the day).')


def change(i, edit):
    known(i); done = load(POSTS, {}); entry = done.setdefault(i, {})
    if 'title' not in entry:  # keep the words it had on the day, even if the calendar changes later
        entry.update(next({'date': d[:10], 'kind': k, 'title': t} for d, k, t in calendar() if d == i))
    edit(entry); save(POSTS, done)


def posted(i, platform, link):
    if platform not in PLATFORMS: raise SystemExit(f'Platforms are {", ".join(PLATFORMS)}.')
    if not re.match(r'https://(www\.)?' + re.escape(PLATFORMS[platform].removeprefix('www.')) + '/', link): raise SystemExit(f'That is not a {platform} link.')
    change(i, lambda e: e.setdefault('links', {}).__setitem__(platform, link)); print(f'{i} is up on {platform}')


def stage(i, name):
    if name not in STAGES: raise SystemExit(f'Stages are {", ".join(STAGES)}. A post is "up" once it has its links.')
    change(i, lambda e: e.__setitem__('stage', name)); print(f'{i}: {name}')


def read(platform, reading, at=None):
    if platform not in PLATFORMS: raise SystemExit(f'Platforms are {", ".join(PLATFORMS)}.')
    whole = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0
    if set(reading) - {'followers', 'posts'}: raise SystemExit('A reading has "followers" and "posts", nothing else.')
    if 'followers' in reading and not whole(reading['followers']): raise SystemExit('Followers must be a whole number.')
    links = {x['id']: x['links'] for x in build()['posts']}; readings = load(NUMBERS, [])
    last = next((r for r in reversed(readings) if r['platform'] == platform), {'posts': {}})
    for i, m in reading.get('posts', {}).items():
        if platform not in links.get(i, {}): raise SystemExit(f'{i} has no {platform} link yet, so it can\'t have {platform} numbers.')
        bad = [k for k, v in m.items() if k not in METRICS or not whole(v)]
        if bad: raise SystemExit(f'{i}: check {", ".join(bad)}. Numbers are whole, and one of {", ".join(METRICS)}.')
        before = last['posts'].get(i, {}).get('views', 0)
        if m.get('views', before) < before: print(f'Note: {i} went from {before} views to {m["views"]}. Platforms do correct counts, but look again.')
    missing = [i for i, l in links.items() if platform in l and i not in reading.get('posts', {})]
    if missing: print(f'Not in this reading: {", ".join(missing)}')
    readings.append({'at': at or datetime.now().astimezone().isoformat(timespec='minutes'), 'platform': platform, **reading})
    save(NUMBERS, sorted(readings, key=lambda r: datetime.fromisoformat(r['at']))); print(f'Saved {len(reading.get("posts", {}))} posts from {platform}')


class Page(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/': body, kind = (HERE / 'index.html').read_bytes(), 'text/html; charset=utf-8'
        elif path == '/data':
            try: body, kind = json.dumps(build()).encode(), 'application/json'
            except (ValueError, KeyError) as e: return self.send_error(500, f'A data file is broken: {e}')
        elif re.fullmatch(r'/fonts/PlusJakartaSans_\w+\.ttf', path) and (FONTS / path[7:]).exists(): body, kind = (FONTS / path[7:]).read_bytes(), 'font/ttf'
        else: return self.send_error(404)
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'max-age=86400' if kind == 'font/ttf' else 'no-store'); self.end_headers(); self.wfile.write(body)

    def log_message(self, *a): pass


def serve(show=True):
    port = int(os.environ.get('PORT', 8090)); url = f'http://127.0.0.1:{port}'
    try: server = ThreadingHTTPServer(('127.0.0.1', port), Page)  # this Mac only
    except OSError:
        print(f'It is already open at {url}'); show and webbrowser.open(url); return
    print(f'The dashboard is at {url}. Press Control and C to stop it.', flush=True)
    if show: threading.Timer(0.3, webbrowser.open, [url]).start()
    try: server.serve_forever()
    except KeyboardInterrupt: print()


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a == ['--quiet']: serve(show=not a)
    elif a[0] == 'posted' and len(a) == 4: posted(*a[1:])
    elif a[0] == 'stage' and len(a) == 3: stage(*a[1:])
    elif a[0] == 'read' and len(a) == 2: read(a[1], json.load(sys.stdin))
    else: raise SystemExit(__doc__)
