import type { Debt } from '@/features/loans/schemas/debt-schema';
import type { LoanActions } from '@/features/loans/types';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ExpandableCard } from '@/components/ui/expandable';
import { LoanRowDetails } from '@/features/loans/components/loan-row-details';
import { LoanRowHeader } from '@/features/loans/components/loan-row-header';
import { describeDebt } from '@/features/loans/utils/describe-debt';

export type LoanRowProps = LoanActions & {
  bookId: string;
  debt: Debt;
  locale: Language;
  expanded: boolean;
  onToggle: (debt: Debt) => void;
};

export const LoanRow = React.memo(({ bookId, debt, locale, expanded, onToggle, ...actions }: LoanRowProps) => {
  const { t } = useTranslation();
  return (
    <ExpandableCard
      expanded={expanded}
      onPress={() => onToggle(debt)}
      testID={`loan-row-${debt.id}`}
      accessibilityLabel={describeDebt(debt, locale, t)}
      accessibilityHint={t(expanded ? 'ledger.actions.collapse' : 'ledger.actions.expand')}
      header={progress => <LoanRowHeader debt={debt} locale={locale} progress={progress} />}
    >
      <LoanRowDetails bookId={bookId} debt={debt} locale={locale} {...actions} />
    </ExpandableCard>
  );
});
