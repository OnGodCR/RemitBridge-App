import { Image, StyleSheet, View } from 'react-native';

import { Lit, Wash } from '@/components/surface';
import { AppText } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The website's brand elements, for the app (DECISIONS.md D62). The art is rendered by
 * scripts/make-onboarding-art.py from the website's own Logo.jsx and Backdrop.jsx.
 */

/**
 * The bridge mark as an outline, the way the website draws it: two strokes in the brand
 * green. Not the filled app-icon tile, which is for the home screen only. The PNG is white
 * and recoloured here, so light and dark share one file.
 */
export function LogoMark({ width = 96, color }: { width?: number; color?: string }) {
  const t = useTheme();
  return (
    <Image
      source={require('../../assets/images/mark.png')}
      accessible
      accessibilityLabel="RemitBridge"
      style={{ width, height: (width * 35) / 51, tintColor: color ?? t.primary }}
    />
  );
}

/**
 * A small green line above a heading, naming the section so the heading doesn't have to.
 * Written as normal words since D284, not capitals.
 */
export function Eyebrow({ children, onDark, header }: { children: string; onDark?: boolean; header?: boolean }) {
  const t = useTheme();
  return (
    <AppText
      // Titling a list, it's a heading, so VoiceOver's rotor can jump between sections.
      accessibilityRole={header ? 'header' : undefined}
      accessibilityLabel={children}
      style={[brandStyles.eyebrow, { color: onDark ? t.heroText : t.primary, opacity: onDark ? 0.9 : 1 }]}>
      {children}
    </AppText>
  );
}

/**
 * The website's DisplayTitle: two lines, the second in the brand green. "The size and
 * tracking carry it, so it needs no other decoration." Semibold, -0.035em, line height 1.1.
 */
export function DisplayTitle({
  lead,
  accent,
  size = 32,
  align = 'left',
}: {
  lead: string;
  accent?: string;
  size?: number;
  align?: 'left' | 'center';
}) {
  const t = useTheme();
  const type = { fontFamily: Fonts.semibold, fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -size * 0.035, textAlign: align };
  return (
    <View accessible accessibilityRole="header">
      <AppText style={[type, { color: t.text }]}>{lead}</AppText>
      {accent ? <AppText style={[type, { color: t.primary }]}>{accent}</AppText> : null}
    </View>
  );
}

/**
 * The surface behind a full-screen step: the sites' mint light fading into the page, or for
 * one step their lit green. Both are decoration, so they're hidden from screen readers.
 */
export function Ground({ tone = 'ground' }: { tone?: 'ground' | 'band' }) {
  return (
    <View pointerEvents="none" style={styles.frame} importantForAccessibility="no-hide-descendants">
      {tone === 'band' ? <Lit /> : <Wash full />}
    </View>
  );
}

const brandStyles = StyleSheet.create({
  eyebrow: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 20, letterSpacing: -0.1 },
});

const styles = StyleSheet.create({
  frame: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
});
