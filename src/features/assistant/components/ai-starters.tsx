import type { LucideIcon } from 'lucide-react-native';
import type { StarterKey } from '@/features/assistant/utils/starter-entries';
import { ArrowDownLeft, ArrowUpRight, CircleHelp, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { Chip } from '@/components/ui';
import { starterKeys } from '@/features/assistant/utils/starter-entries';
import { durations } from '@/lib/theme/motion';
import { textSwapIn } from '@/lib/theme/text-swap';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const icons: Record<StarterKey, LucideIcon> = {
  spent: ArrowUpRight,
  paid: ArrowDownLeft,
  lent: ArrowUpRight,
  borrowed: ArrowDownLeft,
  ask: CircleHelp,
};

export type AiStartersProps = {
  onPick: (starter: StarterKey) => void;
  onHide: () => void;
};

/** Starter chips over the field. One row that scrolls sideways, and × to hide them. */
export function AiStarters({ onPick, onHide }: AiStartersProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <Animated.View testID="ai-starters" entering={textSwapIn} exiting={FadeOut.duration(durations.quick)} className="flex-row items-center gap-1 pb-2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" className="flex-1" contentContainerClassName="gap-2 pr-4">
        {starterKeys.map(key => (
          <Chip
            key={key}
            testID={`ai-starter-${key}`}
            label={t(`assistant.starters.chips.${key}`)}
            icon={icons[key]}
            onPress={() => onPick(key)}
            className="min-h-9 bg-surface-container px-3"
          />
        ))}
      </ScrollView>
      <Pressable testID="ai-starters-hide" accessibilityRole="button" accessibilityLabel={t('assistant.starters.hide')} onPress={onHide} hitSlop={6} className="size-9 items-center justify-center rounded-full active:bg-paper-200">
        <View>
          <X size={18} strokeWidth={2} color={colors['ink-500']} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
