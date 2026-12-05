export type ArtifactFixture = {
  id: string;
  type: string;
  variant: string;
  data: unknown;
};

const NOW = '2026-12-02T10:30:00.000Z';
const LATER = '2026-12-20T00:00:00.000Z';

const groceryItems = [
  { id: 'i1', type: 'expense', title: 'Rice 5kg', category: 'Food', amount: 650, quantity: 1, note: null },
  { id: 'i2', type: 'expense', title: 'Cooking oil', category: 'Food', amount: 420, quantity: 2, note: null },
  { id: 'i3', type: 'expense', title: 'Eggs', category: 'Food', amount: 180, quantity: 12, note: null },
];

const expenseRow = {
  id: 'tx-1',
  kind: 'expense',
  name: 'Groceries',
  subtitle: 'Shwapno',
  category: 'Food',
  dateIso: NOW,
  amount: 1850,
  note: 'Weekly shop',
  original: null,
  merchant: 'Shwapno',
  items: groceryItems,
};

const incomeRow = {
  id: 'tx-2',
  kind: 'income',
  name: 'Salary',
  subtitle: 'Acme Ltd',
  category: 'Salary',
  dateIso: NOW,
  amount: 85000,
  note: null,
  original: null,
  merchant: null,
  items: [],
};

const foreignRow = {
  id: 'tx-3',
  kind: 'expense',
  name: 'Netflix',
  subtitle: 'Subscription',
  category: 'Entertainment',
  dateIso: NOW,
  amount: 1650,
  note: null,
  original: { amount: 15, currency: 'USD', rate: 110 },
  merchant: 'Netflix',
  items: [],
};

const draftBase = {
  draftId: 'draft-1',
  kind: 'expense',
  title: 'Lunch',
  category: 'Food',
  amount: 320,
  dateIso: NOW,
  note: null,
  categories: ['Food', 'Transport', 'Bills', 'Shopping'],
  missing: [],
  status: 'draft',
};

const debtOpen = {
  id: 'debt-1',
  direction: 'lent',
  counterparty: 'Rahim',
  amount: 5000,
  repaid: 2000,
  outstanding: 3000,
  currency: 'BDT',
  note: 'For rent',
  dateIso: NOW,
  dueDateIso: LATER,
  status: 'open',
};

const debtSettled = {
  id: 'debt-2',
  direction: 'borrowed',
  counterparty: 'Karim',
  amount: 1200,
  repaid: 1200,
  outstanding: 0,
  currency: 'BDT',
  note: null,
  dateIso: NOW,
  dueDateIso: null,
  status: 'settled',
};

const installmentActive = {
  id: 'inst-1',
  title: 'Phone EMI',
  category: 'Shopping',
  amount: 4500,
  totalCount: 12,
  priorPaidCount: 0,
  paidCount: 5,
  paidAmount: 22500,
  remainingAmount: 31500,
  currency: 'BDT',
  status: 'active',
  reminderDay: 5,
  lastPaidAt: NOW,
};

const installmentDone = {
  id: 'inst-2',
  title: 'Laptop EMI',
  category: 'Shopping',
  amount: 6000,
  totalCount: 6,
  priorPaidCount: 0,
  paidCount: 6,
  paidAmount: 36000,
  remainingAmount: 0,
  currency: 'BDT',
  status: 'completed',
  reminderDay: null,
  lastPaidAt: NOW,
};

const receiptDraftBase = {
  draftId: 'receipt-draft-1',
  merchant: 'Shwapno',
  dateIso: NOW,
  total: 1250,
  adjustment: 0,
  items: [
    { title: 'Miniket rice', category: 'Food', amount: 650, quantity: 5, unit: 'kg', note: null },
    { title: 'Cooking oil', category: 'Food', amount: 420, quantity: 2, unit: 'L', note: null },
    { title: 'Shopping bag', category: null, amount: 180, quantity: 1, unit: null, note: null },
  ],
  categories: ['Food', 'Shopping', 'Bills'],
  status: 'draft',
};

