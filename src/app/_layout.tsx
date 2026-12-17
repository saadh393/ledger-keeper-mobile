import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { ThemeProvider } from '@react-navigation/native';
import { Stack, useNavigationContainerRef } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { StyleSheet } from 'react-native';
import FlashMessage from 'react-native-flash-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useReducedMotion } from 'react-native-reanimated';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { useThemeConfig } from '@/components/ui/use-theme-config';

import { hydrate, setupAuthSessionGuard, useAuthStatus } from '@/features/auth';
import { APIProvider } from '@/lib/api';
import { initSentry, routingInstrumentation, Sentry } from '@/lib/sentry';
import { syncTheme } from '@/lib/theme/sync-theme';
import { useFontsReady } from '@/lib/theme/use-fonts-ready';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import '@/lib/i18n';
// Import global CSS file
import '../global.css';

export { ErrorBoundary } from 'expo-router';

// eslint-disable-next-line react-refresh/only-export-components
export const unstable_settings = {
  initialRouteName: '(app)',
};

initSentry();
syncTheme();
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();
// Set the animation options. This is optional.
SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

function RootLayout() {
  const fontsReady = useFontsReady();
  const authStatus = useAuthStatus();
  const navigationRef = useNavigationContainerRef();
  const reducedMotion = useReducedMotion();
  const themeColors = useThemeColors();

  React.useEffect(() => {
    setupAuthSessionGuard();
    hydrate();
  }, []);

  React.useEffect(() => {
    if (navigationRef) {
      routingInstrumentation.registerNavigationContainer(navigationRef);
    }
  }, [navigationRef]);

  // Safeguard: splash never stays longer than 10 seconds
  React.useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  // Hide splash only when fonts are ready and auth state is known
  React.useEffect(() => {
    if (fontsReady && authStatus !== 'idle') {
      SplashScreen.hideAsync();
    }
  }, [fontsReady, authStatus]);

  if (!fontsReady || authStatus === 'idle') {
    return null;
  }

  return (
    <Providers>
      <OfflineBanner />
      <Stack>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="assistant" options={{ headerShown: false, animation: reducedMotion ? 'fade' : 'slide_from_bottom', contentStyle: { backgroundColor: themeColors['paper-100'] } }} />
        {/* Pushed above the drawer so it slides in natively, with the back gesture. */}
        <Stack.Screen name="installment-payments" options={{ headerShown: false, animation: reducedMotion ? 'fade' : 'slide_from_right', contentStyle: { backgroundColor: themeColors['paper-100'] } }} />
      </Stack>
    </Providers>
  );
}

const SentryRootLayout = Sentry.wrap(RootLayout);

export default SentryRootLayout;

function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeConfig();
  return (
    <GestureHandlerRootView
      style={styles.container}
      // eslint-disable-next-line better-tailwindcss/no-unknown-classes
      className={theme.dark ? `dark` : undefined}
    >
      <KeyboardProvider>
        <ThemeProvider value={theme}>
          <APIProvider>
            <BottomSheetModalProvider>
              {children}
              {/* App-wide default: icons follow the app theme, not the phone's. Screens may override it. */}
              <StatusBar style={theme.dark ? 'light' : 'dark'} />
              <FlashMessage position="top" />
              <ConfirmDialog />
            </BottomSheetModalProvider>
          </APIProvider>
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
