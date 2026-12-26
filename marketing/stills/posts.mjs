/**
 * The carousels and still posts, one list of slides per calendar ID.
 * A slide is a photo and a few words. *Stars* turn words green. `source` names where a figure comes from, on the slide itself.
 * Photos: the story film's own (../story-video/photo-list.md says who took them), or a file in photos/. They stay out of git.
 */
const film = (n) => `../story-video/photos/${n}`;
export const POSTS = {
  // One slide for each section of the blog post, after the first, and the last slide always sends people to the app, with the store badges and "Link in bio" in place of the small sentence (Angad, December 25). One big sentence, one small one and one picture a slide (D258).
  '2026-12-25-3': [
    { art: [300, 0.5], tone: 'dark', title: '$905 billion got sent home in 2024', body: 'And that’s just regular people, sending money back to their family.' },
    { art: [300, 1.5], title: 'Sometimes it’s the only paycheck', body: 'Like for somebody’s retired parents, it’s the rent and the groceries and pretty much everything.' },
    { art: [300, 2.5], title: 'It’s also for emergencies', body: 'Somebody gets sick and needs the money today, so a transfer that takes 3 days is really bad.' },
    { art: [300, 3.5], title: 'It keeps kids in school', body: 'Like tuition, books, uniforms, even the bus. And the fees can eat up the textbook money.' },
    { art: [300, 4.5], title: 'It pays for the doctor too', body: 'If you don’t have insurance and the money shows up late, then the medicine does too.' },
    { art: [300, 5.5], title: 'And the whole town gets some', body: 'Because it gets spent at the market down the street, and the pharmacy, and the school.' },
    { art: [300, 6.5], title: 'But it was built for businesses', body: 'Say the fee is $10. That’s nothing on a $50,000 payment, but it’s 5% of the $200 for your mom.' },
    { art: [300, 7.5], title: 'So yeah, it’s kind of a big deal', body: 'And sending $200 still costs around $13 on average, which is a lot of groceries.' },
    { art: [300, 8.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-26-3': [
    { art: [301, 0.5], tone: 'dark', title: 'They said $6, but it really cost $9.95', body: 'This was for sending $200 from the US to Mexico.' },
    { art: [301, 1.5], title: 'A bank wire takes the long way', body: 'It usually goes through a few other banks first, so it can take 1 to 5 days.' },
    { art: [301, 2.5], title: 'Apps already have money there', body: 'So they just pay your family out of that, which is why it can show up in minutes.' },
    { art: [301, 3.5], title: 'Okay so here’s a real $200', body: 'Both places had a $6 fee, but the exchange rate took $3.95 more at one and $2.24 at the other.' },
    { art: [301, 4.5], tone: 'dark', title: 'And the bank was cheaper', body: '$8.24 instead of $9.95, which is kinda the opposite of what everybody tells you.' },
    { art: [301, 5.5], title: 'So ask how much gets there', body: 'It’s different for every country, and it changes pretty much every day.' },
    { art: [301, 6.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-27-3': [
    { art: [303, 0.5], tone: 'dark', title: 'There are 4 costs, but the ad shows 1', body: 'Okay so this is everything that comes out when you send money to another country.' },
    { art: [303, 1.5], title: 'The app itself shows 2 numbers', body: 'It’s the fee and the exchange rate, so everybody thinks that’s the whole price.' },
    { art: [303, 2.5], title: 'A $5 fee is kinda a lot on $50', body: 'It’s the same $5 no matter what, so that’s 10% of $50 but only 0.5% if you send $1,000.' },
    { art: [303, 3.5], title: 'Some fees grow with the money', body: 'Like a 1% fee is $2 on $200 but it’s $10 on $1,000, and a lot of places mix both kinds.' },
    { art: [303, 4.5], title: 'The exchange rate is a fee too', body: 'Most places give you a little less than the real rate and keep the rest, and it’s never on the fee line.' },
    { art: [303, 5.5], title: 'Then somebody takes some there', body: 'Like the pickup place or your family’s bank, and you don’t find out till they go get it.' },
    { art: [303, 6.5], title: 'So you just add up all 4', body: 'The flat fee, the percent, the exchange rate and the pickup part, and that’s what it really cost.' },
    { art: [303, 7.5], tone: 'dark', title: 'Same $6 fee, but not the same price', body: 'One was $8.24 and the other was $9.95 for sending $200, because of the exchange rate.' },
    { art: [303, 8.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-28-3': [
    { art: [304, 0.5], tone: 'dark', title: 'Same $200, but like 7x the cost', body: 'In 2025 the US to Mexico was 4.54%, and South Africa to Malawi was 31.48%.' },
    { art: [304, 1.5], title: 'It helps if they fight over you', body: 'UAE to India was around 1.5% because everybody wants those customers, but South Africa to Botswana was 16.45%.' },
    { art: [304, 2.5], title: 'Banks left some of these countries', body: 'Around 2015 Angola lost 37% of its foreign bank partners, so the money has to make more stops.' },
    { art: [304, 3.5], title: 'Some money is harder to get', body: 'Everybody trades pesos and rupees, but not a lot of people trade Malawian kwacha, so the rate’s worse.' },
    { art: [304, 4.5], title: 'Every country has its own rules', body: 'Like some of them make a company get a license first, so you don’t have as many to pick from.' },
    { art: [304, 5.5], title: 'Somebody has to drive it there', body: 'If your family lives far from a city, somebody still has to get the cash out to them, and that costs more.' },
    { art: [304, 6.5], title: 'Phones are a lot cheaper', body: 'Sending it to somebody’s phone was about 3.63% in early 2025, and banks were 14.55%.' },
    { art: [304, 7.5], title: 'What if there’s only one place?', body: 'Then they can charge more for the cash pickup, because where else are you gonna go?' },
    { art: [304, 8.5], title: 'It’s all about where it’s going', body: 'The family sending to Malawi didn’t do anything wrong, they just got a harder route.' },
    { art: [304, 9.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-29-3': [
    { art: [305, 0.5], tone: 'dark', title: 'Why pay the fee 16 times a year?', body: 'That’s about how many times the average person sends money from the US to Mexico.' },
    { art: [305, 1.5], title: 'Groceries are every week', body: 'And you get paid every week or two, so it’s easier if you just send some each time.' },
    { art: [305, 2.5], title: 'You’re ready for an emergency', body: 'If you already send all the time, you know how it works, so you can just send some extra that day.' },
    { art: [305, 3.5], title: 'If one gets lost, it’s just one', body: 'Like losing $200 is bad, but if you sent $1,600 all at once, that could be the whole year.' },
    { art: [305, 4.5], title: 'It’s a reason to call home', body: 'Every time you send some you can ask how everybody’s doing, and what they need it for.' },
    { art: [305, 5.5], title: 'It’s pretty much their payday', body: 'They’re counting on it to show up, kinda like you count on your paycheck.' },
    { art: [305, 6.5], tone: 'dark', title: 'But the fee really adds up', body: 'If it’s $5 every time, that’s 10% of a $50 transfer, and on $1,000 it’s only 0.5%.' },
    { art: [305, 7.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-30-3': [
    { art: [306, 0.5], tone: 'dark', title: 'They lost jobs and still sent money', body: 'The economy crashed in 2008 and 2009, and the money going home only dropped about 5%.' },
    { art: [306, 1.5], title: 'It covers you when you’re sick', body: 'In Jamaica it cut what families spent by 19%, and if they had no insurance, money from abroad covered it all.' },
    { art: [306, 2.5], title: 'One goes down, one goes up', body: 'In 2009 the money sent to Moldova fell 36%, and unemployment there went up 61%.' },
    { art: [306, 3.5], title: 'They got to keep the cow', body: 'After a flood in Ethiopia, families getting money from abroad could use that and not sell their animals.' },
    { art: [306, 4.5], title: 'It helps when nothing grows', body: 'Farmers in Ghana with more family working abroad didn’t have to sell as much stuff after a bad harvest.' },
    { art: [306, 5.5], tone: 'dark', title: 'It might even help stop a war', body: 'In 152 countries, more money coming in during a crisis meant a civil war was less likely the next year.' },
    { art: [306, 6.5], title: 'Okay but it’s not perfect', body: 'Sometimes it goes up when things are already getting better, so you can’t count on it every time.' },
    { art: [306, 7.5], title: 'And it has to get there fast', body: 'If it’s a week late and the hospital bill was already due, then it didn’t really help.' },
    { art: [306, 8.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
  '2026-12-31-3': [
    { art: [307, 0.5], tone: 'dark', title: 'SWIFT doesn’t move any money', body: 'Which is weird, because everybody thinks that’s how banks send it to other countries.' },
    { art: [307, 1.5], title: 'It’s basically a text message', body: 'It tells the other bank who to pay and how much, and that’s honestly all it does.' },
    { art: [307, 2.5], title: 'Other banks move the money', body: 'It can go through a few of them on the way, and each one can take a fee.' },
    { art: [307, 3.5], title: 'Then it has to be official', body: 'There’s one last system, usually the central bank’s, and after that nobody can take it back.' },
    { art: [307, 4.5], title: 'So it takes 3 different jobs', body: 'Somebody sends the message, somebody moves the money, and then somebody makes it final.' },
    { art: [307, 5.5], title: '“Sent” can mean not there yet', body: 'It usually just means the message went out, so if it’s Friday night it might not be there till Monday.' },
    { art: [307, 6.5], tone: 'dark', title: 'Check what gets there first', badges: true },
  ],
};
