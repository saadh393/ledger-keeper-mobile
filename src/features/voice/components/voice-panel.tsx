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

/** The glow behind the panel. It lives inside the bar, so it also tints the dock row. */
export function VoicePanelGlow({ voice, panelHeight }: { voice: VoicePanelProps['voice']; panelHeight: number }) {
  const layout = useReducedMotion() ? undefined : grow;
  return (
    <Animated.View layout={layout} pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -(panelHeight + glowOverhang) }]}>
      <VoiceGlow active={voice.status === 'recording'} level={voice.level} fadeHeight={glowOverhang} />
    </Animated.View>
  );
}

export type VoicePanelProps = {
  voice: ReturnType<typeof useVoiceInput>;
  /** Height of the AI bar. The panel sits right on top of it. */
  barHeight: number;
  phase: VoicePhase;
  credits: number | null;
  /** Opens the paywall from the credit-limit line in Review. */
  onGetCredits: () => void;
  /** A tap notice ("Nothing new heard…"), shown at the top of the panel so the dock row never moves. */
  notice?: React.ReactNode;
  onHeightChange: (height: number) => void;
};

/**
 * Transcript, review and status, floating over the screen above the dock.
 * Its parent must contain it: Android sends touches only to views inside their parent's bounds,
 * and the review field needs real touches to place the caret.
 */
export function VoicePanel({ voice, barHeight, phase, credits, onGetCredits, notice, onHeightChange }: VoicePanelProps) {
  const layout = useReducedMotion() ? undefined : grow;

  return (
    <>
      <Animated.View layout={layout} testID="voice-panel" className="absolute inset-x-3" style={{ bottom: barHeight }} onLayout={event => onHeightChange(event.nativeEvent.layout.height)}>
        {notice}
        {voice.isReviewing
          ? <VoiceReview draft={voice.draft} onChangeDraft={voice.setDraft} autoFocus={voice.focusDraft} caret={voice.editCaret} />
          : <VoiceLiveTranscript text={voice.liveText} status={voice.liveStatus} showHint={voice.showHint} onEdit={voice.edit} earlier={voice.isAppending ? voice.draft : null} />}
        <VoiceRecordingBar
          stopReason={voice.isReviewing ? voice.stopReason : null}
          credits={credits}
          creditSecondsLeft={voice.capReason === 'credit-limit' ? voice.secondsLeft : null}
          phase={phase}
          onGetCredits={onGetCredits}
        />
      </Animated.View>
    </>
  );
}
