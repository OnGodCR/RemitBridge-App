import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { DoesNotTellYou } from '@/components/does-not-tell-you';
import { FlagSlot } from '@/components/flag';
import { Arrow, ListGroup, ListItem } from '@/components/list-row';
import { MyCompanyButton } from '@/components/my-company-button';
import { Answer, SourceNote } from '@/components/tool';
import { AppText, Button, TextLink } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useTheme } from '@/hooks/use-theme';
import { countryIn, useCopy } from '@/i18n';
import { fetchCompanies, COMPANY_SENDERS, REGISTERS, standingAmount, type Company } from '@/lib/companies';
import { SENDING } from '@/lib/countries';
import { money, pct } from '@/lib/format';
import { openPage } from '@/lib/links';
import { openCompare } from '@/lib/open-compare';
import { fetchProviderWebsite } from '@/lib/quotes';
import { track } from '@/lib/track';

/** The CFPB's page on cancelling, and where it takes complaints (read 2026-12-31). */
const CANCEL = 'https://www.consumerfinance.gov/ask-cfpb/can-i-cancel-an-international-money-transfer-en-1737/';
const COMPLAIN = 'https://www.consumerfinance.gov/complaint/';

/**
 * One company: how its prices stand on every route we check, its own website, where to look
 * up its license, and what to do when a transfer goes wrong.
 */
export default function CompanyScreen() {
  const t = useTheme();
  const gutter = useGutter();
  const copy = useCopy();
  const c = copy.companies;
  const { id, from = 'US', name = '' } = useLocalSearchParams<{ id: string; from?: string; name?: string }>();
  const key = `${id}|${from}`;
  const [data, setData] = useState<{ key: string; company: Company | null; site: string | null } | null>(null);

  useEffect(() => {
    let live = true;
    track('company_opened', { provider: id });
    Promise.all([fetchCompanies(from).catch(() => null), fetchProviderWebsite(id).catch(() => null)]).then(
      ([list, site]) => live && setData({ key, company: list?.find((x) => x.id === id) ?? null, site }),
    );
    return () => {
      live = false;
    };
  }, [id, from, key]);

  const shown = data?.key === key ? data : null;
  const company = shown?.company;
  const title = company?.name ?? name;
  const register = REGISTERS[from];
  const currency = SENDING.find((x) => x.code === from)?.currency ?? 'USD';
  const site = shown?.site;

  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}
      contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title }} />
      <StatusBar style="auto" />

      {!shown ? <ActivityIndicator /> : null}
      {company ? (
        <Answer
          label={c.sendingFrom(countryIn(copy, from))}
          value={c.paysMost(company.first, company.routes.length)}
          note={company.behindPct < 0.05 ? c.level : c.behind(pct(company.behindPct))}
        />
      ) : shown && COMPANY_SENDERS.some((x) => x.code === from) ? (
        <AppText muted>{copy.compare.noPricesTitle}</AppText>
      ) : null}

      <View style={styles.actions}>
        <MyCompanyButton id={id} />
        {site ? (
          <Button label={copy.quoteDetail.visitSite(title)} variant="secondary" trailingIcon="arrow.up.right" onPress={() => openPage(site)} />
        ) : null}
      </View>

      {company ? (
        <View style={styles.routes}>
          <ListGroup title={c.byCountry}>
            {[...company.routes]
              .map((r) => ({ ...r, code: r.routeId.split('-')[1] ?? '' }))
              .map((r) => ({ ...r, country: countryIn(copy, r.code) }))
              .sort((a, b) => a.country.localeCompare(b.country))
              .map((r) => (
                <ListItem
                  key={r.routeId}
                  onPress={() => openCompare({ routeId: r.routeId, amount: standingAmount(from) })}
                  accessibilityLabel={`${r.country}. ${c.place(r.place, r.of)}. ${money(r.received, r.currency)}`}>
                  <FlagSlot code={r.code} />
                  <View style={styles.text}>
                    <AppText style={[styles.title, { color: t.text }]}>{r.country}</AppText>
                    <AppText variant="small" style={{ color: r.place === 1 ? t.primary : t.textSecondary }}>
                      {c.place(r.place, r.of)}
                    </AppText>
                  </View>
                  <AppText style={styles.figure}>{money(r.received, r.currency)}</AppText>
                  <Arrow />
                </ListItem>
              ))}
          </ListGroup>
          <SourceNote>{c.source(money(standingAmount(from), currency).replace('.00', ''))}</SourceNote>
        </View>
      ) : null}

      {register ? (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            {c.licensed}
          </AppText>
          <AppText muted>{c.licensedBody}</AppText>
          <TextLink external label={c.register(register.name)} onPress={() => openPage(register.url)} />
        </View>
      ) : null}

      {/* The cancel right and the CFPB are US law, so only for money sent from the US. */}
      {from === 'US' ? (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            {c.trouble}
          </AppText>
          <AppText muted>{c.cancel}</AppText>
          <View>
            <TextLink external label={c.cancelLink} onPress={() => openPage(CANCEL)} />
            <TextLink external label={c.complain} onPress={() => openPage(COMPLAIN)} />
          </View>
        </View>
      ) : null}

      <DoesNotTellYou items={c.limits} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six },
  actions: { gap: Spacing.two },
  routes: { gap: Spacing.three },
  section: { gap: Spacing.two },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 21 },
  figure: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 21, fontVariant: ['tabular-nums'] },
});
