import { Icon, type SFSymbol } from '@/components/icon';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { DevanagariFonts, Fonts, MinTapTarget, Radius, Spacing } from '@/constants/theme';
import { useBoldText } from '@/components/accessibility';
import { GENTLE, SNAPPY } from '@/components/motion';
import { ButtonLight } from '@/components/surface';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTextLanguage } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'small' | 'figure';

const variants: Record<Variant, TextStyle> = {
  // Headings: large, set tight, and one step lighter than bold, like both sites' (D284).
  title: { fontFamily: Fonts.semibold, fontSize: 32, lineHeight: 37, letterSpacing: -1.1 },
  heading: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.4 },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: Fonts.semibold, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: Fonts.regular, fontSize: 12, lineHeight: 16 },
  // Amounts: tabular figures so columns line up and values don't jitter (PRD 14.5).
  figure: {
    fontFamily: Fonts.semibold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
};

export function AppText({
  variant = 'body',
  muted,
  style,
  maxFontSizeMultiplier,
  ...rest
}: TextProps & { variant?: Variant; muted?: boolean }) {
  const t = useTheme();
  const bold = useBoldText();
  const language = useTextLanguage();
  const flat = StyleSheet.flatten([variants[variant], style]);
  const size = flat?.fontSize ?? 15;
  const base = typeof flat?.fontFamily === 'string' ? flat.fontFamily : Fonts.regular;
  const family = bold ? (BOLDER[base] ?? base) : base;
  return (
    <Text
      {...rest}
      // So VoiceOver reads Hindi, Spanish or Vietnamese with the right voice.
      accessibilityLanguage={rest.accessibilityLanguage ?? language.locale}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? scaleCap(size)}
      style={[
        variants[variant],
        { color: muted ? t.textSecondary : t.text },
        style,
        { fontFamily: family },
        // Devanagari: the matched font, taller lines for the marks above and below, and no
        // negative tracking, which pushes those marks into each other.
        language.code === 'hi' && {
          fontFamily: DevanagariFonts[family] ?? DevanagariFonts[Fonts.regular],
          letterSpacing: 0,
          ...(flat?.lineHeight ? { lineHeight: Math.round(flat.lineHeight * 1.25) } : null),
        },
      ]}
    />
  );
}

/** One weight up, for the phone's Bold Text setting (components/accessibility.tsx). */
const BOLDER: Record<string, string> = {
  [Fonts.regular]: Fonts.semibold,
  [Fonts.medium]: Fonts.semibold,
  [Fonts.semibold]: Fonts.bold,
  [Fonts.bold]: Fonts.extrabold,
};

/**
 * How far text may grow with the phone's text-size setting. WCAG 1.4.4 asks for 200%, so
 * reading text gets that in full; text that starts big needs less and would otherwise push
 * the screen apart (a 26pt title at the largest iOS size is 78pt, and "Compare" broke
 * mid-word). The same curve Apple's own Dynamic Type styles follow, roughly.
 */
export function scaleCap(fontSize: number): number {
  return fontSize >= 28 ? 1.4 : fontSize >= 20 ? 1.6 : 2;
}

/**
 * True when the phone's text size is large enough that side-by-side layouts stop fitting.
 * Screens use it to stack instead of truncate.
 */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= 1.35;
}

/** A white panel with a thin edge and a soft shadow, as on the website (D284). */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, boxShadow: t.shadowSoft }, style]}>
      {children}
    </View>
  );
}

