import type { ChatMessage } from '@/features/assistant/schemas/conversation-schema';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';
import { VoiceNoteBubble } from '@/features/voice/components/voice-note-bubble';
import { getVoiceArtifact } from '@/features/voice/utils/get-voice-artifact';
import { riseIn } from '@/lib/theme/rise-in';

export type AssistantMessageProps = {
  message: ChatMessage;
  currency?: string;
  enterOffset?: number;
};

export function AssistantMessage({ message, currency = 'BDT', enterOffset }: AssistantMessageProps) {
  const reducedMotion = useReducedMotion();
  const isUser = message.role === 'user';
  const voice = isUser ? getVoiceArtifact(message) : null;
  const entering = React.useMemo(() => (enterOffset === undefined || reducedMotion ? undefined : riseIn(enterOffset)), [enterOffset, reducedMotion]);

  return (
    <Animated.View testID={`assistant-message-${message.role}`} entering={entering} className={`gap-3 px-4 py-2 ${isUser ? 'items-end' : 'items-stretch'}`}>
      {voice ? <VoiceNoteBubble voice={voice} /> : null}
      {message.text && isUser && !voice
        ? (
            <View className="max-w-[85%] rounded-3xl rounded-tr bg-selected px-4 py-2.5">
              <Text selectable className="text-body text-on-selected">{message.text}</Text>
            </View>
          )
        : null}
      {message.text && !isUser ? <Text selectable className="text-body leading-[22px] text-ink-900">{message.text}</Text> : null}
      {message.artifacts?.filter(artifact => artifact.type !== 'voice').map(artifact => <ArtifactRenderer key={artifact.id} artifact={artifact} currency={currency} />)}
    </Animated.View>
  );
}
