"""The first software video, December 28 at 7 pm. One take, filmed that afternoon. He changed the words, so the captions follow him and not the script."""
WORK, CLIP, MIRRORED = 'soft-01', 's', False
from day01 import B, CAPTION_SIZE, CAPTION_Y
OWN = 'work/broll-own/'
FULL, NEAR = (1, 540, 960), (1.12, 560, 1010)
TALK = [
    ('01', .335, 31.33, [(0, FULL), (4.05, NEAR), (8.75, FULL), (13.45, NEAR), (16.6, FULL), (24.45, NEAR), (25.72, FULL), (28.02, NEAR)], (0, [
        "I'm building", 'an app to solve', 'a problem that', 'every single', 'immigrant has faced.', 'When you make', 'an international', 'remittance,', 'your family', 'back home', 'is getting', 'less money', 'than you send them',
        'because every', 'single company', 'charges you in', 'a different way.', 'May that be', 'through the', 'fee structure', 'or through the', 'additional', 'exchange rate markup', 'that they apply.', "I'm building", 'the app', 'to fix that.',
        'All you have', 'to do is', 'pick a country,', 'type in how much', "money you're", 'sending,', 'and it shows you', 'which company', 'gets the', 'most money', 'back home to', 'your country.', 'Comment REMIT', 'down below',
        "and I'll send you", 'the app.', 'Tell me what else', 'to add to the app', 'and follow along', 'for the journey.'])),
]
TOP = 250; w = lambda n: ('01', n)
STILLS = [
    ((w(0), -.3), (w(8), .1), 'words', [(TOP, 'an app for people', 104), (TOP+122, 'who send money home', 88)]),
    ((w(9), 0), (w(14), -.08), 'footage', dict(path=B+'plane.mp4')),
    ((w(18), 0), (w(20), 0), 'words', [(TOP, 'remittance', 160), (TOP+130, 'money you send back home', 62, 10)]),
    ((w(20), 0), (w(24), .15), 'footage', dict(path=B+'hands.mp4')),
    ((w(26), 0), (w(32), -.05), 'words', [(TOP, 'less money', 170)]),
    ((w(33), 0), (w(39), 0), 'footage', dict(path=B+'bank-b.mp4')),
    ((w(47), 0), (w(50), 0), 'words', [(TOP, '1. the fee', 150)]),
    ((w(52), 0), (w(59), -.1), 'words', [(TOP, '2. the exchange rate', 94), (TOP+110, 'worse than the real one', 60, 10)]),
    ((w(53), 0), (w(59), -.1), 'footage', dict(path=B+'pesos-b.mp4', zoom=1.2, cy=.9)),
    ((w(60), 0), (w(72), -.1), 'footage', dict(path=OWN+'desk typing.mp4', zoom=1.12, cy=.95)),
    ((w(72), -.1), (w(92), 0), 'footage', dict(path=OWN+'pick.mp4')),
    ((w(98), 0), (w(107), -.1), 'words', [(TOP, 'REMIT', 184), (TOP+138, 'comment it and I’ll send you the app', 54, 10)]),
    ((w(107), .1), (w(116), 0), 'words', [(TOP, 'What should I add?', 100)]),
]
# The build-up lands on the app opening, which is the answer to the problem.
SOUNDS = [((w(72), -.1), 'rise'), ((w(72), -.1), 'hit')]
