// The carousels from March 4 to March 24, 2027. Same shape as ../posts.mjs. The pictures are in ../../dilemmas/story463.js to story483.js.
const make = (n, slides) => [...slides.map(([title, body, dark], i) => ({ art: [n, i + 0.5], ...(dark || !i ? { tone: 'dark' } : {}), title, body })), { art: [n, slides.length + 0.5], tone: 'dark', title: 'Check what gets there first', badges: true }];
export const POSTS = {
  // Before you send to someone new
  '2027-03-04-3': make(463, [
    ['Paying somebody new back home?', 'Like your mom’s new landlord. Save this and check these 5 things before you send them any money.'],
    ['Ask your mom if she knows them', 'Anybody can text you and say they’re her landlord, so call your mom before you send the money.'],
    ['Don’t let them rush you', 'If they say you have to send the money in the next hour, or you can’t tell anybody, that’s usually a scam.'],
    ['See how they want to get paid', 'If they want gift cards, it’s a scam. And if you pay them in crypto, you usually can’t get that money back.'],
    ['Check the name on the account', 'If your mom says the landlord’s Maria and the bank account says Carlos, find out why before you pay.'],
    ['Send a little bit first', 'Like $10, and then call and ask if they got it. You pay the fee twice, but it’s better than losing the rent.'],
  ]),
  // Eid
  '2027-03-05-3': make(464, [
    ['Sending money home for Eid?', 'It’s around March 9 or 10 this year, so check these 5 things while there’s still time to get it there.'],
    ['The moon picks the day', 'So Eid could be one day for you and a different day for your family. Ask them which day they’re planning on.', 1],
    ['Banks close for Eid too', 'And it’s different days in different countries, so ask your mom when hers is closed before you send it.'],
    ['Everybody’s sending right now', 'A lot of people send money home right before Eid, so there might be a long line for cash pickup.'],
    ['Do the kids get cash?', 'A lot of families give kids money for Eid. If your sister needs actual cash for that, find a pickup that’s open.'],
    ['Watch the fee on a small gift', 'If you send $50 for the kids and the fee is $5, that’s 10% of it gone, so look at another app first.'],
  ]),
  // 30 minutes to cancel
  '2027-03-06-3': make(465, [
    ['You get 30 minutes to cancel', 'If you’re in the US and you mess up when you send money home, you can usually get it all back if you’re fast.'],
    ['Say you picked the wrong person', 'You meant to send it to your mom and you tapped your old roommate. Go cancel it right then.'],
    ['The clock starts when you pay', 'So don’t wait till tonight to look at the receipt. Read the name and the amount right after you pay.'],
    ['It only works if it’s still there', 'If somebody already picked up the cash, or it’s already in their bank account, you can’t cancel it anymore.'],
    ['You get the fee back too', 'If you cancel in time, they owe you the money and the fee, and they have 3 business days to give it back.'],
    ['It’s a real rule in the US', 'Most companies that send money to other countries have to follow it, and your receipt says how to cancel.'],
  ]),
  // Sent or delivered
  '2027-03-07-3': make(466, [
    ['It says sent. Is it delivered?', 'When you send money home your app uses both words, but only one of them means your mom has the money.'],
    ['Sent means it left you', 'It’s like dropping a box off at the post office. You don’t have it anymore, but your mom doesn’t have it either.'],
    ['Delivered means she has it', 'The money’s in her bank account, or she already picked up the cash, so now she can go buy stuff with it.'],
    ['Look for “sent” right after you pay', 'If it doesn’t say sent, the money’s stuck on your side, like maybe your card didn’t go through.'],
    ['Rent money has to be delivered', 'Don’t tell your mom the rent’s covered while it still says sent, because the landlord won’t take that.'],
    ['Then ask your mom anyway', 'Sometimes her bank takes a little longer to show it, so text her and ask if she sees the money.'],
  ]),
  // Compare two apps
  '2027-03-08-3': make(467, [
    ['Which app gets your mom more?', 'Here’s how to compare 2 apps the right way before you send money to your family back home.'],
    ['Open both at the same time', 'The exchange rate moves all day, so if you check one app now and the other one tonight, it’s not fair.'],
    ['Type the same amount in both', 'If you have $300, the money and the fee should add up to $300 in both, and pick bank or cash in both too.'],
    ['Don’t stop at the $0 fee', 'An app can say the fee is $0 and give your mom a worse exchange rate, so she still ends up with less.'],
    ['The bigger pile wins', 'Look for how many pesos or rupees your mom gets, because the fee and the rate are already in that number.'],
    ['Then look at the day', 'If one app gets her a little more but it takes 4 days, and the rent’s due tomorrow, go with the fast one.'],
  ]),
  // Payout
  '2027-03-09-3': make(468, [
    ['So what’s a payout anyway?', 'You’re sending money home and it makes you pick a payout, but it never really tells you what that is.'],
    ['It’s how your mom gets paid', 'That’s pretty much it. The payout is the last part, when the money actually ends up with her.'],
    ['It’s like ordering food', 'You can get it brought to your door or you can go pick it up, and it’s the same food either way.'],
    ['Your mom has a few choices', 'The money can go in her bank account, or on her phone, or she can go get cash at a store.'],
    ['They don’t all cost the same', 'Say a bank payout is $0 and cash is $4. If you send money every month, the cash one is $48 a year.'],
    ['So ask your mom which one', 'If the cash pickup place is two hours away, she’s gonna be walking around all day just to get it.'],
  ]),
  // Averages, the blog post's second carousel: one slide a section
  '2027-03-10-3': make(469, [
    ['Fast for them, slow for you?', 'An app can say money gets home in 2 minutes, and somebody’s mom could still be waiting 3 days for hers.'],
    ['The average person isn’t real', 'If 99 people wait 2 minutes and one waits 3 days, the average is 45 minutes, and nobody waited 45 minutes.'],
    ['It could be the hospital money', 'Most money you send home can be a little late. But if your dad’s in the hospital, 3 days is way too long.'],
    ['Every way to send has a bad day', 'Like in December 2017 there was so much Bitcoin traffic that 10 minutes turned into 30 or even 60.'],
    ['More stops means more bad luck', 'Say your money goes through 5 banks and each one’s slow 1% of the time. That’s about 1 in 20 for you.'],
    ['Look at the one in the back', 'Line up everybody’s transfers from fastest to slowest. If the last one’s really far behind, that’s the problem.'],
  ]),
  // Before a holiday weekend
  '2027-03-11-3': make(470, [
    ['Money takes long weekends too', 'If you send money home right before a holiday it can just sit there, so save this and check 5 things first.'],
    ['Is it a holiday over there?', 'It could be a normal Thursday for you, and your mom’s bank is closed because the whole town’s at a party.'],
    ['Is it a holiday here?', 'If you’re paying from your bank and US banks are closed, the money might not even leave till they open.'],
    ['Skip Saturday and Sunday', 'They’re not business days. So if you pay on Thursday and it takes 3 business days, it gets there on Tuesday.'],
    ['Read the date on the receipt', 'It says which day the money will be there. If that’s too late, you usually have 30 minutes to cancel.'],
    ['Is the pickup place open?', 'If your mom’s getting cash, look up the store’s holiday hours, or she could go all the way there for nothing.'],
  ]),
  // Mexico before Easter
  '2027-03-12-3': make(471, [
    ['Sending to Mexico before Easter?', 'Banks there close for 2 days, so check these 5 things if your family’s waiting on money from you.'],
    ['Banks close March 25 and 26', 'That’s Thursday and Friday, so if your mom needs to talk to somebody at the bank, she has to go before.'],
    ['ATMs and cards still work', 'So if the money’s already in your mom’s account, she can still take out cash or pay with her card.'],
    ['SPEI works the whole time', 'That’s how banks in Mexico send money to each other, and it goes day and night, even when they’re closed.'],
    ['Call the store about the hours', 'If your mom’s picking up cash, the store might close early for Semana Santa, so ask before she goes.'],
    ['Send it by Friday the 19th', 'Then the banks in Mexico are still open that Monday, Tuesday and Wednesday if something goes wrong.'],
  ]),
  // 180 days
  '2027-03-13-3': make(472, [
    ['You get 180 days to report it', 'If you send money home from the US and it goes wrong, you have around 6 months to tell them.'],
    ['Like if some of it’s missing', 'Say your receipt says your mom gets 3,600 pesos and she only got 3,400. You can report that.'],
    ['Or if it got there late', 'If the money showed up after the date on your receipt, that counts as a mistake too, so tell them.'],
    ['Start counting from that date', 'You get 180 days from the day your receipt says the money would be there, so go find the receipt.'],
    ['Then they get 90 days', 'That’s how long the company has to look into it, so write down the day you called and what they said.'],
    ['What if they don’t fix it?', 'You can send a complaint to the Consumer Financial Protection Bureau. It’s a US government office.'],
  ]),
  // The rate on Google or the rate in your app
  '2027-03-14-3': make(473, [
    ['Google’s rate or your app’s rate?', 'You look up the exchange rate to send money home, and then your app shows a lower one. So who’s right?'],
    ['Google shows the one in the middle', 'It’s called the mid-market rate. It’s kinda what banks trade at, and most people don’t get that one.'],
    ['Your app adds a little for itself', 'It works like a corner store. They get the milk for one price and then they sell it to you for more.'],
    ['That gap is your mom’s money', 'Say Google says 18 pesos for $1 and your app says 17.50. If you send $200, that’s 100 pesos gone.'],
    ['Use Google’s to check your app', 'If they’re really close, that’s good. If your app’s way lower, go look at another app before you send.'],
    ['Use your app’s to tell your mom', 'That’s the exchange rate you really get, so use it when you tell her how many pesos are coming.'],
  ]),
  // Your rights
  '2027-03-15-3': make(474, [
    ['5 rights you have and don’t know', 'If you send money home from the US, most companies have to do these 5 things for you.'],
    ['They show you the price first', 'Before you pay, you get to see the fee, the exchange rate and how much money your mom’s gonna get.'],
    ['They have to give you a date', 'It’s on the receipt, and it’s the day the money will be there, so you’re not just guessing.'],
    ['You can change your mind', 'You usually have 30 minutes to cancel after you pay, if your family doesn’t have the money yet.'],
    ['They look into mistakes', 'If the wrong amount got there or it was late, you have 180 days to tell them and they have to check.'],
    ['You can complain about them', 'If the company won’t help, tell the Consumer Financial Protection Bureau. It’s a US government office.'],
  ]),
  // Compliance check
  '2027-03-16-3': make(475, [
    ['Am I in trouble with my app?', 'You sent money home and now it says “compliance check”. It’s usually nothing bad, they just have to look.'],
    ['They’re making sure you’re you', 'The law says the app has to check who’s sending the money and who’s getting it, so criminals can’t use it.'],
    ['It’s like airport security', 'Everybody’s bag goes through the machine, and sometimes they open yours, even if it’s just socks.'],
    ['Maybe your name looked familiar', 'There’s a list of people they can’t send money to, so if your name’s really close, a person has to look.'],
    ['Or you sent way more than usual', 'Say you always send $200 and then it’s $3,000 for your dad’s surgery. That’s fine, but they might ask.'],
    ['Just send what they ask for', 'It’s usually a photo of your ID. But do it inside the app, and don’t tap on a link somebody texted you.'],
  ]),
  // Who still gets left out, the blog post's second carousel: one slide a section
  '2027-03-17-3': make(476, [
    ['Super fast, but not for your mom', 'Money can get home in 4 seconds now, but if your mom doesn’t have a smartphone, that doesn’t help her.'],
    ['She pays more for using cash', 'In early 2025, sending $200 with cash and not online was $4.62 more, so like $55 a year if it’s every month.'],
    ['Some people have no account', 'It’s around 1.3 billion adults, with nothing at a bank or on a phone, so there’s nowhere to send the money.'],
    ['They have signal, but no internet', 'That’s 3.1 billion people, and a lot of it’s because phones and data cost too much where they live.'],
    ['Then the app wants an ID', 'About 800 million people don’t have an official one, so they can’t even get past the sign-up page.'],
    ['60 seconds isn’t enough', 'About 1 in 6 people has a disability. If your hands move slow, the code runs out before you’re done typing it.'],
    ['And the bus only takes cash', 'So your mom still needs a place to get cash that’s close and open, with enough money there that day.'],
  ]),
  // Before you switch companies
  '2027-03-18-3': make(477, [
    ['Switching apps? Save this first', 'If you found a new app for sending money home, check these 5 things before you delete the old one.'],
    ['Is any money still on its way?', 'Make sure your last transfer got to your mom, because your old app is who you call if it didn’t.'],
    ['Save your old receipts', 'You have 180 days to report a mistake, so take screenshots of them before you close your account.'],
    ['Is that rate just for new people?', 'Some apps give you a really good exchange rate one time when you’re new, so find out what you get after that.'],
    ['Does the new one have a license?', 'You can look up if it has one for your state on a website called NMLS Consumer Access, and it’s free.'],
    ['Does it work for your mom?', 'Like if she always picks up cash and the new app only sends to bank accounts, that’s not gonna work.'],
  ]),
  // Holi
  '2027-03-19-3': make(478, [
    ['Sending money home for Holi?', 'If your family’s in India, check these 5 things now so they have the money before the colors come out.'],
    ['Ask if your mom’s bank is closed', 'Bank holidays in India change by state, so hers could be closed when your aunt’s bank is open.'],
    ['Money still moves on a holiday', 'NEFT is how banks in India send money to each other, and it runs all day, every day of the year.'],
    ['The 5th one is always a zero', 'The bank code’s called an IFSC and it has 11 characters. If you typed the letter O in that spot, fix it.'],
    ['See how many rupees they get', 'Say one app gives you 95 rupees for $1 and another gives you 93. On $100 that’s 200 rupees for sweets.'],
    ['Save the UTR number', 'It’s the number for that one transfer, and if the money doesn’t show up, your mom’s bank will ask for it.'],
  ]),
  // The 1% tax
  '2027-03-20-3': make(479, [
    ['There’s a 1% tax if you pay cash', 'It started in January 2026, and it’s for when you’re in the US and you send money home to another country.'],
    ['On $500 it’s $5 more', 'So if you walk into a store and pay cash to send your mom $500, you pay the fee and then $5 for the tax.'],
    ['Money orders count too', 'And so do cashier’s checks. They work kinda like cash, so if you pay with one, you pay the 1%.'],
    ['Paying from your bank is fine', 'If you pay from your bank account, or with a US debit or credit card, you don’t pay the tax at all.'],
    ['Everybody pays it, citizens too', 'It doesn’t matter where you were born. If you’re the one sending it and you pay in cash, you pay the 1%.'],
    ['$5 a month is $60 a year', 'So if you always send $500 in cash, ask if you can pay from your bank account, and there’s no tax.'],
  ]),
  // One big transfer or four small ones
  '2027-03-21-3': make(480, [
    ['Send $400 once, or $100 4 times?', 'It’s the same $400 going home to your mom, but one of these ways can cost you a lot more in fees.'],
    ['One big one has one fee', 'Say the app charges $5 every time. You send your mom the whole $400, you pay $5 and you’re done.'],
    ['Four small ones have four fees', 'It’s $5 every time, so you pay $20 to send her the same $400, and that’s $15 more than before.'],
    ['With a percent fee, it’s a tie', 'If the app takes 2%, that’s $8 on $400. And it’s $2 on every $100, so 4 of those is still $8.'],
    ['Small wins if she’s out of food', 'Your mom buys groceries every week, so she can’t really wait a month for you to save up the $400.'],
    ['Or just do two', 'Send her $200 every 2 weeks. With that $5 fee it’s $10, and your mom’s not waiting for a whole month.'],
  ]),
  // Set yourself up for the year
  '2027-03-22-3': make(481, [
    ['Do this once and relax all year', 'If you send money home every month, here’s 5 things you can set up today so it’s way easier every time.'],
    ['Save everybody’s info one time', 'Type in your mom’s name and account number, have her check it, and then you never have to type it again.'],
    ['Put their holidays in your phone', 'Look up when the banks are closed in your mom’s country, so you know which months to send it early.'],
    ['Pick one day to send it', 'Like the day after you get paid. Then you don’t forget, and your mom knows when the money’s coming.'],
    ['Let your phone watch the rate', 'You can set an alert in our app, and it tells you when your family would get the amount you picked.'],
    ['Keep the receipts in one place', 'Make a folder for them, because you get 180 days to report a mistake and you’ll need the receipt for it.'],
  ]),
  // Total cost
  '2027-03-23-3': make(482, [
    ['The fee was $3, but you paid $9', 'Say that happens when you send money home. The other $6 is hiding, and there’s a word for all of it.'],
    ['The word is total cost', 'It’s everything you lose when you send it, so you put the fee and the exchange rate together.'],
    ['It’s like a cheap plane ticket', 'The ticket looks super cheap, and then you pay for your bag and your seat and it’s not cheap anymore.'],
    ['So here’s where the $9 went', 'You sent $200 and the fee was $3 on top. The rate was 3% worse than the real one, and that’s $6.'],
    ['The pickup place might take some', 'Sometimes the store charges your mom to pick up the cash, so ask about that, because it counts too.'],
    ['So compare the total', 'Say another app charges a $5 fee, but the rate’s only 1% worse. That’s $7, so it’s cheaper than the $3 one.'],
  ]),
  // Scams, fake rates and crypto promises, the blog post's second carousel: one slide a section
  '2027-03-24-3': make(483, [
    ['Would your mom fall for this?', 'Scammers text families who send money home, so go through these with her before one of them finds her.'],
    ['They took $12.5 billion in 2024', 'That’s just what people in the US reported, and scammers love bank transfers and crypto the most.'],
    ['The exchange rate’s too good', 'If it’s better than the one you see online, ask how. And if they say it’s free, check the rate anyway.'],
    ['They want you to pay in crypto', 'They’ll say you owe a fine, or your bank account got hacked. Nobody real makes you pay that way.'],
    ['A wrong number gets really nice', 'You talk for months, and then they have an investment for you. The app is fake and so is the money in it.'],
    ['They say don’t tell your family', 'If somebody wants you to hurry up and keep it a secret, just hang up and go tell your family.'],
    ['Call right away if you paid', 'Tell the company you used that it was a scam and ask for the money back. Then go to ReportFraud.ftc.gov.'],
    ['Or just wait till tomorrow', 'If something feels weird, don’t send it yet. Your money’s still gonna be there in the morning.', 1],
  ]),
};
