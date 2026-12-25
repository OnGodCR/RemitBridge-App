import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { usePostDate } from '@/components/blog';
import { AppText, Button } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { useRemitTok, type Video } from '@/lib/remittok';
import { track } from '@/lib/track';

/** A full video (D246), in the phone's own player: seeking, captions and turning sideways come with it. */
export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const copy = useCopy();
  const { videos, failed, retry } = useRemitTok();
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
  return (
    <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: gutter }]}>
      <VideoView
        player={player}
        style={[styles.player, { aspectRatio: video.tall ? 9 / 16 : 16 / 9 }]}
        contentFit="contain"
        fullscreenOptions={{ enable: true, orientation: video.tall ? 'default' : 'landscape' }}
      />
      <AppText variant="title" accessibilityRole="header" style={{ color: t.text }}>
        {video.title}
      </AppText>
      {video.line ? <AppText style={{ color: t.textSecondary }}>{video.line}</AppText> : null}
      <AppText variant="small" muted>
        {date(video.date)}
      </AppText>
      {video.blog ? (
        <Button label={r.readPost} trailingIcon="arrow.right" onPress={() => router.push({ pathname: '/blog/[id]', params: { id: String(video.blog) } })} />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { paddingTop: Spacing.two, paddingBottom: Spacing.six, gap: Spacing.three },
  player: { width: '100%', borderRadius: Radius.lg, overflow: 'hidden' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.five },
  centered: { textAlign: 'center' },
});
