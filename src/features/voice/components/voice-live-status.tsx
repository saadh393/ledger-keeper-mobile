import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';

const labels: Record<LiveStatus, string> = {
  connecting: 'voice.listening',
  live: 'voice.live',
  offline: 'voice.recording',
};

const dots: Record<LiveStatus, string> = {
  connecting: 'bg-ink-500',
  live: 'bg-forest-500',
  offline: 'bg-clay-500',
};

export function VoiceLiveStatus({ status }: { status: LiveStatus }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);

  React.useEffect(() => {
    if (!reducedMotion)
      pulse.set(withRepeat(withTiming(0.35, { duration: 700, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reducedMotion, pulse]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.get() }));

  return (
    <View testID="voice-live-status" className="flex-row items-center gap-1.5">
      <Animated.View className={`size-2 rounded-full ${dots[status]}`} style={dotStyle} />
      <Text className="text-label text-ink-700">{t(labels[status])}</Text>
    </View>
  );
}
