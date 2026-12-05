import type { SlotState } from '@/features/assistant/components/artifacts/sentence-slot';
import type { SentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtSlot, OpenSlot } from '@/features/assistant/utils/debt-draft-slots';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import type { Language } from '@/lib/i18n/resources';
import { ArrowDownLeft, ArrowUpRight, Pencil, Plus } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { sentenceMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactTray, OptionGrid, OptionTile, TonalButton, TrayAmountRow, TrayCaption, TrayChip, TrayChipRow, TrayTextRow } from '@/features/assistant/components/artifacts/artifact-tray';
import { DetailChip, DetailChipRow, DueDateChip, SentenceDateChip } from '@/features/assistant/components/artifacts/detail-chips';
import { Sentence, SentencePrep } from '@/features/assistant/components/artifacts/sentence';
import { SentenceSlot } from '@/features/assistant/components/artifacts/sentence-slot';
import { cleanAmount } from '@/features/assistant/utils/clean-amount';
import { missingOpenSlots, openSlotOrder } from '@/features/assistant/utils/debt-draft-slots';
import { suggestCounterparties } from '@/features/assistant/utils/suggest-counterparties';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { currencySymbol, formatCurrency } from '@/lib/format/currency';

export type DebtDraftBodyProps = {
  data: DebtDraftArtifactData;
  values: DebtDraftValues;
  /** `typed`: the change comes from the keyboard, so the slot updates without motion. */
  set: (patch: Partial<DebtDraftValues>, typed?: boolean) => void;
  typing: boolean;
  tray: SentenceTray<DebtSlot>;
  disabled: boolean;
  locale: Language;
};

const slotLabels: Record<OpenSlot, string> = {
  dir: 'assistant.debtDraft.slotDir',
  amount: 'assistant.debtDraft.slotAmountLabel',
  person: 'assistant.debtDraft.slotWho',
};

/** Loan with gaps: "I [lent] [৳5,000] to [Rahim]" + tray + date, due date and note chips. */
export function DebtDraftOpenBody(props: DebtDraftBodyProps) {
  const { data, values, set, typing, tray, disabled, locale } = props;
  const { t } = useTranslation();
  const missing = missingOpenSlots(values);
  const amount = parseAmount(values.amount);
  const symbol = currencySymbol(data.currency, locale).trim();
  const hasNote = Boolean(values.note.trim());
  const texts: Record<OpenSlot, string> = {
    dir: values.direction ? t(values.direction === 'lent' ? 'assistant.debtDraft.dirLent' : 'assistant.debtDraft.dirBorrowed') : t('assistant.debtDraft.slotDirection'),
    amount: amount > 0 ? formatCurrency(amount, locale, data.currency) : t('assistant.debtDraft.slotAmount', { symbol }),
    person: values.counterparty.trim() || t('assistant.debtDraft.slotPerson'),
  };

  const slot = (key: OpenSlot) => {
    const state: SlotState = tray.active === key ? 'active' : missing.includes(key) ? 'empty' : 'filled';
    return (
      <SentenceSlot
        testID={`debt-draft-slot-${key}`}
        text={texts[key]}
        state={state}
        wasEmpty={missing.includes(key)}
        live={typing && tray.active === key}
        shake={tray.slotShake}
        numeric={key === 'amount'}
        disabled={disabled}
        onPress={() => tray.toggle(key)}
        accessibilityLabel={`${t(slotLabels[key])}, ${missing.includes(key) ? t('assistant.draft.notSet') : texts[key]}`}
        accessibilityHint={t('assistant.draft.slotHint')}
      />
    );
  };

  return (
    <>
      <Sentence
        template={t('assistant.debtDraft.openSentence')}
        parts={{
          dir: slot('dir'),
          amount: slot('amount'),
          prep: <SentencePrep muted={!values.direction} text={t(values.direction === 'borrowed' ? 'assistant.debtDraft.prepFrom' : values.direction === 'lent' ? 'assistant.debtDraft.prepTo' : 'assistant.debtDraft.prepEither')} />,
          person: slot('person'),
        }}
      />
      <ArtifactTray testID="debt-draft-tray" active={tray.active} order={openSlotOrder} shake={tray.trayShake}>
        {tray.active ? <OpenEditor {...props} slot={tray.active} /> : null}
      </ArtifactTray>
      <DetailChipRow>
        <SentenceDateChip testID="debt-draft-date" value={values.dateIso} onChange={dateIso => set({ dateIso })} disabled={disabled} />
        <DueDateChip value={values.dueDateIso} onChange={dueDateIso => set({ dueDateIso })} disabled={disabled} />
        <DetailChip testID="debt-draft-note-chip" icon={hasNote ? Pencil : Plus} selected={hasNote} label={t('assistant.debtDraft.note')} disabled={disabled} onPress={() => tray.toggle('note')} />
      </DetailChipRow>
    </>
  );
}

