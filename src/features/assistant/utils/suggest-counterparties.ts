import type { DebtDraftLoan } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtDirection } from '@/features/loans/schemas/debt-schema';

const maxSuggestions = 4;

export function suggestCounterparties(loans: DebtDraftLoan[], direction: DebtDirection | null, query: string): string[] {
  const typed = query.trim().toLowerCase();
  const names = loans
    .filter(loan => !direction || loan.direction === direction)
    .map(loan => loan.counterparty.trim())
    .filter(name => name.toLowerCase() !== typed && name.toLowerCase().includes(typed));
  return [...new Set(names)].slice(0, maxSuggestions);
}
