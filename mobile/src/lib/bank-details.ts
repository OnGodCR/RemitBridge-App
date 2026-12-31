/**
 * Checks the shape of a bank number before it's typed into a transfer: an IBAN, a Mexican
 * CLABE, a US routing number, an Indian IFSC or a SWIFT/BIC code. The first three carry check
 * digits, so a single wrong digit is caught; the last two only have a format.
 *
 * Everything runs on the phone. Nothing typed here is stored, sent or counted.
 */
export type DetailKind = 'iban' | 'clabe' | 'routing' | 'ifsc' | 'swift';
export const DETAIL_KINDS: DetailKind[] = ['iban', 'clabe', 'ifsc', 'swift', 'routing'];

export type DetailResult =
  | { state: 'empty' }
  /** Fine so far, but not long enough yet. */
  | { state: 'short'; have: number; need: number }
  | { state: 'long'; have: number; need: number }
  /** A letter or digit where that kind of code can't have one. */
  | { state: 'format' }
  /** The right length, but the check digits don't agree: a typo somewhere. */
  | { state: 'typo' }
  /** `checked` is false for codes with no check digit, where only the format could be read. */
  | { state: 'ok'; checked: boolean };

/** IBAN lengths by country, from the IBAN registry (read 2026-12-31, iban.com/structure). */
const IBAN_LENGTHS: Record<string, number> = {
  AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BI: 27, BR: 29, BY: 28, CH: 21, CR: 22, CY: 28,
  CZ: 24, DE: 22, DJ: 27, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FK: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23,
  GL: 18, GR: 27, GT: 28, HN: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28,
  LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, LY: 25, MC: 27, MD: 24, ME: 22, MK: 19, MN: 20, MR: 27, MT: 31, MU: 30, NI: 28,
  NL: 18, NO: 15, OM: 23, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, RU: 33, SA: 24, SC: 31, SD: 18, SE: 24,
  SI: 19, SK: 24, SM: 27, SO: 23, ST: 25, SV: 28, TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20, YE: 30,
};

/** Spaces and dashes out, letters up: how people copy these from a message. */
export function cleanDetail(typed: string): string {
  return typed.replace(/[\s\-.]/g, '').toUpperCase();
}

/** In groups of four, for reading back to someone. */
export function groupDetail(clean: string): string {
  return clean.replace(/(.{4})(?=.)/g, '$1 ');
}

export function checkDetail(kind: DetailKind, typed: string): DetailResult {
  const v = cleanDetail(typed);
  if (!v) return { state: 'empty' };
  switch (kind) {
    case 'iban': {
      if (!/^[A-Z]{1,2}$|^[A-Z]{2}\d{1,2}$|^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(v)) return { state: 'format' };
      const need = IBAN_LENGTHS[v.slice(0, 2)];
      // Two letters that aren't an IBAN country: the United States, India and Mexico have none.
      if (v.length >= 2 && !need) return { state: 'format' };
      return sized(v, need ?? 15) ?? (mod97(v) === 1 ? { state: 'ok', checked: true } : { state: 'typo' });
    }
    case 'clabe':
      if (!/^\d+$/.test(v)) return { state: 'format' };
      return sized(v, 18) ?? (clabeDigit(v) === Number(v[17]) ? { state: 'ok', checked: true } : { state: 'typo' });
    case 'routing':
      if (!/^\d+$/.test(v)) return { state: 'format' };
      return sized(v, 9) ?? (weighted(v, [3, 7, 1]) % 10 === 0 && Number(v) > 0 ? { state: 'ok', checked: true } : { state: 'typo' });
    case 'ifsc':
      // Four letters for the bank, a zero, then six for the branch.
      if (!/^[A-Z]{1,4}$|^[A-Z]{4}0[A-Z0-9]*$/.test(v)) return { state: 'format' };
      return sized(v, 11) ?? { state: 'ok', checked: false };
    case 'swift':
      // Bank (4 letters), country (2 letters), place (2), and sometimes a branch (3).
      if (!/^[A-Z]{1,6}$|^[A-Z]{6}[A-Z0-9]+$/.test(v)) return { state: 'format' };
      if (v.length === 8 || v.length === 11) return { state: 'ok', checked: false };
      return sized(v, v.length < 8 ? 8 : 11)!;
  }
}

function sized(v: string, need: number): DetailResult | null {
  if (v.length < need) return { state: 'short', have: v.length, need };
  if (v.length > need) return { state: 'long', have: v.length, need };
  return null;
}

/** ISO 7064: move the first four to the end, letters become 10 to 35, remainder over 97. */
function mod97(iban: string): number {
  let rest = 0;
  for (const c of iban.slice(4) + iban.slice(0, 4)) {
    const n = parseInt(c, 36);
    rest = (rest * (n > 9 ? 100 : 10) + n) % 97;
  }
  return rest;
}

const weighted = (digits: string, weights: number[]) =>
  [...digits].reduce((sum, d, i) => sum + Number(d) * weights[i % weights.length], 0);

/** Banxico's rule: each digit times 3, 7, 1, keeping only the last digit of each product. */
function clabeDigit(v: string): number {
  const sum = [...v.slice(0, 17)].reduce((s, d, i) => s + ((Number(d) * [3, 7, 1][i % 3]) % 10), 0);
  return (10 - (sum % 10)) % 10;
}
