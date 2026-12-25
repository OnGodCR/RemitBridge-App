import { useEvent, useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { AppText, Button } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useCopy } from '@/i18n';
import type { Video } from '@/lib/remittok';
import { track } from '@/lib/track';

const c = Colors.dark;

/** Watched long enough to count, once each time the app is open (D31: counts, never who). */
const COUNTS_AFTER = 3;
const counted = new Set<string>();

/**
 * One video in the scroll. It exists only for the video on screen and its neighbours, so the
 * next one is already loaded when it arrives, and it plays only while `playing`. Tapping
 * anywhere on it pauses and plays, like the apps people know.
 */
export function RemitTokPlayer({
  video,
  active,
  playing,
  muted,
  onToggle,
}: {
  video: Video;
  active: boolean;
  playing: boolean;
  muted: boolean;
  onToggle: () => void;
}) {
  const all = useCopy();
  const copy = all.remittok;
  const player = useVideoPlayer(video.video, (p) => {
    p.loop = true;
    p.muted = muted;
    p.timeUpdateEventInterval = 0.25;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const [at, setAt] = useState(0);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- a native player is told what to do by setting it
    player.muted = muted;
  }, [player, muted]);
  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [player, playing]);
  // Scrolled away: back to the start, so it begins again if they come back to it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- as above
    if (!active) player.currentTime = 0;
  }, [player, active]);

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    setAt(currentTime);
    if (active && currentTime >= COUNTS_AFTER && !counted.has(video.id)) {
      counted.add(video.id);
      track('remittok_watched', { video: video.id });
    }
  });

  const failed = status === 'error';
  return (
    <>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={playing ? copy.pause(video.title) : copy.play(video.title)}
        style={StyleSheet.absoluteFill}>
        <VideoView
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls={false}
          // Pages slide over each other here, and Android's default surface doesn't move with them.
          surfaceType="textureView"
          allowsVideoFrameAnalysis={false}
          onFirstFrameRender={() => setDrawn(true)}
        />
        {drawn ? null : <Image source={video.poster} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />}
        {active && !playing && !failed ? (
          <View style={styles.middle} pointerEvents="none">
            <View style={styles.disc}>
              <Icon name="play.fill" size={34} tintColor={c.text} fallback={null} />
            </View>
          </View>
        ) : null}
      </Pressable>
      {failed ? (
        <View style={[styles.middle, styles.failed]}>
          <AppText style={styles.failedText}>{copy.videoFailed}</AppText>
          <Button label={all.common.tryAgain} variant="inverse" onPress={() => player.replaceAsync(video.video).then(() => playing && player.play(), () => undefined)} />
        </View>
      ) : null}
      <View style={styles.track} pointerEvents="none" accessible={false}>
        <View style={[styles.bar, { width: `${Math.min(100, video.seconds ? (at / video.seconds) * 100 : 0)}%` }]} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  video: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  disc: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background, opacity: 0.8 },
  failed: { gap: Spacing.three, padding: Spacing.five, backgroundColor: c.background },
  failedText: { color: c.text, fontFamily: Fonts.semibold, textAlign: 'center' },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: c.border },
  bar: { height: 3, backgroundColor: c.primary },
});
