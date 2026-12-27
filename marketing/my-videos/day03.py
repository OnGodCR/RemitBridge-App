"""Day three: the four costs. Filmed 2026-12-27 at 1:36 am in nine clips. Every word he says is in, in his order.
Not used: a07, an earlier try at a08. a05 stops before "the fourth one", because a06 is him saying that part again with the whole sentence.
His rules from that night: never lose a word, footage over every join, and never see him start or stop the camera."""
WORK, CLIP, MIRRORED = 'day-03', 'a', False
from day01 import B, CAPTION_SIZE, CAPTION_Y
# The teleprompter app stamps its name in the bottom right corner, so the whole video sits in the part of the frame above it.
FULL, NEAR = (1.07, 540, 0), (1.14, 530, 0)
TALK = [
    ('01', .36, 18.45, [(0, FULL), (5.55, NEAR), (11.3, FULL)], (0, ['Okay,', 'really quickly,', 'imagine', 'you wanted to buy', 'these headphones', 'and the price tag', 'said $300,', "but then there's", 'another $10', 'and then', 'another $5 charge', 'that nobody', 'really told you about.', "That's exactly", 'what happens', 'with international', 'remittances.', "You're essentially", 'paying more', 'than what you were', 'initially planning', 'to pay.'])),
    ('02', .26, 12.42, [(0, NEAR), (5.3, FULL)], (0, ['This is day three', 'of making', 'international banking', 'easy for anybody', "who's into fintech.", 'Now, quick disclaimer:', "I'm a high schooler,", "so I'm gonna keep", 'things really simple', 'so that anybody', 'can understand.', "So even if you're not", 'familiar with fintech,', 'stick along.']), {'part': True}),
    ('04', 0, 7.3, [(0, FULL)], (0, ['Now, I also wrote', 'a blog post about', "today's explanation,", 'so comment REMIT~2', 'down below,', "and I'll send you", 'a more in- depth', 'explanation', "if you're interested."])),
    ('03', 0, 21.15, [(0, NEAR), (6.72, FULL), (13.45, NEAR)], (0, ['Now, with international', 'transactions,', 'there are 4', 'different types of costs', 'that can come.', 'This includes', 'remittances', 'specifically.', 'The first one', 'is a flat fee,', "and that's usually what", 'these companies', 'advertise to you.', 'It can be $0,', '$5 or more.', 'The second one', 'is a percentage- based', 'fee.', 'So depending on', 'how much money', "you're sending,", 'you could be paying', 'an additional amount', 'on top of', 'the flat fee.'])),
    ('05', .2, 7.56, [(0, FULL)], (0, ['The third one,', "which we've talked about", 'over the past', 'two days,', 'is the exchange rate', 'markup.', 'They give you', 'a slightly worse', 'exchange rate', 'and pocket', 'the difference,']), {'part': True}),
    ('06', 0, 8.14, [(0, NEAR)], (0, ['and the fourth one', 'is actually', 'on the other end', 'of the transfer.', 'Sometimes', 'your family', 'gets charged', 'an additional fee', 'to receive the money', "that you're", 'sending them.']), {'part': True}),
    ('08', .4, 7.8, [(0, FULL)], (0, ['So, in conclusion,', 'when a company', 'advertises', 'a $5 fee,', 'that number', "isn't necessarily", 'wrong.', "It's just not", 'the full story.'])),
    ('09', .5, 10.15, [(0, NEAR)], (0, ["Tomorrow's day 4,", "and I'll be covering", 'why sending', 'the exact same', 'amount of money', 'to two different', 'countries', 'could cost you', '10 times', 'as much.', 'So follow along', 'if you want', 'to see more.'])),
]
TOP = 250
STILLS = [
    ((('01', 15), 0), (('01', 18), .3), 'words', [(TOP, '$300', 190)]),
    ((('01', 18), .3), (('01', 23), -.1), 'words', [(TOP, '$300 + $10', 150)]),
    ((('01', 23), -.1), (('01', 32), -.05), 'words', [(TOP, '$300 + $10 + $5', 116)]),
    ((('01', 35), 0), (('01', 39), 0), 'footage', dict(path=B+'takeoff.mp4')),
    ((('01', 42), 0), (('02', 0), .5), 'footage', dict(path=B+'card.mp4')),
    ((('02', 0), .5), (('02', 6), 0), 'words', [(TOP, 'Day 3', 160)]),
    ((('02', 6), 0), (('02', 14), -.05), 'footage', dict(path=B+'bank.mp4')),
    ((('02', 41), -.1), (('04', 10), .05), 'footage', dict(path='work/broll-own/blog3.mp4', quiet=True)),
    ((('04', 11), 0), (('04', 20), 0), 'words', [(TOP, 'REMIT', 184), (TOP+138, 'comment it and I’ll send you the post', 54, 10)]),
    ((('04', 23), 0), (('03', 4), .2), 'footage', dict(path=B+'phone.mp4')),
    ((('03', 6), 0), (('03', 14), -.1), 'words', [(TOP, '4 costs', 160)]),
    ((('03', 14), -.1), (('03', 18), -.1), 'footage', dict(path=B+'counter.mp4')),
    ((('03', 21), 0), (('03', 34), -.1), 'words', [(TOP, '1. The flat fee', 120)]),
    ((('03', 28), .15), (('03', 34), -.1), 'footage', dict(path=B+'bank-b.mp4')),
    ((('03', 37), 0), (('03', 41), -.1), 'words', [(TOP, '$0, $5 or more', 120)]),
    ((('03', 45), 0), (('03', 57), -.05), 'words', [(TOP, '2. The percentage fee', 88)]),
    ((('03', 50), 0), (('03', 57), -.05), 'footage', dict(path=B+'calc.mp4')),
    ((('03', 64), 0), (('05', 3), -.05), 'footage', dict(path=B+'typing.mp4')),
    ((('05', 14), -.1), (('05', 26), -.1), 'words', [(TOP, '3. The exchange rate markup', 66)]),
    ((('05', 17), 0), (('05', 25), 0), 'photo', dict(path='../stills/photos/rate-board.jpg')),
    ((('05', 26), .1), (('06', 5), 0), 'footage', dict(path=B+'nightplane.mp4')),
    ((('06', 6), 0), (('06', 13), .1), 'words', [(TOP, '4. The fee on the other end', 66)]),
    ((('06', 13), .1), (('06', 18), -.05), 'footage', dict(path=B+'letter.mp4')),
    ((('06', 25), -.1), (('08', 3), 0), 'footage', dict(path=B+'hands.mp4')),
    ((('08', 8), 0), (('08', 13), 0), 'words', [(TOP, '$5 fee', 160)]),
    ((('08', 18), 0), (('09', 1), .2), 'footage', dict(path=B+'map.mp4')),
    ((('09', 7), 0), (('09', 16), -.05), 'footage', dict(path=B+'crowd.mp4')),
    ((('09', 26), .1), (('09', 34), 1), 'words', [(TOP, 'REMIT', 184), (TOP+138, 'comment it and I’ll send you the post', 54, 10)]),
]
