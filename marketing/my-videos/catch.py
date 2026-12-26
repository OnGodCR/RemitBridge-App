"""What's the catch? One take, filmed 2026-12-26. Nothing is cut out; the look just changes where he starts a new thought."""
WORK, CLIP = 'catch', 'VID_20261226_'
CAPTION_Y, CAPTION_SIZE = 1395, 68
from day01 import GRADE, SOUND
FAR, MID, NEAR = (1.04, 520, 1000), (1.2, 540, 1060), (1.36, 550, 1080)
TALK = [
    ('010255', .1, 24.0, [(0, FAR), (4.5, MID), (6.28, NEAR), (9.25, MID), (12.5, FAR), (14.2, MID), (18.86, FAR), (21.2, MID)], (0, [
        'So ever since', 'I launched my app', 'RemitBridge~2', 'on the iOS store', 'and the', 'Android store,', 'people often ask me', "what's the catch?",
        "Because there usually is one.", 'But for me,', 'there is none.', "There's no ads in it.", 'No company', 'can pay', 'to be at the top.', 'And you', "can't send any money", 'through it,',
        'and I never touch', 'any of your money,', 'which makes it better', 'for all of us,', "because it's just", 'much safer.', 'So if you would like', 'to try out the app,', 'comment REMIT~2', 'down below', "and I'll send you", 'the link.'])),
]
STILLS = [
    ((('010255', 21), 0), (('010255', 24), -.02), 'words', [(300, 'what’s the catch?', 118)]),
    ((('010255', 88), 0), (('010255', 98), .5), 'words', [(255, 'REMIT', 176), (388, 'comment it and I’ll send you the link', 52, 10)]),
]
