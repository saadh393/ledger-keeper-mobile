import { FadeIn, FadeOut, LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { messageMs, standardEasing } from '@/lib/theme/motion';

// design.md: state change 120 ms. Blocks that change the sheet height use the
// 200 ms message duration so the content below glides instead of jumping.
const stateMs = 120;

const motion = {
  entering: FadeIn.duration(messageMs).easing(standardEasing),
  exiting: FadeOut.duration(stateMs).easing(standardEasing),
  layout: LinearTransition.duration(messageMs).easing(standardEasing),
  select: FadeIn.duration(stateMs).easing(standardEasing),
};

const reduced: Partial<typeof motion> = {};

export function useFormMotion(): Partial<typeof motion> {
  return useReducedMotion() ? reduced : motion;
}
