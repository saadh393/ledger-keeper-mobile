import type { TFunction } from 'i18next';
import type { ArtifactComponentProps } from '@/features/assistant/components/artifacts/artifact-registry';
import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtSlot } from '@/features/assistant/utils/debt-draft-slots';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import type { Language } from '@/lib/i18n/resources';
import { Check, HandCoins } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useDraftAction } from '@/features/assistant/api/use-draft-action';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { useAutoOpen } from '@/features/assistant/components/artifacts/artifact-motion';
import { CountPill } from '@/features/assistant/components/artifacts/count-pill';
import { DebtDraftOpenBody } from '@/features/assistant/components/artifacts/debt-draft-open-body';
import { DebtDraftRepayBody } from '@/features/assistant/components/artifacts/debt-draft-repay-body';
import { DraftFooter } from '@/features/assistant/components/artifacts/draft-footer';
import { DraftDiscardedLine, DraftSavedLine } from '@/features/assistant/components/artifacts/draft-outcome';
import { useSentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import { debtDraftArtifactSchema } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import { missingOpenSlots, toRepayState } from '@/features/assistant/utils/debt-draft-slots';
import { toDebtDraftConfirmInput, toDebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { formatCurrency } from '@/lib/format/currency';
import { formatDayHeader } from '@/lib/format/day-header';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

/**
 * Loan draft as one sentence card (`_ui/debt-draft-missing-fields.md`,
 * `_ui/debt-draft-repayment.md`). Draft → saved / discarded happens in the
 * same card: the tile, label and body swap, the height springs.
 */
export function DebtDraftArtifact({ data, artifactId }: ArtifactComponentProps<DebtDraftArtifactData>) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const [values, setValues] = React.useState(() => toDebtDraftValues(data));
  const [typing, setTyping] = React.useState(false);
  const action = useDraftAction(artifactId, data, debtDraftArtifactSchema);
  const status = data.status === 'saving' ? 'draft' : data.status;
  const [firstStatus] = React.useState(status);
  const [live, setLive] = React.useState(false);
  if (!live && status !== firstStatus)
    setLive(true);

  const isRepay = data.operation === 'repay';
  const repay = isRepay ? toRepayState(data, values) : null;
  const issues = repay ? repay.issues : missingOpenSlots(values);
  const tray = useSentenceTray<DebtSlot>(issues);
  useAutoOpen(artifactId, firstStatus === 'draft', () => tray.open(issues[0] ?? null));

  const set = (patch: Partial<DebtDraftValues>, typed = false) => {
    setValues(current => ({ ...current, ...patch }));
    setTyping(typed);
  };
  const saving = data.status === 'saving' || action.pending === 'confirm-debt';
  const disabled = saving || Boolean(action.pending);
  const body = { data, values, set, typing, disabled, locale };
  const name = values.counterparty.trim() || data.debt?.counterparty || repay?.loan?.name || '';

  if (status === 'saved') {
    const saved = savedContent({ data, values, t, locale });
    return (
      <ArtifactCard testID="debt-draft" morph label={saved.title} icon={Check} tone="income">
        <DraftSavedLine testID="debt-draft-saved" template={saved.template} values={saved.values} meta={saved.meta} live={live} />
      </ArtifactCard>
    );
  }

  if (status === 'dismissed') {
    return (
      <ArtifactCard testID="debt-draft" morph labelDown label={name || t(isRepay ? 'assistant.debtDraft.repayment' : 'loans.card.title')} icon={HandCoins} tone="muted">
        <DraftDiscardedLine action={action} live={live} />
      </ArtifactCard>
    );
  }

  const settle = repay?.mode === 'settle';
  const count = repay?.over ? t('assistant.debtDraft.tooMuch') : issues.length ? t('assistant.debtDraft.left', { count: issues.length }) : t('assistant.debtDraft.ready');
  const input = toDebtDraftConfirmInput(data, values);

  return (
    <ArtifactCard
      testID="debt-draft"
      morph
      label={t(isRepay ? (settle ? 'assistant.debtDraft.settleTitle' : 'loans.repay.title') : 'assistant.debtDraft.title')}
      icon={HandCoins}
      tone="warning"
      meta={<CountPill testID="debt-draft-count" text={count} tone={repay?.over || repay?.bad ? 'bad' : issues.length ? 'gaps' : 'ready'} />}
      footer={(
        <DraftFooter
          testIDPrefix="debt-draft"
          action={action}
          gaps={issues.length > 0 || !input}
          saving={saving}
          saveLabel={t(isRepay ? (settle ? 'assistant.debtDraft.settleSave' : 'loans.repay.save') : 'assistant.debtDraft.saveLoan')}
          savingLabel={t(isRepay ? 'loans.repay.saving' : 'assistant.draft.saving')}
          onSave={() => input && action.run({ type: 'confirm-debt', input })}
          onBlocked={tray.blocked}
        />
      )}
    >
      <View pointerEvents={disabled ? 'none' : 'auto'} className="pt-2">
        {repay
          ? <DebtDraftRepayBody {...body} state={repay} tray={tray} />
          : <DebtDraftOpenBody {...body} tray={tray} />}
      </View>
    </ArtifactCard>
  );
}

/** Saved summary: "You lent ৳5,000 to Rahim" / "Rahim paid you back ৳1,000" and a meta line. */
function savedContent({ data, values, t, locale }: { data: DebtDraftArtifactData; values: DebtDraftValues; t: TFunction; locale: Language }) {
  const money = (value: number) => formatCurrency(value, locale, data.currency);
  const day = formatDayHeader(values.dateIso, locale, new Date());
  if (data.operation === 'open') {
    const amount = data.debt?.amount ?? parseAmount(values.amount);
    const borrowed = (data.debt?.direction ?? values.direction) === 'borrowed';
    const due = data.debt?.dueDateIso ?? values.dueDateIso;
    const note = (data.debt?.note ?? values.note).trim();
    return {
      title: t('assistant.debtDraft.savedTitle'),
      template: t(borrowed ? 'assistant.debtDraft.savedBorrowed' : 'assistant.debtDraft.savedLent'),
      values: { amount: money(amount), name: data.debt?.counterparty ?? values.counterparty.trim() },
      meta: [day, due ? t('assistant.debtDraft.dueOn', { date: formatDayHeader(due, locale, new Date()) }) : '', note ? `“${note}”` : ''].filter(Boolean).join(' · '),
    };
  }
  const state = toRepayState(data, values);
  const settledNew = state.mode === 'settle';
  const left = data.debt?.outstanding ?? state.left;
  const name = data.debt?.counterparty ?? state.loan?.name ?? '';
  const lent = (data.debt?.direction ?? state.loan?.direction) !== 'borrowed';
  const tail = settledNew ? t('assistant.debtDraft.addedSettled') : left ? t('assistant.debtDraft.stillOpen', { amount: money(left) }) : t('assistant.debtDraft.loanSettled');
  return {
    title: t(settledNew || !left ? 'assistant.debtDraft.loanSettled' : 'assistant.debtDraft.repaymentSaved'),
    template: t(lent ? 'assistant.debtDraft.paidYouBack' : 'assistant.debtDraft.youPaidBack'),
    values: { amount: money(state.paid), name },
    meta: `${day} · ${tail}`,
  };
}
