import * as React from 'react';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';
import { fireEvent, render, screen } from '@/lib/test-utils';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const base = {
  draftId: 'x',
  operation: 'open',
  direction: null,
  counterparty: null,
  amount: 500,
  currency: 'BDT',
  dateIso: '2026-12-01T00:00:00.000Z',
  dueDateIso: null,
  note: null,
  missing: ['direction', 'counterparty'],
  openLoans: [{ id: 'd1', direction: 'lent', counterparty: 'Rahim', outstanding: 500 }],
  status: 'draft',
};

function renderDraft(data: unknown) {
  render(<ArtifactRenderer artifact={{ id: 'a1', type: 'debt-draft', data }} currency="BDT" />);
}

describe('debtDraftArtifact', () => {
  it('asks for the missing fields and enables save once they are filled', () => {
    renderDraft(base);
    expect(screen.getByTestId('debt-draft-direction-missing')).toBeOnTheScreen();
    expect(screen.getByTestId('debt-draft-save')).toBeDisabled();
    fireEvent.press(screen.getByTestId('debt-draft-direction-lent'));
    fireEvent.press(screen.getByTestId('clarification-option-Rahim'));
    expect(screen.getByTestId('debt-draft-save')).toBeEnabled();
  });

  it('shows the saved loan as a debt card', () => {
    renderDraft({
      ...base,
      status: 'saved',
      debt: { id: 'd9', direction: 'lent', counterparty: 'Rahim', amount: 500, repaid: 0, outstanding: 500, currency: 'BDT', note: null, dateIso: base.dateIso, dueDateIso: null, status: 'open' },
    });
    expect(screen.getByTestId('debt-artifact')).toHaveTextContent(/Rahim/);
  });

  it('shows a repayment picker for open loans', () => {
    renderDraft({ ...base, operation: 'repay', counterparty: 'Rahim', amount: null, missing: [] });
    expect(screen.getByTestId('debt-draft-loan-label')).toBeOnTheScreen();
    expect(screen.getAllByText(/Rahim · ৳500 outstanding/).length).toBeGreaterThan(0);
    expect(screen.getByTestId('debt-draft-save')).toBeEnabled();
  });
});
