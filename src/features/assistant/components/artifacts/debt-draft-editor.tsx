import type { useDraftAction } from '@/features/assistant/api/use-draft-action';
import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import { HandCoins } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { DebtDraftOpenFields } from '@/features/assistant/components/artifacts/debt-draft-open-fields';
import { DebtDraftRepayFields } from '@/features/assistant/components/artifacts/debt-draft-repay-fields';
import { DraftActionError } from '@/features/assistant/components/artifacts/draft-action-error';
import { toDebtDraftConfirmInput } from '@/features/assistant/utils/debt-draft-values';

export type DebtDraftEditorProps = {
  data: DebtDraftArtifactData;
  values: DebtDraftValues;
  onChange: (values: DebtDraftValues) => void;
  action: ReturnType<typeof useDraftAction>;
};

export function DebtDraftEditor({ data, values, onChange, action }: DebtDraftEditorProps) {
  const { t } = useTranslation();
  const isRepay = data.operation === 'repay';
  const input = toDebtDraftConfirmInput(data, values);
  const saving = data.status === 'saving' || action.pending === 'confirm-debt';
  const disabled = saving || Boolean(action.pending);
  const fields = { data, values, onChange, disabled };

  return (
    <ArtifactCard
      testID="debt-draft"
      label={t(isRepay ? 'loans.repay.title' : 'assistant.debtDraft.title')}
      icon={HandCoins}
      tone="warning"
      footer={(
        <>
          <DraftActionError failed={action.failed} message={action.message} onRetry={action.retry} />
          <View className="w-full flex-row justify-end gap-2">
            <Button
              testID="debt-draft-discard"
              variant="ghost"
              size="sm"
              fullWidth={false}
              label={action.pending === 'dismiss' ? t('assistant.draft.discarding') : t('assistant.draft.discard')}
              disabled={disabled}
              pending={action.pending === 'dismiss'}
              onPress={() => action.run({ type: 'dismiss' })}
            />
            <Button
              testID="debt-draft-save"
              size="sm"
              fullWidth={false}
              label={saving ? t(isRepay ? 'loans.repay.saving' : 'assistant.draft.saving') : t(isRepay ? 'loans.repay.save' : 'assistant.draft.save')}
              disabled={!input || disabled}
              pending={saving}
              onPress={() => input && action.run({ type: 'confirm-debt', input })}
            />
          </View>
        </>
      )}
    >
      <View className="pt-3">
        {isRepay ? <DebtDraftRepayFields {...fields} /> : <DebtDraftOpenFields {...fields} />}
      </View>
    </ArtifactCard>
  );
}
