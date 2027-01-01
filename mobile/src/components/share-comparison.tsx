import type { FundingMethod } from '@remitbridge/formula';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { AppText, Button } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useIconSize } from '@/hooks/use-icon-size';
import { useTheme } from '@/hooks/use-theme';
import { countryIn, useCopy, useLanguage } from '@/i18n';
import { announce } from '@/lib/announce';
import type { QuotesResult } from '@/lib/quotes';
import type { DeliveryMethod, Route } from '@/lib/routes';
import { canSharePicture, FEWEST, mayLeaveApp, pictureWords, shareApp, shareMessage, sharePicture, topThree } from '@/lib/share-compare';
import { track } from '@/lib/track';

/**
 * Share under the Compare results (DECISIONS.md D344). Every tap loads the newest published
 * prices first; if that fails, or too few were checked in the last day, it says so and offers
 * a link to the app instead. With one company, with prices that may
 * only be shown in the app, or on a build that can't send a picture, it
 * shares that link straight away. Hidden where there are no prices.
 */
export function ShareComparison({
  route,
  amount,
  method,
  funding,
  result,
  reload,
}: {
  route: Route;
  amount: number;
  method: DeliveryMethod;
  funding: FundingMethod;
  result: QuotesResult | null;
  /** The newest prices, or null when they couldn't be had or the choice changed meanwhile. */
  reload: () => Promise<QuotesResult | null>;
}) {
  const t = useTheme();
  const copy = useCopy();
  const { language } = useLanguage();
  const iconSize = useIconSize(17);
  const key = `${route.id}|${amount}|${method}`;
  const [state, setState] = useState<{ key: string; value: 'busy' | 'offline' | 'old' | 'failed' } | null>(null);
  const current = state?.key === key ? state.value : null;
  const busy = useRef(false);

  if (result?.kind !== 'ok') return null;
  const prices = result.standing.filter((q) => q.payment_method === funding);
  if (prices.length === 0) return null;
  const picture = canSharePicture() && prices.filter(mayLeaveApp).length >= FEWEST;

  const shareLink = () => {
    track('app_shared', { from: 'compare' }, { account: false });
    return shareApp(copy);
  };

  const share = async () => {
    if (busy.current) return;
    if (!picture) return shareLink();
    busy.current = true;
    // The route only: never the amount, the account or who it went to.
    track('compare_shared', { route: route.id }, { account: false });
    setState({ key, value: 'busy' });
    const problem = await send().catch(() => 'failed' as const);
    busy.current = false;
    setState(problem ? { key, value: problem } : null);
    if (problem) announce(copy.share[problem]);
  };

  const send = async (): Promise<'offline' | 'old' | null> => {
    const newest = await reload();
    if (!newest) return 'offline';
    const top = topThree(newest, amount, funding);
    if (top.length < FEWEST) return 'old';
    const country = countryIn(copy, route.id.split('-')[1]);
    await sharePicture(pictureWords(top, { country, method, copy, language }), shareMessage(top[0], country, copy));
    return null;
  };

  return (
    <View style={{ gap: Spacing.two }}>
      <Button
        label={copy.share.button}
        variant="secondary"
        loading={current === 'busy'}
        icon={<Icon name="square.and.arrow.up" size={iconSize} tintColor={t.primary} fallback={null} />}
        onPress={share}
      />
      {current && current !== 'busy' ? (
        <>
          <AppText variant="small" muted>
            {copy.share[current]}
          </AppText>
          <Button label={copy.share.linkInstead} variant="plain" onPress={shareLink} />
        </>
      ) : null}
    </View>
  );
}
