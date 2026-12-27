import { Icon, type SFSymbol } from '@/components/icon';
import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui';
import { Fonts, MinTapTarget, Radius, Spacing } from '@/constants/theme';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';

/**
 * A titled list (DECISIONS.md D63, D284). Rows that state things sit straight on the page
 * with hairlines between. With `cards`, rows that go somewhere share one white panel, also
 * divided by hairlines; anything else in the group (a post, a strip of videos) stands alone.
 */
export function ListGroup({ title, children, cards }: { title?: string; children: ReactNode; cards?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.group}>
      {title ? (
        <AppText variant="heading" accessibilityRole="header" accessibilityLabel={title} style={styles.groupTitle}>
          {title}
        </AppText>
      ) : null}
      {cards ? (
        <View style={styles.cards}>{panels(children)}</View>
      ) : (
        <View style={[styles.index, { borderTopColor: t.border }]}>{children}</View>
      )}
    </View>
  );
}

/** Runs of ListRows become one panel each; whatever sits between them is left as it is. */
function panels(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const close = () => {
    if (run.length) out.push(<Panel key={`panel${out.length}`}>{run}</Panel>);
    run = [];
  };
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === ListRow) run.push(child);
    else {
      close();
      out.push(child);
    }
  }
  close();
  return out;
}

/** The shadow is on the outside and the clipping on the inside: one view can't do both. */
function Panel({ children }: { children: ReactNode[] }) {
  const t = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: t.card, borderColor: t.border, boxShadow: t.shadowSoft }]}>
      <View style={styles.panelInner}>
        {children.map((row, i) => (
          <View key={i}>
            {i > 0 ? <View style={[styles.divider, { backgroundColor: t.border }]} /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * One destination: an illustration or a symbol, a title, one short line saying what it's
 * for, and the website's green arrow (up and to the right for website pages). Put it in a
 * ListGroup with `cards`, which draws the panel around it.
 */
export function ListRow({
  title,
  subtitle,
  onPress,
  external,
  art,
  icon,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
  external?: boolean;
  art?: ReactNode;
  icon?: SFSymbol;
}) {
  const t = useTheme();
  const copy = useCopy();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={external ? 'link' : 'button'}
      accessibilityLabel={`${title}. ${subtitle}`}
      accessibilityHint={external ? copy.learn.opensWebsite : undefined}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: t.muted }]}>
      <Lead art={art} icon={icon} />
      <View style={styles.text}>
        <AppText style={[styles.title, { color: t.text }]}>{title}</AppText>
        <AppText style={[styles.subtitle, { color: t.textSecondary }]}>{subtitle}</AppText>
      </View>
      <Arrow external={external} />
    </Pressable>
  );
}

/** A row that says something rather than going somewhere: an illustration, a bold title and plain text. */
export function ListPoint({ title, children, art }: { title: string; children: ReactNode; art?: ReactNode }) {
  const t = useTheme();
  return (
    <ListItem>
      <Lead art={art} />
      <View style={styles.text}>
        <AppText style={[styles.title, { color: t.text }]}>{title}</AppText>
        <AppText style={[styles.subtitle, { color: t.textSecondary }]}>{children}</AppText>
      </View>
    </ListItem>
  );
}

/**
 * A figure in a list: what it is on the left, the value on the right in tabular figures,
 * and an optional line under the label (a source, a rate). `strong` is the total.
 */
export function ListFact({
  label,
  value,
  note,
  strong,
}: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}) {
  const t = useTheme();
  return (
    <ListItem style={styles.fact}>
      <View style={styles.text}>
        <AppText style={[strong ? styles.factStrong : styles.factLabel, { color: t.text }]}>{label}</AppText>
        {note ? <AppText variant="small" style={{ color: t.textSecondary }}>{note}</AppText> : null}
      </View>
      <AppText style={[strong ? styles.factStrong : styles.factValue, { color: t.text }]}>{value}</AppText>
    </ListItem>
  );
}

/**
 * The row itself, for lists whose rows carry their own content (saved checks, saved
 * comparisons): the hairline under it, the height, and the pressed state.
 */
export function ListItem({
  children,
  onPress,
  style,
  ...rest
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
} & Pick<
  PressableProps,
  | 'onLongPress'
  | 'accessibilityRole'
  | 'accessibilityLabel'
  | 'accessibilityHint'
  | 'accessibilityActions'
  | 'onAccessibilityAction'
>) {
  const t = useTheme();
  if (!onPress) return <View style={[styles.row, { borderBottomColor: t.border }, style]}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      {...rest}
      accessibilityRole={rest.accessibilityRole ?? 'button'}
      style={({ pressed }) => [styles.row, { borderBottomColor: t.border, opacity: pressed ? 0.6 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

/**
 * What leads a row: an illustration (decorative, so hidden from screen readers), or a
 * small symbol in ink for plain settings rows. No tinted square behind either (D103).
 */
function Lead({ art, icon }: { art?: ReactNode; icon?: SFSymbol }) {
  const t = useTheme();
  const size = useIconSize(20);
  if (art) {
    return (
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        {art}
      </View>
    );
  }
  // A symbol gets a soft disc, matching the drawings beside it.
  if (!icon) return null;
  return (
    <View style={[styles.symbol, { backgroundColor: t.accent }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Icon pointerEvents="none" name={icon} size={size} weight="medium" tintColor={t.accentForeground} fallback={null} />
    </View>
  );
}

/** The website's ArrowRight, in the brand green. */
export function Arrow({ external, color }: { external?: boolean; color?: string }) {
  const t = useTheme();
  const size = useIconSize(17);
  return (
    <Icon
      pointerEvents="none"
      name={external ? 'arrow.up.right' : 'arrow.right'}
      size={size}
      weight="semibold"
      tintColor={color ?? t.primary}
      fallback={<AppText style={{ color: color ?? t.primary }}>{external ? '↗' : '→'}</AppText>}
    />
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.three },
  groupTitle: { fontSize: 21, lineHeight: 27, letterSpacing: -0.6 },
  cards: { gap: Spacing.three },
  panel: { borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth },
  panelInner: { borderRadius: Radius.lg - 1, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: Spacing.three },
  card: {
    minHeight: MinTapTarget + 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  index: { borderTopWidth: StyleSheet.hairlineWidth },
  row: {
    minHeight: MinTapTarget + 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 3 },
  symbol: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  // The site's index title is text-2xl bold; 19 keeps a long tool name on one line here.
  title: { fontFamily: Fonts.semibold, fontSize: 17, lineHeight: 23, letterSpacing: -0.3 },
  subtitle: { fontSize: 15, lineHeight: 21 },
  fact: { minHeight: MinTapTarget + 8, paddingVertical: Spacing.two + 4 },
  factLabel: { fontSize: 16, lineHeight: 22 },
  factValue: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 22, fontVariant: ['tabular-nums'] },
  factStrong: { fontFamily: Fonts.semibold, fontSize: 17, lineHeight: 22, fontVariant: ['tabular-nums'] },
});
