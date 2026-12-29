// supabase/functions/scan-receipt/index.ts
import { createClient } from "npm:@supabase/supabase-js@2";

// supabase/functions/_shared/keys.ts
function fromDictionary(raw) {
  if (!raw) return void 0;
  try {
    const keys = JSON.parse(raw);
    const value = keys.default ?? Object.values(keys)[0];
    return typeof value === "string" && value ? value : void 0;
  } catch {
    return void 0;
  }
}
function secretKey() {
  return fromDictionary(Deno.env.get("SUPABASE_SECRET_KEYS")) ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
}

// supabase/functions/_shared/client-ip.ts
function clientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? (forwarded || null);
}

// packages/receipt/src/types.ts
var FIELD_NAMES = [
  "provider",
  "send_currency",
  "receive_currency",
  "amount_sent",
  "fee",
  "tax",
  "total_paid",
  "exchange_rate",
  "amount_received",
  "pickup_charge",
  "transfer_date",
  "funding_method",
  "delivery_method"
];
var LOW_CONFIDENCE = 0.8;

// packages/formula/src/index.ts
function computeTransferCost({
  sent,
  fee = 0,
  quotedRate,
  midRate: midRate2,
  pickupCharge = 0,
  transferTax = 0
}) {
  const S = sent;
  const F = fee;
  const Q = quotedRate;
  const M = midRate2;
  const R = pickupCharge;
  const T = transferTax;
  const converted = S - F - T;
  const amountReceived = converted * Q - R;
  const benchmarkReceived = S * M;
  const markupPct = (M - Q) / M * 100;
  const markupCost = converted * ((M - Q) / M);
  const pickupCost = R / M;
  const totalCost = F + T + markupCost + pickupCost;
  return {
    converted,
    amountReceived,
    benchmarkReceived,
    shortfall: benchmarkReceived - amountReceived,
    markupPct,
    markupCost,
    pickupCost,
    feeCost: F,
    taxCost: T,
    totalCost,
    totalCostPct: totalCost / S * 100
  };
}
var FUNDING_METHODS = [
  "bank_account",
  "debit_card",
  "credit_card",
  "cash",
  "money_order",
  "cashiers_check"
];
var TAXED_FUNDING = /* @__PURE__ */ new Set([
  "cash",
  "money_order",
  "cashiers_check"
]);
var REMITTANCE_TAX_RATE = 0.01;
var REMITTANCE_TAX_FROM = "2026-01-01";
var REMITTANCE_TAX_SMALL = 15;
function remittanceTax(transferAmount, funding, date) {
  if (!TAXED_FUNDING.has(funding)) return 0;
  if (date && date < REMITTANCE_TAX_FROM) return 0;
  if (transferAmount <= REMITTANCE_TAX_SMALL) return 0;
  const cents = Number((transferAmount * REMITTANCE_TAX_RATE * 100).toFixed(6));
  return Math.round(cents) / 100;
}
var MATH_TOLERANCE_REL = 2e-3;
var MATH_TOLERANCE_ABS = 1;
function roundingTolerance(expected) {
  return Math.max(MATH_TOLERANCE_ABS, Math.abs(expected) * MATH_TOLERANCE_REL);
}

// packages/receipt/src/fields.ts
var DELIVERY_METHODS = [
  "bank_deposit",
  "cash_pickup",
  "mobile_wallet",
  "upi",
  "debit_card",
  "home_delivery"
];
var FIELD_SPECS = {
  provider: {
    kind: "text",
    description: 'The money transfer company or bank that issued the receipt, e.g. "Western Union".'
  },
  send_currency: {
    kind: "currency",
    description: 'ISO 4217 code of the currency the sender paid in, e.g. "USD".'
  },
  receive_currency: {
    kind: "currency",
    description: 'ISO 4217 code of the currency the recipient gets, e.g. "MXN".'
  },
  amount_sent: {
    kind: "money",
    description: 'The transfer amount in the sending currency, before any fee or tax is added (often labeled "Transfer Amount"). Not the total paid.'
  },
  fee: {
    kind: "money",
    zeroAllowed: true,
    description: `The provider's upfront fee in the sending currency (often "Transfer Fees"). 0 if the receipt says there was no fee.`
  },
  tax: {
    kind: "money",
    zeroAllowed: true,
    description: 'Tax collected with the transfer in the sending currency (often "Transfer Taxes"). 0 if the receipt shows none.'
  },
  total_paid: {
    kind: "money",
    description: 'Everything the sender paid in the sending currency, as printed (often "Total").'
  },
  exchange_rate: {
    kind: "rate",
    description: "The exchange rate as units of the receiving currency per 1 unit of the sending currency. If the receipt prints it the other way round, invert it."
  },
  amount_received: {
    kind: "money",
    description: 'What the recipient gets in the receiving currency (often "Total to Recipient").'
  },
  pickup_charge: {
    kind: "money",
    zeroAllowed: true,
    description: 'Fees charged to the recipient in the receiving currency (often "Other Fees"). 0 if none.'
  },
  transfer_date: {
    kind: "date",
    description: "The date the transfer was made, as YYYY-MM-DD."
  },
  funding_method: {
    kind: "enum",
    values: FUNDING_METHODS,
    description: "How the sender paid: bank_account, debit_card, credit_card, cash, money_order or cashiers_check."
  },
  delivery_method: {
    kind: "enum",
    values: DELIVERY_METHODS,
    description: "How the money reaches the recipient: bank_deposit, cash_pickup, mobile_wallet, upi, debit_card or home_delivery."
  }
};
var EARLIEST_DATE = "2000-01-01";
function checkValue(name, value, today) {
  const spec = FIELD_SPECS[name];
  const ok = (v) => ({ ok: true, value: v });
  const bad = (error) => ({ ok: false, error: `${name}: ${error}` });
  switch (spec.kind) {
    case "text": {
      if (typeof value !== "string") return bad("not text");
      const t = value.trim().replace(/\s+/g, " ");
      if (!t || t.length > 80) return bad("empty or too long");
      return ok(t);
    }
    case "currency": {
      if (typeof value !== "string") return bad("not text");
      const c = value.trim().toUpperCase();
      return /^[A-Z]{3}$/.test(c) ? ok(c) : bad("not a three-letter currency code");
    }
    case "money": {
      if (typeof value !== "number" || !Number.isFinite(value)) return bad("not a number");
      if (value < 0) return bad("negative");
      if (value === 0 && !spec.zeroAllowed) return bad("zero");
      return ok(value);
    }
    case "rate": {
      if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return bad("not a positive number");
      return ok(value);
    }
    case "date": {
      if (typeof value !== "string" || !isRealDate(value)) return bad("not a date as YYYY-MM-DD");
      if (value < EARLIEST_DATE || value > today) return bad("outside 2000 to today");
      return ok(value);
    }
    case "enum": {
      return typeof value === "string" && spec.values.includes(value) ? ok(value) : bad("not one of the allowed values");
    }
  }
}
function isRealDate(s) {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}
function serializeValue(value) {
  return typeof value === "number" ? String(value) : value;
}
function deserializeValue(name, text, today) {
  const kind = FIELD_SPECS[name].kind;
  const raw = kind === "money" || kind === "rate" ? Number(text) : text;
  return checkValue(name, raw, today);
}

// packages/receipt/src/ocr.ts
function lineText(line) {
  return line.words.map((w) => w.text).join(" ");
}
function pageText(page) {
  return page.lines.map(lineText).join("\n");
}
function wordOffsets(line) {
  const out = [];
  let at = 0;
  for (const w of line.words) {
    out.push({ start: at, end: at + w.text.length });
    at += w.text.length + 1;
  }
  return out;
}
function unionBox(boxes) {
  if (!boxes.length) return { x: 0, y: 0, width: 0, height: 0 };
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x, y, width: right - x, height: bottom - y };
}
function joinRows(lines) {
  const sorted = [...lines].sort((a, b) => a.box.y + a.box.height / 2 - (b.box.y + b.box.height / 2) || a.box.x - b.box.x);
  const rows = [];
  for (const line of sorted) {
    const row = rows.find((r) => r.every((other) => sameRow(other, line)));
    if (row) row.push(line);
    else rows.push([line]);
  }
  return rows.map((row) => {
    if (row.length === 1) return row[0];
    const parts = [...row].sort((a, b) => a.box.x - b.box.x);
    return { words: parts.flatMap((p) => p.words), box: unionBox(parts.map((p) => p.box)) };
  }).sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
}
function sameRow(a, b) {
  const overlap = Math.min(a.box.y + a.box.height, b.box.y + b.box.height) - Math.max(a.box.y, b.box.y);
  if (overlap < 0.6 * Math.min(a.box.height, b.box.height)) return false;
  const apart = a.box.x + a.box.width <= b.box.x + 2 || b.box.x + b.box.width <= a.box.x + 2;
  return apart;
}

// packages/receipt/src/templates.ts
var GENERIC = {
  id: "generic",
  providerId: null,
  name: "Unknown provider",
  identifiers: [],
  labels: {
    amount_sent: ["Transfer Amount", "Amount Sent", "Send Amount", "You Sent", "Amount"],
    fee: ["Transfer Fees", "Transfer Fee", "Fee", "Fees", "Service Fee"],
    tax: ["Transfer Taxes", "Transfer Tax", "Taxes", "Tax", "Federal Remittance Tax", "Remittance Tax"],
    total_paid: ["Total", "Total Paid", "Total Amount", "Amount Paid", "You Paid"],
    exchange_rate: ["Exchange Rate", "Rate", "FX Rate"],
    amount_received: ["Total to Recipient", "Amount Received", "Recipient Gets", "Recipient Receives", "Payout Amount"],
    pickup_charge: ["Other Fees", "Pickup Fee", "Recipient Fees"],
    transfer_date: ["Date", "Transaction Date", "Date Sent", "Transfer Date"],
    funding_method: ["Payment Method", "Paid With", "Payment Type", "Funding Method", "Paid By"],
    delivery_method: ["Delivery Method", "Receive Method", "Payout Method", "Delivery Option"],
    provider: [],
    send_currency: [],
    receive_currency: []
  },
  layout: "either",
  numberFormat: { decimal: ".", thousands: "," },
  dateFormats: ["MM/DD/YYYY", "M/D/YYYY", "MMM D, YYYY", "YYYY-MM-DD"],
  hints: { send_currency: "USD" },
  basis: "regulation",
  notes: "Terms from the Regulation E model forms (12 CFR part 1005, Appendix A, A-30 to A-41)."
};
function unverified(providerId, name, identifiers) {
  return {
    id: providerId,
    providerId,
    name,
    identifiers,
    labels: {},
    layout: "either",
    numberFormat: { decimal: ".", thousands: "," },
    dateFormats: GENERIC.dateFormats,
    hints: { send_currency: "USD" },
    basis: "unverified",
    notes: "Name only. Add labels from real receipts, then set basis to real_receipts."
  };
}
var TEMPLATES = [
  unverified("remitly", "Remitly", ["Remitly"]),
  unverified("wise", "Wise", ["Wise", "TransferWise"]),
  unverified("xoom", "Xoom", ["Xoom", "a PayPal service"]),
  unverified("western-union", "Western Union", ["Western Union", "WU", "MTCN"]),
  unverified("moneygram", "MoneyGram", ["MoneyGram"]),
  unverified("xe", "Xe", ["Xe Money Transfer", "xe.com"]),
  unverified("worldremit", "WorldRemit", ["WorldRemit"]),
  unverified("ria", "Ria", ["Ria Money Transfer", "Ria"]),
  GENERIC
];
function labelsFor(template, field) {
  const own = template.labels[field];
  return own && own.length ? own : GENERIC.labels[field] ?? [];
}
function templateFor(providerName, templates = TEMPLATES) {
  if (!providerName) return GENERIC;
  const key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const want = key(providerName);
  return templates.find((t) => t.providerId && (key(t.name) === want || t.identifiers.some((i) => key(i) === want))) ?? GENERIC;
}

