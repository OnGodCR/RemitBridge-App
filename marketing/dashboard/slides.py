"""python3 slides.py <id> [...]: puts finished carousels on the dashboard. Then run `dashboard.py made <id>` for each and `live`.
Two pictures a carousel: the first slide, and every slide side by side. Ten pictures each would run past what Vercel stores for free (D287)."""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
for i in sys.argv[1:]:
    slides = sorted((HERE.parent / f'stills/out/{i}').glob('*.jpg'), key=lambda f: int(f.stem)); assert len(slides) > 1, f'{i} has no slides'
    for old in (HERE / 'data/thumbs').glob(f'{i}*.jpg'): old.unlink()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', slides[0], '-vf', 'scale=576:-1', '-q:v', '4', HERE / f'data/thumbs/{i}.jpg'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '1', '-i', slides[0].parent / '%d.jpg', '-vf', f'scale=720:-1,tile={len(slides)}x1', '-frames:v', '1', '-q:v', '4', HERE / f'data/thumbs/{i}_all.jpg'], check=True)
    print(i, 'has', len(slides), 'slides')
