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
  '2026-12-26-3': [
    { photo: 'photos/wallet.jpg', at: '48% 50%', zoom: 1.0, words: ['SENT $200.', "*WHERE'D $10 GO?*"], source: 'World Bank, August 2025' },
    { photo: 'photos/coins-hands.jpg', at: '50% 100%', zoom: 1.25, words: ['$6 WAS', '*THE FEE*'] },
    { photo: 'photos/rate-board.jpg', at: '75% 55%', zoom: 1.25, words: ['$3.95 WAS', '*THE RATE*'] },
    { photo: 'photos/column.jpg', at: '50% 40%', zoom: 1.0, words: ['A BANK TOOK', '*ONLY $8.24*'] },
    { photo: 'photos/fruit.jpg', at: '50% 40%', zoom: 1.0, words: ['SAME $6 FEE.', '*34 MORE PESOS*'] },
    { end: true, words: ['SEE WHAT', '*ARRIVES*'] },
  ],
};
