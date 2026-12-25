"""The live dashboard's private storage (Vercel Blob). The key is put there by Vercel and never leaves it. Same calls as Vercel's own library, version 13."""
import json, os
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

KEY = os.environ.get('BLOB_READ_WRITE_TOKEN', '')


class Changed(Exception):
    """Someone saved the file after it was read."""


def get(name, part=''):
    """The file and its version, or (None, None). It skips the cache, so a click is there on the very next load."""
    req = Request(f"https://{KEY.split('_')[3].lower()}.private.blob.vercel-storage.com/{quote(name)}?cache=0", headers={'Authorization': f'Bearer {KEY}', **({'Range': part} if part else {})})
    try:
        with urlopen(req, timeout=20) as r: return r.read(), r.headers.get('ETag')
    except HTTPError as e:
        if e.code == 404: return None, None
        raise


def put(name, data, kind='application/json', match=None, new=False):
    head = {'Authorization': f'Bearer {KEY}', 'x-api-version': '13', 'x-vercel-blob-access': 'private', 'x-add-random-suffix': '0', 'x-allow-overwrite': '0' if new else '1', 'x-content-type': kind, 'x-cache-control-max-age': '60', **({'x-if-match': match} if match else {})}
    try: urlopen(Request('https://vercel.com/api/blob/?' + urlencode({'pathname': name}), data=data, headers=head, method='PUT'), timeout=30).close()
    except HTTPError as e:
        said = e.read().decode(errors='replace')[:300]
        if e.code in (409, 412) or 'already exists' in said or 'precondition' in said.lower(): raise Changed from None
        raise RuntimeError(f'Storage said no ({e.code}): {said}') from None


def edit(name, empty, change):
    """Read, change, and save, starting over if another click got in between."""
    for _ in range(5):
        raw, tag = get(name); value = json.loads(raw) if raw else empty(); change(value)
        try: put(name, json.dumps(value, ensure_ascii=False).encode(), match=tag, new=not tag); return value
        except Changed: continue
    raise RuntimeError('The storage kept changing. Try again.')
