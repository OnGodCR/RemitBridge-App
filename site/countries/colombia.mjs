// Send money to Colombia. Survey figures: the lab's copy of the World Bank's file for US to Colombia
// (public/data/rpw/USA_COL.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'colombia',
  name: 'Colombia',
  money: 'pesos',
  code: 'COP',
  sign: 'COP ',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Colombia from the US: compare what arrives',
  description: 'Sending money home to Colombia? See what it costs from the US, how the exchange rate eats into your pesos, and how bank deposit and phone wallets work.',
  h1: 'Send money to Colombia from the US',
  lead: 'See who gets the most pesos to your family, after the fee and the exchange rate.',
  pictureAlt: 'A painted coffee farmhouse in Colombia with a jeep and sacks of coffee outside, and a phone showing the RemitBridge app set to send $500 to Colombia',
  costTitle: 'What $200 to Colombia really costs',
  costLead: 'Paying by credit card cost twice as much as paying by debit card.',
  survey: {
    services: 39, total: 4.96, fee: 3.37, rate: 1.59,
    paidBy: [['Debit card', 3.33], ['Bank transfer', 4.88], ['Cash', 6.11], ['Credit card', 6.9]],
    receivedBy: [['Bank account', 4.34], ['Cash pickup', 4.7]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'An account, a wallet on the phone, or cash at a counter.',
  ways: [
    { picture: 'bank', title: 'Bank deposit', text: 'Pesos land in the account. From there, Colombia’s Bre-B system moves money to any other bank or wallet in seconds, at any hour, using a key such as a phone number.', need: ['Full name, as the bank has it', 'Account number, and savings or checking', 'Their ID number, the cédula'] },
    { picture: 'wallet-co', title: 'Phone wallet', text: 'Wallets such as DaviPlata take money from abroad. More than 250,000 people a month receive it there. Not every transfer company pays into one.', need: ['The cell number the wallet uses', 'Full name, as on the wallet', 'Which wallet it is'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'Your family can collect at a bank branch without being a customer there. It cost only a little more than a deposit in the survey.', need: ['Name exactly as on the cédula', 'The number you’re given', 'The cédula at the counter'] },
  ],
  hiddenLead: 'Most Colombian banks don’t charge to receive money from abroad. They earn on the exchange rate instead, and nobody lists that.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 3310 }, { fee: 3.99, rate: 3395 }] },
  check: {
    picture: 'check-co', title: 'Ask for the total in pesos',
    text: 'If you send dollars by bank wire, the exchange rate is settled in Colombia, when your family accepts it.',
    pair: [['Quoted in pesos', 'You know now'], ['Sent in dollars', 'You find out later']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-co',
    total: { value: '$13.1 billion', text: 'reached Colombia in 2025, 10.6% more than the year before.' },
    cards: [
      { value: '53%', of100: 53, text: 'of it comes from the US, by one bank’s estimate.' },
      { value: '2.1 million', picture: 'bills', text: 'people received money from abroad in June 2024, about $470 to $506 each.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to Colombia?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, paying by debit card cost $6.66 for every $200 on average, against $12.22 in cash and $13.80 by credit card.'],
    ['What is a Bre-B key?', 'A short name for a bank account: a cell number, an ID number, an email or a random code. Your family registers it for free in their bank’s app and can then receive money inside Colombia at any hour. In 2026 one payment can be about 12 million pesos at most.'],
    ['Will my family pay tax in Colombia on the money?', 'It depends. Colombia’s tax office looks at yearly totals: for 2025, someone whose deposits passed about 69.7 million pesos may have had to file a return. Money from people outside the direct family line can count as income. Ask an accountant about large amounts.'],
    ['Does my family need a bank account?', 'No. They can collect cash with their cédula and the number you’re given, even at a bank where they aren’t a customer.'],
    ['Is the app in Spanish?', 'Yes. You can switch the RemitBridge app to Spanish in its settings.'],
  ],
  card: 'An account, DaviPlata or cash.',
  near: ['mexico', 'the-dominican-republic', 'kenya'],
  post: { slug: 'compare-on-whatsapp', title: 'how to compare on WhatsApp' },
  sources: [
    ['La República: money sent to Colombia in 2025', 'https://www.larepublica.co/economia/cifras-de-remesas-de-los-colombianos-hacia-el-pais-en-2025-4311440'],
    ['Forbes Colombia: BBVA Research on where it comes from', 'https://forbes.co/2026/01/14/economia-y-finanzas/remesas-seguiran-altas-en-2026-pero-creceran-menos-por-politica-migratoria-de-ee-uu-segun-estudio/'],
    ['Banco de la República: how many people receive it', 'https://www.banrep.gov.co/es/node/63719/printable/print'],
    ['Banco de la República: Bre-B', 'https://www.banrep.gov.co//bre-b/que-es'],
    ['La República: banks, wallets and the exchange rate', 'https://www.larepublica.co/finanzas/estas-son-las-estrategias-de-los-bancos-y-billeteras-digitales-para-competir-en-remesas-4368899'],
    ['Bancolombia: collecting without an account', 'https://www.bancolombia.com/personas/giros/internacionales/remesas'],
    ['Bancolombia: money sent by bank wire', 'https://www.bancolombia.com/personas/giros/internacionales/desde-el-exterior'],
    ['El País: when the tax office asks for a return', 'https://www.elpais.com.co/economia/recibe-remesas-del-exterior-la-dian-advierte-cuando-debe-declarar-renta-en-colombia-0142.html'],
  ],
  getTitle: 'Get more pesos home.',
};
