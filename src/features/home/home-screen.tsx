import { useFocusEffect } from '@react-navigation/native';
import * as React from 'react';
import { BackHandler } from 'react-native';
import { View } from '@/components/ui';
import { useSendMessage } from '@/features/assistant/api/use-send-message';
import { AiBar } from '@/features/assistant/components/ai-bar';
import { AssistantSheet } from '@/features/assistant/components/assistant-sheet';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { CurrencyPickerSheet } from '@/features/currency';
import {
  LedgerStats,
  LedgerToolbar,
  TransactionList,
  useLedgerMonth,
  useLedgerMonthSync,
} from '@/features/ledger';
import { LedgerListFade } from '@/features/ledger/components/ledger-list-fade';

export function HomeScreen() {
  useLedgerMonthSync();
  const ledgerMonth = useLedgerMonth();
  const isAssistantOpen = useAssistantStore(state => state.isOpen);
  const { send, sendRecording, sendReceipt } = useSendMessage();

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
        {isAssistantOpen ? <AssistantSheet /> : null}
      </View>
      <AiBar onSend={send} onReceipt={sendReceipt} onRecording={sendRecording} />
      <CurrencyPickerSheet />
    </View>
  );
}
