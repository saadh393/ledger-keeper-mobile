import type { useDraftAction } from '@/features/assistant/api/use-draft-action';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { enterFrom } from '@/features/assistant/components/artifacts/artifact-motion';
import { DraftActionError } from '@/features/assistant/components/artifacts/draft-action-error';

/** Fills [markers] in a translated template with bold values. */
export function BoldTemplate({ template, values, className, boldClassName = '' }: { template: string; values: Record<string, string>; className: string; boldClassName?: string }) {
  return (
    <Text className={className}>
      {template.split(/(\[\w+\])/).filter(Boolean).map((token, index) => {
        const key = /^\[(\w+)\]$/.exec(token)?.[1];
        // eslint-disable-next-line react/no-array-index-key -- tokens of a fixed template
        return key ? <Text key={index} className={`${className} font-semibold tabular-nums ${boldClassName}`}>{values[key] ?? ''}</Text> : token;
      })}
    </Text>
  );
}

/** Body of a sentence card after a live change: rises in (saved 6 dp up, discarded 4 dp down). */
function OutcomeBody({ live, down, children, testID }: { live: boolean; down?: boolean; children: React.ReactNode; testID?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <Animated.View testID={testID} entering={live && !reducedMotion ? enterFrom({ dy: down ? -4 : 6 }) : undefined} className="pt-1 pb-3">
      {children}
    </Animated.View>
  );
}

export type DraftSavedLineProps = {
  template: string;
  values: Record<string, string>;
  meta: string;
  live: boolean;
  testID: string;
};

/** Saved: one summary line (16 / 24, values 600) and a meta line. */
export function DraftSavedLine({ template, values, meta, live, testID }: DraftSavedLineProps) {
  return (
    <OutcomeBody live={live} testID={testID}>
      <BoldTemplate template={template} values={values} className="text-body-l text-ink-900" />
      {meta ? <Text className="mt-1 text-meta text-ink-500 tabular-nums">{meta}</Text> : null}
    </OutcomeBody>
  );
}

/** Discarded: "Discarded. Nothing was saved." + Undo, on one line. */
export function DraftDiscardedLine({ action, live }: { action: ReturnType<typeof useDraftAction>; live: boolean }) {
  const { t } = useTranslation();
  const restoring = Boolean(action.pending);
  return (
    <OutcomeBody live={live} down testID="draft-discarded">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="min-w-0 flex-1 text-body text-ink-500">{t('assistant.draft.discarded')}</Text>
        <Pressable
          testID="draft-undo"
          accessibilityRole="button"
          accessibilityState={{ disabled: restoring, busy: restoring }}
          disabled={restoring}
          hitSlop={8}
          onPress={() => action.run({ type: 'restore' })}
          className="-my-2 -mr-2 rounded-lg p-2 active:bg-paper-200"
        >
          <Text className="text-body font-semibold text-link">{restoring ? t('assistant.draft.restoring') : t('assistant.draft.undo')}</Text>
        </Pressable>
      </View>
      <View className="-mx-2"><DraftActionError failed={action.failed} onRetry={action.retry} /></View>
    </OutcomeBody>
  );
}
