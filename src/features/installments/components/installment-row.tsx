import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { InstallmentActions } from '@/features/installments/types';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ExpandableCard } from '@/components/ui/expandable';
import { InstallmentRowDetails } from '@/features/installments/components/installment-row-details';
import { InstallmentRowHeader } from '@/features/installments/components/installment-row-header';
import { describeInstallment } from '@/features/installments/utils/describe-installment';

export type InstallmentRowProps = InstallmentActions & {
  bookId: string;
  installment: Installment;
  locale: Language;
  expanded: boolean;
  onToggle: (installment: Installment) => void;
};

export const InstallmentRow = React.memo(({ bookId, installment, locale, expanded, onToggle, ...actions }: InstallmentRowProps) => {
  const { t } = useTranslation();
  return (
    <ExpandableCard
      expanded={expanded}
      onPress={() => onToggle(installment)}
      testID={`installment-row-${installment.id}`}
      accessibilityLabel={describeInstallment(installment, locale, t)}
      accessibilityHint={t(expanded ? 'ledger.actions.collapse' : 'ledger.actions.expand')}
      header={progress => <InstallmentRowHeader installment={installment} locale={locale} progress={progress} />}
    >
      <InstallmentRowDetails bookId={bookId} installment={installment} locale={locale} {...actions} />
    </ExpandableCard>
  );
});
