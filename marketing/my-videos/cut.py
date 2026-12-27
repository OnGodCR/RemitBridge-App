"""Cuts one of Angad's own videos: his takes, a plain caption, real stock footage and photos, a few words on screen. Nothing slides, bounces or zooms (D273).

  uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 [final]

A day is a small file such as day01.py. Its footage and videos stay in work/, which never goes to GitHub.
Word times come from ../dilemmas/words.py, run on the clips. `plan` prints the times and draws nothing; `listen` makes only the sound.
"""
import importlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H, FPS, SR = 1080, 1920, 30000/1001, 48000
here = Path(__file__).parent; day = importlib.import_module(sys.argv[1]); final = 'final' in sys.argv; work = here/'work'/day.WORK; tmp = work/'tmp'; tmp.mkdir(exist_ok=True)
FONT = '/System/Library/Fonts/HelveticaNeue.ttc'  # 0 regular, 1 bold, 10 medium
font = lambda size, i=1: ImageFont.truetype(FONT, size, index=i)
run = lambda *a: subprocess.run([str(x) for x in a], check=True)
fr = lambda t: round(t*FPS)
MIRROR_BACK = 'hflip,' if getattr(day, 'MIRRORED', True) else ''  # his phone's front camera films a mirror; a teleprompter app doesn't
GRADE = "curves=all='0/0 0.12/0.115 0.25/0.27 0.5/0.57 0.75/0.83 1/1',eq=saturation=1.08,colorbalance=rm=.015:bm=-.02"
SOUND = 'adeclip=w=55:o=75,highpass=f=75,afftdn=nr=8:nf=-42,equalizer=f=280:t=q:w=1:g=-1.5,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160,loudnorm=I=-14:TP=-1.5:LRA=8'

# --- The timeline: every cut sits on a frame, so picture and sound can't drift apart.
shots, voice, captions, t, at = [], [], [], 0, {}  # at: (which take, word number) -> frame it is said on
for take in day.TALK:
    clip, a, b, looks, lines = take[:5]; more = take[5] if len(take) > 5 else {}
    f = work/'clips'/f'{day.CLIP}{clip}.mp4'; a, n = fr(a), fr(b)-fr(a); words = json.loads(f.with_suffix('.json').read_text()); start, name = t, more.get('name', clip)
    when = lambda x: min(max(start+fr(x)-a, start), start+n)
    hush = fr(more.get('hush', 0)); full = n+hush  # hush: a breath of the room's own sound after a take that ran straight on. Needs something on top of his face.
    for k, (x, look) in enumerate(looks):
        s = when(x) if k else start; e = when(looks[k+1][0]) if k+1 < len(looks) else start+full
        shots.append([s, e, 'him', f, a+s-start, look, more.get('hide')])
    voice.append((f, a, n, hush, more.get('tone'), more.get('out', .03)))
    for i2, w in enumerate(words): at[name, i2] = when(w[0])
    i = lines[0]
    for line in lines[1]:
        first, out = i, []
        for w in line.split():
            m = re.fullmatch(r'(.+)~(\d)', w); i += int(m[2]) if m else 1; out.append((m[1] if m else w).replace('_', ' '))
        captions.append([when(words[first][0]), when(words[i-1][1]), ' '.join(out).replace('- ', '-'), *(lines[2:] or [(day.CAPTION_Y, day.CAPTION_SIZE)])])
    assert i == len(words) or lines[0] or more.get('part') or len(words)-i < 8, (clip, 'the captions stop at word', i, 'of', len(words)); t += full
total = t
for c, d in zip(captions, captions[1:]): c[1] = d[0] if d[0]-c[1] < 14 else c[1]+6  # hold the line until the next one, over small gaps
captions[-1][1] = min(total, captions[-1][1]+12)

# --- What goes over him. Footage cuts into the picture; photos, insets (a still picture in part of the frame) and words are drawn on top.
spot = lambda p: at[p[0]] + fr(p[1])
over = sorted(((spot(s), min(total, spot(e)), kind, what) for s, e, kind, what in day.STILLS), key=lambda x: x[0])
def footage(path):
    if (here/path).exists(): return here/path
    if final: sys.exit(f'{path} is missing')
    print('Not here yet, so the draft has a grey picture for', path); f = tmp/'grey.mp4'
    if not f.exists(): run('ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=0x777777:s={W}x{H}:r=30:d=9', '-pix_fmt', 'yuv420p', f)
    return f
def cut_in(shots, s, e, new):
    out = []
    for q in shots:
        a, b = q[0], q[1]
        if b <= s or a >= e: out.append(q); continue
        if a < s: out.append([a, s, *q[2:]])
        if b > e: out.append([e, b, *q[2:4], q[4]+(e-a if q[2] == 'him' else 0), *q[5:]])
    return sorted(out+[[s, e, *new]], key=lambda q: q[0])
