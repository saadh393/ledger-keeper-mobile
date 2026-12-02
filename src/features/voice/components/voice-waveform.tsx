import * as React from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { VoiceWaveBar } from '@/features/voice/components/voice-wave-bar';
import { pushLevel } from '@/features/voice/utils/push-level';

const barCount = 7;
const bars = Array.from({ length: barCount }, (_, index) => index);

export function VoiceWaveform({ level }: { level: number }) {
  const reducedMotion = useReducedMotion();
  const [history, setHistory] = React.useState(() => ({ level, bars: pushLevel([], level, barCount) }));

  if (history.level !== level)
    setHistory({ level, bars: pushLevel(history.bars, level, barCount) });

  if (reducedMotion) {
    return (
      <View testID="voice-level" className="h-1.5 w-8 overflow-hidden rounded-full bg-paper-200">
        <View className="h-full rounded-full bg-accent" style={{ width: `${Math.round(level * 100)}%` }} />
      </View>
    );
  }

  return (
    <View testID="voice-waveform" className="h-7 flex-row items-center gap-[3px]">
      {bars.map(index => <VoiceWaveBar key={index} level={history.bars[history.bars.length - barCount + index]?.level ?? 0} />)}
    </View>
  );
}
