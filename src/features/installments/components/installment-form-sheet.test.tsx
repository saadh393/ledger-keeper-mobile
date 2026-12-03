import type { Book } from '@/features/books/schemas/book-schema';
import type { Installment } from '@/features/installments/schemas/installment-schema';
import MockAdapter from 'axios-mock-adapter';
import * as React from 'react';
import { useAuthStore } from '@/features/auth';
import { useActiveBookStore } from '@/features/books/store/use-active-book-store';
import { InstallmentsScreen } from '@/features/installments/components/installments-screen';
import { getDayOfMonth } from '@/features/installments/utils/get-day-of-month';
import { apiClient } from '@/lib/api/client';
import { act, fireEvent, render, screen, waitFor } from '@/lib/test-utils';

jest.mock('react-native-flash-message', () => ({ showMessage: jest.fn() }));
jest.mock('@/features/installments/utils/request-reminder-permission', () => ({ requestReminderPermission: jest.fn(async () => true) }));

const personal: Book = { id: 'book-1', name: 'Personal', currency: 'BDT', isDefault: true, createdAt: '2026-01-01T00:00:00.000Z' };
const url = '/books/book-1/installments';
const phone: Installment = { id: 'phone', title: 'Phone EMI', category: 'Gadgets', amount: 5000, totalCount: 12, priorPaidCount: 0, paidCount: 3, remainingAmount: 45000, currency: 'BDT', status: 'active' };
const payment = { id: 't3', amount: 5000, dateIso: '2026-11-01T06:00:00.000Z', note: 'Installment 3 of 12' };

let mock: MockAdapter;

beforeEach(() => {
  mock = new MockAdapter(apiClient);
  mock.onGet('/books').reply(200, { items: [personal] });
  mock.onGet('/categories').reply(200, [{ id: 'c1', name: 'EMI', kind: 'expense', color: '#111111', system: false }]);
  mock.onGet(url).reply(200, { items: [phone] });
  mock.onGet(`${url}/phone`).reply(200, { ...phone, payments: [payment] });
  useAuthStore.setState({ status: 'signedIn' });
  useActiveBookStore.setState({ activeBookId: personal.id });
});

afterEach(() => {
  mock.restore();
  act(() => {
    useAuthStore.setState({ status: 'idle' });
    useActiveBookStore.setState({ activeBookId: null });
  });
});

// Button ignores a second press in the same microtask, so let each tap settle.
async function tap(testID: string) {
  fireEvent.press(screen.getByTestId(testID));
  await screen.findByTestId(testID);
}

async function openEdit() {
  render(<InstallmentsScreen />);
  fireEvent.press(await screen.findByTestId('installment-row-phone'));
  fireEvent.press(await screen.findByTestId('installment-row-edit'));
}

