import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { motion } from '@/lib/theme/motion';
import { springLayout } from '@/lib/theme/spring-layout';

export type VoicePhase = LiveStatus | 'finishing' | 'review';

const labels: Record<VoicePhase, string> = {
  connecting: 'voice.listening',
  live: 'voice.live',
  offline: 'voice.recording',
  finishing: 'voice.finishing',
  review: 'voice.review',
};

const dots: Record<VoicePhase, string> = {
  connecting: 'bg-ink-500',
  live: 'bg-forest-500',
  offline: 'bg-clay-500',
  finishing: 'bg-accent',
  review: 'bg-accent',
};

const pillLayout = springLayout(motion.indicator);

export function VoiceLiveStatus({ phase }: { phase: VoicePhase }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const isSteady = phase === 'review';

  React.useEffect(() => {
    if (reducedMotion || isSteady)
      pulse.set(withTiming(1, { duration: 160 }));
    else
      pulse.set(withRepeat(withTiming(0.35, { duration: phase === 'finishing' ? 420 : 700, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reducedMotion, isSteady, phase, pulse]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.get() }));

  return (
    <Animated.View
      testID="voice-live-status"
      layout={reducedMotion ? undefined : pillLayout}
      className="flex-row items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1"
    >
      <Animated.View className={`size-2 rounded-full ${dots[phase]}`} style={dotStyle} />
      <Animated.View key={phase} entering={FadeIn.duration(180)} exiting={FadeOut.duration(100)}>
        <Text className="text-label text-ink-700">{t(labels[phase])}</Text>
      </Animated.View>
    </Animated.View>
  );
}
