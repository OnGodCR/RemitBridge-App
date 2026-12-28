"""python3 -m unittest test_feed, in this folder. A throwaway folder and pretend videos: nothing real is read or changed."""
import json, tempfile, unittest
from pathlib import Path
from unittest import mock

import feed

UP = {'youtube': 'https://www.youtube.com/watch?v=abc'}


class Feed(unittest.TestCase):
    def setUp(self):
        t = Path(tempfile.mkdtemp()); [(t / k).mkdir(parents=True) for k in ('data/media', 'data/thumbs')]; self.t = t
        for target, name, new in ((feed.d, 'DATA', t / 'data'), (feed.d, 'POSTS', t / 'posts.json'), (feed.d, 'CALENDAR', t / 'calendar.json'), (feed, 'OUT', t / 'out'),
                                  (feed, 'shrink', lambda a, b: b.write_bytes(a.read_bytes())), (feed, 'shape', lambda p: (True, 20))):
            m = mock.patch.object(target, name, new); m.start(); self.addCleanup(m.stop)

    def posts(self, plan=(), **done):
        (self.t / 'posts.json').write_text(json.dumps(done)); (self.t / 'calendar.json').write_text(json.dumps(list(plan)))
        for i in done: (self.t / f'data/media/{i}.mp4').write_bytes(b'film ' + i.encode()); (self.t / f'data/thumbs/{i}.jpg').write_bytes(b'picture')

    def test_only_what_is_up_gets_in(self):
        self.posts(up={'title': 'Up', 'date': '2027-01-01', 'links': UP}, made={'title': 'Waiting for his OK', 'date': '2027-01-02', 'made': 'x'},
                   cards={'title': 'Pictures', 'date': '2027-01-03', 'slot': 'carousel', 'links': UP})
        self.assertEqual([v['id'] for v in feed.make()], ['up'])

    def test_a_video_about_a_blog_post_is_in_learn_unless_told_otherwise(self):
        p = {'title': 'T', 'date': '2027-01-01', 'links': UP}
        self.posts(plan=[{'id': 'x', 'blog': 4}, {'id': 'y', 'blog': 5}], x=p, y={**p, 'learn': False}, z=p, w={**p, 'learn': True})
        self.assertEqual({v['id']: v['learn'] for v in feed.make()}, {'x': True, 'y': False, 'z': False, 'w': True})

    def test_the_story_never_reaches_git(self):
        self.posts(story={'title': 'S', 'date': '2027-01-01', 'links': UP}); v = feed.make()[0]
        self.assertIsNone(v['video']); self.assertFalse((feed.OUT / 'story.mp4').exists())

    def test_no_comment_remit_in_the_app(self):
        self.assertEqual(feed.line("So who wins? Comment REMIT to get the lab's website. #fintech"), 'So who wins?')

    def test_trial_reels_stay_out(self):
        p = {'title': 'T', 'date': '2027-01-01', 'links': UP}; self.posts(a=p, b={**p, 'slot': 'trial'}); self.assertEqual([v['id'] for v in feed.make()], ['a'])

    def test_a_video_that_came_down_leaves(self):
        p = {'title': 'T', 'date': '2027-01-01', 'links': UP}; self.posts(a=p, b=p); feed.make(); self.posts(a=p); feed.make()
        self.assertEqual(sorted(f.name for f in feed.OUT.iterdir()), ['a.jpg', 'a.mp4', 'feed.json'])

    def test_captions_lose_what_only_a_platform_needs(self):
        self.assertEqual(feed.line("Look at the rate. It's free: https://app.remitbridgelabs.org #money #home"), 'Look at the rate.')
        self.assertEqual(feed.line('A or B? RemitBridge, on the App Store and Google Play #x'), 'A or B?')
        self.assertEqual(feed.line('One price matters. If you want to know more, ask me in the comments #x'), 'One price matters.')


if __name__ == '__main__': unittest.main()