// packages/receipt/src/redact.ts
var HIDDEN = "[hidden]";
var CURRENCY_WORD = /^(?:[A-Z]{3}|US\$|\$|MX\$|₹|₱|₫|€|£)$/;
var MONEY = /(?:^|[\s$₹₱₫€£])\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+\.\d{2,6}\b(?!\.\d)/;
var DATE_WORD = /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}$/;
function isAmountText(s) {
  return MONEY.test(s) || /(?:^|\s)\d[\d,.]*\s+[A-Z]{3}\b/.test(s) || /(?:\b[A-Z]{3}\b|[$₹₱₫€£])\s?\d/.test(s);
}
var FIELD_LABELS = Object.values(GENERIC.labels).flat().map((l) => l.toLowerCase()).sort((a, b) => b.length - a.length);
function startsWithFieldLabel(text) {
  const t = text.toLowerCase();
  return FIELD_LABELS.some((l) => t.startsWith(l));
}
var FIELD_WORD = /\b(?:amount|fees?|tax(?:es)?|total|rate|date|payment|paid|delivery|receives?|gets|send|method|option|funding|pickup|available)\b/i;
var LABELED = /^[^:]{1,30}:/;
var PERSON_LABEL = /\b(?:sender|sent by|recipient|receiver|beneficiary|remitter|payee|pay to|customer|address|dear|remitente|beneficiario|destinatario|direcci[oó]n)(?:'s)?(?:\s+(?:full\s+)?(?:name|address|nombre|direcci[oó]n))?\b\s*:?|\b(?:from|to|name|nombre)\s*:/i;
var HEADING_AFTER = /^\s*(?:receipt|copy|service|services|care|support|signature|agreement|id\b|number|no\.|#)/i;
var PROSE_WORDS = "may|will|can|cannot|must|should|does|did|is|are|was|were|be|been|the|a|an|due|if|when|for|with|your|you|our|we|us|this|that|these|those|receive|receives|received|fees|any|not|of|by|or|and|has|have|please|within";
var PROSE_LOWER = new RegExp(`\\b(?:${PROSE_WORDS})\\b`);
var PROSE_ANY = new RegExp(`\\b(?:${PROSE_WORDS})\\b`, "gi");
function isProse(s) {
  return PROSE_LOWER.test(s) || (s.match(PROSE_ANY) ?? []).length >= 2;
}
var ADDRESS_LABEL = /\b(?:address|direcci[oó]n)\b/i;
var ID_LABEL = /\b(?:account|acct|a\/c|iban|clabe|routing|ifsc|swift|bic|upi|mtcn|confirmation|reference|ref|tracking|transaction id|txn|pin|card)\b\s*(?:no\.?|number|#|id)?\s*:?/i;
var EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
var UPI_HANDLE = /\b[\w.-]{2,}@[a-z]{2,}\b/gi;
var PHONE_US = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/g;
var PHONE_INTL = /\+\d[\d\s-]{7,16}\d/g;
var TOLL_FREE = /^(?:\+?1[\s.-]?)?\(?(?:800|833|844|855|866|877|888)\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
var BUSINESS_CONTACT = /consumer financial protection|consumerfinance\.gov|customer service|customer care|call us|contact us|help ?line|support/i;
var CARD_RUN = /\b(?:\d[ -]?){12,18}\d\b/g;
var MASKED_CARD = /(?:[*xX•#+·.]*[*xX•#+][*xX•#+·.]*[\s-]?){1,4}(?<=[*xX•#+·.]{2}[\s-]?)\d{2,4}\b/g;
var STREET = /\b\d{1,6}\s+(?:[NSEW]\.?\s+)?(?:[A-Za-z0-9]+\.?\s+){0,4}(?:st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|ct|court|pl|place|hwy|highway|pkwy|parkway|ter|terrace|cir|circle|calle|av)\b/i;
var UNIT = /\b(?:apt|apartment|suite|ste|unit|p\.?\s?o\.?\s?box)\b\.?\s*#?\s*\w+/i;
var CITY_STATE_ZIP = /\b[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/;
var MX_POSTAL = /\bC\.?\s?P\.?\s*\d{5}\b/;
function luhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}
var digitCount = (s) => (s.match(/\d/g) ?? []).length;
function looksLikeId(word) {
  const w = word.replace(/^[#:([]+|[):,;\].]+$/g, "");
  if (!w || w === HIDDEN || DATE_WORD.test(w) || MONEY.test(w)) return false;
  return digitCount(w) >= 4 && /^[A-Za-z0-9#-]+$/.test(w) || /@/.test(w);
}
function detectPii(page) {
  const found = /* @__PURE__ */ new Map();
  const hide = (line, word, kind) => {
    if (page.lines[line]?.words[word]?.text === HIDDEN) return;
    const key = `${line}:${word}`;
    if (!found.has(key)) found.set(key, { line, word, kind });
  };
  const hideLine = (line, kind) => page.lines[line].words.forEach((_, w) => hide(line, w, kind));
  const hideSpan = (line, start, end, kind) => wordOffsets(page.lines[line]).forEach((o, w) => {
    if (o.start < end && o.end > start) hide(line, w, kind);
  });
  const matchAll = (line, text, re, kind, accept = () => true) => {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) if (accept(m[0])) hideSpan(line, m.index, m.index + m[0].length, kind);
  };
  const continues = (line) => {
    const l = page.lines[line];
    if (!l) return false;
    const t = lineText(l);
    return (
      // A name, a city or an address line is short and isn't a sentence.
      t.split(/\s+/).length <= 6 && !isProse(t) && !BUSINESS_CONTACT.test(t) && !isAmountText(t) && !startsWithFieldLabel(t) && !FIELD_WORD.test(t) && !LABELED.test(t) && !PERSON_LABEL.test(t) && !ID_LABEL.test(t)
    );
  };
  page.lines.forEach((l, i) => {
    const text = lineText(l);
    const words = l.words;
    if (STREET.test(text) || UNIT.test(text) || CITY_STATE_ZIP.test(text) || MX_POSTAL.test(text)) hideLine(i, "address");
    matchAll(i, text, EMAIL, "email");
    matchAll(i, text, UPI_HANDLE, "account");
    const personalPhone = (m) => !TOLL_FREE.test(m.trim()) && !BUSINESS_CONTACT.test(text);
    matchAll(i, text, PHONE_US, "phone", personalPhone);
    matchAll(i, text, PHONE_INTL, "phone", personalPhone);
    matchAll(i, text, CARD_RUN, "card", (m) => {
      const d = m.replace(/\D/g, "");
      return d.length >= 13 && d.length <= 19 && luhn(d);
    });
    matchAll(i, text, MASKED_CARD, "card");
    words.forEach((w, j) => {
      const t = w.text.replace(/^[#:([]+|[):,;\]]+$/g, "");
      if (t === HIDDEN || DATE_WORD.test(t) || MONEY.test(t)) return;
      if (TOLL_FREE.test(t) || BUSINESS_CONTACT.test(text) && /^[\d-]+$/.test(t)) return;
      const nextToCurrency = CURRENCY_WORD.test(words[j - 1]?.text ?? "") || CURRENCY_WORD.test(words[j + 1]?.text ?? "");
      if (/^[\d-]+$/.test(t) && digitCount(t) >= 7 && !nextToCurrency) hide(i, j, "long_number");
      else if (/^[A-Za-z]{0,4}\d{6,}[A-Za-z0-9]*$/.test(t) && /[A-Za-z]/.test(t)) hide(i, j, "long_number");
    });
    for (let j = 0; j + 1 < words.length; j++) {
      if (/^\d{4}$/.test(words[j].text) && /^\d{4}$/.test(words[j + 1].text)) {
        hide(i, j, "account");
        hide(i, j + 1, "account");
      }
    }
    const person = PERSON_LABEL.exec(text);
    const atStart = person && !/[A-Za-z]/.test(text.slice(0, person.index));
    const colon = person && /:\s*$/.test(person[0]);
    const after = person ? text.slice(person.index + person[0].length) : "";
    const isLabel = person && (atStart || colon) && !HEADING_AFTER.test(after) && !(isProse(after) && !colon);
    if (person && isLabel) {
      const rest = after;
      if (!isAmountText(rest) && !FIELD_WORD.test(rest) && !FIELD_WORD.test(text.slice(0, person.index))) {
        if (rest.trim()) hideSpan(i, person.index + person[0].length, text.length, "labeled");
        const under = rest.trim() && !ADDRESS_LABEL.test(person[0]) ? 2 : 3;
        for (let k = 1; k <= under && continues(i + k); k++) hideLine(i + k, "labeled");
      }
    }
    const id = ID_LABEL.exec(text);
    if (id) {
      const from = id.index + id[0].length;
      const after2 = wordOffsets(l).map((o, j) => ({ o, j })).filter(({ o, j }) => o.start >= from && looksLikeId(words[j].text));
      after2.forEach(({ j }) => hide(i, j, "account"));
      const next = page.lines[i + 1] ? lineText(page.lines[i + 1]) : "";
      const nextIsField = LABELED.test(next) || startsWithFieldLabel(next) || FIELD_WORD.test(next);
      if (!after2.length && !text.slice(from).trim() && page.lines[i + 1] && !nextIsField) {
        page.lines[i + 1].words.forEach((w, j) => {
          if (looksLikeId(w.text)) hide(i + 1, j, "account");
        });
      }
    }
  });
  return [...found.values()].sort((a, b) => a.line - b.line || a.word - b.word);
}
function redactPage(page, redactions) {
  const hidden = new Set(redactions.map((r) => `${r.line}:${r.word}`));
  return {
    ...page,
    lines: page.lines.map((l, i) => ({
      ...l,
      words: l.words.map((w, j) => hidden.has(`${i}:${j}`) ? { ...w, text: HIDDEN } : w)
    }))
  };
}

// packages/receipt/src/extract/read.ts
var CURRENCIES = new Set(
  "USD MXN INR PHP VND GTQ HNL NIO CRC DOP COP PEN BRL CLP ARS BOB HTG JMD CAD EUR GBP CNY PKR BDT NPR LKR NGN GHS KES UGX TZS ETB SOS ERN XOF XAF EGP MAD JOD LBP THB IDR MYR KRW JPY AUD NZD AED SAR ZAR TRY UAH PLN RON".split(" ")
);
var DOLLAR_SIGN = /* @__PURE__ */ new Set(["USD", "MXN", "CAD", "AUD", "NZD", "COP", "CLP", "ARS", "DOP"]);
var SYMBOLS = [
  ["US$", "USD"],
  ["$", null],
  ["₹", "INR"],
  ["₱", "PHP"],
  ["₫", "VND"],
  ["€", "EUR"],
  ["£", "GBP"]
];
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function norm(word) {
  return word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").replace(/[’`]/g, "'");
}
var isPunct = (word) => !/[\p{L}\p{N}]/u.test(word);
function labelHits(page, template) {
  const labels = FIELD_NAMES.flatMap(
    (field) => labelsFor(template, field).map((label) => ({ field, label, tokens: label.split(/\s+/).map(norm) }))
  ).sort((a, b) => b.tokens.length - a.tokens.length || b.label.length - a.label.length);
  const hits = [];
  page.lines.forEach((line, i) => {
    let first = 0;
    while (first < line.words.length && isPunct(line.words[first].text)) first++;
    const words = line.words.slice(first).map((w) => norm(w.text));
    const match = labels.find((l) => l.tokens.every((t, j) => words[j] === t));
    if (match) hits.push({ field: match.field, line: i, end: first + match.tokens.length, label: match.label });
  });
  return hits;
}
function hitsFor(page, template, field) {
  return labelHits(page, template).filter((h) => h.field === field);
}
function valueAfter(page, hit, labeled) {
  const line = page.lines[hit.line];
  let start = hit.end;
  while (start < line.words.length && isPunct(line.words[start].text)) start++;
  if (start < line.words.length) {
    return { line: hit.line, offset: start, words: line.words.slice(start).map((w) => w.text), sameLine: true };
  }
  const next = page.lines[hit.line + 1];
  if (!next || labeled.has(hit.line + 1) || !next.words.length) return null;
  return { line: hit.line + 1, offset: 0, words: next.words.map((w) => w.text), sameLine: false };
}
function valuesFor(page, template, field) {
  const all = labelHits(page, template);
  const labeled = new Set(all.map((h) => h.line));
  return all.filter((h) => h.field === field).map((h) => {
    const v = valueAfter(page, h, labeled);
    return v && { ...v, label: h.label };
  }).filter((v) => v !== null);
}
function parseNumber(text, format) {
  const esc = (c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const grouped = format.thousands ? `\\d{1,3}(?:${esc(format.thousands)}\\d{3})+|` : "";
  const re = new RegExp(`^(${grouped}\\d+)(?:${esc(format.decimal)}(\\d+))?$`);
  const m = text.match(re);
  if (!m) return null;
  const whole = format.thousands ? m[1].split(format.thousands).join("") : m[1];
  const value = Number(m[2] ? `${whole}.${m[2]}` : whole);
  return Number.isFinite(value) ? value : null;
}
var codeOf = (word) => {
  if (!word) return null;
  const c = word.replace(/[^A-Za-z]/g, "");
  return c.length === 3 && c === c.toUpperCase() && CURRENCIES.has(c) ? c : null;
};
function moneyIn(words, format) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const raw = words[i];
    if (raw === HIDDEN) continue;
    let text = raw.replace(/^[+\-−–=]+|=+$/g, "");
    let start = i;
    let code = null;
    let dollar = false;
    let symbolSeen = false;
    let smudged = false;
    for (const [symbol, symbolCode] of SYMBOLS) {
      if (text.toUpperCase().startsWith(symbol)) {
        text = text.slice(symbol.length);
        code = symbolCode;
        dollar = symbolCode === null;
        symbolSeen = true;
        break;
      }
    }
    if (symbolSeen && !text && i + 1 < words.length) {
      i++;
      text = words[i];
    }
    text = text.replace(/[,;:)]+$/, "").replace(/\.$/, "");
    let value = parseNumber(text, format);
    if (value === null && !symbolSeen && /^[^\d\s]\d/.test(text)) {
      value = parseNumber(text.slice(1), format);
      smudged = value !== null;
    }
    if (value === null) continue;
    let end = i + 1;
    if (!code) {
      const after = codeOf(words[i + 1]);
      const before = codeOf(words[start - 1]);
      if (after) {
        code = after;
        end = i + 2;
      } else if (before) {
        code = before;
        start -= 1;
      }
      if (code) dollar = false;
    }
    out.push({ value, code, dollar, smudged, start, end });
  }
  return out;
}
function canBe(m, currency) {
  if (m.code) return !currency || m.code === currency;
  if (m.dollar) return !currency || DOLLAR_SIGN.has(currency);
  return true;
}
function spanOf(v, m) {
  return { line: v.line, words: [v.offset + m.start, v.offset + m.end] };
}
function rateIn(words, format, send) {
  const amounts = moneyIn(words, format);
  if (!amounts.length) return null;
  const eq = words.findIndex((w) => w.includes("="));
  const codeOrUsd = (m2) => m2.code ?? (m2.dollar ? send ?? "USD" : null);
  if (eq >= 0) {
    const eqWord = words[eq];
    const left = amounts.filter((m2) => m2.start < eq || m2.start === eq && /=$/.test(eqWord)).pop();
    const right = amounts.find((m2) => m2 !== left && (m2.start > eq || m2.start === eq && /^=/.test(eqWord)));
    if (!left || !right || left.value <= 0 || right.value <= 0) return null;
    const l = codeOrUsd(left);
    const r = codeOrUsd(right);
    if (send && r === send && l && l !== send) {
      return { value: left.value / right.value, receive: l, send: r, inverted: true, start: left.start, end: right.end };
    }
    return { value: right.value / left.value, receive: r, send: l, inverted: false, start: left.start, end: right.end };
  }
  const m = amounts.find((a) => !send || codeOrUsd(a) !== send);
  return m ? { value: m.value, receive: m.code, send: null, inverted: false, start: m.start, end: m.end } : null;
}
var pad = (n) => String(n).padStart(2, "0");
function iso(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCMonth() !== m - 1) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}
function dateIn(words) {
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[,.;:)]+$/, "");
    let m = w.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      const value = a > 12 ? iso(Number(m[3]), b, a) : iso(Number(m[3]), a, b);
      if (value) return { value, start: i, end: i + 1 };
    }
    m = w.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const value = iso(Number(m[1]), Number(m[2]), Number(m[3]));
      if (value) return { value, start: i, end: i + 1 };
    }
    const month = MONTHS.indexOf(norm(w).slice(0, 3));
    if (month >= 0 && /^[a-z]+\.?$/i.test(w)) {
      const day2 = words[i + 1]?.match(/^(\d{1,2}),?$/);
      const year2 = words[i + 2]?.match(/^(\d{4})[,.]?$/);
      if (day2 && year2) {
        const value = iso(Number(year2[1]), month + 1, Number(day2[1]));
        if (value) return { value, start: i, end: i + 3 };
      }
    }
    const day = w.match(/^(\d{1,2})$/);
    const after = MONTHS.indexOf(norm(words[i + 1] ?? "").slice(0, 3));
    const year = words[i + 2]?.match(/^(\d{4})[,.]?$/);
    if (day && after >= 0 && year && /^[a-z]+\.?,?$/i.test(words[i + 1])) {
      const value = iso(Number(year[1]), after + 1, Number(day[1]));
      if (value) return { value, start: i, end: i + 3 };
    }
  }
  return null;
}

// packages/receipt/src/extract/fields.ts
function extractProvider(ctx) {
  const found = [];
  for (const template of TEMPLATES) {
    if (!template.providerId) continue;
    for (const id of template.identifiers) {
      const tokens = id.split(/\s+/).map(norm);
      ctx.page.lines.forEach((line, i) => {
        const words = line.words.map((w) => norm(w.text));
        for (let s = 0; s + tokens.length <= words.length; s++) {
          if (tokens.every((t, j) => words[s + j] === t)) {
            found.push({ template, line: i, start: s, end: s + tokens.length, short: id.replace(/\W/g, "").length <= 3 });
            return;
          }
        }
        const joined = tokens.join("");
        if (joined.length < 6) return;
        for (let s = 0; s + 1 < words.length; s++) {
          if (words[s] + words[s + 1] === joined) {
            found.push({ template, line: i, start: s, end: s + 2, short: false });
            return;
          }
        }
      });
    }
  }
  if (!found.length) return null;
  found.sort((a, b) => a.line - b.line || Number(a.short) - Number(b.short));
  const best = found[0];
  const rivals = new Set(found.filter((f) => f.line < 3).map((f) => f.template.id));
  rivals.delete(best.template.id);
  const confidence = rivals.size ? 0.6 : best.short ? 0.7 : best.line < 3 ? 0.95 : 0.85;
  return { value: best.template.name, confidence, source: { line: best.line, words: [best.start, best.end] } };
}
function extractSendCurrency(ctx) {
  const { page, template } = ctx;
  const hint = template.hints?.send_currency;
  const votes = /* @__PURE__ */ new Map();
  for (const field of ["amount_sent", "fee", "tax", "total_paid"]) {
    for (const v of valuesFor(page, template, field)) {
      const m = moneyIn(v.words, template.numberFormat)[0];
      const code = m?.code ?? (m?.dollar ? hint : void 0);
      if (!m || !code) continue;
      const vote = votes.get(code) ?? { n: 0, source: spanOf(v, m), named: false };
      vote.n++;
      vote.named ||= !!m.code;
      votes.set(code, vote);
    }
  }
  const ranked = [...votes.entries()].sort((a, b) => b[1].n - a[1].n || Number(b[0] === hint) - Number(a[0] === hint));
  if (ranked.length) {
    const [code, vote] = ranked[0];
    const contested = ranked.length > 1 && ranked[1][1].n === vote.n;
    return { value: code, confidence: contested ? 0.6 : vote.named ? 0.95 : 0.85, source: vote.source };
  }
  for (const v of valuesFor(page, template, "exchange_rate")) {
    const r = rateIn(v.words, template.numberFormat, void 0);
    if (r?.send) return { value: r.send, confidence: 0.85, source: spanOf(v, r) };
  }
  return hint ? { value: hint, confidence: 0.5 } : null;
}
function extractReceiveCurrency(ctx) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value;
  for (const v of valuesFor(page, template, "exchange_rate")) {
    const r = rateIn(v.words, template.numberFormat, send);
    if (r?.receive && r.receive !== send) return { value: r.receive, confidence: 0.95, source: spanOf(v, r) };
  }
  for (const v of valuesFor(page, template, "amount_received")) {
    const m = moneyIn(v.words, template.numberFormat).find((x) => x.code && x.code !== send);
    if (m?.code) return { value: m.code, confidence: 0.9, source: spanOf(v, m) };
  }
  const counts = /* @__PURE__ */ new Map();
  page.lines.forEach((line, i) => {
    for (const m of moneyIn(line.words.map((w) => w.text), template.numberFormat)) {
      if (!m.code || m.code === send) continue;
      const c = counts.get(m.code) ?? { n: 0, line: i, m };
      c.n++;
      counts.set(m.code, c);
    }
  });
  const best = [...counts.entries()].sort((a, b) => b[1].n - a[1].n);
  if (!best.length) return null;
  const [code, at] = best[0];
  return { value: code, confidence: best.length > 1 ? 0.4 : 0.6, source: { line: at.line, words: [at.m.start, at.m.end] } };
}
function extractAmountSent(ctx) {
  return sendingAmount(ctx, "amount_sent");
}
function extractFee(ctx) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value;
  const lines = [];
  for (const v of valuesFor(page, template, "fee")) {
    if (/^(free|none|waived)\b/i.test(norm(v.words[0] ?? ""))) {
      lines.push({ value: 0, source: { line: v.line, words: [v.offset, v.offset + 1] }, sameLine: v.sameLine });
      continue;
    }
    const m = moneyIn(v.words, template.numberFormat).find((x) => canBe(x, send));
    if (m) lines.push({ value: m.value, source: spanOf(v, m), sameLine: v.sameLine && !m.smudged });
  }
  if (!lines.length) {
    const i = page.lines.findIndex((l) => /^no (transfer )?fees?\b/i.test(lineText(l)));
    return i >= 0 ? { value: 0, confidence: 0.85, source: { line: i } } : null;
  }
  if (lines.length === 1) return { value: lines[0].value, confidence: lines[0].sameLine ? 0.95 : 0.85, source: lines[0].source };
  const total = Math.round(lines.reduce((s, l) => s + l.value, 0) * 100) / 100;
  return { value: total, confidence: 0.7, source: lines[0].source };
}
function extractTax(ctx) {
  const got = sendingAmount(ctx, "tax");
  const sent = ctx.found.amount_sent?.value;
  if (got && sent && got.value > sent * 0.05) return { ...got, confidence: Math.min(got.confidence, 0.4) };
  return got;
}
function extractTotalPaid(ctx) {
  const got = sendingAmount(ctx, "total_paid");
  const sent = ctx.found.amount_sent?.value;
  if (got && sent && got.value + 5e-3 < sent) return { ...got, confidence: Math.min(got.confidence, 0.5) };
  return got;
}
function extractExchangeRate(ctx) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value;
  const receive = ctx.found.receive_currency?.value;
  const fits = (r) => (!r.receive || !receive || r.receive === receive) && (!r.send || !send || r.send === send);
  for (const v of valuesFor(page, template, "exchange_rate")) {
    const r = rateIn(v.words, template.numberFormat, send);
    if (!r || !fits(r)) continue;
    const confidence = r.inverted ? 0.6 : !r.receive ? 0.85 : v.sameLine ? 0.95 : 0.85;
    return { value: r.inverted ? round(r.value, 6) : r.value, confidence, source: spanOf(v, r) };
  }
  for (let i = 0; i < page.lines.length; i++) {
    const words = page.lines[i].words.map((w) => w.text);
    if (!words.some((w) => w.includes("="))) continue;
    const r = rateIn(words, template.numberFormat, send);
    if (r && r.receive && r.send && fits(r)) {
      return { value: r.inverted ? round(r.value, 6) : r.value, confidence: 0.8, source: { line: i, words: [r.start, r.end] } };
    }
  }
  return null;
}
function extractAmountReceived(ctx) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value;
  const receive = ctx.found.receive_currency?.value;
  const inReceiving = (m) => m.code ? m.code !== send && (!receive || m.code === receive) : canBe(m, receive) && receive !== send;
  let got = null;
  for (const v of valuesFor(page, template, "amount_received")) {
    const m = moneyIn(v.words, template.numberFormat).find(inReceiving);
    if (!m) continue;
    const confidence = m.smudged || m.dollar ? 0.6 : m.code ? v.sameLine ? 0.95 : 0.85 : 0.8;
    got = { value: m.value, confidence, source: spanOf(v, m) };
    break;
  }
  if (!got && receive) {
    const skip = new Set(
      labelHits(page, template).filter((h) => h.field === "exchange_rate" || h.field === "pickup_charge").map((h) => h.line)
    );
    for (let i = page.lines.length - 1; i >= 0 && !got; i--) {
      const words = page.lines[i].words.map((w) => w.text);
      if (skip.has(i) || words.some((w) => w.includes("="))) continue;
      const m = moneyIn(words, template.numberFormat).find((x) => x.code === receive);
      if (m) got = { value: m.value, confidence: 0.6, source: { line: i, words: [m.start, m.end] } };
    }
  }
  if (!got) return null;
  const sent = ctx.found.amount_sent?.value;
  const rate = ctx.found.exchange_rate?.value;
  if (sent && rate) {
    const expected = sent * rate;
    const near = (x, share) => Math.abs(x - expected) <= expected * share;
    if (!near(got.value, 0.15)) {
      const word = got.source?.words ? page.lines[got.source.line].words[got.source.words[0]]?.text : void 0;
      const repaired = word && /^\d/.test(word) ? moneyIn([word.slice(1)], template.numberFormat)[0] : void 0;
      got = repaired && near(repaired.value, 0.03) ? { ...got, value: repaired.value, confidence: 0.6 } : { ...got, confidence: Math.min(got.confidence, 0.4) };
    }
  }
  return got;
}
function extractPickupCharge(ctx) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value;
  const receive = ctx.found.receive_currency?.value;
  for (const v of valuesFor(page, template, "pickup_charge")) {
    const amounts = moneyIn(v.words, template.numberFormat);
    if (amounts.some((m2) => m2.code && m2.code === send && m2.code !== receive)) return null;
    const m = amounts.find((x) => canBe(x, receive));
    if (m) return { value: m.value, confidence: m.smudged ? 0.6 : m.code ? 0.95 : 0.8, source: spanOf(v, m) };
  }
  return null;
}
function extractTransferDate(ctx) {
  const { page, template, today } = ctx;
  for (const v of valuesFor(page, template, "transfer_date")) {
    const d2 = dateIn(v.words.slice(0, 4));
    if (d2 && d2.start === 0 && d2.value <= today) {
      return { value: d2.value, confidence: v.sameLine ? 0.95 : 0.85, source: spanOf(v, d2) };
    }
  }
  const dates = [];
  page.lines.forEach((line, i) => {
    const text = lineText(line);
    if (/availab|expir|valid|birth|\bdob\b|pick ?up by/i.test(text)) return;
    const d2 = dateIn(line.words.map((w) => w.text));
    if (d2 && d2.value <= today) dates.push({ ...d2, line: i, sent: /\b(sent|date|on)\b/i.test(text) });
  });
  if (!dates.length) return null;
  const distinct = new Set(dates.map((d2) => d2.value));
  const d = dates.find((x) => x.sent) ?? dates[0];
  const confidence = distinct.size > 1 ? 0.5 : d.sent ? 0.85 : 0.7;
  return { value: d.value, confidence, source: { line: d.line, words: [d.start, d.end] } };
}
function extractFundingMethod(ctx) {
  const { page, template } = ctx;
  for (const v of valuesFor(page, template, "funding_method")) {
    const method = fundingIn(v.words.join(" "));
    if (method) return { value: method, confidence: v.sameLine ? 0.95 : 0.85, source: { line: v.line, words: [v.offset, v.offset + v.words.length] } };
  }
  const delivery = new Set(hitsFor(page, template, "delivery_method").map((h) => h.line));
  for (let i = 0; i < page.lines.length; i++) {
    const words = page.lines[i].words.map((w) => w.text);
    if (delivery.has(i) || words.length > 8 || !/\b(paid|payment|pay with|paying|funding|funded)\b/i.test(words.join(" "))) continue;
    const method = fundingIn(words.join(" "));
    if (method) return { value: method, confidence: 0.85, source: { line: i } };
  }
  return null;
}
function extractDeliveryMethod(ctx) {
  const { page, template } = ctx;
  for (const v of valuesFor(page, template, "delivery_method")) {
    const method = deliveryIn(v.words.join(" "));
    if (method) return { value: method, confidence: v.sameLine ? 0.95 : 0.85, source: { line: v.line, words: [v.offset, v.offset + v.words.length] } };
  }
  const funding = new Set(hitsFor(page, template, "funding_method").map((h) => h.line));
  for (let i = 0; i < page.lines.length; i++) {
    const words = page.lines[i].words.map((w) => w.text);
    const text = words.join(" ");
    if (funding.has(i) || words.length > 8 || !/\b(deliver(y|ed)?|receive (option|method|type)|payout|pick ?-?up)\b/i.test(text)) continue;
    const method = deliveryIn(text);
    if (method) return { value: method, confidence: 0.85, source: { line: i } };
  }
  if ((ctx.found.pickup_charge?.value ?? 0) > 0) return { value: "cash_pickup", confidence: 0.5 };
  return null;
}
var round = (x, decimals) => Number(x.toFixed(decimals));
function sendingAmount(ctx, field) {
  const { page, template } = ctx;
  const send = ctx.found.send_currency?.value ?? template.hints?.send_currency;
  const read = [];
  for (const v of valuesFor(page, template, field)) {
    const m = moneyIn(v.words, template.numberFormat).find((x) => canBe(x, send));
    if (m) read.push({ value: m.value, source: spanOf(v, m), sameLine: v.sameLine, smudged: m.smudged });
  }
  if (!read.length) return null;
  const first = read[0];
  const agree = read.every((r) => Math.abs(r.value - first.value) < 5e-3);
  const confidence = !agree || first.smudged ? 0.6 : first.sameLine ? 0.95 : 0.85;
  return { value: first.value, confidence, source: first.source };
}
function fundingIn(text) {
  if (/cashier'?s?['’]?\s*che(ck|que)/i.test(text)) return "cashiers_check";
  if (/money\s*order/i.test(text)) return "money_order";
  if (/\bdebit\b/i.test(text)) return "debit_card";
  if (/\bcredit\b/i.test(text)) return "credit_card";
  if (/\b(bank|ach|checking|savings)\b/i.test(text)) return "bank_account";
  if (/\bcash\b/i.test(text)) return "cash";
  return null;
}
function deliveryIn(text) {
  if (/pick\s*-?\s*up/i.test(text)) return "cash_pickup";
  if (/\bupi\b/i.test(text)) return "upi";
  if (/wallet|gcash|m-?pesa/i.test(text)) return "mobile_wallet";
  if (/home\s*delivery|door\s*to\s*door/i.test(text)) return "home_delivery";
  if (/card\s*deposit|to\s*(a\s*)?card/i.test(text)) return "debit_card";
  if (/\b(bank|account|deposit)\b/i.test(text)) return "bank_deposit";
  if (/\bcash\b/i.test(text)) return "cash_pickup";
  return null;
}

