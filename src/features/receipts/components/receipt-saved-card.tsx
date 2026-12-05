import type { ReceiptCategoryGroup } from '@/features/receipts/components/receipt-category-summary';
import type { ReceiptDraftArtifactData } from '@/features/receipts/schemas/receipt-artifact-schemas';
import { CalendarClock, Check, EllipsisVertical } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';
import { useArtifactRowActions } from '@/features/assistant/hooks/use-artifact-row-actions';
import { formatRowAmount } from '@/features/ledger/utils/format-row-amount';
import { ReceiptCategorySummary } from '@/features/receipts/components/receipt-category-summary';
import { ReceiptItemList } from '@/features/receipts/components/receipt-item-list';
import { ReceiptItemRow } from '@/features/receipts/components/receipt-item-row';
import { useReceiptCategories } from '@/features/receipts/hooks/use-receipt-categories';
import { toReceiptTransaction } from '@/features/receipts/utils/to-receipt-transaction';
import { formatCurrency } from '@/lib/format/currency';
import { formatDate } from '@/lib/format/date';
import { formatNumber } from '@/lib/format/number';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptSavedCardProps = {
  data: ReceiptDraftArtifactData;
  currency: string;
  artifactId?: string;
};

type SavedItem = ReceiptDraftArtifactData['items'][number] & { key: string; category: string };

const SAVED_ROW_LIMIT = 5;

function keyOf(item: SavedItem) {
  return item.key;
}

/** Items per category, largest spend first. */
function groupByCategory(items: SavedItem[]): ReceiptCategoryGroup[] {
  const groups = new Map<string, ReceiptCategoryGroup>();
  for (const item of items) {
    const group = groups.get(item.category) ?? { name: item.category, count: 0, sum: 0 };
    group.count += 1;
    group.sum += item.amount ?? 0;
    groups.set(item.category, group);
  }
  return [...groups.values()].sort((a, b) => b.sum - a.sum);
}

/** The receipt became an installment plan: no expense yet, each payment is recorded later. */
function ReceiptPlanCreatedCard({ data }: { data: ReceiptDraftArtifactData }) {
  const { t } = useTranslation();
  return (
    <ArtifactCard testID="receipt-plan-created" label={t('receipts.draft.planCreated')} icon={CalendarClock} tone="info">
      <View className="py-2">
        <Text className="text-row-title text-ink-900">{data.title ?? data.merchant ?? t('receipts.image.label')}</Text>
        <Text className="mt-0.5 text-meta text-ink-500">{t('receipts.draft.planCreatedBody')}</Text>
      </View>
    </ArtifactCard>
  );
}

export function ReceiptSavedCard({ data, currency, artifactId }: ReceiptSavedCardProps) {
  const { t } = useTranslation();
  const row = toReceiptTransaction(data, t('receipts.draft.adjustment'));
  const { locale, actions, sheets } = useArtifactRowActions(currency, artifactId);
  const colors = useThemeColors();
  const [filter, setFilter] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const fallback = t('receipts.saved.uncategorized');
  const items: SavedItem[] = data.items.map((item, index) => ({ ...item, key: String(index), category: item.category?.trim() || fallback }));
  const groups = groupByCategory(items);
  const categories = useReceiptCategories(groups.map(group => group.name));
  const shown = filter === null ? items : items.filter(item => item.category === filter);
  const subtotal = items.reduce((sum, item) => sum + (item.amount ?? 0), 0);

  if (data.savedAs === 'installment_plan')
    return <ReceiptPlanCreatedCard data={data} />;

  // A deleted receipt and an installment payment stay a single ledger row.
  if (row.deleted || data.savedAs === 'installment_payment') {
    const label = t(data.savedAs === 'installment_payment' ? 'receipts.draft.paymentSaved' : 'assistant.draft.saved');
    return (
      <ArtifactCard testID="receipt-saved" label={label} icon={Check} tone={row.deleted ? 'info' : 'expense'}>
        <View className="-mx-4 pb-1">
          <ArtifactTransactionRow row={row} currency={currency} artifactId={artifactId} />
        </View>
      </ArtifactCard>
    );
  }

  const chooseFilter = (name: string | null) => {
    setFilter(current => (name === null || current === name ? null : name));
    setExpanded(false);
  };

  return (
    <ArtifactCard
      testID="receipt-saved"
      label={t('assistant.draft.saved')}
      icon={Check}
      tone="expense"
      celebrate
      meta={(
        <Pressable
          testID="receipt-saved-more"
          accessibilityRole="button"
          accessibilityLabel={t('receipts.saved.moreActions')}
          onPress={() => actions.openMenu(row)}
          className="-my-1.5 -mr-2.5 size-10 items-center justify-center rounded-full active:bg-paper-200"
        >
          <EllipsisVertical size={18} strokeWidth={2} color={colors['ink-500']} />
        </Pressable>
      )}
    >
      <View className="pt-1">
        <Text numberOfLines={2} className="text-row-title font-semibold text-ink-900">{row.name || t('receipts.image.label')}</Text>
        <Text className="text-meta text-ink-500 tabular-nums">
          {`${formatDate(data.dateIso, locale)} · ${t('receipts.draft.itemCount', { count: items.length, number: formatNumber(items.length, locale) })}`}
        </Text>
        <Text testID="receipt-saved-total" className="mt-1.5 mb-2.5 text-headline font-semibold text-clay-500 tabular-nums">
          {formatRowAmount(row, locale, currency)}
        </Text>
        <ReceiptCategorySummary groups={groups} colorOf={categories.colorOf} filter={filter} currency={currency} onFilter={chooseFilter} />
        <View className="-mx-1">
          <ReceiptItemList
            testID="receipt-saved-items"
            items={shown}
            limit={SAVED_ROW_LIMIT}
            expanded={expanded}
            onExpandedChange={setExpanded}
            keyOf={keyOf}
            renderItem={(item, index) => (
              <ReceiptItemRow
                testID={`receipt-saved-item-${item.key}`}
                title={item.title}
                category={item.category}
                color={categories.colorOf(item.category)}
                quantity={item.quantity}
                unit={item.unit}
                amount={item.amount ?? 0}
                currency={currency}
                first={index === 0}
              />
            )}
          />
        </View>
        {data.adjustment
          ? (
              <View testID="receipt-saved-adjustment" className="mt-2.5 gap-0.5 border-t border-dashed border-border pt-2.5">
                <View className="flex-row justify-between gap-3">
                  <Text className="text-meta text-ink-500">{t('receipts.saved.items')}</Text>
                  <Text className="text-meta text-ink-700 tabular-nums">{formatCurrency(subtotal, locale, currency)}</Text>
                </View>
                <View className="flex-row justify-between gap-3">
                  <Text className="text-meta text-ink-500">{t('receipts.draft.adjustment')}</Text>
                  <Text className="text-meta text-ink-700 tabular-nums">{formatCurrency(data.adjustment, locale, currency)}</Text>
                </View>
              </View>
            )
          : null}
      </View>
      {sheets}
    </ArtifactCard>
  );
}
