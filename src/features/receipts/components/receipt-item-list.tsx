import type { View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import Animated, { LayoutAnimationConfig, useAnimatedRef, useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { fadeRise } from '@/features/assistant/components/artifacts/artifact-motion';
import { StickyShowFewer } from '@/features/assistant/components/artifacts/sticky-show-fewer';
import { SHOW_FEWER_SPACE, useScrollToListTop } from '@/features/assistant/hooks/use-artifact-scroll';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { riseDistance } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptItemListProps<T> = {
  items: T[];
  /** Rows shown before "Show all". */
  limit: number;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  keyOf: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Shown under the rows, above the resting "Show fewer" (for example "Add item"). */
  footer?: React.ReactNode;
  testID: string;
};

// Revealed rows rise in with shrinking gaps (a wave, not a metronome). Rows past the
// last step arrive with it, so a 100-item list is done in about 360 ms.
const REVEAL_DELAYS = [0, 40, 75, 105, 130, 150];
const REVEAL_MS = 200;

/**
 * Receipt rows with "Show all N items" after `limit`. Expanded, a sticky
 * "Show fewer · N" pill follows the bottom of the screen while the list is in
 * view; collapsing scrolls back to the list top when it is off screen.
 */
export function ReceiptItemList<T>({ items, limit, expanded, onExpandedChange, keyOf, renderItem, footer, testID }: ReceiptItemListProps<T>) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const listRef = useAnimatedRef<View>();
  const scrollToListTop = useScrollToListTop(listRef);
  const hasMore = items.length > limit;
  const shown = expanded ? items : items.slice(0, limit);
  const count = formatNumber(items.length, locale);

  // Only rows mounted by "Show all" get the staggered rise. Rows added later
  // (Add item, a filter change) rise in on their own, without a delay.
  const [revealing, setRevealing] = React.useState(false);
  const scrollPending = React.useRef(false);

  React.useEffect(() => {
    if (!revealing)
      return;
    const timer = setTimeout(setRevealing, REVEAL_DELAYS.at(-1)! + REVEAL_MS, false);
    return () => clearTimeout(timer);
  }, [revealing]);

  React.useEffect(() => {
    if (!expanded && scrollPending.current) {
      scrollPending.current = false;
      scrollToListTop();
    }
  }, [expanded, scrollToListTop]);

  const showAll = () => {
    setRevealing(true);
    onExpandedChange(true);
  };

  const collapse = () => {
    scrollPending.current = true;
    onExpandedChange(false);
  };

  const enterFor = (index: number) => {
    if (reducedMotion)
      return undefined;
    const step = index - limit;
    const delay = revealing && step >= 0 ? REVEAL_DELAYS[Math.min(step, REVEAL_DELAYS.length - 1)] : 0;
    return fadeRise(riseDistance, REVEAL_MS, delay);
  };

  return (
    <Animated.View ref={listRef} collapsable={false} testID={testID} style={{ paddingBottom: expanded && hasMore ? SHOW_FEWER_SPACE : 0 }}>
      {/* The card arrives with its message, so rows only animate after the first render. */}
      <LayoutAnimationConfig skipEntering>
        {shown.map((item, index) => (
          <Animated.View key={keyOf(item)} entering={enterFor(index)}>
            {renderItem(item, index)}
          </Animated.View>
        ))}
      </LayoutAnimationConfig>
      {hasMore && !expanded
        ? (
            <Pressable
              testID={`${testID}-show-all`}
              accessibilityRole="button"
              onPress={showAll}
              className="mt-1 min-h-10 flex-row items-center justify-center gap-1.5 rounded-[12px] bg-paper-100 active:bg-paper-200"
            >
              <Text className="text-label font-semibold text-accent">{t('receipts.list.showAll', { number: count })}</Text>
              <ChevronDown size={14} strokeWidth={2.2} color={colors.accent} />
            </Pressable>
          )
        : null}
      {footer}
      {hasMore && expanded
        ? <StickyShowFewer testID={`${testID}-show-fewer`} listRef={listRef} label={t('receipts.list.showFewer')} count={count} onPress={collapse} />
        : null}
    </Animated.View>
  );
}
