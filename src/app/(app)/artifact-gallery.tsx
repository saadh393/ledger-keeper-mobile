import { Drawer } from 'expo-router/drawer';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ArtifactGalleryScreen } from '@/features/artifact-gallery/components/artifact-gallery-screen';

export default function ArtifactGalleryRoute() {
  const { t } = useTranslation();

  return (
    <>
      <Drawer.Screen options={{ title: t('artifactGallery.title') }} />
      <ArtifactGalleryScreen />
    </>
  );
}
