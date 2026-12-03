import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsRow } from '@/features/settings/components/settings-row';

export function SettingsArtifactGalleryRow() {
  const { t } = useTranslation();
  const router = useRouter();

  return <SettingsRow testID="settings-artifact-gallery" label={t('artifactGallery.title')} onPress={() => router.push('/artifact-gallery')} />;
}
