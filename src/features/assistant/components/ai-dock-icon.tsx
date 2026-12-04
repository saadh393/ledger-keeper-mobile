import type { LucideIcon } from 'lucide-react-native';
import { Plus } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type AiDockIconProps = {
  icon: LucideIcon;
  label: string;
  color: string;
  onPress: () => void;
  onLongPress?: () => void;
  onPressOut?: () => void;
  disabled?: boolean;
  /** A small "+" on the icon's corner, so the mic reads as "add to this" rather than "start over". */
  plusMark?: boolean;
  testID?: string;
};

export function AiDockIcon({ icon: Icon, label, color, onPress, onLongPress, onPressOut, disabled = false, plusMark = false, testID }: AiDockIconProps) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      className={`size-full items-center justify-center active:opacity-70 ${disabled ? 'opacity-40' : ''}`}
    >
      <View>
        <Icon size={20} strokeWidth={1.75} color={color} />
        {plusMark
          ? (
              <View testID="ai-dock-icon-plus" className="absolute -top-1 -right-1.5 size-3 items-center justify-center rounded-full bg-accent">
                <Plus size={9} strokeWidth={3} color={themeColors['on-accent']} />
              </View>
            )
          : null}
      </View>
    </Pressable>
  );
}
