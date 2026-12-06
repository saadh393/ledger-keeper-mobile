import type { SharedValue } from 'react-native-reanimated';
import type { PageTone } from '@/features/onboarding/onboarding-tones';
import { ArrowRight } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { Google } from '@/components/ui/icons';
import { fontFamily } from '@/lib/theme/font-family';
import { motion } from '@/lib/theme/motion';

type NextButtonProps = {
  last: boolean;
  position: SharedValue<number>;
  tones: PageTone[];
  /** Full footer width, from layout. */
  fullWidth: number;
  pending: boolean;
  reduced: boolean;
  onPress: () => void;
};

const SIZE = 56;
const FADE = { duration: 150 };
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Round "next" arrow on pages 1–2. On page 3 it grows into "Continue with Google" (_ui/onboarding.md §6). */
export function NextButton({ last, position, tones, fullWidth, pending, reduced, onPress }: NextButtonProps) {
  const { t, i18n } = useTranslation();
  const width = useSharedValue(last && fullWidth ? fullWidth : SIZE);
  const press = useSharedValue(1);
  const arrowIn = useSharedValue(last ? 0 : 1);
  const arrowX = useSharedValue(last ? 14 : 0);
  const arrowScale = useSharedValue(last ? 0.94 : 1);
  const googleIn = useSharedValue(last ? 1 : 0);
  const googleScale = useSharedValue(last ? 1 : 0.94);
  const bgs = tones.map(tone => tone.nextBg);

  React.useEffect(() => {
    const target = last && fullWidth ? fullWidth : SIZE;
    if (reduced) {
      width.set(target);
      arrowIn.set(last ? 0 : 1);
      googleIn.set(last ? 1 : 0);
      return;
    }
    const delay = last ? 140 : 0;
    width.set(withSpring(target, motion.morph));
    arrowIn.set(withTiming(last ? 0 : 1, FADE));
    arrowX.set(withSpring(last ? 14 : 0, motion.indicator));
    arrowScale.set(withSpring(last ? 0.94 : 1, motion.indicator));
    googleIn.set(withDelay(delay, withTiming(last ? 1 : 0, FADE)));
    googleScale.set(withDelay(delay, withSpring(last ? 1 : 0.94, motion.indicator)));
  }, [last, fullWidth, reduced, width, arrowIn, arrowX, arrowScale, googleIn, googleScale]);

  const box = useAnimatedStyle(() => ({
    width: width.value,
    backgroundColor: interpolateColor(position.value, [0, 1, 2], bgs),
    transform: [{ scale: press.value }],
  }));
  const arrow = useAnimatedStyle(() => ({
    opacity: arrowIn.value,
    transform: [{ translateX: arrowX.value }, { scale: arrowScale.value }],
  }));
  // Arrow colour: blue page colour fades into the wheat page colour as the track moves.
  const wheatArrow = useAnimatedStyle(() => ({ opacity: interpolate(position.value, [0, 1], [0, 1], Extrapolation.CLAMP) }));
  const google = useAnimatedStyle(() => ({ opacity: googleIn.value, transform: [{ scale: googleScale.value }] }));

  const label = last ? t('auth.continueWithGoogle') : t('onboarding.next');
  return (
    <AnimatedPressable
      testID={last ? 'google-sign-in-button' : 'onboarding-next'}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: pending, disabled: pending }}
      disabled={pending}
      onPress={onPress}
      onPressIn={() => {
        press.set(withSpring(0.96, motion.press));
      }}
      onPressOut={() => {
        press.set(withSpring(1, motion.press));
      }}
      style={[styles.button, box]}
    >
      <Animated.View pointerEvents="none" style={[styles.layer, arrow]}>
        <ArrowRight size={22} strokeWidth={2.2} color={tones[0].nextFg} />
        <Animated.View style={[styles.layer, wheatArrow]}>
          <ArrowRight size={22} strokeWidth={2.2} color={tones[1].nextFg} />
        </Animated.View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.layer, styles.google, google]}>
        {pending
          ? <ActivityIndicator size="small" color={tones[2].nextFg} testID="google-button-loading" />
          : <Google size={18} />}
        <Text numberOfLines={1} style={[styles.googleText, { color: tones[2].nextFg, fontFamily: fontFamily('600', i18n.language) }]}>
          {pending ? t('auth.signingIn') : t('auth.continueWithGoogle')}
        </Text>
      </Animated.View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', right: 0, top: 0, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden' },
  layer: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  google: { flexDirection: 'row', gap: 10 },
  googleText: { fontSize: 15 },
});
