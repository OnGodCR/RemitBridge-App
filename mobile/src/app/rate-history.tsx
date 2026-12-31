import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { CurrencyPair } from '@/components/currency-pair';
import { RateHistoryArt } from '@/components/illustrations';
import { LineChart } from '@/components/line-chart';
import { Breakdown, Section, SourceNote, ToolScreen } from '@/components/tool';
import { AppText, Segmented } from '@/components/ui';
import { dayIn, useCopy, useLanguage } from '@/i18n';
import { CURRENCIES } from '@/lib/currencies';
import { daysAgo, FX_SOURCE, fetchRateSeries, today, type RatePoint } from '@/lib/fx';
import { track } from '@/lib/track';

/**
 * Rate history (the website's /rate-history, DECISIONS.md D58): the mid-market rate for a
 * pair, one point per day. The website charts its own stored table; the app asks
 * Frankfurter for the range directly, so every pair has a full history from day one.
 *
 * The chart is components/line-chart.tsx, shared with the quote detail.
 */
const PERIODS = [
  { value: '7', label: '1W' },
  { value: '30', label: '1M' },
  { value: '90', label: '3M' },
  { value: '180', label: '6M' },
  { value: '365', label: '1Y' },
];

// Below 1 (a rupee in dollars), four digits that mean something rather than four decimals.
const fmt = (n: number) =>
  n.toLocaleString('en-US', n >= 1 ? { maximumFractionDigits: n >= 100 ? 2 : 4 } : { maximumSignificantDigits: 4 });
const known = (code: string | undefined, otherwise: string) => (CURRENCIES.some((c) => c.code === code) ? code! : otherwise);

export default function RateHistoryScreen() {
  const copy = useCopy();
  const r = copy.rateHistory;
  const { language } = useLanguage();
  const day = (d: string) => dayIn(language, d);
  // The converter opens it on its own pair.
  const p = useLocalSearchParams<{ from?: string; to?: string }>();
  const [from, setFrom] = useState(() => known(p.from, 'USD'));
  const [to, setTo] = useState(() => known(p.to, 'MXN'));
  const [days, setDays] = useState('90');
  const key = `${from}|${to}|${days}`;
  const [answer, setAnswer] = useState<{ key: string; points: RatePoint[] | 'error' } | null>(null);

  useEffect(() => track('tool_opened', { tool: 'rate_history' }), []);

  useEffect(() => {
    let live = true;
    fetchRateSeries(from, to, daysAgo(Number(days)), today()).then(
      (points) => live && setAnswer({ key, points }),
      () => live && setAnswer({ key, points: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [from, to, days, key]);

  const points = answer?.key === key && answer.points !== 'error' ? answer.points : null;
  const failed = answer?.key === key && answer.points === 'error';
  const first = points?.[0];
  const last = points?.[points.length - 1];
  const change = first && last ? ((last.rate - first.rate) / first.rate) * 100 : 0;

  return (
    <ToolScreen intro={r.intro} art={<RateHistoryArt />}>
      <Section title={r.pair}>
        <CurrencyPair
          from={from}
          to={to}
          onChange={(f, x) => {
            setFrom(f);
            setTo(x);
          }}
        />
        <Segmented options={PERIODS} value={days} onChange={setDays} />
      </Section>

      {!points && !failed ? <ActivityIndicator /> : null}
      {failed ? <AppText muted>{r.failed}</AppText> : null}
      {points && points.length < 2 ? <AppText muted>{r.notEnough}</AppText> : null}

      {points && points.length >= 2 && first && last ? (
        <>
          <LineChart points={points.map((p) => ({ date: p.date, value: p.rate }))} unit={r.perOne(to, from)} format={fmt} />
          <Breakdown
            rows={[
              { label: r.latest(day(last.date)), value: fmt(last.rate), strong: true },
              {
                label: r.change(day(first.date)),
                value: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
              },
              { label: r.highest, value: fmt(Math.max(...points.map((p) => p.rate))) },
              { label: r.lowest, value: fmt(Math.min(...points.map((p) => p.rate))) },
            ]}
          />
          <SourceNote>
            {r.source(points.length, FX_SOURCE)}
          </SourceNote>
        </>
      ) : null}
    </ToolScreen>
  );
}
