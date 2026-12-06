import type { LayoutChangeEvent } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Env from '@env';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';
import { Logo } from '@/components/ui/logo';
import { GoogleAuthErrorMessage, useGoogleSignIn } from '@/features/auth/components/google-sign-in-button';
import { useAuthSessionNotice } from '@/features/auth/use-auth-store';
import { DraftPicture } from '@/features/onboarding/components/draft-picture';
import { NextButton } from '@/features/onboarding/components/next-button';
import { PageDots } from '@/features/onboarding/components/page-dots';
import { SafePicture } from '@/features/onboarding/components/safe-picture';
import { SayItPicture } from '@/features/onboarding/components/say-it-picture';
import { SwapText } from '@/features/onboarding/components/swap-text';
import { useOnboardingPager } from '@/features/onboarding/hooks/use-onboarding-pager';
import { hasSeenOnboarding, markOnboardingSeen } from '@/features/onboarding/onboarding-seen';
import { getPageTones, SAY_IT_COLORS, STATUS_BAR_STYLE } from '@/features/onboarding/onboarding-tones';
import { fontFamily } from '@/lib/theme/font-family';
import { motion } from '@/lib/theme/motion';

const COUNT = 3;
const LAST = COUNT - 1;
const FADE = { duration: 160 };
const PAGES = [
  { title: 'onboarding.sayItTitle', sub: 'onboarding.sayItSub' },
  { title: 'onboarding.draftTitle', sub: 'onboarding.draftSub' },
  { title: 'onboarding.safeTitle', sub: 'onboarding.safeSub' },
] as const;

/** First appearance: rise 10 dp + fade, 80 ms then 45 ms apart. */
function riseIn(order: number) {
  const delay = 80 + order * 45;
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: 10 }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: 240 })),
        transform: [{ translateY: withDelay(delay, withSpring(0, motion.morph)) }],
      },
    };
  };
}

/** Fades in (or out) when `on` changes. Used by Skip, the email link and the legal line. */
function useFade(on: boolean, reduced: boolean, inDelay = 0) {
  const value = useSharedValue(on ? 1 : 0);
  React.useEffect(() => {
    value.set(reduced ? (on ? 1 : 0) : withDelay(on ? inDelay : 0, withTiming(on ? 1 : 0, FADE)));
  }, [on, reduced, inDelay, value]);
  return useAnimatedStyle(() => ({ opacity: value.value }));
}

function useToneColor(position: SharedValue<number>, colors: string[]) {
  return useDerivedValue(() => interpolateColor(position.value, [0, 1, 2], colors));
}

