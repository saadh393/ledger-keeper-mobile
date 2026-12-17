/* eslint-disable react-refresh/only-export-components */
import type {
  BottomSheetBackdropProps,
  BottomSheetHandleProps,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';
import type { StyleProp, ViewStyle } from 'react-native';
import {
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetSectionList,
  BottomSheetTextInput,
  BottomSheetView,
  useBottomSheet,
  useBottomSheetModal,
  useBottomSheetTimingConfigs,
} from '@gorhom/bottom-sheet';
import { X } from 'lucide-react-native';
import * as React from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { durations, easeSmoothOut } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type BottomSheetRef = BottomSheetModal;

export type BottomSheetProps = Omit<BottomSheetModalProps, 'snapPoints'> & {
  title?: string;
  dismissible?: boolean;
  showCloseButton?: boolean;
  snapPoints?: (string | number)[];
  testID?: string;
  ref?: React.Ref<BottomSheetModal>;
  onRequestClose?: () => void;
};

function useIsReduceMotionEnabled(): boolean {
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted && enabled) {
          setReduceMotion(true);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
        }
      },
    );

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return reduceMotion;
}

export function useBottomSheetModalRef() {
  const ref = React.useRef<BottomSheetModal>(null);
  const present = React.useCallback((data?: any) => {
    ref.current?.present(data);
  }, []);
  const dismiss = React.useCallback(() => {
    ref.current?.dismiss();
  }, []);
  const close = React.useCallback(() => {
    ref.current?.close();
  }, []);
  return { ref, present, dismiss, close };
}

export const useModal = useBottomSheetModalRef;

type CustomBackdropProps = BottomSheetBackdropProps & {
  dismissible?: boolean;
  onClose: () => void;
  testID?: string;
};

/**
 * The scrim follows the sheet's own position on the UI thread: it is fully dark when the sheet is
 * open and fully gone the moment the sheet is closed. No mount/unmount fade, so it can never linger
 * after the sheet, and a busy JS thread cannot hold it on screen.
 */
function CustomBackdrop({ animatedIndex, style, dismissible = true, onClose, testID }: CustomBackdropProps) {
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [-1, 0], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View style={[style, scrimStyle]}>
      <Pressable
        testID={testID ? `${testID}-scrim` : 'bottom-sheet-scrim'}
        accessibilityRole="button"
        accessibilityLabel="Close bottom sheet"
        disabled={!dismissible}
        onPress={dismissible ? onClose : undefined}
        style={scrimStyles.scrim}
      />
    </Animated.View>
  );
}

const scrimStyles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
});

type BottomSheetHeaderProps = {
  title?: string;
  dismissible?: boolean;
  showCloseButton?: boolean;
  onClose: () => void;
  testID?: string;
};

