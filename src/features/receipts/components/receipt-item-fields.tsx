import type { NInputProps } from '@/components/ui';
import type { ReceiptItemValues } from '@/features/receipts/utils/receipt-draft-values';
import { ChevronDown, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Input, Options, Text, useBottomSheetModalRef } from '@/components/ui';
import { ExpandItem } from '@/components/ui/expandable';
import { getUnitPrice, RECEIPT_UNITS } from '@/features/receipts/utils/receipt-draft-values';
import { currencySymbol, formatCurrency } from '@/lib/format/currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptItemFieldsProps = {
  item: ReceiptItemValues;
  index: number;
  currency: string;
  canRemove: boolean;
  disabled: boolean;
  onChange: (item: ReceiptItemValues) => void;
  onRemove: () => void;
};

/** A 40 dp field box: optional prefix and suffix around one input. The border turns accent on focus. */
function FieldBox({ prefix, suffix, className, ...input }: NInputProps & { prefix?: React.ReactNode; suffix?: React.ReactNode }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <View className={`min-h-10 flex-row items-center gap-1.5 rounded-[10px] border bg-paper-100 px-2.5 ${focused ? 'border-accent' : 'border-border-strong'} ${className ?? ''}`}>
      {prefix}
      <Input
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="min-h-9 border-0 bg-transparent p-0 text-body text-ink-900 tabular-nums"
        containerClassName="mb-0 min-w-0 flex-1"
      />
      {suffix}
    </View>
  );
}

/**
 * Body of an open item, without labels: quantity with its unit and the line
 * amount ("৳ … total") on one line (they wrap at large font sizes), then Remove
 * and the unit price ("= ৳ 84 per kg"). Each line rises in on the item's
 * expand spring.
 */
export function ReceiptItemFields({ item, index, currency, canRemove, disabled, onChange, onRemove }: ReceiptItemFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const unitSheet = useBottomSheetModalRef();
  const number = index + 1;
  const set = (key: keyof ReceiptItemValues) => (value: string) => onChange({ ...item, [key]: value });
  const unitPrice = getUnitPrice(item);
  const unitLabel = (unit: string) => t(`receipts.units.${unit}`, { defaultValue: unit });

  return (
    <>
      <ExpandItem index={0}>
        <View className="flex-row flex-wrap gap-2">
          <FieldBox
            testID={`receipt-item-${index}-quantity`}
            accessibilityLabel={t('receipts.draft.quantity')}
            placeholder="1"
            value={item.quantity}
            onChangeText={set('quantity')}
            keyboardType="decimal-pad"
            disabled={disabled}
            className="min-w-[116px] flex-1"
            suffix={(
              <Pressable
                testID={`receipt-item-${index}-unit`}
                accessibilityRole="button"
                accessibilityLabel={`${t('receipts.draft.unit')}, ${item.unit ? unitLabel(item.unit) : t('receipts.draft.noUnit')}`}
                disabled={disabled}
                hitSlop={8}
                onPress={() => unitSheet.present()}
                className="min-h-7 flex-row items-center gap-0.5 rounded-md bg-paper-200 px-1.5"
              >
                <Text className="text-meta text-ink-700">{item.unit ? unitLabel(item.unit) : t('receipts.draft.unit')}</Text>
                <ChevronDown size={12} strokeWidth={2} color={colors['ink-500']} />
              </Pressable>
            )}
          />
          <FieldBox
            testID={`receipt-item-${index}-amount`}
            accessibilityLabel={t('receipts.draft.lineAmount', { currency })}
            placeholder="0"
            value={item.amount}
            onChangeText={set('amount')}
            keyboardType="decimal-pad"
            disabled={disabled}
            textAlign="right"
            className="min-w-[148px] flex-[1.5]"
            prefix={<Text className="text-meta font-semibold text-ink-700">{currencySymbol(currency, locale).trim()}</Text>}
            suffix={<Text className="text-meta text-ink-500">{t('receipts.draft.lineTotal')}</Text>}
          />
        </View>
      </ExpandItem>
      <ExpandItem index={1}>
        <View className="flex-row items-center justify-between gap-3">
          <Pressable
            testID={`receipt-item-${index}-remove`}
            accessibilityRole="button"
            accessibilityLabel={t('receipts.draft.remove', { number })}
            disabled={disabled || !canRemove}
            hitSlop={8}
            onPress={onRemove}
            className={`min-h-8 flex-row items-center gap-1 rounded-full px-1 ${disabled || !canRemove ? 'opacity-40' : 'active:opacity-70'}`}
          >
            <Trash2 size={15} strokeWidth={1.8} color={colors['clay-500']} />
            <Text className="text-label font-semibold text-clay-500">{t('receipts.draft.removeShort')}</Text>
          </Pressable>
          {unitPrice
            ? (
                <Text testID={`receipt-item-${index}-unit-price`} numberOfLines={1} className="shrink text-meta text-ink-500 tabular-nums">
                  {t('receipts.draft.unitPrice', { price: formatCurrency(unitPrice.price, locale, currency), unit: t(`receipts.perUnit.${unitPrice.unit}`, { defaultValue: unitPrice.unit }) })}
                </Text>
              )
            : null}
        </View>
      </ExpandItem>
      <Options
        testID={`receipt-item-${index}-units`}
        ref={unitSheet.ref}
        value={item.unit}
        options={RECEIPT_UNITS.map(unit => ({ label: unitLabel(unit), value: unit }))}
        onSelect={(option) => {
          set('unit')(String(option.value));
          unitSheet.dismiss();
        }}
      />
    </>
  );
}
