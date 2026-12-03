import type { TextProps, TextStyle } from 'react-native';
import type { TxKeyPath } from '@/lib/i18n';
import { isLoaded } from 'expo-font';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Text as NNText, StyleSheet } from 'react-native';
import { useResolveClassNames } from 'uniwind';

import { fontFamily } from '@/lib/theme/font-family';
import { twMerge } from '@/lib/tw-merge';

// Headers and big numbers stop growing at 1.3× so layouts hold. Body, row and meta text always scale.
const CAPPED_TEXT = /(?:^|\s)text-(?:display|headline|title|stat|hero|caption)(?:\s|$)/;
const CAPPED_SCALE = 1.3;

type Props = {
  className?: string;
  tx?: TxKeyPath;
} & TextProps;

export function Text({
  className = '',
  style,
  tx,
  children,
  ...props
}: Props) {
  const { t, i18n } = useTranslation();
  const classes = twMerge('text-body text-ink-900', className);
  const classStyle = useResolveClassNames(classes);
  const textStyle = StyleSheet.flatten([classStyle, style]) as TextStyle;
  const family = fontFamily(textStyle.fontWeight, i18n.language);
  const { fontWeight, ...rest } = textStyle;

  return (
    <NNText
      className={className}
      style={isLoaded(family) ? { ...rest, fontFamily: family } : textStyle}
      maxFontSizeMultiplier={CAPPED_TEXT.test(classes) ? CAPPED_SCALE : undefined}
      {...props}
    >
      {tx ? t(tx) : children}
    </NNText>
  );
}
