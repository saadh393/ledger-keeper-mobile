import type { LucideIcon } from 'lucide-react-native';
import type { EntryExitAnimationFunction } from 'react-native-reanimated';
import type { Language } from '@/lib/i18n/resources';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { Minus, Plus } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput as NativeTextInput, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { SheetTextInput } from '@/components/ui/sheet-text-input';
import { parseCount } from '@/features/installments/schemas/installment-form-schema';
import { formatNumber } from '@/lib/format/number';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentCounterProps = {
  /** null = not set yet. Shown as a muted dash. */
  value: number | null;
  min: number;
  max: number;
  /** Minus at `min` goes back to null (not set). */
  allowEmpty?: boolean;
  onChange: (value: number | null) => void;
  label: string;
  locale: Language;
  testID: string;
  disabled?: boolean;
};

type Direction = 1 | -1;

const HOLD_DELAY_MS = 350;
const FAST_STEP = 5;
const SLIDE_PX = 14;
const slideTiming = { duration: 180, easing: standardEasing };
const pressSpring = { damping: 12, stiffness: 420, mass: 0.6 };

function getRepeatDelay(count: number) {
  return count < 4 ? 160 : count < 12 ? 80 : 40;
}

// After a long hold, jump in round steps of 5 (12 → 15 → 20) so 1..600 stays reachable.
function getNext(current: number, direction: Direction, count: number) {
  if (count < 24)
    return current + direction;
  return direction > 0
    ? Math.floor(current / FAST_STEP) * FAST_STEP + FAST_STEP
    : Math.ceil(current / FAST_STEP) * FAST_STEP - FAST_STEP;
}

// The new number slides in from the side it is moving towards; the old one slides out the other way.
function slideIn(from: number): EntryExitAnimationFunction {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: from }] },
      animations: { opacity: withTiming(1, slideTiming), transform: [{ translateY: withTiming(0, slideTiming) }] },
    };
  };
}

function slideOut(to: number): EntryExitAnimationFunction {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
      animations: { opacity: withTiming(0, slideTiming), transform: [{ translateY: withTiming(to, slideTiming) }] },
    };
  };
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type CounterButtonProps = {
  icon: LucideIcon;
  label: string;
  testID: string;
  disabled: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onPressOut: () => void;
};

function CounterButton({ icon: Icon, label, testID, disabled, onPress, onLongPress, onPressOut }: CounterButtonProps) {
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <AnimatedPressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={4}
      delayLongPress={HOLD_DELAY_MS}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        if (!reducedMotion)
          scale.set(withTiming(0.86, { duration: 80, easing: standardEasing }));
      }}
      onPressOut={() => {
        scale.set(reducedMotion ? 1 : withSpring(1, pressSpring));
        onPressOut();
      }}
      style={style}
      className={`size-10 items-center justify-center rounded-full bg-paper-200 active:bg-selected ${disabled ? 'opacity-40' : ''}`}
    >
      <Icon size={18} strokeWidth={2} color={themeColors['ink-900']} />
    </AnimatedPressable>
  );
}

type CounterInputProps = {
  testID: string;
  label: string;
  value: number | null;
  max: number;
  onCommit: (text: string) => void;
};

function CounterInput({ testID, label, value, max, onCommit }: CounterInputProps) {
  // Inside a bottom sheet the sheet's own input keeps the field above the keyboard.
  const SheetAwareInput = (useBottomSheetInternal(true) ? SheetTextInput : NativeTextInput) as typeof NativeTextInput;
  const draft = React.useRef(value === null ? '' : String(value));
  const done = React.useRef(false);
  // Done and blur both fire; commit once.
  const commit = () => {
    if (done.current)
      return;
    done.current = true;
    onCommit(draft.current);
  };

  return (
    <View className="h-11 w-16 items-center justify-center">
      <SheetAwareInput
        testID={testID}
        accessibilityLabel={label}
        defaultValue={draft.current}
        keyboardType="number-pad"
        returnKeyType="done"
        maxLength={String(max).length}
        autoFocus
        selectTextOnFocus
        onChangeText={(text: string) => {
          draft.current = text;
        }}
        onSubmitEditing={commit}
        onBlur={commit}
        className="h-10 w-16 rounded-[12px] border border-accent bg-surface-container px-1 text-center text-title font-semibold text-ink-900"
        style={{ fontVariant: ['tabular-nums'], paddingVertical: 0 }}
      />
    </View>
  );
}

