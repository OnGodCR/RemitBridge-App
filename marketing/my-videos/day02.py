"""Day two: where a $200 transfer goes. Filmed 2026-12-26 in seven clips. It opens on his own hook, "the bank says it's going to cost $6", which is the hook he goes
back to later. The first cut used only three of the clips and made up an opening from another take, because four were never downloaded from Drive.
Not used: 010846, an earlier try at 011156. 011409 is in two parts so "I'll send you the blog post" comes before tomorrow's topic, like day one."""
WORK, CLIP = 'day-02', 'VID_20261226_'
from day01 import B, CAPTION_SIZE, CAPTION_Y, FULL, NEAR
TALK = [
    ('010650', .1, 13.92, [(0, FULL), (4.05, NEAR), (11.45, FULL)], (0, ['Really~2 quickly,', 'stop scrolling', "if you've", 'made~2 an', 'international transaction', 'before.', 'We all know', 'the feeling', 'when the bank says', "it's going to", 'cost $6', 'to send the money', 'across in fees,', 'but it actually', 'costs $10.', "That's exactly", "what I'm going to", 'be explaining', 'today.'])),
    ('010805', .08, 19.02, [(0, NEAR), (5.25, FULL), (8.95, NEAR)], (0, ["It's day two", 'of making', 'international banking', 'easier', 'for anybody', "who's curious.", 'So now, even if', "you're not very", 'familiar with', 'the fintech industry,', "that's totally okay.", "I'm a high schooler too,", "and I've been", 'researching this', 'for quite some time,', 'so I want', 'to explain this', 'to you in a', 'really surface- level way', 'so that you can', 'understand this', 'and apply this', 'to your life,', 'especially if', 'you send money', 'abroad.'])),
    ('011156', .1, 22.5, [(0, FULL), (11.2, NEAR), (17.22, FULL)], (0, ['Okay, so yesterday', 'we talked about', 'remittances,', "but today we're going", 'to look at', 'where your money', 'actually goes.', "And for this, I'm going", 'to use a', 'real world example', 'from the World Bank,', 'from August 2025,',
        'of somebody', 'sending $200', 'from the US', 'to Mexico.~2', "So let's go back", 'to the hook', 'all the way', 'at the beginning.', 'Both providers', 'charge a $6 fee,', "so you'd assume that", "it really doesn't matter", 'which one you pick,', 'right?'])),
    ('011244', .15, 31.65, [(0, NEAR), (3.4, FULL), (13.38, NEAR), (20.5, FULL)], (0, ['See, but this is where', 'it gets really,', 'really interesting.', 'Both of these providers', 'have to convert', 'your dollars into', 'Mexican pesos.', 'Just like we', 'talked about yesterday,', "they don't necessarily", 'give you the', 'exact same', 'actual', 'exchange rate.',
        'So even though', 'both advertise', 'the exact same fee,', 'one ends up', 'costing you $8', 'while the other one', 'is almost $10.', 'And the weirdest part', 'of all of this', 'is that', 'the cheaper one', 'was actually a bank,', 'and not only', 'was it cheaper,', 'but it also', 'got the money there', 'in under an hour,', 'while the', 'other provider', 'took until', 'the next day.'])),
    ('011409', .1, 8.3, [(0, NEAR)], (0, ['So the next time', "you're sending", "money abroad,", "don't just look", 'at the fee.', 'Look at exactly', 'how much money', 'gets to the', 'other person', 'on the other side.']), {'part': True}),
    ('010602', .1, 8.22, [(0, FULL)], (0, ['So just like yesterday,', 'I wrote a blog post', "about today's video,", 'so if you want any', 'more in- depth', 'information,', 'just comment REMIT', 'down below', "and I'll send you", 'the blog post.'])),
    ('011409', 8.4, 20.2, [(0, NEAR)], (29, ["Tomorrow's day three,", "and I'll be", 'breaking down', 'the four', 'different costs', 'behind an', 'international transfer,', 'even though', 'most advertisements', 'only tell you', 'about one of them.', 'So follow along', 'if you want', 'to stay updated.']), {'name': 'tomorrow'}),
]
STILLS = [
    ((('010650', 10), 0), (('010650', 13), 0), 'footage', dict(path=B+'nightplane.mp4')),
    ((('010650', 18), 0), (('010650', 24), 0), 'footage', dict(path=B+'bank.mp4')),
    ((('010650', 25), 0), (('010650', 33), .5), 'words', [(290, '$6', 200)]),
    ((('010650', 36), 0), (('010650', 39), 0), 'words', [(290, '$10', 200)]),
    ((('010805', 0), 0), (('010805', 7), 0), 'words', [(300, 'Day 2', 160)]),
    ((('010805', 33), 0), (('010805', 41), 0), 'footage', dict(path=B+'laptop.mp4')),
    ((('010805', 67), 0), (('011156', 0), 0), 'footage', dict(path=B+'takeoff.mp4')),
    ((('011156', 14), 0), (('011156', 19), -.15), 'footage', dict(path=B+'train.mp4')),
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
    ((('010602', 5), 0), (('010602', 13), 0), 'footage', dict(path='work/broll-own/blog2.mp4', quiet=True)),
    ((('010602', 21), 0), (('tomorrow', 29), 0), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the post', 54, 10)]),
    ((('tomorrow', 47), 0), (('tomorrow', 56), -.1), 'footage', dict(path=B+'texting-d2.mp4')),
    ((('tomorrow', 56), 0), (('tomorrow', 64), 1), 'words', [(270, 'REMIT', 184), (408, 'comment it and I’ll send you the post', 54, 10)]),
]
