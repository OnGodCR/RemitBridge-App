// Send money to Pakistan. Survey figures: the lab's copy of the World Bank's file for US to Pakistan
// (public/data/rpw/USA_PAK.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'pakistan',
  name: 'Pakistan',
  money: 'rupees',
  code: 'PKR',
  sign: 'Rs ',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Pakistan from the US: compare what arrives',
  description: 'Before you send money to Pakistan from the US, see what it really costs, why free transfers aren’t always free, and what your family needs for cash or a bank.',
  h1: 'Send money to Pakistan from the US',
  lead: 'See who gets the most rupees to your family, after the fee and the exchange rate.',
  pictureAlt: 'A brick house in Pakistan with a carved wooden balcony, a painted truck outside, and a phone showing the RemitBridge app set to send $500 to Pakistan',
  costTitle: 'What $200 to Pakistan really costs',
  costLead: 'Paying from your bank account cost the least: $3.66.',
  survey: {
    services: 25, total: 3.81, fee: 2.16, rate: 1.65,
    paidBy: [['Bank transfer', 1.83], ['Debit card', 2.64], ['Credit card', 4.7]],
    receivedBy: [['Bank account', 2.52], ['Cash pickup', 4.57]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'Straight to an account is the cheaper way. Cash is there for family without one.',
  ways: [
    { picture: 'bank', title: 'Bank deposit', text: 'The money goes to the account’s IBAN. It cost $5.04 for every $200 in the survey, a little over half of what cash pickup did.', need: ['Full name, as the bank has it', 'The IBAN: 24 characters, starting PK', 'The bank’s name'] },
    { picture: 'pickup', title: 'Cash pickup', text: 'Pakistani banks pay it over the counter, and only to the person you named. From Rs 500,000 up, one bank also checks fingerprints.', need: ['Name exactly as on their CNIC', 'The reference number, and who sent it', 'The original CNIC, not a copy'] },
    { picture: 'wallet-pk', title: 'Then on with Raast', text: 'Once the money is in an account, Raast sends it to anyone else in the family for free. All they need is a mobile number that’s linked to a bank account.', needTitle: 'To use it, they need', need: ['A bank account in Pakistan', 'Their mobile number linked as a Raast ID', 'Their bank’s app'] },
  ],
  hiddenLead: '“No fee” is common on this route, because Pakistan pays for part of it. That makes the exchange rate the place to look.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 270.5 }, { fee: 2.99, rate: 275.4 }] },
  check: {
    picture: 'check-pk', title: 'Ask for the IBAN',
    text: 'Pakistan’s central bank brought in the IBAN because many transfers from abroad were turned back over wrong account numbers.',
    pair: [['24 characters', 'The IBAN'], ['Fewer than 24', 'Ask again']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-pk',
    total: { value: '$41.6 billion', text: 'reached Pakistan in the year to June 2026, more than in any year before.' },
    cards: [
      { value: '8.7%', of100: 8.7, text: 'of it came from the US: $3.6 billion.' },
      { value: '$200', picture: 'free-pk', text: 'or more can go home with no fee to you or your family, if your company is part of Pakistan’s scheme.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to Pakistan?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, paying from a bank account cost $3.66 for every $200 on average, against $5.28 by debit card and $9.40 by credit card.'],
    ['Is it really free to send $200 or more?', 'The fee can be. Pakistan’s central bank has a scheme for personal transfers of $200 or more, with no fee to you or your family, and it was still running after July 2026. Only some companies take part, and the exchange rate can still cost you, so compare the rupees that arrive.'],
    ['Where does my family find the IBAN?', 'In their bank’s app, on a statement or a checkbook, or by asking the bank. It starts with PK and two digits, then four letters for the bank and 16 digits for the account.'],
    ['Can someone else collect the cash for them?', 'No. Banks pay cash only to the person you named, with an original CNIC. If theirs has expired, one bank also accepts the receipt from NADRA for a new one, or a Pakistani passport.'],
    ['Does the 1% tax apply to money sent to Pakistan?', 'Only when you pay with cash, a money order, a cashier’s check or something similar. It’s a US tax. If you pay from a US bank account or with a US debit or credit card, there’s none.'],
  ],
  card: 'IBAN, or cash with a CNIC.',
  near: ['india', 'bangladesh', 'kenya'],
  post: { slug: 'meet-remmy', title: 'what you can ask Remmy' },
  sources: [
    ['Dawn: money sent home in the year to June 2026', 'https://www.dawn.com/news/2014137/workers-remittances-hit-record-416bn-in-fy26'],
    ['ProPakistani: the share from the US', 'https://propakistani.pk/2026/07/09/pakistan-records-highest-ever-remittances-of-41-6-billion-in-fy26/'],
    ['Profit: free transfers of $200 or more', 'https://profit.pakistantoday.com.pk/2026/07/02/sbp-ends-tt-charges-reimbursement-for-banks-keeps-free-remittance-facility-intact'],
    ['State Bank of Pakistan: the IBAN, and why transfers are turned back', 'https://www.sbp.org.pk/psd/2012/IBAN-Guidelines-CL02-2012.pdf'],
    ['State Bank of Pakistan: Raast', 'https://www.sbp.org.pk/faqs/faqs-raast-person-to-person-p2p'],
    ['JS Bank: collecting cash', 'https://www.jsbl.com/cash-over-counter-faqs/'],
  ],
  getTitle: 'Get more rupees home.',
};
