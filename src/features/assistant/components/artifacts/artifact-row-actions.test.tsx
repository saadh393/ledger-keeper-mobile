import MockAdapter from 'axios-mock-adapter';
import * as Clipboard from 'expo-clipboard';
import * as React from 'react';
import { useOpenConversation } from '@/features/assistant/api/use-open-conversation';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { useAuthStore } from '@/features/auth';
import { useActiveBookStore } from '@/features/books/store/use-active-book-store';
import { apiClient } from '@/lib/api/client';
import { act, fireEvent, render, screen, waitFor } from '@/lib/test-utils';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('react-native-flash-message', () => ({ showMessage: jest.fn() }));

const book = { id: 'b1', name: 'Personal', currency: 'BDT', isDefault: true, createdAt: '2026-01-01T00:00:00.000Z' };

function row(id: string, patch: Record<string, unknown> = {}) {
  return { id, kind: 'expense', name: `Lunch ${id}`, subtitle: '', category: 'Food', dateIso: '2026-11-11T06:00:00.000Z', amount: 250, ...patch };
}

function conversation(type: string, data: unknown) {
  return { id: 'c1', bookId: 'b1', title: 'Chat', currency: 'BDT', hasMore: false, messages: [{ id: 'm1', role: 'ai', createdAt: '2026-11-11T06:00:00.000Z', artifacts: [{ id: 'art1', type, data }] }] };
}

function Live() {
  const { data } = useOpenConversation('b1');
  const artifact = data?.messages[0]?.artifacts?.[0];
  return artifact ? <ArtifactRenderer artifact={artifact} currency="BDT" /> : null;
}

describe('artifact row actions', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
    mock.onGet('/books').reply(200, { items: [book] });
    act(() => {
      useAuthStore.setState({ status: 'signedIn' });
      useActiveBookStore.setState({ activeBookId: 'b1' });
      useAssistantStore.setState({ selection: { bookId: 'b1', conversationId: 'c1' } });
    });
    jest.clearAllMocks();
  });

  afterEach(() => {
    mock.restore();
    act(() => {
      useAuthStore.setState({ status: 'idle' });
      useActiveBookStore.setState({ activeBookId: null });
      useAssistantStore.setState({ selection: null });
    });
  });

  function openMenu(name: string) {
    fireEvent(screen.getByText(name), 'longPress');
  }

  it.each([
    ['transaction', row('t1')],
    ['transaction-batch', { rows: [row('t1')], net: -250 }],
    ['transaction-list', { rows: [row('t1')] }],
    ['transaction-draft', { draftId: 'd1', savedId: 't1', kind: 'expense', title: 'Lunch t1', category: 'Food', amount: 250, dateIso: '2026-11-11T06:00:00.000Z', note: null, original: null, categories: [], missing: [], status: 'saved', deleted: false }],
  ])('deletes from a %s card and shows the deleted row', async (type, data) => {
    const deleted = type === 'transaction-draft' ? { ...(data as object), deleted: true } : type === 'transaction' ? row('t1', { deleted: true }) : { ...(data as object), rows: [row('t1', { deleted: true })] };
    mock.onGet('/conversations/c1').replyOnce(200, conversation(type, data)).onGet('/conversations/c1').reply(200, conversation(type, deleted));
    mock.onDelete('/conversations/c1/transactions/t1').reply(204);
    render(<Live />);
    await screen.findByText('Lunch t1');
    openMenu('Lunch t1');
    expect(screen.getByTestId('ledger-row-menu-edit')).toBeOnTheScreen();
    expect(screen.getByTestId('ledger-row-menu-copy')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('ledger-row-menu-delete'));
    fireEvent.press(await screen.findByTestId('ledger-delete-sheet-confirm'));
    expect(await screen.findByTestId('artifact-deleted-row')).toHaveTextContent(/Deleted/);
    expect(mock.history.delete[0].params).toEqual({ artifactId: 'art1' });
  });

  it('shows the server message when delete fails', async () => {
    mock.onGet('/conversations/c1').reply(200, conversation('transaction', row('t1')));
    mock.onDelete('/conversations/c1/transactions/t1').reply(404, { message: 'Transaction not found', data: { code: 'transaction_not_found' } });
    render(<Live />);
    await screen.findByText('Lunch t1');
    openMenu('Lunch t1');
    fireEvent.press(screen.getByTestId('ledger-row-menu-delete'));
    fireEvent.press(await screen.findByTestId('ledger-delete-sheet-confirm'));
    expect(await screen.findByTestId('ledger-delete-sheet-error')).toHaveTextContent('Transaction not found');
  });

  it('offers only Copy for a row without an id', async () => {
    mock.onGet('/conversations/c1').reply(200, conversation('transaction-list', { rows: [row('', { name: 'Rice' })] }));
    render(<Live />);
    await screen.findByText('Rice');
    openMenu('Rice');
    expect(screen.getByTestId('ledger-row-menu-copy')).toBeOnTheScreen();
    expect(screen.queryByTestId('ledger-row-menu-edit')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('ledger-row-menu-delete')).not.toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('ledger-row-menu-copy'));
    await waitFor(() => expect(Clipboard.setStringAsync).toHaveBeenCalled());
  });
});
