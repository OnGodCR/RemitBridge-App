#!/usr/bin/env python3
"""The posts dashboard: every post, its script, its links and its numbers. Needs nothing installed.

  python3 marketing/dashboard/dashboard.py                      open it (http://127.0.0.1:8090)
  python3 marketing/dashboard/dashboard.py posted <id> <platform> <link>       a post went up
  python3 marketing/dashboard/dashboard.py stage <id> filmed|ready|skipped|none   how far along a post is
  python3 marketing/dashboard/dashboard.py pull                 get the numbers from every connected platform
  python3 marketing/dashboard/dashboard.py read <platform> < reading.json      save numbers that were read by hand

What is planned comes from ../calendar/calendar.json, and what is made or up from posts.json (both in git). Numbers, videos and
thumbnails are in data/, which stays on this Mac. A reading is {"followers": 1, "posts": {"<id>": {"views": 4, "likes": 2}}}. Leave a
number out when the platform doesn't show it: a blank is honest, a made-up 0 isn't."""
import json, os, re, sys, threading, webbrowser
from datetime import date, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pull

HERE = Path(__file__).resolve().parent
DATA = Path(os.environ.get('DASHBOARD_DATA', HERE / 'data'))  # a test points this somewhere else
CALENDAR, POSTS, NUMBERS = HERE.parent / 'calendar/calendar.json', Path(os.environ.get('DASHBOARD_POSTS', HERE / 'posts.json')), DATA / 'numbers.json'
FONTS, PORT, LOCK = HERE.parents[1] / 'site/fonts', int(os.environ.get('PORT', 8090)), threading.RLock()
PLATFORMS = {'tiktok': 'tiktok.com', 'youtube': 'youtube.com', 'instagram': 'instagram.com', 'facebook': 'facebook.com'}
METRICS = ('views', 'likes', 'comments', 'shares', 'saves', 'reach', 'viewers', 'watch_seconds')
STAGES = ('filmed', 'ready', 'skipped')
COVERS = {'What would you do?': 'wwyd', 'Word of the week': 'word', 'Guess': 'guess', 'True or false': 'truefalse', 'Spot the scam': 'scam', 'Things parents say': 'parents', 'Carousel: how to': 'howto', 'Word card': 'word',
          'Blog carousel': 'word', 'Checklist': 'checklist', 'Country carousel': 'country', 'One number': 'number', 'Side by side': 'sidebyside', 'Long video': 'long', 'Clip': 'clip', 'Ask Remmy': 'remmy', 'In the app': 'app', 'Behind the paper': 'clip'}


class Wrong(Exception):
    """Something the person can fix. The message says how."""


def load(path, empty):
    return json.loads(path.read_text()) if path.exists() else empty


def save(path, value):
    """Write beside the file and swap, so a crash never leaves half a file. The last numbers are kept as .bak."""
    path.parent.mkdir(parents=True, exist_ok=True); new = path.with_suffix('.new')
    new.write_text(json.dumps(value, ensure_ascii=False, indent=1) + '\n')
    if path == NUMBERS and path.exists(): path.with_suffix('.bak').write_text(path.read_text())
    new.replace(path)


def targets(p):
    """Where a post has to be before it counts as up everywhere. YouTube Shorts takes no pictures, and TikTok on a computer takes only videos."""
    return ['instagram', 'facebook'] if p['slot'] == 'carousel' else list(PLATFORMS)


def picture(i, p):
    for name in (i, f"blog-{p.get('blog')}"):
        f = DATA / f'thumbs/{name}.jpg'
        if f.exists(): return f'/thumbs/{name}.jpg?{int(f.stat().st_mtime)}', False  # the time, so a new thumbnail shows up at once
    return f"/covers/{COVERS.get(p['series'], 'explain')}.jpg", True  # True: the page writes the title on it


