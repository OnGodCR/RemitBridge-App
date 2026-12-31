// Send money to the Dominican Republic. Survey figures: the lab's copy of the World Bank's file for US to The Dominican Republic
// (public/data/rpw/USA_DOM.json in the website repo), every service, % of $200. A way of paying or
// receiving that fewer than three services offered is left out of the bars.

export default {
  slug: 'the-dominican-republic',
  name: 'the Dominican Republic',
  money: 'pesos',
  code: 'DOP',
  sign: 'RD$',
  updated: '2026-12-31',
  checked: 'December 31, 2026',
  title: 'Send money to the Dominican Republic from the US: costs',
  description: 'Compare fees and exchange rates for sending money from the US to the Dominican Republic, in pesos that arrive. Cash pickup, home delivery and bank deposit.',
  h1: 'Send money to the Dominican Republic from the US',
  lead: 'See who gets the most pesos to your family, after the fee and the exchange rate.',
  pictureAlt: 'A wooden house by the sea in the Dominican Republic with a domino table outside, and a phone showing the RemitBridge app set to send $500 there',
  costTitle: 'What $200 to the Dominican Republic costs',
  costLead: 'Banks charged almost three times what transfer companies did: $22.50, against $8.08.',
  survey: {
    services: 27, total: 5.11, fee: 4.27, rate: 0.84,
    paidBy: [['Debit card', 3.32], ['Cash', 4.27], ['Credit card', 4.51], ['Bank transfer', 9.73]],
    receivedBy: [['Bank account', 1.83], ['Cash pickup', 4.2]],
  },
  waysTitle: 'How the money reaches your family',
  waysLead: 'Most families here still take it in cash. A bank account cost less than half as much in the survey.',
  ways: [
    { picture: 'pickup', title: 'Cash pickup', text: 'More than 60% of families who receive money take it out in cash. Remittance offices and bank branches pay it out all over the country.', need: ['Name exactly as on their ID', 'The reference number you’re given', 'A valid ID at the counter'] },
    { picture: 'delivery', title: 'Home delivery', text: 'Someone brings the cash to the house, a service Dominican companies have run for many years. Only the person you name can take it.', need: ['Full address and a phone number', 'The reference number', 'A valid ID that matches the name you gave'] },
    { picture: 'bank', title: 'Bank deposit', text: 'Banks have gone from 3.9% of this money in 2010 to 37.1% in October 2026. Once it’s there, the Pagos al Instante service moves it to another bank in minutes.', need: ['Full name, as the bank has it', 'Account number, and savings or checking', 'The bank’s name, and pesos or dollars'] },
  ],
  hiddenLead: 'Companies choose their own exchange rate. A peso less for each dollar is RD$500 gone on a $500 transfer.',
  quotes: { sent: 500, pair: [{ fee: 0, rate: 59.1 }, { fee: 3.99, rate: 60.6 }] },
  check: {
    picture: 'check-do', title: 'Use both last names',
    text: 'The name on the transfer has to match the ID. Ask for a photo of the cédula and copy it.',
    pair: [['Ana Peña Cruz', 'As on the ID'], ['Ana Peña', 'One is missing']],
  },
  numbers: {
    title: 'What it means back home', globe: 'globe-do',
    total: { value: '$11.9 billion', text: 'reached the Dominican Republic in 2025, 10.3% more than the year before.' },
    cards: [
      { value: '4 in 10', of100: 40, text: 'families receive money from abroad.' },
      { value: '$645', picture: 'bills', text: 'a month was the average sent in 2024. Half of the people who send do it every month.' },
    ],
  },
  questions: [
    ['What is the cheapest way to send money to the Dominican Republic?', 'It changes with the day and the amount, so compare what arrives each time. In the World Bank’s survey, money sent to a bank account cost $3.66 for every $200 on average, against $8.40 for cash pickup. Paying by debit card cost the least on the US side.'],
    ['Is home delivery safe, and what does it need?', 'The courier hands the cash only to the person you named, after seeing a valid ID and the reference number. Share that number with nobody but them, and don’t post it in a group chat.'],
    ['Can my family receive dollars?', 'Dominican banks offer accounts in dollars as well as pesos, so ask your company which kind it pays into. If your family would change the dollars into pesos anyway, compare that bank’s rate with the one you’re offered now.'],
    ['How fast can they move the money between banks?', 'Pagos al Instante takes up to 8 minutes, in pesos or dollars, and costs about RD$100. It pauses overnight from 11 p.m. to 7 a.m. and from 4 to 6:30 p.m. A 24-hour system is planned for 2027.'],
    ['Does the 1% tax apply to money sent to the Dominican Republic?', 'Only when you pay with cash, a money order, a cashier’s check or something similar. In the survey, 12 of 27 services took cash, so it’s worth checking. If you pay from a US bank account or with a US card, there’s none.'],
  ],
  card: 'Cash, an account, or to the door.',
  near: ['colombia', 'mexico', 'the-philippines'],
  post: { slug: 'scan-your-receipt', title: 'what your last receipt can tell you' },
  sources: [
    ['CDN: the central bank’s total for 2025', 'https://cdn.com.do/nacionales/bcrd-informa-que-los-flujos-de-remesas-alcanzaron-us11866-3/'],
    ['Diario Libre: banks and remittance companies, October 2026', 'https://www.diariolibre.com/economia/finanzas/2026/12/23/remesadoras-pierden-terreno-como-canal-de-pago-de-las-divisas/3756669'],
    ['Acento: how many families receive money, and how many take cash', 'https://acento.com.do/economia/remesas-sostienen-a-4-de-cada-10-hogares-en-rd-pero-mayoria-aun-retira-el-dinero-en-efectivo-9688587.html'],
    ['Mercado: the central bank’s survey of people who send', 'https://revistamercado.do/market-brief/finanzas/remesas-rd-cuanto-envia-cada-dominicano-encuesta-banco-central-2026/'],
    ['elDinero: home delivery', 'https://eldinero.com.do/371194/felix-pago-dice-permite-gestionar-desde-whatsapp-envio-de-remesas-y-entrega-a-domicilio-en-rd/'],
    ['A transfer company’s help page: what home delivery needs', 'https://www.worldremit.com/es-us/faq/home-delivery'],
    ['elDinero: Pagos al Instante', 'https://eldinero.com.do/331923/pagos-al-instante-movieron-rd14-4-billones-en-6-anos/'],
    ['Mobile Time: the 24-hour system due in 2027', 'https://mobiletime.la/noticias/27/07/2026/republica-dominicana-pagos-inmediatos/'],
  ],
  getTitle: 'Get more pesos home.',
};
