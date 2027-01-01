"""python3 -m unittest marketing/dashboard/test_dashboard.py. Fake platforms and a throwaway folder: nothing real is read or changed."""
import base64, gzip, io, hashlib, http.client, json, os, re, sys, tempfile, threading, time, unittest
from pathlib import Path
from unittest import mock
from urllib.parse import parse_qs, urlsplit

HERE = Path(__file__).resolve().parent; TMP = Path(tempfile.mkdtemp()); (TMP / 'media').mkdir()
os.environ |= {'DASHBOARD_DATA': str(TMP), 'DASHBOARD_POSTS': str(TMP / 'posts.json'), 'PORT': '8193'}
sys.path.insert(0, str(HERE)); import dashboard as d, pull, store

UP = {'a': {'title': 'A', 'date': '2026-12-24', 'slot': 'misc', 'series': 'Clip', 'about': 'x', 'links': {'tiktok': 'https://www.tiktok.com/@r/video/111', 'youtube': 'https://youtube.com/shorts/abcdefghijk', 'instagram': 'https://www.instagram.com/reel/IG1/', 'facebook': 'https://www.facebook.com/reel/333'}}}
KEYS, ENDS = {}, {}


def platform(name, url, params=None, headers=None, form=None, body=None, raw=False):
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
    if 'rest/v1/quotes' in url: return [{'count': 500}]
    if 'rest/v1/compare_quotes' in url: return [{'route_id': r, 'provider_id': 'wise'} for r in ('us-in', 'us-mx', 'us-in')]
    if 'web-analytics' in url: return {'query': {'since': '2026-08-13T00:00:00.000Z'}, 'data': {'visitors': 40, 'pageviews': 90}} if url.endswith('/count') else {'data': [{'timestamp': '2026-12-26T00:00:00.000Z', 'visitors': 3, 'pageviews': 8}] if p['by'] == 'day' else [{p['by']: 'US', 'visitors': 3, 'pageviews': 8}]}
    if 'salesReports' in url:
        KEYS['days'] = KEYS.get('days', []) + [p['filter[reportDate]']]; KEYS['bearer'] = headers['Authorization']
        if p['filter[reportDate]'] != '2026-11-10': no = pull.Failed('Apple said no (404).'); no.code = 404; raise no
        return gzip.compress(('Units\tProduct Type Identifier\tApple Identifier\n' + ''.join(f'{u}\t{t}\t{a}\n' for u, t, a in ((3, '1F', '6828251107'), (2, '1', '6828251107'), (9, '7F', '6828251107'), (4, '3F', '6828251107'), (5, '1F', '1')))).encode())
    if 'appleid.apple.com' in url: KEYS['ads-form'] = form; return {'access_token': 'ads-pass'}
    if url.endswith('/v1/acls'): return {'result': {'acls': [{'adAccount': {'id': 77, 'name': 'R', 'orgId': 1}, 'roles': ['API_ACCOUNT_READ_ONLY']}] if KEYS.get('account', True) else []}}
    if url.endswith('/campaigns/query'):
        KEYS['asked'] = body, headers; day = lambda at, *n: {'date': at, 'localSpend': {'amount': n[3], 'currency': KEYS.get('money', 'USD')}, 'impressions': n[0], 'taps': n[1], 'tapInstalls': n[2]}
        return {'result': {'rows': [{'metadata': {'id': 1}, 'granularMetrics': [day('2027-01-03', 0, 0, 0, '0'), day('2027-01-04', 90, 4, 1, '7.35')]}, {'metadata': {'id': 2}, 'granularMetrics': [day('2027-01-04', 10, 1, 1, '1.20'), day('2027-01-06', 5, 0, 0, '0')]}]}}
    if 'sts.googleapis' in url: KEYS['pass'] = body['subjectToken']; return {'access_token': 'lent'}
    if 'iamcredentials' in url: assert headers['Authorization'] == 'Bearer lent'; KEYS['scope'] = body['scope']; return {'accessToken': 'g'}
    if 'drive/v3/files' in url:
        assert KEYS['scope'] == ['https://www.googleapis.com/auth/drive.readonly'] and headers['Authorization'] == 'Bearer g'
        if raw: KEYS['opened'] = KEYS.get('opened', []) + [url.rsplit('/', 1)[1]]; return json.dumps(KEYS['drive'][url.rsplit('/', 1)[1]]).encode()
        return {'files': [{'id': i, 'name': f'{i}.json', 'modifiedTime': '1'} for i in reversed(KEYS.get('drive', {}))]}  # newest first, as asked
    if raw: return ('Date,Package Name,Daily User Installs\n2026-10-20,x,7\n2026-11-05,x,1\n2026-11-06,x,0\n' if KEYS.get('good', True) else 'Date,Other\n').encode('utf-16')
    if 'storage.googleapis' in url: return {'items': [{'name': 'stats/installs/installs_org.remitbridgelabs.app_202611_overview.csv'}, {'name': 'stats/installs/installs_org.remitbridgelabs.app_202611_country.csv'}]}
    if url.endswith('/debug_token'): return {'data': {'expires_at': ENDS.get(p['input_token'], 0), 'data_access_expires_at': 0}}
    raise AssertionError(url)