describe('installment form sheet', () => {
  it('adds a plan with counters for the count and paid earlier', async () => {
    mock.onPost(url).reply(201, phone);
    render(<InstallmentsScreen />);
    fireEvent.press(await screen.findByTestId('installments-add'));
    fireEvent.changeText(await screen.findByTestId('installment-form-title'), ' Phone EMI ');
    fireEvent.press(screen.getByTestId('installment-form-category'));
    fireEvent.press(await screen.findByTestId('category-item-EMI'));
    fireEvent.changeText(screen.getByTestId('installment-form-amount'), '৫০০০');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('—');
    expect(screen.getByTestId('installment-form-count-decrease')).toBeDisabled();
    expect(screen.queryByTestId('installment-form-prior-paid')).toBeNull();
    await tap('installment-form-count-increase');
    await tap('installment-form-count-increase');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('2');
    expect(screen.getByTestId('installment-form-prior-paid-decrease')).toBeDisabled();
    await tap('installment-form-prior-paid-increase');
    await tap('installment-form-prior-paid-increase');
    await tap('installment-form-prior-paid-increase');
    expect(screen.getByTestId('installment-form-prior-paid-value')).toHaveTextContent('2');
    expect(screen.getByTestId('installment-form-prior-paid-increase')).toBeDisabled();
    fireEvent.press(screen.getByTestId('installment-form-submit'));
    await waitFor(() => expect(mock.history.post).toHaveLength(1));
    expect(JSON.parse(mock.history.post[0]!.data)).toEqual({ title: 'Phone EMI', category: 'EMI', amount: 5000, totalCount: 2, priorPaidCount: 2, reminderDay: null });
  });

  it('goes back to not set below one and picks a reminder day', async () => {
    mock.onPost(url).reply(201, phone);
    render(<InstallmentsScreen />);
    fireEvent.press(await screen.findByTestId('installments-add'));
    fireEvent.changeText(await screen.findByTestId('installment-form-title'), 'Bike');
    fireEvent.press(screen.getByTestId('installment-form-category'));
    fireEvent.press(await screen.findByTestId('category-item-EMI'));
    fireEvent.changeText(screen.getByTestId('installment-form-amount'), '1000');
    await tap('installment-form-count-increase');
    await tap('installment-form-prior-paid-increase');
    await tap('installment-form-count-decrease');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('—');
    await waitFor(() => expect(screen.queryByTestId('installment-form-prior-paid')).toBeNull());
    expect(screen.getByTestId('installment-form-reminder-next')).toHaveTextContent('Set reminder');
    fireEvent.press(screen.getByTestId('installment-form-reminder'));
    fireEvent.press(await screen.findByTestId('installment-form-reminder-done'));
    await waitFor(() => expect(screen.getByTestId('installment-form-reminder-next')).toHaveTextContent(/ · 10:00 AM$/));
    expect(screen.queryByTestId('installment-form-reminder-picker')).toBeNull();
    expect(screen.getByTestId('installment-form-reminder-clear')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('installment-form-submit'));
    await waitFor(() => expect(mock.history.post).toHaveLength(1));
    expect(JSON.parse(mock.history.post[0]!.data)).toEqual({ title: 'Bike', category: 'EMI', amount: 1000, totalCount: null, priorPaidCount: 0, reminderDay: getDayOfMonth(new Date()) });
  });

  it('edits only changed fields and never counts below paid', async () => {
    const paidSeven = { ...phone, paidCount: 7 };
    mock.onGet(url).reply(200, { items: [paidSeven] });
    mock.onGet(`${url}/phone`).reply(200, { ...paidSeven, payments: [payment] });
    mock.onPatch(`${url}/phone`).reply(200, { ...paidSeven, totalCount: 7 });
    await openEdit();
    expect(await screen.findByTestId('installment-form-paid')).toHaveTextContent('7 payments recorded in the app');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('12');
    for (let step = 0; step < 6; step++)
      await tap('installment-form-count-decrease');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('—');
    await tap('installment-form-count-increase');
    expect(screen.getByTestId('installment-form-count-value')).toHaveTextContent('7');
    fireEvent.press(screen.getByTestId('installment-form-submit'));
    await waitFor(() => expect(mock.history.patch).toHaveLength(1));
    expect(JSON.parse(mock.history.patch[0]!.data)).toEqual({ totalCount: 7 });
  });
});

describe('installment counter', () => {
  it('types a count on the number keypad and clamps it to the allowed range', async () => {
    render(<InstallmentsScreen />);
    fireEvent.press(await screen.findByTestId('installments-add'));
    fireEvent.press(await screen.findByTestId('installment-form-count-edit'));
    const input = await screen.findByTestId('installment-form-count-input');
    fireEvent.changeText(input, '৯৯৯');
    fireEvent(input, 'submitEditing');
    expect(await screen.findByTestId('installment-form-count-value')).toHaveTextContent('600');
    fireEvent.press(screen.getByTestId('installment-form-count-edit'));
    fireEvent.changeText(await screen.findByTestId('installment-form-count-input'), '24');
    fireEvent(screen.getByTestId('installment-form-count-input'), 'blur');
    expect(await screen.findByTestId('installment-form-count-value')).toHaveTextContent('24');
  });
});
