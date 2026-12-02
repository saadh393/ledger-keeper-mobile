import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewProps } from 'react-native';
import * as React from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardEvents } from 'react-native-keyboard-controller';
import { getRevealDelta } from '@/components/ui/get-reveal-delta';
import { KeyboardFormContext } from '@/components/ui/keyboard-form-context';

type Frame = { top: number; bottom: number };

function measure(node: View | TextInput): Promise<Frame> {
  return new Promise(resolve => node.measureInWindow((...[, y, , height]) => resolve({ top: y, bottom: y + height })));
}

const margin = 16;

export function KeyboardFormScrollView({ children, ...props }: ScrollViewProps) {
  const scrollRef = React.useRef<ScrollView>(null);
  const viewportRef = React.useRef<View>(null);
  const actionRef = React.useRef<View>(null);
  const scrollY = React.useRef(0);

  const reveal = React.useCallback(async () => {
    const focused = TextInput.State.currentlyFocusedInput() as TextInput | null;
    if (!focused || !viewportRef.current || !actionRef.current)
      return;
    const [viewport, field, action] = await Promise.all([measure(viewportRef.current), measure(focused), measure(actionRef.current)]);
    const delta = getRevealDelta({ viewportTop: viewport.top, viewportBottom: viewport.bottom, inputTop: field.top, inputBottom: field.bottom, actionBottom: action.bottom, margin });
    if (delta !== 0)
      scrollRef.current?.scrollTo({ y: Math.max(0, scrollY.current + delta), animated: true });
  }, []);

  React.useEffect(() => {
    const subscription = KeyboardEvents.addListener('keyboardDidShow', () => void reveal());
    return () => subscription.remove();
  }, [reveal]);

  const form = React.useMemo(() => ({ actionRef, reveal: () => void reveal() }), [reveal]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
    props.onScroll?.(event);
  };

  return (
    <KeyboardFormContext value={form}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View ref={viewportRef} collapsable={false} style={{ flex: 1 }}>
          <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" scrollEventThrottle={16} {...props} onScroll={onScroll}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </KeyboardFormContext>
  );
}