/**
 * A segmented control: one choice from a few options, as equal parts of one soft bar, with
 * the choice raised in white. Used for delivery method.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const t = useTheme();
  // With large text, three labels side by side get cut off ("Bank dep…"), so the choices
  // stack into full-width rows instead.
  const stacked = useLargeText();
  // Side by side, the selection is one raised thumb that slides to the choice (D121). Until
  // the bar is measured, and when stacked, the chosen segment is filled directly instead.
  const [width, setWidth] = useState(0);
  const sliding = !stacked && width > 0;
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = (width - SEGMENT_PAD * 2 - SEGMENT_GAP * (options.length - 1)) / options.length;
  return (
    <View
      accessibilityRole="radiogroup"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.segmented, stacked && styles.segmentedStacked, { backgroundColor: t.bar }]}>
      {sliding ? <SegmentThumb x={index * (segment + SEGMENT_GAP)} width={segment} color={t.thumb} /> : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[
              styles.segment,
              stacked && styles.segmentStacked,
              selected && !sliding && { backgroundColor: t.thumb, boxShadow: t.shadowSoft },
            ]}>
            <AppText
              variant="label"
              numberOfLines={stacked ? undefined : 1}
              style={[styles.segmentLabel, { color: selected ? t.primary : t.textSecondary }]}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const SEGMENT_PAD = 4;
const SEGMENT_GAP = 4;

/** The raised thumb behind the chosen segment, sliding between choices. */
function SegmentThumb({ x, width, color }: { x: number; width: number; color: string }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const offset = useSharedValue(x);
  useEffect(() => {
    offset.set(reduced ? x : withSpring(x, GENTLE));
  }, [x, reduced, offset]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  return <Animated.View pointerEvents="none" style={[styles.segmentThumb, { width, backgroundColor: color, boxShadow: t.shadowSoft }, animated]} />;
}

/**
 * Full-width button, shaped like both sites': fully rounded. `primary` is brand green, lit
 * from above with its own colour in its shadow; `secondary` is an outline. `trailingIcon`
 * puts a symbol after the label, like the site's "Try the calculator" arrow.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  trailingIcon,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'plain' | 'inverse' | 'inverse-plain';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  trailingIcon?: SFSymbol;
}) {
  const t = useTheme();
  const iconSize = useIconSize(15);
  const bg =
    variant === 'primary'
      ? t.primary
      : variant === 'secondary'
        ? t.card
        : variant === 'inverse'
          ? t.heroField
          : 'transparent';
  const fg =
    variant === 'primary'
      ? t.primaryForeground
      : variant === 'plain'
        ? t.textSecondary
        : variant === 'inverse'
          ? t.primary
          : variant === 'inverse-plain'
            ? t.heroText
            : t.text;
  const filled = variant === 'primary' || variant === 'secondary' || variant === 'inverse';
  // It gives a little under the thumb (D284): a transform, so nothing around it moves.
  const reduced = useReducedMotion();
  const give = useSharedValue(0);
  const press = (down: boolean) => {
    if (!filled || disabled || loading) return;
    give.set(reduced ? 0 : withSpring(Number(down), SNAPPY));
  };
  const face = useAnimatedStyle(() => ({ transform: [{ scale: 1 - give.get() * 0.025 }] }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => ({ opacity: disabled ? 0.45 : pressed ? (filled ? 0.92 : 0.6) : 1 })}>
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: bg,
            borderColor: variant === 'secondary' ? t.border : 'transparent',
            boxShadow: variant === 'primary' ? t.shadowButton : undefined,
          },
          face,
        ]}>
        {variant === 'primary' ? (
          <View pointerEvents="none" style={styles.buttonLight}>
            <ButtonLight />
          </View>
        ) : null}
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : (
          <View style={styles.buttonInner}>
            {icon}
            <AppText variant="label" style={[styles.buttonLabel, { color: fg }]}>
              {label}
            </AppText>
            {trailingIcon ? (
              <Icon pointerEvents="none" name={trailingIcon} size={iconSize} weight="bold" tintColor={fg} fallback={null} />
            ) : null}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

/**
 * The website's text link: green, semibold, with its arrow ("See the research →"). For a
 * next step inside a notice or under a form, where a full button would shout.
 */
export function TextLink({
  label,
  onPress,
  external,
  icon,
  arrow = true,
  busy,
}: {
  label: string;
  onPress: () => void;
  external?: boolean;
  /** A symbol before the label, for actions (save) rather than places. */
  icon?: SFSymbol;
  arrow?: boolean;
  busy?: boolean;
}) {
  const t = useTheme();
  const iconSize = useIconSize(15);
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole={external ? 'link' : 'button'}
      accessibilityState={{ busy }}
      hitSlop={6}
      style={({ pressed }) => [styles.link, { opacity: pressed || busy ? 0.6 : 1 }]}>
      {icon ? <Icon pointerEvents="none" name={icon} size={iconSize} weight="semibold" tintColor={t.primary} fallback={null} /> : null}
      <AppText style={[styles.linkLabel, { color: t.primary }]}>{label}</AppText>
      {arrow ? (
        <Icon
          pointerEvents="none"
          name={external ? 'arrow.up.right' : 'arrow.right'}
          size={iconSize - 1}
          weight="bold"
          tintColor={t.primary}
          fallback={null}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one + 2, minHeight: MinTapTarget, alignSelf: 'flex-start' },
  // Wraps rather than running off the screen at large text sizes.
  linkLabel: { fontFamily: Fonts.semibold, fontSize: 16, flexShrink: 1 },
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three + 4,
    gap: Spacing.two,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: Radius.md + 4,
    padding: SEGMENT_PAD,
    gap: SEGMENT_GAP,
  },
  segmentedStacked: { flexDirection: 'column' },
  // In a column, flex: 1 would share out a height the container doesn't have; size to the text.
  segmentStacked: { flex: 0, flexBasis: 'auto', paddingVertical: Spacing.two },
  segmentLabel: { textAlign: 'center' },
  segment: {
    flex: 1,
    // A full 44pt: the old 38 was under Apple's minimum tap target (PRD 14.10).
    minHeight: MinTapTarget,
    paddingVertical: Spacing.one,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  segmentThumb: {
    position: 'absolute',
    top: SEGMENT_PAD,
    bottom: SEGMENT_PAD,
    left: SEGMENT_PAD,
    borderRadius: Radius.md,
  },
  button: {
    minHeight: 54,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    // Room above and below when a large-text label wraps to two lines.
    paddingVertical: Spacing.two + 2,
  },
  // One point out on every side, to cover the button's own (clear) border.
  buttonLight: { position: 'absolute', top: -1, left: -1, right: -1, bottom: -1, borderRadius: Radius.pill, overflow: 'hidden' },
  buttonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two, flexShrink: 1 },
  buttonLabel: { fontSize: 16, fontFamily: Fonts.semibold, textAlign: 'center', flexShrink: 1 },
});
