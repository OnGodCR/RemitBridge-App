// Send money to Bangladesh. Survey figures: the lab's copy of the World Bank's file for US to Bangladesh
// (public/data/rpw/USA_BGD.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'bangladesh',
  name: 'Bangladesh',
  money: 'taka',
  code: 'BDT',
  sign: 'Tk ',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Bangladesh from the US: see what arrives',
  description: 'Compare fees and exchange rates for sending money from the US to Bangladesh, and see how much taka arrives. bKash, bank deposit and the 2.5% bonus.',
  h1: 'Send money to Bangladesh from the US',
  lead: 'See who gets the most taka to your family, after the fee and the exchange rate.',
  pictureAlt: 'A tin-roofed village home in Bangladesh by a pond of water lilies, a cycle rickshaw outside, and a phone showing the RemitBridge app set to send $500 there',
  costTitle: 'What $200 to Bangladesh really costs',
  costLead: 'Two thirds of the cost was hidden in the exchange rate, not in the fee.',
  survey: {
    services: 24, total: 7.61, fee: 2.53, rate: 5.08,
    paidBy: [['Debit card', 6.59], ['Bank transfer', 6.67], ['Credit card', 9.1], ['Cash', 9.53]],
    receivedBy: [['Phone wallet', 6.04], ['Bank account', 7.1], ['Cash pickup', 8.47]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'A phone wallet was the cheapest way to receive it, and cash the dearest.',
  ways: [
    { picture: 'wallet-bd', title: 'bKash and other wallets', text: 'The money lands on the phone. One transfer can be up to Tk 250,000, before the government’s bonus. Taking it out at some ATMs costs Tk 7 for every Tk 1,000.', need: ['The wallet number, starting +880', 'Full name, exactly as registered', 'Which wallet it is'] },
    { picture: 'bank', title: 'Bank deposit', text: 'Better for larger amounts, and for money the family wants to keep. Give the branch as well as the bank.', need: ['Full name, as the bank has it', 'Account number, up to 17 digits', 'The bank and its branch'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'It works without a phone or an account. In the survey it cost $16.94 for every $200, nearly $5 more than a wallet.', need: ['Name exactly as on their ID', 'The PIN or number you’re given', 'A photo ID at the counter'] },
  ],
  hiddenLead: 'On this route the exchange rate matters more than anything else. A $0 fee says very little.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 118.5 }, { fee: 3.99, rate: 123.8 }] },
  check: {
    picture: 'check-bd', title: 'Match the wallet’s name',
    text: 'bKash needs the number and the full name exactly as they were registered. Ask your family to read both from the app.',
    pair: [['Md. Karim Hossain', 'As registered'], ['Karim bhai', 'Won’t match']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-bd',
    total: { value: '$35.6 billion', text: 'reached Bangladesh in the year to June 2026, 17.3% more than the year before.' },
    cards: [
      { value: '8.5%', of100: 8.5, text: 'came from the US: about $3 billion, the fifth most of any country.' },
      { value: '2.5%', picture: 'bonus-bd', text: 'extra is added by the government of Bangladesh. Send through a bank, wallet or licensed company to get it.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to Bangladesh?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, money sent to a phone wallet cost $12.08 for every $200 on average, against $14.20 to a bank account and $16.94 for cash pickup.'],
    ['How does the 2.5% bonus work?', 'Bangladesh adds 2.5% to money that people who live and work abroad send home through legal channels. On Tk 50,000 that’s Tk 1,250. The bank or wallet pays it to your family in taka. The government has kept it for the budget year that ends in June 2027.'],
    ['Do we need papers to get the bonus?', 'Bangladesh’s central bank dropped the paperwork in May 2022, for any amount. Some companies still ask for papers above Tk 500,000, so check with yours before a large transfer.'],
    ['How much can I send to bKash?', 'Up to Tk 250,000 in one transfer, and a wallet can hold up to Tk 300,000. Your transfer company may set a lower limit. For more, use a bank account.'],
    ['Is the bonus the same with every company?', 'It’s the government’s money, so it doesn’t make one company better than another. Compare the taka that arrive before the bonus.'],
  ],
  card: 'bKash, an account or cash.',
  near: ['india', 'pakistan', 'vietnam'],
  post: { slug: 'nobody-pays-us', title: 'why no company pays us' },
  sources: [
    ['UNB: money sent home in the year to June 2026', 'https://unb.com.bd/category/business/remittance-inflows-hit-historic-high-of-3556-billion-in-fy26/189623'],
    ['Dhaka Tribune: where it comes from', 'https://www.dhakatribune.com/business/banks/417071/fy26-62%25-remittances-came-from-just-5-countries'],
    ['The Financial Express: the 2.5% bonus in 2026 and 2027', 'https://thefinancialexpress.com.bd/budget-2026-27/25pc-cash-incentive-on-remittances-to-continue'],
    ['The Daily Star: no papers for the bonus', 'https://www.thedailystar.net/business/organisation-news/news/no-need-submit-papers-get-incentive-3030421'],
    ['The Daily Star: limits for wallets', 'https://www.thedailystar.net/business/news/incoming-remittance-limit-thru-mfs-doubles-3487486'],
    ['bKash: receiving money from abroad', 'https://www.bkash.com/en/products-services/remittance/money-transfer-service'],
    ['A transfer company’s help page: what a transfer in taka needs', 'https://wise.com/help/articles/2932161/guide-to-bdt-transfers'],
  ],
  getTitle: 'Get more taka home.',
};
