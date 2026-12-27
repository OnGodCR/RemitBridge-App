"""Day two: where a $200 transfer goes. Filmed 2026-12-26 in three takes. He says "let's go back to the hook", so the video opens on his own line about $8 and $10."""
WORK, CLIP = 'day-02', 'VID_20261226_'
from day01 import B, CAPTION_SIZE, CAPTION_Y, FULL, NEAR
TALK = [
    ('011244', 13.38, 20.35, [(0, FULL)], (39, ['So even though', 'both advertise', 'the exact same fee,', 'one ends up', 'costing you $8', 'while the other one', 'is almost $10.'], (330, 88)), {'name': 'hook'}),
    ('011156', .1, 22.5, [(0, FULL), (11.2, NEAR), (17.22, FULL)], (0, ['Okay, so yesterday', 'we talked about', 'remittances,', "but today we're going", 'to look at', 'where your money', 'actually goes.', "And for this, I'm going", 'to use a', 'real world example', 'from the World Bank,', 'from August 2025,',
        'of somebody', 'sending $200', 'from the US', 'to Mexico.~2', "So let's go back", 'to the hook', 'all the way', 'at the beginning.', 'Both providers', 'charge a $6 fee,', "so you'd assume that", "it really doesn't matter", 'which one you pick,', 'right?'])),
    ('011244', .15, 31.65, [(0, NEAR), (3.4, FULL), (13.38, NEAR), (20.5, FULL)], (0, ['See, but this is where', 'it gets really,', 'really interesting.', 'Both of these providers', 'have to convert', 'your dollars into', 'Mexican pesos.', 'Just like we', 'talked about yesterday,', "they don't necessarily", 'give you the', 'exact same', 'actual', 'exchange rate.',
        'So even though', 'both advertise', 'the exact same fee,', 'one ends up', 'costing you $8', 'while the other one', 'is almost $10.', 'And the weirdest part', 'of all of this', 'is that', 'the cheaper one', 'was actually a bank,', 'and not only', 'was it cheaper,', 'but it also', 'got the money there', 'in under an hour,', 'while the', 'other provider', 'took until', 'the next day.'])),
    ('011409', .1, 20.45, [(0, NEAR), (8.45, FULL)], (0, ['So the next time', "you're sending", "money abroad,", "don't just look", 'at the fee.', 'Look at exactly', 'how much money', 'gets to the', 'other person', 'on the other side.', "Tomorrow's day three,", "and I'll be", 'breaking down', 'the four', 'different costs', 'behind an', 'international transfer,', 'even though', 'most advertisements', 'only tell you', 'about one of them.', 'So follow along', 'if you want', 'to stay updated.'])),
]
STILLS = [
    ((('011156', 0), 0), (('011156', 7), 0), 'words', [(300, 'Day 2', 160)]),
    ((('011156', 14), 0), (('011156', 19), -.15), 'footage', dict(path=B+'bank.mp4')),
    ((('011156', 31), 0), (('011156', 37), 0), 'words', [(290, 'World Bank', 124), (395, 'August 2025', 64, 10)]),
    ((('011156', 41), 0), (('011156', 47), -.05), 'footage', dict(path=B+'flag.mp4')),
    ((('011156', 62), 0), (('011156', 66), 0), 'footage', dict(path=B+'same.mp4')),
    ((('011156', 62), 0), (('011156', 66), 0), 'words', [(330, 'both $6', 160)]),
    ((('011244', 16), 0), (('011244', 22), 0), 'footage', dict(path=B+'plaza.mp4')),
    ((('011244', 34), -.05), (('011244', 39), -.05), 'photo', dict(path='../stills/photos/rate-board.jpg')),
    ((('011244', 48), 0), (('011244', 54), 0), 'words', [(290, '$8.24', 190), (415, 'World Bank, August 2025', 52, 10)]),
    ((('011244', 54), 0), (('011244', 61), -.1), 'words', [(290, '$9.95', 190), (415, 'World Bank, August 2025', 52, 10)]),
    ((('011244', 71), 0), (('011244', 78), 0), 'footage', dict(path=B+'bank-b.mp4')),
    ((('011244', 87), 0), (('011244', 95), 0), 'footage', dict(path=B+'clock.mp4')),
    ((('011244', 99), 0), (('011409', 0), 0), 'footage', dict(path=B+'street.mp4')),
    ((('011409', 16), 0), (('011409', 29), -.2), 'footage', dict(path=B+'hands.mp4')),
    ((('011409', 47), 0), (('011409', 56), -.1), 'footage', dict(path=B+'texting-d2.mp4')),
    ((('011409', 56), 0), (('011409', 64), 1), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the post', 54, 10)]),
]
