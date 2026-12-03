import { Check } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text, ToneTile } from '@/components/ui';
import { successPop, useLiveSwap } from '@/features/assistant/components/artifacts/artifact-motion';

export type ClarificationAnsweredProps = {
  question: string;
  answer: string;
};

export function ClarificationAnswered({ question, answer }: ClarificationAnsweredProps) {
  const reducedMotion = useReducedMotion();
  const pop = useLiveSwap() && !reducedMotion;
  return (
    <View
      testID="clarification-answered"
      accessible
      accessibilityLabel={`${question} ${answer}`}
      className="flex-row items-center gap-3 rounded-3xl bg-surface-container px-4 py-3"
    >
      <Animated.View entering={pop ? successPop : undefined}>
        <ToneTile tone="income" icon={Check} size="sm" iconSize={16} />
      </Animated.View>
      <Text className="min-w-0 flex-1 text-body text-ink-500">
        {`${question} `}
        <Text className="text-body font-medium text-ink-900">{answer}</Text>
      </Text>
    </View>
  );
}
