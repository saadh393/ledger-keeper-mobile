import type { ListRenderItem } from '@shopify/flash-list';
import type { InstallmentPayment } from '@/features/installments/schemas/installment-schema';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, showErrorMessage } from '@/components/ui';
import { useInstallment } from '@/features/installments/api/use-installment';
import { useInstallmentPayments } from '@/features/installments/api/use-installment-payments';
import { InstallmentListLoading } from '@/features/installments/components/installment-list-loading';
import { InstallmentPaymentItem } from '@/features/installments/components/installment-payment-item';
import { InstallmentPaymentsHeader } from '@/features/installments/components/installment-payments-header';
import { InstallmentUndoSheet } from '@/features/installments/components/installment-undo-sheet';
import { SectionTopBar } from '@/features/navigation/components/section-top-bar';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type InstallmentPaymentsScreenProps = {
  bookId: string;
  installmentId: string;
};

export function InstallmentPaymentsScreen({ bookId, installmentId }: InstallmentPaymentsScreenProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const plan = useInstallment(bookId, installmentId);
  const query = useInstallmentPayments(bookId, installmentId);
  const [undoing, setUndoing] = React.useState<InstallmentPayment | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const payments = React.useMemo(() => query.data?.pages.flatMap(page => page.items) ?? [], [query.data]);
  const installment = plan.data;

  const renderItem = React.useCallback<ListRenderItem<InstallmentPayment>>(
    ({ item }) => installment
      ? (
          <View className="px-4 py-2">
            <InstallmentPaymentItem payment={item} currency={installment.currency} locale={locale} onUndo={setUndoing} />
          </View>
        )
      : null,
    [installment, locale],
  );

  const refresh = async () => {
    setRefreshing(true);
    const [payments, details] = await Promise.all([query.refetch(), plan.refetch()]);
    setRefreshing(false);
    if (payments.isError || details.isError)
      showErrorMessage(t('installments.details.error'));
  };

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isError)
      query.fetchNextPage();
  };

  if ((query.isError && !query.data) || (plan.isError && !installment)) {
    return (
      <EmptyState
        testID="installment-payments-screen-error"
        variant="error"
        title={t('installments.details.error')}
        actionLabel={t('installments.retry')}
        onAction={refresh}
        actionLoading={query.isFetching || plan.isFetching}
      />
    );
  }

  return (
    <View testID="installment-payments-screen" className="flex-1 bg-paper-100">
      <SectionTopBar back title={installment?.title ?? t('installments.payments.title')} onOpenMenu={router.back} />
      {!query.data || !installment
        ? <InstallmentListLoading />
        : (
            <FlashList
              testID="installment-payments-list"
              data={payments}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              refreshing={refreshing}
              onRefresh={refresh}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListHeaderComponent={<InstallmentPaymentsHeader installment={installment} locale={locale} />}
              ListEmptyComponent={<EmptyState testID="installment-payments-screen-empty" title={t('installments.details.noPayments')} />}
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
            />
          )}
      {installment && undoing ? <InstallmentUndoSheet bookId={bookId} installment={installment} payment={undoing} onDismiss={() => setUndoing(null)} /> : null}
    </View>
  );
}
