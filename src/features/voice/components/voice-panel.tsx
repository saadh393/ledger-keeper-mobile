import type { VoicePhase } from '@/features/voice/components/voice-live-status';
import type { useVoiceInput } from '@/features/voice/hooks/use-voice-input';
import * as React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { VoiceGlow } from '@/features/voice/components/voice-glow';
import { VoiceLiveTranscript } from '@/features/voice/components/voice-live-transcript';
import { VoiceRecordingBar } from '@/features/voice/components/voice-recording-bar';
import { VoiceReview } from '@/features/voice/components/voice-review';
import { motion } from '@/lib/theme/motion';
import { springLayout } from '@/lib/theme/spring-layout';

/** How far the glow reaches above the panel, so its top edge is never seen. */
const glowOverhang = 72;

/**
 * Panel and glow share one spring, so when a new line arrives the text block and the colours
 * rise together. Runs as a layout transition on the UI thread: no per-frame React work.
 */
const grow = springLayout(motion.morph);

export type VoicePanelProps = {
  voice: ReturnType<typeof useVoiceInput>;
  /** Height of the AI bar. The panel sits right on top of it. */
  barHeight: number;
  phase: VoicePhase;
  credits: number | null;
};

/**
 * Transcript, review and status, floating over the screen above the dock.
 * Rendered inside the AI bar, which turns transparent, so the glow fades into whatever is behind.
 */
export function VoicePanel({ voice, barHeight, phase, credits }: VoicePanelProps) {
  const [panelHeight, setPanelHeight] = React.useState(0);
  const layout = useReducedMotion() ? undefined : grow;

  return (
    <>
      <Animated.View layout={layout} pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -(panelHeight + glowOverhang) }]}>
        <VoiceGlow active={voice.status === 'recording'} level={voice.level} fadeHeight={glowOverhang} />
      </Animated.View>
      <Animated.View layout={layout} testID="voice-panel" className="absolute inset-x-3" style={{ bottom: barHeight }} onLayout={event => setPanelHeight(event.nativeEvent.layout.height)}>
        {voice.isReviewing
          ? <VoiceReview draft={voice.draft} onChangeDraft={voice.setDraft} autoFocus={voice.focusDraft} />
          : <VoiceLiveTranscript text={voice.liveText} status={voice.liveStatus} showHint={voice.showHint} onEdit={voice.edit} />}
        <VoiceRecordingBar hitLimit={voice.stopReason === 'time-limit'} credits={credits} phase={phase} />
      </Animated.View>
    </>
  );
}
