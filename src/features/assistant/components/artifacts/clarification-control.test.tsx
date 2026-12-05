import type { ClarificationControlProps } from '@/features/assistant/components/artifacts/clarification-control';
import * as React from 'react';
import { ClarificationControl } from '@/features/assistant/components/artifacts/clarification-control';
import { fireEvent, render, screen } from '@/lib/test-utils';

const options = [{ label: 'Income', value: 'income' }, { label: 'Expense', value: 'expense' }];

function renderControl(props: Partial<ClarificationControlProps> & Pick<ClarificationControlProps, 'control'>) {
  const handlers = { onChange: jest.fn(), onSend: jest.fn(), onPick: jest.fn() };
  render(<ClarificationControl caption={null} value="" valid={false} sending={false} locked={false} currency="BDT" locale="en" {...handlers} {...props} />);
  return handlers;
}

describe('clarificationControl', () => {
  it('types an amount, sends it, and answers with a suggestion in one tap', () => {
    const { onChange, onSend, onPick } = renderControl({ control: { type: 'amount', suggestions: [500] }, value: '250', valid: true });
    fireEvent.changeText(screen.getByTestId('clarification-input'), '2a50');
    expect(onChange).toHaveBeenCalledWith('250');
    fireEvent.press(screen.getByTestId('clarification-send'));
    expect(onSend).toHaveBeenCalled();
    fireEvent.press(screen.getByTestId('clarification-option-500'));
    expect(onPick).toHaveBeenCalledWith('500');
  });

  it('keeps Send off until the value is valid', () => {
    renderControl({ control: { type: 'text', suggestions: [] } });
    expect(screen.getByTestId('clarification-send')).toBeDisabled();
  });

  it('answers toggles with big buttons', () => {
    const { onPick } = renderControl({ control: { type: 'toggle', options } });
    fireEvent.press(screen.getByTestId('clarification-toggle-expense'));
    expect(onPick).toHaveBeenCalledWith('expense');
  });

  it('answers selects with radio rows', () => {
    const { onPick } = renderControl({ control: { type: 'select', options } });
    fireEvent.press(screen.getByTestId('clarification-row-income'));
    expect(onPick).toHaveBeenCalledWith('income');
  });

  it('shows the question as a caption only when given', () => {
    renderControl({ control: { type: 'toggle', options }, caption: 'Was this income or expense?' });
    expect(screen.getByText('Was this income or expense?')).toBeOnTheScreen();
  });
});