function BottomSheetHeader({
  title,
  dismissible = true,
  showCloseButton = true,
  onClose,
  testID,
}: BottomSheetHeaderProps) {
  const themeColors = useThemeColors();
  const canShowClose = dismissible && showCloseButton;

  return (
    <View
      testID={testID ? `${testID}-handle` : 'bottom-sheet-handle'}
      className="w-full items-center"
    >
      <View
        testID={testID ? `${testID}-grabber` : 'bottom-sheet-grabber'}
        className="mt-3 mb-2 h-1 w-12 self-center rounded-full bg-border-strong"
        accessibilityRole="none"
        accessible={false}
      />
      {(title || canShowClose) && (
        <View className="min-h-[44px] w-full flex-row items-center justify-between px-4 pt-1 pb-2">
          {title
            ? (
                <>
                  {canShowClose ? <View className="size-11" /> : null}
                  <Text
                    testID={testID ? `${testID}-title` : 'bottom-sheet-title'}
                    className="flex-1 text-center text-title text-ink-900"
                  >
                    {title}
                  </Text>
                </>
              )
            : (
                <View className="flex-1" />
              )}
          {canShowClose && (
            <Pressable
              onPress={onClose}
              className="size-11 items-center justify-center rounded-full"
              accessibilityRole="button"
              accessibilityLabel="Close"
              accessibilityHint="Closes the bottom sheet"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              testID={
                testID ? `${testID}-close-button` : 'bottom-sheet-close-button'
              }
            >
              <X size={20} strokeWidth={1.75} color={themeColors['ink-500']} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/** Closing is quicker than opening and never overshoots, so a dismissed sheet gets out of the way. */
type CloseConfig = { duration: number; easing: typeof easeSmoothOut } | undefined;
const sheetClose = { duration: 200, easing: easeSmoothOut };

function useSheetImperativeRef(
  ref: React.Ref<BottomSheetModal> | undefined,
  internalRef: React.RefObject<BottomSheetModal | null>,
  { setIsOpen, closeConfig }: { setIsOpen: React.Dispatch<React.SetStateAction<boolean>>; closeConfig: CloseConfig },
) {
  React.useImperativeHandle(
    ref,
    () => {
      const current = internalRef.current;
      if (!current) {
        return {
          present: (data?: any) => {
            setIsOpen(true);
            internalRef.current?.present(data);
          },
          dismiss: () => {
            setIsOpen(false);
            internalRef.current?.dismiss(closeConfig);
          },
          close: () => {
            setIsOpen(false);
            internalRef.current?.close(closeConfig);
          },
          snapToIndex: (idx: number) => {
            internalRef.current?.snapToIndex(idx);
          },
          snapToPosition: (pos: string | number) => {
            internalRef.current?.snapToPosition(pos);
          },
          expand: () => {
            internalRef.current?.expand();
          },
          collapse: () => {
            internalRef.current?.collapse();
          },
          forceClose: () => {
            setIsOpen(false);
            internalRef.current?.forceClose();
          },
        } as unknown as BottomSheetModal;
      }

      return new Proxy(current, {
        get(target, prop, receiver) {
          if (prop === 'present') {
            return (data?: any) => {
              setIsOpen(true);
              return target.present(data);
            };
          }
          if (prop === 'dismiss') {
            return (...args: any[]) => {
              setIsOpen(false);
              return (target as any).dismiss(...(args.length ? args : [closeConfig]));
            };
          }
          if (prop === 'close') {
            return (...args: any[]) => {
              setIsOpen(false);
              return (target as any).close(...(args.length ? args : [closeConfig]));
            };
          }
          return Reflect.get(target, prop, receiver);
        },
      });
    },
    [internalRef, setIsOpen, closeConfig],
  );
}

function useSheetBackHandler(
  isOpen: boolean,
  dismissible: boolean,
  onClose: () => void,
) {
  React.useEffect(() => {
    if (!isOpen)
      return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!dismissible)
          return true;
        onClose();
        return true;
      },
    );

    return () => {
      subscription.remove();
    };
  }, [isOpen, dismissible, onClose]);
}

type SheetHandleRendererOptions = {
  handleComponent: React.FC<BottomSheetHandleProps> | null | undefined;
  title: string | undefined;
  dismissible: boolean;
  showCloseButton: boolean;
  handleClose: () => void;
  testID: string | undefined;
};

function useSheetHandleRenderer({
  handleComponent,
  title,
  dismissible,
  showCloseButton,
  handleClose,
  testID,
}: SheetHandleRendererOptions) {
  return React.useCallback(
    (handleProps: BottomSheetHandleProps) => {
      if (handleComponent !== undefined) {
        if (handleComponent === null)
          return null;
        return typeof handleComponent === 'function'
          ? handleComponent(handleProps)
          : handleComponent;
      }

      return (
        <BottomSheetHeader
          title={title}
          dismissible={dismissible}
          showCloseButton={showCloseButton}
          onClose={handleClose}
          testID={testID}
        />
      );
    },
    [handleComponent, title, dismissible, showCloseButton, handleClose, testID],
  );
}

type SheetBackdropRendererOptions = {
  backdropComponent: React.FC<BottomSheetBackdropProps> | undefined;
  dismissible: boolean;
  handleClose: () => void;
  testID: string | undefined;
};

function useSheetBackdropRenderer({
  backdropComponent,
  dismissible,
  handleClose,
  testID,
}: SheetBackdropRendererOptions) {
  return React.useCallback(
    (backdropProps: BottomSheetBackdropProps) => {
      if (backdropComponent)
        return backdropComponent(backdropProps);
      return (
        <CustomBackdrop
          {...backdropProps}
          dismissible={dismissible}
          onClose={handleClose}
          testID={testID}
        />
      );
    },
    [backdropComponent, dismissible, handleClose, testID],
  );
}

function useDismissKeyboardOnClose(onAnimate: BottomSheetModalProps['onAnimate']) {
  return React.useCallback<NonNullable<BottomSheetModalProps['onAnimate']>>(
    (...args) => {
      if (args[1] === -1)
        Keyboard.dismiss();
      onAnimate?.(...args);
    },
    [onAnimate],
  );
}

function useSheetStyles(
  customBackgroundStyle: BottomSheetModalProps['backgroundStyle'],
  style: BottomSheetModalProps['style'],
) {
  const themeColors = useThemeColors();

  const combinedBackgroundStyle = React.useMemo(() => {
    const defaultBackground: ViewStyle = {
      backgroundColor: themeColors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
    };
    return [defaultBackground, customBackgroundStyle] as StyleProp<ViewStyle>;
  }, [themeColors.surface, customBackgroundStyle]);

  const combinedStyle = React.useMemo(() => {
    const raised: ViewStyle = {
      backgroundColor: themeColors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      elevation: 12,
    };
    return [raised, style] as StyleProp<ViewStyle>;
  }, [themeColors.surface, style]);

  return { combinedBackgroundStyle, combinedStyle };
}

export function BottomSheet({
  ref,
  snapPoints,
  title,
  dismissible = true,
  showCloseButton = true,
  testID,
  onRequestClose,
  backgroundStyle: customBackgroundStyle,
  backdropComponent,
  handleComponent,
  animationConfigs: customAnimationConfigs,
  index = 0,
  enableDynamicSizing = !snapPoints,
  maxDynamicContentSize,
  style,
  onChange,
  onDismiss,
  onAnimate,
  keyboardBehavior = 'interactive',
  keyboardBlurBehavior = 'restore',
  android_keyboardInputMode = 'adjustPan',
  topInset: customTopInset,
  ...restProps
}: BottomSheetProps) {
  const internalRef = React.useRef<BottomSheetModal>(null);
  const { height: windowHeight } = useWindowDimensions();
  const insets = React.use(SafeAreaInsetsContext);
  const [isOpen, setIsOpen] = React.useState(index >= 0);

  const systemReducedMotion = useIsReduceMotionEnabled();
  const reanimatedReducedMotion = useReducedMotion();
  const shouldReduceMotion = systemReducedMotion || Boolean(reanimatedReducedMotion);

  // Open on the fast token with the smooth-out curve; close quicker (see sheetClose).
  const defaultAnimationConfigs = useBottomSheetTimingConfigs({
    duration: shouldReduceMotion ? 0 : durations.fast,
    easing: easeSmoothOut,
  });
  const closeConfig = shouldReduceMotion ? undefined : sheetClose;

  const handleClose = React.useCallback(() => {
    if (!dismissible)
      return;
    if (onRequestClose)
      return onRequestClose();
    setIsOpen(false);
    internalRef.current?.dismiss(closeConfig);
  }, [dismissible, onRequestClose, closeConfig]);

  useSheetImperativeRef(ref, internalRef, { setIsOpen, closeConfig });
  useSheetBackHandler(isOpen, dismissible, handleClose);

  const renderHandle = useSheetHandleRenderer({
    handleComponent,
    title,
    dismissible,
    showCloseButton,
    handleClose,
    testID,
  });

  const renderBackdrop = useSheetBackdropRenderer({
    backdropComponent,
    dismissible,
    handleClose,
    testID,
  });

  const { combinedBackgroundStyle, combinedStyle } = useSheetStyles(
    customBackgroundStyle,
    style,
  );

  return (
    <BottomSheetModal
      {...restProps}
      ref={internalRef}
      index={index}
      snapPoints={snapPoints}
      topInset={customTopInset ?? insets?.top ?? 0}
      enableDynamicSizing={enableDynamicSizing}
      maxDynamicContentSize={maxDynamicContentSize ?? windowHeight * 0.85}
      style={combinedStyle}
      enablePanDownToClose={dismissible}
      enableOverDrag={dismissible}
      enableHandlePanningGesture={dismissible}
      keyboardBehavior={keyboardBehavior}
      keyboardBlurBehavior={keyboardBlurBehavior}
      android_keyboardInputMode={android_keyboardInputMode}
      animationConfigs={customAnimationConfigs ?? defaultAnimationConfigs}
      backgroundStyle={combinedBackgroundStyle}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      onAnimate={useDismissKeyboardOnClose(onAnimate)}
      onChange={React.useCallback(
        (sheetIndex: number, position: number, type: any) => {
          setIsOpen(sheetIndex >= 0);
          onChange?.(sheetIndex, position, type);
        },
        [onChange],
      )}
      onDismiss={React.useCallback(() => {
        setIsOpen(false);
        onDismiss?.();
      }, [onDismiss])}
    />
  );
}

export const Modal = BottomSheet;

export {
  BottomSheetFlatList,
  BottomSheetScrollView,
  BottomSheetSectionList,
  BottomSheetTextInput,
  BottomSheetView,
  useBottomSheet,
  useBottomSheetModal,
};