// packages/receipt/src/extract/index.ts
var EXTRACTORS = {
  provider: extractProvider,
  send_currency: extractSendCurrency,
  receive_currency: extractReceiveCurrency,
  amount_sent: extractAmountSent,
  fee: extractFee,
  tax: extractTax,
  total_paid: extractTotalPaid,
  exchange_rate: extractExchangeRate,
  amount_received: extractAmountReceived,
  pickup_charge: extractPickupCharge,
  transfer_date: extractTransferDate,
  funding_method: extractFundingMethod,
  delivery_method: extractDeliveryMethod
};

// packages/receipt/src/parser.ts
function parseReceipt(page, options) {
  const templates = options.templates ?? TEMPLATES;
  const extractors = options.extractors ?? EXTRACTORS;
  const fields = {};
  const problems = [];
  let template = GENERIC;
  for (const name of FIELD_NAMES) {
    let got = null;
    try {
      got = extractors[name]({
        page,
        template,
        found: fields,
        today: options.today
      });
    } catch (e) {
      problems.push({ field: name, message: `threw: ${e instanceof Error ? e.message : String(e)}` });
      continue;
    }
    if (!got) continue;
    const checked = checkValue(name, got.value, options.today);
    if (!checked.ok) {
      problems.push({ field: name, message: checked.error });
      continue;
    }
    if (!(got.confidence >= 0 && got.confidence <= 1)) {
      problems.push({ field: name, message: `confidence ${got.confidence} is outside 0 to 1` });
      continue;
    }
    if (got.source && !page.lines[got.source.line]) {
      problems.push({ field: name, message: `source line ${got.source.line} doesn't exist` });
      got = { ...got, source: void 0 };
    }
    ;
    fields[name] = { ...got, value: checked.value };
    if (name === "provider") template = templateFor(checked.value, templates);
  }
  return { templateId: template.id, fields, problems };
}

