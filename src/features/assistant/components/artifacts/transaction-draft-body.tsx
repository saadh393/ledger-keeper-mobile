import type { SlotState } from '@/features/assistant/components/artifacts/sentence-slot';
import type { SentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import type { TransactionDraftArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import type { DraftValues } from '@/features/assistant/utils/draft-confirm-input';
import type { TransactionSlot } from '@/features/assistant/utils/transaction-draft-slots';
import type { Language } from '@/lib/i18n/resources';
import { ArrowDownLeft, ArrowUpRight, Info } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui';
import { sentenceMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactTray, OptionGrid, OptionTile, TonalButton, TrayAmountRow, TrayCaption, TrayTextRow } from '@/features/assistant/components/artifacts/artifact-tray';
import { DetailChipRow, SentenceDateChip } from '@/features/assistant/components/artifacts/detail-chips';
import { Sentence, SentencePrep } from '@/features/assistant/components/artifacts/sentence';
import { SentenceSlot } from '@/features/assistant/components/artifacts/sentence-slot';
import { TransactionPreview } from '@/features/assistant/components/artifacts/transaction-draft-preview';
import { cleanAmount } from '@/features/assistant/utils/clean-amount';
import { categoryChoices, missingTransactionSlots, transactionSlotOrder, withKind } from '@/features/assistant/utils/transaction-draft-slots';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { getCategoryIcon } from '@/features/ledger/utils/get-category-icon';
import { currencySymbol, formatCurrency } from '@/lib/format/currency';
import { formatOriginalAmount } from '@/lib/format/original-amount';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type TransactionDraftBodyProps = {
  data: TransactionDraftArtifactData;
  values: DraftValues;
  /** `typed`: the change comes from the keyboard, so the slot and the row update without motion. */
  set: (values: DraftValues, typed?: 'amount' | 'title') => void;
  typing: 'amount' | 'title' | null;
  tray: SentenceTray<TransactionSlot>;
  currency: string;
  locale: Language;
  disabled: boolean;
};

/** "[Spent] [৳320] on [Lunch], under [Food]" + tray + "Will be saved as" row + date chip. */
export function TransactionDraftBody({ data, values, set, typing, tray, currency, locale, disabled }: TransactionDraftBodyProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const missing = missingTransactionSlots(values);
  const amount = parseAmount(values.amount);
  const symbol = currencySymbol(currency, locale).trim();
  const title = values.title.trim();
  const original = data.original ? formatOriginalAmount(data.original, locale) : null;
  const notSet = t('assistant.draft.notSet');
  const slot = (key: TransactionSlot, text: string) => {
    const state: SlotState = tray.active === key ? 'active' : missing.includes(key) ? 'empty' : 'filled';
    return (
      <SentenceSlot
        testID={`draft-slot-${key}`}
        text={text}
        state={state}
        wasEmpty={missing.includes(key)}
        live={typing !== null && typing === key}
        shake={tray.slotShake}
        numeric={key === 'amount'}
        disabled={disabled}
        onPress={() => tray.toggle(key)}
        accessibilityLabel={`${t(slotLabels[key])}, ${missing.includes(key) ? notSet : text}`}
        accessibilityHint={t('assistant.draft.slotHint')}
      />
    );
  };

  return (
    <>
      <Sentence
        template={t('assistant.draft.sentence')}
        parts={{
          kind: slot('kind', values.kind ? t(values.kind === 'income' ? 'assistant.draft.received' : 'assistant.draft.spent') : t('assistant.draft.kindSlot')),
          amount: slot('amount', amount > 0 ? formatCurrency(amount, locale, currency) : t('assistant.draft.amountSlot', { symbol })),
          prep: <SentencePrep muted={!values.kind} text={t(values.kind === 'income' ? 'assistant.draft.from' : values.kind === 'expense' ? 'assistant.draft.on' : 'assistant.draft.onFrom')} />,
          title: slot('title', title || t('assistant.draft.titleSlot')),
          under: <Text className="text-hero/7 font-medium text-ink-500">{t('assistant.draft.under')}</Text>,
          category: slot('category', values.category.trim() || t('assistant.draft.categorySlot')),
        }}
      />
      {original ? <OriginalLine testID="draft-original" text={t('assistant.draft.original', { original })} color={colors['ink-500']} className="-mt-1.5 mb-3" /> : null}
      <ArtifactTray testID="draft-tray" active={tray.active} order={transactionSlotOrder} shake={tray.trayShake}>
        {tray.active ? <TransactionEditor slot={tray.active} data={data} values={values} set={set} tray={tray} currency={currency} locale={locale} /> : null}
      </ArtifactTray>
      <TransactionPreview values={values} original={data.original} currency={currency} locale={locale} typing={typing} />
      <DetailChipRow>
        <SentenceDateChip testID="draft-date" value={values.dateIso} onChange={dateIso => set({ ...values, dateIso })} disabled={disabled} />
      </DetailChipRow>
    </>
  );
}

type TransactionEditorProps = Omit<TransactionDraftBodyProps, 'typing' | 'disabled'> & { slot: TransactionSlot };

const slotLabels: Record<TransactionSlot, string> = {
  kind: 'assistant.draft.slotKind',
  amount: 'assistant.draft.askAmount',
  title: 'assistant.draft.askTitle',
  category: 'assistant.draft.askCategory',
};

/** Tray page for one slot. One-tap choices move on after a short hold; Next with a bad value shakes. */
function TransactionEditor({ slot, data, values, set, tray, currency, locale }: TransactionEditorProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const amount = parseAmount(values.amount);
  const original = data.original ? formatOriginalAmount(data.original, locale) : null;
  const next = (valid: boolean) => (valid ? tray.advance() : tray.shakeTray());

  if (slot === 'kind') {
    return (
      <>
        <TrayCaption text={t('assistant.draft.askKind')} />
        <OptionGrid>
          {(['expense', 'income'] as const).map(kind => (
            <OptionTile
              key={kind}
              testID={`draft-kind-${kind}`}
              icon={kind === 'expense' ? ArrowUpRight : ArrowDownLeft}
              label={t(kind === 'expense' ? 'assistant.draft.spent' : 'assistant.draft.received')}
              sub={t(kind === 'expense' ? 'assistant.draft.expenseSub' : 'assistant.draft.incomeSub')}
              selected={values.kind === kind}
              onPress={() => {
                set(withKind(data, values, kind));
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
        <TrayCaption text={t('assistant.draft.askAmount')} />
        <TrayAmountRow
          testID="draft-amount"
          symbol={currencySymbol(currency, locale)}
          value={values.amount}
          onChangeText={value => set({ ...values, amount: cleanAmount(value) }, 'amount')}
          onSubmit={() => next(amount > 0)}
          placeholder="0"
          accessibilityLabel={t('assistant.draft.askAmount')}
          action={<TonalButton testID="draft-next" label={t('assistant.draft.next')} onPress={() => next(amount > 0)} />}
        />
        {original ? <OriginalLine text={t('assistant.draft.originalHint', { original })} color={colors['ink-500']} className="mt-2" /> : null}
      </>
    );
  }
  if (slot === 'title') {
    return (
      <>
        <TrayCaption text={t('assistant.draft.askTitle')} />
        <TrayTextRow
          testID="draft-title"
          value={values.title}
          onChangeText={value => set({ ...values, title: value }, 'title')}
          onSubmit={() => next(Boolean(values.title.trim()))}
          placeholder={t('assistant.draft.titleHint')}
          maxLength={200}
          returnKeyType="next"
          accessibilityLabel={t('assistant.draft.askTitle')}
          action={<TonalButton testID="draft-next" label={t('assistant.draft.next')} onPress={() => next(Boolean(values.title.trim()))} />}
        />
      </>
    );
  }
  return (
    <>
      <TrayCaption text={t('assistant.draft.askCategory')} />
      <ScrollView nestedScrollEnabled style={{ maxHeight: 236 }} keyboardShouldPersistTaps="handled">
        <View className="flex-row flex-wrap gap-2">
          {categoryChoices(data, values.kind, values.category).map(name => (
            <CategoryChip
              key={name}
              name={name}
              selected={name === values.category}
              onPress={() => {
                set({ ...values, category: name });
                tray.advance(sentenceMotion.categoryAdvanceMs);
              }}
            />
          ))}
        </View>
      </ScrollView>
    </>
  );
}

function OriginalLine({ text, color, className, testID }: { text: string; color: string; className: string; testID?: string }) {
  return (
    <View testID={testID} className={`flex-row items-start gap-1.5 ${className}`}>
      <Info size={14} strokeWidth={2} color={color} style={{ marginTop: 1 }} />
      <Text className="min-w-0 flex-1 text-meta text-ink-500">{text}</Text>
    </View>
  );
}

function CategoryChip({ name, selected, onPress }: { name: string; selected: boolean; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      testID={`draft-category-${name}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      onPress={onPress}
      className={`min-h-10 flex-row items-center gap-1.5 rounded-full border px-3.5 active:opacity-80 ${selected ? 'border-transparent bg-selected' : 'border-border bg-paper-100'}`}
    >
      {React.createElement(getCategoryIcon(name), { size: 16, strokeWidth: 1.8, color: colors[selected ? 'on-selected' : 'ink-700'] })}
      <Text className={`text-body font-medium ${selected ? 'text-on-selected' : 'text-ink-900'}`}>{name}</Text>
    </Pressable>
  );
}
