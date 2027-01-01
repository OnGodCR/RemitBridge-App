"""Gets the numbers straight from TikTok, YouTube, Instagram and Facebook, through their own free APIs. Read only: nothing here can post.

On this Mac the keys live in the Keychain, under "RemitBridge dashboard". On the live site they live in its private storage. Never in git. Checked against the platforms' own pages on
2026-12-24. What each one allows, and how to get its key, is in README.md."""
import base64, csv, gzip, hashlib, io, json, re, secrets, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

SERVICE, CHANNEL, PAGE = 'RemitBridge dashboard', 'UC1X4PqWoOw5WNRM4CamW90g', 'RemitBridge Labs'
IG, FB, TT = 'https://graph.instagram.com', 'https://graph.facebook.com/v27.0', 'https://open.tiktokapis.com/v2'
ASKS = {'youtube': ['key'], 'instagram': ['token'], 'facebook': ['token'], 'tiktok': ['key', 'secret'], 'website': ['token'], 'apple': ['issuer', 'id', 'vendor', 'key'], 'ads': ['client', 'team', 'id']}
VERCEL, TEAM = 'https://api.vercel.com/v1/query/web-analytics/visits', 'team_gaDcxoRAA9vxUwM41Q1I2rO1'
SITES = {'main': 'prj_epLaetvsPG5Tu7FGWjTKQ3oyyuit', 'app': 'prj_NAydfKbdmZSOQdRnLAz7D9mkOuLP'}  # remitbridgelabs.org and app.remitbridgelabs.org
APP, APP_KEY = 'https://gmzljjdnwndvqciqicbx.supabase.co/rest/v1', 'sb_publishable_nL6FCgvhgd7_PkvVG_yNIQ_n6tctgr5'  # the app's public key, the same one site/p.html carries: it reads only what anyone can
STORES = {'apple': '2026-11-09', 'google': '2026-10-23'}  # the day each store opened the app to everybody
TRUST = '//iam.googleapis.com/projects/526944791895/locations/global/workloadIdentityPools/vercel/providers/vercel'  # set up 2026-12-26. None of these are secret: only the live dashboard can use them
READER, BUCKET = 'remitbridge-dashboard@remittances-benchmarking.iam.gserviceaccount.com', 'pubsite_prod_7108998295782716759'
DRIVE, ANSWERS = 'https://www.googleapis.com/drive/v3/files', '1bUavO_zPjc-aC0t0XBmpsaY_vppxzBYv'  # the private folder with the posts to answer. Its address opens nothing without being invited
PASS = ''  # what Vercel hands the live dashboard with each visit, to prove who it is. It lasts two hours and is never kept
APPLE_APP, PACKAGE = '6828251107', 'org.remitbridgelabs.app'
FIRST = {'1', '1F', '1T'}  # Apple's codes for a first download. 3 is the same person getting it again, 7 is an update
COUNTED = {'app': '2026-12-26'}  # Vercel says the day the project was made, but this one's pages had no counter until then
ADS, ADS_START = 'https://api.ads.apple.com/v1', '2026-12-28'  # Apple's new ads API. The old one stops on January 26, 2027. The start is the day before our ads account existed
LISTS = {'countries': 'country', 'pages': 'requestPath', 'from': 'referrerHostname', 'devices': 'deviceType'}


class Failed(Exception):
    """A platform said no. The message is fit to show, and never has a key in it."""
    code = None


# ---- the Keychain ----
def recall(platform):
    r = subprocess.run(['security', 'find-generic-password', '-s', SERVICE, '-a', platform, '-w'], capture_output=True, text=True)
    return json.loads(bytes.fromhex(r.stdout.strip())) if r.returncode == 0 else None


