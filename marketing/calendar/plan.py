"""The January to March 2027 posting calendar, in one place. `python3 plan.py out.html <website>/src/data/posts.js`
writes ../posting-calendar.md, and the same thing as a web page for Google Docs (out.html). The posts file is only read. It checks that no day is missing a post."""
import re, sys
from datetime import date, timedelta

POSTS = re.findall(r'"id": (\d+),.*?"title": "([^"]+)"', open(sys.argv[2]).read(), re.S)
L = lambda s: [x.strip() for x in s.strip().split('\n')]

# The paper video. Monday and Friday are the long "What would you do?" ones; the other days are 10 to 20 seconds with no voice.
STORY = L("""Zero fees or five dollars
Dad says stop sending
They think you're rich
Send now or wait
The first-time deal
The wedding money
Your brother's new bike
Carry the cash
The cousin's loan: lend it, or say you can't
One transfer, two needs: the medicine or the school fees
Grandma wants cash: send it her way, or teach her the bank way
Valentine's Day: flowers here, or money home
Dad's roof: pay for it now, or save up together
Do you tell your partner how much you send?
You got a raise: send more, or don't mention it
The uncle who "knows a guy": trust him, or pay the fee
Your sister's tuition: all at once, or a little every month
They never say thank you: bring it up, or let it go
The festival: send a gift, or fly home
The bank you've always used, or an app you've never heard of
Split it with your brother, or just pay it yourself
A new phone for Grandma, or the money for one
Moving back: go home, or keep sending
Send a little every week, or one big amount
The emergency call at 2 am: send now, or call someone first
Mom says she doesn't need anything: believe her, or send it anyway""")
WORD = L("""Remittance
Mid-market rate
Exchange-rate markup
Amount received
Total cost
Fixed fee
Route
Provider
Cash pickup
Bank deposit
Correspondent bank
Settlement
SWIFT""")
GUESS = L("""$0 fee or $3.99 fee?
A $5 fee on $50: how much is that, really?
Which took more, the fee or the rate?
Sent Friday night. When does it land?
One $600 transfer, or six of $100?
Three rates on three signs. Which one is the real one?
How many banks touched it?
Find the cost that's hiding on this screen
First-time rate, or the normal one?
What's missing from this receipt?
Cash pickup, or bank deposit?
Which ad is telling you everything?
Same fee, two companies. Who sends more?""")
TF = L("""Zero fees means it's free
Every company uses the same rate
"Sent" means they can spend it
A flat fee hurts a small transfer more
SWIFT is what moves the money
The first-time rate is the rate you keep
A bank is always the cheapest way
The rate on Google is the rate you'll get
A transfer sent Friday evening can wait until Monday
You can cancel most transfers from the US within 30 minutes
How you pay can change the price
The person receiving it never pays anything""")
SCAM = L("""The prize you have to pay for
"You have ten minutes"
The new friend who needs money
The wrong number text
The support number that isn't support
"Pay with gift cards"
The rate that's too good
"Grandma, it's me"
The apartment nobody can show you
"It has to be crypto"
The boss who texts for money
The job that sends you a check first
One more fee to release your money""")
PARENT = L("""Did you eat?
Is the rate good today?
We don't need anything
Your cousin bought a house
How much did that cost you?
I saved the money you sent
Don't tell your father
Did it arrive?
When are you coming home?
You look thin
Don't send anything this month
Call me when you get there
Keep the receipt""")
# Angad on camera, by weekday.
TALK = {0: L("""Ignore everything on the screen except the amount that arrives
How to check the real exchange rate in ten seconds
Why I'd look past the first-time rate
How to read a transfer receipt, top to bottom
What to check before you send a big amount
Look at the pickup side too, not only your side
When the fee matters more than the rate, and when it doesn't
Same company, two prices: how you pay matters
What to do when a transfer gets stuck
You usually have 30 minutes to cancel. Here's how that works
Set a rate alert, then stop checking every day
Small and often, or big and rare?
If you only build one habit: check two companies before you send"""),
1: L("""The phone call where nobody talks about the money
What 2% means when it's groceries
Why people send even when their own month is tight
Sending for medicine, when waiting isn't an option
The one person who handles it for the whole family
Sending for school fees
How I'd explain an app to a parent
Why small transfers are smarter than they look
Sending for a wedding
What families do when the money is late
The guilt question: how much is enough?
Who in your family would you show this to?
What I'd want my own family to know before sending"""),
2: L("""Why I built RemitBridge
Where the prices in the app come from
Why the list goes by what arrives, and nothing else
Why no company can pay to be first
Why you can't send money in the app
A bug that took me way too long
How Remmy gets his answers
What the app covers up before it reads your receipt
Making an app work in five languages
How the paper videos get made
The hardest part of this so far
What I'd add next
What three months of posting taught me"""),
3: L("""Myth: zero fees means it's free
Myth: the app says sent, so it's there
Myth: every company gives you the same rate
Myth: it's only a few dollars
Myth: a big name means a good price
Myth: comparison sites don't get paid
Myth: crypto makes it free
Myth: a friend carrying cash costs nothing
Myth: the rate in the ad is your rate
Myth: you need to understand banks to pick a good one
Myth: your bank must be the cheapest
Myth: it's too late to fix a bad transfer"""),
4: L("""India: your first transfer of the year
India: what to check before you send a big one
India: sending for Pongal and Makar Sankranti
The Philippines: money for everyday things
Mexico: sending straight to a bank account
Vietnam: Tết is tomorrow
The Philippines: bank deposit or cash pickup
Mexico: how to read the peso rate
India: comparing two apps the right way
Eid is days away: send early, and why
The Philippines: when a flat fee hurts
India: Holi is next week
Mexico: Easter weekend, and why to send before it"""),
5: L("""Is it free? What's the catch?
How do you make money from this? (We don't)
Can the app see my bank account?
Why isn't my company on there?
How old is that price?
Do I need an account?
Can I send money with it?
What if my country isn't there?
Can I just use it on WhatsApp?
Is Remmy a real person?
Is the price exact?
Will you add my language?
How can I help?"""),
6: L("""New year question: who do you send money to?
Sixteen transfers a year: the number that surprised me
Why it feels rude to ask how much arrived
What I got wrong when I started
It's rent and food before it's anything else
The one line I'd add to every receipt
What a three-day wait feels like on the other end
The person who pays the fee and never mentions it
Why I won't tell you which company to use
What the research says that nobody posts about
What I'd tell someone sending for the first time
Somebody who helped me build this (a thank-you)
What a dollar turns into by the time it's home""")}
# The third video. Made from the app's own screens, the films we already have, and free stock video.
EXTRA = {0: ('App screen', L("""Compare $500 to India
Scan an old receipt
What a year of transfers costs you
Is this rate fair?
Set a rate alert
Check if something is a scam
The rate over the last months
Save a price and come back to it
Compare $500 to the Philippines
One lesson in Learn
Look up a word you don't know
Change the amount and watch the list move
Ask for a country we don't have yet""")),
1: ('Story film', L("""The letter
The two grandparents
Where the money goes missing
The kid who got curious
The bridge
Remmy walks in
The last page
How one paper scene is made
Paper Remmy, take one
Cutting out a whole city
Making paper look like it's walking
Everything on the table at once
A whole video in thirty seconds""")),
2: ('Learn quiz', L("""What's a remittance?
Fee or markup?
Which one arrives first?
Read this rate
What does "sent" mean?
Where does the $200 go?
Spot the missing cost
What does SWIFT do?
Pickup or deposit?
Percent or flat?
Who holds the money?
Real rate or ad rate?
The hard one""")),
3: ('Stock edit', L("""Payday, and who gets paid first
The group chat when the money lands
Two alarms, two time zones
The video call that keeps freezing
The suitcase that goes home full
Checking the rate at work
The line at the pickup counter
The first paycheck in a new country
A birthday over the phone
What the money turns into
The photo of the new roof
The airport goodbye""")),
4: ('Remmy', L("""Remmy, what's a mid-market rate?
Remmy, how do I use the scanner?
Remmy, is zero fees real?
Remmy, open the scam check
Remmy, what does "sent" mean?
Remmy, set me an alert
Remmy, why do rates change?
Remmy, talk to me in Hindi
Remmy, can you send my money? (No)
Remmy, what's a flat fee?
Remmy, find me a lesson
Remmy, what don't you know?
Remmy, tell me something about you""")),
5: ('Price check (made that week)', L("""$500 to India
$500 to India, one week later
$500 to India, bank deposit
$500 to the Philippines
$500 to Mexico
$500 to Vietnam
$500 to the Philippines, one month later
$500 to Mexico, one month later
$500 to India, two months later
$200 to India
$200 to the Philippines
$200 to Mexico
$500 to all three""")),
6: ('Stock edit', L("""Two kitchens, same recipe
Morning here, night there
What's in the box from home
Two winters, one of them warm
The same festival, twice
Grandma's phone
The bus ride and the train ride
Two first days of school
Lunch break, two countries
The same song in two cars
The keys to both houses
Two rainy days
The door that's always open"""))}
# January's picture is the blog post of the day. From January 30 it's one of these.
STILL = {0: ('Carousel: how to', L("""Read a transfer receipt in five slides
Check a rate in three steps
What to have ready before you send
Send a big amount without a surprise
What to do when it's late
Pick between pickup and deposit
Compare two apps the right way
Your rights when you send from the US
Set yourself up for the year""")),
1: ('Word card', L("""Mid-market rate
Fixed fee
Markup
Amount received
Settlement
Corridor
Payout
Compliance check
Total cost""")),
2: ('Blog carousel', L("""Where does a $200 transfer go?
The fee isn't the whole price
Why small transfers make sense
Remittances as insurance
Why it takes days
SWIFT sends the message
Averages hide the bad ones
Who still gets left out
Scams, fake rates and crypto promises""")),
3: ('Checklist', L("""Before you press send
Before you trust an ad
Before you send for an emergency
Before you help a parent set it up
Before you pick cash pickup
Before you send to someone new
Before a holiday weekend
Before you switch companies""")),
4: ('Country carousel', L("""Vietnam: sending for Tết
The Philippines: five things to check
Mexico: five things to check
India: five things to check
Sending for Eid, from anywhere
The Philippines: words on your receipt
India: sending for Holi
Mexico: sending before Easter""")),
5: ('Price card (made that week)', L("""$500 to Mexico
$500 to Vietnam
$500 to the Philippines
$500 to Mexico
$500 to India
$200 to India
$200 to the Philippines
$200 to Mexico
$500 to all three""")),
6: ('Question', L("""Who do you send money to?
What's the worst fee you've paid?
How did you pick the app you use?
What did your parents say the first time you sent money?
Do you tell them what it cost?
Cash or bank, and why?
What does the money go to first?
What's the longest it ever took?
What should we make next?"""))}
WEEKS = L("""India. New year, first transfers
India. The hidden cost
India. Family and festivals
The Philippines comes in, India carries on
Mexico comes in, then all three
Tết, and all three
All three, and love and money
All three. Mostly the ones people saved in January
All three. Big transfers
All three. Eid
All three. Easter and Holi get closer
Holi, and all three
Easter, and all three
What worked, one more time""")
GROUP = {0: 'India', 1: 'India', 2: 'India'}

