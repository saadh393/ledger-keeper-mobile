import * as React from 'react';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KeyboardAwareSheetScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';
import { FLOATING_FOOTER_HEIGHT } from '@/components/ui/sheet-footer';

// Gap between the focused field and the floating button above the keyboard.
const FIELD_GAP = 12;
// Gorhom adds the footer height to this paddingBottom (enableFooterMarginAdjustment).
const contentStyle = { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 };

/**
 * The sheet (keyboardBehavior "interactive") already shrinks its content to end
 * at the keyboard top. KeyboardAwareScrollView still appends a keyboard-height
 * spacer, and the footer margin still counts the navigation-bar inset that the
 * keyboard now covers. Both leave dead space at the end of the form while the
 * keyboard is open, so this negative margin cancels them frame by frame.
 */
function KeyboardSpacerOffset() {
  const insets = useSafeAreaInsets();
  const { height, progress } = useReanimatedKeyboardAnimation();
  const style = useAnimatedStyle(() => ({ marginBottom: Math.min(0, height.get()) - progress.get() * insets.bottom }));
  return <Animated.View style={style} />;
}

export type SheetFormScrollViewHandle = { revealEnd: () => void };

/**
 * Scroll view for a form in a bottom sheet with the floating footer
 * (SheetFooter variant "floating"): the focused field and the button sit 12dp
 * apart above the keyboard, with no dead space. `revealEnd` scrolls a panel
 * that just opened at the end of the form fully into view.
 */
export function SheetFormScrollView({ children, ref }: { children: React.ReactNode; ref?: React.Ref<SheetFormScrollViewHandle> }) {
  const scrollRef = React.useRef<{ scrollToEnd: (options?: { animated?: boolean }) => void }>(null);
  React.useImperativeHandle(ref, () => ({
    // Wait for the panel's enter animation to lay out before scrolling.
    revealEnd: () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 220),
  }), []);

  return (
    <KeyboardAwareSheetScrollView
      ref={scrollRef as never}
      className="flex-1"
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      bottomOffset={FLOATING_FOOTER_HEIGHT + FIELD_GAP}
      enableFooterMarginAdjustment
    >
      {children}
      <KeyboardSpacerOffset />
    </KeyboardAwareSheetScrollView>
  );
}
