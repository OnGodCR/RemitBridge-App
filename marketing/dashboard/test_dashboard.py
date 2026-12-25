"""python3 -m unittest marketing/dashboard/test_dashboard.py. Fake platforms and a throwaway folder: nothing real is read or changed."""
import hashlib, http.client, json, os, sys, tempfile, threading, unittest
from pathlib import Path
from unittest import mock
from urllib.parse import parse_qs, urlsplit

HERE = Path(__file__).resolve().parent; TMP = Path(tempfile.mkdtemp()); (TMP / 'media').mkdir()
os.environ |= {'DASHBOARD_DATA': str(TMP), 'DASHBOARD_POSTS': str(TMP / 'posts.json'), 'PORT': '8097'}
sys.path.insert(0, str(HERE)); import dashboard as d, pull

UP = {'a': {'title': 'A', 'date': '2026-12-24', 'slot': 'misc', 'series': 'Clip', 'about': 'x', 'links': {'tiktok': 'https://www.tiktok.com/@r/video/111', 'youtube': 'https://youtube.com/shorts/abcdefghijk', 'instagram': 'https://www.instagram.com/reel/IG1/', 'facebook': 'https://www.facebook.com/reel/333'}}}
KEYS = {}


def platform(name, url, params=None, headers=None, form=None, body=None):
    """What each platform answers, in the shape its own pages describe."""
    p = params or {}
    if 'youtube/v3/videos' in url: return {'items': [{'id': 'abcdefghijk', 'statistics': {'viewCount': '12', 'commentCount': '1'}}]}  # likes hidden
    if 'youtube/v3/channels' in url: return {'items': [{'statistics': {'subscriberCount': '3'}}]}
    if 'refresh_access_token' in url: return {'access_token': 'renewed-token'}
    if url.endswith('/me/media'): return {'data': [{'id': '9', 'shortcode': 'IG1', 'like_count': 4, 'comments_count': 0}], 'paging': {'cursors': {'after': 'z'}}}
    if url.endswith('/insights'): return {'data': [{'name': n, 'values': [{'value': v}]} for n, v in dict(views=20, reach=15, saved=2, shares=1).items()]}
    if url.endswith('/me/accounts'): return {'data': [{'name': 'RemitBridge Labs', 'access_token': 'page-token-page'}]}
    if url.endswith('/me'): return {'followers_count': 7}
    if url.endswith('/video_insights'): return {'data': [{'name': 'fb_reels_total_plays', 'values': [{'value': 8}]}]}
    if url.endswith('/333'): return {'likes': {'summary': {'total_count': 2}}, 'comments': {'summary': {'total_count': 0}}}
    if 'oauth/token' in url: KEYS['form'] = form; return {'access_token': 'at', 'refresh_token': 'second-refresh'}
    if 'user/info' in url: return {'data': {'user': {'follower_count': 5}}}
    if 'video/list' in url: return {'data': {'videos': [{'id': '111', 'view_count': 30, 'like_count': 6, 'comment_count': 1, 'share_count': 0}], 'has_more': False}}
    raise AssertionError(url)


