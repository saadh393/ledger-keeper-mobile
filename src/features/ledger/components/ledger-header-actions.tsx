import * as React from 'react';
import { View } from 'react-native';
import { AssistantButton } from '@/features/assistant/components/assistant-button';
import { LedgerMoreButton } from '@/features/ledger/components/ledger-more-button';

export function LedgerHeaderActions() {
  return (
    <View className="flex-row items-center">
      <AssistantButton />
      <LedgerMoreButton />
    </View>
  );
}
