import type { useDraftAction } from '@/features/assistant/api/use-draft-action';
import type { ReceiptDraftValues } from '@/features/receipts/utils/receipt-draft-values';
import { Info, Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { DraftActionError } from '@/features/assistant/components/artifacts/draft-action-error';
import { isReceiptItemValid } from '@/features/receipts/utils/receipt-draft-values';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptDraftFooterProps = {
  values: ReceiptDraftValues;
  isPaying: boolean;
  canSave: boolean;
  action: ReturnType<typeof useDraftAction>;
  onSave: () => void;
};

function getSaveLabel(isPaying: boolean, isEmi: boolean) {
  if (isPaying)
    return 'receipts.draft.payInstallment';
  return isEmi ? 'receipts.draft.createPlan' : 'receipts.draft.save';
}

/**
 * Discard / Save, with one line above them: why Save is off (warning), or the
 * note that the AI picks a category for items without one.
 */
export function ReceiptDraftFooter({ values, isPaying, canSave, action, onSave }: ReceiptDraftFooterProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const disabled = Boolean(action.pending);
  const isSaving = action.pending === 'confirm-receipt' || action.pending === 'pay-installment';
  const blocked = isPaying ? 0 : values.items.filter(item => !isReceiptItemValid(item)).length;
  const auto = isPaying ? 0 : values.items.filter(item => !item.category.trim()).length;

  let note: { warn: boolean; text: string } | null = null;
  if (isPaying && !canSave)
    note = { warn: true, text: t('receipts.draft.needsPlan') };
  else if (blocked)
    note = { warn: true, text: t('receipts.draft.needsNameAmount', { count: blocked, number: formatNumber(blocked, locale) }) };
  else if (!canSave && !isPaying)
    note = { warn: true, text: t(values.emi ? 'receipts.draft.needsEmi' : 'receipts.draft.needsTotal') };
  else if (auto)
    note = { warn: false, text: t('receipts.draft.aiPicksNote', { count: auto, number: formatNumber(auto, locale) }) };

  return (
    <>
      <DraftActionError failed={action.failed} onRetry={action.retry} />
      {note
        ? (
            <View testID="receipt-footer-note" className="w-full flex-row items-start gap-1.5 px-2 pb-1">
              {note.warn
                ? <Info size={14} strokeWidth={2} color={colors['wheat-700']} style={{ marginTop: 1 }} />
                : <Sparkles size={14} strokeWidth={1.8} color={colors.accent} style={{ marginTop: 1 }} />}
              <Text className={`min-w-0 flex-1 text-meta ${note.warn ? 'font-semibold text-wheat-700' : 'text-ink-500'}`}>{note.text}</Text>
            </View>
          )
        : null}
      <View className="w-full flex-row justify-end gap-2">
        <Button
          testID="receipt-discard"
          variant="ghost"
          size="sm"
          fullWidth={false}
          label={action.pending === 'dismiss' ? t('assistant.draft.discarding') : t('assistant.draft.discard')}
          disabled={disabled}
          pending={action.pending === 'dismiss'}
          onPress={() => action.run({ type: 'dismiss' })}
        />
        <Button
          testID="receipt-save"
          size="sm"
          fullWidth={false}
          label={isSaving ? t('assistant.draft.saving') : t(getSaveLabel(isPaying, values.emi))}
          disabled={!canSave || disabled}
          pending={isSaving}
          onPress={onSave}
        />
      </View>
    </>
  );
}
