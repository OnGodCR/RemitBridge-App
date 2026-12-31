import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Arrow } from '@/components/list-row';
import { Lit } from '@/components/surface';
import { AppText, Card } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { deliveryTimeIn, useCopy } from '@/i18n';
import { money, moneySpoken } from '@/lib/format';
import type { LatestQuote, ShownQuote } from '@/lib/quotes';
import { GrowIn } from '@/components/motion-views';



/**
 * A compact provider quote: the amount received, then the total cost in dollars, and
 * "Estimated from the $X check" when the amount sits between checked amounts. Tap for details.
 */
export function QuoteCard({
  quote,
  highlight,
  featured,
  mine,
  onPress,
}: {
  quote: ShownQuote;
  highlight?: string;
  /** The top-ranked card: the lit green panel, since it's the answer (D284). */
  featured?: boolean;
  /** A company this person said they use (lib/my-companies.ts). */
  mine?: boolean;
  /** Opens the quote's detail (PRD 14.7 screen 3). */
  onPress?: () => void;
}) {
  const t = useTheme();
  const copy = useCopy();
  const q = quote;
  const estimate = q.basedOn !== null ? copy.quote.estimatedFrom(money(q.basedOn, q.send_currency).replace('.00', '')) : null;
  // How long it takes, when the company's price comes with it.
  const speed = q.delivery_time ? `${copy.quoteDetail.arrivesIn}: ${deliveryTimeIn(copy, q.delivery_time)}` : null;
  const small = useIconSize(13);
  const spoken = `${moneySpoken(q.amount_received, q.receive_currency)} ${copy.quote.arrives}, ${moneySpoken(q.total_cost, q.send_currency)} ${copy.quote.cost}${speed ? `. ${speed}` : ''}${estimate ? `. ${estimate}` : ''}${mine ? `. ${copy.companies.youUse}` : ''}`;
  const ink = featured ? t.heroText : t.text;
  const soft = featured ? t.heroMuted : t.textSecondary;
  const card = (
    <Card style={featured ? { backgroundColor: t.hero, borderColor: t.hero, boxShadow: t.shadowLift } : undefined}>
      {featured ? (
        <View pointerEvents="none" style={styles.lit}>
          <Lit />
        </View>
      ) : null}
      <View style={styles.header}>
        <AppText variant="heading" style={[styles.flex, { color: ink }]}>
          {q.provider_name}
        </AppText>
        {highlight ? (
          <AppText variant="small" style={[styles.tag, { color: featured ? t.heroText : t.primary }]}>
            {highlight}
          </AppText>
        ) : null}
      </View>

      <View
        accessible
        accessibilityLabel={spoken}>
        <AppText variant="figure" style={[featured && styles.featuredFigure, { color: featured ? t.heroText : t.moneyReceived }]}>
          {money(q.amount_received, q.receive_currency)}
        </AppText>
        <View style={styles.costRow}>
          <View style={styles.flex}>
            <AppText style={{ color: soft }}>
              {copy.quote.arrives} · {money(q.total_cost, q.send_currency)} {copy.quote.cost}
            </AppText>
            {speed ? (
              <AppText variant="small" style={{ color: soft }}>
                {speed}
              </AppText>
            ) : null}
            {estimate ? (
              <AppText variant="small" style={{ color: soft }}>
                {estimate}
              </AppText>
            ) : null}
            {mine ? (
              <View style={styles.mine}>
                <Icon pointerEvents="none" name="star.fill" size={small} tintColor={featured ? t.heroText : t.primary} fallback={null} />
                <AppText variant="small" style={{ color: soft }}>
                  {copy.companies.youUse}
                </AppText>
              </View>
            ) : null}
          </View>
          {onPress ? <Arrow color={featured ? t.heroText : undefined} /> : null}
        </View>
      </View>
    </Card>
  );
  if (!onPress) return card;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${q.provider_name}. ${spoken}.${highlight ? ` ${highlight}.` : ''}`}
      accessibilityHint={copy.quote.opensDetail}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {card}
    </Pressable>
  );
}

/**
 * "Where your money went" (PRD 5.2): the amount sent, split into what arrived, the fee,
 * the markup and any pickup charge, all in the sending currency. Every segment carries a
 * text label, so colour is never the only signal (PRD 14.5).
 */
export function CostBreakdownBar({ quote: q }: { quote: LatestQuote }) {
  const t = useTheme();
  const copy = useCopy();
  const markupCost = Math.max(0, q.total_cost - q.fee - q.pickup_charge / q.mid_market_rate);
  const pickupCost = q.pickup_charge / q.mid_market_rate;
  // What's left of the amount sent, so the segments always add up to it, even when a live
  // rate beats the daily reference rate and the markup is below zero.
  const received = Math.max(0, q.send_amount - q.fee - markupCost - pickupCost);
  // `amount`, not `value`: Reanimated's Babel plugin warns about any `x.value` inside an
  // inline style, taking it for a shared value, and this bar renders once per quote.
  const parts = [
    { key: 'received', label: copy.quote.arrived, amount: received, color: t.moneyReceived },
    { key: 'fee', label: copy.quote.fee, amount: q.fee, color: t.moneyFee },
    { key: 'markup', label: copy.quote.markup, amount: markupCost, color: t.moneyMarkup },
    { key: 'pickup', label: copy.quote.pickup, amount: pickupCost, color: t.moneyPickup },
  ].filter((p) => p.amount > 0);

  return (
    <View
      accessible
      accessibilityLabel={copy.quote.whereMoneyWent(
        parts.map((p) => `${p.label} ${moneySpoken(p.amount, q.send_currency)}`).join(', '),
      )}>
      <View style={[styles.bar, { backgroundColor: t.muted }]}>
        <GrowIn style={styles.barParts}>
          {parts.map((p) => (
            // A cost is often under 1% of the amount, too thin to see, so each part gets a
            // minimum width. The figures under the bar are exact.
            <View key={p.key} style={{ flex: p.amount, minWidth: 10, backgroundColor: p.color }} />
          ))}
        </GrowIn>
      </View>
      <View style={styles.legend}>
        {parts.map((p) => (
          <View key={p.key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: p.color }]} />
            <AppText style={styles.legendLabel}>{p.label}</AppText>
            <AppText style={styles.legendValue}>{money(p.amount, q.send_currency)}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lit: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: Radius.lg, overflow: 'hidden' },
  featuredFigure: { fontSize: 34, lineHeight: 42, letterSpacing: -1.2 },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1, gap: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  tag: { fontFamily: Fonts.semibold },
  mine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  bar: { height: 28, borderRadius: Radius.sm, overflow: 'hidden' },
  barParts: { flex: 1, flexDirection: 'row', gap: 2 },
  legend: { gap: Spacing.two, marginTop: Spacing.three },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  legendLabel: { flex: 1, fontSize: 16, lineHeight: 22 },
  legendValue: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 22, fontVariant: ['tabular-nums'] },
  dot: { width: 12, height: 12, borderRadius: 4 },
});