class Dashboard(unittest.TestCase):
    def setUp(self):
        d.POSTS.write_text(json.dumps(UP)); [(TMP / f'{n}.json').unlink(missing_ok=True) for n in ('marks', 'numbers', 'files', 'web', 'answers')]; KEYS.clear()
        for target, new in (('ask', platform), ('blog_posts', lambda: 28), ('recall', KEYS.get), ('remember', KEYS.__setitem__), ('forget', lambda p: KEYS.pop(p, None))): m = mock.patch.object(pull, target, new); m.start(); self.addCleanup(m.stop)

    def call(self, method, path, body=None, headers=None):
        c = http.client.HTTPConnection('127.0.0.1', d.PORT); c.request(method, path, json.dumps(body) if body is not None else None, {'X-Dashboard': '1', **(headers or {})}); r = c.getresponse(); out = r.read(); c.close(); return r, out

    def raw(self, path, data):
        c = http.client.HTTPConnection('127.0.0.1', d.PORT); c.request('POST', path, data, {'X-Dashboard': '1'}); r = c.getresponse(); r.read(); c.close(); return r

    @classmethod
    def setUpClass(cls): cls.server = d.Server(('127.0.0.1', d.PORT), d.Page); threading.Thread(target=cls.server.serve_forever, daemon=True).start()
    @classmethod
    def tearDownClass(cls): cls.server.shutdown(); cls.server.server_close()

    def test_posts_to_answer(self):
        pick = lambda n, **more: {'site': 'reddit', 'place': 'r/test', 'link': f'https://www.reddit.com/r/test/comments/{n}/a/', 'title': f'Question {n}', 'date': '2026-12-30', 'gist': 'g', 'draft': 'Try [app].', **more}
        file = lambda day, *picks: {'at': f'2026-12-{day}T15:45-08:00', 'read': 99, 'picks': list(picks)}
        self.addCleanup(setattr, pull, 'PASS', ''); pull.PASS = 'v'; KEYS['drive'] = {'one': file(30, pick(1), pick(2)), 'two': file(31, pick(3), pick(1, draft='Better.'))}
        self.assertEqual(d.pull_all()['answers'], 'ok'); a = d.build()['answers']; self.assertEqual(a['posts'][0]['title'], 'Question 3'); self.assertEqual(len(a['posts']), 3); by = {p['title']: p for p in a['posts']}
        self.assertEqual((by['Question 1']['draft'], by['Question 1']['found'], by['Question 1']['updated']), ('Better.', '2026-12-30', '2026-12-31')); self.assertEqual(a['runs']['2026-12-30']['read'], 99); self.assertNotIn('updated', by['Question 2'])
        # a file is opened once, and what he did outlives a better draft
        d.pull_all(); self.assertEqual(KEYS['opened'], ['one', 'two']); r, out = self.call('POST', '/answer', {'id': by['Question 1']['id'], 'did': 'replied'}); self.assertEqual(r.status, 200)
        KEYS['drive']['three'] = file(31, pick(1, draft='Best.')); d.pull_all(); p = next(p for p in d.build()['answers']['posts'] if p['title'] == 'Question 1'); self.assertEqual((p['draft'], p['did']), ('Best.', 'replied'))
        self.call('POST', '/answer', {'id': p['id'], 'did': 'undo'}); self.assertNotIn('did', next(x for x in d.build()['answers']['posts'] if x['id'] == p['id'])); self.assertEqual(self.call('POST', '/answer', {'id': 'nope', 'did': 'replied'})[0].status, 400); self.assertEqual(self.call('POST', '/answer', {'id': p['id'], 'did': 'post'})[0].status, 400)
        # what strangers write online ends up in these files, so a link only opens the site it names
        for bad in ('javascript:alert(1)', 'http://www.reddit.com/r/a', 'https://reddit.com.evil.com/r/a', 'https://evil.com/reddit.com', 'https://notreddit.com/r/a'): self.assertRaises(d.Wrong, d.answers_read, {'x': file(31, pick(9, link=bad))})
        self.assertRaises(d.Wrong, d.answers_read, {'x': file(31, pick(9, site='visajourney'))}); self.assertRaises(d.Wrong, d.answers_read, {'x': {'picks': []}}); self.assertRaises(d.Wrong, d.answers_read, {'x': file(31, pick(9, date='soon'))})
        # an empty day still says it looked, and one put up by hand arrives the same way
        r, out = self.call('POST', '/sync', {'files': {}, 'numbers': [], 'answers': {'hand': {'at': '2027-01-01T15:45-08:00', 'read': 5, 'picks': []}}}); self.assertEqual(r.status, 200); self.assertEqual(d.build()['answers']['runs']['2027-01-01']['read'], 5); self.assertIn('answers', json.loads(out))
        KEYS['drive'] = {'broken': file(31, {'site': 'reddit'})}; self.assertIn('needs a site', d.pull_all()['answers'])
        def shut(name, url, *x, **k):
            if 'drive/v3' in url: no = pull.Failed('Google Drive said no (403).'); no.code = 403; raise no
            return platform(name, url, *x, **k)
        with mock.patch.object(pull, 'ask', shut): self.assertIn("hasn't let the dashboard", d.pull_all()['answers'])

    def test_calendar(self):
        posts = d.build('2026-12-25')['posts']; plan = [p for p in posts if p['id'] != 'a']; self.assertEqual(len(plan), 360)
        self.assertTrue(all(p.get('script') for p in plan if p['slot'] == 'camera')); made = json.loads((HERE / 'posts.json').read_text()); self.assertEqual([p['title'] for p in plan if p['slot'] == 'ai' and not (p.get('voice') or p.get('script')) and p['id'] not in made], []); by = {p['id']: p for p in plan}
        soft = [p for p in plan if p.get('software')]; self.assertEqual(len(soft), 87); self.assertTrue(all(p['face'] and p['slot'] == 'misc' and p['need'] == [x for x in d.PLATFORMS if x != 'facebook' or not p.get('account')] and p['about'].startswith('It opens with: ') for p in soft)); self.assertEqual({p['date'] for p in soft if p.get('script')} >= {f'2027-01-{n:02}' for n in range(1, 11)}, True); self.assertEqual(sum(p['late'] for p in d.build('2026-12-27')['posts']), 8)

    def test_dated_posts_land_on_their_day(self):
        on = {p['title']: p['date'] for p in d.build('2026-12-25')['posts'] if p['slot'] in ('ai', 'camera')}
        for title, day in {'Vietnam: Tết is tomorrow': '2027-02-05', 'Eid is days away: send early': '2027-03-05', 'India: Holi is on Monday': '2027-03-19', 'Mexico: before Easter weekend': '2027-03-23', "Valentine's Day: flowers here, or money home": '2027-02-08'}.items(): self.assertEqual(on[title], day)

    def test_insights(self):
        now = 1800000000; day = 86400; base = now - 20 * day; posts, tt, ig = {}, {}, {}  # 20 posts, half at 6 pm and half at 9 am in Seattle; the evening ones get twice as many views on both platforms
        from datetime import datetime as D
        for n in range(20):
            at = int(D(2027, 1, 1 + n // 2, 18 if n % 2 else 9, tzinfo=d.PACIFIC).timestamp()); posts[str(n)] = {'slot': 'ai', 'links': {'tiktok': 'x', 'instagram': 'x'}}; tt[str(n)] = {'views': 10 if n % 2 else 5, 'up': at}; ig[str(n)] = {'views': 200 if n % 2 else 100, 'up': at}
        read = [{'platform': 'tiktok', 'posts': tt}, {'platform': 'instagram', 'posts': ig}]
        got = d.insights(posts, read, now); self.assertEqual(got['usual'], {'tiktok': 7.5, 'instagram': 150}); self.assertEqual({g['name']: g['usual'] for g in got['by']['time']}, {'Morning': 67, 'Evening': 133}); self.assertIn('evening do best', got['findings'][0]); self.assertEqual(len(got['airings']), 40)
        few = d.insights({k: posts[k] for k in '01'}, read, now); self.assertIn('Too early to say', few['findings'][0])
        self.assertEqual(d.insights(posts, read, tt['0']['up'] + 3600)['by']['time'], [])  # an hour up is too short to judge
        self.assertEqual(d.insights({}, [])['airings'], [])

    def test_trial_reels(self):
        at = 1800000000; p = lambda slot: {'slot': slot, 'links': {'instagram': 'x'}}; got = d.insights({'a': p('ai'), 'b': p('trial')}, [{'platform': 'instagram', 'posts': {'a': {'views': 10, 'up': at}, 'b': {'views': 900, 'up': at}}}], at + 2 * 86400)
        self.assertEqual(got['usual'], {'instagram': 10}); self.assertEqual(d.targets(p('trial')), ['instagram'])

    def test_times_come_from_the_platforms(self):
        self.assertEqual({pull.when('2026-12-26T00:00:03Z'), pull.when('2026-12-26T00:00:03+0000')}, {1798243203.0}); self.assertIsNone(pull.when(None))

    def test_docs(self):
        docs = json.loads(self.call('GET', '/data')[1])['docs']; self.assertEqual(len({x['id'] for x in docs}), len(docs)); self.assertGreaterEqual(len(docs), 10)
        for x in docs: self.assertRegex(x['id'], r'^[\w-]{40,50}$'); self.assertRegex(x['date'], r'^2\d{3}-\d\d-\d\d$'); self.assertTrue(x['title'] and x['about'] and x['group'])

    def test_nothing_the_wrong_size_gets_finished(self):
        import subprocess
        def draw(name, w, h): p = TMP / name; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=s={w}x{h}', '-frames:v', '1', str(p)], check=True); return p
        d.fits('2027-01-02-3', [draw('ok.jpg', 1080, 1350)]); d.fits('2027-01-02-1', [draw('ok.mp4', 1080, 1920)]); d.fits('2027-01-02-4', [draw('wide.mp4', 1920, 1080)])
        for i, files in (('2027-01-02-3', [draw('ok.jpg', 1080, 1350), draw('tall.jpg', 1080, 1440)]), ('2027-01-02-1', [draw('wide.mp4', 1920, 1080)]), ('2027-01-02-1', [])): self.assertRaises(d.Wrong, d.fits, i, files)

    def test_every_post_sends_the_same_reply(self):
        plan = json.loads((HERE / 'calendar.json').read_text())
        self.assertTrue(all('reply' in p for p in plan)); self.assertEqual(len({p['reply']['dm'] for p in plan}), 1)  # one message for every post, with the app and the website (D299)
        for link in ('https://app.remitbridgelabs.org/get', 'https://www.remitbridgelabs.org'): self.assertIn(link, plan[0]['reply']['dm'].split('\n'))
        for p in plan:
            if p.get('film') and not p.get('software'): self.assertIn('REMIT', p['script'], p['title'])  # anywhere: he says it near the start of day one

    def test_captions_are_two_sentences(self):
        for p in d.build('2026-12-25')['posts']:
            if not p.get('elsewhere'): continue  # what went up before December 25's evening keeps the caption it had
            for words in (p['caption'], p['elsewhere']): self.assertEqual(len(re.findall(r'[.?!](?=\s|$)', words.split(' #')[0])), 2, words)
            self.assertIn(f"Comment REMIT to get {p['reply']['gets']}.", p['caption']); self.assertNotIn('REMIT', p['elsewhere'])

    def test_youtube_titles_are_one_crisp_line(self):
        for p in d.build('2026-12-25')['posts']:
            if p['slot'] != 'carousel' and p.get('elsewhere'): self.assertRegex(p.get('youtube', ''), r'^(?!.*\.(?!\d))[^#?!]{8,60}( #\w+){2}$', p['id'])

    def test_songs_and_jobs(self):
        got = json.loads(self.call('GET', '/data')[1]); s = got['songs']; self.assertTrue(30 <= len(s['list']) <= 50); self.assertEqual(len({x['title'] for x in s['list']}), len(s['list'])); self.assertRegex(s['checked'], r'^2\d{3}-\d\d-\d\d$')
        for x in s['list']: self.assertTrue(x['title'] and x['artist'] and x['why'] and x['for'] in s['uses'] and x['from'] in s['from'])
        m = got['music']; self.assertEqual(len(m['list']), 9); self.assertTrue(m['steps'] and all(x['title'] and x['artist'] and x['where'] and x['use'] for x in m['list']))  # the songs for his own videos (D305, D307)
        left = [p for p in got['posts'] if p['state'] not in ('posted', 'skipped')]; known = {x['title'] for x in m['list']} | {x['title'] for x in s['list']}
        for p in left: self.assertTrue(p['tune']['kind'] in ('own', 'booked') or p['tune']['title'] in known, p['id'])  # every post says its song
        self.assertTrue(all(t in {x['title'] for x in m['list']} for k in ('camera', 'misc') for t in m['picks'][k]))
        for j in got['jobs']: self.assertTrue(j['title'] and j['about'] and j['when'] and j['kind'] in ('auto', 'post'))

    def state(self, i): return next(p['state'] for p in d.build('2026-12-25')['posts'] if p['id'] == i)

    def test_filming(self):
        i = '2027-01-01-2'; self.assertEqual(self.state(i), 'needs'); d.mark(i, 'filmed'); self.assertEqual(self.state(i), 'editing'); d.mark(i, 'unfilmed'); self.assertEqual(self.state(i), 'needs'); self.assertNotIn('filmed', d.kept('marks', dict)[i])
        self.assertEqual((self.state('2027-01-05-4'), self.state('2027-02-16-4')), ('needs', 'idea'))

    def test_nothing_goes_up_without_his_ok(self):
        i, link = '2027-01-02-1', 'https://www.tiktok.com/@r/video/5'; see = lambda: d.find(i)
        self.assertEqual(see()['state'], 'idea'); self.assertRaises(d.Wrong, d.mark, i, 'approve', see()['v']); self.assertRaises(d.Wrong, d.posted, i, 'tiktok', link)
        d.change(i, lambda e: e.__setitem__('made', '1')); self.assertEqual(see()['state'], 'review'); self.assertRaises(d.Wrong, d.allowed, i); self.assertRaises(d.Wrong, d.posted, i, 'tiktok', link)
        d.mark(i, 'approve', see()['v']); self.assertEqual(see()['state'], 'approved'); d.allowed(i)
        old = see()['v']; d.change(i, lambda e: e.__setitem__('caption', 'New words')); self.assertEqual(see()['state'], 'review')  # an old yes doesn't cover new words
        self.assertRaises(d.Wrong, d.mark, i, 'approve', old); self.assertRaises(d.Wrong, d.mark, i, 'change', see()['v'], ' '); d.mark(i, 'change', see()['v'], 'Slower'); self.assertEqual((see()['state'], see()['note']), ('changes', 'Slower')); self.assertRaises(d.Wrong, d.allowed, i)
        d.change(i, lambda e: e.__setitem__('made', '2')); self.assertEqual((see()['state'], see()['note']), ('review', 'Slower')); d.mark(i, 'approve', see()['v']); d.posted(i, 'tiktok', link); self.assertEqual(see()['state'], 'posted')
        d.posted('2027-01-02-2', 'tiktok', link, 'himself'); self.assertEqual(self.state('2027-01-02-2'), 'posted')
        for bad in (lambda: d.mark('nope', 'filmed'), lambda: d.mark(i, 'explode'), lambda: d.posted(i, 'tiktok', 'https://tiktok.com.evil.com/x'), lambda: d.posted(i, 'myspace', 'x')): self.assertRaises(d.Wrong, bad)

    def test_his_own_script(self):
        i = '2027-01-01-2'; see = lambda: d.find(i); old = see()['script']; self.assertNotIn('edited', see()); self.assertNotIn('seen', see())
        self.assertEqual(self.call('POST', '/mark', {'id': i, 'what': 'script', 'text': ' Okay so\r\nनमस्ते ' + 'word ' * 1500})[0].status, 200)
        self.assertTrue(see()['script'].startswith('Okay so\nनमस्ते word')); self.assertTrue(see()['edited']); self.assertEqual(see()['state'], 'needs'); self.assertIsNone(see()['seen'])
        for bad in ('', '  ', 'x' * 15001): self.assertRaises(d.Wrong, d.mark, i, 'script', None, bad)
        self.assertRaises(d.Wrong, d.mark, '2027-01-02-1', 'script', None, 'x'); self.assertRaises(d.Wrong, d.mark, 'a', 'script', None, 'x')
        d.mark(i, 'script', None, old); self.assertNotIn('edited', see()); d.mark(i, 'script', None, 'Mine'); d.mark(i, 'unscript'); self.assertEqual(see()['script'], old)

    def test_claude_reads_what_he_did(self):
        i = '2027-01-02-1'; d.change(i, lambda e: e.__setitem__('made', '1')); ask = lambda: json.loads(self.call('GET', '/news')[1]); self.assertEqual(ask(), [])
        d.mark(i, 'change', d.find(i)['v'], 'Slower'); self.assertEqual([(n['id'], n['did'], n['text']) for n in ask()], [(i, 'change', 'Slower')]); self.assertEqual(d.told(ask()), f'He wants a change to {i}: Slower')
        sync = lambda **k: json.loads(self.call('POST', '/sync', {'files': {}, 'numbers': [], **k})[1])['new']
        self.assertEqual(sync(), []); self.assertIsNone(d.find(i)['seen']); self.assertEqual(len(sync(read=True)), 1); self.assertTrue(d.find(i)['seen']); self.assertEqual((ask(), sync(read=True)), ([], []))
        d.mark(i, 'undo'); self.assertEqual(ask()[0]['did'], 'undo'); self.assertIsNone(d.find(i)['seen'])

    def test_he_can_ask_about_anything(self):
        i = '2027-01-01-2'; news = lambda: d.news(d.kept('marks', dict)); post = lambda **k: self.call('POST', '/mark', k)[0].status; old = d.find(i)['script']
        self.assertEqual([post(id=x, what='ask', text='Shorter') for x in (i, 'a', '2027-01-02-1', 'all')], [200] * 4); self.assertEqual([post(id=i, what='ask', text=' '), post(id='nope', what='ask', text='x'), post(id='all', what='filmed')], [400] * 3)
        self.assertEqual(d.find(i)['state'], 'needs'); self.assertEqual(d.build()['talk'][0]['text'], 'Shorter'); d.mark(i, 'script', None, 'Mine'); self.assertEqual(len(news()), 5)  # one thing never hides another
        new = news(); d.mark(i, 'ask', None, 'And funnier'); d.keep('marks', dict, lambda m: d.seen(m, new)); self.assertEqual([n['text'] for n in news()], ['And funnier']); self.assertIsNone(d.find(i)['seen'])
        self.assertEqual(self.call('POST', '/sync', {'files': {}, 'numbers': [], 'read': True, 'reply': {'id': i, 'text': 'Done'}})[0].status, 200); p = d.find(i)
        self.assertEqual([(t['who'], t['text']) for t in p['talk']], [('you', 'Shorter'), ('you', 'And funnier'), ('claude', 'Done')]); self.assertEqual(p['script'], 'Mine'); self.assertTrue(p['seen'])
        d.reply(i, 'New one', True); self.assertEqual(d.find(i)['script'], old); self.assertEqual(d.kept('marks', dict)[i]['before']['text'], 'Mine'); self.assertRaises(d.Wrong, d.reply, 'nope', 'x')

    def test_watch_waits_for_him(self):
        answers = [b'[]', OSError('asleep'), b'[{"id": "a", "did": "script", "text": ""}]']; out = io.StringIO()
        def go(path):
            a = answers.pop(0)
            if isinstance(a, Exception): raise a
            return a
        with mock.patch.object(d, 'visit', lambda link: go), mock.patch.object(d.time, 'sleep', lambda s: None), mock.patch('sys.stdout', out): d.watch('x')
        self.assertEqual((out.getvalue(), answers), ('He rewrote the script of a\n', []))

    def test_no_picture_until_it_is_made(self):
        (TMP / 'thumbs').mkdir(exist_ok=True); i = '2027-01-02-1'; (TMP / f'thumbs/{i}.jpg').write_bytes(b'x'); self.assertIsNone(d.find(i)['picture']); d.change(i, lambda e: e.__setitem__('made', '1')); self.assertIn(i, d.find(i)['picture'])

    def test_live_storage(self):
        box, sent = {}, []
        def ask(*c):  # what the database does with the two commands it is ever sent
            sent.append(c)
            if c[0] == 'GET': return box.get(c[1])
            _, script, one, name, text, want = c; assert (script, one) == (store.SAVE, '1'); now = box.get(name)
            if want == 'new' and now is not None or want not in ('', 'new') and (now is None or hashlib.sha1(now.encode()).hexdigest() != want): return 0
            box[name] = text; return 1
        with mock.patch.object(d, 'LIVE', True), mock.patch.object(d, 'PART', 4000), mock.patch.object(store, 'ask', ask):
            up = lambda name, raw: self.raw('/upload?name=' + name, raw).status; i, ready = '2027-01-01-2', '2027-01-02-1'
            self.assertEqual([up(n, b'x') for n in ('marks.json', 'media/a/7/0', 'media/../keys', 'thumbs/a/b')], [400] * 4); self.assertEqual((up('thumbs/a', b'\xff\x00pic'), up('thumbs/a', b'x' * (d.PART + 1))), (200, 400))
            start = {'marks': {i: {'filmed': 'then'}}, 'web': {}}; d.change(ready, lambda e: e.__setitem__('made', '1'))
            r, out = self.call('POST', '/sync', {'files': {'thumbs': {'a': {'v': 7}}, 'drive': {ready: 'https://drive.google.com/x', 'a': 'https://drive.google.com/a'}}, 'numbers': [{'at': '2026-12-24T20:00-08:00', 'platform': 'tiktok', 'followers': 1, 'posts': {'a': {'views': 3}}}], 'start': start}); self.assertEqual(r.status, 200)
            self.assertEqual(self.call('GET', d.find('a')['picture'])[1], b'\xff\x00pic'); self.assertEqual((d.find('a')['video'], d.find('a')['watch']), (None, None))  # it's up, so its links are enough
            self.assertEqual((d.find(ready)['video'], d.find(ready)['watch']), (None, 'https://drive.google.com/x')); self.assertEqual(self.call('GET', '/media/a.mp4')[0].status, 404)
            self.assertEqual(d.find(i)['state'], 'editing'); self.call('POST', '/mark', {'id': i, 'what': 'unfilmed'}); self.call('POST', '/sync', {'files': {}, 'numbers': [], 'start': start}); self.assertEqual(d.find(i)['state'], 'needs')  # an old copy never undoes a click
            box['n.json'] = '[]'; real, tries = ask, []
            def busy(*c):  # another click lands between the read and the save
                if c[0] == 'EVAL' and not tries: tries.append(1); box['n.json'] = '[1]'
                return real(*c)
            with mock.patch.object(store, 'ask', busy): self.assertEqual(store.edit('n.json', list, lambda v: v.append(2)), [1, 2])
            self.assertEqual({c[0] for c in sent}, {'GET', 'EVAL'})

    def test_he_reads_an_ai_script_before_it_is_recorded(self):
        early, i = '2027-02-25-1', '2027-02-26-1'; self.assertNotEqual(d.find(early)['state'], 'script'); self.assertTrue(d.voice(early))  # recorded before he asked for this
        p = d.find(i); self.assertEqual(p['state'], 'script'); self.assertRaises(d.Wrong, d.voice, i); self.assertRaises(d.Wrong, d.mark, i, 'read', 'old'); d.mark(i, 'read', p['w']); self.assertEqual((d.find(i)['state'], d.voice(i)), ('idea', p['script']))
        d.mark(i, 'script', None, 'My own words'); self.assertEqual(d.find(i)['state'], 'script'); d.mark(i, 'read', d.find(i)['w']); self.assertEqual(d.voice(i), 'My own words')  # his OK covers only the words he read
        d.mark(i, 'unread'); self.assertRaises(d.Wrong, d.voice, i); d.change(i, lambda e: e.__setitem__('made', '1')); self.assertEqual(d.find(i)['state'], 'review'); self.assertRaises(d.Wrong, d.voice, '2027-01-01-3')

    def test_readings_are_thinned(self):
        now = d.datetime.fromisoformat('2027-03-01T12:00-08:00'); every = [{'at': f'2027-0{m}-{day:02}T0{h}:00-08:00', 'platform': 'tiktok', 'posts': {}} for m, n in ((1, 31), (2, 28)) for day in range(1, n + 1) for h in (1, 9)]
        kept = d.thin(every, now); self.assertLess(len(kept), 26); self.assertEqual(kept[-1]['at'], '2027-02-28T09:00-08:00'); self.assertEqual(d.thin(kept, now), kept)

    def test_pull_every_platform(self):
        self.assertEqual(d.pull_all(), {})
        pull.connect('youtube', {'key': 'AIzaTestKey'}, 'http://h'); pull.connect('instagram', {'token': 'igtoken12345'}, 'http://h'); pull.connect('facebook', {'token': 'fbtoken12345'}, 'http://h')
        go = parse_qs(urlsplit(pull.connect('tiktok', {'key': 'clientkey1', 'secret': 'secret1234'}, 'http://h')).query); pull.tiktok_back({'state': go['state'][0], 'code': 'c'}, 'http://h'); self.assertEqual(go['redirect_uri'], ['http://h/tiktok/callback/'])
        self.assertEqual(go['code_challenge'][0], hashlib.sha256(KEYS['form']['code_verifier'].encode()).hexdigest()); self.assertEqual(KEYS['facebook'], {'token': 'page-token-page'})
        self.assertEqual(d.pull_all(), dict.fromkeys(pull.PULL, 'ok')); r = {x['platform']: x for x in d.kept('numbers', list)}
        self.assertEqual({k: (v['followers'], v['posts']['a']['views']) for k, v in r.items()}, {'tiktok': (5, 30), 'youtube': (3, 12), 'instagram': (7, 20), 'facebook': (7, 8)})
        self.assertNotIn('likes', r['youtube']['posts']['a']); self.assertEqual(d.pull_all(hours=12), {}); self.assertRaises(pull.Failed, pull.tiktok_back, {'state': 'made-up', 'code': 'c'}, 'http://h')
        KEYS['instagram']['since'] = 0; d.pull_all(); self.assertEqual(KEYS['instagram']['token'], 'renewed-token')

    def test_facebook_says_what_its_key_lacks(self):
        def lacking(granted): return lambda name, url, *a, **k: {'data': []} if url.endswith('/me/accounts') else {'data': [{'permission': p, 'status': 'granted'} for p in granted]}
        with mock.patch.object(pull, 'ask', lacking(['whatsapp_business_messaging', 'pages_show_list'])): self.assertRaisesRegex(pull.Failed, 'missing pages_read_engagement, read_insights', pull.connect, 'facebook', {'token': 'fbtoken12345'}, 'http://h')
        with mock.patch.object(pull, 'ask', lacking(['pages_show_list', 'pages_read_engagement', 'read_insights'])): self.assertRaisesRegex(pull.Failed, 'Pick that Page', pull.connect, 'facebook', {'token': 'fbtoken12345'}, 'http://h')
        self.assertNotIn('facebook', KEYS)

    def test_facebook_says_when_its_key_ends(self):
        soon = int(time.time()) + 3600; self.addCleanup(ENDS.clear); ENDS['fbtoken12345'] = soon
        self.assertRaisesRegex(pull.Failed, 'press Extend', pull.connect, 'facebook', {'token': 'fbtoken12345'}, 'http://h'); self.assertNotIn('facebook', KEYS)
        ENDS['fbtoken12345'] = soon + 60 * 86400; pull.connect('facebook', {'token': 'fbtoken12345'}, 'http://h'); self.assertEqual(d.pull_all()['facebook'], 'ok')
        ENDS['page-token-page'] = soon; self.assertIn('stops working on', d.pull_all()['facebook'])

    def test_one_platform_failing_leaves_the_rest(self):
        KEYS.update(youtube={'key': 'k'}, facebook={'token': 't'})
        def broken(name, *a, **k):
            if name == 'Facebook': raise pull.Failed('Facebook said no (190).')
            return platform(name, *a, **k)
        with mock.patch.object(pull, 'ask', broken): self.assertEqual(d.pull_all(), {'youtube': 'ok', 'facebook': 'Facebook said no (190).'})

    def test_websites(self):
        pull.connect('website', {'token': 'vercel-token-1'}, 'http://h'); d.web_read({'sites': {'main': {'since': '2026-08-13', 'visitors': 30, 'pageviews': 70, 'days': {'2026-11-01': [2, 5]}, 'countries': [['DE', 1, 1]]}}, 'people': {'accounts': 9}})
        self.assertEqual(d.pull_all(), {'website': 'ok'}); w = d.build()['web']; m = w['sites']['main']
        self.assertEqual((m['visitors'], m['days'], sorted(m['seen'])), (40, {'2026-11-01': [2, 5], '2026-12-26': [3, 8]}, ['DE', 'US']))  # old days and countries stay
        self.assertEqual(w['people']['accounts'], 9); self.assertEqual(d.pull_all(hours=12), {}); self.assertNotIn('vercel-token-1', json.dumps(d.build()))
        self.assertEqual({k: v for k, v in w['facts'].items() if k != 'at'}, {'prices': 500, 'routes': 2, 'companies': 1, 'articles': 28})
        for bad in ({}, {'x': 1}, {'facts': {'prices': -1}}, {'sites': {'other': {}}}, {'sites': {'main': {'since': '2026-08-13', 'visitors': -1, 'pageviews': 1}}}, {'people': {'accounts': 1.5}}, {'sites': {'main': {'since': '2026-08-13', 'visitors': 1, 'pageviews': 1, 'days': {'2026-12-26': [1]}}}}): self.assertRaises(d.Wrong, d.web_read, bad)
        with mock.patch.object(pull, 'ask', lambda *a, **k: {'data': 1}): said = d.pull_all(); self.assertIn('does not know', said['website']); self.assertIn('does not know', said['facts'])
        self.assertEqual(d.build()['web']['sites']['main']['visitors'], 40)

    def test_instagram_renews_itself(self):
        day = 86400; now = time.time(); asked = []
        def ask(name, url, *a, **k): asked.append(url); return platform(name, url, *a, **k)
        def no(name, url, *a, **k):
            if 'refresh' in url: raise pull.Failed('Instagram said no (400).')
            return platform(name, url, *a, **k)
        for age, ends, renews in ((.5, None, False), (1.5, None, True), (3, now + 57 * day, False), (8, now + 52 * day, True)):
            KEYS['instagram'] = {'token': 'old', 'since': now - age * day, **({'ends': ends} if ends else {})}; asked.clear()
            with mock.patch.object(pull, 'ask', ask): pull.instagram({})
            self.assertEqual((any('refresh' in u for u in asked), KEYS['instagram']['token']), (renews, 'renewed-token' if renews else 'old'))
        self.assertGreater(pull.instagram_ends(), now + 59 * day)
        KEYS['instagram'] = {'token': 'old', 'since': now - 50 * day}  # it won't renew, but it still works: keep reading, and warn him in time
        with mock.patch.object(pull, 'ask', no): said = d.pull_all(only='instagram')
        self.assertIn('stops working on', said['instagram']); self.assertEqual(KEYS['instagram']['token'], 'old'); self.assertEqual(d.build()['readings'][-1]['followers'], 7)

    def test_growth(self):
        from datetime import date
        self.assertEqual(pull.growth(have={'2026-09-30'}, today=date(2026, 10, 3)), {'2026-10-01': 500, '2026-10-02': 500}); d.web_read({'growth': {'2026-10-01': 5}}); self.assertEqual(d.build()['web']['growth'], {'2026-10-01': 5})
        self.assertRaises(d.Wrong, d.web_read, {'growth': {'2026-10-01': -5}})

    def test_favicon(self):
        for f, kind in (('favicon.ico', 'image/x-icon'), ('favicon.svg', 'image/svg+xml'), ('apple-touch-icon.png', 'image/png')): res, out = self.call('GET', f'/{f}'); self.assertEqual((res.status, res.getheader('Content-Type')), (200, kind)); self.assertIn(f, (HERE / 'vercel.json').read_text())

    def test_downloads(self):
        from cryptography.hazmat.primitives import hashes, serialization as s
        from cryptography.hazmat.primitives.asymmetric import ec, rsa, utils
        from datetime import date
        pem = lambda k: k.private_bytes(s.Encoding.PEM, s.PrivateFormat.PKCS8, s.NoEncryption()).decode(); a, g = ec.generate_private_key(ec.SECP256R1()), rsa.generate_private_key(65537, 2048)
        un = lambda x: base64.urlsafe_b64decode(x + '=' * (-len(x) % 4)); mine = {'issuer': '0' * 36, 'id': 'ABCDE12345', 'vendor': '12345678', 'key': pem(a)}
        pull.connect('apple', mine, 'http://h'); self.assertLess(len(KEYS['days']), 6); h, c, sig = KEYS['bearer'].split(' ')[1].split('.'); sig = un(sig)
        a.public_key().verify(utils.encode_dss_signature(int.from_bytes(sig[:32], 'big'), int.from_bytes(sig[32:], 'big')), f'{h}.{c}'.encode(), ec.ECDSA(hashes.SHA256())); self.assertEqual(json.loads(un(h)), {'alg': 'ES256', 'typ': 'JWT', 'kid': 'ABCDE12345'}); self.assertEqual(json.loads(un(c))['aud'], 'appstoreconnect-v1')
        self.assertEqual(pull.apple(today=date(2026, 11, 16)), {'2026-11-09': 0, '2026-11-10': 5, '2026-11-11': 0})  # only first downloads of this app, and the last days wait for their report
        KEYS['days'] = []; pull.apple(have={'2026-11-09', '2026-11-10', '2026-11-11'}, today=date(2026, 11, 16)); self.assertEqual(sorted(KEYS['days']), ['2026-11-12', '2026-11-13', '2026-11-14', '2026-11-15'])
        self.assertFalse(pull.connected()['google']); self.assertRaisesRegex(pull.Failed, 'only read on the live', pull.google)
        self.addCleanup(setattr, pull, 'PASS', ''); self.call('GET', '/news', headers={'x-vercel-oidc-token': 'from-vercel'}); self.assertEqual(pull.google(), {'2026-11-05': 1, '2026-11-06': 0}); self.assertEqual((KEYS['pass'], KEYS['scope']), ('from-vercel', ['https://www.googleapis.com/auth/devstorage.read_only']))
        def shut(name, url, *x, **k):
            if 'storage.googleapis' in url: no = pull.Failed('Google Play said no (403).'); no.code = 403; raise no
            return platform(name, url, *x, **k)
        with mock.patch.object(pull, 'ask', shut): self.assertRaisesRegex(pull.Failed, 'tried again every day', pull.google)
        KEYS['good'] = False; self.assertRaisesRegex(pull.Failed, 'nothing was counted', pull.google); KEYS['good'] = True
        for p, k in (('apple', {**mine, 'key': pem(g)}), ('apple', {**mine, 'key': 'x'}), ('apple', {**mine, 'vendor': 'x'})): self.assertRaises(pull.Failed, pull.connect, p, k, 'http://h')
        self.assertEqual({k: d.pull_all()[k] for k in ('apple', 'google')}, {'apple': 'ok', 'google': 'ok'}); page = d.build(); self.assertTrue(page['connected']['google']); self.assertEqual(sum(page['web']['stores']['apple']['days'].values()), 5); self.assertNotIn('PRIVATE', json.dumps(page)); self.assertNotIn('from-vercel', json.dumps(page))
        self.assertEqual(d.pull_all(hours=12), {}); self.assertRaises(d.Wrong, d.web_read, {'stores': {'apple': {'2026-11-10': -1}}})

    def test_ads(self):
        from cryptography.hazmat.primitives import hashes, serialization as s
        from cryptography.hazmat.primitives.asymmetric import ec, utils
        from datetime import date
        self.addCleanup(lambda: [pull.forget(k) for k in ('ads', 'ads-waiting')]); ids = {'client': 'SEARCHADS.' + 'a' * 36, 'team': 'SEARCHADS.' + 'b' * 36, 'id': 'c' * 36}
        self.assertRaisesRegex(pull.Failed, 'Make the key first', pull.connect, 'ads', ids, 'http://h')
        shown = json.loads(self.call('POST', '/adkey', {})[1])['key']; self.assertIn('BEGIN PUBLIC KEY', shown); self.assertNotIn('PRIVATE', shown); self.assertEqual(pull.ads_key(), shown)
        KEYS['account'] = False; self.assertRaisesRegex(pull.Failed, 'API role', pull.connect, 'ads', ids, 'http://h'); KEYS['account'] = True; self.assertFalse(pull.connected()['ads']); self.assertEqual(pull.ads_key(), shown)
        pull.connect('ads', ids, 'http://h'); self.assertTrue(pull.connected()['ads']); self.assertIsNone(pull.recall('ads-waiting'))
        un = lambda x: base64.urlsafe_b64decode(x + '=' * (-len(x) % 4)); h, c, sig = KEYS['ads-form']['client_secret'].split('.'); sig = un(sig)
        s.load_pem_public_key(shown.encode()).verify(utils.encode_dss_signature(int.from_bytes(sig[:32], 'big'), int.from_bytes(sig[32:], 'big')), f'{h}.{c}'.encode(), ec.ECDSA(hashes.SHA256())); c = json.loads(un(c)); self.assertEqual((c['sub'], c['iss'], c['aud']), (ids['client'], ids['team'], 'https://appleid.apple.com'))
        want = {'2027-01-04': [100, 5, 2, 855], '2027-01-05': [0, 0, 0, 0], '2027-01-06': [5, 0, 0, 0]}  # both campaigns together, from the first day anybody saw one
        self.assertEqual(pull.ads(today=date(2027, 1, 6)), want); body, head = KEYS['asked']; self.assertEqual(head['X-AP-Context'], 'adAccountId=77'); self.assertEqual((body['timeRange']['start'], body['timeRange']['end']), ('2026-12-28', '2027-01-06'))
        pull.ads(today=date(2027, 6, 1)); self.assertEqual(KEYS['asked'][0]['timeRange']['start'], '2027-03-04')
        KEYS['money'] = 'EUR'; self.addCleanup(KEYS.pop, 'money', None); self.assertRaisesRegex(pull.Failed, 'another currency', pull.ads); KEYS['money'] = 'USD'
        self.assertEqual(d.pull_all(only='ads'), {'ads': 'ok'}); self.assertNotIn('ads', d.pull_all(hours=12)); self.assertNotIn('PRIVATE', json.dumps(d.build()))
        d.web_read({'ads': want}); self.assertEqual(d.build()['web']['ads']['days'], want); self.assertRaises(d.Wrong, d.web_read, {'ads': {'2027-01-04': [1, 2, 3]}}); self.assertRaises(d.Wrong, d.web_read, {'ads': {'2027-01-04': [1, 2, 3, 8.5]}})

    def test_readings_are_checked(self):
        for bad in ({'views': 3}, {'posts': {'a': {'views': -1}}}, {'posts': {'a': {'views': 1.5}}}, {'posts': {'a': {'smiles': 1}}}, {'posts': {'b': {'views': 1}}}, {'followers': True}): self.assertRaises(d.Wrong, d.read, 'tiktok', bad)
        d.read('tiktok', {'posts': {'a': {'views': 9}}}); self.assertIn('9 views to 4', d.read('tiktok', {'posts': {'a': {'views': 4}}})[0])

    def test_only_this_page_gets_in(self):
        self.assertEqual(self.call('GET', '/data')[0].status, 200); self.assertEqual(self.call('GET', '/data', headers={'Host': 'evil.com'})[0].status, 403)
        self.assertEqual(self.call('POST', '/mark', {'id': '2027-01-01-2', 'what': 'filmed'}, {'X-Dashboard': '0'})[0].status, 403)
        r, out = self.call('POST', '/mark', {'id': 'x', 'what': 'filmed'}); self.assertEqual(r.status, 400); self.assertIn('No post has the id', json.loads(out)['error'])
        for path in ('/media/../posts.json', '/thumbs/%2e%2e/numbers.json', '/data/numbers.json', '/dashboard.py'): self.assertEqual(self.call('GET', path)[0].status, 404)
        self.assertEqual(self.call('POST', '/connect', {'platform': 'youtube', 'keys': {'key': 'a b'}})[0].status, 400); self.assertEqual(self.call('POST', '/mark', [1])[0].status, 400)

    def test_videos_can_jump(self):
        (TMP / 'media/a.mp4').write_bytes(bytes(range(100))); get = lambda rng: self.call('GET', '/media/a.mp4', headers={'Range': rng} if rng else {})
        r, out = get('bytes=10-19'); self.assertEqual((r.status, out, r.headers['Content-Range']), (206, bytes(range(10, 20)), 'bytes 10-19/100')); self.assertEqual(len(get('bytes=90-')[1]), 10); self.assertEqual(get('bytes=-5')[1], bytes(range(95, 100))); self.assertEqual(get('')[0].status, 200); self.assertEqual(get('bytes=200-')[0].status, 416)


if __name__ == '__main__': unittest.main()
