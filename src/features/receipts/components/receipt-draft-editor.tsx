import type { useDraftAction } from '@/features/assistant/api/use-draft-action';
import type { ReceiptDraftArtifactData } from '@/features/receipts/schemas/receipt-artifact-schemas';
import type { ReceiptDraftValues, ReceiptItemValues } from '@/features/receipts/utils/receipt-draft-values';
import { randomUUID } from 'expo-crypto';
import { Plus, ReceiptText } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ReceiptDraftFooter } from '@/features/receipts/components/receipt-draft-footer';
import { ReceiptDraftHeader } from '@/features/receipts/components/receipt-draft-header';
import { ReceiptDraftItem } from '@/features/receipts/components/receipt-draft-item';
import { ReceiptDraftTotals } from '@/features/receipts/components/receipt-draft-totals';
import { ReceiptInstallmentFields } from '@/features/receipts/components/receipt-installment-fields';
import { ReceiptItemList } from '@/features/receipts/components/receipt-item-list';
import { ReceiptPlanFields } from '@/features/receipts/components/receipt-plan-fields';
import { useReceiptCategories } from '@/features/receipts/hooks/use-receipt-categories';
import { createReceiptItem, getReceiptTotals, MAX_RECEIPT_ITEMS, toPayInstallmentInput, toReceiptConfirmInput } from '@/features/receipts/utils/receipt-draft-values';
import { formatCurrency } from '@/lib/format/currency';
import { formatDate } from '@/lib/format/date';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptDraftEditorProps = {
  data: ReceiptDraftArtifactData;
  values: ReceiptDraftValues;
  onChange: (values: ReceiptDraftValues) => void;
  currency: string;
  action: ReturnType<typeof useDraftAction>;
};

const DRAFT_ROW_LIMIT = 6;

function keyOf(item: ReceiptItemValues) {
  return item.key;
}

/**
 * Receipt draft: header facts, compact item rows (one opens in place as the
 * editor), totals, the EMI switch, and Discard / Save. An installment payment
 * receipt shows the plan fields instead of items.
 */
export function ReceiptDraftEditor({ data, values, onChange, currency, action }: ReceiptDraftEditorProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const isPaying = data.documentType === 'installment_payment' && data.plans.length > 0;
  const disabled = Boolean(action.pending);
  const { subtotal, total } = getReceiptTotals(values.items, data.adjustment);
  const confirmInput = isPaying ? null : toReceiptConfirmInput(values, data.adjustment);
  const payInput = isPaying ? toPayInstallmentInput(values) : null;
  const { items } = values;
  const categories = useReceiptCategories([...data.categories, ...items.map(item => item.category.trim())]);
  const canAdd = !disabled && items.length < MAX_RECEIPT_ITEMS;

  const save = () => {
    if (payInput)
      action.run({ type: 'pay-installment', input: payInput });
    else if (confirmInput)
      action.run({ type: 'confirm-receipt', input: confirmInput });
  };

  const addItem = () => {
    const item = createReceiptItem(randomUUID());
    onChange({ ...values, items: [...items, item] });
    setOpenKey(item.key);
    if (items.length >= DRAFT_ROW_LIMIT)
      setExpanded(true);
  };

  const renderItem = (item: ReceiptItemValues, index: number) => (
    <ReceiptDraftItem
      item={item}
      index={index}
      open={openKey === item.key}
      first={index === 0 || items[index - 1]?.key === openKey}
      names={categories.names}
      colorOf={categories.colorOf}
      currency={currency}
      canRemove={items.length > 1}
      disabled={disabled}
      onOpen={() => setOpenKey(item.key)}
      onClose={() => setOpenKey(null)}
      onChange={next => onChange({ ...values, items: items.map(entry => (entry.key === item.key ? next : entry)) })}
      onRemove={() => onChange({ ...values, items: items.filter(entry => entry.key !== item.key) })}
    />
  );

  return (
    <ArtifactCard
      testID="receipt-draft"
      label={t('receipts.draft.label')}
      icon={ReceiptText}
      tone="warning"
      meta={<Text className="rounded-full bg-wheat-200 px-2 py-0.5 text-meta font-semibold text-ink-900">{t('receipts.draft.badge')}</Text>}
      footer={<ReceiptDraftFooter values={values} isPaying={isPaying} canSave={Boolean(confirmInput || payInput)} action={action} onSave={save} />}
    >
      <ReceiptDraftHeader values={values} showCount={!isPaying} disabled={disabled} onChange={onChange} />
      {data.duplicate
        ? (
            <Text testID="receipt-duplicate" accessibilityRole="alert" className="mb-3 rounded-2xl bg-wheat-200 px-3 py-2 text-meta text-ink-900">
              {t('receipts.draft.duplicate', {
                title: data.duplicate.title,
                date: formatDate(data.duplicate.dateIso, locale),
                amount: formatCurrency(data.duplicate.amount, locale, currency),
              })}
            </Text>
          )
        : null}
      {isPaying
        ? <ReceiptPlanFields plans={data.plans} values={values} currency={currency} disabled={disabled} onChange={onChange} />
        : (
            <>
              <View className="-mx-1">
                <ReceiptItemList
                  testID="receipt-items"
                  items={items}
                  limit={DRAFT_ROW_LIMIT}
                  expanded={expanded}
                  onExpandedChange={setExpanded}
                  keyOf={keyOf}
                  renderItem={renderItem}
                  footer={(
                    <Pressable
                      testID="receipt-add-item"
                      accessibilityRole="button"
                      disabled={!canAdd}
                      onPress={addItem}
                      hitSlop={4}
                      className={`mt-1.5 min-h-10 flex-row items-center gap-1 self-start rounded-full px-1.5 active:opacity-70 ${canAdd ? '' : 'opacity-40'}`}
                    >
                      <Plus size={15} strokeWidth={2.2} color={colors.accent} />
                      <Text className="text-label font-semibold text-accent">{t('receipts.draft.add')}</Text>
                    </Pressable>
                  )}
                />
              </View>
              <ReceiptDraftTotals subtotal={subtotal} adjustment={data.adjustment} total={total} original={data.original} currency={currency} />
              <ReceiptInstallmentFields values={values} disabled={disabled} onChange={onChange} />
            </>
          )}
    </ArtifactCard>
  );
}
