import type { ArtifactFixture } from '@/features/artifact-gallery/utils/artifact-fixtures';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Text } from '@/components/ui';
import { artifactFixtures } from '@/features/artifact-gallery/utils/artifact-fixtures';
import { ArtifactRenderer } from '@/features/assistant/components/artifacts/artifact-renderer';

// Fixtures of the same type, so "Next state" can swap data on a mounted artifact.
const fixturesByType = new Map<string, ArtifactFixture[]>();
for (const fixture of artifactFixtures)
  fixturesByType.set(fixture.type, [...(fixturesByType.get(fixture.type) ?? []), fixture]);

function GalleryItem({ fixture }: { fixture: ArtifactFixture }) {
  const states = fixturesByType.get(fixture.type) ?? [fixture];
  const [index, setIndex] = React.useState(() => states.indexOf(fixture));
  const shown = states[index];

  return (
    <View testID={`artifact-gallery-${fixture.id}`} className="gap-2">
      <View className="min-h-11 flex-row items-center gap-2">
        <Text className="min-w-0 flex-1 text-label text-ink-700">{`${fixture.type} · ${shown.variant}`}</Text>
        {states.length > 1
          ? <Button testID={`artifact-gallery-${fixture.id}-next`} variant="text" size="sm" fullWidth={false} label="Next state" onPress={() => setIndex(value => (value + 1) % states.length)} />
          : null}
      </View>
      <ArtifactRenderer artifact={{ id: fixture.id, type: fixture.type, data: shown.data }} currency="BDT" />
    </View>
  );
}

/**
 * Dev surface for every artifact. "Replay" remounts all cards so mount
 * animations (chart draw-in) play again. "Next state" changes the data of a
 * mounted card, which plays the live swaps (saved, answered, net change).
 * Fixtures are a short static set, so a ScrollView is fine here; a recycling
 * list would carry card state (expanded rows, draft values) between fixtures.
 */
export function ArtifactGalleryScreen() {
  const insets = useSafeAreaInsets();
  const [run, setRun] = React.useState(0);

  return (
    <ScrollView testID="artifact-gallery" className="flex-1 bg-paper-100" contentContainerClassName="gap-5 px-4 pt-4" contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
      <View className="flex-row justify-end">
        <Button testID="artifact-gallery-replay" variant="secondary" size="sm" fullWidth={false} label="Replay animations" onPress={() => setRun(value => value + 1)} />
      </View>
      {artifactFixtures.map(fixture => <GalleryItem key={`${fixture.id}-${run}`} fixture={fixture} />)}
    </ScrollView>
  );
}
