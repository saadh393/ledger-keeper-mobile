import type { AppStateStatus } from 'react-native';
import { AppState } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { useActiveBookStore } from '@/features/books';
import { HomeScreen } from '@/features/home/home-screen';
import { MonthSwitcher } from '@/features/ledger/components/month-switcher';
import i18n from '@/lib/i18n';
import { act, fireEvent, render, screen } from '@/lib/test-utils';

const lastMinuteOfNovember = new Date('2026-11-30T17:59:00Z');
const firstMinuteOfDecember = new Date('2026-11-30T18:01:00Z');

let appStateListeners: Array<(state: AppStateStatus) => void> = [];

function emitAppState(state: AppStateStatus) {
  act(() => {
    appStateListeners.forEach(listener => listener(state));
  });
}

function Ledger() {
  return (
    <>
      <MonthSwitcher />
      <HomeScreen />
    </>
  );
}

function label() {
  return screen.getByTestId('month-switcher-label');
}

function press(element: ReturnType<typeof screen.getByTestId>) {
  fireEvent.press(element);
  act(() => {
    jest.runAllTicks();
    jest.runOnlyPendingTimers();
  });
}

function openPicker() {
  press(screen.getByTestId('month-switcher'));
}

function cell(month: number) {
  return screen.getByTestId(`ledger-month-cell-${month}`);
}

function pick(month: number) {
  openPicker();
  press(cell(month));
}

beforeEach(() => {
  useAuthStore.setState({ status: 'idle' });
  jest.useFakeTimers({ now: new Date('2026-11-15T06:00:00Z') });
  appStateListeners = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((type, listener) => {
    if (type === 'change')
      appStateListeners.push(listener as (state: AppStateStatus) => void);
    return { remove: () => {
      appStateListeners = appStateListeners.filter(item => item !== listener);
    } };
  });
});

afterEach(async () => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  await act(() => i18n.changeLanguage('en'));
});

describe('monthSwitcher navigation', () => {
  it('opens on the current Dhaka month', () => {
    render(<Ledger />);
    expect(label()).toHaveTextContent('November 2026');
  });

  it('opens on the Dhaka month while New York is still in the previous month', () => {
    jest.setSystemTime(firstMinuteOfDecember);
    expect(new Date().getMonth()).toBe(10);
    render(<Ledger />);
    expect(label()).toHaveTextContent('December 2026');
  });

  it('shows the month and the picker in Bangla', async () => {
    await act(() => i18n.changeLanguage('bn'));
    render(<Ledger />);
    expect(label()).toHaveTextContent('নভেম্বর ২০২৬');
    openPicker();
    expect(screen.getByTestId('ledger-month-picker-year')).toHaveTextContent('২০২৬');
    expect(screen.getByLabelText('আগের বছর')).toBeOnTheScreen();
    press(cell(10));
    expect(label()).toHaveTextContent('অক্টোবর ২০২৬');
  });

  it('picks an earlier month and marks the label as a past month', () => {
    render(<Ledger />);
    pick(9);
    expect(label()).toHaveTextContent('September 2026');
    expect(label().props.className).toContain('text-link');
    pick(11);
    expect(label()).toHaveTextContent('November 2026');
    expect(label().props.className).not.toContain('text-link');
  });

  it('marks the shown month and blocks months and years that have not happened', () => {
    render(<Ledger />);
    openPicker();
    expect(cell(11).props.accessibilityState).toMatchObject({ selected: true, disabled: false });
    expect(cell(12)).toBeDisabled();
    expect(screen.getByLabelText('Next year')).toBeDisabled();
    press(cell(12));
    expect(label()).toHaveTextContent('November 2026');
  });

  it('moves back across years and forward again', () => {
    render(<Ledger />);
    openPicker();
    press(screen.getByLabelText('Previous year'));
    expect(screen.getByTestId('ledger-month-picker-year')).toHaveTextContent('2025');
    expect(cell(12)).toBeEnabled();
    press(screen.getByLabelText('Next year'));
    expect(screen.getByTestId('ledger-month-picker-year')).toHaveTextContent('2026');
    press(screen.getByLabelText('Previous year'));
    press(cell(12));
    expect(label()).toHaveTextContent('December 2025');
  });
});

describe('monthSwitcher lifecycle', () => {
  it('opens December once the app returns after month end', () => {
    jest.setSystemTime(lastMinuteOfNovember);
    render(<Ledger />);
    openPicker();
    expect(cell(12)).toBeDisabled();
    jest.setSystemTime(firstMinuteOfDecember);
    emitAppState('background');
    emitAppState('active');
    expect(label()).toHaveTextContent('November 2026');
    expect(cell(12)).toBeEnabled();
    press(cell(12));
    expect(label()).toHaveTextContent('December 2026');
  });

  it('keeps the selected month when the book changes', () => {
    render(<Ledger />);
    pick(10);
    act(() => {
      useActiveBookStore.getState().setActiveBookId('book-2');
    });
    expect(label()).toHaveTextContent('October 2026');
  });

  it('opens on the current month again after a restart', () => {
    const { unmount } = render(<Ledger />);
    pick(10);
    expect(label()).toHaveTextContent('October 2026');
    unmount();
    render(<Ledger />);
    expect(label()).toHaveTextContent('November 2026');
  });

  it('gives the month label and month cells 44 dp touch targets', () => {
    render(<Ledger />);
    const trigger = screen.getByTestId('month-switcher');
    expect(trigger.props.className).toContain('h-11');
    expect(trigger).toHaveAccessibleName('November 2026, Choose month');
    openPicker();
    expect(cell(1).props.className).toContain('h-11');
  });
});
