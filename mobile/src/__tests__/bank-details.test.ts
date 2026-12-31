/** The bank number checks (lib/bank-details.ts), on published sample numbers. */
import { checkDetail, groupDetail, type DetailKind } from '@/lib/bank-details';

const state = (kind: DetailKind, v: string) => checkDetail(kind, v).state;

test.each([
  ['iban', 'GB29 NWBK 6016 1331 9268 19'],
  ['iban', 'de89 3704 0044 0532 0130 00'],
  ['iban', 'PK36SCBL0000001123456702'],
  ['iban', 'NO93 8601 1117 947'],
  ['clabe', '032180000118359719'],
  ['routing', '021000021'],
] as [DetailKind, string][])('%s %s passes its check digits', (kind, v) => {
  expect(checkDetail(kind, v)).toEqual({ state: 'ok', checked: true });
});

test('every single wrong digit in an IBAN, a CLABE or a routing number is caught', () => {
  for (const [kind, v] of [['iban', 'GB29NWBK60161331926819'], ['clabe', '032180000118359719'], ['routing', '021000021']] as [DetailKind, string][]) {
    for (let i = 0; i < v.length; i++) {
      if (!/\d/.test(v[i])) continue;
      for (let d = 0; d < 10; d++) {
        if (String(d) === v[i]) continue;
        expect([kind, i, d, state(kind, v.slice(0, i) + d + v.slice(i + 1))]).toEqual([kind, i, d, 'typo']);
      }
    }
  }
});

test('while it is being typed it counts down, and never calls a half-typed number wrong', () => {
  for (const [kind, v] of [
    ['iban', 'GB29NWBK60161331926819'],
    ['clabe', '032180000118359719'],
    ['ifsc', 'HDFC0001234'],
    ['swift', 'CHASUS33'],
    ['routing', '021000021'],
  ] as [DetailKind, string][]) {
    for (let n = 1; n < v.length; n++) expect([kind, n, state(kind, v.slice(0, n))]).toEqual([kind, n, 'short']);
  }
  expect(checkDetail('clabe', '03218')).toEqual({ state: 'short', have: 5, need: 18 });
});

test('codes with no check digit say so', () => {
  expect(checkDetail('ifsc', 'hdfc0001234')).toEqual({ state: 'ok', checked: false });
  expect(checkDetail('swift', 'CHASUS33XXX')).toEqual({ state: 'ok', checked: false });
  expect(state('swift', 'CHASUS33X')).toBe('short');
});

test('the wrong kind of number is named, not called a typo', () => {
  expect(state('iban', 'US1234')).toBe('format');
  expect(state('iban', '1234')).toBe('format');
  expect(state('ifsc', 'HDFCO001234')).toBe('format');
  expect(state('clabe', 'ABC')).toBe('format');
  expect(state('routing', '0210000210')).toBe('long');
  expect(state('routing', '000000000')).toBe('typo');
  expect(state('swift', '')).toBe('empty');
});

test('read back in fours', () => expect(groupDetail('021000021')).toBe('0210 0002 1'));
