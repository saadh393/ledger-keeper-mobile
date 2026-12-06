import LottieView from 'lottie-react-native';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';

type SafePictureProps = { active: boolean; reduced: boolean; height: number };

const SIZE = 360;
/** The phone in the Lottie fills about this much height. Below it, scale down (never below 70 %). */
const DESIGN_HEIGHT = 320;
/** Reduce motion: hold this frame (80 of 125). */
const STILL_PROGRESS = 0.64;
const source = require('@/assets/lottie/onboarding-phone.json');

/** Page 3: the phone Lottie. It plays only while the page is current, so only one picture runs at a time. */
export function SafePicture({ active, reduced, height }: SafePictureProps) {
  const ref = React.useRef<LottieView>(null);

  React.useEffect(() => {
    if (reduced)
      return;
    if (active)
      ref.current?.play(0);
    else
      ref.current?.pause();
  }, [active, reduced]);

  const fit = Math.min(1, Math.max(0.7, height / DESIGN_HEIGHT));
  return (
    <View pointerEvents="none" style={styles.fill}>
      <LottieView
        ref={ref}
        testID="onboarding-lottie"
        source={source}
        autoPlay={false}
        loop
        progress={reduced ? STILL_PROGRESS : undefined}
        style={{ width: SIZE, height: SIZE, transform: [{ scale: fit }] }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
