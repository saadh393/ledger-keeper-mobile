import type { LiveStatus } from '@/features/voice/utils/create-live-voice';
import type { LiveText } from '@/features/voice/utils/read-soniox-tokens';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { tailLiveText } from '@/features/voice/utils/tail-live-text';

const maxChars = 120;

export type VoiceLiveTranscriptProps = {
  text: LiveText;
  status: LiveStatus;
};

export function VoiceLiveTranscript({ text, status }: VoiceLiveTranscriptProps) {
  const { t } = useTranslation();
  const shown = tailLiveText(text, maxChars);
  const isEmpty = !shown.final.trim() && !shown.interim.trim();

  return (
    <Animated.View testID="voice-live-transcript" entering={FadeIn.duration(200)} className="min-h-[52px] justify-end px-6 pb-3">
      {isEmpty
        ? (
            <Text testID="voice-live-hint" className="text-center text-body text-ink-500">
              {t(status === 'offline' ? 'voice.offlineHint' : 'voice.hint')}
            </Text>
          )
        : (
            <Text testID="voice-live-text" numberOfLines={3} className="text-center text-body-l text-ink-900">
              {shown.final}
              <Text className="text-body-l text-ink-500">{shown.interim}</Text>
            </Text>
          )}
    </Animated.View>
  );
}
