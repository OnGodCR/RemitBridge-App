"""Puts newly drawn frames into a finished film and keeps everything else in it, sound included.

    python3 patch.py film.mp4 frames/ 60 out.mp4 [megabits per second]

The frames are the numbered ones from `render.mjs frames`; 60 is the film's frames a second.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

film, frames, fps, out = sys.argv[1], Path(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
rate = sys.argv[5] if len(sys.argv) > 5 else '3'
have = sorted(int(f.stem) for f in frames.glob('*.jpg'))
missing = set(range(have[0], have[-1] + 1)) - set(have)
assert not missing, f'{len(missing)} frames are missing, such as {min(missing)}'
# Both are counted in frames, not seconds: rounded times put the new ones a frame early or late.
# Pictures are full range, the film is the usual video range. Without this the join shows.
join = (f'[0:v]settb=1/{fps},setpts=N[old];[1:v]scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p,'
        f'settb=1/{fps},setpts=N+{have[0]}[new];[old][new]overlay=eof_action=pass:repeatlast=0,format=yuv420p[v]')
log = tempfile.mkdtemp() + '/pass'
for n in (1, 2):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', film, '-framerate', str(fps), '-start_number', str(have[0]), '-i', str(frames / '%05d.jpg'),
                    '-filter_complex', join, '-map', '[v]', '-fps_mode', 'passthrough', '-c:v', 'libx264', '-preset', 'slow', '-b:v', rate + 'M', '-pass', str(n), '-passlogfile', log,
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
                    *(['-an', '-f', 'null', '/dev/null'] if n == 1 else ['-map', '0:a', '-c:a', 'copy', '-movflags', '+faststart', out])], check=True)
print(out, f'{have[0] / fps:.2f} to {(have[-1] + 1) / fps:.2f} seconds replaced')
