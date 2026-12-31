// Send money to India. Survey figures: the lab's copy of the World Bank's file for US to India
// (public/data/rpw/USA_IND.json in the website repo), every service, % of $200.
import { CANCEL, TAX } from './template.mjs';

export default {
  slug: 'india',
  name: 'India',
  money: 'rupees',
  code: 'INR',
  sign: '₹',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to India from the US: compare what arrives',
  description: 'Compare ways to send money from the US to India by the rupees that arrive. Real costs, UPI and bank deposit, what your family needs, and the tax rules.',
  h1: 'Send money to India from the US',
  lead: 'See who gets the most rupees to your family, after the fee and the exchange rate.',
  pictureAlt: 'A family home in India with marigold garlands on the door, an auto-rickshaw outside, and a phone showing the RemitBridge app set to send $500 to India',
  costTitle: 'What $200 to India really costs',
  costLead: 'Paying in cash cost almost three times as much as paying by debit card.',
  survey: {
    services: 46, total: 3.68, fee: 2.82, rate: 0.85,
    paidBy: [['Debit card', 2.41], ['Bank transfer', 3.02], ['Credit card', 4.94], ['Cash', 6.96]],
    receivedBy: [['Bank account', 2.6], ['Cash pickup', 4.11]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'A bank account is usually the cheaper way to receive it. Cash is there when your family needs it.',
  ways: [
    { title: 'Bank deposit', text: 'The money lands in rupees in a savings account. India’s NEFT system moves payments between banks day and night, every day of the year.', need: ['Full name, as the bank has it', 'Account number', 'IFSC, the bank branch’s 11-character code'] },
    { title: 'UPI', text: 'Money from abroad can go to a UPI ID, the one your family uses to pay at shops. It lands in the bank account behind it. Not every bank or transfer company offers this yet.', need: ['Their UPI ID', 'A bank that accepts money from abroad on UPI', 'Their OK inside the UPI app'] },
    { title: 'Cash pickup', text: 'Useful when there’s no bank account. Each pickup transfer can be up to $2,500, one person can take 30 a year, and anything over ₹50,000 has to go into an account instead of being paid in notes.', need: ['Name exactly as on their ID', 'The pickup number you’re given', 'A photo ID at the counter'] },
  ],
  hiddenLead: 'Companies choose their own exchange rate. When it’s a rupee or two below the market’s, the gap is a cost nobody lists.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 91.2 }, { fee: 3.99, rate: 93.1 }] },
  before: [
    TAX,
    CANCEL,
    ['Check the account number twice', 'Indian banks credit a transfer by the account number alone. The name isn’t matched, so one wrong digit can pay a stranger.'],
  ],
  pictureTitle: 'You’re in good company',
  picture: [
    ['$129 billion', 'reached India from abroad in 2024. No country received more.'],
    ['28%', 'came from the US in the year to March 2024, the largest share of any country.'],
    ['73.5%', 'of the money sent through transfer companies arrived digitally, not as cash.'],
  ],
  questions: [
    ['What is the cheapest way to send money to India?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, debit cards and bank transfers cost the least, and money sent to a bank account cost less than cash pickup.'],
    ['Can I send money from the US to a UPI ID?', 'Sometimes. India’s payment network lets UPI users receive money from abroad if their bank takes part, and the transfer company has to offer it too. If yours doesn’t, use the account number and IFSC. The money ends up in the same account.'],
    ['Will my family pay tax in India on the money?', 'Not on a gift from a close relative, such as a parent, child, brother, sister, husband or wife. Gifts from anyone else, friends included, are taxed in full once they pass ₹50,000 in a tax year. Ask an accountant about large amounts.'],
    ['Is there a limit on what I can send?', 'For cash pickup, yes: $2,500 a transfer and 30 transfers a year for each person. India sets no limit on personal transfers to a bank account, but each company has its own.'],
    ['Why isn’t the rate the one I see on Google?', 'That’s the mid-market rate, the middle of what banks charge each other. Most companies give you a little less and keep the difference. Compare the rupees that arrive, not the rate.'],
  ],
  limits: 'The survey is an average from 2025, and some of its prices were special offers. It can’t tell you today’s price or how long one transfer will take. Check the company’s final quote before you pay.',
  post: { slug: 'check-before-you-send', title: 'what to check before you send' },
  sources: [
    ['World Bank: money sent home in 2024', 'https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar'],
    ['Reserve Bank of India, Bulletin, March 2025: where the money comes from', 'https://rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=23260'],
    ['NPCI: receiving money from abroad on UPI', 'https://www.npci.org.in/what-we-do/upi-global/fir/product-overview'],
    ['Reserve Bank of India: rules for cash pickup', 'https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=10868'],
    ['Reserve Bank of India: money sent to bank accounts', 'https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=112'],
    ['Reserve Bank of India: NEFT, IFSC and account numbers', 'https://www.rbi.org.in/Scripts/FAQDisplay.aspx?Id=60'],
    ['Income Tax Department of India: section 92, gifts', 'https://www.incometaxindia.gov.in/w/section-92-109'],
  ],
  getTitle: 'Get more rupees home.',
};
