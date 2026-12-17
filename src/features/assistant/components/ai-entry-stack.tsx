import type { StarterEntries } from '@/features/assistant/hooks/use-starter-entries';
import type { StarterEntry } from '@/features/assistant/utils/starter-entries';
import { Check, ChevronDown, PencilLine, Plus, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { Chip, Text } from '@/components/ui';
import { colorTransition, enterFrom, morphLayout, useShake } from '@/features/assistant/components/artifacts/artifact-motion';
import { CountPill } from '@/features/assistant/components/artifacts/count-pill';
import { Sentence } from '@/features/assistant/components/artifacts/sentence';
import { SentenceSlot } from '@/features/assistant/components/artifacts/sentence-slot';
import { getDockSentenceClass } from '@/features/assistant/utils/dock-type';
import { getGaps, starterSlots } from '@/features/assistant/utils/starter-entries';
import { tapFeedback } from '@/lib/feedback/tap-feedback';
import { durations } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

/** Cards float over the screen with no dock behind them; a soft shadow lifts them in light mode. */
const floating = { elevation: 3 };

/** The stack scrolls past this share of the screen, so the field and keyboard always fit. */
const maxStackShare = 0.4;
const cardEnter = enterFrom({ dy: 8 });
const quickExit = FadeOut.duration(durations.quick);

function StatusTile({ done }: { done: boolean }) {
  const colors = useThemeColors();
  const Icon = done ? Check : PencilLine;
  return (
    <Animated.View className="size-7 items-center justify-center rounded-[9px]" style={[colorTransition, { backgroundColor: colors[done ? 'forest-100' : 'wheat-200'] }]}>
      <Icon size={16} strokeWidth={2} color={colors[done ? 'forest-500' : 'wheat-700']} />
    </Animated.View>
  );
}

function EntryCard({ entries, item, index }: { entries: StarterEntries; item: StarterEntry; index: number }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const textClass = getDockSentenceClass(useWindowDimensions().width);
  const shakeStyle = useShake(entries.shake);
  const gaps = getGaps(item).length;
  const label = t(`assistant.starters.labels.${item.starter}`);

  const slot = (spec: (typeof starterSlots)[StarterEntry['starter']][number]) => {
    const value = item.values[spec.slot]?.trim();
    const isActive = entries.active === spec.slot;
    const question = spec.question ? t(`assistant.starters.questions.${spec.question}`) : '';
    return (
      <SentenceSlot
        key={spec.slot}
        testID={`ai-entry-slot-${spec.slot}`}
        text={value ? entries.label(spec.slot, value) : question}
        state={isActive ? 'active' : value ? 'filled' : 'empty'}
        wasEmpty={!value}
        live={isActive}
        numeric={spec.slot === 'amount'}
        textClassName={textClass}
        accessibilityLabel={value ? entries.label(spec.slot, value) : question}
        onPress={() => {
          tapFeedback();
          entries.pressSlot(index, spec.slot);
        }}
      />
    );
  };
  const parts = Object.fromEntries(starterSlots[item.starter].map(spec => [spec.slot, slot(spec)]));

  return (
    <Animated.View testID="ai-entry-card" entering={cardEnter} exiting={quickExit} layout={morphLayout} className="mb-2 rounded-3xl bg-surface-container pb-2" style={floating}>
      <View className="min-h-11 flex-row items-center gap-2.5 pt-2.5 pr-2 pl-3.5">
        <StatusTile done={!gaps} />
        <Text numberOfLines={1} className="flex-1 text-label font-medium text-ink-700">
          {item.text === null ? label : t('assistant.starters.edited', { label })}
        </Text>
        <CountPill testID="ai-entry-count" tone={gaps ? 'gaps' : 'ready'} text={gaps ? t('assistant.starters.left', { count: gaps }) : t('assistant.starters.ready')} />
        <Pressable testID="ai-entry-remove" accessibilityRole="button" accessibilityLabel={t('assistant.starters.remove')} hitSlop={4} onPress={() => entries.remove(index)} className="size-9 items-center justify-center rounded-full active:bg-paper-200">
          <X size={16} strokeWidth={2} color={colors['ink-500']} />
        </Pressable>
      </View>
      <Animated.View style={shakeStyle} className="px-3.5">
        {item.text === null
          ? <Sentence testID="ai-entry-sentence" template={t(`assistant.starters.templates.${item.starter}`)} parts={parts} textClassName={textClass} />
          : <Text testID="ai-entry-text" className={`mt-1 mb-3 font-semibold text-ink-900 ${textClass}`}>{item.text || '…'}</Text>}
      </Animated.View>
      {gaps
        ? null
        : (
            <Animated.View entering={cardEnter} className="flex-row flex-wrap gap-2 px-3 pb-1">
              {item.text === null
                ? <Chip testID="ai-entry-as-text" label={t('assistant.starters.editAsText')} icon={PencilLine} onPress={entries.asText} className="bg-paper-100" />
                : null}
              <Chip testID="ai-entry-another" label={t('assistant.starters.addAnother')} icon={Plus} onPress={entries.another} className="bg-paper-100" />
            </Animated.View>
          )}
    </Animated.View>
  );
}

function EntryRow({ entries, item, index }: { entries: StarterEntries; item: StarterEntry; index: number }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const gaps = getGaps(item).length;
  const text = entries.compose(item);

  return (
    <Animated.View entering={cardEnter} exiting={quickExit} layout={morphLayout} className="mb-1.5">
      <Pressable
        testID="ai-entry-row"
        accessibilityRole="button"
        accessibilityLabel={t('assistant.starters.open', { text })}
        onPress={() => entries.open(index)}
        className="min-h-12 flex-row items-center gap-2.5 rounded-2xl bg-surface-container py-1.5 pr-3 pl-2.5 active:opacity-80"
        style={floating}
      >
        <StatusTile done={!gaps} />
        <Text numberOfLines={1} className="flex-1 text-body font-semibold text-ink-900">{text}</Text>
        {gaps ? <CountPill testID="ai-entry-row-count" tone="gaps" text={t('assistant.starters.left', { count: gaps })} /> : null}
        <ChevronDown size={18} strokeWidth={2} color={colors['ink-500']} />
      </Pressable>
    </Animated.View>
  );
}

/** One-tap answers for the open card's "when" blank (Today / Yesterday, or a period for a question). */
function WhenOptions({ entries }: { entries: StarterEntries }) {
  const { t } = useTranslation();
  const item = entries.entry;
  const spec = item && item.text === null ? starterSlots[item.starter].find(s => s.options) : undefined;
  if (!item || !spec?.options)
    return null;
  const chosen = item.values[spec.slot];
  return (
    <Animated.View testID="ai-entry-options" entering={cardEnter} exiting={quickExit} className="flex-row gap-2 px-3 pb-2">
      {spec.options.map(option => (
        <Chip
          key={option}
          testID={`ai-entry-option-${option}`}
          label={t(`assistant.starters.options.${option}`)}
          selected={chosen === option}
          onPress={() => entries.choose(spec.slot, option)}
          className={chosen === option ? undefined : 'bg-surface-container'}
        />
      ))}
    </Animated.View>
  );
}

/** Cards built from starters, above the dock field. The open one shows its blanks; the rest fold into rows. */
export function AiEntryStack({ entries }: { entries: StarterEntries }) {
  const maxHeight = Math.round(useWindowDimensions().height * maxStackShare);
  if (!entries.hasEntries)
    return null;
  return (
    <>
      <ScrollView testID="ai-entry-stack" style={{ maxHeight }} contentContainerClassName="px-3 pt-1" keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
        {entries.entries.map((item, index) => index === entries.current
          ? <EntryCard key={item.id} entries={entries} item={item} index={index} />
          : <EntryRow key={item.id} entries={entries} item={item} index={index} />)}
      </ScrollView>
      <WhenOptions entries={entries} />
    </>
  );
}
