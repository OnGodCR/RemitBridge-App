import { FUNDING_METHODS, type FundingMethod } from '@remitbridge/formula';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { DoesNotTellYou } from '@/components/does-not-tell-you';
import { Icon, type SFSymbol } from '@/components/icon';
import { MyCompanyButton } from '@/components/my-company-button';
import { GrowBar } from '@/components/motion-views';
import { CostBreakdownBar } from '@/components/quote-card';
import { Lit } from '@/components/surface';
import { AppText, Button, TextLink, useLargeText } from '@/components/ui';
import { FIGURES } from '@/constants/figures';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { countryIn, deliveryTimeIn, useCopy } from '@/i18n';
import { money, moneySpoken, pct } from '@/lib/format';
import { openPage, writeToUs } from '@/lib/links';
import { providerPage } from '@/lib/provider-pages';
import { atAmount, fetchProviderWebsite, fetchQuote, type LatestQuote } from '@/lib/quotes';
import { DELIVERY_LABELS, routeById } from '@/lib/routes';
import { noteResult } from '@/lib/rate-app';
import { track } from '@/lib/track';

/**
 * One provider's price (PRD 14.7 screen 3, cut down in D313): what arrives, a button to the
 * provider's own website, where the money goes as a bar, the cost against the UN's goal, and
 * four short facts. No check time, source or estimate label here, at Rahul's request.
 */
export default function QuoteDetail() {
  const t = useTheme();
  const gutter = useGutter();
  const copy = useCopy();
  const { id, amount, funding } = useLocalSearchParams<{ id: string; amount?: string; funding?: string }>();
  const [raw, setRaw] = useState<{ id: string; value: LatestQuote | 'missing' | 'error' } | null>(null);
  const [website, setWebsite] = useState<{ id: string; value: string | null } | null>(null);

  useEffect(() => {
    let live = true;
    fetchQuote(Number(id)).then((value) => {
      if (!live) return;
      setRaw({ id, value });
      if (typeof value === 'object') {
        track('quote_opened', { provider: value.provider_id, route: value.route_id });
        noteResult();
        // The provider's page for this route. Its website only where we know of no such page.
        const page = providerPage(value.provider_id, value.route_id);
        if (page) setWebsite({ id, value: page });
        else fetchProviderWebsite(value.provider_id).then((url) => live && setWebsite({ id, value: url }));
      }
    });
    return () => {
      live = false;
    };
  }, [id]);

  const loaded = raw?.id === id ? raw.value : null;
  const quote = useMemo(() => {
    if (!loaded || typeof loaded !== 'object') return null;
    const typed = Number(amount);
    const pays = (FUNDING_METHODS as readonly string[]).includes(funding ?? '') ? (funding as FundingMethod) : undefined;
    return typed > 0 ? atAmount(loaded, typed, pays) : { ...loaded, basedOn: null, tax: 0 };
  }, [loaded, amount, funding]);

  if (loaded === null) {
    return (
      <View style={[styles.fill, { backgroundColor: t.background }]}>
        <StatusBar style="auto" />
        <ActivityIndicator style={styles.loading} />
      </View>
    );
  }
  if (!quote) {
    return (
      <View style={[styles.fill, { backgroundColor: t.background }]}>
        <StatusBar style="auto" />
        <Stack.Screen options={{ title: copy.titles.quote }} />
        <View style={styles.content}>
          <AppText style={[styles.lede, { color: t.text }]}>
            {loaded === 'error'
              ? copy.quoteDetail.loadFailed
              : copy.quoteDetail.gone}
          </AppText>
        </View>
      </View>
    );
  }

  const q = quote;
  const route = routeById(q.route_id);
  // A live rate can beat the daily reference rate, and then the total can go below zero.
  const beatsMid = q.total_cost - q.fee - q.pickup_charge / q.mid_market_rate < 0;
  const site = website?.id === id ? website.value : undefined;

  const report = () => {
    track('price_reported', { provider: q.provider_id, route: q.route_id });
    const subject = `Price looks wrong: ${q.provider_name}, ${route?.country ?? q.route_id}`;
    const body = [
      `Quote ${q.id}: ${q.provider_name}, ${money(Number(q.basedOn ?? q.send_amount), q.send_currency)} to ${route?.country ?? q.route_id}, ${DELIVERY_LABELS[q.delivery_method]}.`,
      `Checked ${new Date(q.captured_at).toUTCString()}.`,
      '',
      'What looks wrong:',
    ].join('\n');
    writeToUs(copy, subject, body);
  };

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: t.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}
      contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: q.provider_name }} />
      <StatusBar style="auto" />

      <View style={[styles.hero, { backgroundColor: t.hero, boxShadow: t.shadowLift }]}>
        <View pointerEvents="none" style={styles.lit}>
          <Lit />
        </View>
        <AppText style={[styles.lede, { color: t.heroMuted }]}>
          {copy.quoteDetail.heading(
            money(q.send_amount, q.send_currency).replace('.00', ''),
            countryIn(copy, q.route_id.split('-')[1] ?? q.receive_currency),
          )}
        </AppText>
        <View
          accessible
          accessibilityLabel={copy.quote.spokenArrive(moneySpoken(q.amount_received, q.receive_currency), q.total_cost_pct.toFixed(1))}>
          <AppText style={[styles.figure, { color: t.heroText }]}>{money(q.amount_received, q.receive_currency)}</AppText>
          <AppText style={[styles.lede, { color: t.heroMuted }]}>
            {copy.quoteDetail.totalLine(money(q.total_cost, q.send_currency), pct(q.total_cost_pct))}
          </AppText>
        </View>
      </View>

      {q.is_promotional ? (
        <View style={[styles.callout, { backgroundColor: t.accent }]}>
          <AppText style={[styles.calloutText, { color: t.text }]}>{copy.quoteDetail.promo}</AppText>
        </View>
      ) : null}

      {/* Undefined while it loads, so the button keeps its place; null hides it. */}
      {site !== null ? (
        <Button
          label={copy.quoteDetail.visitSite(q.provider_name)}
          trailingIcon="arrow.up.right"
          loading={site === undefined}
          onPress={() => site && openPage(site)}
        />
      ) : null}

      <MyCompanyButton id={q.provider_id} />

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          {copy.quoteDetail.whereMoneyGoes}
        </AppText>
        <CostBreakdownBar quote={q} />
        {beatsMid ? <AppText muted>{copy.quoteDetail.betterThanMid}</AppText> : null}
        <CostMeter pct={q.total_cost_pct} />
      </View>

      <View style={styles.tiles}>
        {q.delivery_time ? <Tile icon="clock" label={copy.quoteDetail.arrivesIn} value={sentenceCase(deliveryTimeIn(copy, q.delivery_time))} /> : null}
        <Tile
          icon="arrow.left.arrow.right"
          label={copy.quoteDetail.rate}
          value={`1 ${q.send_currency} = ${rate(q.offered_rate)} ${q.receive_currency}`}
        />
        <Tile icon="building.columns" label={copy.quoteDetail.howArrives} value={copy.delivery[q.delivery_method]} />
        <Tile icon="creditcard" label={copy.quoteDetail.howPay} value={copy.payment[q.payment_method] ?? q.payment_method} />
      </View>

      <View>
        <TextLink
          label={copy.companies.more(q.provider_name)}
          onPress={() =>
            router.push({
              pathname: '/company/[id]',
              params: { id: q.provider_id, from: q.route_id.split('-')[0].toUpperCase(), name: q.provider_name },
            })
          }
        />
        <TextLink
          label={copy.quoteDetail.whatsMarkup}
          onPress={() => router.push({ pathname: '/glossary', params: { term: 'exchange-rate-markup' } })}
        />
        <TextLink label={copy.quoteDetail.looksWrong} onPress={report} />
      </View>

      <DoesNotTellYou items={copy.quoteDetail.limits} />
    </ScrollView>
  );
}

