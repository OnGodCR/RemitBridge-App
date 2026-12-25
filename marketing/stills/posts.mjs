/**
 * The carousels and still posts, one list of slides per calendar ID.
 * A slide is a photo and a few words. *Stars* turn words green. `source` names where a figure comes from, on the slide itself.
 * Photos: the story film's own (../story-video/photo-list.md says who took them), or a file in photos/. They stay out of git.
 */
const film = (n) => `../story-video/photos/${n}`;
export const POSTS = {
  '2026-12-25-3': [
    { photo: film('src/india-full.jpg'), at: '46% 100%', zoom: 1.0, words: ['$905 BILLION', '*SENT HOME*'], source: 'World Bank, 2024' },
    { photo: film('src/key.jpg'), at: '50% 30%', zoom: 1.25, words: ['RENT'] },
    { photo: film('src/chai.jpg'), at: '52% 42%', zoom: 1.5, words: ['FOOD'] },
    { photo: film('src/backpack.jpg'), at: '50% 60%', zoom: 1.0, words: ['SCHOOL'] },
    { photo: film('src/pills.jpg'), at: '38% 40%', zoom: 1.12, words: ['MEDICINE'] },
    { photo: film('src/calculator.jpg'), at: '50% 45%', zoom: 1.35, words: ['FEES COME', '*OUT OF THIS*'] },
    { end: true, words: ['SEE WHAT', '*ARRIVES*'] },
  ],
  // An informational one (D258): real sentences, one point a slide, over paper art from ../dilemmas/story301.js.
  '2026-12-26-3': [
    { art: [301, 0.5], tone: 'dark', title: 'The fee says $6.<br>It really costs $9.95.', body: 'Where the money goes when you send $200 from the US to Mexico.' },
    { art: [301, 1.5], title: 'First, there’s the $6 fee', body: 'This is the part everybody shows you. It goes on top of the $200, so the person sending pays $206.', source: true },
    { art: [301, 2.5], title: 'Then, there’s the exchange rate', body: 'The gap is only 37 centavos on every dollar. But you’re sending 200 of them, so it adds up to $3.95.', source: true, notes: [[78, 716, 'Mid‑market rate, in pesos for $1'], [78, 1064, 'What this place gives you']] },
    { art: [301, 3.5], title: 'So 74 pesos never get there', body: 'The family gets 3,674 pesos. At the mid‑market rate, it would be 3,748.', source: true },
    { art: [301, 4.5], title: 'Now try a second place', body: 'Same $200, same $6 fee, and 34 more pesos get home. You’d never know that from looking at the fee.', source: true,
      table: [['', 'Cash pickup', 'A bank'], ['Fee', '$6.00', '$6.00'], ['$1 gets', '18.37', '18.54'], ['Arrives', '3,674 pesos', '3,708 pesos'], ['Total cost', '$9.95', '$8.24']] },
    { art: [301, 5.5], title: 'Save this for next time', list: ['Ask how much arrives, in their money.', 'Ask one more place, for the same amount, on the same day.', 'Go with the one where more arrives, even if its fee is higher.'], foot: 'RemitBridge compares them for you. It’s free, on iPhone and Android.' },
  ],
};
