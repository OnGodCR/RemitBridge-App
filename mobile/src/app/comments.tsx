import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ListGroup } from '@/components/list-row';
import { AppText, Segmented, TextLink } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { EnglishOnly } from '@/i18n';
import { supabase } from '@/lib/supabase';

/**
 * Comments on RemitTok, to keep or take down (D281). Admins only: the database functions
 * refuse anyone else. Two reports hide a comment by themselves, so what's waiting here is
 * already out of sight, and Keep puts it back for good.
 */
interface Reviewed {
  id: string;
  video_id: string;
  name: string;
  body: string;
  state: 'shown' | 'hidden' | 'approved';
  reports: number;
  created_at: string;
}
type Action = 'keep' | 'hide' | 'remove' | 'ban';

const FILTERS = [
  { value: 'waiting', label: 'Needs a look' },
  { value: 'all', label: 'All' },
];

const waiting = (c: Reviewed) => c.state === 'hidden' || (c.state === 'shown' && c.reports > 0);

async function fetchReview(): Promise<Reviewed[] | 'error'> {
  if (!supabase) return 'error';
  const { data, error } = await supabase.rpc('remittok_review');
  return error ? 'error' : ((data ?? []) as Reviewed[]);
}

function CommentsScreen() {
  const t = useTheme();
  const [filter, setFilter] = useState('waiting');
  const [rows, setRows] = useState<Reviewed[] | 'error' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => setRows(await fetchReview()), []);

  useEffect(() => {
    let live = true;
    fetchReview().then((value) => live && setRows(value));
    return () => {
      live = false;
    };
  }, []);

  const act = async (id: string, action: Action) => {
    if (!supabase) return;
    const { error } = await supabase.rpc('remittok_moderate', { p_comment: id, p_action: action });
    if (error) Alert.alert('That didn’t save', 'Pull down to refresh, then try again.');
    load();
  };
  const confirm = (c: Reviewed, action: 'remove' | 'ban') =>
    Alert.alert(
      action === 'ban' ? `Stop ${c.name} from commenting?` : 'Delete this comment?',
      action === 'ban' ? 'Everything they wrote is deleted, and their account can’t comment again.' : c.body,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: action === 'ban' ? 'Stop them' : 'Delete', style: 'destructive', onPress: () => act(c.id, action) },
      ],
    );

  const shown = Array.isArray(rows) ? rows.filter((c) => filter === 'all' || waiting(c)) : [];
  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }>
      <StatusBar style="auto" />
      <Segmented options={FILTERS} value={filter} onChange={setFilter} />
      {rows === null ? <ActivityIndicator /> : null}
      {rows === 'error' ? <AppText muted>Comments didn’t load. Pull down to try again.</AppText> : null}
      {Array.isArray(rows) && !shown.length ? <AppText muted>{filter === 'all' ? 'No comments yet.' : 'Nothing needs a look.'}</AppText> : null}
      {shown.length ? (
        <ListGroup>
          {shown.map((c) => (
            <View key={c.id} style={[styles.row, { borderBottomColor: t.border }]}>
              <AppText variant="label">{c.name}</AppText>
              <AppText>{c.body}</AppText>
              <AppText variant="small" muted>
                {new Date(c.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · {c.video_id} ·{' '}
                {c.state} · {Number(c.reports) === 1 ? '1 report' : `${c.reports} reports`}
              </AppText>
              <View style={styles.actions}>
                {c.state !== 'approved' ? <TextLink label="Keep" arrow={false} onPress={() => act(c.id, 'keep')} /> : null}
                {c.state !== 'hidden' ? <TextLink label="Hide" arrow={false} onPress={() => act(c.id, 'hide')} /> : null}
                <TextLink label="Delete" arrow={false} onPress={() => confirm(c, 'remove')} />
                <TextLink label="Stop this person" arrow={false} onPress={() => confirm(c, 'ban')} />
              </View>
            </View>
          ))}
        </ListGroup>
      ) : null}
    </ScrollView>
  );
}

/** Admin-only, so English whatever the app's language (DECISIONS.md D69). */
export default function CommentsScreenRoute() {
  return (
    <EnglishOnly>
      <CommentsScreen />
    </EnglishOnly>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  row: { paddingVertical: Spacing.two, gap: Spacing.one, borderBottomWidth: StyleSheet.hairlineWidth },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.three },
});