// eslint-disable-next-line max-lines-per-function
export function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { theme } = useUniwind();
  const dark = theme === 'dark';
  const tones = React.useMemo(() => getPageTones(dark), [dark]);
  const sessionNotice = useAuthSessionNotice();
  const [start] = React.useState(() => (sessionNotice || hasSeenOnboarding() ? LAST : 0));
  const google = useGoogleSignIn({});
  const { index, position, width, goTo, gesture } = useOnboardingPager({ count: COUNT, start, locked: google.isPending, reduced });
  const [pagerSize, setPagerSize] = React.useState({ width: 0, height: 0 });
  const [footerWidth, setFooterWidth] = React.useState(0);
  const last = index === LAST;
  const [forward, setForward] = React.useState(true);
  const previous = React.useRef(index);

  if (previous.current !== index) {
    setForward(index > previous.current);
    previous.current = index;
  }

  React.useEffect(() => {
    if (last)
      markOnboardingSeen();
  }, [last]);

  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index > 0) {
        goTo(index - 1);
        return true;
      }
      BackHandler.exitApp();
      return true;
    });
    return () => sub.remove();
  }, [goTo, index]);

  const fg = useToneColor(position, tones.map(tone => tone.fg));
  const fg2 = useToneColor(position, tones.map(tone => tone.fg2));
  const bgStyle = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(position.value, [0, 1, 2], tones.map(tone => tone.bg)) }));
  const fgStyle = useAnimatedStyle(() => ({ color: fg.value }));
  const fg2Style = useAnimatedStyle(() => ({ color: fg2.value }));
  const track = useAnimatedStyle(() => ({ transform: [{ translateX: -position.value * width.value }] }));
  const skipFade = useFade(!last, reduced);
  const lastFade = useFade(last, reduced, 200);

  const onPagerLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    width.set(w);
    setPagerSize({ width: w, height: h });
  };
  const locked = google.isPending;
  const font = (w: '600' | '700') => fontFamily(w, i18n.language);
  const privacyUrl = Env.EXPO_PUBLIC_PRIVACY_POLICY_URL;
  const enter = (order: number) => (reduced ? undefined : riseIn(order));

  return (
    <Animated.View testID="onboarding-screen" style={[styles.screen, bgStyle]}>
      <StatusBar style={STATUS_BAR_STYLE[index]} />
      <View style={[styles.column, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 18 }]}>
        <Animated.View entering={enter(0)} style={styles.top}>
          <View style={styles.brand}>
            <Logo size={24} testID="onboarding-logo" />
            <Animated.Text style={[styles.brandText, { fontFamily: font('700') }, fgStyle]}>Ledger Keeper</Animated.Text>
          </View>
          <Animated.View style={skipFade} pointerEvents={last ? 'none' : 'auto'}>
            <Pressable testID="onboarding-skip" accessibilityRole="button" disabled={locked} onPress={() => goTo(LAST)} style={styles.skip}>
              <Animated.Text style={[styles.skipText, { fontFamily: font('600') }, fg2Style]}>{t('onboarding.skip')}</Animated.Text>
            </Pressable>
          </Animated.View>
        </Animated.View>

        <GestureDetector gesture={gesture}>
          <View testID="onboarding-pager" style={styles.pager} onLayout={onPagerLayout}>
            {pagerSize.width > 0 && (
              <Animated.View style={[styles.track, { width: pagerSize.width * COUNT }, track]}>
                {[0, 1, 2].map(k => (
                  <View key={k} testID={`onboarding-page-${k + 1}`} style={{ width: pagerSize.width, height: pagerSize.height }} importantForAccessibility="no-hide-descendants">
                    {k === 0 && <SayItPicture active={index === 0} reduced={reduced} colors={SAY_IT_COLORS[dark ? 'dark' : 'light']} example={t('onboarding.sayItExample')} height={pagerSize.height} />}
                    {k === 1 && <DraftPicture active={index === 1} reduced={reduced} height={pagerSize.height} />}
                    {k === 2 && <SafePicture active={index === 2} reduced={reduced} height={pagerSize.height} />}
                  </View>
                ))}
              </Animated.View>
            )}
          </View>
        </GestureDetector>

        <View style={styles.text}>
          {sessionNotice
            ? (
                <View testID="auth-session-notice" style={styles.notice}>
                  <Text style={[styles.noticeText, { fontFamily: font('600') }]}>{sessionNotice}</Text>
                </View>
              )
            : null}
          <Animated.View entering={enter(1)}>
            <SwapText testID="onboarding-headline" header text={t(PAGES[index].title)} forward={forward} color={fg} reduced={reduced} style={styles.headline} />
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <SwapText testID="onboarding-sub" text={t(PAGES[index].sub)} forward={forward} delay={45} color={fg2} reduced={reduced} style={styles.sub} />
          </Animated.View>
        </View>

        <Animated.View entering={enter(3)} style={styles.footer} onLayout={e => setFooterWidth(e.nativeEvent.layout.width)}>
          <PageDots index={index} count={COUNT} hidden={last} disabled={locked} color={fg} reduced={reduced} onPress={goTo} />
          <NextButton last={last} position={position} tones={tones} fullWidth={footerWidth} pending={locked} reduced={reduced} onPress={last ? google.handlePress : () => goTo(index + 1)} />
        </Animated.View>
        {google.error ? <View style={styles.error}><GoogleAuthErrorMessage error={google.error} /></View> : null}

        <Animated.View style={lastFade} pointerEvents={last ? 'auto' : 'none'}>
          <Pressable testID="onboarding-use-email" accessibilityRole="button" disabled={locked} onPress={() => router.push('/email-sign-in')} style={styles.email}>
            <Text style={[styles.emailText, { color: tones[LAST].fg, fontFamily: font('600') }]}>{t('onboarding.useEmail')}</Text>
          </Pressable>
          <Text testID="onboarding-legal" style={[styles.legal, { color: tones[LAST].fg2, fontFamily: fontFamily('400', i18n.language) }]}>
            {t('onboarding.legalBefore')}
            <Text accessibilityRole="link" style={styles.link} onPress={privacyUrl ? () => void Linking.openURL(privacyUrl) : undefined}>{t('legal.privacyPolicy')}</Text>
            {t('onboarding.legalAfter')}
          </Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 420, alignSelf: 'center' },
  top: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 14 },
  skip: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  skipText: { fontSize: 14 },
  pager: { flex: 1, overflow: 'hidden' },
  track: { flex: 1, flexDirection: 'row' },
  text: { paddingHorizontal: 24, minHeight: 132 },
  notice: { marginBottom: 12, borderRadius: 12, backgroundColor: '#fce8e6', padding: 12 },
  noticeText: { fontSize: 14, lineHeight: 20, color: '#d93025', textAlign: 'center' },
  headline: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 },
  sub: { marginTop: 8, fontSize: 15, lineHeight: 22, fontWeight: '400' },
  footer: { height: 56, marginTop: 12, marginHorizontal: 24, flexDirection: 'row', alignItems: 'center' },
  error: { marginHorizontal: 24 },
  email: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 12, marginTop: 4 },
  emailText: { fontSize: 14 },
  legal: { marginHorizontal: 24, fontSize: 12, lineHeight: 16, textAlign: 'center' },
  link: { textDecorationLine: 'underline' },
});