def remember(platform, value):
    # As hex, so nothing needs escaping, and through stdin, so it never shows in the list of running programs.
    r = subprocess.run(['security', '-i'], input=f'add-generic-password -U -s "{SERVICE}" -a {platform} -w {json.dumps(value).encode().hex()}\n', capture_output=True, text=True)
    if r.returncode or recall(platform) != value: raise Failed("The Mac's Keychain didn't save the key. Unlock it and try again.")


def forget(platform):
    if platform in (*ASKS, 'tiktok-waiting', 'ads-waiting'): subprocess.run(['security', 'delete-generic-password', '-s', SERVICE, '-a', platform], capture_output=True)


def connected():
    ok = lambda v: bool(v) and (v.get('refresh') if 'secret' in v else True)
    return {**{p: bool(ok(recall(p))) for p in ASKS}, 'google': bool(PASS)}


# ---- talking to a platform ----
def ask(name, url, params=None, headers=None, form=None, body=None, raw=False):
    if params: url += '?' + urlencode(params)
    data = urlencode(form).encode() if form else json.dumps(body).encode() if body is not None else None
    req = Request(url, data=data, headers={'User-Agent': 'RemitBridge dashboard', **({'Content-Type': 'application/json'} if body is not None else {}), **(headers or {})})
    try:
        with urlopen(req, timeout=30) as r: out = r.read() if raw else json.load(r)
    except HTTPError as e:
        try: err = json.load(e); err = {'message': err['errors'][0].get('detail')} if err.get('errors') else err.get('error', {})  # Apple sends a list
        except (ValueError, AttributeError, LookupError, TypeError): err = {}
        why = (err.get('message') if isinstance(err, dict) else str(err)) or ''
        no = Failed(f'{name} said no ({e.code}). {re.sub(r"[A-Za-z0-9_-]{25,}", "[hidden]", why)[:200]}'.strip()); no.code = e.code; raise no from None
    except (URLError, TimeoutError, ValueError): raise Failed(f"{name} didn't answer. Check the internet and try again.") from None
    if name == 'TikTok' and (out.get('error') if isinstance(out.get('error'), str) else out.get('error', {}).get('code', 'ok') != 'ok'): raise Failed(f"TikTok said no. {out.get('error_description') or out['error']}"[:250])
    return out


def need(platform):
    return recall(platform) or (_ for _ in ()).throw(Failed(f'{platform} is not connected yet.'))


def when(text):
    """Seconds since 1970, from the time a platform gives."""
    return datetime.strptime(text, '%Y-%m-%dT%H:%M:%S%z').timestamp() if text else None


def numbers(**kw): return {k: int(v) for k, v in kw.items() if v is not None}


def youtube(links, key=None):
    h = {'X-Goog-Api-Key': key or need('youtube')['key']}; ids = {re.search(r'(?:v=|shorts/|youtu\.be/)([\w-]{11})', l)[1]: i for i, l in links.items()}; posts = {}; every = list(ids)
    for a in range(0, len(every), 50):
        for v in ask('YouTube', 'https://www.googleapis.com/youtube/v3/videos', {'part': 'statistics,snippet', 'id': ','.join(every[a:a + 50])}, h).get('items', []):
            s = v['statistics']; posts[ids[v['id']]] = numbers(views=s.get('viewCount'), likes=s.get('likeCount'), comments=s.get('commentCount'), up=when(v.get('snippet', {}).get('publishedAt')))
    ch = ask('YouTube', 'https://www.googleapis.com/youtube/v3/channels', {'part': 'statistics', 'id': CHANNEL}, h).get('items', [])
    return {**({'followers': int(ch[0]['statistics']['subscriberCount'])} if ch and 'subscriberCount' in ch[0]['statistics'] else {}), 'posts': posts}