def build(today=None):
    today = today or date.today().isoformat(); done = load(POSTS, {}); planned = {p['id']: p for p in load(CALENDAR, [])}; out = {}
    for i in {**planned, **done}:
        p = {**planned.get(i, {}), **done.get(i, {}), 'id': i}; p['links'] = p.get('links', {}); p['need'] = targets(p)
        p['video'] = (DATA / f'media/{i}.mp4').exists(); p['picture'], p['drawn'] = picture(i, p); out[i] = p
    for p in out.values():
        stage = p.pop('stage', None); long = out.get(p.get('of'))
        if stage == 'skipped': p['state'] = 'skipped'
        elif p['links']: p['state'] = 'posted'
        elif 'film' in p and stage not in ('filmed', 'ready'): p['state'] = 'needs'
        elif stage == 'ready': p['state'] = 'ready'
        elif stage == 'filmed': p['state'] = 'editing'
        elif long and not long['links'] and done.get(long['id'], {}).get('stage') not in ('filmed', 'ready'): p['state'] = 'waiting'
        else: p['state'] = 'making'
        p['late'] = p['state'] not in ('posted', 'skipped') and p['date'] < today
        p['face'] = p.get('face', 'film' in p or 'of' in p)
    return {'today': today, 'posts': sorted(out.values(), key=lambda p: (p['date'], p['id'])), 'readings': load(NUMBERS, []), 'platforms': list(PLATFORMS), 'connected': pull.connected()}


def change(i, edit):
    with LOCK:
        done = load(POSTS, {}); plan = next((p for p in load(CALENDAR, []) if p['id'] == i), None)
        if not plan and i not in done: raise Wrong(f'No post has the id {i!r}. Ids look like 2027-01-01-1: the day, then its place in the day.')
        entry = done.setdefault(i, {}); edit(entry)
        if entry.get('links') and 'title' not in entry: entry['title'] = plan['title']  # keep the words it went up with, even if the calendar changes
        if not entry: del done[i]
        save(POSTS, done)


def posted(i, platform, link):
    if platform not in PLATFORMS: raise Wrong(f'Platforms are {", ".join(PLATFORMS)}.')
    if not re.match(r'https://(www\.)?' + re.escape(PLATFORMS[platform]) + '/', link): raise Wrong(f'That is not a {platform} link.')
    change(i, lambda e: e.setdefault('links', {}).__setitem__(platform, link))


def stage(i, name):
    if name not in (*STAGES, 'none'): raise Wrong(f'Stages are {", ".join(STAGES)}, or none to undo.')
    change(i, lambda e: e.pop('stage', None) if name == 'none' else e.__setitem__('stage', name))


def read(platform, reading, at=None):
    """Check a reading and save it. Returns notes about anything odd."""
    whole = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0; notes = []
    if platform not in PLATFORMS: raise Wrong(f'Platforms are {", ".join(PLATFORMS)}.')
    if not isinstance(reading, dict) or set(reading) - {'followers', 'posts'}: raise Wrong('A reading has "followers" and "posts", nothing else.')
    if 'followers' in reading and not whole(reading['followers']): raise Wrong('Followers must be a whole number.')
    with LOCK:
        links = {i: p.get('links', {}) for i, p in load(POSTS, {}).items()}; readings = load(NUMBERS, [])
        last = next((r for r in reversed(readings) if r['platform'] == platform), {'posts': {}})
        for i, m in reading.get('posts', {}).items():
            if platform not in links.get(i, {}): raise Wrong(f"{i} has no {platform} link yet, so it can't have {platform} numbers.")
            bad = [k for k, v in m.items() if k not in METRICS or not whole(v)]
            if bad: raise Wrong(f'{i}: check {", ".join(bad)}. Numbers are whole, and one of {", ".join(METRICS)}.')
            before = last['posts'].get(i, {}).get('views', 0)
            if m.get('views', before) < before: notes.append(f'{i} went from {before} views to {m["views"]}. Platforms do correct counts, but look again.')
        missing = [i for i, l in links.items() if platform in l and i not in reading.get('posts', {})]
        if missing: notes.append(f'{platform} gave no numbers for {", ".join(missing)}.')
        readings.append({'at': at or datetime.now().astimezone().isoformat(timespec='minutes'), 'platform': platform, 'followers': None, 'posts': {}, **reading})
        save(NUMBERS, sorted(readings, key=lambda r: datetime.fromisoformat(r['at'])))
    return notes


def pull_all(hours=0):
    """Ask each connected platform for its numbers. With hours, skip one that was read more recently than that. Returns {platform: message}."""
    said = {}
    for platform, on in pull.connected().items():
        last = next((r for r in reversed(load(NUMBERS, [])) if r['platform'] == platform), None)
        if not on or (hours and last and (datetime.now().astimezone() - datetime.fromisoformat(last['at'])).total_seconds() < hours * 3600): continue
        links = {i: p['links'][platform] for i, p in load(POSTS, {}).items() if platform in p.get('links', {})}
        try: notes = read(platform, pull.PULL[platform](links)); said[platform] = ' '.join(notes) or 'ok'
        except (pull.Failed, Wrong) as e: said[platform] = str(e)
    return said


