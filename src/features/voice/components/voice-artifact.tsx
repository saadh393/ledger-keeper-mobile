import type { ArtifactComponentProps } from '@/features/assistant/components/artifacts/artifact-registry';
import type { VoiceArtifactData } from '@/features/voice/schemas/voice-artifact-schema';
import * as React from 'react';
import { View } from 'react-native';
import { VoiceNoteBubble } from '@/features/voice/components/voice-note-bubble';

export function VoiceArtifact({ data }: ArtifactComponentProps<VoiceArtifactData>) {
  return (
    <View className="items-end">
      <VoiceNoteBubble voice={data} />
    </View>
  );
}
