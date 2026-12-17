import { useFocusEffect } from '@react-navigation/native';
import * as React from 'react';
import { BackHandler } from 'react-native';
import { View } from '@/components/ui';
import { useSendMessage } from '@/features/assistant/api/use-send-message';
import { AiBar } from '@/features/assistant/components/ai-bar';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { CurrencyPickerSheet } from '@/features/currency';
import {
  LedgerStats,
  LedgerToolbar,
  TransactionList,
  useLedgerMonth,
  useLedgerMonthSync,
} from '@/features/ledger';
import { AddByHandSheet } from '@/features/ledger/components/add-by-hand/add-by-hand-sheet';
import { LedgerListFade } from '@/features/ledger/components/ledger-list-fade';

export function HomeScreen() {
  useLedgerMonthSync();
  const ledgerMonth = useLedgerMonth();
  const { send, sendRecording, sendReceipt } = useSendMessage();
  const activeBook = useActiveBook();
  const [isAddingByHand, setIsAddingByHand] = React.useState(false);
  const bookId = activeBook.activeBookId;

  useFocusEffect(
    React.useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        BackHandler.exitApp();
        return true;
      });

      return () => {
        subscription.remove();
      };
    }, []),
  );

  return (
    <View className="flex-1 bg-paper-100 pt-1">
      <View className="flex-1">
        <LedgerStats firstDay={ledgerMonth.firstDay} lastDay={ledgerMonth.lastDay} />
        <LedgerToolbar />
        <View className="mt-2 flex-1">
          <TransactionList month={ledgerMonth.month} firstDay={ledgerMonth.firstDay} lastDay={ledgerMonth.lastDay} />
          <LedgerListFade />
        </View>
      </View>
      <AiBar onSend={send} onReceipt={sendReceipt} onRecording={sendRecording} onAddByHand={bookId ? () => setIsAddingByHand(true) : undefined} />
      {isAddingByHand && bookId
        ? <AddByHandSheet bookId={bookId} currency={activeBook.activeBook?.currency ?? 'BDT'} viewedMonth={ledgerMonth.month} onDismiss={() => setIsAddingByHand(false)} />
        : null}
      <CurrencyPickerSheet />
    </View>
  );
}
