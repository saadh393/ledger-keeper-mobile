import type { ReceiptDraftArtifactData } from '@/features/receipts/schemas/receipt-artifact-schemas';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MockAdapter from 'axios-mock-adapter';
import * as React from 'react';
import { forgetMonthChat, rememberMonthChat } from '@/features/assistant/api/find-month-chat';
import { openConversationQueryKey } from '@/features/assistant/api/use-open-conversation';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';
import { useActiveBookStore } from '@/features/books/store/use-active-book-store';
import { receiptDraftArtifactSchema } from '@/features/receipts/schemas/receipt-artifact-schemas';
import { apiClient } from '@/lib/api/client';
import { act, fireEvent, render, screen } from '@/lib/test-utils';

const book = { id: 'b1', name: 'Personal', currency: 'BDT', isDefault: true, createdAt: '2026-01-01T00:00:00.000Z' };
const base = '/conversations/c1/artifacts/art1';
const categories = [
  { id: 'cat-1', name: 'Groceries', color: '#34a853', kind: 'expense', system: true },
  { id: 'cat-2', name: 'Household', color: '#4285f4', kind: 'expense', system: true },
];

function makeItems(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    title: `Item ${index + 1}`,
    category: index === 1 ? null : 'Groceries',
    amount: 100 + index,
    quantity: 2,
    unit: 'kg',
    note: null,
  }));
}

function makeDraft(overrides: Partial<ReceiptDraftArtifactData> = {}): ReceiptDraftArtifactData {
  return receiptDraftArtifactSchema.parse({
    draftId: 'r1',
    merchant: 'Shwapno',
    dateIso: '2026-12-04T06:00:00.000Z',
    total: 201,
    adjustment: 0,
    items: makeItems(2),
    categories: ['Groceries'],
    status: 'draft',
    ...overrides,
  });
}

