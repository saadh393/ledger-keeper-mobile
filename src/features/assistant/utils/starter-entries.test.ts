import { cleanSlotValue, composeEntry, getGaps, newEntry } from '@/features/assistant/utils/starter-entries';

const label = (slot: string, value: string) => (slot === 'when' ? value.replace('thisMonth', 'this month') : value);

describe('starter entries', () => {
  it('starts with the default day and every question open', () => {
    const entry = newEntry(1, 'spent');
    expect(entry.values).toEqual({ when: 'today' });
    expect(getGaps(entry)).toEqual(['amount', 'what']);
  });

  it('fills blanks in the starter order', () => {
    expect(getGaps(newEntry(1, 'paid'))).toEqual(['what', 'amount']);
    expect(getGaps({ ...newEntry(1, 'lent'), values: { amount: '2000', when: 'today' } })).toEqual(['who']);
  });

  it('composes the sentence from the template', () => {
    const entry = { ...newEntry(1, 'spent'), values: { amount: '250', what: 'lunch', when: 'yesterday' } };
    expect(composeEntry(entry, 'Spent [amount] on [what] [when]', label)).toBe('Spent 250 on lunch yesterday');
    const ask = { ...newEntry(2, 'ask'), values: { what: 'food', when: 'thisMonth' } };
    expect(composeEntry(ask, 'How much did I spend on [what] [when]?', label)).toBe('How much did I spend on food this month?');
  });

  it('uses free text once edited as text, and then has no gaps', () => {
    const entry = { ...newEntry(1, 'spent'), text: ' Spent 250 on lunch with Rafi ' };
    expect(getGaps(entry)).toEqual([]);
    expect(composeEntry(entry, 'Spent [amount] on [what] [when]', label)).toBe('Spent 250 on lunch with Rafi');
  });

  it('keeps only digits and one dot in an amount', () => {
    expect(cleanSlotValue('amount', '1,25a0.5.0')).toBe('1250.50');
    expect(cleanSlotValue('what', 'Tea, 2 cups')).toBe('Tea, 2 cups');
  });
});
