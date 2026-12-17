import { cleanAmount } from '@/features/assistant/utils/clean-amount';

export type StarterKey = 'spent' | 'paid' | 'lent' | 'borrowed' | 'ask';
export type EntrySlot = 'amount' | 'what' | 'who' | 'when';
export type EntryQuestion = 'amount' | 'whatFor' | 'what' | 'who';
export type WhenOption = 'today' | 'yesterday' | 'thisMonth' | 'lastMonth' | 'thisWeek';

type SlotSpec = { slot: EntrySlot; question?: EntryQuestion; options?: readonly WhenOption[] };

const dayOptions = ['today', 'yesterday'] as const;
const periodOptions = ['thisMonth', 'lastMonth', 'thisWeek'] as const;

/** Blanks of each starter, in the order the field fills them. "when" has a default and one-tap options. */
export const starterSlots: Record<StarterKey, readonly SlotSpec[]> = {
  spent: [{ slot: 'amount', question: 'amount' }, { slot: 'what', question: 'whatFor' }, { slot: 'when', options: dayOptions }],
  paid: [{ slot: 'what', question: 'what' }, { slot: 'amount', question: 'amount' }, { slot: 'when', options: dayOptions }],
  lent: [{ slot: 'amount', question: 'amount' }, { slot: 'who', question: 'who' }, { slot: 'when', options: dayOptions }],
  borrowed: [{ slot: 'amount', question: 'amount' }, { slot: 'who', question: 'who' }, { slot: 'when', options: dayOptions }],
  ask: [{ slot: 'what', question: 'what' }, { slot: 'when', options: periodOptions }],
};

export const starterKeys = Object.keys(starterSlots) as StarterKey[];

/** One sentence the user is building. `text` is set once they chose "Edit as text": then it is free text. */
export type StarterEntry = { id: number; starter: StarterKey; values: Partial<Record<EntrySlot, string>>; text: string | null };

export function newEntry(id: number, starter: StarterKey): StarterEntry {
  const values: StarterEntry['values'] = {};
  for (const spec of starterSlots[starter]) {
    if (spec.options)
      values[spec.slot] = spec.options[0];
  }
  return { id, starter, values, text: null };
}

export function getSlotSpec(starter: StarterKey, slot: EntrySlot) {
  return starterSlots[starter].find(spec => spec.slot === slot);
}

/** Blanks still to fill, in fill order. Free text has none. */
export function getGaps(entry: StarterEntry): EntrySlot[] {
  if (entry.text !== null)
    return [];
  return starterSlots[entry.starter].filter(spec => spec.question && !entry.values[spec.slot]?.trim()).map(spec => spec.slot);
}

/** Stores what the field holds for a blank: amounts keep digits and one dot. */
export function cleanSlotValue(slot: EntrySlot, value: string) {
  return slot === 'amount' ? cleanAmount(value) : value;
}

/**
 * The sentence sent to the assistant, from the translated template ("Spent [amount] on [what] [when]").
 * `label` turns a stored value into words (amount grouping, "today").
 */
export function composeEntry(entry: StarterEntry, template: string, label: (slot: EntrySlot, value: string) => string) {
  if (entry.text !== null)
    return entry.text.trim();
  return template
    .replace(/\[(\w+)\]/g, (_, slot: EntrySlot) => {
      const value = entry.values[slot]?.trim();
      return value ? label(slot, value) : '';
    })
    .replace(/\s+/g, ' ')
    .replace(/\s+([?.,।])/g, '$1')
    .trim();
}
