"""python3 slides.py <id> [...]: puts a finished carousel's slides on the dashboard, 720 pixels wide. Then run `dashboard.py made <id>` and `live`."""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
for i in sys.argv[1:]:
    for old in (HERE / 'data/thumbs').glob(f'{i}*.jpg'): old.unlink()  # a shorter new version would leave the old last slides behind
    for f in sorted((HERE.parent / f'stills/out/{i}').glob('*.jpg'), key=lambda f: int(f.stem)):
        out = HERE / f"data/thumbs/{i}{'' if f.stem == '1' else '_' + f.stem}.jpg"; subprocess.run(['sips', '-Z', '960', '-s', 'formatOptions', '78', f, '--out', out], check=True, stdout=subprocess.DEVNULL)
    print(i, 'has', len(list((HERE / 'data/thumbs').glob(f'{i}*.jpg'))), 'slides')
