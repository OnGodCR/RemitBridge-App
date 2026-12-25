import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Icon, type SFSymbol } from '@/components/icon';
import { RemitTokPlayer } from '@/components/remittok-player';
import { AppText, Button } from '@/components/ui';
import { VideoCard } from '@/components/video-card';
import { Colors, Fonts, MinTapTarget, Spacing } from '@/constants/theme';
import { useGutter } from '@/hooks/use-gutter';
import { useCopy } from '@/i18n';
import { fullVideos, shareLink, shorts, useRemitTok, type Video } from '@/lib/remittok';
import { track } from '@/lib/track';

/** Always dark, whatever the phone's setting: a video reads best with nothing bright around it. */
const c = Colors.dark;

/** Kept while the app is open, so turning the sound off lasts. */
let soundOff = false;

/**
 * RemitTok (D246): our own videos, one to a screen, swiped through like TikTok, with the wide
 * and longer ones in a list under Full videos. No likes, counts or comments: nothing here
 * tells anyone how they're doing, only the videos.
 */
export default function RemitTokScreen() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const copy = useCopy();
  const r = copy.remittok;
  const insets = useSafeAreaInsets();
  const { videos, failed, retry } = useRemitTok();
  const [part, setPart] = useState<'shorts' | 'full'>('shorts');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  useEffect(() => track('remittok_opened'), []);

  const short = videos ? shorts(videos) : [];
  const full = videos ? fullVideos(videos) : [];
  const list = part === 'shorts' ? short : full;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {!videos ? (
        <View style={styles.message}>
          {failed ? (
            <>
              <AppText style={styles.messageText}>{r.failed}</AppText>
              <Button label={copy.common.tryAgain} variant="inverse" onPress={retry} />
            </>
          ) : (
            <ActivityIndicator color={c.text} accessibilityLabel={r.loading} />
          )}
        </View>
      ) : !list.length ? (
        <View style={styles.message}>
          <AppText style={styles.messageText}>{r.empty}</AppText>
        </View>
      ) : part === 'shorts' ? (
        <Shorts videos={short} start={start} />
      ) : (
        <FullVideos videos={full} top={insets.top + BAR} />
      )}

      <View style={[styles.top, { paddingTop: insets.top }, part === 'full' && styles.topSolid]} pointerEvents="box-none">
        <RoundButton icon="chevron.left" label={copy.common.back} onPress={back} />
        <View style={styles.parts} accessibilityRole="tablist">
          {(['shorts', 'full'] as const).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPart(p)}
              accessibilityRole="tab"
              accessibilityState={{ selected: part === p }}
              style={styles.part}>
              <AppText maxFontSizeMultiplier={1.4} style={[styles.partText, part !== p && styles.partOff]}>
                {r[p]}
              </AppText>
              <View style={[styles.underline, part !== p && styles.hidden]} />
            </Pressable>
          ))}
        </View>
        <View style={styles.side} />
      </View>
    </View>
  );
}

/** One video to a screen. The list measures itself, so a page is exactly what's visible. */
function Shorts({ videos, start }: { videos: Video[]; start?: string }) {
  const reduced = useReducedMotion();
  const first = Math.max(0, videos.findIndex((v) => v.id === start));
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(first);
  const [muted, setMuted] = useState(soundOff);
  // With reduced motion on, nothing moves until it's asked to.
  const [paused, setPaused] = useState(reduced);
  const [here, setHere] = useState(true);
  const [awake, setAwake] = useState(true);

  // A post or the share sheet over the top, or the app in the background, stops the sound.
  useFocusEffect(
    useCallback(() => {
      setHere(true);
      return () => setHere(false);
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAwake(s === 'active'));
    return () => sub.remove();
  }, []);

  const move = (y: number) => {
    const next = Math.min(videos.length - 1, Math.max(0, Math.round(y / height)));
    if (next === index) return;
    setIndex(next);
    setPaused(reduced);
  };
  const toggleSound = () => {
    soundOff = !muted;
    setMuted(!muted);
  };

  return (
    <View style={styles.fill} onLayout={(e) => setHeight(Math.round(e.nativeEvent.layout.height))}>
      {height ? (
        <FlatList
          // A turned tablet has a new page height, so the list starts over on the same video.
          key={height}
          data={videos}
          keyExtractor={(v) => v.id}
          pagingEnabled
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          onScroll={(e) => move(e.nativeEvent.contentOffset.y)}
          scrollEventThrottle={32}
          showsVerticalScrollIndicator={false}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          extraData={`${index}${muted}${paused}${here}${awake}`}
          renderItem={({ item, index: i }) => (
            <Slide
              video={item}
              height={height}
              near={Math.abs(i - index) <= 1}
              active={i === index}
              playing={i === index && !paused && here && awake}
              muted={muted}
              onToggle={() => setPaused((p) => !p)}
              onSound={toggleSound}
            />
          )}
        />
      ) : null}
    </View>
  );
}

