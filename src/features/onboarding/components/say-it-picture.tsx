import type { SayItColors } from '@/features/onboarding/onboarding-tones';
import { Mic } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { usePageVisit, waitFor } from '@/features/onboarding/components/use-page-visit';
import { fontFamily } from '@/lib/theme/font-family';
import { motion } from '@/lib/theme/motion';

type SayItPictureProps = { active: boolean; reduced: boolean; colors: SayItColors; example: string; height: number };

const FRAME = 344;
const GROUP_HEIGHT = 230;
const LETTER_MS = 34;
/** Bar j rests at this scale (_ui/onboarding.md §5). */
const WAVE = Array.from({ length: 22 }, (_, j) => 0.3 + Math.abs(Math.sin(j * 1.7)) * 0.7);
const FADE = { duration: 240, easing: Easing.out(Easing.ease) };
const BLINK = { '0%': { opacity: 1 }, '49%': { opacity: 1 }, '50%': { opacity: 0 }, '100%': { opacity: 0 } };
const RING = { from: { opacity: 0.7, transform: [{ scale: 1 }] }, to: { opacity: 0, transform: [{ scale: 1.8 }] } };
function waveKeyframes(rest: number) {
  return {
    '0%': { transform: [{ scaleY: 0.2 }] },
    '50%': { transform: [{ scaleY: rest }] },
    '100%': { transform: [{ scaleY: 0.2 }] },
  };
}

/** Rise + fade on entry. Flat pieces only, so a fade is fine here. */
function useRise(visit: number, reduced: boolean, { dy, delay, scale }: { dy: number; delay: number; scale: number }) {
  const progress = useSharedValue(1);
  const opacity = useSharedValue(1);
  React.useEffect(() => {
    if (!visit || reduced)
      return;
    progress.value = 0;
    opacity.value = 0;
    progress.value = withDelay(delay, withSpring(1, motion.morph));
    opacity.value = withDelay(delay, withTiming(1, FADE));
  }, [visit, reduced, delay, opacity, progress]);
  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: (1 - progress.value) * dy }, { scale: scale + (1 - scale) * progress.value }],
  }));
}

/** Page 1: your words in a bubble, the mic and the voice wave. */
export function SayItPicture({ active, reduced, colors, example, height }: SayItPictureProps) {
  const { i18n } = useTranslation();
  const { visit, alive } = usePageVisit(active);
  const [typed, setTyped] = React.useState(reduced ? example : '');
  const [typing, setTyping] = React.useState(false);
  const micStyle = useRise(visit, reduced, { dy: 12, delay: 60, scale: 0.94 });
  const bubbleStyle = useRise(visit, reduced, { dy: 10, delay: 140, scale: 0.98 });

  React.useEffect(() => {
    if (!visit)
      return;
    if (reduced) {
      setTyped(example);
      return;
    }
    const live = () => alive(visit);
    setTyped('');
    void (async () => {
      if (!await waitFor(380, live))
        return;
      setTyping(true);
      for (let k = 1; k <= example.length; k += 1) {
        if (!live())
          return;
        setTyped(example.slice(0, k));
        await waitFor(LETTER_MS, live);
      }
      setTyping(false);
    })();
    return () => setTyping(false);
  }, [visit, reduced, example, alive]);

  const top = Math.min(92, Math.max(0, (height - GROUP_HEIGHT) / 2));
  const moving = active && !reduced;

  return (
    <View pointerEvents="none" style={[styles.frame, { top }]}>
      <Animated.View style={[styles.bubble, { backgroundColor: colors.slab }, bubbleStyle]}>
        <Animated.Text numberOfLines={1} style={[styles.bubbleText, { color: colors.slabInk, fontFamily: fontFamily('500', i18n.language) }]}>
          {typed}
        </Animated.Text>
        {typing && <Animated.View style={[styles.caret, { backgroundColor: colors.slabInk }, { animationName: BLINK, animationDuration: 1000, animationIterationCount: 'infinite' }]} />}
      </Animated.View>

      <Animated.View style={[styles.mic, { backgroundColor: colors.micBg }, micStyle]}>
        {moving && [200, 600].map(delay => (
          <Animated.View
            key={`${visit}-${delay}`}
            style={[styles.ring, { borderColor: colors.line }, { animationName: RING, animationDuration: 1200, animationDelay: delay, animationIterationCount: 2, animationTimingFunction: 'ease-out', animationFillMode: 'both' }]}
          />
        ))}
        <Mic size={26} strokeWidth={2} color={colors.micFg} />
      </Animated.View>

      <View style={styles.wave}>
        {WAVE.map((rest, j) => (
          <Animated.View
            // A new key on each visit restarts the loop from the start.
            // eslint-disable-next-line react/no-array-index-key
            key={`${visit}-${j}`}
            style={[
              styles.bar,
              { backgroundColor: colors.line },
              moving
                ? { animationName: waveKeyframes(rest), animationDuration: 700, animationDelay: j * 40, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out', animationFillMode: 'backwards' }
                : { transform: [{ scaleY: rest }] },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute', alignSelf: 'center', width: FRAME, height: GROUP_HEIGHT },
  bubble: {
    position: 'absolute',
    right: 24,
    top: 0,
    width: 236,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderRadius: 22,
    borderBottomRightRadius: 6,
    elevation: 8,
    shadowColor: '#000',
  },
  bubbleText: { fontSize: 16, lineHeight: 22, flexShrink: 1 },
  caret: { width: 2, height: 18, marginLeft: 1 },
  mic: {
    position: 'absolute',
    top: 98,
    left: FRAME / 2 - 32,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
  },
  ring: { ...StyleSheet.absoluteFillObject, borderRadius: 32, borderWidth: 2, opacity: 0 },
  wave: { position: 'absolute', top: 190, alignSelf: 'center', height: 40, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: 0.9 },
  bar: { width: 4, height: 40, borderRadius: 4 },
});
