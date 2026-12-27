import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { Fonts, MinTapTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { firstName } from '@/lib/name';

/**
 * Account, from the top-right corner of every tab (Angad, 2026-10-09): the bottom bar
 * holds five tabs at most on Android, and WhatsApp took Account's place there. Signed in,
 * it shows the first letter of the name, like most apps; otherwise a person symbol.
 */
export function AccountButton() {
  const t = useTheme();
  const copy = useCopy();
  const name = firstName(useAuth().session);
  return (
    <Pressable
      onPress={() => router.push('/account')}
      accessibilityRole="button"
      accessibilityLabel={copy.tabs.account}
      hitSlop={8}
      style={({ pressed }) => [styles.button, { backgroundColor: t.card, boxShadow: t.shadowSoft, opacity: pressed ? 0.7 : 1 }]}>
      {name ? (
        <AppText style={[styles.initial, { color: t.accentForeground }]}>{name.charAt(0)}</AppText>
      ) : (
        <Icon name="person.crop.circle" size={22} tintColor={t.accentForeground} fallback={null} />
      )}
    </Pressable>
  );
}

const SIZE = 38;

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    minWidth: MinTapTarget - 6,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: Fonts.semibold, fontSize: 17, lineHeight: 21 },
});
