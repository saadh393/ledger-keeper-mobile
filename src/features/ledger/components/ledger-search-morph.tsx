import type { SharedValue } from 'react-native-reanimated';
import { Search, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput } from 'react-native';
import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { useLedgerFiltersStore } from '@/features/ledger/store/use-ledger-filters-store';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type LedgerSearchMorphProps = {
  progress: SharedValue<number>;
  width: number;
  isOpen: boolean;
};

const chipSize = 36;
const focusDelayMs = 140;

export function LedgerSearchMorph({ progress, width, isOpen }: LedgerSearchMorphProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const inputRef = React.useRef<TextInput>(null);
  const query = useLedgerFiltersStore(state => state.query);
  const setQuery = useLedgerFiltersStore(state => state.setQuery);
  const openSearch = useLedgerFiltersStore(state => state.openSearch);
  const closeSearch = useLedgerFiltersStore(state => state.closeSearch);
  const closedColor = themeColors['paper-200'];
  const openColor = themeColors['surface-container'];
  const outlineColor = themeColors['border-strong'];

  React.useEffect(() => {
    if (!isOpen) {
      inputRef.current?.blur();
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), focusDelayMs);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const fieldStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.get(), [0, 1], [chipSize, Math.max(width, chipSize)], Extrapolation.CLAMP),
    backgroundColor: interpolateColor(progress.get(), [0, 1], [closedColor, openColor]),
    borderColor: interpolateColor(progress.get(), [0, 1], [closedColor, outlineColor]),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.5, 1], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View className="absolute top-0 right-0 h-9 flex-row items-center overflow-hidden rounded-full border" style={fieldStyle}>
      <Pressable
        testID="ledger-search-button"
        accessibilityRole="button"
        accessibilityLabel={t('ledger.search.placeholder')}
        accessibilityState={{ expanded: isOpen }}
        onPress={isOpen ? () => inputRef.current?.focus() : openSearch}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        className="size-[34px] items-center justify-center"
      >
        <Search size={16} strokeWidth={1.75} color={themeColors[isOpen ? 'ink-500' : 'ink-900']} />
      </Pressable>
      <Animated.View className="flex-1 flex-row items-center" style={contentStyle} pointerEvents={isOpen ? 'auto' : 'none'}>
        <TextInput
          ref={inputRef}
          testID="ledger-search"
          value={query}
          onChangeText={setQuery}
          editable={isOpen}
          placeholder={t('ledger.search.placeholder')}
          placeholderTextColor={themeColors['ink-500']}
          accessibilityLabel={t('ledger.search.placeholder')}
          accessibilityElementsHidden={!isOpen}
          importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
          returnKeyType="search"
          autoCorrect={false}
          className="h-9 flex-1 py-0 text-label text-ink-900"
        />
        <Pressable
          testID="ledger-search-clear"
          accessibilityRole="button"
          accessibilityLabel={t(query ? 'ledger.search.clear' : 'ledger.search.close')}
          onPress={() => (query ? setQuery('') : closeSearch())}
          hitSlop={4}
          className="size-[34px] items-center justify-center"
        >
          <X size={16} strokeWidth={1.75} color={themeColors['ink-500']} />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}
