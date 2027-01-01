// Send money to Kenya. Survey figures: the lab's copy of the World Bank's file for US to Kenya
// (public/data/rpw/USA_KEN.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'kenya',
  name: 'Kenya',
  money: 'shillings',
  code: 'KES',
  sign: 'KSh ',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Kenya from the US: compare what arrives',
  description: 'Compare fees and exchange rates for sending money from the US to Kenya, and see how many shillings arrive. M-PESA, bank deposit and cash pickup explained.',
  h1: 'Send money to Kenya from the US',
  lead: 'See who gets the most shillings to your family, after the fee and the exchange rate.',
  pictureAlt: 'A stone house in Kenya with printed cloths on the washing line and Mount Kenya behind, and a phone showing the RemitBridge app set to send $500 to Kenya',
  costTitle: 'What $200 to Kenya really costs',
  costLead: 'Money sent to a phone cost less than half of what cash pickup did.',
  survey: {
    services: 40, total: 4.26, fee: 2.32, rate: 1.94,
    paidBy: [['Debit card', 2.93], ['Bank transfer', 3.07], ['Credit card', 5.29], ['Cash', 7.7]],
    receivedBy: [['Phone wallet', 2.27], ['Bank account', 2.85], ['Cash pickup', 5.87]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'For most families it’s the phone already in their hand.',
  ways: [
    { picture: 'wallet-ke', title: 'M-PESA', text: 'The money lands on the phone, ready to spend. Receiving from abroad is free, and the usual charge applies when they take out cash. An M-PESA line can hold up to KSh 500,000.', need: ['The phone number, starting +254', 'First and last name, as on their ID', 'Room under the KSh 500,000 limit'] },
    { picture: 'bank', title: 'Bank deposit', text: 'Better for larger amounts. From the account, PesaLink sends up to KSh 999,999 to another bank at any hour, and shows the name before they pay.', need: ['Full name, as the bank has it', 'Account number', 'The bank and its branch'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'It works without a phone or an account, but it was the dearest way in the survey: $11.74 for every $200.', need: ['Name exactly as on their ID', 'The pickup number you’re given', 'A national ID or passport'] },
  ],
  hiddenLead: 'In the survey, almost half the cost of sending to Kenya was in the exchange rate, where nobody lists it.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 126.2 }, { fee: 2.99, rate: 129.1 }] },
  check: {
    picture: 'check-ke', title: 'Whose name is on the line?',
    text: 'Some people use a line that’s registered to a relative. The name you give has to match the registered one.',
    pair: [['The name on the line', 'Goes through'], ['A nickname', 'May not match']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-ke',
    total: { value: '$5.04 billion', text: 'reached Kenya in 2025, the most in any year so far. About half of it came from the US.' },
    cards: [
      { value: '52.6%', of100: 52.6, text: 'of adults use mobile money every day, twice as many as in 2021.' },
      { value: '84.8%', of100: 84.8, text: 'use a bank, mobile money or another formal service.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to Kenya?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, sending to a phone wallet cost $4.54 for every $200 on average, against $5.70 to a bank account and $11.74 for cash pickup.'],
    ['Does my family pay to receive money on M-PESA?', 'Not to receive it from abroad. They pay the normal M-PESA charge when they withdraw cash or send it on, so using it to pay bills and shops can save that.'],
    ['How much can I send to M-PESA?', 'One M-PESA transaction can be up to KSh 250,000 and the balance up to KSh 500,000. Transfer companies often set lower limits. For more than that, use a bank account.'],
    ['What do they need to withdraw the cash?', 'Their phone, their M-PESA PIN and an original ID or passport for the agent. Nobody from a transfer company or from M-PESA needs to know the PIN, so if someone calls to ask for it, hang up.'],
    ['Does the 1% tax apply to money sent to Kenya?', 'Only when you pay with cash, a money order, a cashier’s check or something similar. If you pay from a US bank account or with a US debit or credit card, there’s none.'],
  ],
  card: 'M-PESA, an account or cash.',
  near: ['india', 'pakistan', 'colombia'],
  post: { slug: 'scam-check', title: 'how to check a message that might be a scam' },
  sources: [
    ['The Kenyan Wall Street: money sent home in 2025', 'https://kenyanwallstreet.com/kenya-diaspora-remittances-top-us-5-billion-for-first-time-in-2025'],
    ['FSD Kenya: 2024 FinAccess household survey', 'https://www.fsdkenya.org/wp-content/uploads/2024/12/2024-FinAccess-household-survey-infographic.pdf'],
    ['Safaricom: M-PESA limits and charges', 'https://safaricom.co.ke/personal/m-pesa/mpesa-charges'],
    ['Safaricom: receiving money from abroad', 'https://safaricom.co.ke/media-center-landing/frequently-asked-questions/international-money-transfer'],
    ['Safaricom: the name has to match the ID', 'https://safaricom.co.ke/media-center-landing/frequently-asked-questions/m-pesa-western-union-faqs'],
    ['KCB: PesaLink', 'https://ke.kcbgroup.com/products/pesalink'],
  ],
  getTitle: 'Get more shillings home.',
};
