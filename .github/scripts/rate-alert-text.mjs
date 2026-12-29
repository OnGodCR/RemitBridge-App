/**
 * What a rate alert says (DECISIONS.md D113, D316): the country, the money and the sentence,
 * in the person's language. Apart from the sender, so it can be tested without sending.
 *
 * Country names, currencies and money come from the app's own files, so an alert reads like
 * the screen it was made on and a new route needs nothing here. Node runs those .ts files as
 * they are; the "Rate alerts" workflow checks out mobile/src/i18n and mobile/src/lib for it.
 */
import { es } from '../../mobile/src/i18n/es.ts';
import { hi } from '../../mobile/src/i18n/hi.ts';
import { tl } from '../../mobile/src/i18n/tl.ts';
import { vi } from '../../mobile/src/i18n/vi.ts';
import { countryName } from '../../mobile/src/lib/countries.ts';
import { money } from '../../mobile/src/lib/format.ts';
import { ROUTES } from '../../mobile/src/lib/routes.ts';

const NAMES = { es: es.countries, hi: hi.countries, tl: tl.countries, vi: vi.countries };
/** English wants "the" before a few names. */
const THE = new Set(['US', 'GB', 'AE', 'PH', 'DO', 'NL']);

const TEXT = {
  en: { title: (c) => `Rate alert: ${c}`, body: (p, r, s, t) => `${p} now gives ${r} for ${s}, above your ${t} target.` },
  es: { title: (c) => `Alerta de tipo de cambio: ${c}`, body: (p, r, s, t) => `${p} ahora da ${r} por ${s}, por encima de tu meta de ${t}.` },
  hi: { title: (c) => `रेट अलर्ट: ${c}`, body: (p, r, s, t) => `${p} अब ${s} पर ${r} दे रहा है, आपके ${t} के लक्ष्य से ज़्यादा।` },
  tl: { title: (c) => `Rate alert: ${c}`, body: (p, r, s, t) => `Nagbibigay na ang ${p} ng ${r} para sa ${s}, higit sa target mong ${t}.` },
  vi: { title: (c) => `Cảnh báo tỷ giá: ${c}`, body: (p, r, s, t) => `${p} hiện trả ${r} cho ${s}, cao hơn mục tiêu ${t} của bạn.` },
};

/** "the Philippines", in the alert's language; the English name if that language lacks it. */
export function country(routeId, lang) {
  const code = String(routeId).split('-')[1]?.toUpperCase() ?? '';
  const name = NAMES[lang]?.[code] ?? countryName(code);
  return lang === 'en' && THE.has(code) ? `the ${name}` : name;
}

// Money stays in US format in every language, as in the app.
const amount = (n, currency) => money(Number(n), currency).replace(/\.00$/, '');

/** The pieces of one row of due_rate_alerts(), as text. */
function parts(a) {
  const pays = ROUTES.find((r) => r.id === a.route_id)?.sendCurrency ?? 'USD';
  return {
    received: amount(a.best_received, a.receive_currency),
    sent: amount(a.send_amount, pays),
    target: amount(a.target_received, a.receive_currency),
  };
}

export function pushText(a) {
  const lang = TEXT[a.language] ? a.language : 'en';
  const { received, sent, target } = parts(a);
  return { title: TEXT[lang].title(country(a.route_id, lang)), body: TEXT[lang].body(a.provider_name, received, sent, target) };
}

/** The WhatsApp template's values, in the order its body uses them (docs/whatsapp-templates.md). */
export function whatsappText(a) {
  const language = a.language === 'hi' ? 'hi' : 'en';
  const { received, sent, target } = parts(a);
  return { language, params: [a.provider_name, received, sent, country(a.route_id, language), target] };
}
