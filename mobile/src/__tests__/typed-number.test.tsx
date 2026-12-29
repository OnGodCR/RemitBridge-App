/**
 * Amounts on a phone whose number pad has a comma for decimals: "250,50" is 250.50, never
 * 25050, and "1,000" is still a thousand on a US phone. Typing is replayed one key at a
 * time, because a field that is right for a pasted amount can still go wrong on the way.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { useState } from 'react';

import { Field } from '@/components/tool';
import { editText, parseTyped } from '@/lib/receipt-format';
import { readTyped } from '@/lib/typed-number';

jest.mock('expo-localization', () => ({ getLocales: jest.fn() }));
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined } }));

const region = (decimalSeparator: '.' | ',') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode: 'en', decimalSeparator }] as unknown as ReturnType<typeof getLocales>);

beforeEach(() => region('.'));

const value = (text: string, mark: '.' | ',', decimals = 2) => readTyped(text, decimals, mark).value;

/** What the field shows and holds after each key of `keys` ("<" is backspace). */
function type(keys: string, mark: '.' | ',', decimals = 2) {
  let shown = { text: '', value: '' };
  for (const key of keys) {
    shown = readTyped(key === '<' ? shown.text.slice(0, -1) : shown.text + key, decimals, mark);
  }
  return shown;
}

describe('reading a whole amount', () => {
  it.each([
    // The same on every phone.
    ['250,50', '250.50', '250.50'],
    ['250.50', '250.50', '250.50'],
    ['1,250.50', '1250.50', '1250.50'],
    ['1.250,50', '1250.50', '1250.50'],
    ['1,000,000', '1000000', '1000000'],
    ['1.000.000', '1000000', '1000000'],
    ['1 000,50', '1000.50', '1000.50'],
    ['$1,250.50', '1250.50', '1250.50'],
    ['0,85', '0.85', '0.85'],
    ['007', '7', '7'],
    ['', '', ''],
    // The region decides.
    ['1,000', '1000', '1.00'],
    ['1.000', '1.00', '1000'],
  ])('%s is %s on a US phone and %s on a German one', (text, us, german) => {
    expect(value(text, '.')).toBe(us);
    expect(value(text, ',')).toBe(german);
  });

  it('reads exchange rates, which can have three decimals', () => {
    expect(value('1,085', ',', 6)).toBe('1.085');
    expect(value('26.000', ',', 6)).toBe('26000');
    expect(value('26,000', '.', 6)).toBe('26000');
    expect(value('0,925', '.', 6)).toBe('0.925');
    expect(value('1,0855', '.', 6)).toBe('1.0855');
  });
});

describe('typing key by key', () => {
  it('keeps the comma a comma phone types', () => {
    expect(type('250,50', ',')).toEqual({ text: '250,50', value: '250.50' });
    expect(type('250,505', ',')).toEqual({ text: '250,50', value: '250.50' });
    expect(type('250,50<<<', ',')).toEqual({ text: '250', value: '250' });
    expect(type(',5', ',')).toEqual({ text: ',5', value: '.5' });
    expect(type('250,5,', ',').value).toBe('250.5');
    expect(type('1,0852<', ',', 6).value).toBe('1.085');
  });

  it('works as before on a US phone', () => {
    expect(type('1250.505', '.')).toEqual({ text: '1250.50', value: '1250.50' });
    expect(type('1,000', '.')).toEqual({ text: '1000', value: '1000' });
    expect(type('1,000<', '.').value).toBe('100');
    expect(type('10,000.50', '.').value).toBe('10000.50');
    expect(type('1,000,000', '.').value).toBe('1000000');
    expect(type('250,50', '.').value).toBe('250.50');
  });
});

describe('a calculator field', () => {
  let held = '';
  function Host({ start }: { start: string }) {
    const [amount, setAmount] = useState(start);
    held = amount;
    return <Field label="Amount" value={amount} onChange={setAmount} />;
  }

  it('shows what was typed and hands the screen a number', () => {
    region(',');
    render(<Host start="200.5" />);
    const input = screen.getByLabelText('Amount');
    expect(input.props.value).toBe('200,5');
    fireEvent.changeText(input, '250,50');
    expect(screen.getByLabelText('Amount').props.value).toBe('250,50');
    expect(Number(held)).toBe(250.5);
  });
});

describe('receipt corrections', () => {
  it('reads both ways of writing an amount', () => {
    for (const mark of ['.', ','] as const) {
      region(mark);
      expect(parseTyped('amount_sent', '250,50')).toBe(250.5);
      expect(parseTyped('amount_sent', '1,250.50')).toBe(1250.5);
      expect(parseTyped('amount_sent', '1.250,50')).toBe(1250.5);
      expect(parseTyped('amount_received', '13,000')).toBe(13000);
      expect(parseTyped('amount_received', '13,000,000')).toBe(13000000);
      expect(parseTyped('amount_sent', '')).toBeUndefined();
      expect(parseTyped('amount_sent', '.')).toBeUndefined();
      expect(parseTyped('amount_sent', '1.2.3')).toBeUndefined();
      expect(parseTyped('amount_sent', '12a')).toBeUndefined();
    }
  });

  it('opens a value the way the phone writes it, and reads it back unchanged', () => {
    region(',');
    expect(editText('exchange_rate', 17.255)).toBe('17,255');
    expect(parseTyped('exchange_rate', '17,255')).toBe(17.255);
    region('.');
    expect(editText('exchange_rate', 17.255)).toBe('17.255');
  });
});
