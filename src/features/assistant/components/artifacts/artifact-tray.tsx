import type { LucideIcon } from 'lucide-react-native';
import type { TextInput, TextInputProps, ViewStyle } from 'react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { Button, Input, Text } from '@/components/ui';
import { enterFrom, pageExit, sentenceMotion, useShake } from '@/features/assistant/components/artifacts/artifact-motion';
import { MorphHeight } from '@/features/assistant/components/artifacts/morph-height';
import { fontFamily } from '@/lib/theme/font-family';
import { motion } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ArtifactTrayProps<K extends string> = {
  /** The open editor, or null when the tray is closed. */
  active: K | null;
  /** Slot order: the page comes from the right when moving forward. */
  order: readonly K[];
  /** Goes up to shake the open page (invalid Next / Send). */
  shake?: number;
  /** Dims the page and stops touches (sending, AI replies off). */
  locked?: boolean;
  /** Line under the page (AI replies off). */
  below?: React.ReactNode;
  children: React.ReactNode;
  testID: string;
};

const colorTransition = {
  transitionProperty: ['backgroundColor', 'borderColor'],
  transitionDuration: `${sentenceMotion.colorMs}ms`,
  transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
} as ViewStyle;

/**
 * One editor at a time under the sentence. The height springs on
 * `motion.morph`; a new page slides 24 dp in the slot direction (or drops 6 dp
 * when the tray opens) while the old page fades out in 120 ms.
 */
export function ArtifactTray<K extends string>({ active, order, shake = 0, locked = false, below, children, testID }: ArtifactTrayProps<K>) {
  const reducedMotion = useReducedMotion();
  const shakeStyle = useShake(shake);
  const [previous, setPrevious] = React.useState(active);
  const [step, setStep] = React.useState(0);
  if (previous !== active) {
    setPrevious(active);
    setStep(previous && active ? (order.indexOf(active) > order.indexOf(previous) ? 1 : -1) : 0);
  }
  const entering = React.useMemo(
    () => (reducedMotion ? undefined : enterFrom({ dx: step * sentenceMotion.pageShift, dy: step ? 0 : -sentenceMotion.pageDrop })),
    [reducedMotion, step],
  );

  return (
    <MorphHeight>
      {active
        ? (
            <Animated.View key={active} entering={entering} exiting={reducedMotion ? undefined : pageExit} className="pb-3">
              <Animated.View
                testID={testID}
                style={shakeStyle}
                pointerEvents={locked ? 'none' : 'auto'}
                className={`rounded-2xl bg-paper-100 p-3 ${locked ? 'opacity-50' : ''}`}
              >
                {children}
              </Animated.View>
              {below}
            </Animated.View>
          )
        : null}
    </MorphHeight>
  );
}

export function TrayCaption({ text }: { text: string }) {
  return <Text className="mb-2.5 text-meta font-semibold tracking-[0.24px] text-ink-500 uppercase">{text}</Text>;
}

/** Scale on press (0.97 tiles, 0.98 rows) on the press spring. */
function usePressScale(to: number) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const press = (down: boolean) => {
    if (!reducedMotion)
      scale.set(withSpring(down ? to : 1, motion.press));
  };
  return { style, onPressIn: () => press(true), onPressOut: () => press(false) };
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type OptionTileProps = {
  label: string;
  sub?: string;
  icon?: LucideIcon;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID: string;
};

