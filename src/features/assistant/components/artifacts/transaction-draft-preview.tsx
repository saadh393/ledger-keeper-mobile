import type { ViewStyle } from 'react-native';
import type { DraftValues } from '@/features/assistant/utils/draft-confirm-input';
import type { TransactionRow } from '@/features/ledger/schemas/book-table-schema';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { sentenceMotion } from '@/features/assistant/components/artifacts/artifact-motion';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { formatRowAmount } from '@/features/ledger/utils/format-row-amount';
import { formatRowMeta } from '@/features/ledger/utils/format-row-meta';
import { getCategoryIcon } from '@/features/ledger/utils/get-category-icon';
import { formatCurrency } from '@/lib/format/currency';
import { motion, standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type TransactionPreviewRowProps = {
  values: DraftValues;
  original: TransactionRow['original'];
  currency: string;
  locale: Language;
  /** Which value the user is typing: set it without motion. */
  typing: 'amount' | 'title' | null;
};

const colorTransition = {
  transitionProperty: 'backgroundColor',
  transitionDuration: `${sentenceMotion.colorMs}ms`,
  transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
} as ViewStyle;

function iconExit() {
  'worklet';
  const timing = { duration: 150, easing: standardEasing };
  return {
    initialValues: { opacity: 1, transform: [{ scale: 1 }] },
    animations: { opacity: withTiming(0, timing), transform: [{ scale: withTiming(0.6, timing) }] },
  };
}

function iconEnter() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.6 }] },
    animations: { opacity: withTiming(1, { duration: 200, easing: standardEasing }), transform: [{ scale: withSpring(1, motion.pop) }] },
  };
}

/**
 * The ledger row this draft becomes, built from the current values with the
 * same layout, type and meta format as `LedgerRow`, so the saved card can swap
 * in the real row with no visible change.
 */
export function TransactionPreviewRow({ values, original, currency, locale, typing }: TransactionPreviewRowProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const { kind } = values;
  const amount = parseAmount(values.amount);
  const title = values.title.trim();
  const tone = kind === 'income' ? colors['forest-500'] : kind === 'expense' ? colors['clay-500'] : colors['wheat-700'];
  const Icon = getCategoryIcon(values.category);
  // The icon swap animates only after the first change (not on the first render).
  const [firstIcon] = React.useState(() => Icon);
  const [iconChanged, setIconChanged] = React.useState(false);
  if (!iconChanged && Icon !== firstIcon)
    setIconChanged(true);
  const iconMotion = iconChanged && !reducedMotion;
  const meta = formatRowMeta({ category: values.category.trim() || t('assistant.draft.noCategory'), original, dateIso: values.dateIso }, locale, true);
  const amountText = !(amount > 0) ? '—' : kind ? formatRowAmount({ amount, kind }, locale, currency) : formatCurrency(amount, locale, currency);

  return (
    <View
      accessible
      accessibilityLabel={[title || t('assistant.draft.titlePlaceholder'), meta, amountText].join(', ')}
      className="min-h-14 flex-row items-center gap-3 py-2"
    >
      <Animated.View className="size-10 items-center justify-center rounded-[12px]" style={[colorTransition, { backgroundColor: withAlpha(tone, 0.16) }]}>
        <Animated.View key={Icon.displayName} entering={iconMotion ? iconEnter : undefined} exiting={iconMotion ? iconExit : undefined} className="absolute">
          {React.createElement(Icon, { size: 20, strokeWidth: 1.75, color: tone })}
        </Animated.View>
      </Animated.View>
      <View className="min-w-0 flex-1">
        <SwapText
          text={title || t('assistant.draft.titlePlaceholder')}
          live={typing === 'title'}
          numberOfLines={1}
          className={`text-row-title ${title ? 'text-ink-900' : 'text-ink-500'}`}
        />
        <SwapText text={meta} numberOfLines={1} className="mt-0.5 text-meta text-ink-500" />
      </View>
      <SwapText
        text={amountText}
        live={typing === 'amount'}
        className="text-amount"
        containerStyle={{ flexShrink: 0 }}
        style={{ color: amount > 0 && kind ? tone : colors['ink-500'], fontVariant: ['tabular-nums'] }}
      />
    </View>
  );
}

/** Caption + paper-100 box: "Will be saved as" and the row. */
export function TransactionPreview(props: TransactionPreviewRowProps) {
  const { t } = useTranslation();
  return (
    <>
      <Text className="mb-1.5 text-caption font-semibold tracking-[0.44px] text-ink-500 uppercase">{t('assistant.draft.willSaveAs')}</Text>
      <View testID="draft-preview" className="mb-3 rounded-2xl bg-paper-100 px-3.5">
        <TransactionPreviewRow {...props} />
      </View>
    </>
  );
}
