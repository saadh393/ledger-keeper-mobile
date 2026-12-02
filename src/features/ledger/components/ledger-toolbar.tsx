import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { Chip } from '@/components/ui/chip';
import { LedgerSearchMorph } from '@/features/ledger/components/ledger-search-morph';
import { LedgerSortButton } from '@/features/ledger/components/ledger-sort-button';
import { useLedgerFiltersStore } from '@/features/ledger/store/use-ledger-filters-store';
import { fluidSpring } from '@/lib/theme/motion';

const kinds = ['all', 'income', 'expense'] as const;

export function LedgerToolbar() {
  const { t } = useTranslation();
  const kind = useLedgerFiltersStore(state => state.kind);
  const setKind = useLedgerFiltersStore(state => state.setKind);
  const isOpen = useLedgerFiltersStore(state => state.isSearchOpen || state.query.length > 0);
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(isOpen ? 1 : 0);
  const [rowWidth, setRowWidth] = React.useState(0);

  React.useEffect(() => {
    const target = isOpen ? 1 : 0;
    progress.set(reducedMotion ? target : withSpring(target, fluidSpring));
  }, [isOpen, reducedMotion, progress]);

  const chipsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.45], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(progress.get(), [0, 1], [0, -20], Extrapolation.CLAMP) },
      { scale: interpolate(progress.get(), [0, 1], [1, 0.94], Extrapolation.CLAMP) },
    ],
  }));

  const sortStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.35], [1, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.get(), [0, 1], [1, 0.4], Extrapolation.CLAMP) }],
  }));

  return (
    <View testID="ledger-toolbar" className="px-4 pt-3">
      <View className="h-9 flex-row items-center gap-2 pr-11" onLayout={event => setRowWidth(event.nativeEvent.layout.width)}>
        <Animated.View testID="ledger-kind-filter" accessibilityRole="tablist" pointerEvents={isOpen ? 'none' : 'auto'} className="flex-1 flex-row gap-2" style={chipsStyle}>
          {kinds.map(value => (
            <Chip
              key={value}
              testID={`ledger-kind-filter-${value}`}
              accessibilityRole="tab"
              label={t(`ledger.filter.${value}`)}
              selected={kind === value}
              onPress={() => setKind(value)}
              className="h-9 px-4 py-0"
            />
          ))}
        </Animated.View>
        <Animated.View pointerEvents={isOpen ? 'none' : 'auto'} style={sortStyle}>
          <LedgerSortButton />
        </Animated.View>
        <LedgerSearchMorph progress={progress} width={rowWidth} isOpen={isOpen} />
      </View>
    </View>
  );
}
