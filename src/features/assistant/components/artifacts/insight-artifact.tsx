import type { InsightArtifactData } from '@/features/assistant/schemas/transaction-artifact-schemas';
import { Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Meter, Text } from '@/components/ui';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';

export type InsightArtifactProps = {
  data: InsightArtifactData;
};

export function InsightArtifact({ data }: InsightArtifactProps) {
  const { t } = useTranslation();
  const label = `${t('assistant.artifacts.insight')} · ${data.periodLabel}`;

  return (
    <ArtifactCard testID="insight-artifact" label={label} icon={Sparkles} summary={[label, data.title, data.body].join(', ')}>
      <View className="gap-2 pt-2">
        <Text className="text-body-l font-semibold text-ink-900">{data.title}</Text>
        <Text className="text-body text-ink-700">{data.body}</Text>
        <Meter percent={data.progress} className="mt-2" />
      </View>
    </ArtifactCard>
  );
}
