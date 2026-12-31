import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceList } from '@/components/choice-list';
import { DoesNotTellYou } from '@/components/does-not-tell-you';
import { Icon } from '@/components/icon';
import { BankDetailsArt } from '@/components/illustrations';
import { Field, Fields, Section, ToolScreen } from '@/components/tool';
import { AppText } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { checkDetail, cleanDetail, DETAIL_KINDS, groupDetail, type DetailKind } from '@/lib/bank-details';
import { track } from '@/lib/track';

/**
 * Check bank details: is this IBAN, CLABE, IFSC, SWIFT code or routing number typed right?
 * A wrong digit can send money to a stranger or have it come back weeks later. The check is
 * arithmetic on the phone (lib/bank-details.ts); nothing typed here leaves it or is kept.
 */
export default function BankDetailsScreen() {
  const t = useTheme();
  const copy = useCopy();
  const b = copy.bankDetails;
  const icon = useIconSize(20);
  const [kind, setKind] = useState<DetailKind>('iban');
  const [typed, setTyped] = useState('');

  useEffect(() => track('tool_opened', { tool: 'bank_details' }), []);

  const r = checkDetail(kind, typed);
  const good = r.state === 'ok';
  const bad = r.state === 'typo' || r.state === 'format' || r.state === 'long';
  const verdict =
    r.state === 'ok'
      ? r.checked
        ? b.ok
        : b.formatOk
      : r.state === 'typo'
        ? b.typo
        : r.state === 'format'
          ? b.format[kind]
          : r.state === 'short'
            ? b.short(r.need - r.have)
            : r.state === 'long'
              ? b.long(r.have - r.need)
              : null;

  return (
    <ToolScreen intro={b.intro} art={<BankDetailsArt />}>
      <Section title={b.which}>
        <ChoiceList
          label={b.which}
          options={DETAIL_KINDS.map((k) => ({ value: k, label: b.kinds[k] }))}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setTyped('');
          }}
        />
      </Section>

      <Section title={b.number}>
        <Fields>
          <Field
            label={b.short_names[kind]}
            value={typed}
            onChange={setTyped}
            placeholder={EXAMPLES[kind]}
            keyboardType={kind === 'clabe' || kind === 'routing' ? 'numbers-and-punctuation' : 'default'}
            last
          />
        </Fields>
        {verdict ? (
          <View
            accessible
            accessibilityLiveRegion="polite"
            style={[styles.verdict, { backgroundColor: good ? t.accent : t.card, borderColor: t.border }]}>
            {good || bad ? (
              <Icon
                name={good ? 'checkmark.circle.fill' : 'exclamationmark.circle.fill'}
                size={icon}
                tintColor={good ? t.primary : t.destructive}
                fallback={null}
              />
            ) : null}
            <View style={styles.text}>
              <AppText style={{ color: bad ? t.destructive : t.text }}>{verdict}</AppText>
              {good || r.state === 'typo' ? <AppText variant="heading">{groupDetail(cleanDetail(typed))}</AppText> : null}
            </View>
          </View>
        ) : null}
        <AppText variant="small" muted>
          {b.privacy}
        </AppText>
      </Section>

      <DoesNotTellYou items={b.limits} />
    </ToolScreen>
  );
}

/** Published sample numbers, not anyone's account. */
const EXAMPLES: Record<DetailKind, string> = {
  iban: 'GB29 NWBK 6016…',
  clabe: '0321 8000 0118…',
  ifsc: 'ABCD0123456',
  swift: 'ABCDUS33',
  routing: '0210 0002 1',
};

const styles = StyleSheet.create({
  verdict: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
  },
  text: { flex: 1, gap: Spacing.one },
});
