import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CurrencyPair } from '@/components/currency-pair';
import { ConverterArt } from '@/components/illustrations';
import { Answer, Breakdown, Field, Fields, Section, SourceNote, ToolScreen } from '@/components/tool';
import { AppText, TextLink } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { dayIn, useCopy, useLanguage } from '@/i18n';
import { availableRoutes, useAvailability } from '@/lib/availability';
import { CURRENCIES } from '@/lib/currencies';
import { money } from '@/lib/format';
import { keepRate, keptRate, useMidRate } from '@/lib/fx';
import { openCompare } from '@/lib/open-compare';
import { prefs } from '@/lib/prefs';
import { ROUTES } from '@/lib/routes';
import { track } from '@/lib/track';

/**
 * Currency converter: any two of our currencies at the mid-market rate, either way round, with
 * the day the rate is for. The last rate for each pair stays on the phone, so it works with no
 * signal and says which day it's from. It never suggests anyone will get this rate: the note
 * says companies give less, and Compare is one tap away when we price that pair.
 */
const known = (code?: string) => (CURRENCIES.some((c) => c.code === code) ? code! : null);

/** The last pair used; before that, the person's own route. */
function startingPair(): [string, string] {
  const [from, to] = (prefs.converter() ?? '').split('|');
  if (known(from) && known(to)) return [from, to];
  const home = ROUTES.find((r) => r.id === prefs.homeRoute()) ?? ROUTES[0];
  return [known(home.sendCurrency) ?? 'USD', known(home.receiveCurrency) ?? 'MXN'];
}

const TABLE = [1, 10, 50, 100, 500, 1000];

export default function ConverterScreen() {
  const copy = useCopy();
  const c = copy.converter;
  const { language } = useLanguage();
  const [amount, setAmount] = useState('100');
  const [[from, to], setPair] = useState(startingPair);
  const live = useMidRate(from, to);
  const availability = useAvailability();

  useEffect(() => track('tool_opened', { tool: 'converter' }), []);
  useEffect(() => prefs.setConverter(`${from}|${to}`), [from, to]);
  useEffect(() => {
    if (live.state === 'ready') keepRate(from, to, { rate: live.rate, date: live.date, source: live.source });
  }, [live, from, to]);

  const kept = live.state === 'error' ? keptRate(from, to) : null;
  const fx = live.state === 'ready' ? live : kept;
  const typed = Number(amount);
  const route = availableRoutes(availability).find((r) => r.sendCurrency === from && r.receiveCurrency === to);

  return (
    <ToolScreen intro={c.intro} art={<ConverterArt />}>
      <View style={styles.top}>
        <Fields>
          <Field label={c.amount} unit={from} value={amount} onChange={setAmount} last />
        </Fields>
        <CurrencyPair from={from} to={to} onChange={(f, x) => setPair([f, x])} />
      </View>

      {live.state === 'loading' ? <ActivityIndicator /> : null}
      {live.state === 'error' && !kept ? <AppText muted>{copy.fairRate.rateFailed}</AppText> : null}

      {fx ? (
        <>
          <Answer
            label={c.isWorth(money(typed || 0, from))}
            value={money((typed || 0) * fx.rate, to)}
            note={`1 ${from} = ${rate(fx.rate)} ${to}`}
          />
          {kept ? <AppText muted>{c.offline(dayIn(language, kept.date))}</AppText> : null}
          <SourceNote>
            {copy.fairRate.source(fx.source, dayIn(language, fx.date))} {c.lessThanThis}
          </SourceNote>
          <View>
            {route ? (
              <TextLink
                label={c.compare}
                onPress={() => openCompare({ routeId: route.id, amount: typed > 0 ? typed : undefined })}
              />
            ) : null}
            <TextLink label={c.history} onPress={() => router.push({ pathname: '/rate-history', params: { from, to } })} />
          </View>
          <Section title={c.table}>
            <Breakdown rows={TABLE.map((n) => ({ label: money(n, from).replace(/\.00$/, ''), value: money(n * fx.rate, to) }))} />
          </Section>
        </>
      ) : null}
    </ToolScreen>
  );
}

/** Enough digits to be useful both ways round: 85.72 rupees a dollar, 0.01167 dollars a rupee. */
const rate = (n: number) => n.toLocaleString('en-US', n >= 1 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 });

const styles = StyleSheet.create({
  top: { gap: Spacing.two },
});
