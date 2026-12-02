import type { MessageArtifact } from '@/features/assistant/schemas/conversation-schema';
import * as React from 'react';
import { artifactRegistry } from '@/features/assistant/components/artifacts/artifact-registry';
import { ArtifactUnavailableCard } from '@/features/assistant/components/artifacts/artifact-unavailable-card';

export type ArtifactRendererProps = {
  artifact: MessageArtifact;
  currency: string;
};

export function ArtifactRenderer({ artifact, currency }: ArtifactRendererProps) {
  return artifactRegistry[artifact.type]?.(artifact.data, currency, artifact.id) ?? <ArtifactUnavailableCard />;
}
