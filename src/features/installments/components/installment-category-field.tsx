import type { CategoryItem } from '@/features/categories/schemas/category-schema';
import { ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Chip, Input, Text } from '@/components/ui';
import { useCategories } from '@/features/categories/api/use-categories';
import { useFormMotion } from '@/features/installments/components/use-form-motion';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentCategoryFieldProps = {
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (name: string) => void;
};

// Search only helps once the list is longer than a couple of rows of chips.
const SEARCH_FROM = 9;
// Let the chosen chip show as selected before the list closes.
const CLOSE_DELAY_MS = 140;

export function InstallmentCategoryField({ value, error, disabled, onChange }: InstallmentCategoryFieldProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const motion = useFormMotion();
  const reducedMotion = useReducedMotion();
  const { data: categories = [], isLoading } = useCategories();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const closeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const rotation = useSharedValue(0);
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get() * 180}deg` }] }));
  const label = t('installments.form.category');
  const expense = categories.filter((category: CategoryItem) => category.kind === 'expense');
  const needle = query.trim().toLowerCase();
  const shown = needle ? expense.filter((category: CategoryItem) => category.name.toLowerCase().includes(needle)) : expense;

  React.useEffect(() => () => clearTimeout(closeTimer.current), []);

  const setOpenAnimated = (next: boolean) => {
    setOpen(next);
    if (!next)
      setQuery('');
    rotation.set(reducedMotion ? Number(next) : withTiming(Number(next), { duration: 200, easing: standardEasing }));
  };

  const choose = (name: string) => {
    onChange(name);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenAnimated(false), CLOSE_DELAY_MS);
  };

  return (
    <Animated.View layout={motion.layout} className="gap-1">
      <Text className="text-label text-ink-900">{label}</Text>
      <View className={`overflow-hidden rounded-[12px] border bg-surface-container ${error ? 'border-clay-500' : open ? 'border-accent' : 'border-border-strong'} ${disabled ? 'opacity-50' : ''}`}>
        <Pressable
          testID="installment-form-category"
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value || t('installments.form.categoryPlaceholder')}`}
          accessibilityState={{ expanded: open, disabled }}
          disabled={disabled}
          onPress={() => setOpenAnimated(!open)}
          className="min-h-[48px] flex-row items-center px-4 active:bg-paper-200"
        >
          <Text numberOfLines={1} className={`flex-1 text-body-l ${value ? 'text-ink-900' : 'text-ink-500'}`}>{value || t('installments.form.categoryPlaceholder')}</Text>
          <Animated.View style={chevronStyle}>
            <ChevronDown size={18} strokeWidth={1.75} color={colors['ink-500']} />
          </Animated.View>
        </Pressable>
        {open
          ? (
              <Animated.View testID="installment-category-picker" entering={motion.entering} exiting={motion.exiting} className="gap-3 border-t border-border p-3 py-3">
                {expense.length >= SEARCH_FROM
                  ? (
                      <Input
                        testID="installment-category-picker-search"
                        placeholder={t('ledger.form.searchCategory')}
                        value={query}
                        onChangeText={setQuery}
                        autoCorrect={false}
                        autoCapitalize="none"
                        returnKeyType="search"
                        containerClassName="mb-0"
                      />
                    )
                  : null}
                <View className="flex-row flex-wrap gap-2">
                  {shown.map((category: CategoryItem) => (
                    <Chip
                      key={category.id}
                      testID={`category-item-${category.name}`}
                      label={category.name}
                      selected={category.name === value}
                      onPress={() => choose(category.name)}
                      className="min-h-[40px]"
                      icon={<View className="size-2.5 rounded-full" style={{ backgroundColor: category.color || colors['forest-500'] }} />}
                    />
                  ))}
                </View>
                {!shown.length && !isLoading ? <Text className="py-2 text-center text-body text-ink-500">{t('ledger.form.noCategories')}</Text> : null}
              </Animated.View>
            )
          : null}
      </View>
      {error ? <Text testID="installment-form-category-error" accessibilityRole="alert" className="text-meta text-clay-500">{error}</Text> : null}
    </Animated.View>
  );
}