/** The far end of the meter, in percent. Anything dearer fills it. */
const METER_MAX = 10;

/** The total cost on a 0 to 10% scale, with a line at the UN's 3% goal (SDG 10.c), the yardstick used everywhere. */
function CostMeter({ pct: cost }: { pct: number }) {
  const t = useTheme();
  const copy = useCopy();
  const fill = Math.min(1, Math.max(0, cost / METER_MAX));
  const within = cost <= FIGURES.targetPct;
  return (
    <View style={styles.meter} accessible>
      <View>
        <View style={[styles.track, { backgroundColor: t.bar }]}>
          <GrowBar fraction={fill} style={[styles.fillBar, { backgroundColor: t.moneyMarkup }]} />
        </View>
        <View style={[styles.goal, { left: `${(FIGURES.targetPct / METER_MAX) * 100}%`, backgroundColor: t.text }]} />
      </View>
      <AppText muted>
        {(within ? copy.quoteDetail.withinTarget : copy.quoteDetail.overTarget)(FIGURES.targetPct)}
      </AppText>
    </View>
  );
}

/** One fact as a small card: a symbol, what it is, and the answer. */
function Tile({ icon, label, value }: { icon: SFSymbol; label: string; value: string }) {
  const t = useTheme();
  const size = useIconSize(20);
  const large = useLargeText();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.tile, large && styles.tileWide, { backgroundColor: t.card, borderColor: t.border, boxShadow: t.shadowSoft }]}>
      <Icon pointerEvents="none" name={icon} size={size} weight="medium" tintColor={t.primary} fallback={null} />
      <AppText variant="small" muted>
        {label}
      </AppText>
      <AppText style={styles.tileValue}>{value}</AppText>
    </View>
  );
}

/** The engine stores speeds in lower case ("under an hour"). */
const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const rate = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n >= 100 ? 2 : 4 });

const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { marginVertical: Spacing.four },
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six },
  hero: { borderRadius: Radius.lg, padding: Spacing.four, gap: Spacing.two },
  lit: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: Radius.lg, overflow: 'hidden' },
  figure: { fontFamily: Fonts.semibold, fontSize: 38, lineHeight: 46, letterSpacing: -1.2, fontVariant: ['tabular-nums'] },
  lede: { fontSize: 16, lineHeight: 23 },
  callout: { borderRadius: Radius.lg, padding: Spacing.three },
  calloutText: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 23 },
  section: { gap: Spacing.three },
  meter: { gap: Spacing.two, marginTop: Spacing.two },
  track: { height: 10, borderRadius: Radius.pill, overflow: 'hidden' },
  fillBar: { height: 10, borderRadius: Radius.pill },
  goal: { position: 'absolute', top: -4, width: 2, height: 18 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  tileWide: { flexBasis: '100%' },
  tileValue: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 22 },
});