def build():
    n = {k: 0 for k in ('story', 'word', 'guess', 'tf', 'scam', 'parent')}; t = [0] * 7; x = [0] * 7; s = [0] * 7; days = []
    def nx(k, src): n[k] += 1; return src[n[k] - 1]
    d, end = date(2027, 1, 1), date(2027, 3, 31)
    while d <= end:
        w = d.weekday(); i = (d - date(2027, 1, 1)).days
        paper = {0: lambda: ('What would you do?', nx('story', STORY)), 4: lambda: ('What would you do?', nx('story', STORY)),
                 1: lambda: ('Word of the week', nx('word', WORD)), 2: lambda: ('Guess', nx('guess', GUESS)),
                 3: lambda: ('True or false', nx('tf', TF)), 5: lambda: ('Spot the scam', nx('scam', SCAM)),
                 6: lambda: ('Things parents say', nx('parent', PARENT))}[w]()
        rows = [('Paper video', ': '.join(paper) if not paper[0].endswith('?') else f'{paper[0]} {paper[1]}'), ('You on camera', TALK[w][t[w]]), (EXTRA[w][0], EXTRA[w][1][x[w]])]
        t[w] += 1; x[w] += 1
        if i < 29:
            rows.append(('Blog post %d, you on camera' % (i + 1), POSTS[i][1])); rows.append(('Picture', 'the cover and three points from post %d' % (i + 1)))
        else: rows.append((STILL[w][0], STILL[w][1][s[w]])); s[w] += 1
        days.append((d, rows)); d += timedelta(1)
    for k, src in dict(story=STORY, word=WORD, guess=GUESS, tf=TF, scam=SCAM, parent=PARENT).items(): assert n[k] == len(src), (k, n[k], len(src))
    for w in range(7): assert t[w] == len(TALK[w]) and x[w] == len(EXTRA[w][1]) and s[w] == len(STILL[w][1]), (w, t[w], len(TALK[w]), x[w], len(EXTRA[w][1]), s[w], len(STILL[w][1]))
    assert len(days) == 90 and [int(p[0]) for p in POSTS] == list(range(1, 30))
    return days

