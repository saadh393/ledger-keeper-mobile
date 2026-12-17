import type { EntrySlot, StarterEntry, StarterKey } from '@/features/assistant/utils/starter-entries';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cleanSlotValue, composeEntry, getGaps, getSlotSpec, newEntry, starterSlots } from '@/features/assistant/utils/starter-entries';
import { formatNumber } from '@/lib/format/number';

/**
 * Sentence cards built from starters, several in one message. The text field edits one blank of the
 * open card at a time (or the whole sentence after "Edit as text"). Finished cards fold into rows.
 */
// One small state machine (cards, open card, active blank) and the field binding it drives; split, it reads worse.
// eslint-disable-next-line max-lines-per-function
export function useStarterEntries() {
  const { t, i18n } = useTranslation();
  const [entries, setEntries] = React.useState<StarterEntry[]>([]);
  const [current, setCurrent] = React.useState(-1);
  const [active, setActive] = React.useState<EntrySlot | null>(null);
  const [shake, setShake] = React.useState(0);
  const nextId = React.useRef(0);
  const entry = entries[current] ?? null;

  const label = (slot: EntrySlot, value: string) => {
    if (slot === 'when')
      return t(`assistant.starters.when.${value}` as 'assistant.starters.when.today');
    if (slot === 'amount' && Number.isFinite(Number(value)))
      return formatNumber(Number(value), i18n.language as Language, { maximumFractionDigits: 2 });
    return value;
  };
  const compose = (item: StarterEntry) => composeEntry(item, t(`assistant.starters.templates.${item.starter}`), label);

  const patch = (index: number, change: (item: StarterEntry) => StarterEntry) =>
    setEntries(list => list.map((item, i) => (i === index ? change(item) : item)));

  const open = (index: number, list = entries) => {
    const item = list[index];
    setCurrent(index);
    setActive(item ? getGaps(item)[0] ?? starterSlots[item.starter][0].slot : null);
  };

  const start = (starter: StarterKey) => {
    const list = [...entries, newEntry(++nextId.current, starter)];
    setEntries(list);
    open(list.length - 1, list);
  };

  /** Tap a blank: questions open in the field; "when" steps to its next option. */
  const pressSlot = (index: number, slot: EntrySlot) => {
    const spec = getSlotSpec(entries[index].starter, slot);
    if (spec?.options) {
      const options = spec.options;
      patch(index, item => ({ ...item, values: { ...item.values, [slot]: options[(options.indexOf(item.values[slot] as never) + 1) % options.length] } }));
      return;
    }
    setCurrent(index);
    setActive(slot);
  };

  const choose = (slot: EntrySlot, option: string) => {
    if (entry)
      patch(current, item => ({ ...item, values: { ...item.values, [slot]: option } }));
  };

  /** Enter or ›: next blank of this card, then the first card that still has gaps. A blank left empty shakes. */
  const next = () => {
    if (!entry)
      return;
    const spec = active ? getSlotSpec(entry.starter, active) : undefined;
    if (spec?.question && !entry.values[spec.slot]?.trim()) {
      setShake(count => count + 1);
      return;
    }
    const gaps = getGaps(entry);
    if (gaps.length) {
      setActive(gaps[0]);
      return;
    }
    const other = entries.findIndex(item => getGaps(item).length > 0);
    if (other >= 0)
      open(other);
  };

  const reset = () => {
    setEntries([]);
    setCurrent(-1);
    setActive(null);
  };

  const remove = (index: number) => {
    const list = entries.filter((_, i) => i !== index);
    setEntries(list);
    if (!list.length)
      return reset();
    if (index === current) {
      setCurrent(-1);
      setActive(null);
    }
    else if (index < current) {
      setCurrent(current - 1);
    }
  };

  const activeSpec = entry && active ? getSlotSpec(entry.starter, active) : undefined;

  return {
    entries,
    current,
    entry,
    active,
    shake,
    hasEntries: entries.length > 0,
    /** Every card is complete: Send sends them all. */
    isReady: entries.every(item => getGaps(item).length === 0),
    hasGaps: Boolean(entry && getGaps(entry).length),
    label,
    compose,
    start,
    open,
    pressSlot,
    choose,
    next,
    remove,
    reset,
    /** "Add another": fold the open card and show the starters again. */
    another: () => {
      setCurrent(-1);
      setActive(null);
    },
    asText: () => entry && patch(current, item => ({ ...item, text: compose(item) })),
    /** What the text field shows and edits while a card is open; null when the field is free text. */
    field: entry
      ? {
          value: entry.text ?? (active ? entry.values[active] ?? '' : ''),
          numeric: entry.text === null && active === 'amount',
          placeholder: entry.text !== null
            ? t('assistant.starters.editPlaceholder')
            : activeSpec?.question ? t(`assistant.starters.questions.${activeSpec.question}`) : '',
          onChange: (value: string) => patch(current, item => item.text !== null
            ? { ...item, text: value }
            : active ? { ...item, values: { ...item.values, [active]: cleanSlotValue(active, value) } } : item),
        }
      : null,
    /** Every card as one message, one sentence per line. */
    message: (extra: string) => [...entries.map(compose), extra.trim()].filter(Boolean).join('\n'),
  };
}

export type StarterEntries = ReturnType<typeof useStarterEntries>;
