import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';

/**
 * RemitTok, beside Account at the top of every tab (D246): one tap from anywhere, since the
 * bottom bar already holds the five tabs Android allows.
 */
export function RemitTokButton() {
  const t = useTheme();
  const copy = useCopy();
  return (
    <Pressable
      onPress={() => router.push('/remittok')}
      accessibilityRole="button"
      accessibilityLabel={copy.remittok.name}
      hitSlop={8}
      style={({ pressed }) => [styles.button, { backgroundColor: t.card, boxShadow: t.shadowSoft, opacity: pressed ? 0.7 : 1 }]}>
      <Icon name="play.fill" size={14} tintColor={t.accentForeground} fallback={null} />
      <AppText maxFontSizeMultiplier={1.3} style={[styles.label, { color: t.accentForeground }]}>
        {copy.remittok.name}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: Spacing.three - 2, marginRight: Spacing.two, borderRadius: 19 },
  label: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 20 },
});
