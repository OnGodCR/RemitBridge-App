"""Cuts one of Angad's own videos: his takes, a plain caption, and a few still pictures. Nothing slides, bounces or zooms (D273).

  uv run --no-project --python 3.12 --with numpy --with pillow python -B cut.py day01 [draft|final]

A day is a small file such as day01.py. Its footage, photos and videos stay in work/, which never goes to GitHub.
Word times come from ../dilemmas/words.py, run on the clips.
"""
import importlib, json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30000/1001
here = Path(__file__).parent; day = importlib.import_module(sys.argv[1]); final = 'final' in sys.argv; work = here/'work'/day.WORK; tmp = work/'tmp'; tmp.mkdir(exist_ok=True)
FONT = '/System/Library/Fonts/HelveticaNeue.ttc'  # 0 regular, 1 bold, 10 medium
font = lambda size, i=1: ImageFont.truetype(FONT, size, index=i)
run = lambda *a: subprocess.run([str(x) for x in a], check=True)
fr = lambda t: round(t*FPS)

# --- The timeline: every cut sits on a frame, so picture and sound can't drift apart.
shots, sounds, captions, t = [], [], [], 0
at = {}  # (clip, word number) -> when it is said in the finished video
for clip, a, b, looks, lines in day.TALK:
    f = work/'clips'/f'{day.CLIP}{clip}.mp4'; a, n = fr(a), fr(b)-fr(a); words = json.loads(f.with_suffix('.json').read_text()); start = t
    when = lambda x: min(max(start+fr(x)-a, start), start+n)
    for k, (x, look) in enumerate(looks):
        s = when(x) if k else start; e = when(looks[k+1][0]) if k+1 < len(looks) else start+n
        shots.append((f, a+s-start, e-s, look, s))
    sounds.append((f, a, n)); i = lines[0]
    for i2 in range(len(words)): at[clip, i2] = when(words[i2][0])/FPS
    for line in lines[1]:
        first, out = i, []
        for w in line.split():
            m = re.fullmatch(r'(.+)~(\d)', w); i += int(m[2]) if m else 1; out.append((m[1] if m else w).replace('_', ' '))
        captions.append([when(words[first][0]), when(words[i-1][1]), ' '.join(out).replace('- ', '-'), *(lines[2:] or [(day.CAPTION_Y, day.CAPTION_SIZE)])])
    t += n
total = t
for c, d in zip(captions, captions[1:]): c[1] = d[0] if d[0]-c[1] < 14 else c[1]+6  # hold the line until the next one, over small gaps
captions[-1][1] = total

# --- One see-through picture for every moment something on top changes.
def write(d, y, text, size, i=1, x=None, anchor='mm', spacing=1.16):
    for line in text.split('\n'): d.append((x if x is not None else W/2, y, line, font(size, i), anchor)); y += size*spacing
def page(items, photo=None):
    im = photo.copy().convert('RGBA') if photo else Image.new('RGBA', (W, H)); shade = Image.new('RGBA', (W, H)); s = ImageDraw.Draw(shade)
    for x, y, l, f, an in items: s.text((x, y+2), l, font=f, fill=(0, 0, 0, 190), anchor=an, stroke_width=3, stroke_fill=(0, 0, 0, 150))
    im = Image.alpha_composite(im, shade.filter(ImageFilter.GaussianBlur(7))); g = ImageDraw.Draw(im)
    for x, y, l, f, an in items: g.text((x, y), l, font=f, fill='white', anchor=an)
    return im
def fill(path, cx=.5, cy=.5, zoom=1, quiet=False):
    im = Image.open(work/path if (work/path).exists() else here/path).convert('RGB'); k = max(W/im.width, H/im.height)*zoom; im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)
    x, y = round((im.width-W)*cx), round((im.height-H)*cy); im = im.crop((x, y, x+W, y+H))
    if quiet: im.info['quiet'] = True; return im  # a page of text: no caption on top of it
    dark = Image.linear_gradient('L').resize((W, H)).point(lambda v: max(0, v-110)*.95); return Image.composite(Image.new('RGB', (W, H)), im, dark)