// packages/receipt/src/harness.ts
function sameValue(field, a, b) {
  const kind = FIELD_SPECS[field].kind;
  if (kind === "money") return typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 5e-3;
  if (kind === "rate") return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a));
  if (kind === "currency" || kind === "text") {
    return typeof a === "string" && typeof b === "string" && a.trim().toLowerCase() === b.trim().toLowerCase();
  }
  return a === b;
}

// packages/receipt/src/model.ts
var DEFAULT_MODEL = "qwen/qwen3.8-27b";
var GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
var DEFAULT_REASONING = "none";
function reasoningFrom(value) {
  return value === "none" || value === "default" ? value : void 0;
}
function groqClient(apiKey, fetchImpl = fetch) {
  return {
    async complete(request) {
      const res = await fetchImpl(GROQ_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });
      if (!res.ok) throw new Error(`groq: HTTP ${res.status}`);
      return await res.json();
    }
  };
}
var SYSTEM_PROMPT = `You read money transfer receipts for RemitBridge, a free, non-commercial tool that shows people what their transfers really cost.

You get a photo of one receipt, with personal details covered by solid boxes, and the same receipt's text from OCR: one numbered line per printed line, where covered words read [hidden]. You are asked for some of the receipt's fields. Return exactly those, in the JSON schema given.

For each field:
- value: the value as printed on this receipt. If the receipt does not show it, use null. Never compute, estimate or guess a value that isn't printed, and never try to read covered text.
- confidence: from 0 to 1, how sure you are that value is what the receipt says. Use 0.9 or more only when it is printed clearly next to a label that names it. Use less when the photo is unclear, the label is ambiguous, or two lines could be the answer.
- line: the number of the OCR line you read it from, or null if it isn't in the OCR text.

How to write values:
- Amounts are plain numbers: no currency symbols, no thousands separators. "$1,000.00" is 1000.
- Currencies are ISO 4217 codes: "USD", "MXN", "INR".
- The exchange rate is units of the receiving currency per 1 unit of the sending currency. If the receipt prints it the other way round, give 1 divided by the printed rate.
- Dates are YYYY-MM-DD. US receipts print month first.
- The transfer amount is the amount before fees and taxes are added, not the total paid.`;
function valueSchema(name) {
  const spec = FIELD_SPECS[name];
  switch (spec.kind) {
    case "money":
    case "rate":
      return { type: "number" };
    case "date":
      return { type: "string", description: "YYYY-MM-DD" };
    case "enum":
      return { type: "string", enum: [...spec.values] };
    default:
      return { type: "string" };
  }
}
function answerSchema(fields) {
  return {
    type: "object",
    additionalProperties: false,
    required: [...fields],
    properties: Object.fromEntries(
      fields.map((f) => [
        f,
        {
          type: "object",
          description: FIELD_SPECS[f].description,
          additionalProperties: false,
          required: ["value", "confidence", "line"],
          properties: {
            value: { anyOf: [valueSchema(f), { type: "null" }] },
            confidence: { type: "number" },
            line: { anyOf: [{ type: "integer" }, { type: "null" }] }
          }
        }
      ])
    )
  };
}
function numberedText(page) {
  return page.lines.map((l, i) => `[${i}] ${lineText(l)}`).join("\n");
}
function buildRequest(input) {
  const reasoning = input.reasoning ?? DEFAULT_REASONING;
  const content = [];
  if (input.image) {
    content.push({ type: "image_url", image_url: { url: `data:${input.image.mediaType};base64,${input.image.base64}` } });
  }
  content.push({
    type: "text",
    text: `Today is ${input.today}. Read these fields: ${input.fields.join(", ")}.

OCR text:
${numberedText(input.page)}`
  });
  return {
    model: input.model ?? DEFAULT_MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content }
    ],
    response_format: { type: "json_schema", json_schema: { name: "receipt_fields", strict: true, schema: answerSchema(input.fields) } },
    reasoning_effort: reasoning,
    reasoning_format: "hidden",
    temperature: 0,
    // An answer is about 40 tokens a field. Groq counts what's asked for against the tokens
    // a minute, so this stays near what an answer can use; thinking needs room on top.
    max_tokens: reasoning === "none" ? 1500 : 6e3
  };
}
function readAnswer(json2, fields, page, today) {
  const out = { fields: {}, problems: [] };
  if (!json2 || typeof json2 !== "object") {
    out.problems.push(...fields.map((field) => ({ field, message: "no answer" })));
    return out;
  }
  for (const field of fields) {
    const entry = json2[field];
    if (!entry || typeof entry !== "object") {
      out.problems.push({ field, message: "missing from the answer" });
      continue;
    }
    if (entry.value === null || entry.value === void 0) continue;
    const checked = checkValue(field, entry.value, today);
    if (!checked.ok) {
      out.problems.push({ field, message: checked.error });
      continue;
    }
    const c = entry.confidence;
    if (typeof c !== "number" || !(c >= 0 && c <= 1)) {
      out.problems.push({ field, message: `confidence ${String(c)} is outside 0 to 1` });
      continue;
    }
    const line = entry.line;
    const parsed = { value: checked.value, confidence: c };
    if (typeof line === "number" && Number.isInteger(line) && page.lines[line]) parsed.source = { line };
    out.fields[field] = parsed;
  }
  return out;
}
var ModelError = class extends Error {
  /**
   * refusal: the model declined; truncated: cut off at max_tokens; unreadable: not JSON;
   * failed: the model service answered with an error; over_cap: this month's model calls are used
   * up (thrown by the caller's gate).
   */
  reason;
  // A plain field, not a constructor parameter property, so Node can run this file by
  // stripping its types (the benchmark script).
  constructor(message, reason) {
    super(message);
    this.reason = reason;
  }
};
function replyJson(text) {
  const fenced = /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/.exec(text);
  return JSON.parse(fenced ? fenced[1] : text);
}
async function askModel(client, input) {
  if (!input.fields.length) return { fields: {}, problems: [] };
  const reply = await client.complete(buildRequest(input));
  if (reply.error) throw new ModelError("the model answered with an error", "failed");
  const choice = reply.choices?.[0];
  if (!choice) throw new ModelError("the reply had no answer", "failed");
  if (choice.message?.refusal || choice.finish_reason === "content_filter") {
    throw new ModelError("the model declined to read this receipt", "refusal");
  }
  if (choice.finish_reason === "length") throw new ModelError("the answer was cut off", "truncated");
  if (choice.finish_reason === "error") throw new ModelError("the model answered with an error", "failed");
  let json2;
  try {
    json2 = replyJson(choice.message?.content ?? "");
  } catch {
    throw new ModelError("the answer was not JSON", "unreadable");
  }
  return readAnswer(json2, input.fields, input.page, input.today);
}

// packages/receipt/src/merge.ts
function fieldsForModel(parsed, threshold = LOW_CONFIDENCE) {
  return FIELD_NAMES.filter((f) => {
    const p = parsed[f];
    return !p || p.confidence < threshold;
  });
}
var DISAGREEMENT_PENALTY = 0.75;
function mergeFields(parsed, model, threshold = LOW_CONFIDENCE) {
  const out = {};
  const set = (f, v, path, confidence = v.confidence) => {
    ;
    out[f] = { ...v, confidence, path, validated: false };
  };
  for (const f of FIELD_NAMES) {
    const p = parsed[f];
    const m = model?.[f];
    if (p && (p.confidence >= threshold || !m)) set(f, p, "parser");
    else if (m && !p) set(f, m, "model");
    else if (p && m) {
      if (sameValue(f, p.value, m.value)) set(f, p, "parser", Math.max(p.confidence, m.confidence));
      else if (m.confidence > p.confidence) set(f, m, "model", m.confidence * DISAGREEMENT_PENALTY);
      else set(f, p, "parser", p.confidence * DISAGREEMENT_PENALTY);
    }
  }
  return out;
}
function applyCorrection(fields, name, value, today) {
  const checked = checkValue(name, value, today);
  if (!checked.ok) return checked;
  const previous = fields[name];
  return {
    ok: true,
    fields: {
      ...fields,
      [name]: { value: checked.value, confidence: 1, path: "user_corrected", validated: true, source: previous?.source }
    }
  };
}

