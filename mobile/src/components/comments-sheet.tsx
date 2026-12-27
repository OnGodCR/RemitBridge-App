import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, FlatList, Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePostDate } from '@/components/blog';
import { Icon } from '@/components/icon';
import { AppText, Button } from '@/components/ui';
import { Colors, Fonts, MinTapTarget, Radius, Spacing } from '@/constants/theme';
import { useCopy } from '@/i18n';
import { useIsAdmin } from '@/lib/admin';
import { announce } from '@/lib/announce';
import { useAuth } from '@/lib/auth';
import { prefs } from '@/lib/prefs';
import type { Video } from '@/lib/remittok';
import { askToSignIn, blockAuthor, deleteComment, loadComments, postComment, reportComment, unblockAll, useCounts, type Comment, type Refusal } from '@/lib/remittok-social';

/** Dark like the video it sits over, whatever the phone's setting. */
const c = Colors.dark;

/**
 * The comments on a video (D281), over the lower part of it while it keeps playing. A plain
 * view and not a Modal: a Modal is its own window on Android, where the keyboard's height
 * isn't reported, and the box to type in ended up behind the keys.
 */
export function CommentsSheet({ video, onClose }: { video: Video; onClose: () => void }) {
  const copy = useCopy();
  const r = copy.remittok;
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const total = useCounts(video.id)?.comments ?? 0;
  const [comments, setComments] = useState<Comment[] | 'failed' | null>(null);
  const [blocked, setBlocked] = useState(0);
  const [tries, setTries] = useState(0);
  const user = session?.user.id;

  useEffect(() => {
    let here = true;
    loadComments(video.id).then(
      (found) => {
        if (!here) return;
        setComments(found?.comments ?? 'failed');
        setBlocked(found?.blocked ?? 0);
      },
      () => here && setComments('failed'),
    );
    return () => {
      here = false;
    };
  }, [video.id, tries, user]);
  const reload = useCallback(() => setTries((n) => n + 1), []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  const reduced = useReducedMotion();
  const drop = useSharedValue(reduced ? 0 : 60);
  useEffect(() => {
    drop.set(withTiming(0, { duration: 180 }));
  }, [drop]);
  const keyboard = useAnimatedKeyboard();
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: drop.get() }], marginBottom: keyboard.height.value }));
  const foot = useAnimatedStyle(() => ({ paddingBottom: Math.max(insets.bottom - keyboard.height.value, 0) + Spacing.two }));

  const takeOut = (id: string) => setComments((now) => (Array.isArray(now) ? now.filter((x) => x.id !== id) : now));
  const failed = () => Alert.alert(r.refused.failed);

  const options = (item: Comment) => {
    const cancel = { text: r.cancel, style: 'cancel' as const };
    if (item.mine) {
      Alert.alert(r.deleteTitle, item.body, [
        cancel,
        { text: r.delete, style: 'destructive', onPress: async () => ((await deleteComment(video.id, item.id)) ? takeOut(item.id) : failed()) },
      ]);
      return;
    }
    if (!session) return askToSignIn(copy, onClose);
    Alert.alert(item.name, r.optionsBody, [
      {
        text: r.report,
        onPress: async () => {
          if (!(await reportComment(item.id))) return failed();
          // Gone for whoever reported it straight away, whatever we decide.
          takeOut(item.id);
          Alert.alert(r.reportedTitle, r.reportedBody);
        },
      },
      // Ours can't be hidden, so it isn't offered.
      ...(item.official ? [] : [{ text: r.hidePerson, onPress: async () => ((await blockAuthor(item.id)) ? reload() : failed()) }]),
      cancel,
    ]);
  };

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={onClose}>
      <Pressable style={styles.above} onPress={onClose} accessibilityRole="button" accessibilityLabel={r.closeComments} />
      <Animated.View style={[styles.sheet, sheet]}>
        <View style={styles.head}>
          <AppText accessibilityRole="header" style={styles.heading}>
            {r.commentsTitle(total)}
          </AppText>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={r.closeComments} style={styles.tap}>
            <Icon name="xmark" size={18} tintColor={c.text} fallback={null} />
          </Pressable>
        </View>
        {comments === null ? (
          <View style={styles.message}>
            <ActivityIndicator color={c.text} accessibilityLabel={r.commentsLoading} />
          </View>
        ) : comments === 'failed' ? (
          <View style={styles.message}>
            <AppText style={styles.messageText}>{r.commentsFailed}</AppText>
            <Button
              label={copy.common.tryAgain}
              variant="inverse"
              onPress={() => {
                setComments(null);
                reload();
              }}
            />
          </View>
        ) : (
          <FlatList
            data={comments}
            keyExtractor={(item) => item.id}
            style={styles.fill}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<AppText style={[styles.messageText, styles.empty]}>{r.noComments}</AppText>}
            ListFooterComponent={
              blocked ? (
                <Pressable
                  accessibilityRole="button"
                  style={styles.unhide}
                  onPress={async () => ((await unblockAll()) ? reload() : failed())}>
                  <AppText style={styles.quiet}>{r.hidden(blocked)}</AppText>
                  <AppText style={styles.link}>{r.showAgain}</AppText>
                </Pressable>
              ) : null
            }
            renderItem={({ item }) => <Row item={item} onOptions={() => options(item)} />}
          />
        )}
        <Animated.View style={[styles.foot, foot]}>
          {session ? (
            <Composer
              video={video}
              onPosted={(posted) => setComments((now) => [posted, ...(Array.isArray(now) ? now : [])])}
            />
          ) : (
            <Pressable accessibilityRole="button" onPress={() => askToSignIn(copy, onClose)} style={[styles.input, styles.fake]}>
              <AppText style={styles.quiet}>{r.signInTitle}</AppText>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function Row({ item, onOptions }: { item: Comment; onOptions: () => void }) {
  const r = useCopy().remittok;
  const date = usePostDate();
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <View style={styles.by}>
          <AppText style={styles.name}>{item.name}</AppText>
          {item.official ? <Icon name="checkmark.circle.fill" size={14} tintColor={c.primary} fallback={null} /> : null}
          <AppText style={styles.when}>{date(localDay(item.created_at))}</AppText>
        </View>
        <AppText style={styles.body}>{item.body}</AppText>
      </View>
      <Pressable onPress={onOptions} accessibilityRole="button" accessibilityLabel={r.optionsFor(item.name)} style={styles.tap}>
        <Icon name="ellipsis" size={18} tintColor={c.textSecondary} fallback={null} />
      </Pressable>
    </View>
  );
}

/** The day it was written where the reader is, as YYYY-MM-DD. */
function localDay(at: string) {
  const d = new Date(at);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

function Composer({ video, onPosted }: { video: Video; onPosted: (c: Comment) => void }) {
  const r = useCopy().remittok;
  // Asked for here and never filled in from the account: a comment is public, a name isn't.
  const [typed, setName] = useState(prefs.commentName() ?? '');
  const [settled, setNamed] = useState(!!typed);
  // An admin always writes as us: the database puts this name on it whatever is sent.
  const admin = useIsAdmin();
  const name = admin ? 'RemitBridge Labs' : typed;
  const named = admin || settled;
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Refusal | null>(null);
  const ready = !!body.trim() && !!name.trim() && !busy;

  const post = async () => {
    if (!ready) return;
    setBusy(true);
    setProblem(null);
    const result = await postComment(video.id, name, body).catch(() => 'failed' as const);
    setBusy(false);
    if (typeof result === 'string') {
      setProblem(result);
      if (result === 'name') setNamed(false);
      announce(r.refused[result]);
      return;
    }
    setBody('');
    setNamed(true);
    Keyboard.dismiss();
    onPosted(result);
    announce(r.posted);
  };

  return (
    <View style={styles.composer}>
      {problem ? <AppText style={styles.problem}>{r.refused[problem]}</AppText> : null}
      {named ? (
        <Pressable accessibilityRole="button" disabled={admin} onPress={() => setNamed(false)} style={styles.as}>
          <AppText style={styles.quiet}>{r.commentingAs(name.trim())}</AppText>
        </Pressable>
      ) : (
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={24}
          autoComplete="off"
          autoCorrect={false}
          placeholder={r.namePlaceholder}
          placeholderTextColor={c.textSecondary}
          accessibilityLabel={r.namePlaceholder}
          style={styles.input}
        />
      )}
      <View style={styles.write}>
        <TextInput
          value={body}
          onChangeText={setBody}
          maxLength={300}
          multiline
          placeholder={r.commentPlaceholder}
          placeholderTextColor={c.textSecondary}
          accessibilityLabel={r.commentPlaceholder}
          style={[styles.input, styles.fill]}
        />
        <Pressable
          onPress={post}
          disabled={!ready}
          accessibilityRole="button"
          accessibilityLabel={r.post}
          accessibilityState={{ disabled: !ready, busy }}
          style={[styles.send, { backgroundColor: ready ? c.primary : c.muted }]}>
          {busy ? <ActivityIndicator color={c.text} /> : <Icon name="arrow.up" size={20} weight="bold" tintColor={ready ? c.primaryForeground : c.textSecondary} fallback={null} />}
        </Pressable>
      </View>
      <AppText style={styles.rules}>{r.commentRules}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  above: { flex: 1, minHeight: 80 },
  sheet: {
    height: '66%',
    flexShrink: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    backgroundColor: c.card,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    overflow: 'hidden',
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: Spacing.three, paddingRight: Spacing.one, paddingVertical: Spacing.one },
  heading: { color: c.text, fontFamily: Fonts.bold, fontSize: 16, lineHeight: 22 },
  tap: { width: MinTapTarget, height: MinTapTarget, alignItems: 'center', justifyContent: 'center' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  messageText: { color: c.text, textAlign: 'center' },
  empty: { paddingVertical: Spacing.five },
  list: { paddingLeft: Spacing.three, paddingRight: Spacing.one, paddingBottom: Spacing.three, gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  words: { flex: 1, gap: Spacing.half, paddingTop: Spacing.two },
  by: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two },
  name: { color: c.text, fontFamily: Fonts.bold, fontSize: 14, lineHeight: 19 },
  when: { color: c.textSecondary, fontSize: 13, lineHeight: 18 },
  body: { color: c.text, fontSize: 15, lineHeight: 21 },
  quiet: { color: c.textSecondary, fontSize: 14, lineHeight: 20 },
  link: { color: c.accentForeground, fontFamily: Fonts.bold, fontSize: 14, lineHeight: 20 },
  unhide: { minHeight: MinTapTarget, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two },
  foot: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border, paddingHorizontal: Spacing.three, paddingTop: Spacing.two },
  composer: { gap: Spacing.two },
  as: { minHeight: 28, justifyContent: 'center' },
  write: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two },
  input: {
    minHeight: MinTapTarget,
    maxHeight: 110,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    color: c.text,
    fontFamily: Fonts.regular,
    fontSize: 16,
  },
  fake: { justifyContent: 'center' },
  send: { width: MinTapTarget, height: MinTapTarget, borderRadius: MinTapTarget / 2, alignItems: 'center', justifyContent: 'center' },
  problem: { color: c.destructive, fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
  rules: { color: c.textSecondary, fontSize: 12, lineHeight: 17 },
});
