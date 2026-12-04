import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable } from 'react-native';

export type AiDockIconProps = {
  icon: LucideIcon;
  label: string;
  color: string;
  onPress: () => void;
  onLongPress?: () => void;
  onPressOut?: () => void;
  disabled?: boolean;
  testID?: string;
};

export function AiDockIcon({ icon: Icon, label, color, onPress, onLongPress, onPressOut, disabled = false, testID }: AiDockIconProps) {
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
      <Icon size={20} strokeWidth={1.75} color={color} />
    </Pressable>
  );
}
