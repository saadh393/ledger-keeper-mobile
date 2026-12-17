import { Minus, Plus } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui';
import { tileHeight } from '@/features/ledger/utils/by-hand';
import { categoryTones, getCategoryStyle } from '@/features/ledger/utils/category-style';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type CategoryTileProps = {
  name: string;
  selected?: boolean;
  /** Edit mode: − removes from the quick list, + adds to it. */
  badge?: 'remove' | 'add';
  /** The slot a dragged tile will land in. */
  placeholder?: boolean;
  onPress?: () => void;
  onBadge?: () => void;
  accessibilityLabel?: string;
  testID?: string;
};

/** A category as a tone circle with its icon and name. Selected fills the circle and rings it. */
export function CategoryTile({ name, selected = false, badge, placeholder = false, onPress, onBadge, accessibilityLabel, testID }: CategoryTileProps) {
  const colors = useThemeColors();
  const { theme } = useUniwind();
  const { icon: Icon, tone } = getCategoryStyle(name);
  const { bg, fg } = categoryTones[theme === 'dark' ? 'dark' : 'light'][tone];

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? name}
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      className="items-center gap-1 px-0.5 pt-1.5 active:opacity-70"
      style={{ height: tileHeight, opacity: placeholder ? 0.25 : 1 }}
    >
      <View
        className="size-11 items-center justify-center rounded-full"
        style={selected
          ? { backgroundColor: fg, borderWidth: 2, borderColor: colors['surface-container'], outlineWidth: 2, outlineColor: fg, outlineStyle: 'solid' }
          : { backgroundColor: bg, borderWidth: badge ? 1.5 : 0, borderColor: colors['border-strong'], borderStyle: 'dashed' }}
      >
        <Icon size={20} strokeWidth={2} color={selected ? bg : fg} />
      </View>
      <Text numberOfLines={1} className={`max-w-full text-caption ${selected ? 'font-bold text-ink-900' : 'font-medium text-ink-700'}`}>{name}</Text>
      {badge
        ? (
            <Pressable
              testID={testID ? `${testID}-${badge}` : undefined}
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              hitSlop={8}
              onPress={onBadge}
              className="absolute top-0 size-[22px] items-center justify-center rounded-full border-2"
              style={{ left: '50%', marginLeft: 10, borderColor: colors['surface-container'], backgroundColor: badge === 'remove' ? colors['clay-500'] : colors.accent }}
            >
              {badge === 'remove'
                ? <Minus size={12} strokeWidth={3} color={colors['paper-100']} />
                : <Plus size={12} strokeWidth={3} color={colors['on-accent']} />}
            </Pressable>
          )
        : null}
    </Pressable>
  );
}