/** Big choice in a 2-column grid: direction, kind, toggle answers. Without an icon it is a centered 48 dp button. */
export function OptionTile({ label, sub, icon: Icon, selected, disabled, onPress, testID }: OptionTileProps) {
  const colors = useThemeColors();
  const pressScale = usePressScale(0.97);
  return (
    <AnimatedPressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={sub ? `${label}, ${sub}` : label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={pressScale.onPressIn}
      onPressOut={pressScale.onPressOut}
      className={`min-w-0 flex-1 basis-[40%] rounded-[14px] ${Icon ? 'items-start gap-1.5 p-3' : 'min-h-12 items-center justify-center px-3'}`}
      style={[pressScale.style, colorTransition, { borderWidth: 1.5, backgroundColor: colors[selected ? 'selected' : 'paper-200'], borderColor: selected ? colors.accent : 'transparent' }]}
    >
      {Icon
        ? (
            <View className="size-7 items-center justify-center rounded-full" style={{ backgroundColor: colors[selected ? 'accent' : 'paper-100'] }}>
              <Icon size={16} strokeWidth={2} color={colors[selected ? 'on-accent' : 'ink-700']} />
            </View>
          )
        : null}
      <Text className={`text-row-title font-semibold text-ink-900 ${Icon ? '' : 'text-center'}`}>{label}</Text>
      {sub ? <Text className="text-meta text-ink-500">{sub}</Text> : null}
    </AnimatedPressable>
  );
}

export function OptionGrid({ children }: { children: React.ReactNode }) {
  return <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">{children}</View>;
}

export type RadioRowProps = {
  label: string;
  sub?: string;
  /** Initial avatar (loan rows). */
  avatar?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID: string;
};

/** Radio list row: loans (with avatar and sub) and select answers. The dot scales in on the indicator spring. */
export function RadioRow({ label, sub, avatar, selected, disabled, onPress, testID }: RadioRowProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const pressScale = usePressScale(0.98);
  const dot = useSharedValue(selected ? 1 : 0);
  React.useEffect(() => {
    dot.set(reducedMotion ? Number(selected) : withSpring(Number(selected), motion.indicator));
  }, [selected, reducedMotion, dot]);
  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: dot.get() }] }));

  return (
    <AnimatedPressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={sub ? `${label}, ${sub}` : label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={pressScale.onPressIn}
      onPressOut={pressScale.onPressOut}
      className={`flex-row items-center gap-3 rounded-[14px] px-3 ${avatar ? 'min-h-[52px] py-2' : 'min-h-12'}`}
      style={[pressScale.style, colorTransition, { borderWidth: 1.5, backgroundColor: colors[selected ? 'selected' : 'paper-200'], borderColor: selected ? colors.accent : 'transparent' }]}
    >
      {avatar
        ? (
            <View className="size-8 items-center justify-center rounded-full bg-paper-100">
              <Text className="text-label font-bold text-ink-700">{avatar}</Text>
            </View>
          )
        : null}
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className={`text-row-title ${avatar ? 'font-semibold text-ink-900' : selected ? 'text-on-selected' : 'text-ink-900'}`}>{label}</Text>
        {sub ? <Text className="text-meta text-ink-500 tabular-nums">{sub}</Text> : null}
      </View>
      <View className="size-5 items-center justify-center rounded-full border-2" style={{ borderColor: colors[selected ? 'accent' : 'border-strong'] }}>
        <Animated.View className="size-2.5 rounded-full bg-accent" style={dotStyle} />
      </View>
    </AnimatedPressable>
  );
}

export type TonalButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  pending?: boolean;
  testID: string;
  /** Send buttons keep 64 dp so the spinner does not shrink them. */
  wide?: boolean;
};

export function TonalButton({ label, onPress, disabled, pending, testID, wide }: TonalButtonProps) {
  const colors = useThemeColors();
  return (
    <Button
      testID={testID}
      size="sm"
      fullWidth={false}
      variant="secondary"
      disabled={disabled || pending}
      onPress={onPress}
      accessibilityLabel={label}
      className={`bg-selected ${wide ? 'min-w-16' : ''}`}
    >
      {pending
        ? <ActivityIndicator size="small" color={colors['on-selected']} style={{ transform: [{ scale: 0.7 }] }} />
        : <Text className="text-label font-semibold text-on-selected">{label}</Text>}
    </Button>
  );
}