// 18 items with units, two without a category and one without an amount:
// more than the 6 draft rows and 5 saved rows, so "Show all" and the sticky "Show fewer" appear.
const longReceiptItems: Array<[string, string | null, number, string, number | null]> = [
  ['Miniket rice', 'Food', 5, 'kg', 420],
  ['Rupchanda soybean oil', 'Food', 2, 'L', 350],
  ['Red lentils (masur dal)', 'Food', 2, 'kg', 270],
  ['Farm eggs', 'Food', 12, 'pcs', 165],
  ['Onion', 'Food', 2, 'kg', 160],
  ['Broiler chicken', 'Food', 1.2, 'kg', 252],
  ['Pran milk powder', 'Food', 500, 'g', 430],
  ['Ispahani tea', 'Food', 400, 'g', 260],
  ['Bombay potato crackers', 'Shopping', 3, 'pack', 60],
  ['Wheel washing powder', null, 1, 'kg', 125],
  ['Lux soap', 'Shopping', 3, 'pcs', 165],
  ['Pepsodent toothpaste', 'Shopping', 200, 'g', 145],
  ['Harpic toilet cleaner', 'Bills', 500, 'ml', 145],
  ['Tissue roll', null, 4, 'pcs', 120],
  ['Mustard oil', 'Food', 500, 'ml', 160],
  ['Bananas', 'Food', 1, 'dozen', 120],
  ['A very long product name from the scan that does not fit on one line', 'Food', 1, 'pcs', 99.5],
  ['Chanachur', 'Food', 350, 'g', null],
];
const receiptDraftLong = {
  ...receiptDraftBase,
  draftId: 'receipt-draft-long',
  merchant: 'Shwapno, Dhanmondi 27',
  total: 3483,
  adjustment: 37.5,
  items: longReceiptItems.map(([title, category, quantity, unit, amount]) => ({ title, category, amount, quantity, unit, note: null })),
};
const receiptSavedLong = {
  ...receiptDraftLong,
  draftId: 'receipt-draft-long-saved',
  status: 'saved',
  savedId: 'tx-receipt-long',
  savedAs: 'expense',
  total: 3483,
  items: receiptDraftLong.items.map(item => ({ ...item, category: item.category ?? 'Miscellaneous', amount: item.amount ?? 50 })),
};

// 14 rows: more than the collapsed limit (10), so "Show all" appears.
const longListRows = Array.from({ length: 14 }, (_, index) => ({
  ...(index % 3 === 0 ? incomeRow : expenseRow),
  id: `tx-long-${index + 1}`,
  name: `${index % 3 === 0 ? 'Freelance' : 'Groceries'} ${index + 1}`,
  amount: 500 + index * 125,
  items: [],
}));