type CounterValueProps = {
  testID: string;
  label: string;
  text: string;
  empty: boolean;
  direction: Direction;
  animate: boolean;
  disabled: boolean;
  onPress: () => void;
};

function CounterValue({ testID, label, text, empty, direction, animate, disabled, onPress }: CounterValueProps) {
  const { t } = useTranslation();
  return (
    <Pressable
      testID={`${testID}-edit`}
      accessibilityRole="button"
      accessibilityHint={t('installments.form.typeNumber')}
      disabled={disabled}
      onPress={onPress}
      className="h-11 min-w-14 items-center justify-center overflow-hidden rounded-[12px] px-1 active:bg-paper-200"
    >
      <Animated.View
        key={text}
        entering={animate ? slideIn(direction * SLIDE_PX) : undefined}
        exiting={animate ? slideOut(-direction * SLIDE_PX) : undefined}
      >
        <Text
          testID={`${testID}-value`}
          accessibilityLabel={`${label}, ${empty ? t('installments.form.notSet') : text}`}
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          className={`text-title font-semibold ${empty ? 'text-ink-500' : 'text-ink-900'}`}
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {text}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function InstallmentCounter({ value, min, max, allowEmpty = false, onChange, label, locale, testID, disabled = false }: InstallmentCounterProps) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const current = React.useRef(value);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const [direction, setDirection] = React.useState<Direction>(1);
  // Fast repeats skip the slide so ghosts of old numbers never pile up.
  const [fast, setFast] = React.useState(false);

  React.useEffect(() => {
    current.current = value;
  }, [value]);

  const stop = React.useCallback(() => {
    clearTimeout(timer.current);
    setFast(false);
  }, []);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const step = (dir: Direction, count = 0) => {
    const from = current.current;
    let next: number | null;
    if (from === null)
      next = dir > 0 ? min : null;
    else if (dir < 0 && from <= min)
      next = allowEmpty ? null : min;
    else
      next = Math.min(max, Math.max(min, getNext(from, dir, count)));
    if (next === from)
      return false;
    current.current = next;
    setDirection(dir);
    onChange(next);
    return next !== null;
  };

  const repeat = (dir: Direction, count = 0) => {
    if (count === 4)
      setFast(true);
    if (step(dir, count))
      timer.current = setTimeout(() => repeat(dir, count + 1), getRepeatDelay(count));
  };

  // Tap the number to type it. Commit on Done or blur; clamp to the allowed range.
  const [editing, setEditing] = React.useState(false);
  const commit = (typedText: string) => {
    setEditing(false);
    const typed = parseCount(typedText);
    const next = Number.isInteger(typed)
      ? Math.min(max, Math.max(min, typed))
      : typedText.trim() || !allowEmpty ? (value ?? min) : null;
    if (next !== value) {
      setDirection(next !== null && (value === null || next > value) ? 1 : -1);
      current.current = next;
      onChange(next);
    }
  };

  const canDecrease = value !== null && (allowEmpty || value > min);
  const canIncrease = value === null || value < max;
  const animate = !reducedMotion && !fast;
  const text = value === null ? '—' : formatNumber(value, locale);

  return (
    <View testID={testID} className="flex-row items-center gap-1">
      <CounterButton
        icon={Minus}
        label={t('installments.form.decrease')}
        testID={`${testID}-decrease`}
        disabled={disabled || !canDecrease}
        onPress={() => step(-1)}
        onLongPress={() => repeat(-1)}
        onPressOut={stop}
      />
      {editing
        ? <CounterInput testID={`${testID}-input`} label={label} value={value} max={max} onCommit={commit} />
        : <CounterValue testID={testID} label={label} text={text} empty={value === null} direction={direction} animate={animate} disabled={disabled} onPress={() => setEditing(true)} />}
      <CounterButton
        icon={Plus}
        label={t('installments.form.increase')}
        testID={`${testID}-increase`}
        disabled={disabled || !canIncrease}
        onPress={() => step(1)}
        onLongPress={() => repeat(1)}
        onPressOut={stop}
      />
    </View>
  );
}
