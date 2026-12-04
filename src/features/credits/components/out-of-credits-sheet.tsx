import type { LucideIcon } from 'lucide-react-native';
import { Mic, ScanLine, Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, BottomSheetView, Button, Text, useBottomSheetModalRef } from '@/components/ui';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { motion, riseDistance, staggerMs } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const perks: { key: string; icon: LucideIcon }[] = [
  { key: 'voice', icon: Mic },
  { key: 'receipts', icon: ScanLine },
  { key: 'insights', icon: Sparkles },
];

const heroSize = 88;
const pingMs = 2200;

function riseAfter(index: number) {
  return () => {
    'worklet';
    const delay = 160 + index * staggerMs;
    return {
      initialValues: { opacity: 0, transform: [{ translateY: riseDistance }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: 220 })),
        transform: [{ translateY: withDelay(delay, withSpring(0, motion.morph)) }],
      },
    };
  };
}

function heroEntering() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.6 }] },
    animations: { opacity: withTiming(1, { duration: 200 }), transform: [{ scale: withSpring(1, motion.morph) }] },
  };
}

/** Mic in a soft disc, with two rings that keep calling out: the feature is right there, waiting. */
function Hero() {
  const themeColors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const ping = useSharedValue(0);

  React.useEffect(() => {
    if (!reducedMotion)
      ping.set(withRepeat(withTiming(1, { duration: pingMs, easing: Easing.out(Easing.quad) }), -1, false));
  }, [reducedMotion, ping]);

  const ring = (offset: number) => () => {
    'worklet';
    const value = (ping.get() + offset) % 1;
    return { opacity: (1 - value) * 0.35, transform: [{ scale: 1 + value * 0.7 }] };
  };
  const innerRing = useAnimatedStyle(ring(0));
  const outerRing = useAnimatedStyle(ring(0.5));
  const disc = { position: 'absolute', width: heroSize, height: heroSize, borderRadius: heroSize / 2, backgroundColor: themeColors.accent } as const;

  return (
    <Animated.View entering={reducedMotion ? undefined : heroEntering} className="items-center justify-center" style={{ width: heroSize * 1.8, height: heroSize * 1.5 }}>
      {reducedMotion ? null : <Animated.View style={[disc, innerRing]} />}
      {reducedMotion ? null : <Animated.View style={[disc, outerRing]} />}
      <View style={[disc, { position: 'relative' }]} className="items-center justify-center">
        <Mic size={36} strokeWidth={1.75} color={themeColors['on-accent']} />
      </View>
    </Animated.View>
  );
}

export type OutOfCreditsSheetProps = {
  balance: number;
  /** Rough cost of one short voice note, so the gap is concrete. */
  voiceCost: number;
  onDismiss: () => void;
};

export function OutOfCreditsSheet({ balance, voiceCost, onDismiss }: OutOfCreditsSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const modal = useBottomSheetModalRef();

  React.useEffect(() => {
    modal.present();
  }, [modal]);

  // In-app purchase is not live yet. The button shows the path without charging anyone.
  const getCredits = () => {
    showMessage({ type: 'info', duration: 3000, message: t('credits.outOfCredits.comingSoon') });
    modal.dismiss();
  };

  return (
    <BottomSheet ref={modal.ref} onDismiss={onDismiss} testID="out-of-credits-sheet">
      <BottomSheetView className="items-center px-6" style={{ paddingBottom: insets.bottom + 16 }}>
        <Hero />
        <Animated.View entering={riseAfter(0)} className="items-center gap-2">
          <Text className="text-center text-title text-ink-900">{t('credits.outOfCredits.title')}</Text>
          <Text className="text-center text-body text-ink-500">{t('credits.outOfCredits.body')}</Text>
        </Animated.View>
        <Animated.View entering={riseAfter(1)} className="mt-4 flex-row items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5">
          <Text testID="out-of-credits-balance" className="text-label text-ink-700">
            {t('credits.outOfCredits.balance', { balance: formatNumber(balance, locale), cost: formatNumber(voiceCost, locale) })}
          </Text>
        </Animated.View>
        <View className="mt-6 w-full gap-4">
          {perks.map(({ key, icon: Icon }, index) => (
            <Animated.View key={key} entering={riseAfter(index + 2)} className="flex-row items-center gap-3">
              <View className="size-9 items-center justify-center rounded-full bg-surface-container">
                <Icon size={18} strokeWidth={1.75} color={themeColors.accent} />
              </View>
              <Text className="flex-1 text-row-title text-ink-900">{t(`credits.outOfCredits.perks.${key}`)}</Text>
            </Animated.View>
          ))}
        </View>
        <Animated.View entering={riseAfter(perks.length + 2)} className="mt-8 w-full gap-1">
          <Button testID="out-of-credits-buy" label={t('credits.outOfCredits.cta')} onPress={getCredits} />
          <Button testID="out-of-credits-later" variant="ghost" label={t('credits.outOfCredits.later')} onPress={modal.dismiss} />
        </Animated.View>
      </BottomSheetView>
    </BottomSheet>
  );
}
