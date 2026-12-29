import { useState } from 'react';

import { asTyped, readTyped } from '@/lib/typed-number';

/**
 * The value and onChangeText of a number field. The screen holds the number with a point
 * ("250.5"); the field shows it as typed ("250,5"). When the screen changes the number
 * itself, the field follows it.
 */
export function useTypedNumber(value: string, onChange: (value: string) => void, decimals = 2) {
  const [draft, setDraft] = useState('');
  return {
    value: readTyped(draft, decimals).value === value ? draft : asTyped(value),
    onChangeText: (input: string) => {
      const next = readTyped(input, decimals);
      setDraft(next.text);
      onChange(next.value);
    },
  };
}