def instagram(links, token=None):
    if not token:
        have = need('instagram'); token = have['token']
        if time.time() - have['since'] > (7 if 'ends' in have else 1.05) * 86400:  # a key lasts 60 days and each renewal starts them again. Instagram wants it a day old first, so a new one is tried then, not months later
            try: got = ask('Instagram', f'{IG}/refresh_access_token', {'grant_type': 'ig_refresh_token', 'access_token': token}); token = got['access_token']; remember('instagram', {'token': token, 'since': time.time(), 'ends': time.time() + got.get('expires_in', 60 * 86400)}); print('Instagram renewed its key', flush=True)
            except (Failed, KeyError) as e: print('Instagram did not renew its key, and it is tried again next time:', e if isinstance(e, Failed) else 'no key in the answer', flush=True)  # the old one still works until it ends
    ids = {re.search(r'/(?:reel|p)/([\w-]+)', l)[1]: i for i, l in links.items()}; posts = {}; after = {}
    me = ask('Instagram', f'{IG}/v27.0/me', {'fields': 'followers_count', 'access_token': token})
    while True:
        page = ask('Instagram', f'{IG}/v27.0/me/media', {'fields': 'id,shortcode,timestamp,like_count,comments_count', 'limit': 100, 'access_token': token, **after})
        for m in page.get('data', []):
            if m.get('shortcode') not in ids: continue
            n = numbers(likes=m.get('like_count'), comments=m.get('comments_count'), up=when(m.get('timestamp')))
            try: got = {x['name']: x['values'][0]['value'] for x in ask('Instagram', f"{IG}/v27.0/{m['id']}/insights", {'metric': 'views,reach,saved,shares', 'access_token': token})['data']}; n |= numbers(views=got.get('views'), reach=got.get('reach'), saves=got.get('saved'), shares=got.get('shares'))
            except Failed: pass  # some posts have no insights: keep the likes, leave the views blank
            posts[ids[m['shortcode']]] = n
        cursor = page.get('paging', {}).get('cursors', {}).get('after')
        if not cursor or 'next' not in page['paging'] or len(posts) == len(ids): break
        after = {'after': cursor}
    return {'followers': int(me['followers_count']), 'posts': posts}


def instagram_ends():
    """When Instagram's key stops if nothing renews it, in seconds since 1970."""
    k = recall('instagram'); return k and (k.get('ends') or k['since'] + 60 * 86400)


def facebook(links, token=None):
    token = token or need('facebook')['token']; posts = {}; wrong = None
    me = ask('Facebook', f'{FB}/me', {'fields': 'followers_count', 'access_token': token})
    for i, l in links.items():
        vid = re.search(r'/reel/(\d+)', l)
        if not vid: continue
        try:
            v = ask('Facebook', f'{FB}/{vid[1]}', {'fields': 'created_time,likes.summary(true).limit(0),comments.summary(true).limit(0)', 'access_token': token})
            plays = {x['name']: x['values'][0]['value'] for x in ask('Facebook', f'{FB}/{vid[1]}/video_insights', {'metric': 'fb_reels_total_plays', 'access_token': token}).get('data', [])}
            posts[i] = numbers(views=plays.get('fb_reels_total_plays'), likes=v.get('likes', {}).get('summary', {}).get('total_count'), comments=v.get('comments', {}).get('summary', {}).get('total_count'), up=when(v.get('created_time')))
        except Failed as e: wrong = e
    if wrong and not posts: raise wrong
    return {'followers': int(me['followers_count']), 'posts': posts}


def facebook_ends(token):
    """When Facebook stops taking a key, in seconds since 1970, or None when it never does. Asked because a key that wasn't extended lasts about an hour."""
    try: d = ask('Facebook', f'{FB}/debug_token', {'input_token': token, 'access_token': token})['data']
    except (Failed, KeyError) as e: print('Facebook would not say when its key ends:', e, flush=True); return None
    print('Facebook key ends:', d.get('expires_at'), 'and its data access:', d.get('data_access_expires_at'), flush=True)
    return min((t for t in (d.get('expires_at'), d.get('data_access_expires_at')) if t), default=None)


