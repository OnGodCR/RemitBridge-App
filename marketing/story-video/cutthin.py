"""Lifts thin or see-through things (glasses, a key, a pencil) off a plain background, keeping the lenses clear and the real shadow.
    uv run --no-project --python 3.12 --with numpy --with pillow python cutthin.py photos/src/glasses1.jpg photos/cut/glasses1.png"""
import sys; import numpy as np; from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float64) / 255; h, w, _ = a.shape
yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]; B = np.stack([xx**i * yy**j for i in range(4) for j in range(4 - i)], -1)
step = max(1, h // 160); b, v = B[::step, ::step].reshape(-1, B.shape[-1]), a[::step, ::step].reshape(-1, 3); keep = np.ones(len(v), bool)
for _ in range(8):  # what the bare background would look like, ignoring the thing on it
    c, *_ = np.linalg.lstsq(b[keep], v[keep], rcond=None); d = (v - b @ c); keep = (d.min(1) > -0.022) & (d.max(1) < 0.05)
q = np.clip(a / np.clip(B @ c, 0.05, 1), 0, 1); al = 1 - q.min(-1); al = np.clip((al - 0.045) / 0.955, 0, 1)
rgb = np.where(al[..., None] > 0.004, (q - (1 - al[..., None])) / np.maximum(al[..., None], 0.004), 0); solid = np.clip(al * 1.35, 0, 1)
m = solid > 0.16; ys, xs = np.where(m); y0, y1 = np.percentile(ys, [.02, 99.98]).astype(int); x0, x1 = np.percentile(xs, [.02, 99.98]).astype(int); p = 14
out = (np.dstack([np.clip(rgb, 0, 1), solid]) * 255).round().astype(np.uint8)[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p]; im = Image.fromarray(out, 'RGBA'); im.thumbnail((1500, 1500)); im.save(sys.argv[2]); print(sys.argv[2], im.size)