describe('receiptDraftArtifact', () => {
  let mock: MockAdapter;
  let queryClient: QueryClient;

  beforeEach(() => {
    forgetMonthChat();
    mock = new MockAdapter(apiClient);
    mock.onGet('/categories').reply(200, categories);
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    queryClient.setQueryData(['books'], [book]);
    act(() => useActiveBookStore.setState({ activeBookId: 'b1' }));
  });

  afterEach(() => {
    mock.restore();
    queryClient.clear();
  });

  function renderReceipt(data: ReceiptDraftArtifactData) {
    const conversation = { id: 'c1', bookId: 'b1', title: 'Chat', currency: 'BDT', hasMore: false, messages: [{ id: 'm1', role: 'ai', createdAt: data.dateIso, artifacts: [{ id: 'art1', type: 'receipt-draft', data }] }] };
    queryClient.setQueryData(openConversationQueryKey('b1'), conversation);
    rememberMonthChat('b1', conversation.id);
    function Live() {
      const [current, setCurrent] = React.useState<unknown>(data);
      React.useEffect(() => queryClient.getQueryCache().subscribe((event) => {
        // Only the conversation: other queries (categories, books) start while the card renders.
        if (event.query.queryHash !== JSON.stringify(openConversationQueryKey('b1')))
          return;
        const cached = queryClient.getQueryData<typeof conversation>(openConversationQueryKey('b1'));
        setCurrent(cached?.messages[0]?.artifacts[0]?.data ?? data);
      }), []);
      return <ArtifactRenderer artifact={{ id: 'art1', type: 'receipt-draft', data: current }} currency="BDT" />;
    }
    render(<QueryClientProvider client={queryClient}><Live /></QueryClientProvider>);
  }

  it('saves an item without a category and lets the server pick it', async () => {
    mock.onPost(`${base}/confirm-receipt`).reply(200, { ...makeDraft(), status: 'saved', savedId: 't1', savedAs: 'expense' });
    renderReceipt(makeDraft());
    expect(screen.getByText('1 item has no category. AI picks one when you save.')).toBeOnTheScreen();
    expect(screen.getByTestId('receipt-save')).toBeEnabled();
    fireEvent.press(screen.getByTestId('receipt-save'));
    expect(await screen.findByTestId('receipt-saved')).toBeOnTheScreen();
    const body = JSON.parse(mock.history.post[0].data);
    expect(body.items[1]).toEqual({ title: 'Item 2', category: null, amount: 101, quantity: 2, unit: 'kg' });
  });

  it('blocks Save while an item has no amount', () => {
    renderReceipt(makeDraft({ items: [...makeItems(1), { title: 'Eggs', category: 'Groceries', amount: null, quantity: null, unit: null, note: null }] }));
    expect(screen.getByTestId('receipt-save')).toBeDisabled();
    expect(screen.getByText('1 item needs a name and amount.')).toBeOnTheScreen();
    expect(screen.getByText('Add amount')).toBeOnTheScreen();
  });

  it('opens a row in place, edits the amount and closes it', () => {
    renderReceipt(makeDraft());
    fireEvent.press(screen.getByTestId('receipt-item-0-row'));
    expect(screen.queryByTestId('receipt-item-0-row')).toBeNull();
    expect(screen.getByTestId('receipt-item-0-edit-title')).toBeOnTheScreen();
    fireEvent.changeText(screen.getByTestId('receipt-item-0-amount'), '500');
    expect(screen.getByTestId('receipt-item-0-unit-price')).toHaveTextContent(/per kg/);
    fireEvent.press(screen.getByTestId('receipt-item-1-row'));
    expect(screen.getByTestId('receipt-item-0-row')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('receipt-item-1-done'));
    expect(screen.getByTestId('receipt-item-1-row')).toBeOnTheScreen();
    expect(screen.getByTestId('receipt-total')).toHaveTextContent(/601/);
  });

  it('chooses a category from the chip list', () => {
    renderReceipt(makeDraft());
    fireEvent.press(screen.getByTestId('receipt-item-1-row'));
    fireEvent.press(screen.getByTestId('receipt-item-1-category'));
    fireEvent.press(screen.getByTestId('receipt-item-1-categories-Groceries'));
    expect(screen.queryByText('1 item has no category. AI picks one when you save.')).toBeNull();
  });

  it('shows 6 rows, then all rows with Show fewer', () => {
    renderReceipt(makeDraft({ items: makeItems(16) }));
    expect(screen.queryByTestId('receipt-item-6')).toBeNull();
    fireEvent.press(screen.getByTestId('receipt-items-show-all'));
    expect(screen.getByTestId('receipt-item-15')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('receipt-items-show-fewer'));
    expect(screen.queryByTestId('receipt-item-6')).toBeNull();
  });

  it('shows the saved summary and filters rows by category', () => {
    renderReceipt(makeDraft({ items: makeItems(8).map(item => ({ ...item, category: item.category ?? 'Household' })), status: 'saved', savedId: 't1', savedAs: 'expense', total: 828 }));
    expect(screen.getByTestId('receipt-saved-total')).toHaveTextContent(/828/);
    expect(screen.getByTestId('receipt-saved-items-show-all')).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId('receipt-saved-category-Household'));
    expect(screen.getByText('1 item in Household')).toBeOnTheScreen();
    expect(screen.getByTestId('receipt-saved-item-1')).toBeOnTheScreen();
    expect(screen.queryByTestId('receipt-saved-item-0')).toBeNull();
    fireEvent.press(screen.getByTestId('receipt-saved-filter-clear'));
    expect(screen.getByTestId('receipt-saved-item-0')).toBeOnTheScreen();
  });

  it('keeps a deleted receipt as a single ledger row', () => {
    renderReceipt(makeDraft({ status: 'saved', savedId: 't1', savedAs: 'expense', deleted: true }));
    expect(screen.getByTestId('artifact-deleted-row')).toBeOnTheScreen();
  });
});
