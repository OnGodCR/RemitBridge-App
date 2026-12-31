import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { DoesNotTellYou } from '@/components/does-not-tell-you';
import { CompaniesArt } from '@/components/illustrations';
import { Icon } from '@/components/icon';
import { Arrow, ListGroup, ListItem } from '@/components/list-row';
import { CountrySelect } from '@/components/select-field';
import { SourceNote } from '@/components/tool';
import { AppText, Button } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { fetchCompanies, STANDING_AMOUNT, type Company } from '@/lib/companies';
import { SENDING } from '@/lib/countries';
import { money, pct } from '@/lib/format';
import { useMyCompanies } from '@/lib/my-companies';
import { prefs } from '@/lib/prefs';
import { ROUTES } from '@/lib/routes';
import { track } from '@/lib/track';

/**
 * Every company with prices from one sending country, in order of how often it pays the most
 * (lib/companies.ts). The answer to other sites' star ratings, made only of prices.
 */
const FROM = SENDING.filter((c) => ROUTES.some((r) => r.id.startsWith(`${c.code.toLowerCase()}-`)));

export default function CompaniesScreen() {
  const t = useTheme();
  const gutter = useGutter();
  const copy = useCopy();
  const c = copy.companies;
  const star = useIconSize(16);
  const mine = useMyCompanies();
  const [from, setFrom] = useState(() => (prefs.homeRoute() ?? 'us').split('-')[0].toUpperCase());
  const [tries, setTries] = useState(0);
  const key = `${from}|${tries}`;
  const [answer, setAnswer] = useState<{ key: string; list: Company[] | null } | null>(null);

  useEffect(() => track('tool_opened', { tool: 'companies' }), []);
  useEffect(() => {
    let live = true;
    fetchCompanies(from).then(
      (list) => live && setAnswer({ key, list }),
      () => live && setAnswer({ key, list: null }),
    );
    return () => {
      live = false;
    };
  }, [from, key]);

  const shown = answer?.key === key ? answer : null;
  const currency = SENDING.find((x) => x.code === from)?.currency ?? 'USD';

  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}
      contentInsetAdjustmentBehavior="automatic">
      <StatusBar style="auto" />
      <View style={styles.lead}>
        <CompaniesArt />
        <AppText muted style={styles.flex}>
          {c.intro}
        </AppText>
      </View>
      <CountrySelect
        label={copy.compare.sendFrom}
        title={copy.compare.sendFrom}
        value={from}
        options={FROM}
        covered={() => true}
        onChange={setFrom}
        tone="plain"
      />

      {!shown ? <ActivityIndicator /> : null}
      {shown && !shown.list ? (
        <>
          <AppText muted>{copy.compare.errorBody}</AppText>
          <Button label={copy.common.tryAgain} variant="secondary" onPress={() => setTries((n) => n + 1)} />
        </>
      ) : null}
      {shown?.list && !shown.list.length ? <AppText muted>{copy.compare.noPricesTitle}</AppText> : null}

      {shown?.list?.length ? (
        <>
          <ListGroup>
            {shown.list.map((x) => {
              const facts = [c.paysMost(x.first, x.routes.length), behind(c, x)].join('. ');
              const using = mine.includes(x.id);
              return (
                <ListItem
                  key={x.id}
                  onPress={() => router.push({ pathname: '/company/[id]', params: { id: x.id, from, name: x.name } })}
                  accessibilityLabel={`${x.name}. ${facts}${using ? `. ${c.using}` : ''}`}>
                  <View style={styles.text}>
                    <View style={styles.name}>
                      <AppText style={[styles.title, { color: t.text }]}>{x.name}</AppText>
                      {using ? <Icon name="star.fill" size={star} tintColor={t.primary} fallback={null} /> : null}
                    </View>
                    <AppText style={{ color: t.textSecondary }}>{c.paysMost(x.first, x.routes.length)}</AppText>
                    <AppText variant="small" muted>
                      {behind(c, x)}
                    </AppText>
                  </View>
                  <Arrow />
                </ListItem>
              );
            })}
          </ListGroup>
          <SourceNote>{c.source(money(STANDING_AMOUNT, currency).replace('.00', ''))}</SourceNote>
        </>
      ) : null}
      <DoesNotTellYou items={c.limits} />
    </ScrollView>
  );
}

/** "0.8% less than the top price, on average", or level with it. */
function behind(c: ReturnType<typeof useCopy>['companies'], x: Company): string {
  return x.behindPct < 0.05 ? c.level : c.behind(pct(x.behindPct));
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six },
  lead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
  text: { flex: 1, gap: 2 },
  name: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { fontFamily: Fonts.semibold, fontSize: 17, lineHeight: 23, flexShrink: 1 },
});
