import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import * as React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type SheetFooterProps = BottomSheetFooterProps & {
  children: React.ReactNode;
};

export function SheetFooter({ animatedFooterPosition, children }: SheetFooterProps) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetFooter animatedFooterPosition={animatedFooterPosition}>
      <View className="border-t border-border bg-surface px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
        {children}
      </View>
    </BottomSheetFooter>
  );
}