def keep_fresh(stop=threading.Event()):
    while True:
        try: pull_all(hours=12)
        except Exception as e: print('Could not refresh the numbers:', e, flush=True)
        if stop.wait(3600): return


class Server(ThreadingHTTPServer):
    request_queue_size = 64  # a page of cards asks for many pictures at once


class Page(BaseHTTPRequestHandler):
    def mine(self):
        """Only this Mac's own page may talk to the server: a website open in another tab can't fake the Host or the header."""
        return self.headers.get('Host') in (f'127.0.0.1:{PORT}', f'localhost:{PORT}')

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
        if not self.mine(): return self.give(b'', status=403)
        url = urlsplit(self.path); path = unquote(url.path)
        try:
            if path == '/': return self.give((HERE / 'index.html').read_bytes(), 'text/html; charset=utf-8')
            if path in ('/page.js', '/page.css'): return self.give((HERE / path[1:]).read_bytes(), 'text/javascript; charset=utf-8' if path.endswith('js') else 'text/css; charset=utf-8')
            if path == '/data': return self.answer(build())
            if path.rstrip('/') == '/tiktok/callback':
                q = {k: v[0] for k, v in parse_qs(url.query).items()}
                try: pull.tiktok_back(q, PORT); where = '/#/analytics'
                except pull.Failed as e: print('TikTok:', e, flush=True); where = '/#/analytics/tiktok-failed'
                return self.give(b'', status=302, extra=[('Location', where)])
            for start, folder, kind in (('/fonts/', FONTS, 'font/ttf'), ('/covers/', HERE / 'covers', 'image/jpeg'), ('/thumbs/', DATA / 'thumbs', 'image/jpeg'), ('/media/', DATA / 'media', 'video/mp4')):
                if path.startswith(start) and re.fullmatch(r'[\w-]+\.(ttf|jpg|mp4)', path[len(start):]) and (folder / path[len(start):]).exists():
                    f = folder / path[len(start):]; return self.film(f) if kind == 'video/mp4' else self.give(f.read_bytes(), kind, cache='max-age=86400')
            self.give(b'Not here', 'text/plain', 404)
        except (BrokenPipeError, ConnectionResetError): pass  # the player moved on
        except (ValueError, KeyError) as e: self.answer({'error': f'One of the data files is broken: {e}'}, 500)

    do_HEAD = do_GET

    def do_POST(self):
        if not self.mine() or self.headers.get('X-Dashboard') != '1': return self.give(b'', status=403)
        try:
            size = int(self.headers.get('Content-Length', 0))
            if size > 20000: raise Wrong('That is too long.')
            body = json.loads(self.rfile.read(size) or b'{}')
            if self.path == '/stage': stage(body['id'], body['stage']); return self.answer(build())
            if self.path == '/pull': said = pull_all(); return self.answer({'said': said, 'data': build()})
            if self.path == '/connect': go = pull.connect(body['platform'], body['keys'], PORT); return self.answer({'go': go, 'data': build()})
            if self.path == '/disconnect': pull.forget(body['platform']); return self.answer({'data': build()})
            self.give(b'', status=404)
        except (Wrong, pull.Failed) as e: self.answer({'error': str(e)}, 400)
        except (ValueError, KeyError, TypeError) as e: self.answer({'error': f'The page sent something odd: {e}'}, 400)

    def log_message(self, *a): pass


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
        elif a[0] == 'posted' and len(a) == 4: posted(*a[1:]); print(f'{a[1]} is up on {a[2]}')
        elif a[0] == 'stage' and len(a) == 3: stage(*a[1:]); print(f'{a[1]}: {a[2]}')
        elif a == ['pull']: print('\n'.join(f'{k}: {v}' for k, v in pull_all().items()) or 'Nothing is connected yet. Open the dashboard, Analytics.')
        elif a[0] == 'read' and len(a) == 2: print('\n'.join(read(a[1], json.load(sys.stdin))) or 'Saved')
        else: raise SystemExit(__doc__)
    except (Wrong, pull.Failed) as e: raise SystemExit(str(e))
