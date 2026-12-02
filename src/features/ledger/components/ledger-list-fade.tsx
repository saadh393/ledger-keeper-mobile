import * as React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export function LedgerListFade() {
  const themeColors = useThemeColors();
  const color = themeColors['paper-100'];

  return (
    <View pointerEvents="none" className="absolute inset-x-0 bottom-0 h-12">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="ledger-list-fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0} />
            <Stop offset="0.35" stopColor={color} stopOpacity={0.35} />
            <Stop offset="0.7" stopColor={color} stopOpacity={0.8} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#ledger-list-fade)" />
      </Svg>
    </View>
  );
}
