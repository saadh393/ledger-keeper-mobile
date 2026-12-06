import * as React from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { cancelAnimation, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { dragPosition, nextPage } from '@/features/onboarding/utils/next-page';
import { motion } from '@/lib/theme/motion';

type PagerOptions = { count: number; start: number; locked: boolean; reduced: boolean };

/**
 * Pager state: `index` (React, the current page) and `position` (UI thread, in pages, follows the finger).
 * Page colours and the track both read `position`, so the colour follows the finger (_ui/onboarding.md §4).
 */
export function useOnboardingPager({ count, start, locked, reduced }: PagerOptions) {
  const [index, setIndex] = React.useState(start);
  const position = useSharedValue(start);
  const committed = useSharedValue(start);
  const width = useSharedValue(0);
  const grabbedAt = useSharedValue(0);

  const goTo = React.useCallback((k: number) => {
    const target = Math.max(0, Math.min(count - 1, k));
    committed.value = target;
    position.value = reduced ? target : withSpring(target, motion.morph);
    setIndex(target);
  }, [committed, count, position, reduced]);

  const gesture = React.useMemo(() => Gesture.Pan()
    .enabled(!locked)
    .activeOffsetX([-10, 10])
    .failOffsetY([-12, 12])
    .onStart(() => {
      cancelAnimation(position);
      // Grabbed mid-spring: count the distance the track is already off its page.
      grabbedAt.value = (committed.value - position.value) * width.value;
    })
    .onUpdate((e) => {
      if (width.value > 0)
        position.value = dragPosition({ index: committed.value, dx: grabbedAt.value + e.translationX, width: width.value, count });
    })
    .onEnd((e) => {
      const target = nextPage({ index: committed.value, dx: grabbedAt.value + e.translationX, vx: e.velocityX, width: width.value, count });
      committed.value = target;
      position.value = reduced ? target : withSpring(target, { ...motion.morph, velocity: width.value > 0 ? -e.velocityX / width.value : 0 });
      scheduleOnRN(setIndex, target);
    }), [committed, count, grabbedAt, locked, position, reduced, width]);

  return { index, position, width, goTo, gesture };
}