for s, e, kind, what in over:
    if kind == 'footage':  # a flash of his face under 0.8 s between two shots looks like a mistake, so the footage runs up to the next cut
        near = [q[1] for q in shots if q[0] <= e < q[1] and q[1]-e < 24]; e = near[0] if near else e; near = [q[0] for q in shots if q[0] < s < q[1] and s-q[0] < 24]; s = near[0] if near else s
        shots = cut_in(shots, s, e, ['footage', footage(what['path']), what.get('at', 0), what, None])
assert shots[0][0] == 0 and shots[-1][1] == total and all(p[1] == q[0] for p, q in zip(shots, shots[1:])), 'a hole in the picture'
(work/'over.json').write_text(json.dumps([[s/FPS, k, ''] for s, e, k, w in over]+[[spot(x[0])/FPS, x[1], ''] for x in getattr(day, 'SOUNDS', [])]))  # for effects.py
if 'plan' in sys.argv or not final:
    print(round(total/FPS, 1), 's'); print(' / '.join(f'{a/FPS:.1f} {x}' for a, b, x, _ in captions)); print('Footage and photos:', [(round(s/FPS, 1), round((e-s)/FPS, 1), k, w.get('path', '')) for s, e, k, w in over if k != 'words'])
    short = [(round(q[0]/FPS, 1), q[1]-q[0]) for q in shots if q[1]-q[0] < 24]; print('Under 0.8 s, which looks choppy:', short)
if 'plan' in sys.argv: sys.exit()

# --- Sound: each take whole, a soft edge where it ends, and the room's own quiet under any pause.
def hear(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
track = np.zeros(round(total/FPS*SR)+SR//10, np.float32); p = 0; ears = {}
for f, a, n, hush, tone, out in voice:
    x = ears[f] if f in ears else ears.setdefault(f, hear(f)); s = round(a/FPS*SR); e = s+round(n/FPS*SR); whole = e-s+round(hush/FPS*SR); y = np.zeros(whole, np.float32); z = x[s:e].copy(); lead, tail = int(.012*SR), int(out*SR)
    z[:lead] *= np.linspace(0, 1, lead); z[-tail:] *= np.cos(np.linspace(0, np.pi/2, tail)); y[:len(z)] = z
    if hush:
        room = x[round(tone[0]*SR):round(tone[1]*SR)]; room = np.concatenate([room, room[::-1]]); q = np.resize(room, whole-len(z)+tail); q[:tail] *= np.sin(np.linspace(0, np.pi/2, tail)); y[len(z)-tail:] += q
    q = round(p/FPS*SR); track[q:q+whole] += y; p += n+hush
(tmp/'voice.f32').write_bytes(track[:round(total/FPS*SR)].tobytes())

if 'listen' in sys.argv: run('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', tmp/'voice.f32', '-af', SOUND, '-ar', SR, work/'listen.wav'); sys.exit()

# --- One see-through picture for every moment something on top changes.
def write(d, y, text, size, i=1, x=None, anchor='mm', spacing=1.16):
    for line in text.split('\n'): d.append((x if x is not None else W/2, y, line, font(size, i), anchor)); y += size*spacing
def page(items, photo=None, insets=()):
    im = photo.copy().convert('RGBA') if photo else Image.new('RGBA', (W, H))
    for x, y, pic, soft in insets: im.alpha_composite(soft); im.alpha_composite(pic, (x, y))
    shade = Image.new('RGBA', (W, H)); s = ImageDraw.Draw(shade)
    for x, y, l, f, an in items: s.text((x, y+2), l, font=f, fill=(0, 0, 0, 200), anchor=an, stroke_width=4, stroke_fill=(0, 0, 0, 165))
    im = Image.alpha_composite(im, shade.filter(ImageFilter.GaussianBlur(8))); g = ImageDraw.Draw(im)
    for x, y, l, f, an in items: g.text((x, y), l, font=f, fill='white', anchor=an)
    return im
def fill(path, cx=.5, cy=.5, zoom=1):
    im = Image.open(here/path if (here/path).exists() else work/path).convert('RGB'); k = max(W/im.width, H/im.height)*zoom; im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)
    x, y = round((im.width-W)*cx), round((im.height-H)*cy); return im.crop((x, y, x+W, y+H))
def small(path, box, crop=None, radius=26):  # box: x, y, width, height on the screen. crop: left, top, right, bottom in the picture's own pixels.
    x, y, w, h = box; im = Image.open(here/path if (here/path).exists() else work/path).convert('RGBA'); im = im.crop(crop) if crop else im; k = max(w/im.width, h/im.height)
    im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); l, t = (im.width-w)//2, (im.height-h)//2; im = im.crop((l, t, l+w, t+h))
    big = Image.new('L', (w*4, h*4)); ImageDraw.Draw(big).rounded_rectangle((0, 0, w*4-1, h*4-1), radius*4, fill=255); im.putalpha(ImageChops.multiply(im.getchannel('A'), big.resize((w, h), Image.LANCZOS)))
    soft = Image.new('L', (W, H)); soft.paste(im.getchannel('A').point(lambda v: v*.45), (x, y+6)); shade = Image.new('RGBA', (W, H)); shade.putalpha(soft.filter(ImageFilter.GaussianBlur(14))); return x, y, im, shade
