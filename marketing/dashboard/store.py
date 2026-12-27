"""The live dashboard's storage: a small free Redis database from Upstash, added through Vercel, which puts its key there. It holds words, numbers
and small pictures, never a video: copies of every video filled Vercel's free gigabyte on 2026-12-27 and locked the first one."""
import base64, hashlib, json, os
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def setting(end):
    """Vercel may put a name of its own in front, so look for the end of it."""
    return next((v for k, v in sorted(os.environ.items()) if v and k.endswith((f'KV_REST_API_{end}', f'REDIS_REST_{end}'))), '')


URL, KEY = setting('URL'), setting('TOKEN')
# Save only if nobody saved in between. The database does the check and the save in one go.
SAVE = "local v = redis.call('GET', KEYS[1]); if ARGV[2] == 'new' then if v then return 0 end elseif ARGV[2] ~= '' and (not v or redis.sha1hex(v) ~= ARGV[2]) then return 0 end; redis.call('SET', KEYS[1], ARGV[1]); return 1"


class Changed(Exception):
    """Someone saved it after it was read."""


def ask(*command):
    req = Request(URL, data=json.dumps(command).encode(), headers={'Authorization': f'Bearer {KEY}', 'Content-Type': 'application/json'})
    try:
        with urlopen(req, timeout=20) as r: return json.load(r).get('result')
    except HTTPError as e: raise RuntimeError(f'Storage said no ({e.code}): {e.read().decode(errors="replace")[:300]}') from None


def get(name):
    """What is saved and its version, or (None, None)."""
    text = ask('GET', name)
    if text is None: return None, None
    return base64.b64decode(text) if name.startswith('thumbs/') else text.encode(), hashlib.sha1(text.encode()).hexdigest()


def put(name, data, match=None, new=False):
    text = base64.b64encode(data).decode() if name.startswith('thumbs/') else data.decode()
    if not ask('EVAL', SAVE, '1', name, text, 'new' if new else match or ''): raise Changed


def edit(name, empty, change):
    """Read, change, and save, starting over if another click got in between."""
    for _ in range(5):
        raw, tag = get(name); value = json.loads(raw) if raw else empty(); change(value)
        try: put(name, json.dumps(value, ensure_ascii=False).encode(), match=tag, new=not tag); return value
        except Changed: continue
    raise RuntimeError('The storage kept changing. Try again.')
