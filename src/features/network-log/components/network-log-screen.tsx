import { Activity } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/ui';
import { NetworkLogRow } from '@/features/network-log/components/network-log-row';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';

export function NetworkLogScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const entries = useNetworkLogStore(state => state.entries);

  if (entries.length === 0)
    return <EmptyState testID="network-log-empty" className="flex-1 bg-paper-100" icon={Activity} title={t('networkLog.emptyTitle')} body={t('networkLog.emptyBody')} />;

  return (
    <FlatList
      testID="network-log-list"
      className="flex-1 bg-paper-100"
      data={entries}
      keyExtractor={entry => entry.id}
      renderItem={({ item }) => <NetworkLogRow entry={item} />}
      contentContainerStyle={{ paddingBottom: insets.bottom }}
    />
  );
}
