// Send money to the Philippines. Survey figures: the lab's copy of the World Bank's file for US to
// the Philippines (public/data/rpw/USA_PHL.json in the website repo), every service, % of $200.

export default {
  slug: 'the-philippines',
  name: 'the Philippines',
  money: 'pesos',
  code: 'PHP',
  sign: '₱',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to the Philippines from the US: compare costs',
  description: 'Compare fees and exchange rates for sending money from the US to the Philippines, and see how many pesos arrive. GCash, bank or cash.',
  h1: 'Send money to the Philippines from the US',
  lead: 'See who gets the most pesos to your family, after the fee and the exchange rate.',
  pictureAlt: 'A house on stilts by the sea in the Philippines with star lanterns, and a phone showing the RemitBridge app set to send $500 to the Philippines',
  costTitle: 'What $200 to the Philippines really costs',
  costLead: 'Money sent to a mobile wallet cost less than half as much as cash pickup.',
  survey: {
    services: 58, total: 4.52, fee: 3.11, rate: 1.4,
    paidBy: [['Debit card', 3.38], ['Bank transfer', 4.23], ['Cash', 5.2], ['Credit card', 5.78]],
    receivedBy: [['Mobile wallet', 1.89], ['Bank account', 3.46], ['Cash pickup', 5.03]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'Wallets are more common than bank accounts: 36% of adults have e-money, and 23% have a bank account.',
  ways: [
    { picture: 'wallet-ph', title: 'Mobile wallet', text: 'The money goes to the phone, ready to spend. To claim a transfer in GCash, the account has to be fully verified, and there are 90 days to do it.', need: ['The cell phone number on the wallet', 'The exact name it’s registered to', 'A fully verified account'] },
    { picture: 'bank', title: 'Bank deposit', text: 'Pesos land in a bank account. Your family can move up to ₱50,000 at a time to other banks and wallets with InstaPay, at any hour.', need: ['Full name, as the bank has it', 'Account number', 'The bank’s name'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'Pawnshops, malls and remittance centers pay out cash across the islands. It’s easy to find, and in the survey it was the most expensive way to receive.', need: ['Name exactly as on their ID', 'The reference number you’re given', 'A valid ID at the counter'] },
  ],
  hiddenLead: 'In the survey, services that charged no fee still took up to $5.90 of every $200 through the exchange rate.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 62.8 }, { fee: 3.99, rate: 64 }] },
  check: {
    picture: 'check-ph', title: 'Match the name exactly',
    text: 'A nickname or a missing middle name can hold up a wallet transfer or a pickup. Copy it from your family’s ID, or from the app itself.',
    pair: [['Maria Cristina Reyes Santos', 'As on the ID'], ['Tina Santos', 'Can be held up']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-ph',
    total: { value: '$35.6 billion', text: 'was sent home through banks in 2025, a record, and 3.3% more than in 2024.' },
    cards: [
      { value: '95%', of100: 95, text: 'of families who receive money from abroad spend some of it on food and other household needs.' },
      { value: 'Half', of100: 50, text: 'of adults had an account of any kind in 2025, so cash pickup still matters.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to the Philippines?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, sending to a mobile wallet cost the least on average, though only six services offered it, and paying by debit card beat paying in cash.'],
    ['Can I send money from the US to GCash?', 'Yes, with transfer companies that offer it. The account has to be fully verified, and the name you type has to match the registered name. If your family claims with a reference number, three wrong tries lock it for 24 hours.'],
    ['Is GCash or a bank better?', 'In the survey, wallets cost $3.78 for every $200 on average, and bank accounts $6.92. Compare both for the day you send, because one company’s bank price can beat another’s wallet price.'],
    ['Does a zero-fee transfer cost nothing?', 'Rarely. Five services in the survey charged no fee, and they still took 1.55% on average through a weaker exchange rate. That’s about $3 of every $200.'],
    ['Why isn’t the rate the one I see on Google?', 'That’s the mid-market rate, the middle of what banks charge each other. Most companies give you a little less and keep the difference. Compare the pesos that arrive, not the rate.'],
  ],
  appsPost: 'apps-to-check-us-to-the-philippines-rates',
  post: { slug: 'nobody-pays-us', title: 'why no company pays us' },
  sources: [
    ['Bangko Sentral ng Pilipinas figures for 2025, in the Manila Bulletin', 'https://mb.com.ph/2026/02/16/filipino-remittances-hit-record-356-billion-in-2025-on-holiday-surge'],
    ['BSP on who has an account, in BusinessWorld', 'https://www.bworldonline.com/editors-picks/2026/04/17/743500/financial-account-ownership-among-filipinos-at-50-bsp/'],
    ['BSP on what families spend it on, in the Inquirer', 'https://newsinfo.inquirer.net/2153866/bsp-data-ofw-remittances-go-to-food-basic-needs'],
    ['InstaPay’s limit and hours, in the Philippine Star', 'https://www.philstar.com/business/2026/07/30/2545627/bsp-rolls-out-new-payment-tools'],
    ['GCash: claiming a transfer from abroad', 'https://help.gcash.com/hc/en-us/articles/28286340757017-Claim-remittance-with-GCash'],
  ],
  getTitle: 'Get more pesos home.',
};
