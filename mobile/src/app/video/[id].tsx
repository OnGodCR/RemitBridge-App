import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { usePostDate } from '@/components/blog';
import { CommentsSheet } from '@/components/comments-sheet';
import { Icon } from '@/components/icon';
import { LikeHeart } from '@/components/like-heart';
import { AppText, Button } from '@/components/ui';
import { MinTapTarget, Radius, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { useRemitTok, type Video } from '@/lib/remittok';
import { askToSignIn, setLike, shortCount, useCounts, useLoadCounts } from '@/lib/remittok-social';
import { track } from '@/lib/track';

/** A full video (D246), in the phone's own player: seeking, captions and turning sideways come with it. */
export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const copy = useCopy();
  const { videos, failed, retry } = useRemitTok();
  useLoadCounts();
  const video = videos?.find((v) => v.id === id && v.video);
  if (video) return <Watch video={video} />;
  return (
    <View style={styles.message}>
      {videos || failed ? (
        <>
          <AppText style={styles.centered}>{videos ? copy.remittok.gone : copy.remittok.failed}</AppText>
          {videos ? null : <Button label={copy.common.tryAgain} onPress={retry} />}
        </>
      ) : (
        <ActivityIndicator accessibilityLabel={copy.remittok.loading} />
      )}
    </View>
  );
}

function Watch({ video }: { video: Video }) {
  const t = useTheme();
  const r = useCopy().remittok;
  const gutter = useGutter();
  const date = usePostDate();
  const player = useVideoPlayer(video.video);
  // Once the view is there: told to play any earlier, it can stay on the first frame.
  useEffect(() => player.play(), [player]);
  useEffect(() => track('remittok_watched', { video: video.id }), [video.id]);
  // Reading the post over the top shouldn't leave the video talking underneath.
  useFocusEffect(useCallback(() => () => player.pause(), [player]));
  const [talking, setTalking] = useState(false);
  const closeComments = useCallback(() => setTalking(false), []);

  // Held down, it plays at 2x (D281). The phone's own controls keep their taps, so this only
  // watches the finger; they also have a speed menu, which a hold leaves as it was.
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const was = useRef(1);
  const [fast, setFast] = useState(false);
  const letGo = useCallback(() => {
    clearTimeout(hold.current ?? undefined);
    setFast((on) => {
      if (on) player.playbackRate = was.current;
      return false;
    });
  }, [player]);
  useEffect(() => () => clearTimeout(hold.current ?? undefined), []);
  const press = () => {
    clearTimeout(hold.current ?? undefined);
    hold.current = setTimeout(() => {
      if (!player.playing) return;
      was.current = player.playbackRate;
      player.playbackRate = 2;
      setFast(true);
    }, 350);
  };
  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: gutter }]}>
        <View onTouchStart={press} onTouchEnd={letGo} onTouchCancel={letGo}>
          <VideoView
            player={player}
            style={[styles.player, { aspectRatio: video.tall ? 9 / 16 : 16 / 9 }]}
            contentFit="contain"
            fullscreenOptions={{ enable: true, orientation: video.tall ? 'default' : 'landscape' }}
          />
          {fast ? (
            <View style={[styles.speed, { backgroundColor: t.card }]} pointerEvents="none">
              <AppText variant="label">{r.speed}</AppText>
            </View>
          ) : null}
        </View>
        <AppText variant="title" accessibilityRole="header" style={{ color: t.text }}>
          {video.title}
        </AppText>
        {video.line ? <AppText style={{ color: t.textSecondary }}>{video.line}</AppText> : null}
        <AppText variant="small" muted>
          {date(video.date)}
        </AppText>
        <Reactions video={video} onComments={() => setTalking(true)} />
        {video.blog ? (
          <Button label={r.readPost} trailingIcon="arrow.right" onPress={() => router.push({ pathname: '/blog/[id]', params: { id: String(video.blog) } })} />
        ) : null}
      </ScrollView>
      {talking ? <CommentsSheet video={video} onClose={closeComments} /> : null}
    </View>
  );
}

/** The like and the comments, with their counts. Nothing at all if they couldn't be loaded. */
function Reactions({ video, onComments }: { video: Video; onComments: () => void }) {
  const t = useTheme();
  const copy = useCopy();
  const r = copy.remittok;
  const { session } = useAuth();
  const counts = useCounts(video.id);
  if (!counts) return null;
  const like = async () => {
    if (!session) return askToSignIn(copy);
    if (!(await setLike(video.id, !counts.liked))) Alert.alert(r.refused.failed);
  };
  return (
    <View style={styles.reactions}>
      <Pressable onPress={like} accessibilityRole="button" accessibilityLabel={r.like(counts.likes)} accessibilityState={{ selected: counts.liked }} style={styles.reaction}>
        <LikeHeart size={22} liked={counts.liked} color={t.text} />
        <AppText variant="label">{shortCount(counts.likes)}</AppText>
      </Pressable>
      <Pressable onPress={onComments} accessibilityRole="button" style={styles.reaction}>
        <Icon name="bubble.left" size={22} tintColor={t.text} fallback={null} />
        <AppText variant="label">{r.commentsTitle(counts.comments)}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  speed: { position: 'absolute', top: Spacing.three, alignSelf: 'center', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: Radius.pill },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.four },
  reaction: { minHeight: MinTapTarget, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  body: { paddingTop: Spacing.two, paddingBottom: Spacing.six, gap: Spacing.three },
  player: { width: '100%', borderRadius: Radius.lg, overflow: 'hidden' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.five },
  centered: { textAlign: 'center' },
});
