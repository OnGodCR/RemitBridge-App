"""What's the catch? One take, filmed 2026-12-26. Nothing is cut out; the look just gets a little closer where he starts a new thought.
Second cut, after his note: more pictures and clips, some of them small and above his head."""
WORK, CLIP = 'catch', 'VID_20261226_'
from day01 import CAPTION_SIZE, CAPTION_Y, FULL, NEAR
TALK = [
    ('010255', .1, 24.4, [(0, FULL), (4.6, NEAR), (6.28, FULL), (7.82, NEAR), (9.4, FULL), (13.2, NEAR), (15.86, FULL), (18.88, FULL)], (0, [
        'So ever since', 'I launched my app', 'RemitBridge~2', 'on the iOS store', 'and the', 'Android store,', 'people often ask me', "what's the catch?",
        "Because there usually is one.", 'But for me,', 'there is none.', "There's no ads in it.", 'No company', 'can pay', 'to be at the top.', 'And you', "can't send any money", 'through it,',
        'and I never touch', 'any of your money,', 'which makes it better', 'for all of us,', "because it's just", 'much safer.', 'So if you would like', 'to try out the app,', 'comment REMIT~2', 'down below', "and I'll send you", 'the link.'])),
]
SCREEN = '../store-pictures/screens/phone/'
DATE = 'prices from December 23, 2026'
at = lambda n, plus=0: (('010255', n), plus)
STILLS = [
    (at(4), at(17), 'inset', dict(path='../../mobile/assets/images/icon.png', box=(430, 180, 220, 220), radius=50)),
    (at(9), at(17), 'inset', dict(path='app-store-badge.png', box=(96, 456, 432, 144), radius=20)),
    (at(14), at(17), 'inset', dict(path='../../site/google-play-badge.png', crop=(42, 42, 604, 208), box=(552, 456, 432, 128), radius=18)),
    (at(17), at(21), 'footage', dict(path='work/broll/typing.mp4')),
    (at(21), at(24, -.02), 'words', [(300, 'what’s the catch?', 118)]),
    (at(24), at(29), 'inset', dict(path='../stills/photos/wallet.jpg', box=(230, 170, 620, 420))),
    (at(35), at(40), 'inset', dict(path=SCREEN+'compare.png', crop=(0, 190, 1320, 1020), box=(165, 170, 750, 460))),
    (at(40), at(49), 'inset', dict(path=SCREEN+'compare.png', crop=(20, 1425, 1300, 2195), box=(190, 222, 700, 420))),
    (at(40), at(49), 'words', [(180, DATE, 44, 10)]),
    (at(50), at(57), 'footage', dict(path='work/broll/thumbs.mp4')),
    (at(59), at(65), 'photo', dict(path='../stills/photos/coins-hands.jpg')),
    (at(66), at(73), 'footage', dict(path='work/broll/market.mp4')),
    (at(74), at(78), 'inset', dict(path=SCREEN+'scan.png', crop=(20, 1650, 1300, 2190), box=(90, 200, 900, 380))),
    (at(80), at(88), 'inset', dict(path=SCREEN+'learn.png', crop=(0, 0, 1320, 1940), box=(66, 170, 300, 441))),
    (at(83), at(88), 'inset', dict(path=SCREEN+'scan.png', crop=(0, 0, 1320, 1940), box=(390, 170, 300, 441))),
    (at(85), at(88), 'inset', dict(path=SCREEN+'whatsapp.png', crop=(0, 0, 1320, 1940), box=(714, 170, 300, 441))),
    (at(88), at(98, .9), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the link', 54, 10)]),
]
