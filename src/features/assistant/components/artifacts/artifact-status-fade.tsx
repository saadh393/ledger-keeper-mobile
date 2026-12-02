import * as React from 'react';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { messageMs } from '@/lib/theme/motion';

export type ArtifactStatusFadeProps = {
  status: string;
  children: React.ReactNode;
};

const fadeIn = FadeIn.duration(messageMs);

export function ArtifactStatusFade({ status, children }: ArtifactStatusFadeProps) {
  const [initialStatus] = React.useState(status);
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View key={status} entering={status === initialStatus || reducedMotion ? undefined : fadeIn}>
      {children}
    </Animated.View>
  );
}
