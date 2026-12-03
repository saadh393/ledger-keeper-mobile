import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsArtifactGalleryRow } from '@/features/artifact-gallery/components/settings-artifact-gallery-row';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { SettingsSection } from '@/features/settings/components/settings-section';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';

export function SettingsNetworkLogRow() {
  const { t } = useTranslation();
  const router = useRouter();
  const count = useNetworkLogStore(state => state.entries.length);

  return (
    <SettingsSection title={t('settings.sections.diagnostics')} testID="settings-diagnostics">
      <SettingsRow
        testID="settings-network-log"
        label={t('networkLog.title')}
        value={String(count)}
        onPress={() => router.push('/network-log')}
      />
      <SettingsArtifactGalleryRow />
    </SettingsSection>
  );
}
