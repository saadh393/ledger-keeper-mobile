import type * as React from 'react';
import { _resetAuthStore, useAuthStore } from '@/features/auth/use-auth-store';
import { OnboardingScreen } from '@/features/onboarding/onboarding-screen';
import { storage } from '@/lib/storage';
import { fireEvent, render, screen } from '@/lib/test-utils';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: mockPush, back: jest.fn(), canGoBack: () => false }),
}));
jest.mock('lottie-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  class LottieView extends React.Component {
    play = jest.fn();
    pause = jest.fn();
    render() {
      return <View testID="onboarding-lottie" />;
    }
  }
  return { __esModule: true, default: LottieView };
});
jest.mock('react-native-gesture-handler', () => {
  const pan: Record<string, unknown> = {};
  for (const name of ['enabled', 'activeOffsetX', 'failOffsetY', 'onStart', 'onUpdate', 'onEnd'])
    pan[name] = () => pan;
  return { Gesture: { Pan: () => pan }, GestureDetector: ({ children }: { children: React.ReactNode }) => children };
});

const seen = jest.mocked(storage.getBoolean);

function layoutPager() {
  fireEvent(screen.getByTestId('onboarding-pager'), 'layout', { nativeEvent: { layout: { width: 360, height: 400 } } });
}

describe('onboardingScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    _resetAuthStore();
    useAuthStore.setState({ status: 'signedOut' });
    seen.mockReturnValue(false);
  });

  it('starts on page 1 for a first-time user', () => {
    render(<OnboardingScreen />);
    layoutPager();
    expect(screen.getByTestId('onboarding-headline')).toHaveTextContent('Say it. It is in your books.');
    expect(screen.getByTestId('onboarding-next')).toBeOnTheScreen();
    expect(screen.getByTestId('onboarding-page-3', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('goes to the next page with the arrow', () => {
    render(<OnboardingScreen />);
    fireEvent.press(screen.getByTestId('onboarding-next'));
    expect(screen.getByTestId('onboarding-headline')).toHaveTextContent('Nothing saves without your tap.');
  });

  it('skips to the sign-in page and saves that the pages were seen', () => {
    render(<OnboardingScreen />);
    fireEvent.press(screen.getByTestId('onboarding-skip'));
    expect(screen.getByTestId('google-sign-in-button')).toBeOnTheScreen();
    expect(storage.set).toHaveBeenCalledWith('onboarding_seen', true);
  });

  it('opens on the sign-in page after the first time', () => {
    seen.mockReturnValue(true);
    render(<OnboardingScreen />);
    expect(screen.getByTestId('onboarding-headline')).toHaveTextContent('Your money stays yours.');
    fireEvent.press(screen.getByTestId('onboarding-use-email'));
    expect(mockPush).toHaveBeenCalledWith('/email-sign-in');
  });
});
