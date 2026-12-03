import type { Debt } from '@/features/loans/schemas/debt-schema';
import { HandCoins } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { ArtifactLink } from '@/features/assistant/components/artifacts/artifact-link';
import { LoanSummary } from '@/features/loans/components/loan-summary';
import { describeDebt } from '@/features/loans/utils/describe-debt';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type DebtArtifactProps = {
  data: Debt;
};

export function DebtArtifact({ data }: DebtArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const lent = data.direction === 'lent';

  return (
    <ArtifactCard
      testID="debt-artifact"
      celebrate
      label={t(lent ? 'loans.card.moneyLent' : 'loans.card.moneyBorrowed')}
      icon={HandCoins}
      tone={lent ? 'income' : 'expense'}
      summary={describeDebt(data, locale, t)}
      footer={<ArtifactLink testID="debt-artifact-view" label={t('loans.card.viewInLoans')} href="/loans" />}
    >
      <LoanSummary debt={data} locale={locale} />
    </ArtifactCard>
  );
}