INTRO = ["January 1 to March 31, 2027. The reasons and the jobs are in the marketing plan. This is only what goes up each day.",
 "Every video ends on the RemitBridge outro. The same posts go on TikTok, Instagram and YouTube Shorts. In January there is also a blog post every day.",
 "Dates can move. If something is doing well, or a comment deserves an answer, it takes that day's place."]
if __name__ == '__main__':
    days = build(); md = ['# RemitBridge posting calendar', '', *[y for l in INTRO for y in (l, '')], 'Made by `calendar/plan.py`. Change it there, never here.', '']
    esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;'); f = 'font-family:Arial;font-size:12pt;line-height:1.15'
    h = [f'<html><body style="{f}"><p style="text-align:center"><b><u>RemitBridge Posting Calendar</u></b></p>'] + [f'<p>{esc(l)}</p>' for l in INTRO] + ['<ol>']
    wk = []
    for d, rows in days:
        if not wk or d.weekday() == 0: wk.append([])
        wk[-1].append((d, rows))
    assert len(wk) == len(WEEKS), len(wk)
    for i, (g, theme) in enumerate(zip(wk, WEEKS)):
        name = f'{g[0][0]:%B} {g[0][0].day} to {g[-1][0]:%B} {g[-1][0].day}'
        md += [f'## {i + 1}. {name}', '', f'*{theme}.*', '']; h.append(f'<li>{name}: <i>{esc(theme)}</i><ol type="a">')
        for d, rows in g:
            md.append(f'- **{d:%A}, {d:%B} {d.day}**'); md += [f'  - {a}: {b}' for a, b in rows]
            h.append(f'<li>{d:%A}, {d:%B} {d.day}<ol type="i">' + ''.join(f'<li>{esc(a)}: {esc(b)}</li>' for a, b in rows) + '</ol></li>')
        md.append(''); h.append('</ol></li>')
    h.append('</ol></body></html>'); here = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
    open(f'{here}/../posting-calendar.md', 'w').write('\n'.join(md).rstrip() + '\n')
    open(sys.argv[1], 'w').write('\n'.join(h))
    print(len(days), 'days,', sum(len(r) for _, r in days), 'posts')