loaded = {id(w): fill(**w) if k == 'photo' else small(**w) for _, _, k, w in over if k in ('photo', 'inset')}
marks = sorted({0, total, *(x for c in captions for x in c[:2]), *(x for s in over for x in s[:2])}); marks = [m for m in marks if 0 <= m <= total]; listing = []
for k, (s, e) in enumerate(zip(marks, marks[1:])):
    items, photo, quiet, insets = [], None, False, []
    for a, b, kind, what in over:
        if a <= s < b:
            if kind == 'photo': photo = loaded[id(what)]
            elif kind == 'inset': insets.append(loaded[id(what)])
            elif kind == 'words':
                for line in what: write(items, *line)
            else: quiet = quiet or what.get('quiet')  # a page of text: no caption on top of it
    for a, b, text, (y, size) in captions:
        if a <= s < b and not quiet: write(items, y, text, size)
    page(items, photo, insets).save(tmp/f'top{k:03}.png', compress_level=1); listing.append(f"file 'top{k:03}.png'\nduration {(e-s)/FPS:.6f}")
(tmp/'top.txt').write_text('\n'.join(listing)+f"\nfile 'top{len(marks)-2:03}.png'\n")

# --- Picture.
parts, chain = [], []
for k, (s, e, kind, f, a, look, hide) in enumerate(shots):
    n = e-s
    if kind == 'him':
        zoom, cx, cy = look; w, h = round(W/zoom/2)*2, round(H/zoom/2)*2; x, y = min(max(round(cx-w/2), 0), W-w), min(max(round(cy-h/2), 0), H-h)
        parts += ['-ss', f'{max(0, (a-.5)/FPS):.5f}', '-t', f'{(n+3)/FPS:.5f}', '-i', f]; blur = ''
        if hide: X, Y, w2, h2 = hide; blur = f',split[p{k}][q{k}];[q{k}]crop={w2}:{h2}:{X}:{Y},gblur=sigma=9[r{k}];[p{k}][r{k}]overlay={X}:{Y}'
        size = '' if zoom == 1 else f',crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos'
        chain.append(f'[{k}:v]trim=end_frame={n},setpts=PTS-STARTPTS,{MIRROR_BACK}scale={W}:{H}:flags=lanczos{blur}{size},{GRADE},setsar=1,format=yuv420p[v{k}]')
    else:
        cx, z = look.get('cx', .5), look.get('zoom', 1); parts += ['-ss', a, '-t', f'{n/FPS*look.get("speed", 1)+.5:.3f}', '-i', f]
        chain.append(f'[{k}:v]setpts=(PTS-STARTPTS)/{look.get("speed", 1)},fps=30000/1001,scale={round(W*z)}:{round(H*z)}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}:(iw-{W})*{cx}:(ih-{H})*{look.get("cy", .5)},tpad=stop_mode=clone:stop_duration=1,trim=end_frame={n},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v{k}]')
m = len(shots); chain.append(''.join(f'[v{k}]' for k in range(m))+f'concat=n={m}:v=1:a=0[v];[{m}:v]format=rgba,fps=30000/1001[top];[v][top]overlay=0:0:eof_action=repeat,format=yuv420p[out];[{m+1}:a]{SOUND}[a]')
out = work/(f'{sys.argv[1]}.mp4' if final else 'draft.mp4')
code = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '14M', '-bufsize', '28M', '-threads', '4'] if final else ['-c:v', 'h264_videotoolbox', '-b:v', '4M']
run('ffmpeg', '-v', 'error', '-y', *parts, '-f', 'concat', '-safe', '0', '-i', tmp/'top.txt', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', tmp/'voice.f32',
    '-filter_complex', ';'.join(chain), '-map', '[out]', '-map', '[a]', '-r', '30000/1001', *code, '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{total/FPS:.4f}', out)
for f in tmp.glob('top*'): f.unlink()
print(out)
