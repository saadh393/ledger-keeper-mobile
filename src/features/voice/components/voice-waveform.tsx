import * as React from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { VoiceWaveBar } from '@/features/voice/components/voice-wave-bar';
import { pushLevel } from '@/features/voice/utils/push-level';

/** Odd count so one bar sits in the middle. The newest level is in the middle and older levels ripple out to both sides. */
const barCount = 7;
const half = Math.floor(barCount / 2);
const bars = Array.from({ length: barCount }, (_, index) => index);
/** Middle bars move more, so the shape reads as a voice, not a meter. */
const weight = (index: number) => 1 - Math.abs(index - half) * 0.14;

export function VoiceWaveform({ level, color }: { level: number; color: string }) {
  const reducedMotion = useReducedMotion();
  const [history, setHistory] = React.useState(() => ({ level, bars: pushLevel([], level, half + 1) }));

  if (history.level !== level)
    setHistory({ level, bars: pushLevel(history.bars, level, half + 1) });

  if (reducedMotion) {
    return (
      <View testID="voice-level" className="h-1.5 w-8 overflow-hidden rounded-full bg-paper-200">
        <View className="h-full rounded-full" style={{ width: `${Math.round(level * 100)}%`, backgroundColor: color }} />
      </View>
    );
  }

  const newest = history.bars.length - 1;
  return (
    <View testID="voice-waveform" className="h-7 flex-row items-center gap-[3px]">
      {bars.map(index => (
        <VoiceWaveBar key={index} color={color} level={(history.bars[newest - Math.abs(index - half)]?.level ?? 0) * weight(index)} />
      ))}
    </View>
  );
}
