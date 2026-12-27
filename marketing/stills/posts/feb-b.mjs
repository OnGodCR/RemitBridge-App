// The carousels from February 12 to March 3, 2027. Same shape as ../posts.mjs. The pictures are in ../../dilemmas/story443.js to story462.js.
const make = (n, slides) => [...slides.map(([title, body, dark], i) => ({ art: [n, i + 0.5], ...(dark || !i ? { tone: 'dark' } : {}), title, body })), { art: [n, slides.length + 0.5], tone: 'dark', title: 'Check what gets there first', badges: true }];
export const POSTS = {
  // Mexico: five things to check
  '2027-02-12-3': make(443, [
    ['5 things to check for Mexico', 'If you send money home to family in Mexico, any of these can make the money late, or make it less.'],
    ['The CLABE needs 18 digits', 'That’s your mom’s bank account number in Mexico, so have her read it to you twice before you pay.'],
    ['Look at the pesos she gets', 'Two apps can both charge a $5 fee, but if one has a worse exchange rate, your mom gets fewer pesos.'],
    ['See if it goes by SPEI', 'That’s how banks in Mexico send money to each other, and it works at night and on weekends too.', 1],
    ['Save the tracking code', 'It’s called the clave de rastreo, and if the money doesn’t show up, her bank can use it to look for it.'],
    ['Banks there close for Easter', 'They’re closed March 25 and 26, so if your mom has to go inside the bank for the money, send it before that.'],
  ]),
  // 16 times a year
  '2027-02-13-3': make(444, [
    ['16 times a year, money goes home', 'That’s how often the average person sent money from the US to Mexico in 2023, and there’s a fee every time.'],
    ['Say the fee is $5 each time', '16 times $5 is $80 a year, and that’s before the exchange rate takes any of your money.'],
    ['$80 is kinda a lot back home', 'It could’ve been your mom’s medicine, or like new school shoes for your little cousin.'],
    ['So why not send it all at once?', 'Because your mom has to buy food every week, and if you wait and save up, she’s waiting too.'],
    ['Try putting two together', 'If your mom’s okay with it, sending $400 one time is one $5 fee, and sending $200 twice is two of them.'],
    ['And check the rate every time', 'The exchange rate moves around every day, so the app that was good last time might not be good today.'],
  ]),
  // Deposit or pickup
  '2027-02-14-3': make(445, [
    ['Bank deposit or cash pickup?', 'When you send money home, it can go in your mom’s bank account, or she can go get cash at a store.'],
    ['Deposit wins if she has a bank', 'She doesn’t have to go anywhere for it, and nobody has to walk home with a bunch of cash.'],
    ['Pickup wins if she needs cash', 'Like if she doesn’t have a bank account, or she buys everything at a market that only takes cash.'],
    ['But they can cost different', 'The same app can have a different fee or exchange rate for each one, so look at what she gets both ways.'],
    ['Tomorrow’s a bank holiday here', 'Monday’s Presidents’ Day, so US banks are closed, and money from your bank might not move till Tuesday.'],
    ['So just call and ask your mom', 'It’s Valentine’s Day anyway, so tell her you love her and then ask which one is easier for her.'],
  ]),
  // Send a big amount without a surprise
  '2027-02-15-3': make(446, [
    ['Sending home a lot of money?', 'Do these 5 things, because on $5,000 for a wedding or a hospital bill, a small mistake costs a lot.'],
    ['Check the limit, get your ID out', 'Some apps only let you send so much at once, and they might ask for your ID and where the money’s from.'],
    ['The exchange rate matters more', 'The fee’s not the big part anymore. If the exchange rate is 2% worse, that’s $100 gone out of $5,000.'],
    ['Send $20 before the rest', 'You pay the fee twice, but if the $20 gets to your mom, you know her name and account number are right.'],
    ['Be careful with a credit card', 'Your card company might call it a cash advance, and those usually have a fee and interest from day one.'],
    ['Keep the receipt till it’s there', 'You can usually cancel for 30 minutes if nobody’s picked up the money, and you need the receipt for that.'],
  ]),
  // Amount received
  '2027-02-16-3': make(447, [
    ['You sent $200. What did she get?', 'When you send money home, the number that matters is how much your mom actually ends up with.'],
    ['It’s called the amount received', 'It’s how much money gets to your family after everything’s taken out, in pesos or rupees or whatever they use.'],
    ['It’s like a bucket with a hole', 'You fill it up and some drips out on the walk home, and what’s left in there is what you really have.'],
    ['Say an app takes a $5 fee', 'So $195 is left, and if the exchange rate is 18 pesos for $1, your mom gets 3,510 pesos.'],
    ['Now say another app has no fee', 'It sounds better, but it only gives you 17 pesos for $1, so your mom gets 3,400. That’s 110 less.'],
    ['So compare that one number', 'In the US the app has to show you the total your family gets before you pay, so look for that line.'],
  ]),
  // Remittances as insurance, the blog post's second carousel: one slide a section
  '2027-02-17-3': make(448, [
    ['You might be your family’s insurance', 'When something goes really wrong back home, the money you send is what gets them through it.'],
    ['When somebody gets sick', 'In Jamaica that cut a family’s spending by 19%, but if they had no insurance, money from abroad covered it.'],
    ['Or it’s hard to find a job', 'In Fiji in 2009, the money coming from family abroad went up 24%, and unemployment went down 7%.'],
    ['Or there’s an earthquake', 'After the one in Haiti in 2010, the World Bank thought people would send about 20% more money home.'],
    ['Or it just doesn’t rain', 'In the countryside in Thailand and Vietnam, families were more likely to get money from relatives in a dry year.'],
    ['Or there was a war', 'In Kosovo, the money people sent home helped pay to build things back after the fighting stopped.'],
    ['But nobody’s promising it', 'Sometimes people send more money when things are going good, so it’s not like a real insurance plan.'],
    ['And it can’t be slow', 'If the money gets there a week after the hospital bill was due, it’s not really helping anymore.'],
  ]),
  // Before you help a parent set it up
  '2027-02-18-3': make(449, [
    ['Teaching mom to send money?', 'Save this. It’s 5 things to do so your mom or dad can send money home without calling you every time.'],
    ['Put the app on her own phone', 'Use her own name and her own email, because the app checks her ID and the name has to match.'],
    ['Make the letters bigger', 'It’s in the phone’s settings, and then she can actually read the exchange rate before she pays.'],
    ['Send a tiny amount together', 'Like $10 to her sister back home, and let your mom press all the buttons while you just sit there.'],
    ['Save the people she sends to', 'Read each name and account number out loud one time, and then she doesn’t have to type them again.'],
    ['Tell her to never share a code', 'If somebody calls and wants the code that got texted to her, it’s a scam, even if they say they’re the app.'],
  ]),
  // India: words on your receipt
  '2027-02-19-3': make(450, [
    ['Sent money to India? Read this', 'There are 5 words on your receipt that nobody explains, and you need them if your family can’t find the money.'],
    ['IFSC is the bank’s address', 'It’s 11 letters and numbers for the exact branch your mom’s bank account is at, kinda like a zip code.'],
    ['NEFT is like a train for money', 'It goes between all the banks in India, all day and every day, so your mom can get it on a Sunday.'],
    ['UTR is the tracking number', 'It’s like the one on a package, and your mom’s bank will ask for it if they can’t find the money.'],
    ['Exchange rate is like a price', 'It’s how many rupees you get for $1, and an app can give you a few less and just keep the rest.'],
    ['The fee is like for delivery', 'It’s what you pay the app to bring it there, but you still have to check what the exchange rate costs you.'],
  ]),
  // $488
  '2027-02-20-3': make(451, [
    ['$488 is how much people send', 'That was the average for money going home to Mexico in 2023, but a lot of examples only use $200.'],
    ['That’s like a whole month', 'For your mom it could be the rent and the food and the doctor, so it matters how much of it gets there.'],
    ['A $5 fee gets kinda small', 'It’s 2.5% if you send $200, but it’s only about 1% if you send $488, because it’s the same $5.'],
    ['But a bad rate gets bigger', 'If the exchange rate is 2% worse, you lose $4 when you send $200, and almost $10 when you send $488.'],
    ['And that’s 16 times a year', 'That’s how often people send, so losing $9.76 every time is about $156 a year down the drain.'],
    ['So type in what you really send', 'When you compare apps, the cheapest one for $200 might not be the cheapest one for $488.'],
  ]),
  // Fast or cheap
  '2027-02-21-3': make(452, [
    ['Send it home fast, or cheap?', 'A lot of apps have a fast way and a cheap way to send money to your family, and it’s hard to know which.'],
    ['Fast wins if it’s an emergency', 'Say it costs $3 more. If your dad’s at the hospital right now, that’s worth it so he has the money today.'],
    ['Cheap wins if there’s time', 'If the rent back home isn’t due till next week, the money can take 3 days and nobody even notices.'],
    ['Look at how you’re paying', 'With some apps the fast way means using your debit card, and the cheap way comes out of your bank account.'],
    ['$3 more every time adds up', 'If you pay that extra $3 and you send money 16 times a year, that’s $48 just because you were in a hurry.'],
    ['So keep fast for emergencies', 'Send the normal money a few days early the cheap way, and then you only pay for fast when you need it.'],
  ]),
  // What to do when it's late
  '2027-02-22-3': make(453, [
    ['Your mom’s money is late?', 'You sent it home and it’s still not there, so do these 5 things in order before you freak out.'],
    ['Look at the date on the receipt', 'It says which day the money’s supposed to be there, so it might not even be late yet.'],
    ['Check how you spelled her name', 'One wrong letter or one wrong number in the account can get the money stuck, so read it to your mom.'],
    ['Send your mom the tracking code', 'She can show it at her bank so they can look for the money, and it’s on your receipt or in the app.'],
    ['Then call the app you used', 'Tell them the day you paid and how much it was, and ask them where the money is right now.'],
    ['Still nothing? Report it', 'If it’s past the date on the receipt, you have 180 days to tell the app, and they have to look into it.'],
  ]),
  // Settlement
  '2027-02-23-3': make(454, [
    ['It says sent, but it’s not there', 'You sent money home, your mom’s bank says nothing’s there, and they could honestly both be right.'],
    ['The word for it is settlement', 'That’s when the money actually goes from one bank to the other one, and it can be days after it says sent.'],
    ['It’s like owing a friend lunch', 'You can say you’ll pay them back, and you totally mean it, but it’s not done till they have the money.'],
    ['Say you send $200 Friday night', 'Your bank says it’s sent, but the banks are closed, so the money might not settle till Monday.', 1],
    ['Then how do apps do it so fast?', 'Some of them already have money over there, so they pay your mom out of that and settle it later.'],
    ['Ask when your mom can use it', 'That’s the day you want, so look for it on the receipt and don’t just go by when it says sent.'],
  ]),
  // Why it takes days, the blog post's second carousel. Its 8 sections are on 7 slides: cutoff times and batching are both the bus.
  '2027-02-24-3': make(455, [
    ['Why does money take 5 days?', 'If you send money home from your bank, it can take 1 to 5 days, and that’s really 8 small waits in a row.'],
    ['It’s the middle of the night there', 'If you send it at 4 pm in California, it’s midnight in the UK, so the bank there can’t start till morning.'],
    ['It’s kinda like missing the bus', 'A lot of US banks stop for the day around 2 to 5 pm, and some payments wait to go out in a big group.'],
    ['Somebody might need to check it', 'If your name looks like one on a watch list, a person has to go look at it, and it’s usually nothing.'],
    ['Then the next bank does it again', 'The money can go through a few banks to get to your mom, and each one has its own hours and checks.'],
    ['It has to get changed too', 'Turning dollars into your mom’s money can have its own hours, and it’s slower for money not a lot of people trade.'],
    ['One wrong letter can stop it', 'If you spell your mom’s name wrong, the money has to wait till somebody fixes it by hand.'],
    ['And then she has to go get it', 'If it’s cash pickup, your mom has to get to the place while it’s open, and bring her ID.'],
  ]),
  // Before you pick cash pickup
  '2027-02-25-3': make(456, [
    ['Save this before a cash pickup', 'If you send money home and your mom has to go get it at a store, check these 5 things so she only goes once.'],
    ['Her name has to match her ID', 'Type it exactly how it is on the card, like with both last names, because they’re gonna look at it.'],
    ['Make sure the place is open', 'Look up their hours and their holidays, because your mom’s country has different days off than yours.'],
    ['Only give your mom the number', 'She shows the pickup number to get the cash, so it’s kinda like a key, and nobody else should have it.'],
    ['Ask if they have enough cash', 'A small store might not have a big amount sitting there, so call them before she takes the bus.'],
    ['See what a deposit gets her', 'Put the same amount in the app both ways, because sometimes your mom gets more if it goes to her bank.'],
  ]),
  // The Philippines: words on your receipt
  '2027-02-26-3': make(457, [
    ['Sent money to the Philippines?', 'There are 5 words on the receipt that nobody explains, and you need them if your family can’t find the money.'],
    ['InstaPay is the fast one', 'It puts the money in your family’s bank or e-wallet in seconds, even at 3 am, up to 50,000 pesos at a time.', 1],
    ['PESONet is more like a ferry', 'It’s for bigger amounts, and a bunch of them go together on days the banks are open, so it can take longer.'],
    ['The number is like a ticket', 'It’s called the reference number. Your mom shows it with her ID to get the cash, so don’t post it anywhere.'],
    ['Exchange rate, like rice prices', 'It’s how many pesos you get for $1, and it goes up and down, so check it on the day you send.'],
    ['The fee is like shipping a box', 'It’s what you pay to get the money there, but a $0 fee can still cost you if the exchange rate is bad.'],
  ]),
  // 72 hours
  '2027-02-27-3': make(458, [
    ['A Friday can cost you 72 hours', 'If you send money home from your bank and you’re a little too late, the money just sits there all weekend.'],
    ['Banks have a cutoff time', 'It’s like when the kitchen closes at a restaurant. You can still walk in, but nobody’s cooking till Monday.'],
    ['Friday at 5 to Monday at 5', 'That’s the 72 hours, and your mom’s checking her phone the whole time thinking the money got lost.', 1],
    ['Her bank has days off too', 'Like in India, banks are closed the second and fourth Saturday of the month, and today’s one of them.'],
    ['Some apps don’t stop, though', 'So if it’s Friday night and your mom needs the money, check what day the app says before you use your bank.'],
    ['Or just send it on Wednesday', 'If it’s the normal money for the rent back home, send it early in the week and nobody has to wait.'],
  ]),
  // First-time rate or normal rate
  '2027-02-28-3': make(459, [
    ['The first time is cheap on purpose', 'Some apps give you a really good exchange rate the first time you send money home, and then it goes away.'],
    ['So one app can have 2 rates', 'New people get the nice exchange rate, usually up to a limit, and everybody else gets the normal one.'],
    ['The first-time one wins once', 'If you’re new, go ahead and use it, and try to use it on a big one, like your sister’s tuition.'],
    ['Then the normal one matters', 'Say you send money every month. That’s 1 good one and 11 normal ones, so look at the normal one.'],
    ['Say the good one saves you $9', 'If the normal rate costs you $4 more than another app, 11 times, that’s $44. So you’re down $35.'],
    ['Look for the tiny words', 'It’ll say “new customers only” or “first transfer”, so find the normal exchange rate and compare that.'],
  ]),
  // Pick between pickup and deposit
  '2027-03-01-3': make(460, [
    ['Cash, or in your mom’s bank?', 'When you send money home you have to pick one, so ask her these 5 questions and it’s pretty easy.'],
    ['Does she have a bank account?', 'If your mom doesn’t have one, it’s cash pickup, or maybe a wallet app on her phone if she uses one.'],
    ['How far is the pickup place?', 'If it’s two buses away, getting the cash takes your mom all day, so a deposit’s probably easier.'],
    ['What does she need it for?', 'If the landlord only takes cash, then get cash. If she pays the bills on her phone, do a deposit.'],
    ['Would she feel safe carrying it?', '$20 isn’t a big deal, but your mom might not want to walk around with like $500 in her purse.'],
    ['Which one gets her more?', 'Put the same amount in the app both ways, because the fee and the exchange rate can be different.'],
  ]),
  // Corridor
  '2027-03-02-3': make(461, [
    ['Same $200, different price?', 'You send money home to India and your friend sends it to Ghana, and it can cost one of you a lot more.'],
    ['It’s because of the corridor', 'That’s the country you send from and the country it goes to, so the US to India is one corridor.'],
    ['It works kinda like flights', 'If a lot of planes go there, the ticket’s cheaper, and if there’s only one a week, they can charge whatever.'],
    ['Busy ones are usually cheaper', 'If a lot of people send money there, more companies want you, so they have to give you a better price.'],
    ['Say you send $200 to each', 'If one corridor costs 3%, that’s $6, and if the other one costs 9%, that’s $18, for sending the same money.'],
    ['So check your own country', 'Your friend’s favorite app might be bad for where your family lives, so look it up for your corridor.'],
  ]),
  // SWIFT sends the message, the blog post's second carousel: one slide a section
  '2027-03-03-3': make(462, [
    ['Your bank only sent a message', 'When you wire money home, a thing called SWIFT tells your mom’s bank, but it doesn’t carry any money.'],
    ['SWIFT is like a really safe email', 'It’s been around since 1973, and it pretty much says pay this much money to this person’s account.'],
    ['Then the banks pass it along', 'If your bank doesn’t work with your mom’s bank, the money goes through other ones, and each can take a fee.'],
    ['Then somebody makes it final', 'That’s usually the central bank, which is like the bank that banks use, and after that nobody can undo it.'],
    ['So it’s kinda like a layer cake', 'The message is on top, the banks passing the money are in the middle, and the final part’s on the bottom.'],
    ['“Sent” is only the top layer', 'So if your mom says nothing came, ask your bank if it settled, which means the money really moved.'],
  ]),
};
