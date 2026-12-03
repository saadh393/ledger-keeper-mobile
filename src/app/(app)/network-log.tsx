import { Drawer } from 'expo-router/drawer';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { NetworkLogClearButton } from '@/features/network-log/components/network-log-clear-button';
import { NetworkLogScreen } from '@/features/network-log/components/network-log-screen';

export default function NetworkLogRoute() {
  const { t } = useTranslation();

  return (
    <>
      <Drawer.Screen options={{ title: t('networkLog.title'), headerRight: () => <NetworkLogClearButton /> }} />
      <NetworkLogScreen />
    </>
  );
}
