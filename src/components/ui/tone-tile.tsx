import type { LucideIcon, LucideProps } from 'lucide-react-native';
import type { ViewProps } from 'react-native';
import type { ColorToken } from '@/lib/theme/colors';
import * as React from 'react';

import { View } from 'react-native';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';
import { twMerge } from '@/lib/tw-merge';

export type Tone = 'income' | 'expense' | 'info' | 'warning';
export type ToneTileSize = 40 | 48 | '40' | '48' | 'sm' | 'md';

export type ToneTileProps = {
  tone: Tone;
  size?: ToneTileSize;
  icon?: LucideIcon | React.ComponentType<LucideProps> | React.ReactNode;
  iconSize?: number;
  strokeWidth?: number;
  className?: string;
  children?: React.ReactNode;
  accessibilityLabel?: string;
} & Omit<ViewProps, 'children'>;

const toneColors: Record<Tone, ColorToken> = {
  income: 'forest-500',
  expense: 'clay-500',
  info: 'link',
  warning: 'wheat-700',
};

const tintAlpha = 0.16;

function isComponentType(item: unknown): item is React.ComponentType<LucideProps> {
  return (
    typeof item === 'function'
    || (typeof item === 'object' && item !== null && !React.isValidElement(item))
  );
}

export function ToneTile({
  tone,
  size = 40,
  icon,
  iconSize,
  strokeWidth = 1.75,
  className = '',
  children,
  accessibilityLabel,
  style,
  ...props
}: ToneTileProps) {
  const themeColors = useThemeColors();
  const is48 = size === 48 || size === '48' || size === 'md';
  const resolvedIconSize = iconSize ?? (is48 ? 24 : 20);
  const iconColor = themeColors[toneColors[tone]];
  const isLabeled = Boolean(accessibilityLabel);

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      const elementProps = (icon.props || {}) as Record<string, unknown>;
      // eslint-disable-next-line react/no-clone-element
      return React.cloneElement(icon as React.ReactElement<Record<string, unknown>>, {
        size: elementProps.size ?? resolvedIconSize,
        color: elementProps.color ?? iconColor,
        strokeWidth: elementProps.strokeWidth ?? strokeWidth,
      });
    }

    if (isComponentType(icon)) {
      const IconComponent = icon;
      return (
        <IconComponent
          size={resolvedIconSize}
          color={iconColor}
          strokeWidth={strokeWidth}
        />
      );
    }

    if (icon) {
      return icon;
    }

    return children ?? null;
  };

  return (
    <View
      className={twMerge(
        'items-center justify-center',
        is48 ? 'size-12 rounded-[16px]' : 'size-10 rounded-[12px]',
        className,
      )}
      style={[{ backgroundColor: withAlpha(iconColor, tintAlpha) }, style]}
      accessibilityElementsHidden={!isLabeled}
      importantForAccessibility={isLabeled ? 'yes' : 'no-hide-descendants'}
      aria-hidden={!isLabeled}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={isLabeled ? 'image' : undefined}
      {...props}
    >
      {renderIcon()}
    </View>
  );
}
