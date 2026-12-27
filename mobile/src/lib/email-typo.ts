/**
 * Catches a mistyped email address before a code goes to it. On 2026-12-26 a sign-in code went
 * to an address ending in "gmail.con" and bounced, while the app said "Sent". The server can't
 * tell us: it accepts any address, and the bounce comes back later.
 *
 * It only ever suggests. The person can keep what they typed, since a rare domain can look
 * like a typo of a common one.
 */
const PROVIDERS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'aol.com', 'live.com', 'msn.com',
  'comcast.net', 'verizon.net', 'protonmail.com', 'rediffmail.com', 'yahoo.co.in',
];

/** Real domains one letter away from a provider above. */
const REAL = new Set(['mail.com', 'email.com', 'ymail.com']);

/** Endings nobody can register, all slips of .com and .net. */
const ENDINGS: [RegExp, string][] = [
  [/\.(con|cmo|ocm|comm|coom|ccom|vom|xom|cim|cpm|clm|conm|comn|c0m)$/, '.com'],
  [/\.(ner|nett|ent|nte)$/, '.net'],
];

/** One slip: a letter missing, extra, wrong, or two swapped. */
function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** The address they probably meant, or null when nothing looks wrong. */
export function suggestEmail(typed: string): string | null {
  const email = typed.trim();
  const at = email.lastIndexOf('@');
  if (at < 1 || /\s/.test(email)) return null;
  const name = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();
  if (!domain || PROVIDERS.includes(domain) || REAL.has(domain)) return null;

  let fixed = domain.replace(/,/g, '.').replace(/\.{2,}/g, '.').replace(/\.$/, '');
  for (const [wrong, right] of ENDINGS) fixed = fixed.replace(wrong, right);
  if (!PROVIDERS.includes(fixed) && !REAL.has(fixed)) {
    const near = PROVIDERS.find(
      (p) => p.split('.')[0] === fixed || (p.length >= 9 && oneSlip(fixed, p)),
    );
    if (near) fixed = near;
  }
  return fixed === domain ? null : `${name}@${fixed}`;
}

/** The six digits in whatever was copied: "123456", "123 456", or the email's whole line. */
export function codeFrom(text: string): string | null {
  const match = text.match(/(?<!\d)\d{3}[\s-]?\d{3}(?!\d)/);
  return match ? match[0].replace(/\D/g, '') : null;
}
