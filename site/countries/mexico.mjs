// Send money to Mexico. Survey figures: the lab's copy of the World Bank's file for US to Mexico
// (public/data/rpw/USA_MEX.json in the website repo), every service, % of $200.
import { CANCEL, TAX } from './template.mjs';

export default {
  slug: 'mexico',
  name: 'Mexico',
  money: 'pesos',
  code: 'MXN',
  sign: 'MX$',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to Mexico from the US: compare what arrives',
  description: 'Compare ways to send money from the US to Mexico by the pesos that arrive. Bank deposit and cash pickup costs, what a CLABE is, and what your family needs.',
  h1: 'Send money to Mexico from the US',
  lead: 'See who gets the most pesos to your family, after the fee and the exchange rate.',
  pictureAlt: 'A street of painted houses in Mexico under cut-paper flags, and a phone showing the RemitBridge app set to send $500 to Mexico',
  costTitle: 'What $200 to Mexico really costs',
  costLead: 'How you pay changes the cost more than how your family receives it.',
  survey: {
    services: 46, total: 4.54, fee: 3.26, rate: 1.28,
    paidBy: [['Debit card', 3.08], ['Bank transfer', 4.43], ['Cash', 5.23], ['Credit card', 5.88]],
    receivedBy: [['Bank account', 4.13], ['Cash pickup', 4.3]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'In 2025, for the first time, more of the money went into accounts than was picked up as cash.',
  ways: [
    { title: 'Bank deposit', text: 'Pesos go straight into an account. Mexico’s SPEI system moves money between banks in moments, at any hour of any day.', need: ['Full name, as the bank has it', 'CLABE, the account’s 18-digit number', 'The bank’s name'] },
    { title: 'Card or phone number', text: 'An account can also be found by its debit card number, or by a cell phone number linked to it. Not every company takes these, so the CLABE is the safe choice.', need: ['The 16 digits of the debit card, or', 'The 10-digit cell number', 'The bank’s name'] },
    { title: 'Cash pickup', text: 'Stores and bank branches across Mexico pay out cash. Only the person you name can collect it, and avoiding weekends and holidays helps.', need: ['Name exactly as on their ID', 'The tracking number you’re given', 'An official ID at the counter'] },
  ],
  hiddenLead: 'Companies choose their own exchange rate. A few cents less for each dollar is a cost nobody lists.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 19.4 }, { fee: 3.99, rate: 19.85 }] },
  before: [
    TAX,
    CANCEL,
    ['Use the CLABE', 'It’s the 18-digit number in your family’s banking app or on a statement. It isn’t the card number, which has 16 digits. Ask for it in writing and read it back.'],
  ],
  pictureTitle: 'What it means back home',
  picture: [
    ['$61.8 billion', 'reached Mexico in 2025, 4.6% less than the year before.'],
    ['97%', 'of it came from the US.'],
    ['$394', 'was the average transfer in 2025, so a few dollars of cost each time adds up.'],
  ],
  questions: [
    ['What is the cheapest way to send money to Mexico?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, paying by debit card cost $6.16 for every $200 on average, against $10.46 in cash and $11.76 by credit card.'],
    ['What is a CLABE?', 'The 18-digit number that identifies a bank account in Mexico, like a routing number and account number in one. Your family can find it in their banking app or on a statement.'],
    ['Does the 1% tax apply to money sent to Mexico?', 'Only when you pay with cash, a money order, a cashier’s check or something similar. It’s a US tax and it’s the same for every country. If you pay from a US bank account or with a US debit or credit card, there’s none.'],
    ['Is cash pickup more expensive than a bank deposit?', 'Barely, in the survey: $8.60 for every $200, against $8.26 to a bank account. How you pay on the US side made a much bigger difference.'],
    ['Does Mexico have its own price comparison?', 'Yes. Profeco, the consumer agency, publishes one in Spanish called <a href="https://qqed.profeco.gob.mx/">Quién es Quién en el Envío de Dinero</a>. It’s worth a look alongside ours.'],
  ],
  limits: 'The survey is an average from 2025, and some of its prices were special offers. It can’t tell you today’s price or how long one transfer will take. Check the company’s final quote before you pay.',
  post: { slug: 'what-it-costs-in-a-year', title: 'what sending money home costs in a year' },
  sources: [
    ['BBVA Research: money sent to Mexico in 2025', 'https://www.bbvaresearch.com/wp-content/uploads/2026/02/Mexico_Remesas_Cierre_2025.pdf'],
    ['CEMLA: the average transfer', 'https://www.cemla.org/foroderemesas/notas/2026-13-notas-de-remesas.pdf'],
    ['CEMLA: accounts pass cash', 'https://www.cemla.org/foroderemesas/notas/2026-10-notas-de-remesas.pdf'],
    ['Condusef: CLABE, card and phone numbers', 'https://www.condusef.gob.mx/?p=cuentas-dep'],
    ['Condusef: compare first, and avoid weekends', 'https://revista.condusef.gob.mx/wp-content/uploads/2025/06/remesas_303.pdf'],
    ['Banco de México: SPEI', 'https://www.banxico.org.mx/servicios/spei_-informacion-banco-mex.html'],
    ['Profeco: collecting a cash transfer', 'https://qqed.profeco.gob.mx/PreguntasF.php'],
  ],
  getTitle: 'Get more pesos home.',
};