/** The tray page for one slot. Done → the tray moves to the next gap; invalid → the page shakes. */
function OpenEditor({ slot, data, values, set, tray, locale }: DebtDraftBodyProps & { slot: DebtSlot }) {
  const { t } = useTranslation();
  const amount = parseAmount(values.amount);
  const name = values.counterparty.trim();
  const next = (valid: boolean) => (valid ? tray.advance() : tray.shakeTray());

  if (slot === 'dir') {
    return (
      <>
        <TrayCaption text={t('assistant.debtDraft.whichWay')} />
        <OptionGrid>
          {(['lent', 'borrowed'] as const).map(direction => (
            <OptionTile
              key={direction}
              testID={`debt-draft-direction-${direction}`}
              icon={direction === 'lent' ? ArrowUpRight : ArrowDownLeft}
              label={t(`assistant.debtDraft.${direction}`)}
              sub={t(direction === 'lent' ? 'assistant.debtDraft.lentSub' : 'assistant.debtDraft.borrowedSub')}
              selected={values.direction === direction}
              onPress={() => {
                set({ direction });
                tray.advance(sentenceMotion.advanceMs);
              }}
            />
          ))}
        </OptionGrid>
      </>
    );
  }
  if (slot === 'amount') {
    return (
      <>
        <TrayCaption text={t('assistant.debtDraft.howMuch')} />
        <TrayAmountRow
          testID="debt-draft-amount"
          symbol={currencySymbol(data.currency, locale)}
          value={values.amount}
          onChangeText={value => set({ amount: cleanAmount(value) }, true)}
          onSubmit={() => next(amount > 0)}
          placeholder="0"
          accessibilityLabel={t('loans.form.amount')}
          action={<TonalButton testID="debt-draft-next" label={t('assistant.debtDraft.next')} onPress={() => next(amount > 0)} />}
        />
      </>
    );
  }
  if (slot === 'person') {
    const suggestions = suggestCounterparties(data.openLoans, values.direction, values.counterparty);
    return (
      <>
        <TrayCaption text={t(values.direction === 'borrowed' ? 'assistant.debtDraft.whoBorrowed' : 'assistant.debtDraft.whoLent')} />
        <TrayTextRow
          testID="debt-draft-person"
          value={values.counterparty}
          onChangeText={counterparty => set({ counterparty }, true)}
          onSubmit={() => next(Boolean(name))}
          placeholder={t('loans.form.personPlaceholder')}
          maxLength={100}
          returnKeyType="next"
          accessibilityLabel={t(values.direction === 'borrowed' ? 'loans.form.borrowedFrom' : 'loans.form.lentTo')}
          action={<TonalButton testID="debt-draft-next" label={t('assistant.debtDraft.next')} onPress={() => next(Boolean(name))} />}
        />
        {suggestions.length
          ? (
              <TrayChipRow testID="debt-draft-person-suggestions">
                {suggestions.map((suggestion) => {
                  const loan = data.openLoans.find(item => item.counterparty.trim() === suggestion);
                  return (
                    <TrayChip
                      key={suggestion}
                      testID={`debt-draft-person-${suggestion}`}
                      label={suggestion}
                      secondary={loan ? t('assistant.debtDraft.openAmount', { amount: formatCurrency(loan.outstanding, locale, data.currency) }) : undefined}
                      onPress={() => {
                        set({ counterparty: suggestion });
                        tray.advance();
                      }}
                    />
                  );
                })}
              </TrayChipRow>
            )
          : null}
      </>
    );
  }
  return (
    <>
      <TrayCaption text={t('assistant.debtDraft.note')} />
      <TrayTextRow
        testID="debt-draft-note"
        value={values.note}
        onChangeText={note => set({ note }, true)}
        placeholder={t('assistant.debtDraft.notePlaceholder')}
        maxLength={500}
        multiline
        accessibilityLabel={t('loans.form.note')}
      />
      <View className="mt-2 items-end">
        <TonalButton testID="debt-draft-note-done" label={t('assistant.debtDraft.done')} onPress={() => tray.open(null)} />
      </View>
    </>
  );
}