function Slide({
  video,
  height,
  near,
  active,
  playing,
  muted,
  onToggle,
  onSound,
}: {
  video: Video;
  height: number;
  near: boolean;
  active: boolean;
  playing: boolean;
  muted: boolean;
  onToggle: () => void;
  onSound: () => void;
}) {
  const r = useCopy().remittok;
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const link = shareLink(video);
  return (
    <View
      style={{ height, backgroundColor: c.background }}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}>
      {near ? (
        <RemitTokPlayer video={video} active={active} playing={playing} muted={muted} onToggle={onToggle} />
      ) : (
        <Image source={video.poster} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
      )}
      <Shade />
      <View style={[styles.words, { paddingBottom: insets.bottom + Spacing.three }]} pointerEvents="box-none">
        <View style={styles.text} pointerEvents="box-none">
          <AppText accessibilityRole="header" style={styles.title}>
            {video.title}
          </AppText>
          {video.line ? (
            <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={video.line} accessibilityState={{ expanded: open }}>
              <AppText numberOfLines={open ? undefined : 2} style={styles.line}>
                {video.line}
              </AppText>
            </Pressable>
          ) : null}
          {video.blog ? (
            <Pressable
              onPress={() => router.push({ pathname: '/blog/[id]', params: { id: String(video.blog) } })}
              accessibilityRole="button"
              style={styles.post}>
              <Icon name="newspaper" size={16} tintColor={c.accentForeground} fallback={null} />
              <AppText style={styles.postText}>{r.readPost}</AppText>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.actions}>
          <RoundButton icon={muted ? 'speaker.slash.fill' : 'speaker.wave.2.fill'} label={muted ? r.soundOn : r.soundOff} onPress={onSound} />
          {link ? (
            <RoundButton icon="square.and.arrow.up" label={r.share} onPress={() => Share.share({ message: `${video.title}\n${link}` }).catch(() => undefined)} />
          ) : null}
        </View>
      </View>
    </View>
  );
}

/** Dark at the foot of the video, so the words over it can be read whatever it shows. */
function Shade() {
  return (
    <View style={styles.shade} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.background} stopOpacity={0} />
            <Stop offset="0.55" stopColor={c.background} stopOpacity={0.7} />
            <Stop offset="1" stopColor={c.background} stopOpacity={0.95} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#shade)" />
      </Svg>
    </View>
  );
}

function FullVideos({ videos, top }: { videos: Video[]; top: number }) {
  const gutter = useGutter();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={[styles.list, { paddingTop: top + Spacing.three, paddingHorizontal: gutter, paddingBottom: insets.bottom + Spacing.five }]}>
      {videos.map((v) => (
        <VideoCard key={v.id} video={v} color={c.text} muted={c.textSecondary} />
      ))}
    </ScrollView>
  );
}

function RoundButton({ icon, label, onPress }: { icon: SFSymbol; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.round, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={[StyleSheet.absoluteFill, styles.roundBack]} />
      <Icon name={icon} size={20} tintColor={c.text} fallback={null} />
    </Pressable>
  );
}

const BAR = 52;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  fill: { flex: 1 },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.five },
  messageText: { color: c.text, textAlign: 'center' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three },
  topSolid: { backgroundColor: c.background },
  parts: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: Spacing.four },
  part: { minHeight: BAR, alignItems: 'center', justifyContent: 'center', gap: Spacing.one },
  partText: { color: c.text, fontFamily: Fonts.bold, fontSize: 17, lineHeight: 22 },
  partOff: { opacity: 0.75, fontFamily: Fonts.semibold },
  underline: { width: 24, height: 3, borderRadius: 2, backgroundColor: c.text },
  hidden: { opacity: 0 },
  side: { width: MinTapTarget },
  round: { width: MinTapTarget, height: MinTapTarget, alignItems: 'center', justifyContent: 'center' },
  roundBack: { borderRadius: MinTapTarget / 2, backgroundColor: c.background, opacity: 0.55 },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 240 },
  words: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.three, paddingHorizontal: Spacing.three },
  text: { flex: 1, gap: Spacing.one },
  title: { color: c.text, fontFamily: Fonts.bold, fontSize: 19, lineHeight: 25 },
  line: { color: c.text, fontSize: 15, lineHeight: 21 },
  post: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: MinTapTarget },
  postText: { color: c.accentForeground, fontFamily: Fonts.bold, fontSize: 16 },
  actions: { gap: Spacing.two },
  list: { gap: Spacing.five },
});
