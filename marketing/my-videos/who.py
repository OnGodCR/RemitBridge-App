"""Who do you send money to? One take, filmed 2026-12-27 at 2:33 pm for that night. Nothing is cut out.
He keeps "over 50 providers" (his call, 2026-12-27: "we have done over 50 in the past"). Compare itself showed 10 that day."""
WORK, CLIP, MIRRORED = 'who', 'w', False
from day01 import B, CAPTION_SIZE, CAPTION_Y
FULL, NEAR = (1, 540, 960), (1.12, 540, 860)
TALK = [
    ('01', .46, 35.36, [(0, FULL), (6.5, NEAR), (13.2, FULL), (15.46, NEAR), (23.3, FULL), (30.78, NEAR)], (0, [
        'Okay, so', 'if you send', 'money home', 'to your family,', 'who do you', 'send it to?', 'Like, is it', 'your mom,', 'your dad,', 'your cousin', "who's still", 'in school?', "I'm asking", 'because I talk', 'about fees', 'and exchange rates', 'in like every', 'single video,',
        "but there's a", 'real person', 'on the other end', 'of all of that.', "And that's something", "that I don't", 'want to overlook.', "And that's exactly", 'why I built', 'RemitBridge,~2', 'because I want', 'more of your money', 'that you work', 'really hard for', 'to reach', 'the people that', "you're working", 'hard for.',
        "It's an app", 'that compares', 'over 50', 'money transfer', 'providers,', 'breaks down', 'their hidden fees,', 'and shows you', 'which one gets', 'the most money', 'into your', "family's hands.", 'If you want', 'the app,', 'just comment', 'down below', "and I'll send it", 'in your DMs.', "It's completely", 'free.'])),
]
SCREEN = '../store-pictures/screens/phone/'
at = lambda n, plus=0: (('01', n), plus)
STILLS = [
    (at(4, -.05), at(10), 'footage', dict(path=B+'phone.mp4')),
    (at(20, -.1), at(24), 'footage', dict(path=B+'hands.mp4')),
    (at(34), at(40), 'photo', dict(path='../stills/photos/rate-board.jpg')),
    (at(45, -.1), at(54), 'footage', dict(path=B+'people-b.mp4')),
    (at(71), at(76), 'inset', dict(path='../../mobile/assets/images/icon.png', box=(420, 190, 240, 240), radius=54)),
    (at(80), at(88), 'footage', dict(path=B+'fruit.mp4')),
    (at(97), at(106, -.1), 'inset', dict(path=SCREEN+'compare.png', crop=(20, 1425, 1300, 2195), box=(150, 225, 780, 468))),
    (at(97), at(106, -.1), 'words', [(180, 'prices from December 23, 2026', 44, 10)]),
    (at(106), at(112), 'footage', dict(path=B+'calc.mp4')),
    (at(116), at(124), 'photo', dict(path='../stills/photos/coins-hands.jpg')),
    (at(127), at(142, .9), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the app', 54, 10)]),
]
# The build-up starts on "And that's exactly" and lands on the app's name.
SOUNDS = [(at(71), 'rise'), (at(71), 'hit')]
MUSIC = 'warm'