stills = [(fr(at[s[0]]+s[1]), fr(at[e[0]]+e[1]), kind, what) for s, e, kind, what in day.STILLS]
marks = sorted({0, total, *(x for c in captions for x in c[:2]), *(x for s in stills for x in s[:2])}); marks = [m for m in marks if 0 <= m <= total]
listing = []
for k, (s, e) in enumerate(zip(marks, marks[1:])):
    items, photo = [], None
    for a, b, kind, what in stills:
        if a <= s < b:
            if kind == 'photo': photo = fill(**what)
            else:
                for line in what: write(items, *line)
    for a, b, text, (y, size) in captions:
        if a <= s < b and not (photo and photo.info.get('quiet')): write(items, y, text, size)
    page(items, photo).save(tmp/f'top{k:03}.png', compress_level=1); listing.append(f"file 'top{k:03}.png'\nduration {(e-s)/FPS:.6f}")
(tmp/'top.txt').write_text('\n'.join(listing)+f"\nfile 'top{len(marks)-2:03}.png'\n")

# --- Picture. The front camera films a mirror, so every shot is flipped back.
files = sorted({s[0] for s in shots}); parts, chain = [], []
for k, (f, a, n, (zoom, cx, cy), s) in enumerate(shots):
    if isinstance(zoom, tuple): f, a, zoom = work/'clips'/f'{day.CLIP}{zoom[0]}.mp4', fr(zoom[1]), zoom[2]
    w, h = round(W/zoom/2)*2, round(H/zoom/2)*2; x, y = min(max(round(cx-w/2), 0), W-w), min(max(round(cy-h/2), 0), H-h)
    parts += ['-ss', f'{max(0, (a-.5)/FPS):.5f}', '-t', f'{(n+3)/FPS:.5f}', '-i', f]
    chain.append(f'[{k}:v]trim=end_frame={n},setpts=PTS-STARTPTS,hflip,crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,setsar=1[v{k}]')
m = len(shots); chain.append(''.join(f'[v{k}]' for k in range(m))+f'concat=n={m}:v=1:a=0,{day.GRADE}[v]')
chain.append(f'[{m}:v]format=rgba,fps=30000/1001[top];[v][top]overlay=0:0:eof_action=repeat,format=yuv420p[out]')
# --- Sound: the takes end to end with tiny fades, then one gentle clean-up for the whole thing.
for k, (f, a, n) in enumerate(sounds):
    d = n/FPS
    chain.append(f'[{m+1+k}:a]atrim=start={a/FPS:.5f}:duration={d:.5f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.012,afade=t=out:st={d-.02:.5f}:d=0.02[a{k}]')
chain.append(''.join(f'[a{k}]' for k in range(len(sounds)))+f'concat=n={len(sounds)}:v=0:a=1,{day.SOUND}[a]')
out = work/(f'{sys.argv[1]}.mp4' if final else 'draft.mp4')
code = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-maxrate', '9M', '-bufsize', '18M', '-threads', '3'] if final else ['-c:v', 'h264_videotoolbox', '-b:v', '5M', '-maxrate', '6M', '-bufsize', '8M']
run('ffmpeg', '-v', 'error', '-stats', '-y', *parts, '-f', 'concat', '-safe', '0', '-i', tmp/'top.txt', *[x for s in sounds for x in ('-i', s[0])],
    '-filter_complex', ';'.join(chain), '-map', '[out]', '-map', '[a]', '-r', '30000/1001', *code, '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{total/FPS:.4f}', out)
print(out, round(total/FPS, 2), 's'); [print(round(a/FPS, 2), round(b/FPS, 2), x) for a, b, x, _ in captions]
