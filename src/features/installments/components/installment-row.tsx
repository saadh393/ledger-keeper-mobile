import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { InstallmentActions } from '@/features/installments/types';
import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { ExpandBody, useExpandProgress } from '@/features/installments/components/installment-expand';
import { InstallmentRowDetails } from '@/features/installments/components/installment-row-details';
import { InstallmentRowHeader } from '@/features/installments/components/installment-row-header';
import { describeInstallment } from '@/features/installments/utils/describe-installment';

export type InstallmentRowProps = InstallmentActions & {
  bookId: string;
  installment: Installment;
  locale: Language;
  expanded: boolean;
  onToggle: (installment: Installment) => void;
};

export const InstallmentRow = React.memo(({ bookId, installment, locale, expanded, onToggle, ...actions }: InstallmentRowProps) => {
  const { t } = useTranslation();
  const { progress, mounted } = useExpandProgress(expanded);
  // The card surface grows out of the flat row on the same spring as the height.
  const surface = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.get())),
    transform: [{ scale: interpolate(progress.get(), [0, 1], [0.98, 1]) }],
  }));

  return (
    <View className="mx-4 mb-2">
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, surface]} className="rounded-[16px] bg-surface-container" />
      <Pressable
        testID={`installment-row-${installment.id}`}
        className="rounded-[16px] active:bg-paper-200"
        accessibilityRole="button"
        accessibilityLabel={describeInstallment(installment, locale, t)}
        accessibilityHint={t(expanded ? 'ledger.actions.collapse' : 'ledger.actions.expand')}
        accessibilityState={{ expanded }}
        onPress={() => onToggle(installment)}
      >
        <InstallmentRowHeader installment={installment} locale={locale} progress={progress} />
      </Pressable>
      {mounted
        ? (
            <ExpandBody progress={progress}>
              <InstallmentRowDetails bookId={bookId} installment={installment} locale={locale} {...actions} />
            </ExpandBody>
          )
        : null}
    </View>
  );
});
