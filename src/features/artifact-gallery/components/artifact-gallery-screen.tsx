import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { artifactFixtures } from '@/features/artifact-gallery/utils/artifact-fixtures';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';

export function ArtifactGalleryScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView testID="artifact-gallery" className="flex-1 bg-paper-100" contentContainerClassName="gap-5 px-4 pt-4" contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
      {artifactFixtures.map(fixture => (
        <View key={fixture.id} testID={`artifact-gallery-${fixture.id}`} className="gap-2">
          <Text className="text-label text-ink-700">{`${fixture.type} · ${fixture.variant}`}</Text>
          <ArtifactRenderer artifact={{ id: fixture.id, type: fixture.type, data: fixture.data }} currency="BDT" />
        </View>
      ))}
    </ScrollView>
  );
}