def tiktok(links, token=None):
    if not token:
        have = need('tiktok')
        got = ask('TikTok', f'{TT}/oauth/token/', form={'client_key': have['key'], 'client_secret': have['secret'], 'grant_type': 'refresh_token', 'refresh_token': have['refresh']})
        remember('tiktok', {**have, 'refresh': got['refresh_token']}); token = got['access_token']  # each refresh hands back a new one
    h = {'Authorization': f'Bearer {token}'}; ids = {re.search(r'/(?:video|photo)/(\d+)', l)[1]: i for i, l in links.items()}; posts = {}; cursor = None
    me = ask('TikTok', f'{TT}/user/info/', {'fields': 'follower_count'}, h)['data']['user']
    while True:
        d = ask('TikTok', f'{TT}/video/list/', {'fields': 'id,create_time,view_count,like_count,comment_count,share_count'}, h, body={'max_count': 20, **({'cursor': cursor} if cursor else {})})['data']
        for v in d.get('videos', []):
            if str(v['id']) in ids: posts[ids[str(v['id'])]] = numbers(views=v.get('view_count'), likes=v.get('like_count'), comments=v.get('comment_count'), shares=v.get('share_count'), up=v.get('create_time'))
        if not d.get('has_more') or len(posts) == len(ids): break
        cursor = d['cursor']
    return {'followers': int(me['follower_count']), 'posts': posts}


def website(token=None, now=None):
    """Both websites, from Vercel Web Analytics. The free plan gives lifetime totals, but the days and the lists only for the last 31 days."""
    h = {'Authorization': f"Bearer {token or need('website')['token']}"}; now = now or datetime.now(timezone.utc)
    window = {'since': f'{now - timedelta(days=29):%Y-%m-%d}T00:00:00.000Z', 'until': f'{now:%Y-%m-%dT%H:%M:%S}.000Z'}
    def get(site, by=None): return ask('Vercel', f"{VERCEL}/{'aggregate' if by else 'count'}", {'projectId': SITES[site], 'teamId': TEAM, **({'by': by, 'limit': 100, **window} if by else {})}, h)
    asks = [(s, by) for s in SITES for by in (None, 'day', *LISTS.values())]
    with ThreadPoolExecutor(6) as pool: got = dict(zip(asks, pool.map(lambda a: get(*a), asks)))
    try:
        return {s: {'since': COUNTED.get(s) or got[s, None]['query']['since'][:10], **numbers(visitors=got[s, None]['data']['visitors'], pageviews=got[s, None]['data']['pageviews']),
            'days': {r['timestamp'][:10]: [int(r['visitors']), int(r['pageviews'])] for r in got[s, 'day']['data']},
            **{k: [[r[by], int(r['visitors']), int(r['pageviews'])] for r in got[s, by]['data']] for k, by in LISTS.items()}} for s in SITES}
    except (KeyError, TypeError): raise Failed('Vercel answered in a way this dashboard does not know.') from None


# ---- downloads, from the two stores ----
def signed(head, claims, pem):
    """A pass signed with his private key, which itself never leaves here."""
    from cryptography.exceptions import UnsupportedAlgorithm  # only this needs it, so the rest of the page runs without
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec, utils
    b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b'='); body = b'.'.join(b64(json.dumps(x).encode()) for x in ({'alg': 'ES256', 'typ': 'JWT', **head}, claims))
    try: key = serialization.load_pem_private_key(pem.encode(), None)
    except (ValueError, TypeError, UnsupportedAlgorithm): raise Failed("That file isn't a whole key. Pick the one you downloaded, without changing it.") from None
    if not isinstance(key, ec.EllipticCurvePrivateKey): raise Failed('That key is for something else. Pick the .p8 file from Apple.')
    r, s = utils.decode_dss_signature(key.sign(body, ec.ECDSA(hashes.SHA256()))); return (body + b'.' + b64(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))).decode()


