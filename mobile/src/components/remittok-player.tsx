import { useEvent, useEventListener } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { LikeHeart } from '@/components/like-heart';
import { AppText, Button } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useCopy } from '@/i18n';
import type { Video } from '@/lib/remittok';
import { track } from '@/lib/track';

const c = Colors.dark;

/** Watched long enough to count, once each time the app is open (D31: counts, never who). */
const COUNTS_AFTER = 3;
const counted = new Set<string>();

/** How long a finger rests before it means "faster", and how soon a second tap is a double. */
const HOLD_MS = 300;
const DOUBLE_MS = 260;

/**
 * One video in the scroll. It exists only for the video on screen and its neighbours, so the
 * next one is already loaded when it arrives, and it plays only while `playing`. Tapping
 * anywhere on it pauses and plays, holding it down plays at 2x until the finger lifts, and
 * a double tap likes it, like the apps people know (D281). A screen reader gets 2x as an
 * action on the video, since nothing here may be press-and-hold only (D70).
 */
export function RemitTokPlayer({
  video,
  active,
  playing,
  muted,
  fast,
  onToggle,
  onFast,
  onLike,
}: {
  video: Video;
  active: boolean;
  playing: boolean;
  muted: boolean;
  /** Playing at 2x. */
  fast: boolean;
  onToggle: () => void;
  onFast: (on: boolean) => void;
  /** Left out when likes couldn't be loaded; a tap then answers at once. */
  onLike?: () => void;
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
  // One effect for both, because on an iPhone giving a player a speed also starts it: set on a
  // hidden neighbour, that played two videos at once (D302). Only the one playing gets a speed.
  useEffect(() => {
    if (!playing) return player.pause();
    const speed = fast ? 2 : 1;
    // eslint-disable-next-line react-hooks/immutability -- as above
    if (player.playbackRate !== speed) player.playbackRate = speed;
    player.play();
  }, [player, playing, fast]);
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

  const waiting = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearTimeout(waiting.current ?? undefined), []);
  const [hearts, setHearts] = useState(0);
  const tap = () => {
    if (!onLike) return onToggle();
    if (waiting.current) {
      clearTimeout(waiting.current);
      waiting.current = null;
      setHearts((n) => n + 1);
      return onLike();
    }
    waiting.current = setTimeout(() => {
      waiting.current = null;
      onToggle();
    }, DOUBLE_MS);
  };

  const failed = status === 'error';
  return (
    <>
      <Pressable
        onPress={tap}
        delayLongPress={HOLD_MS}
        onLongPress={() => playing && onFast(true)}
        onPressOut={() => fast && onFast(false)}
        accessibilityActions={playing ? [{ name: 'speed', label: fast ? copy.normalSpeed : copy.speed }] : undefined}
        onAccessibilityAction={(e) => e.nativeEvent.actionName === 'speed' && onFast(!fast)}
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
      {hearts ? <Heart key={hearts} /> : null}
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

/** A heart that pops over the video on a double tap, and goes. */
function Heart() {
  const reduced = useReducedMotion();
  const size = useSharedValue(reduced ? 1 : 0.4);
  const shown = useSharedValue(1);
  useEffect(() => {
    if (!reduced) size.set(withSpring(1, { damping: 9, stiffness: 220 }));
    shown.set(withSequence(withTiming(1, { duration: 450 }), withTiming(0, { duration: 250 })));
  }, [reduced, size, shown]);
  const style = useAnimatedStyle(() => ({ opacity: shown.get(), transform: [{ scale: size.get() }] }));
  return (
    <Animated.View style={[styles.middle, style]} pointerEvents="none">
      <LikeHeart size={110} liked color={c.text} />
    </Animated.View>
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