class Dashboard(unittest.TestCase):
    def setUp(self):
        d.POSTS.write_text(json.dumps(UP)); d.NUMBERS.unlink(missing_ok=True); KEYS.clear()
        for target, new in (('ask', platform), ('recall', KEYS.get), ('remember', KEYS.__setitem__), ('forget', lambda p: KEYS.pop(p, None))): m = mock.patch.object(pull, target, new); m.start(); self.addCleanup(m.stop)

    def call(self, method, path, body=None, headers=None):
        c = http.client.HTTPConnection('127.0.0.1', 8097); c.request(method, path, json.dumps(body) if body is not None else None, {'X-Dashboard': '1', **(headers or {})}); r = c.getresponse(); out = r.read(); c.close(); return r, out

    @classmethod
    def setUpClass(cls): cls.server = d.Server(('127.0.0.1', 8097), d.Page); threading.Thread(target=cls.server.serve_forever, daemon=True).start()
    @classmethod
    def tearDownClass(cls): cls.server.shutdown(); cls.server.server_close()

    def test_calendar(self):
        posts = d.build('2027-01-01')['posts']; plan = [p for p in posts if p['id'] != 'a']; self.assertEqual(len(plan), 360)
        self.assertTrue(all(p.get('script') for p in plan if p['slot'] == 'camera')); made = json.loads((HERE / 'posts.json').read_text()); self.assertEqual([p['title'] for p in plan if p['slot'] == 'ai' and not p.get('voice') and p['id'] not in made], []); by = {p['id']: p for p in plan}
        self.assertEqual({by[p['of']]['series'] for p in plan if 'of' in p}, {'Long video'}); self.assertEqual(sum(p['late'] for p in d.build('2027-01-03')['posts']), 8)

    def test_stages(self):
        i, state = '2027-01-01-2', lambda i: next(p['state'] for p in d.build()['posts'] if p['id'] == i)
        self.assertEqual(state(i), 'needs'); d.stage(i, 'filmed'); self.assertEqual(state(i), 'editing'); d.stage(i, 'none'); self.assertEqual(state(i), 'needs'); self.assertNotIn(i, json.loads(d.POSTS.read_text()))
        self.assertEqual(state('2027-01-05-4'), 'waiting'); d.stage('2027-01-04-4', 'filmed'); self.assertEqual(state('2027-01-05-4'), 'making')
        d.posted(i, 'tiktok', 'https://www.tiktok.com/@r/video/5'); self.assertEqual(state(i), 'posted')
        for bad in (lambda: d.stage('nope', 'ready'), lambda: d.stage(i, 'done'), lambda: d.posted(i, 'tiktok', 'https://tiktok.com.evil.com/x'), lambda: d.posted(i, 'myspace', 'x')): self.assertRaises(d.Wrong, bad)

    def test_pull_every_platform(self):
        self.assertEqual(d.pull_all(), {})
        pull.connect('youtube', {'key': 'AIzaTestKey'}, 1); pull.connect('instagram', {'token': 'igtoken12345'}, 1); pull.connect('facebook', {'token': 'fbtoken12345'}, 1)
        go = parse_qs(urlsplit(pull.connect('tiktok', {'key': 'clientkey1', 'secret': 'secret1234'}, 1)).query); pull.tiktok_back({'state': go['state'][0], 'code': 'c'}, 1)
        self.assertEqual(go['code_challenge'][0], hashlib.sha256(KEYS['form']['code_verifier'].encode()).hexdigest()); self.assertEqual(KEYS['facebook'], {'token': 'page-token-page'})
        self.assertEqual(d.pull_all(), dict.fromkeys(pull.PULL, 'ok')); r = {x['platform']: x for x in d.load(d.NUMBERS, [])}
        self.assertEqual({k: (v['followers'], v['posts']['a']['views']) for k, v in r.items()}, {'tiktok': (5, 30), 'youtube': (3, 12), 'instagram': (7, 20), 'facebook': (7, 8)})
        self.assertNotIn('likes', r['youtube']['posts']['a']); self.assertEqual(d.pull_all(hours=12), {}); self.assertRaises(pull.Failed, pull.tiktok_back, {'state': 'made-up', 'code': 'c'}, 1)
        KEYS['instagram']['since'] = 0; d.pull_all(); self.assertEqual(KEYS['instagram']['token'], 'renewed-token')

    def test_one_platform_failing_leaves_the_rest(self):
        KEYS.update(youtube={'key': 'k'}, facebook={'token': 't'})
        def broken(name, *a, **k):
            if name == 'Facebook': raise pull.Failed('Facebook said no (190).')
            return platform(name, *a, **k)
        with mock.patch.object(pull, 'ask', broken): self.assertEqual(d.pull_all(), {'youtube': 'ok', 'facebook': 'Facebook said no (190).'})

    def test_readings_are_checked(self):
        for bad in ({'views': 3}, {'posts': {'a': {'views': -1}}}, {'posts': {'a': {'views': 1.5}}}, {'posts': {'a': {'smiles': 1}}}, {'posts': {'b': {'views': 1}}}, {'followers': True}): self.assertRaises(d.Wrong, d.read, 'tiktok', bad)
        d.read('tiktok', {'posts': {'a': {'views': 9}}}); self.assertIn('9 views to 4', d.read('tiktok', {'posts': {'a': {'views': 4}}})[0])

    def test_only_this_page_gets_in(self):
        self.assertEqual(self.call('GET', '/data')[0].status, 200); self.assertEqual(self.call('GET', '/data', headers={'Host': 'evil.com'})[0].status, 403)
        self.assertEqual(self.call('POST', '/stage', {'id': '2027-01-01-2', 'stage': 'filmed'}, {'X-Dashboard': '0'})[0].status, 403)
        r, out = self.call('POST', '/stage', {'id': 'x', 'stage': 'filmed'}); self.assertEqual(r.status, 400); self.assertIn('No post has the id', json.loads(out)['error'])
        for path in ('/media/../posts.json', '/thumbs/%2e%2e/numbers.json', '/data/numbers.json', '/dashboard.py'): self.assertEqual(self.call('GET', path)[0].status, 404)
        self.assertEqual(self.call('POST', '/connect', {'platform': 'youtube', 'keys': {'key': 'a b'}})[0].status, 400); self.assertEqual(self.call('POST', '/stage', [1])[0].status, 400)

    def test_videos_can_jump(self):
        (TMP / 'media/a.mp4').write_bytes(bytes(range(100))); get = lambda rng: self.call('GET', '/media/a.mp4', headers={'Range': rng} if rng else {})
        r, out = get('bytes=10-19'); self.assertEqual((r.status, out, r.headers['Content-Range']), (206, bytes(range(10, 20)), 'bytes 10-19/100')); self.assertEqual(len(get('bytes=90-')[1]), 10); self.assertEqual(get('bytes=-5')[1], bytes(range(95, 100))); self.assertEqual(get('')[0].status, 200); self.assertEqual(get('bytes=200-')[0].status, 416)


if __name__ == '__main__': unittest.main()
