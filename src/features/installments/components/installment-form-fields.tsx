import type { useInstallmentForm } from '@/features/installments/hooks/use-installment-form';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Input, Text } from '@/components/ui';
import KeyboardAwareSheetScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';
import { FLOATING_FOOTER_HEIGHT } from '@/components/ui/sheet-footer';
import { InstallmentCategoryField } from '@/features/installments/components/installment-category-field';
import { InstallmentCountField } from '@/features/installments/components/installment-count-field';
import { InstallmentFormRow } from '@/features/installments/components/installment-form-row';
import { InstallmentReminderField } from '@/features/installments/components/installment-reminder-field';
import { useFormMotion } from '@/features/installments/components/use-form-motion';
import { LoanFormError } from '@/features/loans/components/loan-form-error';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type InstallmentFormFieldsProps = {
  form: ReturnType<typeof useInstallmentForm>;
  currency: string;
};

// Gap between the focused field and the floating button above the keyboard.
const FIELD_GAP = 12;
// Gorhom adds the footer height to this paddingBottom (enableFooterMarginAdjustment).
const contentStyle = { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 };

/**
 * The sheet (keyboardBehavior "interactive") already shrinks its content to end
 * at the keyboard top. KeyboardAwareScrollView still appends a keyboard-height
 * spacer, and the footer margin still counts the navigation-bar inset that the
 * keyboard now covers. Both leave dead space at the end of the form while the
 * keyboard is open, so this negative margin cancels them frame by frame.
 */
function KeyboardSpacerOffset() {
  const insets = useSafeAreaInsets();
  const { height, progress } = useReanimatedKeyboardAnimation();
  const style = useAnimatedStyle(() => ({ marginBottom: Math.min(0, height.get()) - progress.get() * insets.bottom }));
  return <Animated.View style={style} />;
}

export function InstallmentFormFields({ form, currency }: InstallmentFormFieldsProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const motion = useFormMotion();
  const { values, fieldErrors, isPending } = form;
  const scrollRef = React.useRef<{ scrollToEnd: (options?: { animated?: boolean }) => void }>(null);
  // The reminder picker opens at the end of the form; bring it fully into view once it has laid out.
  const revealEnd = React.useCallback(() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 220), []);

  return (
    <KeyboardAwareSheetScrollView
      ref={scrollRef as never}
      className="flex-1"
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      bottomOffset={FLOATING_FOOTER_HEIGHT + FIELD_GAP}
      enableFooterMarginAdjustment
    >
      <View className="gap-6">
        <Animated.View layout={motion.layout} className="gap-4">
          <Input
            testID="installment-form-title"
            label={t('installments.form.title')}
            placeholder={t('installments.form.titlePlaceholder')}
            value={values.title}
            onChangeText={text => form.setField('title', text)}
            disabled={isPending}
            error={fieldErrors.title}
            maxLength={200}
            containerClassName="mb-0"
          />
          <InstallmentCategoryField value={values.category} error={fieldErrors.category} disabled={isPending} onChange={name => form.setField('category', name)} />
          <InstallmentFormRow label={t('installments.form.amount')} fill>
            <Input
              testID="installment-form-amount"
              accessibilityLabel={t('installments.form.amount')}
              placeholder="0"
              value={values.amount}
              onChangeText={text => form.setField('amount', text)}
              keyboardType="decimal-pad"
              disabled={isPending}
              error={fieldErrors.amount}
              containerClassName="mb-0"
              className="text-right"
              style={{ fontVariant: ['tabular-nums'] }}
              rightAccessory={<Text className="text-body font-medium text-ink-500">{currency}</Text>}
            />
          </InstallmentFormRow>
        </Animated.View>
        <InstallmentCountField form={form} locale={locale} />
        <InstallmentReminderField form={form} locale={locale} onOpen={revealEnd} />
        <LoanFormError testID="installment-form-error" message={form.formError} />
      </View>
      <KeyboardSpacerOffset />
    </KeyboardAwareSheetScrollView>
  );
}
