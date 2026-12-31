import { SENDING } from '@/lib/countries';
import { FIRST_ROUTES, ROUTES, usualAmount } from '@/lib/routes';
import { supabase } from '@/lib/supabase';

/**
 * How every company stands, route by route, worked out from the same published prices Compare
 * ranks (`compare_quotes`): how often each one pays the most, and how far below the top price
 * it is on average. No score of our own making, nobody's opinion, and nobody pays to be here.
 *
 * $500 (or the sending currency's usual amount) by bank account into a bank account, because
 * every route is checked at that amount. First-transfer offers and prices over 48 hours old
 * are out.
 */
export function standingAmount(from: string): number {
  return usualAmount(SENDING.find((c) => c.code === from)?.currency ?? 'USD');
}

/** Sending countries with companies to rank. Most of the others have only Wise so far (D327). */
export const COMPANY_SENDERS = SENDING.filter((c) => FIRST_ROUTES.some((r) => r.id.startsWith(`${c.code.toLowerCase()}-`)));

export interface PriceRow {
  provider_id: string;
  provider_name: string;
  route_id: string;
  amount_received: number;
  receive_currency: string;
}

export interface RoutePlace {
  routeId: string;
  received: number;
  currency: string;
  /** 1 for the company that pays the most. Ties share a place. */
  place: number;
  of: number;
}

export interface Company {
  id: string;
  name: string;
  /** Routes where it pays the most, out of `routes.length`. */
  first: number;
  /** How far below the top price it is, on average, in percent. */
  behindPct: number;
  routes: RoutePlace[];
}

/** Only routes with at least two companies count: being first of one says nothing. */
export function rankCompanies(rows: PriceRow[]): Company[] {
  const byRoute = new Map<string, PriceRow[]>();
  for (const r of rows) byRoute.set(r.route_id, [...(byRoute.get(r.route_id) ?? []), r]);
  const companies = new Map<string, Company & { behind: number[] }>();
  for (const [routeId, list] of byRoute) {
    if (list.length < 2) continue;
    const top = Math.max(...list.map((r) => r.amount_received));
    for (const r of list) {
      const c = companies.get(r.provider_id) ?? { id: r.provider_id, name: r.provider_name, first: 0, behindPct: 0, routes: [], behind: [] };
      const place = 1 + list.filter((x) => x.amount_received > r.amount_received).length;
      c.routes.push({ routeId, received: r.amount_received, currency: r.receive_currency, place, of: list.length });
      c.behind.push(((top - r.amount_received) / top) * 100);
      if (place === 1) c.first += 1;
      companies.set(r.provider_id, c);
    }
  }
  return [...companies.values()]
    .map(({ behind, ...c }) => ({ ...c, behindPct: behind.reduce((a, b) => a + b, 0) / behind.length }))
    .sort((a, b) => b.first - a.first || a.behindPct - b.behindPct || a.name.localeCompare(b.name));
}

/** Everyone with a price from one sending country ("US"), or null when it didn't load. */
export async function fetchCompanies(from: string): Promise<Company[] | null> {
  if (!supabase) return null;
  const routes = ROUTES.filter((r) => r.id.startsWith(`${from.toLowerCase()}-`)).map((r) => r.id);
  const { data, error } = await supabase
    .from('compare_quotes')
    .select('provider_id, provider_name, route_id, amount_received, receive_currency')
    .in('route_id', routes)
    .eq('send_amount', standingAmount(from))
    .eq('delivery_method', 'bank_deposit')
    .eq('payment_method', 'bank_account')
    .eq('is_promotional', false)
    .eq('is_older', false);
  if (error) return null;
  return rankCompanies((data as PriceRow[]).map((r) => ({ ...r, amount_received: Number(r.amount_received) })));
}

/**
 * Where each sending country lists who may move money, so anyone can check a company for
 * themselves. Addresses read 2026-12-31. The euro countries share the EBA's register.
 */
const EBA = { name: 'EBA', url: 'https://www.eba.europa.eu/risk-and-data-analysis/data/registers/payment-institutions-register' };
export const REGISTERS: Record<string, { name: string; url: string }> = {
  US: { name: 'NMLS Consumer Access', url: 'https://www.nmlsconsumeraccess.org/' },
  CA: { name: 'FINTRAC', url: 'https://fintrac-canafe.canada.ca/msb-esm/reg-eng' },
  GB: { name: 'FCA', url: 'https://register.fca.org.uk/' },
  AU: { name: 'AUSTRAC', url: 'https://online.apps.austrac.gov.au/rsr' },
  NZ: { name: 'FSPR', url: 'https://fsp-register.companiesoffice.govt.nz/' },
  HK: { name: 'Hong Kong Customs', url: 'https://eservices.customs.gov.hk/MSOS/wsrh/001s0' },
  SG: { name: 'MAS', url: 'https://eservices.mas.gov.sg/fid' },
  // The euro countries and the rest of the European Economic Area.
  ...Object.fromEntries(
    'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL NO PL PT RO SE SI SK'.split(' ').map((c) => [c, EBA]),
  ),
};
