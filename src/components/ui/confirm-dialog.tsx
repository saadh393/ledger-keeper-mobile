import * as React from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated, { Easing, FadeIn, useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useConfirmDialogStore } from '@/components/ui/use-confirm-dialog-store';

const enterMs = 180;
const easeOut = Easing.bezier(0.2, 0, 0, 1);

export function ConfirmDialog() {
  const dialog = useConfirmDialogStore(state => state.dialog);
  const close = useConfirmDialogStore(state => state.close);
  const reducedMotion = useReducedMotion();

  if (!dialog)
    return null;

  const confirm = () => {
    close();
    dialog.onConfirm();
  };

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={close}>
      <Animated.View entering={reducedMotion ? undefined : FadeIn.duration(enterMs)} className="flex-1 items-center justify-center bg-black/50 px-8">
        <Pressable testID="confirm-dialog-backdrop" accessibilityRole="button" accessibilityLabel={dialog.cancelLabel} onPress={close} className="absolute inset-0" />
        <Animated.View
          testID="confirm-dialog"
          accessibilityViewIsModal
          entering={reducedMotion ? undefined : ZoomIn.duration(enterMs).easing(easeOut).withInitialValues({ transform: [{ scale: 0.94 }] })}
          className="w-full max-w-[360px] rounded-[28px] bg-surface px-6 pt-6 pb-4"
        >
          <Text accessibilityRole="header" className="text-title text-ink-900">{dialog.title}</Text>
          <Text className="mt-3 text-body text-ink-700">{dialog.message}</Text>
          <View className="mt-6 flex-row justify-end gap-2">
            <Button testID="confirm-dialog-cancel" variant="text" size="sm" fullWidth={false} label={dialog.cancelLabel} onPress={close} />
            <Button testID="confirm-dialog-confirm" variant={dialog.destructive ? 'destructive' : 'text'} size="sm" fullWidth={false} label={dialog.confirmLabel} onPress={confirm} />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
