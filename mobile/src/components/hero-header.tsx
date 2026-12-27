import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountButton } from '@/components/account-button';
import { Icon } from '@/components/icon';
import { RemitTokButton } from '@/components/remittok-button';
import { Wash } from '@/components/surface';
import { AppText } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { firstName, partOfDay } from '@/lib/name';

/**
 * The top of each tab, as on both sites since D284: mint light behind a large, quiet title,
 * fading into the page, so the first thing you read is the title and not a slab of green.
 *
 * Every tab shows RemitTok (D246) and Account's button in the top-right corner (D147); Account itself, a pushed
 * screen, shows a back button there instead (onBack).
 */
export function HeroHeader({
  title,
  greeting,
  children,
  onBack,
}: {
  title: string;
  greeting?: string;
  children?: ReactNode;
  onBack?: () => void;
}) {
  const t = useTheme();
  const gutter = useGutter();
  const copy = useCopy();
  const insets = useSafeAreaInsets();
  // Every tab greets you at the top (Angad, 2026-10-12: "add the Hey Angad to the top again
  // everywhere"); pushed screens with a back button don't.
  const name = firstName(useAuth().session);
  const hello = greeting ?? (onBack ? undefined : copy.common.greeting(partOfDay(), name ?? undefined));
  return (
    <View style={[styles.band, { backgroundColor: t.background, paddingTop: insets.top + Spacing.three, paddingHorizontal: gutter }]}>
      <StatusBar style="auto" />
      {/* Starts under the status bar, so the strip there and the top of the light match. */}
      <View pointerEvents="none" style={[styles.shield, { height: insets.top, backgroundColor: t.wash }]} />
      <View pointerEvents="none" style={[styles.light, { top: insets.top }]}>
        <Wash />
      </View>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={copy.common.back} hitSlop={10} style={styles.back}>
            <Icon name="chevron.left" size={22} weight="semibold" tintColor={t.text} fallback={null} />
          </Pressable>
        ) : (
          <>
            <RemitTokButton />
            <AccountButton />
          </>
        )}
      </View>
      {/* "Good evening, Angad!" above every tab's title (D114, D128). */}
      {hello ? <AppText style={[styles.greeting, { color: t.textSecondary }]}>{hello}</AppText> : null}
      <AppText variant="title" accessibilityRole="header" style={{ color: t.text }}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/**
 * The strip behind the status bar, fixed while the page scrolls, so nothing slides under the
 * clock and battery.
 */
export function StatusBarShield() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return <View pointerEvents="none" style={[styles.shield, { height: insets.top, backgroundColor: t.wash }]} />;
}

/**
 * Full-screen scroll layout under a HeroHeader: mint shows if you pull down past the
 * top, the page colour if you pull up past the bottom.
 */
export function HeroBackdrop() {
  const t = useTheme();
  return <View pointerEvents="none" style={[styles.backdrop, { backgroundColor: t.wash }]} />;
}

const styles = StyleSheet.create({
  band: {
    overflow: 'hidden',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four + 1,
    // Tucked a point under the page, or the mint backdrop shows as a hairline between them.
    marginBottom: -1,
    gap: Spacing.three,
  },
  light: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  // Account's button sits right, the back button left; the title starts below either.
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', minHeight: 38, marginBottom: -Spacing.one },
  back: { marginRight: 'auto', height: 38, justifyContent: 'center' },
  greeting: { fontFamily: Fonts.medium, fontSize: 16, lineHeight: 22, marginBottom: -Spacing.three + 2 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 420 },
  shield: { position: 'absolute', top: 0, left: 0, right: 0 },
});
