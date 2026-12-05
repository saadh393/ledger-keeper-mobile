import type { useDraftAction } from '@/features/assistant/api/use-draft-action';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button, Text } from '@/components/ui';
import { usePop } from '@/features/assistant/components/artifacts/artifact-motion';
import { DraftActionError } from '@/features/assistant/components/artifacts/draft-action-error';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type DraftFooterProps = {
  action: ReturnType<typeof useDraftAction>;
  /** Fields are still missing: Save looks "soft off" but stays pressable. */
  gaps: boolean;
  saving: boolean;
  saveLabel: string;
  savingLabel: string;
  onSave: () => void;
  /** Save pressed with gaps: shake the gaps and open the tray on the first one. */
  onBlocked: () => void;
  testIDPrefix: 'draft' | 'debt-draft';
};

/**
 * Discard (text) · Save (primary). With gaps Save is "soft off" (ink-900 at 9 %)
 * and a press warns instead of saving. When the last gap fills, Save pops once.
 * Saving: spinner + label, both buttons locked.
 */
export function DraftFooter({ action, gaps, saving, saveLabel, savingLabel, onSave, onBlocked, testIDPrefix }: DraftFooterProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const popStyle = usePop(!gaps);
  const locked = saving || Boolean(action.pending);

  const save = () => {
    if (!gaps) {
      onSave();
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onBlocked();
  };

  return (
    <>
      <DraftActionError failed={action.failed} message={action.message} onRetry={action.retry} />
      <View className="w-full flex-row justify-end gap-2 pt-1">
        <Button
          testID={`${testIDPrefix}-discard`}
          variant="text"
          size="sm"
          fullWidth={false}
          className="min-h-9 px-4"
          textClassName="text-body font-semibold"
          label={action.pending === 'dismiss' ? t('assistant.draft.discarding') : t('assistant.draft.discard')}
          disabled={locked}
          pending={action.pending === 'dismiss'}
          onPress={() => action.run({ type: 'dismiss' })}
        />
        <Animated.View style={popStyle}>
          <Button
            testID={`${testIDPrefix}-save`}
            size="sm"
            fullWidth={false}
            className="min-h-9 px-4"
            style={gaps ? { backgroundColor: withAlpha(colors['ink-900'], 0.09) } : undefined}
            accessibilityHint={gaps ? t('assistant.draft.fillGaps') : undefined}
            disabled={locked}
            onPress={save}
          >
            {saving
              ? (
                  <View className="flex-row items-center gap-1.5">
                    <ActivityIndicator size="small" color={colors['on-accent']} style={{ transform: [{ scale: 0.7 }], marginVertical: -4 }} />
                    <Text className="text-body font-semibold text-on-accent">{savingLabel}</Text>
                  </View>
                )
              : <Text className={`text-body font-semibold ${gaps ? 'text-ink-500' : 'text-on-accent'}`}>{saveLabel}</Text>}
          </Button>
        </Animated.View>
      </View>
    </>
  );
}