def columns(text, name, *want):
    """A report as rows, but only if it still has the columns this reads. A changed report must fail, never count as 0."""
    rows = csv.DictReader(io.StringIO(text), delimiter='\t' if name == 'Apple' else ',')
    if missing := [w for w in want if w not in (rows.fieldnames or [])]: raise Failed(f"{name}'s report has no {missing[0]} column any more, so nothing was counted.")
    return list(rows)


def apple(k=None, have=(), today=None):
    """First downloads for each day, from Apple's daily sales reports. It asks again for the last few days, because a report can come late."""
    k = k or need('apple'); today = today or datetime.now(timezone(timedelta(hours=-8))).date(); now = int(time.time())
    h = {'Authorization': 'Bearer ' + signed({'kid': k['id']}, {'iss': k['issuer'], 'iat': now, 'exp': now + 600, 'aud': 'appstoreconnect-v1'}, k['key'])}; start = date.fromisoformat(STORES['apple'])
    def one(day):
        try: raw = ask('Apple', 'https://api.appstoreconnect.apple.com/v1/salesReports', {'filter[frequency]': 'DAILY', 'filter[reportType]': 'SALES', 'filter[reportSubType]': 'SUMMARY', 'filter[vendorNumber]': k['vendor'], 'filter[reportDate]': day}, {**h, 'Accept': 'application/a-gzip'}, raw=True)
        except Failed as e:
            if e.code == 404: return None  # no report: nobody downloaded anything, or it isn't out yet
            raise
        try: text = gzip.decompress(raw).decode('utf-8-sig')
        except (OSError, EOFError, ValueError): raise Failed('Apple answered in a way this dashboard does not know.') from None
        return sum(int(float(r['Units'])) for r in columns(text, 'Apple', 'Units', 'Product Type Identifier', 'Apple Identifier') if r['Apple Identifier'].strip() == APPLE_APP and r['Product Type Identifier'].strip() in FIRST)
    days = [f'{start + timedelta(n)}' for n in range((today - start).days)]; late = f'{today - timedelta(4)}'; days = [d for d in days if d not in have or d >= late]
    with ThreadPoolExecutor(6) as pool: got = dict(zip(days, pool.map(one, days)))
    return {d: n or 0 for d, n in got.items() if n is not None or d < late}


def borrow(scope):
    """Ten minutes of the dashboard's own Google account, allowed to do only what the scope says. Vercel vouches for the live dashboard, so there is no key."""
    if not PASS: raise Failed('Google is only read on the live dashboard.')
    lent = ask('Google', 'https://sts.googleapis.com/v1/token', body={'grantType': 'urn:ietf:params:oauth:grant-type:token-exchange', 'audience': TRUST, 'scope': 'https://www.googleapis.com/auth/cloud-platform', 'requestedTokenType': 'urn:ietf:params:oauth:token-type:access_token', 'subjectToken': PASS, 'subjectTokenType': 'urn:ietf:params:oauth:token-type:jwt'})['access_token']
    return ask('Google', f'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/{READER}:generateAccessToken', headers={'Authorization': f'Bearer {lent}'}, body={'scope': [scope], 'lifetime': '600s'})['accessToken']


def answers(have=()):
    """The days of posts to answer that it hasn't read yet, {file and version: what's in it}. Claude leaves one file a day in a private Drive folder, and that folder is all this account
    was given in Drive. The dashboard never sees the inbox (D347)."""
    h = {'Authorization': f"Bearer {borrow('https://www.googleapis.com/auth/drive.readonly')}"}
    try: found = ask('Google Drive', DRIVE, {'q': f"'{ANSWERS}' in parents and trashed = false", 'orderBy': 'createdTime desc', 'pageSize': 30, 'fields': 'files(id,name,modifiedTime)'}, h).get('files', [])
    except Failed as e: raise (Failed("Google Drive hasn't let the dashboard into the posts to answer yet.") if e.code in (403, 404) else e) from None
    new = {}
    for f in reversed(found):  # oldest first, so a later file can correct an earlier one
        if f['name'].endswith('.json') and (k := f"{f['id']} {f['modifiedTime']}") not in have:
            try: new[k] = json.loads(ask('Google Drive', f"{DRIVE}/{quote(f['id'], safe='')}", {'alt': 'media'}, h, raw=True))
            except ValueError: raise Failed(f"The posts to answer in {f['name']} can't be read. Claude has to save that day again.") from None
    return new