// packages/receipt/src/fee-included.ts
var TOTAL_TOLERANCE = 0.02;
function feeIncluded({ A, F = 0, X = 0, P, Q, V, R = 0 }) {
  if (A === void 0 || !(F + X > 0)) return false;
  if (P !== void 0) {
    return Math.abs(P - A) <= TOTAL_TOLERANCE && Math.abs(P - (A + F + X)) > TOTAL_TOLERANCE;
  }
  if (Q === void 0 || V === void 0) return false;
  const onTop = A * Q - R;
  const inside = (A - F - X) * Q - R;
  return Math.abs(inside - V) <= roundingTolerance(inside) && Math.abs(onTop - V) > roundingTolerance(onTop);
}
function totalPaidBy(amounts) {
  const { A, F = 0, X = 0 } = amounts;
  if (A === void 0) return void 0;
  return feeIncluded(amounts) ? A : A + F + X;
}

// packages/receipt/src/validate.ts
var REQUIRED = [
  "provider",
  "send_currency",
  "receive_currency",
  "amount_sent",
  "fee",
  "exchange_rate",
  "amount_received",
  "transfer_date",
  "funding_method"
];
var TOTAL_TOLERANCE2 = 0.02;
var RATE_BAND = { low: 0.8, high: 1.05 };
var VALIDATED_CONFIDENCE = 0.95;
var SUSPECT_CONFIDENCE = 0.3;
function validateReceipt(input, options = {}) {
  const num = (f) => {
    const v = input[f]?.value;
    return typeof v === "number" ? v : void 0;
  };
  const A = num("amount_sent");
  const F = num("fee");
  const X = num("tax");
  const P = num("total_paid");
  const Q = num("exchange_rate");
  const V = num("amount_received");
  const R = num("pickup_charge");
  const M = options.midRate ?? void 0;
  const checks = [];
  const S = totalPaidBy({ A, F, X, P, Q, V, R });
  if (A !== void 0 && Q !== void 0 && V !== void 0) {
    const expected = computeTransferCost({
      sent: S,
      fee: F ?? 0,
      transferTax: X ?? 0,
      quotedRate: Q,
      midRate: Q,
      pickupCharge: R ?? 0
    }).amountReceived;
    const tolerance = roundingTolerance(expected);
    checks.push({
      id: "received",
      ok: Math.abs(expected - V) <= tolerance,
      fields: ["amount_sent", "exchange_rate", "amount_received", ...R !== void 0 ? ["pickup_charge"] : []],
      expected,
      actual: V,
      tolerance
    });
  }
  if (P !== void 0 && A !== void 0) {
    const expected = S;
    checks.push({
      id: "total",
      ok: Math.abs(expected - P) <= TOTAL_TOLERANCE2,
      fields: ["total_paid", "amount_sent", ...F !== void 0 ? ["fee"] : [], ...X !== void 0 ? ["tax"] : []],
      expected,
      actual: P,
      tolerance: TOTAL_TOLERANCE2
    });
  }
  if (F !== void 0 && A !== void 0) checks.push({ id: "fee", ok: F < A, fields: ["fee"] });
  const sc = input.send_currency?.value;
  const rc = input.receive_currency?.value;
  if (sc && rc) checks.push({ id: "currencies", ok: sc !== rc, fields: ["receive_currency"] });
  if (Q !== void 0 && M) {
    const ratio = Q / M;
    checks.push({ id: "rate", ok: ratio >= RATE_BAND.low && ratio <= RATE_BAND.high, fields: ["exchange_rate"], expected: M, actual: Q });
  }
  const suspect = findSuspect(input, checks, { A, F, X, P, Q, V, R });
  const failedFields = new Set(checks.filter((c) => !c.ok).flatMap((c) => c.fields));
  const passedFields = new Set(checks.filter((c) => c.ok).flatMap((c) => c.fields));
  const fields = {};
  for (const [name, field] of Object.entries(input)) {
    let { confidence } = field;
    let validated = field.path === "user_corrected" || field.validated;
    if (passedFields.has(name) && !failedFields.has(name)) {
      validated = true;
      confidence = Math.max(confidence, VALIDATED_CONFIDENCE);
    }
    if (suspect?.field === name && field.path !== "user_corrected") {
      validated = false;
      confidence = Math.min(confidence, SUSPECT_CONFIDENCE);
    }
    ;
    fields[name] = { ...field, confidence, validated };
  }
  const missing = REQUIRED.filter((f) => !input[f]);
  const unsure = Object.keys(fields).filter((f) => fields[f].confidence < LOW_CONFIDENCE);
  const toConfirm = [.../* @__PURE__ */ new Set([...suspect ? [suspect.field] : [], ...missing, ...unsure])];
  return { checks, fields, suspect, missing, toConfirm };
}
function findSuspect(fields, checks, n) {
  const failed = new Map(checks.filter((c) => !c.ok).map((c) => [c.id, c]));
  const passed = new Set(checks.filter((c) => c.ok).map((c) => c.id));
  if (!failed.size) return null;
  const candidates = [];
  const add = (field, suggestion, bonus) => {
    const f = fields[field];
    if (f?.path === "user_corrected") return;
    if (suggestion !== void 0 && !(suggestion > 0 || FIELD_SPECS[field].zeroAllowed && suggestion >= 0)) return;
    const read = typeof f?.value === "number" ? f.value : void 0;
    let score = 1 - (f?.confidence ?? 0) + bonus;
    if (read !== void 0 && suggestion !== void 0 && looksLikeMisread(read, suggestion, FIELD_SPECS[field].kind === "rate" ? 4 : 2)) {
      score += 0.5;
    }
    const existing = candidates.find((c) => c.field === field);
    if (existing) {
      existing.score += score;
      existing.suggestion ??= suggestion;
    } else candidates.push({ field, suggestion, score });
  };
  const { A, F = 0, X = 0, P, Q, V, R = 0 } = n;
  if (failed.has("received") && A !== void 0 && Q !== void 0 && V !== void 0) {
    const vouchedA = passed.has("total") ? -0.5 : 0;
    const rateOff = failed.has("rate") ? 0.5 : passed.has("rate") ? -0.3 : 0;
    add("amount_received", A * Q - R, 0);
    add("exchange_rate", (V + R) / A, rateOff);
    add("amount_sent", (V + R) / Q, vouchedA);
    if (fields.pickup_charge) add("pickup_charge", A * Q - V, 0);
  }
  if (failed.has("total") && P !== void 0 && A !== void 0) {
    const vouchedA = passed.has("received") ? -0.5 : 0;
    add("total_paid", A + F + X, 0);
    add("amount_sent", P - F - X, vouchedA);
    add("fee", P - A - X, fields.fee ? 0 : 0.6);
    if (fields.tax || X) add("tax", P - A - F, 0);
  }
  if (failed.has("fee")) add("fee", void 0, 0.5);
  if (failed.has("currencies")) add("receive_currency", void 0, 1);
  if (failed.has("rate") && !failed.has("received")) {
    add(passed.has("received") ? "receive_currency" : "exchange_rate", void 0, 0.5);
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  return best.suggestion === void 0 ? { field: best.field } : { field: best.field, suggestion: round2(best.suggestion, 6) };
}
var round2 = (x, places) => Number(x.toFixed(places));
function looksLikeMisread(read, actual, places = 2) {
  if (read <= 0 || actual <= 0) return false;
  for (const k of [10, 100]) {
    const ratio = read / actual;
    if (Math.abs(ratio - k) / k < 5e-3 || Math.abs(1 / ratio - k) / k < 5e-3) return true;
  }
  const a = read.toFixed(places).replace(".", "");
  const b = actual.toFixed(places).replace(".", "");
  if (a.length !== b.length) return false;
  const diffs = [...a].map((c, i) => c !== b[i] ? i : -1).filter((i) => i >= 0);
  if (diffs.length === 1) return true;
  return diffs.length === 2 && diffs[1] === diffs[0] + 1 && a[diffs[0]] === b[diffs[1]] && a[diffs[1]] === b[diffs[0]];
}

// packages/receipt/src/pipeline.ts
var RECIPIENT_FEE_LINE = /other\s+fees?|recipient\s+fees?|(pick\s*-?\s*up|payout|pay-out|collection)\s+(fee|charge)s?/i;
function doubtedFields(parsed) {
  const checks = validateReceipt(mergeFields(parsed, null)).checks;
  return [...new Set(checks.filter((c) => !c.ok && (c.id === "received" || c.id === "total")).flatMap((c) => c.fields))];
}
async function readReceipt(input) {
  const mode = input.mode ?? "combined";
  const page = { ...input.page, lines: joinRows(input.page.lines) };
  const parsed = mode === "model" ? { templateId: "generic", fields: {}, problems: [] } : parseReceipt(page, { today: input.today, extractors: input.extractors, templates: input.templates });
  const problems = parsed.problems.map((p) => ({ ...p, from: "parser" }));
  const doubted = doubtedFields(parsed.fields);
  for (const f of doubted) {
    const field = parsed.fields[f];
    if (field && field.confidence >= LOW_CONFIDENCE) parsed.fields[f] = { ...field, confidence: LOW_CONFIDENCE - 0.01 };
  }
  const ask = input.model ? fieldsForModel(parsed.fields) : [];
  let modelFields = null;
  let modelError = null;
  if (ask.length && input.model) {
    try {
      const answer = await askModel(input.model.client, {
        fields: ask,
        page,
        image: input.image,
        today: input.today,
        model: input.model.model,
        reasoning: input.model.reasoning
      });
      modelFields = answer.fields;
      problems.push(...answer.problems.map((p) => ({ ...p, from: "model" })));
    } catch (e) {
      modelError = e instanceof ModelError ? e.reason : "unavailable";
    }
  }
  const fields = mergeFields(parsed.fields, modelFields);
  const pickup = fields.pickup_charge;
  if (pickup?.path === "model" && pickup.value === fields.fee?.value && !RECIPIENT_FEE_LINE.test(pageText(page))) {
    delete fields.pickup_charge;
  }
  const send = fields.send_currency?.value;
  const receive = fields.receive_currency?.value;
  const midRate2 = send && receive && input.midRate ? await input.midRate(send, receive, fields.transfer_date?.value) : null;
  const validation = validateReceipt(fields, { midRate: midRate2 });
  const template = templateFor(fields.provider?.value, input.templates);
  return {
    templateId: fields.provider ? template.id : parsed.templateId,
    providerId: template.providerId,
    fields: validation.fields,
    validation,
    askedModel: ask,
    modelError,
    problems
  };
}

// packages/receipt/src/api.ts
var LIMITS = {
  lines: 300,
  wordsPerLine: 80,
  wordLength: 64,
  /** About 3 MB of JPEG. The app sends photos at 1600 px on the long side, well under. */
  imageBase64: 4e6
};
var isNum = (x) => typeof x === "number" && Number.isFinite(x);
var isBox = (b) => {
  const x = b;
  return !!x && isNum(x.x) && isNum(x.y) && isNum(x.width) && isNum(x.height) && x.width >= 0 && x.height >= 0;
};
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function parseRequest(body) {
  const b = body;
  if (!b || typeof b !== "object") return { ok: false, error: "not an object" };
  if (b.action === "forget") {
    return typeof b.id === "string" && UUID.test(b.id) ? { ok: true, request: { action: "forget", id: b.id } } : { ok: false, error: "bad id" };
  }
  if (b.action === "confirm") {
    if (typeof b.id !== "string" || !UUID.test(b.id)) return { ok: false, error: "bad id" };
    if (typeof b.today !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.today)) return { ok: false, error: "today must be YYYY-MM-DD" };
    const c = b.corrections;
    if (!c || typeof c !== "object" || Array.isArray(c)) return { ok: false, error: "corrections must be an object" };
    for (const [k, v] of Object.entries(c)) {
      if (!FIELD_NAMES.includes(k)) return { ok: false, error: `unknown field ${k}` };
      if (typeof v !== "string" && typeof v !== "number") return { ok: false, error: `bad value for ${k}` };
      if (typeof v === "string" && v.length > 80) return { ok: false, error: `bad value for ${k}` };
    }
    return { ok: true, request: { action: "confirm", id: b.id, corrections: c, today: b.today } };
  }
  if (b.action !== "scan") return { ok: false, error: "unknown action" };
  if (b.channel !== void 0 && b.channel !== "app" && b.channel !== "whatsapp") return { ok: false, error: "bad channel" };
  if (typeof b.research_consent !== "boolean") return { ok: false, error: "research_consent must be true or false" };
  if (typeof b.today !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.today)) return { ok: false, error: "today must be YYYY-MM-DD" };
  if (b.install_id !== void 0 && (typeof b.install_id !== "string" || !UUID.test(b.install_id))) return { ok: false, error: "bad install_id" };
  const page = b.page;
  if (!page || !isNum(page.width) || !isNum(page.height) || !Array.isArray(page.lines)) return { ok: false, error: "bad page" };
  if (page.lines.length > LIMITS.lines) return { ok: false, error: "too many lines" };
  for (const line of page.lines) {
    if (!line || !isBox(line.box) || !Array.isArray(line.words) || line.words.length > LIMITS.wordsPerLine) {
      return { ok: false, error: "bad line" };
    }
    for (const w of line.words) {
      if (!w || typeof w.text !== "string" || !w.text || w.text.length > LIMITS.wordLength || !isBox(w.box)) {
        return { ok: false, error: "bad word" };
      }
    }
  }
  let image;
  if (b.image !== void 0 && b.image !== null) {
    const i = b.image;
    if (i.mediaType !== "image/jpeg" && i.mediaType !== "image/png" || typeof i.base64 !== "string") {
      return { ok: false, error: "bad image" };
    }
    if (i.base64.length > LIMITS.imageBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(i.base64)) return { ok: false, error: "bad image" };
    const magic = i.mediaType === "image/jpeg" ? "/9j/" : "iVBORw0KGgo";
    if (!i.base64.startsWith(magic)) return { ok: false, error: "bad image" };
    image = { mediaType: i.mediaType, base64: i.base64 };
  }
  return {
    ok: true,
    request: {
      action: "scan",
      page,
      ...image ? { image } : {},
      research_consent: b.research_consent,
      today: b.today,
      ...b.channel === "whatsapp" ? { channel: "whatsapp" } : {},
      ...typeof b.install_id === "string" ? { install_id: b.install_id } : {}
    }
  };
}
function trustedToday(phoneToday, now) {
  const server = now.toISOString().slice(0, 10);
  const days = Math.abs(Date.parse(phoneToday) - Date.parse(server)) / 864e5;
  return days <= 1 ? phoneToday : server;
}

