import { useVideoPlayer, VideoView } from 'expo-video';
import { ComponentRef, ReactNode, useRef, useState } from 'react';
import { PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';

// The sample URL from the expo-video docs
const videoSource =
  'https://storage.googleapis.com/exoplayer-test-media-0/BigBuckBunny_320x180.mp4';

function PressBox({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [counts, setCounts] = useState({ pressIn: 0, press: 0, touchCancel: 0 });
  const [center, setCenter] = useState<{ x: number; y: number } | null>(null);

  const count = (key: keyof typeof counts) => setCounts((c) => ({ ...c, [key]: c[key] + 1 }));

  const measure = () =>
    ref.current?.measureInWindow((x, y, width, height) => {
      const scale = PixelRatio.get();
      setCenter({
        x: Math.round((x + width / 2) * scale),
        y: Math.round((y + height / 2) * scale),
      });
    });

  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Pressable
        ref={ref}
        style={styles.pressable}
        onLayout={measure}
        onPressIn={() => count('pressIn')}
        onPress={() => count('press')}
        onTouchCancel={() => count('touchCancel')}>
        {children}
      </Pressable>
      <Text style={styles.counts}>
        onPressIn: {counts.pressIn} onPress: {counts.press} onTouchCancel: {counts.touchCancel}
      </Text>
      {center && (
        <Text style={styles.adb}>
          adb shell input swipe {center.x} {center.y} {center.x} {center.y} 100
        </Text>
      )}
    </View>
  );
}

export default function App() {
  const player = useVideoPlayer(videoSource, (player) => {
    player.loop = true;
    player.muted = true;
    player.play();
  });

  return (
    <View style={styles.container}>
      <PressBox title="Pressable > VideoView">
        <VideoView style={styles.fill} player={player} nativeControls={false} />
      </PressBox>
      <PressBox title="Pressable > View (control)">
        <View style={[styles.fill, styles.plain]} />
      </PressBox>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  box: { alignItems: 'center', marginVertical: 16 },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  pressable: { width: 320, height: 180 },
  fill: { flex: 1 },
  plain: { backgroundColor: '#4a90d9' },
  counts: { fontSize: 15, marginTop: 8 },
  adb: { fontSize: 12, marginTop: 4, fontFamily: 'monospace' },
});
