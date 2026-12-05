import type { SlotState } from '@/features/assistant/components/artifacts/sentence-slot';
import type { SentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import type { DebtDraftArtifactData } from '@/features/assistant/schemas/debt-draft-artifact-schema';
import type { DebtSlot, RepaySlot, RepayState } from '@/features/assistant/utils/debt-draft-slots';
import type { DebtDraftValues } from '@/features/assistant/utils/debt-draft-values';
import type { Language } from '@/lib/i18n/resources';
import { Check, ChevronRight, Info } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { enterFrom, sentenceMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactTray, RadioRow, TonalButton, TrayAmountRow, TrayCaption, TrayChip, TrayChipRow, TrayTextRow } from '@/features/assistant/components/artifacts/artifact-tray';
import { DetailChipRow, SentenceDateChip } from '@/features/assistant/components/artifacts/detail-chips';
import { BoldTemplate } from '@/features/assistant/components/artifacts/draft-outcome';
import { Sentence } from '@/features/assistant/components/artifacts/sentence';
import { SentenceSlot } from '@/features/assistant/components/artifacts/sentence-slot';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';
import { cleanAmount } from '@/features/assistant/utils/clean-amount';
import { halfOf } from '@/features/assistant/utils/debt-draft-slots';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { currencySymbol, formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type DebtDraftRepayBodyProps = {
  data: DebtDraftArtifactData;
  values: DebtDraftValues;
  state: RepayState;
  set: (patch: Partial<DebtDraftValues>, typed?: boolean) => void;
  typing: boolean;
  tray: SentenceTray<DebtSlot>;
  disabled: boolean;
  locale: Language;
};

/**
 * Repayment: "[Rahim] paid me back [৳1,000]" + Now → After row. Settle mode
 * (no open loan) asks for the person and adds the loan already paid back.
 */
export function DebtDraftRepayBody({ data, values, state, set, typing, tray, disabled, locale }: DebtDraftRepayBodyProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const settle = state.mode === 'settle';
  const { loan, typed, bad, over, issues } = state;
  const money = (value: number) => formatCurrency(value, locale, data.currency);
  const symbol = currencySymbol(data.currency, locale).trim();
  const direction = loan?.direction ?? null;
  const template = direction === 'lent'
    ? 'assistant.debtDraft.repaySentenceLent'
    : direction === 'borrowed' ? 'assistant.debtDraft.repaySentenceBorrowed' : 'assistant.debtDraft.repaySentenceUnknown';
  const whoKey: RepaySlot = settle ? 'person' : 'loan';
  const notSet = t('assistant.draft.notSet');

  const amountText = typed
    ? money(parseAmount(typed) || 0)
    : settle ? t('assistant.debtDraft.slotAmount', { symbol }) : loan ? money(loan.outstanding) : t('assistant.debtDraft.fullAmountSlot', { symbol });
  const amountState: SlotState = bad || over ? 'bad' : tray.active === 'amount' ? 'active' : issues.includes('amount') ? 'empty' : 'filled';
  const whoState: SlotState = tray.active === whoKey ? 'active' : issues.includes(whoKey) ? 'empty' : 'filled';
  const whoText = settle ? loan?.name || t('assistant.debtDraft.slotPerson') : loan ? loan.name : t('assistant.debtDraft.whichLoan');
  return (
    <>
      <Sentence
        template={t(template)}
        parts={{
          who: (
            <SentenceSlot
              testID={`debt-draft-slot-${whoKey}`}
              text={whoText}
              state={whoState}
              wasEmpty={issues.includes(whoKey)}
              live={typing && tray.active === 'person'}
              shake={tray.slotShake}
              disabled={disabled}
              onPress={() => tray.toggle(whoKey)}
              accessibilityLabel={`${t(settle ? 'assistant.debtDraft.slotWho' : 'assistant.debtDraft.slotLoan')}, ${issues.includes(whoKey) ? notSet : whoText}`}
              accessibilityHint={t('assistant.draft.slotHint')}
            />
          ),
          amount: (
            <SentenceSlot
              testID="debt-draft-slot-amount"
              text={amountText}
              suffix={!settle && !typed && loan ? t('assistant.debtDraft.inFull') : undefined}
              state={amountState}
              wasEmpty={issues.includes('amount')}
              live={typing && tray.active === 'amount'}
              shake={tray.slotShake}
              numeric
              disabled={disabled}
              onPress={() => tray.toggle('amount')}
              accessibilityLabel={`${t('assistant.debtDraft.slotAmountLabel')}, ${amountText}`}
              accessibilityHint={t('assistant.draft.slotHint')}
            />
          ),
        }}
      />
      <BeforeAfter state={state} money={money} typing={typing && tray.active === 'amount'} />
      {settle
        ? (
            <View testID="debt-draft-settle-note" className="-mt-1.5 mb-3.5 flex-row items-start gap-2">
              <Info size={14} strokeWidth={2} color={colors['wheat-700']} style={{ marginTop: 1 }} />
              <BoldTemplate
                template={t('assistant.debtDraft.settleNote')}
                values={{ name: loan?.name || t('assistant.debtDraft.thisPerson') }}
                className="min-w-0 flex-1 text-meta text-ink-500"
                boldClassName={loan?.name ? 'text-ink-900' : 'font-normal'}
              />
            </View>
          )
        : null}
      <ArtifactTray testID="debt-draft-tray" active={tray.active} order={settle ? settleOrder : repayOrder} shake={tray.trayShake}>
        {tray.active ? <RepayEditor slot={tray.active} data={data} values={values} state={state} set={set} tray={tray} locale={locale} /> : null}
      </ArtifactTray>
      <DetailChipRow>
        <SentenceDateChip testID="debt-draft-date" value={values.dateIso} onChange={dateIso => set({ dateIso })} disabled={disabled} />
      </DetailChipRow>
    </>
  );
}

type RepayEditorProps = Omit<DebtDraftRepayBodyProps, 'typing' | 'disabled'> & { slot: DebtSlot };

/** Tray page: loan list, person (settle mode) or amount with Full / Half. */
function RepayEditor({ slot, data, values, state, set, tray, locale }: RepayEditorProps) {
  const { t } = useTranslation();
  const settle = state.mode === 'settle';
  const { loan, typed, issues } = state;
  const money = (value: number) => formatCurrency(value, locale, data.currency);
  const amountDone = () => (issues.includes('amount') ? tray.shakeTray() : tray.advance());
  const personDone = () => (values.counterparty.trim() ? tray.advance() : tray.shakeTray());

  if (slot === 'loan') {
    return (
      <>
        <TrayCaption text={t('assistant.debtDraft.whichLoanFor')} />
        {data.openLoans.length
          ? (
              <View accessibilityRole="radiogroup" className="gap-1.5">
                {data.openLoans.map(item => (
                  <RadioRow
                    key={item.id}
                    testID={`debt-draft-loan-${item.id}`}
                    avatar={item.counterparty.trim().charAt(0).toUpperCase()}
                    label={item.counterparty}
                    sub={t(item.direction === 'lent' ? 'assistant.debtDraft.owesYou' : 'assistant.debtDraft.youOwe', { amount: money(item.outstanding) })}
                    selected={item.id === values.debtId}
                    onPress={() => {
                      set({ debtId: item.id });
                      tray.advance(sentenceMotion.categoryAdvanceMs);
                    }}
                  />
                ))}
              </View>
            )
          : <Text testID="debt-draft-no-loans" className="text-body text-ink-500">{t('loans.card.noOpenLoans')}</Text>}
      </>
    );
  }
  if (slot === 'person') {
    return (
      <>
        <TrayCaption text={t(loan?.direction === 'borrowed' ? 'assistant.debtDraft.whoYouPaid' : 'assistant.debtDraft.whoPaidYou')} />
        <TrayTextRow
          testID="debt-draft-person"
          value={values.counterparty}
          onChangeText={counterparty => set({ counterparty }, true)}
          onSubmit={personDone}
          placeholder={t('loans.form.personPlaceholder')}
          maxLength={100}
          returnKeyType="next"
          accessibilityLabel={t('assistant.debtDraft.slotWho')}
          action={<TonalButton testID="debt-draft-next" label={t('assistant.debtDraft.next')} onPress={personDone} />}
        />
      </>
    );
  }
  const half = loan ? halfOf(loan.outstanding) : 0;
  return (
    <>
      <TrayCaption text={t('assistant.debtDraft.howMuchPaid')} />
      <TrayAmountRow
        testID="debt-draft-amount"
        symbol={currencySymbol(data.currency, locale)}
        value={values.amount}
        onChangeText={value => set({ amount: cleanAmount(value) }, true)}
        onSubmit={amountDone}
        placeholder={!settle && loan ? formatNumber(loan.outstanding, locale) : '0'}
        accessibilityLabel={t('loans.form.amount')}
        action={<TonalButton testID="debt-draft-next" label={t('assistant.debtDraft.done')} onPress={amountDone} />}
      />
      {!settle && loan
        ? (
            <TrayChipRow>
              <TrayChip testID="debt-draft-quick-full" label={t('assistant.debtDraft.fullChip', { amount: money(loan.outstanding) })} selected={!typed} onPress={() => set({ amount: '' })} />
              <TrayChip testID="debt-draft-quick-half" label={t('assistant.debtDraft.halfChip', { amount: money(half) })} selected={typed === String(half)} onPress={() => set({ amount: String(half) })} />
            </TrayChipRow>
          )
        : null}
    </>
  );
}

const repayOrder: readonly DebtSlot[] = ['loan', 'amount'];
const settleOrder: readonly DebtSlot[] = ['person', 'amount'];

type BeforeAfterProps = {
  state: RepayState;
  money: (value: number) => string;
  /** The amount is being typed: Before (settle mode) updates without motion. */
  typing: boolean;
};

/** NOW ~~৳3,000~~ → AFTER ৳2,000, with a Settled badge at ৳0. */
function BeforeAfter({ state, money, typing }: BeforeAfterProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const colors = useThemeColors();
  const { mode, loan, over, bad, left } = state;
  const has = mode === 'settle' ? Boolean(loan && loan.outstanding > 0) : Boolean(loan);
  const settled = has && !over && !bad && left === 0;
  // While typing, the new balance swaps in the direction it moved (down → comes from below).
  const [previousLeft, setPreviousLeft] = React.useState(left);
  const [rising, setRising] = React.useState(false);
  if (previousLeft !== left) {
    setRising(left > previousLeft);
    setPreviousLeft(left);
  }
  // The badge pops only when it appears after the first render.
  const [firstSettled] = React.useState(settled);
  const [badgeLive, setBadgeLive] = React.useState(false);
  if (!badgeLive && settled !== firstSettled)
    setBadgeLive(true);
  const afterColor = over || bad ? colors['clay-500'] : settled ? colors['forest-500'] : colors['ink-900'];
  const caption = 'text-caption font-semibold tracking-[0.44px] text-ink-500 uppercase';

  return (
    <View className="-mt-0.5 mb-3.5 flex-row items-center gap-2.5 rounded-2xl bg-paper-100 px-3.5 py-3">
      <View className="min-w-0">
        <Text className={caption}>{t(mode === 'settle' ? 'assistant.debtDraft.loanLabel' : 'assistant.debtDraft.now')}</Text>
        <SwapText
          testID="debt-draft-before"
          text={has && loan ? money(loan.outstanding) : '—'}
          live={typing && mode === 'settle'}
          className="text-hero/7 font-semibold text-ink-500 tabular-nums"
          style={{ textDecorationLine: 'line-through', textDecorationColor: `${colors['ink-500']}99`, fontVariant: ['tabular-nums'] }}
        />
      </View>
      <ChevronRight size={18} strokeWidth={2} color={colors['ink-500']} />
      <View className="min-w-0">
        <Text className={caption}>{t('assistant.debtDraft.after')}</Text>
        <SwapText
          testID="debt-draft-after"
          text={!has ? '—' : over ? t('assistant.debtDraft.tooMuch') : money(left)}
          down={typing && rising}
          className="text-hero/7 font-semibold tabular-nums"
          style={{ color: afterColor, fontVariant: ['tabular-nums'] }}
        />
      </View>
      {settled
        ? (
            <Animated.View
              testID="debt-draft-settled"
              entering={badgeLive && !reducedMotion ? enterFrom({ scale: 0.94, spring: motion.pop }) : undefined}
              className="ml-auto h-6 flex-row items-center gap-1 rounded-full bg-forest-100 px-2.5"
            >
              <Check size={13} strokeWidth={2.4} color={colors['forest-500']} />
              <Text className="text-meta font-semibold text-forest-500">{t('assistant.debtDraft.settled')}</Text>
            </Animated.View>
          )
        : null}
    </View>
  );
}
