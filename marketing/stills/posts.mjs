/**
 * The carousels and still posts, one list of slides per calendar ID.
 * A slide is a photo and a few words. *Stars* turn words green. `source` names where a figure comes from, on the slide itself.
 * Photos: the story film's own (../story-video/photo-list.md says who took them), or a file in photos/. They stay out of git.
 */
const film = (n) => `../story-video/photos/${n}`;
export const POSTS = {
  '2026-12-25-3': [
    { art: [300, 0.5], tone: 'dark', title: '$905 billion got sent home in 2024', body: 'It’s called a remittance.' },
    { art: [300, 1.5], title: 'It’s money for family abroad', body: 'Like when your parents send some to your grandparents.' },
    { art: [300, 2.5], title: 'It pays for rent, food and school', body: 'And medicine, and whatever else comes up.' },
    { art: [300, 3.5], title: 'Sending $200 costs about $13', body: 'That’s the average, with the fee and the exchange rate.' },
    { art: [300, 4.5], title: 'So what do you call it?', body: 'A remittance, or just “sending money”?' },
  ],
  // An informational one (D258): one big sentence, one small one and one picture a slide. The art is ../dilemmas/story301.js.
  '2026-12-26-3': [
    { art: [301, 0.5], tone: 'dark', title: 'This $6 transfer really costs $9.95', body: 'It’s for sending $200 from the US to Mexico.' },
    { art: [301, 1.5], title: '$6 is the fee', body: 'It’s the part everybody shows you.' },
    { art: [301, 2.5], title: '$3.95 is the exchange rate', body: 'It’s easy to miss unless you check.' },
    { art: [301, 3.5], title: 'Another place only cost $8.24', body: 'It had the same $6 fee, but a better rate.' },
    { art: [301, 4.5], title: 'Always ask how much arrives', body: 'RemitBridge shows you, and it’s free.' },
  ],
};
