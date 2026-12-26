"""What's the catch? One take, filmed 2026-12-26. Nothing is cut out; the look just gets a little closer where he starts a new thought."""
WORK, CLIP = 'catch', 'VID_20261226_'
from day01 import CAPTION_SIZE, CAPTION_Y, FULL, NEAR
TALK = [
    ('010255', .1, 24.4, [(0, FULL), (6.28, NEAR), (12.5, FULL), (18.86, NEAR)], (0, [
        'So ever since', 'I launched my app', 'RemitBridge~2', 'on the iOS store', 'and the', 'Android store,', 'people often ask me', "what's the catch?",
        "Because there usually is one.", 'But for me,', 'there is none.', "There's no ads in it.", 'No company', 'can pay', 'to be at the top.', 'And you', "can't send any money", 'through it,',
        'and I never touch', 'any of your money,', 'which makes it better', 'for all of us,', "because it's just", 'much safer.', 'So if you would like', 'to try out the app,', 'comment REMIT~2', 'down below', "and I'll send you", 'the link.'])),
]
STILLS = [
    ((('010255', 5), 0), (('010255', 13), -.05), 'photo', dict(path='../store-pictures/screens/phone/compare.png', cy=0)),
    ((('010255', 5), 0), (('010255', 13), -.05), 'words', [(1800, 'prices from December 23, 2026', 44, 10)]),
    ((('010255', 40), 0), (('010255', 49), 0), 'photo', dict(path='../store-pictures/screens/phone/compare.png', cy=1)),
    ((('010255', 40), 0), (('010255', 49), 0), 'words', [(1800, 'prices from December 23, 2026', 44, 10)]),
    ((('010255', 52), 0), (('010255', 57), -.05), 'footage', dict(path='work/broll/phone.mp4')),
    ((('010255', 21), 0), (('010255', 24), -.02), 'words', [(300, 'what’s the catch?', 118)]),
    ((('010255', 88), 0), (('010255', 98), .9), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the link', 54, 10)]),
]