export const artifactFixtures: ArtifactFixture[] = [
  { id: 'f-transaction', type: 'transaction', variant: 'Expense with items', data: expenseRow },
  { id: 'f-transaction-income', type: 'transaction', variant: 'Income', data: incomeRow },
  { id: 'f-transaction-foreign', type: 'transaction', variant: 'Foreign currency', data: foreignRow },
  { id: 'f-transaction-updated', type: 'transaction', variant: 'Updated', data: { ...incomeRow, updated: true } },
  { id: 'f-transaction-deleted', type: 'transaction', variant: 'Deleted', data: { ...expenseRow, deleted: true } },
  { id: 'f-batch', type: 'transaction-batch', variant: 'Batch', data: { rows: [expenseRow, incomeRow, foreignRow], net: 81500 } },
  { id: 'f-list', type: 'transaction-list', variant: 'List', data: { rows: [expenseRow, incomeRow, foreignRow] } },
  { id: 'f-list-long', type: 'transaction-list', variant: 'Long list (Show all)', data: { rows: longListRows } },
  { id: 'f-draft', type: 'transaction-draft', variant: 'Ready to save', data: draftBase },
  { id: 'f-draft-missing', type: 'transaction-draft', variant: 'Missing fields', data: { ...draftBase, draftId: 'draft-2', kind: null, category: null, amount: null, missing: ['kind', 'category', 'amount'] } },
  { id: 'f-draft-saved', type: 'transaction-draft', variant: 'Saved', data: { ...draftBase, draftId: 'draft-3', status: 'saved', savedId: 'tx-1' } },
  { id: 'f-draft-dismissed', type: 'transaction-draft', variant: 'Dismissed', data: { ...draftBase, draftId: 'draft-4', status: 'dismissed' } },
  { id: 'f-clarify-amount', type: 'clarification', variant: 'Amount', data: { question: 'How much did you spend?', summary: 'Lunch at Star Kabab', control: { type: 'amount', suggestions: [250, 400, 600] } } },
  { id: 'f-clarify-text', type: 'clarification', variant: 'Text', data: { question: 'What was it for?', control: { type: 'text', suggestions: [{ label: 'Lunch', value: 'lunch' }, { label: 'Dinner', value: 'dinner' }] } } },
  { id: 'f-clarify-toggle', type: 'clarification', variant: 'Toggle', data: { question: 'Was this income or expense?', control: { type: 'toggle', options: [{ label: 'Income', value: 'income' }, { label: 'Expense', value: 'expense' }] } } },
  { id: 'f-clarify-select', type: 'clarification', variant: 'Select', data: { question: 'Which category?', control: { type: 'select', options: [{ label: 'Food', value: 'food' }, { label: 'Transport', value: 'transport' }, { label: 'Bills', value: 'bills' }] } } },
  { id: 'f-clarify-answered', type: 'clarification', variant: 'Answered', data: { question: 'Which category?', control: { type: 'select', options: [{ label: 'Food', value: 'food' }] }, state: { status: 'answered', value: 'Food' } } },
  { id: 'f-summary', type: 'summary', variant: 'Monthly summary', data: { income: 85000, expense: 42300, net: 42700, incomeDelta: 5, expenseDelta: -12, periodIso: NOW } },
  { id: 'f-category', type: 'category', variant: 'Donut', data: { total: 42300, items: [{ name: 'Food', value: 15000, color: '#F97316' }, { name: 'Transport', value: 8300, color: '#3B82F6' }, { name: 'Bills', value: 12000, color: '#10B981' }, { name: 'Shopping', value: 7000, color: '#A855F7' }] } },
  { id: 'f-trend', type: 'trend', variant: 'Daily spending', data: { values: [320, 540, 120, 890, 450, 700, 260], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], average: 468, peak: 890, streakDays: 4 } },
  { id: 'f-insight', type: 'insight', variant: 'Budget insight', data: { title: 'Food spending is high', body: 'You spent 35% of your budget on food this month. Cooking at home twice a week could save about 1,800.', progress: 0.72, periodLabel: 'December' } },
  { id: 'f-status-positive', type: 'status', variant: 'Positive', data: { tone: 'positive', title: 'Saved', body: 'Your transaction was added.' } },
  { id: 'f-status-negative', type: 'status', variant: 'Negative', data: { tone: 'negative', title: 'Over budget', body: 'You passed your food budget.' } },
  { id: 'f-status-error', type: 'status', variant: 'Error', data: { tone: 'error', title: 'Something went wrong', body: 'Please try again.' } },
  { id: 'f-status-info', type: 'status', variant: 'Info', data: { tone: 'info', title: 'Tip', body: 'You can say "spent 200 on lunch".' } },
  { id: 'f-debt', type: 'debt', variant: 'Open (lent)', data: debtOpen },
  { id: 'f-debt-settled', type: 'debt', variant: 'Settled (borrowed)', data: debtSettled },
  { id: 'f-debt-draft-open', type: 'debt-draft', variant: 'Open loan', data: { draftId: 'debt-draft-1', operation: 'open', direction: 'lent', counterparty: 'Rahim', amount: 5000, currency: 'BDT', dateIso: NOW, dueDateIso: LATER, note: null, missing: [], openLoans: [], status: 'draft' } },
  { id: 'f-debt-draft-repay', type: 'debt-draft', variant: 'Repayment', data: { draftId: 'debt-draft-2', operation: 'repay', direction: 'lent', counterparty: 'Rahim', amount: 1000, currency: 'BDT', dateIso: NOW, dueDateIso: null, note: null, missing: [], openLoans: [{ id: 'debt-1', direction: 'lent', counterparty: 'Rahim', outstanding: 3000 }], status: 'draft' } },
  { id: 'f-debt-draft-missing', type: 'debt-draft', variant: 'Missing fields', data: { draftId: 'debt-draft-3', operation: 'open', direction: null, counterparty: null, amount: null, currency: 'BDT', dateIso: NOW, dueDateIso: null, note: null, missing: ['direction', 'counterparty', 'amount'], openLoans: [], status: 'draft' } },
  { id: 'f-debt-draft-saved', type: 'debt-draft', variant: 'Saved', data: { draftId: 'debt-draft-4', operation: 'open', direction: 'lent', counterparty: 'Rahim', amount: 5000, currency: 'BDT', dateIso: NOW, dueDateIso: null, note: null, missing: [], openLoans: [], status: 'saved', debt: debtOpen } },
  { id: 'f-debt-list', type: 'debt-list', variant: 'List', data: { lent: 3000, borrowed: 0, currency: 'BDT', rows: [debtOpen, debtSettled] } },
  { id: 'f-installment', type: 'installment', variant: 'Active', data: installmentActive },
  { id: 'f-installment-done', type: 'installment', variant: 'Completed', data: installmentDone },
  { id: 'f-installment-list', type: 'installment-list', variant: 'List', data: { rows: [installmentActive, installmentDone] } },
  { id: 'f-receipt', type: 'receipt', variant: 'Image (no preview)', data: { byteSize: 245760, image: null } },
  { id: 'f-receipt-draft', type: 'receipt-draft', variant: 'Draft', data: receiptDraftBase },
  { id: 'f-receipt-draft-duplicate', type: 'receipt-draft', variant: 'Possible duplicate', data: { ...receiptDraftBase, draftId: 'receipt-draft-2', duplicate: { title: 'Shwapno', dateIso: NOW, amount: 1250 } } },
  { id: 'f-receipt-draft-long', type: 'receipt-draft', variant: 'Long draft (18 items, units)', data: receiptDraftLong },
  { id: 'f-receipt-draft-long-saved', type: 'receipt-draft', variant: 'Saved long (summary)', data: receiptSavedLong },
  { id: 'f-receipt-draft-saved', type: 'receipt-draft', variant: 'Saved', data: { ...receiptDraftBase, draftId: 'receipt-draft-3', status: 'saved', savedId: 'tx-1', savedAs: 'expense' } },
  { id: 'f-voice-transcribing', type: 'voice', variant: 'Transcribing', data: { state: 'transcribing', durationSeconds: 8, clientAudioId: 'audio-1', transcript: null, error: null } },
  { id: 'f-voice-transcribed', type: 'voice', variant: 'Transcribed', data: { state: 'transcribed', durationSeconds: 8, clientAudioId: 'audio-2', transcript: 'Lunch 250 taka at Star Kabab', error: null } },
  { id: 'f-voice-failed', type: 'voice', variant: 'Failed', data: { state: 'failed', durationSeconds: 8, clientAudioId: null, transcript: null, error: 'The recording could not be transcribed.' } },
  { id: 'f-voice-no-speech', type: 'voice', variant: 'No speech', data: { state: 'no_speech', durationSeconds: 3, clientAudioId: null, transcript: null, error: null } },
];
