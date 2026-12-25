# Writes when each word is said in the narrator's takes.
#   uv run --no-project --python 3.12 --with faster-whisper --with numpy python words.py work/take1.mp3 work/take2.mp3
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('base.en', device='cpu', compute_type='int8')
for f in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    seg, _ = m.transcribe(a, word_timestamps=True, beam_size=5)
    w = [[round(x.start, 2), round(x.end, 2), x.word.strip()] for s in seg for x in s.words]
    json.dump(w, open(f.rsplit('.', 1)[0]+'.json', 'w')); print(f, len(w), ' '.join(f'{i}:{x[2]}@{x[0]}' for i, x in enumerate(w)))
