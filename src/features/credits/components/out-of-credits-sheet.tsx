import type { LucideIcon } from 'lucide-react-native';
import { Mic, ScanLine, Sparkles, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Button, Text } from '@/components/ui';
import { OutOfCreditsHero } from '@/features/credits/components/out-of-credits-hero';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { motion, riseDistance } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

const perks: { key: string; icon: LucideIcon }[] = [
  { key: 'voice', icon: Mic },
  { key: 'receipts', icon: ScanLine },
  { key: 'insights', icon: Sparkles },
];

/** The screen rises this far while it fades in, then settles. */
const screenRise = 96;
const fadeMs = 200;
/** Text beats, in reading order. Gaps shrink so the group lands as one wave, not a queue. */
const beatDelays = [90, 150, 200, 240, 270, 295];

function rise(beat: number, distance = riseDistance) {
  return () => {
    'worklet';
    const delay = beatDelays[Math.min(beat, beatDelays.length - 1)];
    return {
      initialValues: { opacity: 0, transform: [{ translateY: distance }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: fadeMs })),
        transform: [{ translateY: withDelay(delay, withSpring(0, motion.morph)) }],
      },
    };
  };
}

/** Why the paywall opened: a new note cannot start, Add more on a note that used the credits up, or the server refused. */
export type CreditGateCause = 'start' | 'note-at-cap' | 'server';

export type OutOfCreditsPaywallProps = {
  balance: number;
  /** Credits for a 10-second voice note, so the gap is concrete. */
  voiceCost: number;
  /** Seconds of voice the balance still pays for after what the current note uses. 0 when the note used it all. */
  affordableSeconds?: number;
  cause?: CreditGateCause;
  onDismiss: () => void;
};

/** Full-screen paywall shown when the balance does not cover 10 seconds of voice. */
export function OutOfCreditsPaywall({ balance, voiceCost, onDismiss }: OutOfCreditsPaywallProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const shown = useSharedValue(0);
  const isClosing = React.useRef(false);
  const paper = themeColors['paper-100'];

  React.useEffect(() => {
    shown.set(reducedMotion ? withTiming(1, { duration: fadeMs }) : withSpring(1, motion.surface));
  }, [reducedMotion, shown]);

  // All content leaves together on one spring, then the parent unmounts the modal.
  const close = React.useCallback(() => {
    if (isClosing.current)
      return;
    isClosing.current = true;
    const done = (finished?: boolean) => {
      'worklet';
      if (finished)
        runOnJS(onDismiss)();
    };
    shown.set(reducedMotion ? withTiming(0, { duration: 160 }, done) : withSpring(0, { ...motion.surfaceClose, overshootClamping: true }, done));
  }, [reducedMotion, shown, onDismiss]);

  // In-app purchase is not live yet. The button shows the path without charging anyone.
  const getCredits = () => {
    showMessage({ type: 'info', duration: 3000, message: t('credits.outOfCredits.comingSoon') });
    close();
  };

  const scrimStyle = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const screenStyle = useAnimatedStyle(() => ({
    opacity: Math.min(shown.get() * 1.6, 1),
    transform: [{ translateY: reducedMotion ? 0 : (1 - shown.get()) * screenRise }],
  }));

  // Under reduced motion the screen fade is the only movement; content is simply there.
  const enter = (beat: number, distance?: number) => (reducedMotion ? undefined : rise(beat, distance));

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]} />
      <Animated.View testID="out-of-credits-sheet" accessibilityViewIsModal className="flex-1" style={[{ backgroundColor: paper }, screenStyle]}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow items-center justify-center px-6"
          contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <OutOfCreditsHero />
          <Animated.View entering={enter(0, riseDistance * 1.5)} className="mt-2 items-center gap-2">
            <Text accessibilityRole="header" className="text-center text-headline font-semibold text-ink-900">{t('credits.outOfCredits.title')}</Text>
            <Text className="text-center text-body-l text-ink-700">{t('credits.outOfCredits.body')}</Text>
          </Animated.View>
          <Animated.View entering={enter(1)} className="mt-5 rounded-full bg-surface-container px-4 py-2">
            <Text testID="out-of-credits-balance" className="text-center text-label text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
              {t('credits.outOfCredits.balance', { count: balance, balance: formatNumber(balance, locale), cost: formatNumber(voiceCost, locale) })}
            </Text>
          </Animated.View>
          <View className="mt-8 w-full max-w-sm gap-4">
            {perks.map(({ key, icon: Icon }, index) => (
              <Animated.View key={key} entering={enter(index + 2)} className="flex-row items-center gap-4">
                <View className="size-11 items-center justify-center rounded-full" style={{ backgroundColor: withAlpha(themeColors.accent, 0.14) }}>
                  <Icon size={20} strokeWidth={1.75} color={themeColors.accent} />
                </View>
                <Text className="flex-1 text-row-title text-ink-900">{t(`credits.outOfCredits.perks.${key}`)}</Text>
              </Animated.View>
            ))}
          </View>
          <Animated.View entering={enter(perks.length + 2)} className="mt-8">
            <Text className="text-center text-meta text-ink-500">{t('credits.outOfCredits.free')}</Text>
          </Animated.View>
        </ScrollView>

        {/* Pinned actions: visible from the first frame, so nobody waits for the button. */}
        <View className="px-6 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Svg pointerEvents="none" style={styles.fade} width="100%" height={24} viewBox="0 0 100 100" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="paywall-fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={paper} stopOpacity={0} />
                <Stop offset="1" stopColor={paper} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width={100} height={100} fill="url(#paywall-fade)" />
          </Svg>
          <Button testID="out-of-credits-buy" size="lg" label={t('credits.outOfCredits.cta')} onPress={getCredits} />
          <Button testID="out-of-credits-later" variant="ghost" label={t('credits.outOfCredits.later')} onPress={close} className="mt-1" />
        </View>

        <Pressable
          testID="out-of-credits-close"
          accessibilityRole="button"
          accessibilityLabel={t('credits.outOfCredits.close')}
          hitSlop={4}
          onPress={close}
          className="absolute left-4 size-11 items-center justify-center rounded-full bg-surface-container active:opacity-70"
          style={{ top: insets.top + 8 }}
        >
          <X size={20} strokeWidth={1.75} color={themeColors['ink-900']} />
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

/** Old name, kept so existing callers keep working. */
export const OutOfCreditsSheet = OutOfCreditsPaywall;
export type OutOfCreditsSheetProps = OutOfCreditsPaywallProps;

const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(0,0,0,0.5)' },
  fade: { position: 'absolute', left: 0, right: 0, top: -24 },
});
