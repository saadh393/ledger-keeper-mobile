import type { ReceiptDraftArtifactData } from '@/features/receipts/schemas/receipt-artifact-schemas';
import { receiptDraftArtifactSchema } from '@/features/receipts/schemas/receipt-artifact-schemas';
import { createReceiptItem, getUnitPrice, isReceiptItemValid, toReceiptConfirmInput, toReceiptDraftValues } from '@/features/receipts/utils/receipt-draft-values';

const data: ReceiptDraftArtifactData = receiptDraftArtifactSchema.parse({
  draftId: 'r1',
  merchant: 'Shwapno',
  dateIso: '2026-12-04T06:00:00.000Z',
  total: 770,
  adjustment: 0,
  items: [
    { title: 'Rice', category: 'Food', amount: 420, quantity: 5, unit: 'kg', note: null },
    { title: 'Tissue', category: null, amount: 350, quantity: 4, note: null },
  ],
  status: 'draft',
});

describe('receipt draft values', () => {
  it('defaults a missing unit to null in the schema and to an empty value in the form', () => {
    expect(data.items[1].unit).toBeNull();
    const values = toReceiptDraftValues(data);
    expect(values.items.map(item => item.unit)).toEqual(['kg', '']);
  });

  it('accepts an item without a category and sends category null with the unit', () => {
    const values = toReceiptDraftValues(data);
    expect(values.items.every(isReceiptItemValid)).toBe(true);
    expect(toReceiptConfirmInput(values, 0)?.items).toEqual([
      { title: 'Rice', category: 'Food', amount: 420, quantity: 5, unit: 'kg' },
      { title: 'Tissue', category: null, amount: 350, quantity: 4, unit: null },
    ]);
  });

  it('blocks saving when an item has no name or amount', () => {
    const values = toReceiptDraftValues(data);
    expect(toReceiptConfirmInput({ ...values, items: [...values.items, createReceiptItem('new')] }, 0)).toBeNull();
    expect(isReceiptItemValid({ ...values.items[0], title: ' ' })).toBe(false);
  });

  it('starts a new item at one piece', () => {
    expect(createReceiptItem('k')).toEqual({ key: 'k', title: '', category: '', amount: '', quantity: '1', unit: 'pcs' });
  });

  it('gives the unit price, per kg and per L for grams and millilitres', () => {
    expect(getUnitPrice({ amount: '420', quantity: '5', unit: 'kg' })).toEqual({ price: 84, unit: 'kg' });
    expect(getUnitPrice({ amount: '430', quantity: '500', unit: 'g' })).toEqual({ price: 860, unit: 'kg' });
    expect(getUnitPrice({ amount: '145', quantity: '500', unit: 'ml' })).toEqual({ price: 290, unit: 'L' });
    expect(getUnitPrice({ amount: '120', quantity: '4', unit: '' })).toEqual({ price: 30, unit: 'pcs' });
    expect(getUnitPrice({ amount: '99', quantity: '1', unit: 'pcs' })).toBeNull();
    expect(getUnitPrice({ amount: '', quantity: '2', unit: 'kg' })).toBeNull();
  });
});