def google():
    """People who installed it for each day, from the files Google Play leaves in Cloud Storage. They run a few days behind. No key: Vercel vouches for the live
    dashboard, Google trusts exactly that one, and lends it an account that can only read."""
    key = borrow('https://www.googleapis.com/auth/devstorage.read_only')
    h = {'Authorization': f'Bearer {key}'}; base = f'https://storage.googleapis.com/storage/v1/b/{BUCKET}/o'
    try: found = ask('Google Play', base, {'prefix': f'stats/installs/installs_{PACKAGE}_'}, h).get('items', [])
    except Failed as e: raise (Failed("Google Play hasn't let the dashboard into its reports yet. A new invite can take a day or two, and it's tried again every day.") if e.code == 403 else e) from None
    files = [f['name'] for f in found if f['name'].endswith('_overview.csv')]
    if not files: raise Failed('Google Play has no install report for RemitBridge there yet.')
    days = {}
    for f in files:
        raw = ask('Google Play', f"{base}/{quote(f, safe='')}", {'alt': 'media'}, h, raw=True); text = raw.decode('utf-16' if raw[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8-sig')
        for r in columns(text, 'Google Play', 'Date', 'Daily User Installs'):
            if r['Date'] >= STORES['google']: days[r['Date']] = int(r['Daily User Installs'])
    return days


def ads_key():
    """The half of a new key that he pastes into Apple Ads. The other half stays in here and is never shown. Asked again before it's connected, it's the same key."""
    from cryptography.hazmat.primitives import serialization as s
    from cryptography.hazmat.primitives.asymmetric import ec
    have = recall('ads-waiting')
    if not have: have = {'key': ec.generate_private_key(ec.SECP256R1()).private_bytes(s.Encoding.PEM, s.PrivateFormat.PKCS8, s.NoEncryption()).decode()}; remember('ads-waiting', have)
    return s.load_pem_private_key(have['key'].encode(), None).public_key().public_bytes(s.Encoding.PEM, s.PublicFormat.SubjectPublicKeyInfo).decode()


def ads(k=None, today=None):
    """What the ads did each day, all campaigns together: [times shown, taps, downloads after a tap, cents spent]. Apple changes the last few days as late downloads come in, so it reads them all again."""
    k = k or need('ads'); today = today or datetime.now(timezone(timedelta(hours=-8))).date(); now = int(time.time())
    secret = signed({'kid': k['id']}, {'sub': k['client'], 'iss': k['team'], 'aud': 'https://appleid.apple.com', 'iat': now, 'exp': now + 600}, k['key'])
    h = {'Authorization': 'Bearer ' + ask('Apple Ads', 'https://appleid.apple.com/auth/oauth2/token', form={'grant_type': 'client_credentials', 'client_id': k['client'], 'client_secret': secret, 'scope': 'searchadsorg'})['access_token']}
    start = max(date.fromisoformat(ADS_START), today - timedelta(89)); days = {}  # 90 days is the most it gives by day
    try:
        accounts = [str(a['adAccount']['id']) for a in ask('Apple Ads', f'{ADS}/acls', headers=h)['result']['acls']]
        if not accounts: raise Failed("That key can't see an ads account. Check that its user has an API role in Apple Ads.")
        for account in accounts:
            offset = 0
            while True:
                rows = ask('Apple Ads', f'{ADS}/reports/apps/campaigns/query', headers={**h, 'X-AP-Context': f'adAccountId={account}'}, body={'pagination': {'offset': offset, 'pageSize': 20}, 'timeRange': {'start': f'{start}', 'end': f'{today}', 'timeZone': 'ORTZ', 'granularity': 'DAILY'}})['result']['rows']
                for row in rows:
                    for m in row['granularMetrics']:
                        paid = m.get('localSpend') or {'amount': '0', 'currency': 'USD'}
                        if paid['currency'] != 'USD': raise Failed('Apple Ads gave the spending in another currency, so nothing was counted.')
                        days[m['date']] = [a + b for a, b in zip(days.get(m['date'], [0] * 4), [int(m.get('impressions') or 0), int(m.get('taps') or 0), int(m.get('tapInstalls') or 0), round(float(paid['amount']) * 100)])]
                if len(rows) < 20: break
                offset += 20
    except (KeyError, TypeError, ValueError): raise Failed('Apple Ads answered in a way this dashboard does not know.') from None
    first = min((d for d, n in days.items() if any(n)), default=None)  # from the first day anybody saw one, with the quiet days after it as 0
    return {d: days.get(d, [0] * 4) for n in range((today - start).days + 1) if first and (d := f'{start + timedelta(n)}') >= first}


def store_keys(platform, keys):
    """What he typed and the key file, checked before anything is asked."""
    v = {n: str(keys.get(n, '')).strip() for n in ASKS[platform]}
    if not re.fullmatch(r'[0-9a-f-]{36}', v['issuer']): raise Failed("The issuer ID is 36 characters, with dashes. It's above the list of keys.")
    if not re.fullmatch(r'[A-Z0-9]{8,14}', v['id']): raise Failed('The key ID is about 10 capital letters and numbers.')
    if not re.fullmatch(r'\d{6,12}', v['vendor']): raise Failed('The vendor number is only digits.')
    return v


def blog_posts():
    try:
        with urlopen(Request('https://www.remitbridgelabs.org/sitemap.xml', headers={'User-Agent': 'RemitBridge dashboard'}), timeout=30) as r: return len(set(re.findall(r'<loc>[^<]*/blog/[^<]+', r.read().decode())))
    except (HTTPError, URLError, TimeoutError): raise Failed("The website's list of pages didn't answer.") from None


def facts():
    """What anybody can count without a key of his: prices published in the app, the routes and companies in Compare, and blog posts."""
    def rows(path): return ask("The app's database", f'{APP}/{path}', headers={'apikey': APP_KEY})
    try:
        shown = []
        while len(page := rows(f'compare_quotes?select=route_id,provider_id&order=route_id,provider_id&limit=1000&offset={len(shown)}')) == 1000: shown += page  # it hands over 1,000 at a time
        shown += page
        return {'prices': int(rows('quotes?select=count')[0]['count']), 'routes': len({r['route_id'] for r in shown}), 'companies': len({r['provider_id'] for r in shown}), 'articles': blog_posts()}
    except (KeyError, IndexError, TypeError, AttributeError): raise Failed("The app's database answered in a way this dashboard does not know.") from None


def growth(have=(), today=None):
    """How many prices had been published by the end of each day, counting from the first. Only the days not counted yet are asked for."""
    today = today or datetime.now(timezone.utc).date(); start = date(2026, 9, 30); days = [f'{start + timedelta(n)}' for n in range((today - start).days)]; days = [d for d in days if d not in have]
    def one(d): return int(ask("The app's database", f"{APP}/quotes", {'select': 'count', 'captured_at': f'lt.{date.fromisoformat(d) + timedelta(1)}'}, {'apikey': APP_KEY})[0]['count'])
    try:
        with ThreadPoolExecutor(8) as pool: return dict(zip(days, pool.map(one, days)))
    except (KeyError, IndexError, TypeError): raise Failed("The app's database answered in a way this dashboard does not know.") from None


PULL = {'tiktok': tiktok, 'youtube': youtube, 'instagram': instagram, 'facebook': facebook}


# ---- connecting ----
def connect(platform, keys, home):
    """Try the key once, and keep it only if it works. TikTok has a sign-in page of its own: this returns where to go."""
    if platform not in ASKS: raise Failed('Pick one of the platforms on the page.')
    if platform == 'apple':
        k = store_keys(platform, keys); apple(k, have={f'{date.fromisoformat(STORES[platform]) + timedelta(n)}' for n in range(5000)})  # Apple: only the last few days, to try the key
        return remember(platform, k)
    k = {n: str(keys.get(n, '')).strip() for n in ASKS[platform]}
    if not all(re.fullmatch(r'[\w.|~+/=-]{8,600}', v) for v in k.values()): raise Failed("That doesn't look like a whole key. Copy it again and paste all of it.")
    if platform == 'ads':
        if not (made := recall('ads-waiting')): raise Failed('Press Make the key first, and give that key to Apple Ads.')
        k |= made; ads(k); remember(platform, k); forget('ads-waiting')
    elif platform == 'youtube': youtube({}, k['key']); remember(platform, k)
    elif platform == 'website': website(k['token']); remember(platform, k)
    elif platform == 'instagram': instagram({}, k['token']); remember(platform, {**k, 'since': time.time()})
    elif platform == 'facebook':  # a personal token: swap it for the Page's own, which doesn't run out
        pages = ask('Facebook', f'{FB}/me/accounts', {'fields': 'name,access_token', 'access_token': k['token']}).get('data', [])
        page = next((p for p in pages if p['name'] == PAGE), None)
        if not page:
            has = {p['permission'] for p in ask('Facebook', f'{FB}/me/permissions', {'access_token': k['token']}).get('data', []) if p.get('status') == 'granted'}
            missing = [p for p in ('pages_show_list', 'pages_read_engagement', 'read_insights') if p not in has]
            if missing: raise Failed(f"This key is missing {', '.join(missing)}. In the Graph API Explorer, press Configurations, choose RemitBridge posts, then press Generate Access Token again.")
            raise Failed(f"This key can't see the {PAGE} Page. Pick that Page when Facebook asks which ones to share.")
        if (ends := facebook_ends(k['token'])) and ends < time.time() + 2 * 86400: raise Failed('This key stops working in an hour or two. Open it in the Access Token Tool, press Extend Access Token at the bottom, and paste the new one.')
        facebook({}, page['access_token']); remember(platform, {'token': page['access_token']})
    else:
        verifier, state = secrets.token_urlsafe(48), secrets.token_urlsafe(24); remember('tiktok-waiting', {**k, 'verifier': verifier, 'state': state})
        return 'https://www.tiktok.com/v2/auth/authorize/?' + urlencode({'client_key': k['key'], 'scope': 'user.info.basic,user.info.stats,video.list', 'response_type': 'code', 'redirect_uri': f'{home}/tiktok/callback/',
            'state': state, 'code_challenge': hashlib.sha256(verifier.encode()).hexdigest(), 'code_challenge_method': 'S256'})  # TikTok wants hex here, unlike everyone else


def tiktok_back(q, home):
    w = recall('tiktok-waiting'); forget('tiktok-waiting')
    if not w or 'code' not in q or not secrets.compare_digest(w['state'], q.get('state', '')): raise Failed('TikTok sent you back without a yes. Try connecting again.')
    got = ask('TikTok', f'{TT}/oauth/token/', form={'client_key': w['key'], 'client_secret': w['secret'], 'code': q['code'], 'grant_type': 'authorization_code', 'redirect_uri': f'{home}/tiktok/callback/', 'code_verifier': w['verifier']})
    remember('tiktok', {'key': w['key'], 'secret': w['secret'], 'refresh': got['refresh_token']})