// packages/receipt/src/result.ts
function valuesFrom(fields) {
  const out = {};
  for (const [k, f] of Object.entries(fields)) if (f) out[k] = f.value;
  return out;
}
function formulaInputs(v) {
  if (v.amount_sent === void 0 || v.exchange_rate === void 0) return null;
  const fee = v.fee ?? 0;
  const transferTax = v.tax ?? 0;
  const sent = totalPaidBy({
    A: v.amount_sent,
    F: fee,
    X: transferTax,
    P: v.total_paid,
    Q: v.exchange_rate,
    V: v.amount_received,
    R: v.pickup_charge
  });
  return { sent, fee, transferTax, quotedRate: v.exchange_rate, pickupCharge: v.pickup_charge ?? 0 };
}
function receiptCost(v, midRate2) {
  const inputs = formulaInputs(v);
  return inputs && midRate2 > 0 ? computeTransferCost({ ...inputs, midRate: midRate2 }) : null;
}
function taxCheck(v, midRate2) {
  const found = v.tax ?? null;
  const none = (status2) => ({ status: status2, expected: null, found, bankEquivalent: null });
  if (!v.funding_method) return none("unknown_funding");
  if (!TAXED_FUNDING.has(v.funding_method)) return none("not_taxed");
  if (v.transfer_date && v.transfer_date < REMITTANCE_TAX_FROM) return none("before_tax");
  if (v.amount_sent === void 0) return none("not_found");
  if (v.amount_sent <= REMITTANCE_TAX_SMALL) return none("small_transfer");
  const expected = remittanceTax(v.amount_sent, v.funding_method, v.transfer_date);
  const status = found === null ? "not_found" : Math.abs(found - expected) <= 0.01 ? "matches" : "differs";
  const bankEquivalent = midRate2 ? receiptCost({ ...v, tax: 0 }, midRate2) : null;
  return { status, expected, found, bankEquivalent };
}
var DAY_MS = 864e5;
function matchQuote(quotes, receipt) {
  const midday = Date.parse(`${receipt.transferDate}T12:00:00Z`);
  if (Number.isNaN(midday)) return null;
  const within = 12 * 36e5 + DAY_MS;
  const candidates = quotes.filter((q) => !q.is_promotional).filter((q) => !receipt.deliveryMethod || q.delivery_method === receipt.deliveryMethod).filter((q) => !receipt.fundingMethod || q.payment_method === receipt.fundingMethod).map((q) => ({ q, distance: Math.abs(Date.parse(q.captured_at) - midday) })).filter(({ distance }) => distance <= within).sort((a, b) => a.distance - b.distance);
  return candidates[0]?.q ?? null;
}
function advertisedGap(v, quote, midRate2) {
  const inputs = formulaInputs(v);
  if (!inputs || !v.send_currency) return null;
  const M = midRate2 ?? quote.mid_market_rate;
  if (!(M > 0)) return null;
  const atReceipt = computeTransferCost({ ...inputs, midRate: M });
  const atAdvertised = computeTransferCost({ ...inputs, quotedRate: quote.offered_rate, midRate: M });
  return {
    advertisedRate: quote.offered_rate,
    receiptRate: inputs.quotedRate,
    gapAmount: Math.round((atReceipt.markupCost - atAdvertised.markupCost) * 100) / 100,
    gapCurrency: v.send_currency
  };
}
function bestOption(v, candidates, midRate2, receiptProviderId) {
  const inputs = formulaInputs(v);
  if (!inputs || !v.send_currency || v.amount_sent === void 0) return { best: null, reason: "missing_values" };
  if (!(midRate2 && midRate2 > 0)) return { best: null, reason: "no_mid" };
  const yours = computeTransferCost({ ...inputs, midRate: midRate2 });
  const fair = (funding) => (q2) => !q2.is_promotional && (!v.delivery_method || q2.delivery_method === v.delivery_method) && (!funding || q2.payment_method === funding);
  const pick = (funding) => {
    const near = v.transfer_date ? matchingDay(candidates.thatDay.filter(fair(funding)), v.transfer_date) : [];
    return { nearDay: near, pool: near.length ? near : candidates.latest.filter(fair(funding)) };
  };
  let { nearDay, pool } = pick(v.funding_method);
  let paidFrom = null;
  if (!pool.length && (v.funding_method === "debit_card" || v.funding_method === "credit_card")) {
    ;
    ({ nearDay, pool } = pick("bank_account"));
    paidFrom = pool.length ? "bank_account" : null;
  }
  if (!pool.length) return { best: null, reason: "no_prices" };
  const byProvider = /* @__PURE__ */ new Map();
  const target = v.transfer_date ? Date.parse(`${v.transfer_date}T12:00:00Z`) : Date.now();
  for (const q2 of pool) {
    const held = byProvider.get(q2.provider_id);
    const closer = (x) => Math.abs(Date.parse(x.captured_at) - (nearDay.length ? target : Date.now()));
    if (!held || closer(q2) < closer(held)) byProvider.set(q2.provider_id, q2);
  }
  const options = [...byProvider.values()].map((q2) => {
    const cost2 = computeTransferCost({
      sent: v.amount_sent + q2.fee + inputs.transferTax,
      fee: q2.fee,
      transferTax: inputs.transferTax,
      quotedRate: q2.offered_rate,
      midRate: midRate2,
      pickupCharge: q2.pickup_charge
    });
    return { q: q2, cost: cost2 };
  });
  options.sort((a, b) => a.cost.totalCost - b.cost.totalCost);
  const { q, cost } = options[0];
  return {
    best: {
      when: nearDay.length ? "that_day" : "today",
      provider_id: q.provider_id,
      provider_name: q.provider_name,
      captured_at: q.captured_at,
      checked_amount: q.send_amount,
      estimated: q.send_amount !== v.amount_sent,
      fee: q.fee,
      offered_rate: q.offered_rate,
      received: cost.amountReceived,
      total_cost: Math.round(cost.totalCost * 100) / 100,
      your_total_cost: Math.round(yours.totalCost * 100) / 100,
      could_keep: Math.round((yours.totalCost - cost.totalCost) * 100) / 100,
      currency: v.send_currency,
      same_provider: receiptProviderId !== null && q.provider_id === receiptProviderId,
      paid_from: paidFrom,
      providers_compared: [...new Set(options.map((o) => o.q.provider_name))].sort()
    },
    reason: null
  };
}
function matchingDay(quotes, transferDate) {
  const midday = Date.parse(`${transferDate}T12:00:00Z`);
  if (Number.isNaN(midday)) return [];
  return quotes.filter((q) => Math.abs(Date.parse(q.captured_at) - midday) <= 12 * 36e5 + DAY_MS);
}

// packages/receipt/src/disclosures.ts
var DISCLOSURE_ITEMS = [
  "transfer_amount",
  "fees",
  "taxes",
  "total",
  "exchange_rate",
  "amount_received",
  "date_available",
  "recipient",
  "error_rights",
  "cancellation",
  "provider_contact",
  "cfpb_contact"
];
var TEXT_SIGNS = {
  date_available: /\b(date available|available (on|for pick ?up|by)|funds? (will be )?available|availability)\b/i,
  // The name itself is hidden by redaction; the label stays.
  recipient: /\b(recipient|receiver|beneficiary|payee|pay to)\b|^to\s*:/im,
  error_rights: /\b(right to dispute|dispute (an )?errors?|error resolution|if you think there (is|was|has been) an error)\b/i,
  cancellation: /\b(cancel(l?ation)?|full refund)\b/i,
  // Not "contact us" alone: the error-rights notice says that too.
  provider_contact: /\b(questions or complaints|customer (service|care|support)|call us|visit us|www\.|https?:\/\/)/i,
  cfpb_contact: /\b(consumer financial protection bureau|consumerfinance\.gov|cfpb)\b/i
};
function checkDisclosures(page, values) {
  const text = page.lines.map(lineText).join("\n");
  const taxed = values.funding_method ? TAXED_FUNDING.has(values.funding_method) : false;
  const byValue = {
    transfer_amount: values.amount_sent !== void 0,
    fees: values.fee !== void 0,
    total: values.total_paid !== void 0,
    exchange_rate: values.exchange_rate !== void 0,
    amount_received: values.amount_received !== void 0
  };
  if (taxed) byValue.taxes = values.tax !== void 0;
  return DISCLOSURE_ITEMS.filter((item) => item !== "taxes" || taxed).map((item) => ({
    item,
    found: item in byValue ? byValue[item] : TEXT_SIGNS[item].test(text)
  }));
}
function missingDisclosures(page, values) {
  return checkDisclosures(page, values).filter((d) => !d.found).map((d) => d.item);
}

