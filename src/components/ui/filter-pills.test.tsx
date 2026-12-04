import * as React from 'react';
import { withSpring } from 'react-native-reanimated';

import { FilterPills } from '@/components/ui/filter-pills';
import { cleanup, fireEvent, render, screen } from '@/lib/test-utils';
import { motion } from '@/lib/theme/motion';

afterEach(cleanup);

const options = [
  { value: 'open', label: 'Open', testID: 'pill-open' },
  { value: 'all', label: 'All', testID: 'pill-all' },
] as const;

function layout(testID: string, x: number, width: number) {
  fireEvent(screen.getByTestId(testID), 'layout', { nativeEvent: { layout: { x, y: 0, width, height: 32 } } });
}

describe('filterPills', () => {
  it('marks the selected option and reports a new choice once', () => {
    const onChange = jest.fn();
    render(<FilterPills options={[...options]} value="open" onChange={onChange} />);

    expect(screen.getByTestId('pill-open')).toBeSelected();
    expect(screen.getByTestId('pill-all')).not.toBeSelected();
    fireEvent.press(screen.getByTestId('pill-open'));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.press(screen.getByTestId('pill-all'));
    expect(onChange).toHaveBeenCalledWith('all');
  });

  it('slides the pill to the new option on the indicator spring', () => {
    const { rerender } = render(<FilterPills options={[...options]} value="open" onChange={jest.fn()} />);
    layout('pill-open', 0, 70);
    layout('pill-all', 78, 50);
    jest.mocked(withSpring).mockClear();

    rerender(<FilterPills options={[...options]} value="all" onChange={jest.fn()} />);
    expect(withSpring).toHaveBeenCalledWith(78, motion.indicator);
    expect(withSpring).toHaveBeenCalledWith(50, motion.indicator);
    // The visible labels are not duplicated for screen readers.
    expect(screen.getAllByText('All')).toHaveLength(1);
  });
});
