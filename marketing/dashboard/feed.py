#!/usr/bin/env python3
"""RemitTok: the list of our own videos that the app and remitbridgelabs.org scroll through (DECISIONS.md D246).

  feed.py                        rebuild site/videos from what is up, then commit and push it
  feed.py check                  say what would change, write nothing
  feed.py learn <id> [yes|no]    show a video in Learn too, or don't. A video about a blog post is in Learn without asking

Run it after "dashboard.py posted". Only videos that are already up somewhere get in, so Angad's OK on a post covers this too. It writes
site/videos/feed.json, a 720p copy of each video and its picture. The app and the website read that address, so a new video shows up in both
without a new app version. The copies are ours, so watching one tells nobody else, which is what the privacy policy promises.

One entry: id, title, line, date, seconds, tall (true for a phone-shaped one), learn, blog (the post it explains, or null), video (null when it only
plays on YouTube), poster, and links to it on each platform."""
import hashlib, json, re, shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dashboard as d

OUT = d.HERE.parents[1] / 'site/videos'
BASE = 'https://app.remitbridgelabs.org/videos'  # move the files somewhere bigger later by changing this and copying them there
NOT_IN_GIT = {'story'}  # his family's photos are in it, and the repo is public (D220)


def line(caption):
    """The caption he approved, without what only makes sense on a platform: hashtags, the link, "on the App Store"."""
    text = re.sub(r'Comment REMIT\b[^.!?]*[.!?]?', '', re.sub(r'#\w+', '', caption or ''))  # nobody can comment in the app
    text = re.sub(r"((It's|The app is) free:\s*)?https?://\S+", '', text)
    text = re.sub(r'RemitBridge, on the App Store and Google Play\.?', '', text)
    text = re.sub(r'[^.?!]*\bin the comments\b[.?!]?', '', text)  # there are none here
    return re.sub(r'\s+', ' ', text).strip()


def in_learn(p):
    return bool(p.get('learn', p.get('blog')))


def wanted():
    """Every video that is up, newest first."""
    planned = {p['id']: p for p in d.load(d.CALENDAR, [])}
    posts = [{**planned.get(i, {}), **p, 'id': i} for i, p in d.load(d.POSTS, {}).items() if p.get('links')]
    return sorted((p for p in posts if p.get('slot') not in ('carousel', 'trial') and not p.get('software')), key=lambda p: (p['date'], p['id']), reverse=True)


def shrink(source, out):
    part = out.with_suffix('.part.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', source, '-vf', "scale='if(gt(iw,ih),1280,720)':-2,fps=30", '-c:v', 'libx264', '-preset', 'slow', '-crf', '27',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', part], check=True)
    part.replace(out)


def shape(path):
    got = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', path], check=True, capture_output=True).stdout)
    s = got['streams'][0]; return s['height'] > s['width'], round(float(got['format']['duration']))


def address(path): return f'{BASE}/{path.name}?v={hashlib.sha256(path.read_bytes()).hexdigest()[:8]}'


def entry(p):
    i = p['id']; source, picture = d.DATA / f'media/{i}.mp4', d.DATA / f'thumbs/{i}.jpg'; video, poster = OUT / f'{i}.mp4', OUT / f'{i}.jpg'
    if not source.exists() and not video.exists(): raise d.Wrong(f'{i} is up, but there is no {source}.')
    if i not in NOT_IN_GIT and source.exists() and (not video.exists() or video.stat().st_mtime < source.stat().st_mtime): shrink(source, video)
    if picture.exists() and (not poster.exists() or poster.read_bytes() != picture.read_bytes()): shutil.copyfile(picture, poster)
    if not poster.exists(): raise d.Wrong(f'{i} has no picture. Put one at {picture}.')
    if i in NOT_IN_GIT and 'youtube' not in p['links']: raise d.Wrong(f'{i} can only play on YouTube, and it has no YouTube link.')
    tall, seconds = shape(video if video.exists() else source); says = line(p.get('caption'))
    return {'id': i, 'title': p['title'], 'line': '' if says.rstrip('.') == p['title'].rstrip('.') else says, 'date': p['date'], 'seconds': seconds, 'tall': tall, 'learn': in_learn(p), 'blog': p.get('blog'),
            'video': None if i in NOT_IN_GIT else address(video), 'poster': address(poster), 'links': p['links']}


def make():
    OUT.mkdir(parents=True, exist_ok=True); videos = [entry(p) for p in wanted()]; keep = {v['id'] for v in videos}
    for f in [*OUT.glob('*.mp4'), *OUT.glob('*.jpg')]:
        if f.stem not in keep: f.unlink(); print('Took out', f.name)
    d.save(OUT / 'feed.json', {'videos': videos}); return videos


if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        if not a:
            for v in make(): print(f"{v['id']:14} {'tall' if v['tall'] else 'wide'} {v['seconds']:4}s {'learn' if v['learn'] else '     '} {v['title']}")
        elif a == ['check']:
            there = {v['id'] for v in d.load(OUT / 'feed.json', {'videos': []})['videos']}; now = {p['id'] for p in wanted()}
            print('To add:', ', '.join(sorted(now - there)) or 'none'); print('To take out:', ', '.join(sorted(there - now)) or 'none')
        elif a[0] == 'learn' and len(a) in (2, 3) and a[-1] != 'learn':
            yes = len(a) == 2 or a[2] == 'yes'; d.change(a[1], lambda e: e.__setitem__('learn', yes)); print(a[1], 'is in Learn now' if yes else 'stays out of Learn', '(run feed.py to publish)')
        else: raise SystemExit(__doc__)
    except d.Wrong as e: raise SystemExit(str(e))