export type TrayAmountRowProps = {
  symbol: string;
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  action: React.ReactNode;
  autoFocus?: boolean;
  editable?: boolean;
  accessibilityLabel: string;
  testID: string;
};

/** Currency symbol, big borderless decimal input, action button. Focuses 120 ms after the tray opens. */
export function TrayAmountRow({ symbol, value, onChangeText, onSubmit, placeholder, action, autoFocus = true, editable = true, accessibilityLabel, testID }: TrayAmountRowProps) {
  const { i18n } = useTranslation();
  const colors = useThemeColors();
  const ref = useTrayFocus(autoFocus && editable);
  return (
    <View className="flex-row items-center gap-2">
      <Text className="text-headline/8 font-semibold text-ink-500">{symbol.trim()}</Text>
      <Input
        ref={ref}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior="submit"
        returnKeyType="next"
        keyboardType="decimal-pad"
        placeholder={placeholder}
        placeholderTextColor={`${colors['ink-500']}99`}
        editable={editable}
        accessibilityLabel={accessibilityLabel}
        containerClassName="mb-0 min-w-0 flex-1"
        className="min-h-10 border-0 bg-transparent px-0 py-1 text-headline/8 text-ink-900 tabular-nums"
        style={{ fontFamily: fontFamily('600', i18n.language), fontVariant: ['tabular-nums'] }}
      />
      {action}
    </View>
  );
}

export type TrayTextRowProps = Pick<TextInputProps, 'placeholder' | 'maxLength' | 'multiline' | 'returnKeyType'> & {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit?: () => void;
  action?: React.ReactNode;
  autoFocus?: boolean;
  editable?: boolean;
  accessibilityLabel: string;
  testID: string;
};

export function TrayTextRow({ value, onChangeText, onSubmit, action, autoFocus = true, editable = true, multiline, accessibilityLabel, testID, ...inputProps }: TrayTextRowProps) {
  const ref = useTrayFocus(autoFocus && editable);
  return (
    <View className="flex-row items-center gap-2">
      <Input
        ref={ref}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior={multiline ? undefined : 'submit'}
        multiline={multiline}
        numberOfLines={multiline ? 2 : undefined}
        editable={editable}
        accessibilityLabel={accessibilityLabel}
        containerClassName="mb-0 min-w-0 flex-1"
        className={`bg-paper-100 ${multiline ? 'min-h-[68px]' : ''}`}
        {...inputProps}
      />
      {action}
    </View>
  );
}

/** Focus a tray input after the tray starts to open (120 ms), so the keyboard does not fight the spring. */
function useTrayFocus(enabled: boolean) {
  const ref = React.useRef<TextInput>(null);
  React.useEffect(() => {
    if (!enabled)
      return;
    const timer = setTimeout(() => ref.current?.focus(), sentenceMotion.focusMs);
    return () => clearTimeout(timer);
  }, [enabled]);
  return ref;
}

export type TrayChipProps = {
  label: string;
  /** Small grey text after the label ("৳3,000 open"). */
  secondary?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID: string;
};

/** Suggestion chip inside the tray: paper-100 with a border, selected = selected fill. 32 dp, hit slop to 48. */
export function TrayChip({ label, secondary, selected = false, disabled, onPress, testID }: TrayChipProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={secondary ? `${label}, ${secondary}` : label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      onPress={onPress}
      className={`min-h-8 flex-row items-center gap-1.5 rounded-full border px-3 active:opacity-80 ${selected ? 'border-transparent bg-selected' : 'border-border bg-paper-100'} ${disabled ? 'opacity-50' : ''}`}
    >
      <Text className={`text-label tabular-nums ${selected ? 'text-on-selected' : 'text-ink-900'}`}>{label}</Text>
      {secondary ? <Text className="text-meta text-ink-500 tabular-nums">{secondary}</Text> : null}
    </Pressable>
  );
}

export function TrayChipRow({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return <View testID={testID} className="mt-2.5 flex-row flex-wrap gap-2">{children}</View>;
}
