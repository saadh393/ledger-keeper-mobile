import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { motion } from '@/lib/theme/motion';

/** Rises 16 dp with a slight scale on the snackbar spring; leaves faster than it came. */
function snackEntering() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 16 }, { scale: 0.97 }] },
    animations: {
      opacity: withTiming(1, { duration: 200 }),
      transform: [{ translateY: withSpring(0, motion.morph) }, { scale: withSpring(1, motion.morph) }],
    },
  };
}

function snackExiting() {
  'worklet';
  return {
    initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
    animations: {
      opacity: withTiming(0, { duration: 160 }),
      transform: [{ translateY: withSpring(8, motion.settle) }],
    },
  };
}

export type UndoSnackbarProps = {
  message: string;
  action: string;
  /** Height of the AI bar. The snackbar floats just above it. */
  barHeight: number;
  onUndo: () => void;
  testID: string;
  actionTestID?: string;
};

/** "Something happened · Undo" above the AI bar. */
export function UndoSnackbar({ message, action, barHeight, onUndo, testID, actionTestID = `${testID}-action` }: UndoSnackbarProps) {
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View
      testID={testID}
      entering={reducedMotion ? FadeIn.duration(150) : snackEntering}
      exiting={reducedMotion ? FadeOut.duration(120) : snackExiting}
      accessibilityLiveRegion="polite"
      className="absolute inset-x-4 min-h-12 flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-surface-container py-1 pr-1 pl-4"
      style={{ bottom: barHeight + 8, elevation: 4 }}
    >
      <Text className="shrink text-body text-ink-900">{message}</Text>
      <Pressable
        testID={actionTestID}
        accessibilityRole="button"
        onPress={onUndo}
        className="min-h-11 justify-center rounded-full px-4 active:bg-paper-200"
      >
        <Text className="text-row-title text-link">{action}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** "Note discarded · Undo", while a discarded voice note can still come back. */
export function VoiceUndoSnackbar({ barHeight, onUndo }: { barHeight: number; onUndo: () => void }) {
  const { t } = useTranslation();
  return <UndoSnackbar testID="voice-undo-snackbar" message={t('voice.discarded')} action={t('voice.undo')} barHeight={barHeight} onUndo={onUndo} actionTestID="voice-undo" />;
}
