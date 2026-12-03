/* eslint-disable react-refresh/only-export-components */
import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type SheetFooterProps = BottomSheetFooterProps & {
  children: React.ReactNode;
  /**
   * `bar` (default): solid surface band with a top divider.
   * `floating`: no band or divider. Content fades out softly behind the button
   * (same idea as the ledger list fade). The button keeps a 12dp gap above the
   * navigation bar, and the same 12dp gap above the keyboard when it is open.
   */
  variant?: 'bar' | 'floating';
};

const FLOATING_GAP = 12;
const BUTTON_HEIGHT = 44;

/** Height the floating footer covers above the keyboard / navigation bar. */
export const FLOATING_FOOTER_HEIGHT = FLOATING_GAP + BUTTON_HEIGHT + FLOATING_GAP;

function FloatingFooterContent({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const color = useThemeColors().surface;
  const { progress } = useReanimatedKeyboardAnimation();
  // Gorhom pins the footer to the keyboard top, but the keyboard height already
  // includes the navigation bar. Slide the nav-bar padding away as the keyboard
  // opens so the gap stays 12dp instead of 12dp + inset.
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: progress.get() * insets.bottom }] }));
  return (
    <Animated.View className="px-4" style={[{ paddingTop: FLOATING_GAP, paddingBottom: insets.bottom + FLOATING_GAP }, style]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="sheet-footer-fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0} />
              <Stop offset="0.25" stopColor={color} stopOpacity={0.85} />
              <Stop offset="0.45" stopColor={color} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#sheet-footer-fade)" />
        </Svg>
      </View>
      {children}
    </Animated.View>
  );
}

export function SheetFooter({ animatedFooterPosition, children, variant = 'bar' }: SheetFooterProps) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetFooter animatedFooterPosition={animatedFooterPosition}>
      {variant === 'floating'
        ? <FloatingFooterContent>{children}</FloatingFooterContent>
        : (
            <View className="border-t border-border bg-surface px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
              {children}
            </View>
          )}
    </BottomSheetFooter>
  );
}
