import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useCopy } from '@/i18n';
import { openVideo, videoLength, type Video } from '@/lib/remittok';

/** A video's picture with its length on it; the whole thing is one target. */
export function VideoCard({ video, color, muted, width }: { video: Video; color: string; muted: string; width?: number }) {
  const copy = useCopy();
  const length = videoLength(video.seconds);
  return (
    <Pressable
      onPress={() => openVideo(video)}
      accessibilityRole={video.video ? 'button' : 'link'}
      accessibilityLabel={[copy.remittok.play(video.title), length, video.video ? null : copy.remittok.onYouTube].filter(Boolean).join('. ')}
      style={({ pressed }) => [{ width, gap: Spacing.two, opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.picture, { aspectRatio: width && video.tall ? 9 / 16 : 16 / 9 }]}>
        <Image source={video.poster} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
        <View style={styles.length}>
          <Icon name="play.fill" size={11} tintColor={Colors.dark.text} fallback={null} />
          <AppText maxFontSizeMultiplier={1.3} style={styles.lengthText}>
            {length}
          </AppText>
        </View>
      </View>
      <AppText numberOfLines={width ? 2 : undefined} style={[width ? styles.small : styles.title, { color }]}>
        {video.title}
      </AppText>
      {video.video ? null : (
        <AppText variant="small" style={{ color: muted }}>
          {copy.remittok.onYouTube}
        </AppText>
      )}
    </Pressable>
  );
}

/** A row of videos to swipe along, for Learn. All one height, so mixed shapes line up. */
export function VideoStrip({ videos, color, muted, gutter }: { videos: Video[]; color: string; muted: string; gutter: number }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -gutter }}
      contentContainerStyle={[styles.strip, { paddingHorizontal: gutter }]}>
      {videos.map((v) => (
        <VideoCard key={v.id} video={v} color={color} muted={muted} width={v.tall ? STRIP_HEIGHT * (9 / 16) : STRIP_HEIGHT * (16 / 9)} />
      ))}
    </ScrollView>
  );
}

const STRIP_HEIGHT = 200;

const styles = StyleSheet.create({
  picture: { width: '100%', borderRadius: Radius.lg, overflow: 'hidden', backgroundColor: Colors.dark.card },
  length: {
    position: 'absolute',
    left: Spacing.two,
    bottom: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dark.background,
  },
  lengthText: { color: Colors.dark.text, fontFamily: Fonts.semibold, fontSize: 12, lineHeight: 17, fontVariant: ['tabular-nums'] },
  title: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 24 },
  small: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 19 },
  strip: { gap: Spacing.three, alignItems: 'flex-start' },
});