// mobile/src/lib/routes.ts
var LIGHT = [500, 2e3];
var ROUTES = [
  {
    id: "us-in",
    country: "India",
    sendCurrency: "USD",
    receiveCurrency: "INR",
    deliveryMethods: ["bank_deposit", "cash_pickup"]
  },
  {
    id: "us-mx",
    country: "Mexico",
    sendCurrency: "USD",
    receiveCurrency: "MXN",
    deliveryMethods: ["bank_deposit", "cash_pickup"]
  },
  {
    id: "us-ph",
    country: "Philippines",
    sendCurrency: "USD",
    receiveCurrency: "PHP",
    deliveryMethods: ["bank_deposit", "cash_pickup"]
  },
  {
    id: "us-vn",
    country: "Vietnam",
    sendCurrency: "USD",
    receiveCurrency: "VND",
    deliveryMethods: ["bank_deposit", "cash_pickup"]
  },
  // Tier 2 (D158, 2026-10-11): every other country Wise or Instarem prices from the US. Bank
  // deposit only, which is all either quotes; other providers are added by hand on a few routes.
  { id: "us-cn", country: "China", sendCurrency: "USD", receiveCurrency: "CNY", deliveryMethods: ["bank_deposit"] },
  { id: "us-gt", country: "Guatemala", sendCurrency: "USD", receiveCurrency: "GTQ", deliveryMethods: ["bank_deposit"] },
  { id: "us-hn", country: "Honduras", sendCurrency: "USD", receiveCurrency: "HNL", deliveryMethods: ["bank_deposit"] },
  { id: "us-do", country: "Dominican Republic", sendCurrency: "USD", receiveCurrency: "DOP", deliveryMethods: ["bank_deposit"] },
  { id: "us-et", country: "Ethiopia", sendCurrency: "USD", receiveCurrency: "ETB", deliveryMethods: ["bank_deposit"] },
  { id: "us-ke", country: "Kenya", sendCurrency: "USD", receiveCurrency: "KES", deliveryMethods: ["bank_deposit"] },
  { id: "us-ng", country: "Nigeria", sendCurrency: "USD", receiveCurrency: "NGN", deliveryMethods: ["bank_deposit"] },
  { id: "us-pk", country: "Pakistan", sendCurrency: "USD", receiveCurrency: "PKR", deliveryMethods: ["bank_deposit"] },
  { id: "us-bd", country: "Bangladesh", sendCurrency: "USD", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"] },
  { id: "us-kr", country: "South Korea", sendCurrency: "USD", receiveCurrency: "KRW", deliveryMethods: ["bank_deposit"] },
  { id: "us-ua", country: "Ukraine", sendCurrency: "USD", receiveCurrency: "UAH", deliveryMethods: ["bank_deposit"] },
  { id: "us-co", country: "Colombia", sendCurrency: "USD", receiveCurrency: "COP", deliveryMethods: ["bank_deposit"] },
  { id: "us-pe", country: "Peru", sendCurrency: "USD", receiveCurrency: "PEN", deliveryMethods: ["bank_deposit"] },
  { id: "us-ni", country: "Nicaragua", sendCurrency: "USD", receiveCurrency: "NIO", deliveryMethods: ["bank_deposit"] },
  { id: "us-jm", country: "Jamaica", sendCurrency: "USD", receiveCurrency: "JMD", deliveryMethods: ["bank_deposit"] },
  { id: "us-ht", country: "Haiti", sendCurrency: "USD", receiveCurrency: "HTG", deliveryMethods: ["bank_deposit"] },
  { id: "us-br", country: "Brazil", sendCurrency: "USD", receiveCurrency: "BRL", deliveryMethods: ["bank_deposit"] },
  { id: "us-gh", country: "Ghana", sendCurrency: "USD", receiveCurrency: "GHS", deliveryMethods: ["bank_deposit"] },
  { id: "us-np", country: "Nepal", sendCurrency: "USD", receiveCurrency: "NPR", deliveryMethods: ["bank_deposit"] },
  { id: "us-lk", country: "Sri Lanka", sendCurrency: "USD", receiveCurrency: "LKR", deliveryMethods: ["bank_deposit"] },
  { id: "us-eg", country: "Egypt", sendCurrency: "USD", receiveCurrency: "EGP", deliveryMethods: ["bank_deposit"] },
  { id: "us-ug", country: "Uganda", sendCurrency: "USD", receiveCurrency: "UGX", deliveryMethods: ["bank_deposit"] },
  // Tier 3 (D315, 2026-12-29): the other countries Wise prices from the US, then the most used
  // routes from other sending countries. Bank deposit only.
  { id: "us-ca", country: "Canada", sendCurrency: "USD", receiveCurrency: "CAD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-gb", country: "United Kingdom", sendCurrency: "USD", receiveCurrency: "GBP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-au", country: "Australia", sendCurrency: "USD", receiveCurrency: "AUD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-nz", country: "New Zealand", sendCurrency: "USD", receiveCurrency: "NZD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-de", country: "Germany", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-fr", country: "France", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-es", country: "Spain", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-it", country: "Italy", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-pt", country: "Portugal", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ie", country: "Ireland", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-nl", country: "Netherlands", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-gr", country: "Greece", sendCurrency: "USD", receiveCurrency: "EUR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-pl", country: "Poland", sendCurrency: "USD", receiveCurrency: "PLN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ro", country: "Romania", sendCurrency: "USD", receiveCurrency: "RON", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-cz", country: "Czechia", sendCurrency: "USD", receiveCurrency: "CZK", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-hu", country: "Hungary", sendCurrency: "USD", receiveCurrency: "HUF", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-rs", country: "Serbia", sendCurrency: "USD", receiveCurrency: "RSD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-al", country: "Albania", sendCurrency: "USD", receiveCurrency: "ALL", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ch", country: "Switzerland", sendCurrency: "USD", receiveCurrency: "CHF", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-se", country: "Sweden", sendCurrency: "USD", receiveCurrency: "SEK", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-no", country: "Norway", sendCurrency: "USD", receiveCurrency: "NOK", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-dk", country: "Denmark", sendCurrency: "USD", receiveCurrency: "DKK", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-tr", country: "Turkey", sendCurrency: "USD", receiveCurrency: "TRY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ge", country: "Georgia", sendCurrency: "USD", receiveCurrency: "GEL", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-il", country: "Israel", sendCurrency: "USD", receiveCurrency: "ILS", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ae", country: "United Arab Emirates", sendCurrency: "USD", receiveCurrency: "AED", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-jp", country: "Japan", sendCurrency: "USD", receiveCurrency: "JPY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-sg", country: "Singapore", sendCurrency: "USD", receiveCurrency: "SGD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-hk", country: "Hong Kong", sendCurrency: "USD", receiveCurrency: "HKD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-my", country: "Malaysia", sendCurrency: "USD", receiveCurrency: "MYR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-th", country: "Thailand", sendCurrency: "USD", receiveCurrency: "THB", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-id", country: "Indonesia", sendCurrency: "USD", receiveCurrency: "IDR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-fj", country: "Fiji", sendCurrency: "USD", receiveCurrency: "FJD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ma", country: "Morocco", sendCurrency: "USD", receiveCurrency: "MAD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-tn", country: "Tunisia", sendCurrency: "USD", receiveCurrency: "TND", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-za", country: "South Africa", sendCurrency: "USD", receiveCurrency: "ZAR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-tz", country: "Tanzania", sendCurrency: "USD", receiveCurrency: "TZS", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-rw", country: "Rwanda", sendCurrency: "USD", receiveCurrency: "RWF", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-zm", country: "Zambia", sendCurrency: "USD", receiveCurrency: "ZMW", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-cr", country: "Costa Rica", sendCurrency: "USD", receiveCurrency: "CRC", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-ar", country: "Argentina", sendCurrency: "USD", receiveCurrency: "ARS", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-cl", country: "Chile", sendCurrency: "USD", receiveCurrency: "CLP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-uy", country: "Uruguay", sendCurrency: "USD", receiveCurrency: "UYU", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-py", country: "Paraguay", sendCurrency: "USD", receiveCurrency: "PYG", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "us-bo", country: "Bolivia", sendCurrency: "USD", receiveCurrency: "BOB", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Canada.
  { id: "ca-in", country: "India", sendCurrency: "CAD", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-ph", country: "Philippines", sendCurrency: "CAD", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-pk", country: "Pakistan", sendCurrency: "CAD", receiveCurrency: "PKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-bd", country: "Bangladesh", sendCurrency: "CAD", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-cn", country: "China", sendCurrency: "CAD", receiveCurrency: "CNY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-vn", country: "Vietnam", sendCurrency: "CAD", receiveCurrency: "VND", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-lk", country: "Sri Lanka", sendCurrency: "CAD", receiveCurrency: "LKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-np", country: "Nepal", sendCurrency: "CAD", receiveCurrency: "NPR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-ng", country: "Nigeria", sendCurrency: "CAD", receiveCurrency: "NGN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-ke", country: "Kenya", sendCurrency: "CAD", receiveCurrency: "KES", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-jm", country: "Jamaica", sendCurrency: "CAD", receiveCurrency: "JMD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-mx", country: "Mexico", sendCurrency: "CAD", receiveCurrency: "MXN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "ca-co", country: "Colombia", sendCurrency: "CAD", receiveCurrency: "COP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From United Kingdom.
  { id: "gb-in", country: "India", sendCurrency: "GBP", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-pk", country: "Pakistan", sendCurrency: "GBP", receiveCurrency: "PKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-ng", country: "Nigeria", sendCurrency: "GBP", receiveCurrency: "NGN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-bd", country: "Bangladesh", sendCurrency: "GBP", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-gh", country: "Ghana", sendCurrency: "GBP", receiveCurrency: "GHS", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-ke", country: "Kenya", sendCurrency: "GBP", receiveCurrency: "KES", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-ug", country: "Uganda", sendCurrency: "GBP", receiveCurrency: "UGX", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-za", country: "South Africa", sendCurrency: "GBP", receiveCurrency: "ZAR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-ph", country: "Philippines", sendCurrency: "GBP", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-lk", country: "Sri Lanka", sendCurrency: "GBP", receiveCurrency: "LKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-np", country: "Nepal", sendCurrency: "GBP", receiveCurrency: "NPR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-pl", country: "Poland", sendCurrency: "GBP", receiveCurrency: "PLN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "gb-ro", country: "Romania", sendCurrency: "GBP", receiveCurrency: "RON", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Australia.
  { id: "au-in", country: "India", sendCurrency: "AUD", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-ph", country: "Philippines", sendCurrency: "AUD", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-vn", country: "Vietnam", sendCurrency: "AUD", receiveCurrency: "VND", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-cn", country: "China", sendCurrency: "AUD", receiveCurrency: "CNY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-np", country: "Nepal", sendCurrency: "AUD", receiveCurrency: "NPR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-lk", country: "Sri Lanka", sendCurrency: "AUD", receiveCurrency: "LKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-pk", country: "Pakistan", sendCurrency: "AUD", receiveCurrency: "PKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-bd", country: "Bangladesh", sendCurrency: "AUD", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "au-id", country: "Indonesia", sendCurrency: "AUD", receiveCurrency: "IDR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Germany.
  { id: "de-tr", country: "Turkey", sendCurrency: "EUR", receiveCurrency: "TRY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-pl", country: "Poland", sendCurrency: "EUR", receiveCurrency: "PLN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-ro", country: "Romania", sendCurrency: "EUR", receiveCurrency: "RON", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-ua", country: "Ukraine", sendCurrency: "EUR", receiveCurrency: "UAH", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-in", country: "India", sendCurrency: "EUR", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-vn", country: "Vietnam", sendCurrency: "EUR", receiveCurrency: "VND", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-ng", country: "Nigeria", sendCurrency: "EUR", receiveCurrency: "NGN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "de-gh", country: "Ghana", sendCurrency: "EUR", receiveCurrency: "GHS", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Spain.
  { id: "es-co", country: "Colombia", sendCurrency: "EUR", receiveCurrency: "COP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "es-pe", country: "Peru", sendCurrency: "EUR", receiveCurrency: "PEN", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "es-do", country: "Dominican Republic", sendCurrency: "EUR", receiveCurrency: "DOP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "es-br", country: "Brazil", sendCurrency: "EUR", receiveCurrency: "BRL", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "es-pk", country: "Pakistan", sendCurrency: "EUR", receiveCurrency: "PKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Italy.
  { id: "it-bd", country: "Bangladesh", sendCurrency: "EUR", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "it-ph", country: "Philippines", sendCurrency: "EUR", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "it-lk", country: "Sri Lanka", sendCurrency: "EUR", receiveCurrency: "LKR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "it-eg", country: "Egypt", sendCurrency: "EUR", receiveCurrency: "EGP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From France.
  { id: "fr-ma", country: "Morocco", sendCurrency: "EUR", receiveCurrency: "MAD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Singapore.
  { id: "sg-in", country: "India", sendCurrency: "SGD", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-ph", country: "Philippines", sendCurrency: "SGD", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-id", country: "Indonesia", sendCurrency: "SGD", receiveCurrency: "IDR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-my", country: "Malaysia", sendCurrency: "SGD", receiveCurrency: "MYR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-bd", country: "Bangladesh", sendCurrency: "SGD", receiveCurrency: "BDT", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-cn", country: "China", sendCurrency: "SGD", receiveCurrency: "CNY", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "sg-vn", country: "Vietnam", sendCurrency: "SGD", receiveCurrency: "VND", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From New Zealand.
  { id: "nz-in", country: "India", sendCurrency: "NZD", receiveCurrency: "INR", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "nz-ph", country: "Philippines", sendCurrency: "NZD", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  { id: "nz-fj", country: "Fiji", sendCurrency: "NZD", receiveCurrency: "FJD", deliveryMethods: ["bank_deposit"], amounts: LIGHT },
  // From Hong Kong.
  { id: "hk-ph", country: "Philippines", sendCurrency: "HKD", receiveCurrency: "PHP", deliveryMethods: ["bank_deposit"], amounts: LIGHT }
];
function routeForCurrencies(send, receive) {
  const found = ROUTES.filter((r) => r.sendCurrency === send && r.receiveCurrency === receive);
  return found.length === 1 ? found[0] : void 0;
}
var AMOUNTS = [100, 200, 500, 1e3, 2e3];
function checkedAmountFor(amount, route) {
  const amounts = route?.amounts ?? AMOUNTS;
  const below = amounts.filter((a) => a <= amount);
  return below.length ? below[below.length - 1] : amounts[0];
}

// supabase/functions/scan-receipt/index.ts
var DEFAULT_CAP = 2e3;
var DEFAULT_DAILY_CAP = 200;
var SCANS_PER_HOUR = 30;
var FOLLOWUPS_PER_HOUR = 200;
var SCANS_PER_DAY_PER_PHONE = 10;
var SCANS_PER_DAY_PER_ACCOUNT = 10;
var SCANS_PER_DAY_PER_ADDRESS = 100;
var DAY_SECONDS = 86400;
var KEEP_DAYS = 30;
var RESEARCH_MONTHS = 24;
var BUCKET = "receipt-images";
var IMAGES_PER_DAY_PER_ADDRESS = 10;
var IMAGES_PER_DAY = 50;
var STORED_IMAGE_BASE64 = 2e6;
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "not JSON" }, 400);
  }
  const parsed = parseRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const db = service();
  if (!fromWorker(req)) {
    const [bucket, max] = parsed.request.action === "scan" ? ["scan", SCANS_PER_HOUR] : ["scan_followup", FOLLOWUPS_PER_HOUR];
    const { data: allowed, error: limitError } = await db.rpc("take_hit_for_ip", {
      p_bucket: bucket,
      p_ip: clientIp(req),
      p_max: max,
      p_window_seconds: 3600
    });
    if (limitError || allowed !== true) return json({ error: "too many requests", retry: "hour" }, 429);
    if (parsed.request.action === "scan" && !await underDailyLimits(db, req, parsed.request.install_id)) {
      return json({ error: "too many requests", retry: "tomorrow" }, 429);
    }
  }
  try {
    if (parsed.request.action === "forget") {
      await forget(db, parsed.request.id);
      return json({ ok: true });
    }
    if (parsed.request.action === "confirm") {
      const confirmed = await confirm(db, parsed.request);
      return "error" in confirmed ? json(confirmed, confirmed.status) : json(confirmed);
    }
    if (parsed.request.channel === "whatsapp" && !fromWorker(req)) return json({ error: "forbidden" }, 403);
    return json(await scan(db, parsed.request, clientIp(req)));
  } catch (e) {
    console.error("scan-receipt: failed", e instanceof Error ? e.name : "unknown");
    return json({ error: "failed" }, 500);
  }
});
async function scan(db, request, ip) {
  await forgetExpired(db);
  const leftovers = detectPii(request.page);
  const page = leftovers.length ? redactPage(request.page, leftovers) : request.page;
  const image = leftovers.length ? void 0 : request.image;
  const today = trustedToday(request.today, /* @__PURE__ */ new Date());
  const whatsapp = request.channel === "whatsapp";
  const redaction = whatsapp ? "server" : leftovers.length ? "device_rechecked" : "device";
  const key = Deno.env.get("GROQ_API_KEY");
  const cap = Number(Deno.env.get("RECEIPT_MODEL_MONTHLY_CAP") ?? DEFAULT_CAP);
  const dailyCap = Number(Deno.env.get("RECEIPT_MODEL_DAILY_CAP") ?? DEFAULT_DAILY_CAP);
  const model = key ? { client: capped(groqClient(key), db, cap, dailyCap), model: Deno.env.get("RECEIPT_MODEL") || void 0, reasoning: reasoningFrom(Deno.env.get("RECEIPT_REASONING")) } : null;
  const result = await readReceipt({ page, image, today, model, midRate });
  const fields = result.fields;
  const send = fields.send_currency?.value;
  const receive = fields.receive_currency?.value;
  const routeId = routeForCurrencies(send, receive)?.id ?? null;
  const id = crypto.randomUUID();
  const expiresAt = expiry(request.research_consent, /* @__PURE__ */ new Date()).toISOString();
  let imagePath = null;
  if (request.research_consent && image && await roomForImage(db, ip, image.base64.length)) {
    const path = `${id}.${image.mediaType === "image/png" ? "png" : "jpg"}`;
    const bytes = Uint8Array.from(atob(image.base64), (c) => c.charCodeAt(0));
    const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: image.mediaType });
    if (!error) imagePath = path;
  }
  const disclosures = missingDisclosures(page, valuesFrom(fields));
  const { error: receiptError } = await db.from("receipts").insert({
    disclosures_missing: disclosures,
    id,
    channel: whatsapp ? "whatsapp" : "app",
    provider_id: result.providerId,
    provider_name: result.providerId ? null : fields.provider?.value ?? null,
    route_id: routeId,
    redaction_status: redaction,
    research_consent: request.research_consent,
    image_retained: imagePath !== null,
    image_path: imagePath,
    expires_at: expiresAt
  });
  if (receiptError) throw new Error("receipt insert failed");
  const rows = fieldRows(id, fields);
  if (rows.length) {
    const { error } = await db.from("receipt_fields").insert(rows);
    if (error) throw new Error("fields insert failed");
  }
  return {
    id,
    expires_at: expiresAt,
    template_id: result.templateId,
    provider_id: result.providerId,
    route_id: routeId,
    fields,
    checks: result.validation.checks,
    suspect: result.validation.suspect,
    missing: result.validation.missing,
    to_confirm: result.validation.toConfirm,
    model: { asked: result.askedModel, error: result.modelError },
    redaction,
    disclosures_missing: disclosures
  };
}
async function confirm(db, request) {
  const { data: receipt } = await db.from("receipts").select("id, expires_at, disclosures_missing").eq("id", request.id).maybeSingle();
  if (!receipt || receipt.expires_at && Date.parse(receipt.expires_at) <= Date.now()) return { error: "not found", status: 404 };
  const today = trustedToday(request.today, /* @__PURE__ */ new Date());
  const { data: rows } = await db.from("receipt_fields").select("*").eq("receipt_id", request.id);
  let fields = {};
  for (const r of rows ?? []) {
    const v2 = deserializeValue(r.field_name, r.value, today);
    if (v2.ok) {
      fields[r.field_name] = {
        value: v2.value,
        path: r.extraction_path,
        confidence: Number(r.confidence),
        validated: r.validated
      };
    }
  }
  for (const [name, value] of Object.entries(request.corrections)) {
    const applied = applyCorrection(fields, name, value, today);
    if (!applied.ok) return { error: applied.error, status: 400 };
    fields = applied.fields;
  }
  const v = valuesFrom(fields);
  const mid = v.send_currency && v.receive_currency ? await fetchMid(v.send_currency, v.receive_currency, v.transfer_date) : null;
  const validation = validateReceipt(fields, { midRate: mid?.rate });
  fields = validation.fields;
  const providerId = templateFor(v.provider).providerId;
  const routeId = routeForCurrencies(v.send_currency, v.receive_currency)?.id ?? null;
  const comparison = await compare(db, v, providerId, routeId, mid?.rate ?? null);
  const best = await cheapest(db, v, providerId, routeId, mid?.rate ?? null);
  const tax = taxCheck(v, mid?.rate ?? null);
  const cost = mid ? receiptCost(v, mid.rate) : null;
  await db.from("receipt_fields").delete().eq("receipt_id", request.id);
  const { error } = await db.from("receipt_fields").insert(fieldRows(request.id, fields));
  if (error) throw new Error("fields insert failed");
  await db.from("receipts").update({ provider_id: providerId, provider_name: providerId ? null : v.provider ?? null, route_id: routeId }).eq("id", request.id);
  await db.from("receipt_comparisons").upsert({
    receipt_id: request.id,
    matched_quote_id: comparison.quote?.id ?? null,
    advertised_rate: comparison.gap?.advertisedRate ?? null,
    receipt_rate: v.exchange_rate ?? null,
    gap_amount: comparison.gap?.gapAmount ?? null,
    gap_currency: comparison.gap?.gapCurrency ?? null,
    tax_expected: tax.expected,
    tax_found: tax.found,
    // For the observatory (D96): the receipt's cost at the day's mid-market rate.
    total_cost_pct: cost ? Math.round(cost.totalCostPct * 100) / 100 : null,
    markup_pct: cost ? Math.round(cost.markupPct * 100) / 100 : null
  });
  return {
    id: request.id,
    fields,
    checks: validation.checks,
    suspect: validation.suspect,
    missing: validation.missing,
    to_confirm: validation.toConfirm,
    provider_id: providerId,
    route_id: routeId,
    mid,
    comparison,
    best,
    disclosures_missing: receipt.disclosures_missing ?? []
  };
}
async function cheapest(db, v, providerId, routeId, midRate2) {
  if (!routeId) return { best: null, reason: "no_route" };
  if (v.amount_sent === void 0) return { best: null, reason: "missing_values" };
  const amount = checkedAmountFor(v.amount_sent, ROUTES.find((r) => r.id === routeId));
  const columns = "id, provider_id, route_id, send_amount, delivery_method, payment_method, fee, offered_rate, mid_market_rate, pickup_charge, is_promotional, captured_at";
  let thatDay = [];
  if (v.transfer_date) {
    const day = Date.parse(`${v.transfer_date}T00:00:00Z`);
    const { data } = await db.from("quotes").select(`${columns}, providers(name)`).eq("route_id", routeId).eq("send_amount", amount).eq("validation_status", "published").gte("captured_at", new Date(day - 864e5).toISOString()).lte("captured_at", new Date(day + 2 * 864e5).toISOString()).limit(1e3);
    thatDay = (data ?? []).map(({ providers, ...q }) => {
      const name = Array.isArray(providers) ? providers[0]?.name : providers?.name;
      return numericQuote({ ...q, provider_name: name ?? q.provider_id });
    });
  }
  const { data: latestRows } = await db.from("latest_quotes").select(`${columns}, provider_name, is_stale`).eq("route_id", routeId).eq("send_amount", amount);
  const latest = (latestRows ?? []).filter((q) => !q.is_stale).map(({ is_stale: _, ...q }) => numericQuote(q));
  return bestOption(v, { thatDay, latest }, midRate2, providerId);
}
function numericQuote(q) {
  return {
    ...q,
    send_amount: Number(q.send_amount),
    fee: Number(q.fee),
    offered_rate: Number(q.offered_rate),
    mid_market_rate: Number(q.mid_market_rate),
    pickup_charge: Number(q.pickup_charge)
  };
}
async function compare(db, v, providerId, routeId, midRate2) {
  if (!providerId) return { quote: null, gap: null, reason: "not_tracked" };
  if (!routeId) return { quote: null, gap: null, reason: "no_route" };
  if (!v.transfer_date || v.amount_sent === void 0 || v.exchange_rate === void 0) {
    return { quote: null, gap: null, reason: "missing_values" };
  }
  const day = Date.parse(`${v.transfer_date}T00:00:00Z`);
  const { data } = await db.from("quotes").select("id, provider_id, route_id, send_amount, delivery_method, payment_method, fee, offered_rate, mid_market_rate, pickup_charge, is_promotional, captured_at").eq("provider_id", providerId).eq("route_id", routeId).eq("send_amount", checkedAmountFor(v.amount_sent, ROUTES.find((r) => r.id === routeId))).eq("validation_status", "published").gte("captured_at", new Date(day - 864e5).toISOString()).lte("captured_at", new Date(day + 2 * 864e5).toISOString());
  const candidates = (data ?? []).map((q) => ({
    ...q,
    send_amount: Number(q.send_amount),
    fee: Number(q.fee),
    offered_rate: Number(q.offered_rate),
    mid_market_rate: Number(q.mid_market_rate),
    pickup_charge: Number(q.pickup_charge)
  }));
  const quote = matchQuote(candidates, {
    transferDate: v.transfer_date,
    deliveryMethod: v.delivery_method,
    fundingMethod: v.funding_method
  });
  if (!quote) return { quote: null, gap: null, reason: "no_quote" };
  const { id, provider_id, captured_at, offered_rate, send_amount, delivery_method, payment_method } = quote;
  return {
    quote: { id, provider_id, captured_at, offered_rate, send_amount, delivery_method, payment_method },
    gap: advertisedGap(v, quote, midRate2),
    reason: null
  };
}
function fieldRows(id, fields) {
  return Object.entries(fields).map(([name, f]) => ({
    receipt_id: id,
    field_name: name,
    value: serializeValue(f.value),
    extraction_path: f.path,
    confidence: Math.round(f.confidence * 1e3) / 1e3,
    validated: f.validated
  }));
}
function expiry(researchConsent, now) {
  const end = new Date(now);
  if (researchConsent) end.setUTCMonth(end.getUTCMonth() + RESEARCH_MONTHS);
  else end.setTime(end.getTime() + KEEP_DAYS * 864e5);
  return end;
}
async function forgetExpired(db) {
  const { data } = await db.rpc("expired_receipt_images", { p_limit: 100 });
  for (const r of data ?? []) {
    const { error } = await db.storage.from(BUCKET).remove([r.image_path]);
    if (!error) await db.from("receipts").delete().eq("id", r.id);
  }
  await db.rpc("forget_expired_receipts");
}
async function forget(db, id) {
  const { data } = await db.from("receipts").select("image_path").eq("id", id).maybeSingle();
  if (data?.image_path) await db.storage.from(BUCKET).remove([data.image_path]);
  await db.from("receipts").delete().eq("id", id);
}
function capped(client, db, cap, dailyCap) {
  return {
    complete: async (request) => {
      const { data, error } = await db.rpc("take_receipt_model_call", { p_cap: cap, p_daily_cap: dailyCap });
      if (error || data !== true) throw new ModelError("today’s or this month’s model calls are used up", "over_cap");
      return client.complete(request);
    }
  };
}
async function underDailyLimits(db, req, installId) {
  const userId = await signedInUser(db, req);
  const checks = [
    ["scan_day_phone", installId, SCANS_PER_DAY_PER_PHONE],
    ["scan_day_account", userId, SCANS_PER_DAY_PER_ACCOUNT],
    ["scan_day_address", clientIp(req), SCANS_PER_DAY_PER_ADDRESS]
  ];
  for (const [bucket, key, max] of checks) {
    if (!key) continue;
    const { data, error } = await db.rpc("count_hit", { p_bucket: bucket, p_key: key, p_window_seconds: DAY_SECONDS });
    if (error || typeof data !== "number" || data > max) return false;
  }
  return true;
}
async function roomForImage(db, ip, base64Length) {
  if (base64Length > STORED_IMAGE_BASE64) return false;
  const checks = [
    ["scan_image_address", ip ?? "unknown", IMAGES_PER_DAY_PER_ADDRESS],
    ["scan_image_all", "all", IMAGES_PER_DAY]
  ];
  for (const [bucket, key, max] of checks) {
    const { data, error } = await db.rpc("count_hit", { p_bucket: bucket, p_key: key, p_window_seconds: DAY_SECONDS });
    if (error || typeof data !== "number" || data > max) return false;
  }
  return true;
}
async function signedInUser(db, req) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token.startsWith("eyJ")) return null;
  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user?.id ?? null;
}
function fromWorker(req) {
  const secret = Deno.env.get("RECEIPT_INTAKE_SECRET");
  const given = req.headers.get("x-intake-secret") ?? "";
  if (!secret || given.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}
async function fetchMid(base, quote, date) {
  try {
    const params = new URLSearchParams({ base, quotes: quote, ...date ? { date } : {} });
    const res = await fetch(`https://api.frankfurter.dev/v2/rates?${params}`);
    if (!res.ok) return null;
    const rows = await res.json();
    const row = Array.isArray(rows) ? rows.find((r) => r.quote === quote) : void 0;
    return row && row.rate > 0 ? { rate: row.rate, date: row.date, source: "Frankfurter" } : null;
  } catch {
    return null;
  }
}
async function midRate(base, quote, date) {
  return (await fetchMid(base, quote, date))?.rate ?? null;
}
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}
function service() {
  return createClient(Deno.env.get("SUPABASE_URL"), secretKey(), {
    auth: { persistSession: false }
  });
}
export {
  expiry
};
