import type { ClarificationControl as ClarificationControlData } from '@/features/assistant/schemas/draft-artifact-schemas';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { OptionGrid, OptionTile, RadioRow, TonalButton, TrayAmountRow, TrayCaption, TrayChip, TrayChipRow, TrayTextRow } from '@/features/assistant/components/artifacts/artifact-tray';
import { cleanAmount } from '@/features/assistant/utils/clean-amount';
import { currencySymbol, formatCurrency } from '@/lib/format/currency';

export type ClarificationControlProps = {
  control: ClarificationControlData;
  /** The question, shown as the tray caption only when a summary is the sentence. */
  caption: string | null;
  value: string;
  valid: boolean;
  /** Typing: fill the blank live. */
  onChange: (value: string) => void;
  /** Send the typed value (Send button, keyboard). */
  onSend: () => void;
  /** One-tap answer (chip, option, row): fill the blank, then send after a short hold. */
  onPick: (value: string) => void;
  sending: boolean;
  /** AI replies off: the page is locked, so do not raise the keyboard. */
  locked: boolean;
  currency: string;
  locale: Language;
};

/** The tray editor of a clarification: one branch per control type (`_ui/clarification.md` §4). */
export function ClarificationControl({ control, caption, value, valid, onChange, onSend, onPick, sending, locked, currency, locale }: ClarificationControlProps) {
  const { t } = useTranslation();
  const send = <TonalButton testID="clarification-send" wide label={t('assistant.clarification.sendShort')} pending={sending} disabled={!valid} onPress={onSend} />;
  const title = caption ? <TrayCaption text={caption} /> : null;

  if (control.type === 'amount') {
    return (
      <>
        {title}
        <TrayAmountRow
          testID="clarification-input"
          symbol={currencySymbol(currency, locale)}
          value={value}
          onChangeText={next => onChange(cleanAmount(next))}
          onSubmit={onSend}
          placeholder={control.placeholder ?? '0'}
          autoFocus={!locked}
          accessibilityLabel={caption ?? t('assistant.clarification.amountPlaceholder')}
          action={send}
        />
        {control.suggestions.length
          ? (
              <TrayChipRow>
                {control.suggestions.map(amount => (
                  <TrayChip key={amount} testID={`clarification-option-${amount}`} label={formatCurrency(amount, locale, currency)} selected={value === String(amount)} disabled={sending} onPress={() => onPick(String(amount))} />
                ))}
              </TrayChipRow>
            )
          : null}
      </>
    );
  }

  if (control.type === 'text') {
    return (
      <>
        {title}
        <TrayTextRow
          testID="clarification-input"
          value={value}
          onChangeText={onChange}
          onSubmit={onSend}
          placeholder={control.placeholder ?? t('assistant.clarification.textPlaceholder')}
          maxLength={200}
          returnKeyType="send"
          autoFocus={!locked}
          accessibilityLabel={caption ?? t('assistant.clarification.textPlaceholder')}
          action={send}
        />
        {control.suggestions.length
          ? (
              <TrayChipRow>
                {control.suggestions.map(option => (
                  <TrayChip key={option.value} testID={`clarification-option-${option.value}`} label={option.label} selected={value === option.value} disabled={sending} onPress={() => onPick(option.value)} />
                ))}
              </TrayChipRow>
            )
          : null}
      </>
    );
  }

  if (control.type === 'toggle') {
    return (
      <>
        {title}
        <OptionGrid>
          {control.options.map(option => (
            <OptionTile key={option.value} testID={`clarification-toggle-${option.value}`} label={option.label} selected={value === option.value} disabled={sending} onPress={() => onPick(option.value)} />
          ))}
        </OptionGrid>
      </>
    );
  }

  return (
    <>
      {title}
      <ScrollView nestedScrollEnabled style={{ maxHeight: 236 }}>
        <View accessibilityRole="radiogroup" className="gap-1.5">
          {control.options.map(option => (
            <RadioRow key={option.value} testID={`clarification-row-${option.value}`} label={option.label} selected={value === option.value} disabled={sending} onPress={() => onPick(option.value)} />
          ))}
        </View>
      </ScrollView>
    </>
  );
}
