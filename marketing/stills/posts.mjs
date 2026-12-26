/**
 * The carousels and still posts, one list of slides per calendar ID.
 * A slide is a photo and a few words. *Stars* turn words green. `source` names where a figure comes from, on the slide itself.
 * Photos: the story film's own (../story-video/photo-list.md says who took them), or a file in photos/. They stay out of git.
 */
const film = (n) => `../story-video/photos/${n}`;
export const POSTS = {
  '2026-12-25-3': [
    { art: [300, 0.5], tone: 'dark', title: '$905 billion got sent home in 2024', body: 'And that’s just regular people, sending money back to their family.' },
    { art: [300, 1.5], title: 'It’s like Venmo, but for Grandma', body: 'If she’s in another country it’s called a remittance, which sounds way harder than it is.' },
    { art: [300, 2.5], title: 'And it goes to super normal stuff', body: 'Like rent, groceries, school, medicine, or whatever just broke at home.' },
    { art: [300, 3.5], title: 'Sending $200 costs around $13', body: 'That’s on average, and some of it hides in the exchange rate, so you don’t notice.' },
    { art: [300, 4.5], title: 'So what do you guys call it?', body: 'Like, does anybody actually say remittance, or do you just say you’re sending money?' },
  ],
  // An informational one (D258): one big sentence, one small one and one picture a slide. The art is ../dilemmas/story301.js.
  '2026-12-26-3': [
    { art: [301, 0.5], tone: 'dark', title: 'They said $6, but it really cost $9.95', body: 'This was for sending $200 from the US to Mexico.' },
    { art: [301, 1.5], title: 'Okay so the $6 is just the fee', body: 'That’s the part they actually tell you about.' },
    { art: [301, 2.5], title: 'And $3.95 is the exchange rate', body: 'They don’t really point that one out, so you have to go check it yourself.' },
    { art: [301, 3.5], title: 'And another place only cost $8.24', body: 'Same $6 fee and everything, they just gave a better rate.' },
    { art: [301, 4.5], title: 'So ask how much gets there', body: 'That’s the number you want, and RemitBridge shows it to you for free.' },
  ],
};
