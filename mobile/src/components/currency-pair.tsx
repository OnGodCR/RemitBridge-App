import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { CurrencySelect } from '@/components/select-field';
import { AppText, useLargeText } from '@/components/ui';
import { MinTapTarget, Spacing } from '@/constants/theme';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';

/** From, To, and the button that switches them. One above the other on a narrow phone or with large text. */
export function CurrencyPair({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const copy = useCopy();
  const { width } = useWindowDimensions();
  const large = useLargeText();
  const stacked = large || width < 360;
  return (
    <View style={[styles.pair, stacked && styles.stacked]}>
      <CurrencySelect label={copy.common.from} value={from} onChange={(x) => onChange(x, to)} />
      <SwapButton onPress={() => onChange(to, from)} />
      <CurrencySelect label={copy.common.to} value={to} onChange={(x) => onChange(from, x)} />
    </View>
  );
}

/** The round button between From and To that switches them. */
function SwapButton({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  const copy = useCopy();
  const size = useIconSize(16);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={copy.common.swap}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? t.muted : t.card, borderColor: t.border, boxShadow: t.shadowSoft },
      ]}>
      <Icon
        pointerEvents="none"
        name="arrow.left.arrow.right"
        size={size}
        weight="semibold"
        tintColor={t.primary}
        fallback={<AppText style={{ color: t.primary }}>⇄</AppText>}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  button: {
    alignSelf: 'center',
    width: MinTapTarget,
    height: MinTapTarget,
    borderRadius: MinTapTarget / 2,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
