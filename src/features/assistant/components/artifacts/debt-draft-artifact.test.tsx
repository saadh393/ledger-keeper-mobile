import * as React from 'react';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';
import { act, fireEvent, render, screen } from '@/lib/test-utils';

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

function renderDraft(data: unknown, id = 'a1') {
  render(<ArtifactRenderer artifact={{ id, type: 'debt-draft', data }} currency="BDT" />);
}

describe('debtDraftArtifact', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('counts the gaps and fills them from the tray', () => {
    renderDraft(base, 'open-1');
    expect(screen.getByTestId('debt-draft-count')).toHaveTextContent('2 left');
    fireEvent.press(screen.getByTestId('debt-draft-slot-dir'));
    fireEvent.press(screen.getByTestId('debt-draft-direction-lent'));
    act(() => jest.runAllTimers());
    fireEvent.press(screen.getByTestId('debt-draft-person-Rahim'));
    act(() => jest.runAllTimers());
    expect(screen.getByTestId('debt-draft-count')).toHaveTextContent('Ready');
  });

  it('opens the tray on the first gap when Save is pressed with gaps', () => {
    renderDraft(base, 'open-2');
    fireEvent.press(screen.getByTestId('debt-draft-save'));
    act(() => jest.runAllTimers());
    expect(screen.getByTestId('debt-draft-direction-lent')).toBeOnTheScreen();
  });

  it('shows the saved loan as one summary line', () => {
    renderDraft({
      ...base,
      status: 'saved',
      debt: { id: 'd9', direction: 'lent', counterparty: 'Rahim', amount: 500, repaid: 0, outstanding: 500, currency: 'BDT', note: null, dateIso: base.dateIso, dueDateIso: null, status: 'open' },
    }, 'open-3');
    expect(screen.getByText('Loan saved')).toBeOnTheScreen();
    expect(screen.getByTestId('debt-draft-saved')).toHaveTextContent(/You lent ৳500 to Rahim/);
  });

  it('shows the balance before and after a repayment', () => {
    renderDraft({ ...base, operation: 'repay', counterparty: 'Rahim', amount: 200, missing: [] }, 'repay-1');
    expect(screen.getByTestId('debt-draft-slot-loan')).toHaveTextContent('Rahim');
    expect(screen.getByTestId('debt-draft-before')).toHaveTextContent('৳500');
    expect(screen.getByTestId('debt-draft-after')).toHaveTextContent('৳300');
    expect(screen.getByTestId('debt-draft-count')).toHaveTextContent('Ready');
  });

  it('treats an empty repay amount as paid in full', () => {
    renderDraft({ ...base, operation: 'repay', counterparty: 'Rahim', amount: null, missing: [] }, 'repay-2');
    expect(screen.getByTestId('debt-draft-slot-amount')).toHaveTextContent(/৳500\s*in full/);
    expect(screen.getByTestId('debt-draft-settled')).toBeOnTheScreen();
  });

  it('flags a repayment above the balance', () => {
    renderDraft({ ...base, operation: 'repay', counterparty: 'Rahim', amount: 900, missing: [] }, 'repay-3');
    expect(screen.getByTestId('debt-draft-count')).toHaveTextContent('Too much');
    expect(screen.getByTestId('debt-draft-after')).toHaveTextContent('Too much');
  });
});
