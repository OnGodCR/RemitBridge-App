/**
 * The carousels and still posts, one list of slides per calendar ID.
 * A slide is a photo and a few words. *Stars* turn words green. `source` names where a figure comes from, on the slide itself.
 * Photos: the story film's own (../story-video/photo-list.md says who took them), or a file in photos/. They stay out of git.
 */
const film = (n) => `../story-video/photos/${n}`;
export const POSTS = {
  // One slide for each section of the blog post, after the first, and the last slide always sends people to the app (Angad, December 25). One big sentence, one small one and one picture a slide (D258).
  '2026-12-25-3': [
    { art: [300, 0.5], tone: 'dark', title: '$905 billion got sent home in 2024', body: 'And that’s just regular people, sending money back to their family.' },
    { art: [300, 1.5], title: 'Sometimes it’s the only paycheck', body: 'Like for somebody’s retired parents, it’s the rent and the groceries and pretty much everything.' },
    { art: [300, 2.5], title: 'It’s also for emergencies', body: 'Somebody gets sick and needs the money today, so a transfer that takes 3 days is really bad.' },
    { art: [300, 3.5], title: 'It keeps kids in school', body: 'Like tuition, books, uniforms, even the bus. And the fees can eat up the textbook money.' },
    { art: [300, 4.5], title: 'It pays for the doctor too', body: 'If you don’t have insurance and the money shows up late, then the medicine does too.' },
    { art: [300, 5.5], title: 'And the whole town gets some', body: 'Because it gets spent at the market down the street, and the pharmacy, and the school.' },
    { art: [300, 6.5], title: 'But it was built for businesses', body: 'Say the fee is $10. That’s nothing on a $50,000 payment, but it’s 5% of the $200 for your mom.' },
    { art: [300, 7.5], title: 'So yeah, it’s kind of a big deal', body: 'And sending $200 still costs around $13 on average, which is a lot of groceries.' },
    { art: [300, 8.5], tone: 'dark', title: 'Check what gets there first', body: 'RemitBridge compares it for you and it’s free, on the App Store and Google Play.' },
  ],
  '2026-12-26-3': [
    { art: [301, 0.5], tone: 'dark', title: 'They said $6, but it really cost $9.95', body: 'This was for sending $200 from the US to Mexico.' },
    { art: [301, 1.5], title: 'A bank wire takes the long way', body: 'It usually goes through a few other banks first, so it can take 1 to 5 days.' },
    { art: [301, 2.5], title: 'Apps already have money there', body: 'So they just pay your family out of that, which is why it can show up in minutes.' },
    { art: [301, 3.5], title: 'Okay so here’s a real $200', body: 'Both places had a $6 fee, but the exchange rate took $3.95 more at one and $2.24 at the other.' },
    { art: [301, 4.5], tone: 'dark', title: 'And the bank was cheaper', body: '$8.24 instead of $9.95, which is kinda the opposite of what everybody tells you.' },
    { art: [301, 5.5], title: 'So ask how much gets there', body: 'It’s different for every country, and it changes pretty much every day.' },
    { art: [301, 6.5], tone: 'dark', title: 'Check what gets there first', body: 'RemitBridge compares it for you and it’s free, on the App Store and Google Play.' },
  ],
};
