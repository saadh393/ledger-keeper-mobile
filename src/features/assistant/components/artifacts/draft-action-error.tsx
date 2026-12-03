import type { DraftAction } from '@/features/assistant/api/run-draft-action';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Button, Text } from '@/components/ui';
import { artifactMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { standardEasing } from '@/lib/theme/motion';

export type DraftActionErrorProps = {
  failed: DraftAction['type'] | null;
  message?: string | null;
  onRetry: () => void;
};

const { distance, overshoot, legMs, settleMs } = artifactMotion.shake;
const fadeIn = FadeIn.duration(artifactMotion.stateMs).easing(standardEasing);

/** Error state shake: left, right with overshoot, back. Replays on every new failure (the row remounts). */
function useShake() {
  const reducedMotion = useReducedMotion();
  const x = useSharedValue(0);
  React.useEffect(() => {
    if (reducedMotion)
      return;
    const leg = { duration: legMs, easing: standardEasing };
    const settle = { duration: settleMs, easing: standardEasing };
    x.set(withSequence(
      withTiming(-distance, leg),
      withTiming(distance, leg),
      withTiming(-overshoot, settle),
      withTiming(0, settle),
    ));
  }, [reducedMotion, x]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
}

export function DraftActionError({ failed, message, onRetry }: DraftActionErrorProps) {
  const { t } = useTranslation();
  if (!failed)
    return null;
  return <DraftActionErrorRow text={message ?? t(`assistant.draft.errors.${failed}`)} retryLabel={t('assistant.draft.retry')} onRetry={onRetry} />;
}

function DraftActionErrorRow({ text, retryLabel, onRetry }: { text: string; retryLabel: string; onRetry: () => void }) {
  const shake = useShake();
  return (
    <Animated.View testID="draft-error" accessibilityRole="alert" entering={fadeIn} style={shake} className="w-full flex-row items-center gap-2 px-2">
      <Text className="min-w-0 flex-1 text-meta text-clay-500">{text}</Text>
      <Button testID="draft-retry" variant="text" size="sm" fullWidth={false} label={retryLabel} onPress={onRetry} />
    </Animated.View>
  );
}
