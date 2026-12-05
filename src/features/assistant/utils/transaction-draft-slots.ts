import type { TransactionDraftArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import type { DraftValues } from '@/features/assistant/utils/draft-confirm-input';
import { isDraftAmountMissing } from '@/features/assistant/utils/draft-confirm-input';

export type TransactionSlot = 'kind' | 'amount' | 'title' | 'category';
export const transactionSlotOrder: readonly TransactionSlot[] = ['kind', 'amount', 'title', 'category'];

/** A slot is a gap when its value is missing, not only when the AI listed it. Tray order. */
export function missingTransactionSlots(values: DraftValues): TransactionSlot[] {
  return [
    !values.kind && 'kind' as const,
    isDraftAmountMissing(values) && 'amount' as const,
    !values.title.trim() && 'title' as const,
    !values.category.trim() && 'category' as const,
  ].filter(slot => slot !== false);
}

/** Category names for a kind (all categories while the kind is unknown), plus the current value. */
export function categoryChoices(data: TransactionDraftArtifactData, kind: DraftValues['kind'], current: string) {
  const names = kind && data.categoriesByKind ? data.categoriesByKind[kind] : data.categories;
  return [...new Set([...names, current].filter(Boolean))];
}

/** Changing the kind clears a category that the new kind does not have. */
export function withKind(data: TransactionDraftArtifactData, values: DraftValues, kind: 'income' | 'expense'): DraftValues {
  const names = data.categoriesByKind ? data.categoriesByKind[kind] : data.categories;
  return { ...values, kind, category: names.includes(values.category) ? values.category : '' };
}
