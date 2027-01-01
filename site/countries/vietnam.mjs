// Send money to Vietnam. Survey figures: the lab's copy of the World Bank's file for US to Vietnam
// (public/data/rpw/USA_VNM.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'vietnam',
  name: 'Vietnam',
  money: 'dong',
  code: 'VND',
  sign: '₫',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Vietnam from the US: compare what arrives',
  description: 'Your family in Vietnam can get money in the bank, as cash, or at the door. See what it costs to send from the US, and what they’ll need for each one.',
  h1: 'Send money to Vietnam from the US',
  lead: 'See who gets the most dong to your family, after the fee and the exchange rate.',
  pictureAlt: 'An old-town house in Vietnam hung with silk lanterns, a bicycle with flowers outside, and a phone showing the RemitBridge app set to send $500 to Vietnam',
  costTitle: 'What $200 to Vietnam really costs',
  costLead: 'Most of it was the fee, and a debit card kept it lowest.',
  survey: {
    services: 35, total: 5.27, fee: 4.08, rate: 1.18,
    paidBy: [['Debit card', 3.93], ['Bank transfer', 5.63], ['Credit card', 6.37], ['Cash', 6.57]],
    receivedBy: [['Bank account', 4.32], ['Cash pickup', 5.27]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'Into the bank, over a counter, or to the front door.',
  ways: [
    { picture: 'bank', title: 'Bank deposit', text: 'Nearly 87% of adults in Vietnam had a bank account at the end of 2025, and this was the cheaper way to receive money in the survey.', need: ['Full name, as the bank has it', 'Account number', 'The bank’s name'] },
    { picture: 'delivery', title: 'Home delivery', text: 'A courier brings the cash. Your family gets a call to choose the day, and it usually takes 6 to 12 hours in a city and up to 36 in the countryside. Not every company offers it.', need: ['Full address, with the ward and district', 'A phone number they answer', 'An ID card or passport at the door'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'Bank branches and shops pay out cash. In the survey it cost about $2 more for every $200 than money sent to a bank account.', need: ['Name exactly as on their ID', 'The pickup number you’re given', 'An ID card or passport at the counter'] },
  ],
  hiddenLead: 'One dollar is worth tens of thousands of dong, so a poor rate is easy to miss. Look at the total that arrives, not at the rate.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 25300 }, { fee: 3.99, rate: 25800 }] },
  check: {
    picture: 'check-vn', title: 'Count the zeros',
    text: 'At late 2026 rates, $500 is about 13 million dong. One zero more or less is an easy slip when you type the amount in dong.',
    pair: [['₫13,000,000', 'About $500'], ['₫1,300,000', 'About $50']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-vn',
    total: { value: '$16 billion', text: 'or so reached Vietnam in 2024, nearly 4% of the size of its economy.' },
    cards: [
      { value: '87%', of100: 87, text: 'of adults, or nearly, had a bank account at the end of 2025.' },
      { value: '$10.3 billion', picture: 'bills', text: 'went to Ho Chi Minh City alone in 2025. About a third of that came from the Americas.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to Vietnam?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, paying by debit card cost $7.86 for every $200 on average. Banks were the dearest: $19.66, against $9.68 at transfer companies.'],
    ['Can my family receive dollars instead of dong?', 'Vietnam’s rules let them ask for either. Not every company or bank pays out dollars, so check before you send. If they plan to change the dollars into dong anyway, compare the dong they would end up with.'],
    ['Will my family pay tax in Vietnam on the money?', 'No. Vietnam’s rules on money from relatives abroad say the person who receives it pays no income tax on it.'],
    ['How does home delivery work?', 'You give the address and a phone number. The delivery bank calls to agree a time, and a courier hands over the cash once they’ve seen an ID card or passport. Make sure your family knows the call is coming.'],
    ['Is the app in Vietnamese?', 'Yes. You can switch the RemitBridge app to Vietnamese in its settings, along with Spanish, Tagalog and Hindi.'],
  ],
  card: 'An account, cash, or to the door.',
  near: ['the-philippines', 'india', 'bangladesh'],
  post: { slug: 'in-your-language', title: 'how the app works in your language' },
  sources: [
    ['VietnamPlus: money sent home in 2024 and 2025', 'https://en.vietnamplus.vn/remittances-key-resource-supporting-macroeconomic-stability-long-term-growth-post339986.vnp'],
    ['VOV: money sent to Ho Chi Minh City in 2025', 'https://english.vov.vn/en/economy/remittances-trust-capital-a-catalyst-for-development-post1272347.vov'],
    ['VietnamPlus: adults with a bank account', 'https://en.vietnamplus.vn/banking-sector-surpasses-cashless-payment-targets-by-accelerating-digital-transformation-post341084.vnp'],
    ['State Bank of Vietnam, document 06/VBHN-NHNN: currency and tax', 'https://english.luatvietnam.vn/integrated-document-no-06-vbhn-nhnn-dated-november-25-2013-of-the-state-bank-of-vietnam-integrates-the-decisions-encouraging-vietnamese-expatriates-151041-doc5.html'],
    ['A transfer company’s help page: cash at home in Vietnam', 'https://paysend.com/en-gb/help/category/5092697897501/section/13020280944029/article/21060818338845'],
  ],
  getTitle: 'Get more dong home.',
};
