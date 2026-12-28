"""Day four: why the same $200 costs more on some routes. Filmed 2026-12-27 at 2:47 am in ten clips, all used, every word in his order.
The bags with green Monopoly houses are his own idea, so nothing covers them while he explains with them."""
WORK, CLIP, MIRRORED = 'day-04', 'b', False
from day01 import B, CAPTION_SIZE, CAPTION_Y
FULL, NEAR = (1, 540, 960), (1.12, 560, 1010)
TALK = [
    ('01', 0, 12.88, [(0, FULL), (5.12, NEAR), (9.0, FULL)], (0, ['Okay,', 'stop scrolling', 'really quickly.', 'Imagine you', 'and your friend', 'both send $200', 'abroad,~2', 'and your friend', 'loses $3', 'but you lose', 'over $30.', 'These two', 'Monopoly bags', 'can help explain', 'exactly why', "that's happening."])),
    ('02', 0, 13.4, [(0, NEAR), (5.0, FULL)], (0, ['This is day four', 'of making', 'international banking', 'easy for anybody', "who's into fintech.", 'Now, quick disclaimer:', "I'm a high schooler,", "so I'm going to keep", 'things really', 'surface level', 'and easy', 'for anybody', 'to understand.', "So if you're not", 'into fintech yet,', "this one's still", 'for you.'])),
    ('03', .72, 8.6, [(0, NEAR)], (0, ['Also, just like', 'yesterday,', 'I wrote a whole', 'blog post about', "today's video,", 'so comment REMIT~2', 'down below', "and I'll send it", 'to you', "if you're interested", 'in a more in- depth', 'explanation.'])),
    ('04', 0, 11.25, [(0, FULL), (6.55, NEAR)], (0, ["Okay, so today's", 'topic is', 'remittance corridors,', 'and I know', 'that sounds', 'unnecessarily', 'complicated,', "but it's literally", 'just the route', 'your money takes', 'from one country', 'to another.'])),
    ('05', 0, 24.45, [(0, FULL), (7.75, NEAR), (14.6, FULL)], (0, ["Now, what's really", 'interesting about', 'remittance corridors', 'is that the cost', 'of sending money', 'can massively vary', 'depending on', 'that route.', 'According to', 'the World Bank,', 'sending money', 'from the UAE', 'to India', 'costs only', 'about 1.5%~3', 'on average.', "But if you're", 'sending that money', 'from South Africa', 'to Botswana,', 'two countries', 'within Africa,', "you're looking at", 'over 16%.', "That's 10 times", 'more expensive.'])),
    ('06', 0, 6.95, [(0, NEAR), (2.6, FULL)], (0, ['So now you', 'may be asking,', 'why does this', 'happen?', 'Well, one of', 'the biggest reasons', 'is competition,', 'which brings us', 'back to both', 'of these bags.'])),
    ('07', 0, 16.4, [(0, FULL), (7.3, NEAR)], (0, ['Now, with', 'the big bag,', 'I want you', 'to imagine', 'that each of', 'these houses', 'represents a company', 'that can help you', 'send money abroad.', 'If all of these', 'companies are', 'fighting for', 'your money', 'and your business,', "they're naturally", 'going to have to', 'lower their prices', 'to stay', 'competitive.'])),
    ('08', 0, 14.75, [(0, FULL), (6.9, NEAR)], (0, ["But now let's", 'take a look at', 'the corridor', 'with fewer houses,', 'or fewer companies.', 'If these are', 'your only options,', "companies don't", 'really have that', 'same incentive', 'to lower their prices,', 'because', 'realistically,', 'where else', 'are you even', 'gonna go?'])),
    ('09', 0, 11.45, [(0, FULL)], (0, ['This is exactly', 'what makes this', 'such a big problem,', 'because sometimes', "people aren't choosing", 'the wrong provider', 'or making a', 'bad financial', 'decision,', 'they simply', "don't have access", 'to affordable', 'alternatives.'])),
    ('10', 0, 14.95, [(0, NEAR), (2.95, FULL)], (0, ['That mostly covers', 'remittance corridors.', "Tomorrow's day five,", "and I'll be covering", 'why people continue', 'to send money', 'multiple times', 'a year', 'even when', 'doing so would', 'cost them', 'significantly more', 'in fees.', 'So follow along', 'if you want', 'to see more.'])),
]
TOP = 250; SMALL = TOP+138
STILLS = [
    ((('01', 0), 0), (('01', 3), 0), 'footage', dict(path=B+'scroll.mp4')),
    ((('01', 11), 0), (('01', 16), 0), 'words', [(TOP, '$200 each', 150)]),
    ((('01', 18), 0), (('01', 21), -.05), 'words', [(TOP, '$3', 200)]),
    ((('01', 22), 0), (('01', 25), -.2), 'words', [(TOP, 'over $30', 170)]),
    ((('01', 32), 0), (('02', 1), .1), 'footage', dict(path=B+'board.mp4', zoom=1.25, cy=.1)),
    ((('02', 1), .1), (('02', 9), 0), 'words', [(TOP, 'Day 4', 160)]),
    ((('02', 14), 0), (('02', 17), -.1), 'footage', dict(path=B+'laptop.mp4')),
    ((('02', 40), -.1), (('03', 14), 0), 'footage', dict(path='work/broll-own/blog4.mp4', quiet=True)),
    ((('03', 15), 0), (('03', 25), 0), 'words', [(TOP, 'REMIT', 184), (SMALL, 'comment it and I’ll send you the post', 54, 10)]),
    ((('03', 27), 0), (('04', 2), 0), 'footage', dict(path=B+'typing.mp4')),
    ((('04', 5), 0), (('04', 13), .3), 'words', [(TOP, 'remittance corridor', 102), (TOP+104, 'the route your money takes', 60, 10)]),
    ((('04', 18), 0), (('04', 23), 0), 'footage', dict(path=B+'road.mp4')),
    ((('04', 25), -.1), (('05', 3), 0), 'footage', dict(path=B+'mapfinger.mp4')),
    ((('05', 22), 0), (('05', 26), 0), 'words', [(TOP, 'World Bank', 124), (TOP+105, '2025', 64, 10)]),
    ((('05', 26), .1), (('05', 31), .1), 'footage', dict(path=B+'dubai.mp4')),
    ((('05', 31), .1), (('05', 38), .1), 'footage', dict(path=B+'indiacity.mp4')),
    ((('05', 34), 0), (('05', 41), -.2), 'words', [(TOP, 'about 1.5%', 160), (SMALL, 'UAE to India, World Bank, 2025', 52, 10)]),
    ((('05', 50), 0), (('05', 56), -.3), 'photo', dict(path='gaborone.jpg')),
    ((('05', 58), 0), (('05', 61), -.1), 'words', [(TOP, 'over 16%', 170), (SMALL, 'South Africa to Botswana, World Bank, 2025', 43, 10)]),
    ((('05', 62), 0), (('06', 2), .1), 'footage', dict(path=B+'map.mp4')),
    ((('06', 16), 0), (('06', 19), 0), 'words', [(TOP, 'competition', 140)]),
    ((('06', 25), 0), (('07', 2), 0), 'footage', dict(path=B+'same.mp4')),
    ((('07', 25), 0), (('07', 31), 0), 'footage', dict(path=B+'fruit.mp4')),
    ((('07', 46), -.1), (('08', 2), .2), 'footage', dict(path=B+'crowd.mp4')),
    ((('08', 22), 0), (('08', 29), 0), 'footage', dict(path=B+'counter.mp4')),
    ((('08', 37), 0), (('09', 2), .1), 'footage', dict(path=B+'bank-b.mp4')),
    ((('09', 11), 0), (('09', 18), -.1), 'footage', dict(path=B+'phone.mp4')),
    ((('09', 28), 0), (('10', 2), 0), 'footage', dict(path=B+'hands.mp4')),
    ((('10', 5), 0), (('10', 9), 0), 'words', [(TOP, 'Tomorrow: day 5', 112)]),
    ((('10', 16), 0), (('10', 22), -.05), 'footage', dict(path=B+'texting-d2.mp4')),
    ((('10', 33), .1), (('10', 41), 1), 'words', [(TOP, 'REMIT', 184), (SMALL, 'comment it and I’ll send you the post', 54, 10)]),
]
MUSIC = 'curious'
# The build-up lands on "competition", which is the answer to why the prices are so different.
SOUNDS = [((('06', 16), 0), 'rise'), ((('06', 16), 0), 'hit')]
