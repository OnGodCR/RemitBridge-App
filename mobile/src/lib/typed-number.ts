import { getLocales } from 'expo-localization';

/**
 * Reading a number as a person types it. The number pad on a phone set to Germany, Spain,
 * Brazil or Vietnam has a comma where a US one has a point, so dropping commas turned
 * "250,50" into 25050. The phone's own region says which mark is the decimal one; the
 * other mark groups thousands, except where the digits after it say it can't.
 *
 * Every field keeps two forms: `text`, what the field shows, and `value`, always with a
 * point, so `Number(value)` works everywhere else in the app.
 */
type Mark = '.' | ',';

/** The mark this phone writes decimals with. */
export function decimalMark(): Mark {
  return getLocales()[0]?.decimalSeparator === ',' ? ',' : '.';
}

/** A number the app fills in ("250.5"), as this phone's owner would type it ("250,5"). */
export function asTyped(value: string, mark: Mark = decimalMark()): string {
  return value.replace('.', mark);
}

export function readTyped(input: string, decimals = 2, mark: Mark = decimalMark()): { text: string; value: string } {
  const other: Mark = mark === '.' ? ',' : '.';
  const typed = input.replace(/[^\d.,]/g, '');
  const plain = (s: string) => s.replace(/[.,]/g, '');

  let whole: string;
  let fraction: string | null = null;
  let shown = mark;

  const lastOther = typed.lastIndexOf(other);
  if (typed.includes(mark)) {
    const grouped = `\\d{1,3}(?:\\${mark}\\d{3})`;
    if (new RegExp(`^${grouped}+\\${other}\\d+$`).test(typed)) {
      // Pasted in the other style: "1.000,50" on a US phone.
      whole = typed.slice(0, lastOther);
      fraction = typed.slice(lastOther + 1);
    } else if (new RegExp(`^${grouped}{2,}$`).test(typed)) {
      // "13.000.000" on a US phone: two marks can't both be the decimal one.
      whole = typed;
    } else {
      const at = typed.indexOf(mark);
      whole = typed.slice(0, at);
      fraction = plain(typed.slice(at + 1));
    }
  } else if (lastOther < 0 || typed.indexOf(other) !== lastOther) {
    whole = typed;
  } else {
    whole = typed.slice(0, lastOther);
    fraction = typed.slice(lastOther + 1);
    const canGroup = /[1-9]/.test(whole);
    if (canGroup && fraction.length === 3) {
      // "1,000" on a US phone, "1.000" on a German one.
      whole += fraction;
      fraction = null;
    } else if (canGroup && fraction.length < 3) {
      // "250,5" on a US phone: a decimal so far, but "1,00" may be on its way to "1,000",
      // so the field keeps the mark as typed until the digits settle it.
      shown = other;
    }
  }

  const digits = plain(whole).replace(/^0+(?=\d)/, '');
  if (fraction === null) return { text: digits, value: digits };
  const cut = fraction.slice(0, decimals);
  return { text: `${digits}${shown}${cut}`, value: `${digits}.${cut}` };
}
