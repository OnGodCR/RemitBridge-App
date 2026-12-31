import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icon';

import type { FundingMethod } from '@remitbridge/formula';

import { ChoiceList } from '@/components/choice-list';
import { AppText, Button } from '@/components/ui';
import { Fonts, MinTapTarget, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useTheme } from '@/hooks/use-theme';
import { countryIn, useCopy, useLanguage } from '@/i18n';
import { money } from '@/lib/format';
import { ALERT_KINDS, alertKindsReady, createAlert, startingTarget, targetStep, type AlertKind, type CreateResult } from '@/lib/rate-alerts';
import { ROUTES, type DeliveryMethod } from '@/lib/routes';
import { track } from '@/lib/track';

/**
 * Turning on a rate alert (DECISIONS.md D113), opened from Compare with the best price
 * from our latest check of the route, the checked amount, the method and how it's paid. The
 * target starts a little above it; − and + move it in round steps.
 */
export default function AlertScreen() {
  const p = useLocalSearchParams<{
    route: string;
    amount: string;
    method: DeliveryMethod;
    funding: FundingMethod;
    best: string;
    currency: string;
    provider: string;
  }>();
  const t = useTheme();
  const gutter = useGutter();
  const copy = useCopy();
  const a = copy.alerts;
  const { language } = useLanguage();
  const best = Number(p.best);
  const amount = Number(p.amount);
  const step = targetStep(best);
  const [target, setTarget] = useState(() => startingTarget(best));
  const [kind, setKind] = useState<AlertKind>('target');
  const [kinds, setKinds] = useState(false);
  useEffect(() => {
    let live = true;
    alertKindsReady().then(
      (ready) => live && setKinds(ready),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, []);
  const [state, setState] = useState<'idle' | 'busy' | CreateResult>('idle');
  const country = countryIn(copy, (p.route ?? '').split('-')[1] ?? '');
  const sendCurrency = ROUTES.find((r) => r.id === p.route)?.sendCurrency ?? 'USD';
  const turnOn = async () => {
    setState('busy');
    const result = await createAlert({
      routeId: p.route,
      amount,
      method: p.method,
      funding: p.funding ?? 'bank_account',
      target: kind === 'target' ? target : best,
      kind,
      language: language.code,
      // Push only (D148): WhatsApp alerts would be messages we start, which Meta charges for.
      channel: 'push',
    });
    if (result === 'signed_out') {
      setState('idle');
      Alert.alert(a.signInTitle, a.signInBody, [
        { text: copy.common.notNow, style: 'cancel' },
        { text: copy.common.signIn, onPress: () => router.push('/sign-in') },
      ]);
      return;
    }
    setState(result);
    if (result === 'on') track('rate_alert_on', { route: p.route, method: p.method, kind });
  };

  const message =
    state === 'denied'
      ? a.denied
      : state === 'unavailable'
        ? a.unavailable
        : state === 'limit'
          ? a.limit
          : state === 'error'
            ? a.failed
            : null;

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]} contentInsetAdjustmentBehavior="automatic">
      <StatusBar style="auto" />
      <AppText style={[styles.intro, { color: t.text }]}>
        {kind === 'target' && !kinds
          ? a.intro(money(amount, sendCurrency).replace('.00', ''), country)
          : copy.saved.amountTo(money(amount, sendCurrency).replace('.00', ''), country)}
      </AppText>

      {kinds && state !== 'on' ? (
        <View style={styles.kinds}>
          <AppText muted>{a.tellMe}</AppText>
          <ChoiceList label={a.tellMe} options={ALERT_KINDS.map((k) => ({ value: k, label: a.kinds[k] }))} value={kind} onChange={setKind} />
        </View>
      ) : null}

      {kind === 'target' ? (
        <View style={styles.stepper}>
          <Step icon="minus" label={a.less} onPress={() => setTarget((x) => Math.max(step, x - step))} />
          <AppText
            style={[styles.target, { color: t.primary }]}
            accessibilityLiveRegion="polite"
            adjustsFontSizeToFit
            numberOfLines={1}>
            {money(target, p.currency)}
          </AppText>
          <Step icon="plus" label={a.more} onPress={() => setTarget((x) => x + step)} />
        </View>
      ) : null}

      <AppText muted style={styles.center}>
        {a.latest(money(best, p.currency), p.provider ?? '')}
      </AppText>
      <AppText variant="small" muted style={styles.center}>
        {kind === 'target' ? a.often : a.howOften[kind]}
      </AppText>

      {state === 'on' ? (
        <View style={[styles.done, { backgroundColor: t.accent }]}>
          <AppText style={{ color: t.accentForeground, fontFamily: Fonts.semibold }}>{a.on}</AppText>
          <Button label={a.yours} variant="secondary" trailingIcon="arrow.right" onPress={() => router.replace('/saved')} />
        </View>
      ) : (
        <Button label={a.turnOn} icon={<Icon name="bell.fill" size={17} tintColor={t.primaryForeground} fallback={null} />} loading={state === 'busy'} onPress={turnOn} />
      )}
      {message ? <AppText style={{ color: t.destructive }}>{message}</AppText> : null}
    </ScrollView>
  );
}

/** A round − or + button, chunky like the rest. */
function Step({ icon, label, onPress }: { icon: 'minus' | 'plus'; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.step,
        { backgroundColor: pressed ? t.muted : t.card, borderColor: t.border, boxShadow: t.shadowSoft },
      ]}>
      <Icon name={icon} size={22} weight="bold" tintColor={t.primary} fallback={null} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six },
  intro: { fontFamily: Fonts.semibold, fontSize: 22, lineHeight: 29, textAlign: 'center', marginTop: Spacing.three },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  step: { width: MinTapTarget + 12, height: MinTapTarget + 12, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  target: { flexShrink: 1, fontFamily: Fonts.bold, fontSize: 40, lineHeight: 48, fontVariant: ['tabular-nums'] },
  center: { textAlign: 'center' },
  kinds: { gap: Spacing.two },
  via: { gap: Spacing.two },
  done: { borderRadius: 16, padding: Spacing.three, gap: Spacing.three },
});
