/* eslint-disable ts/ban-ts-comment */
/* eslint-disable no-restricted-globals */

// Mock react-native-worklets first
jest.mock('react-native-worklets', () => ({
  __esModule: true,
  default: {},
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
}));

// Mock @dev-plugins/react-query
jest.mock('@dev-plugins/react-query', () => ({
  useReactQueryDevTools: jest.fn(),
}));

// Mock @tanstack/devtools-event-client
jest.mock('@tanstack/devtools-event-client', () => ({
  EventClient: class {
    emit = jest.fn();
    on = jest.fn(() => () => {});
    off = jest.fn();
    subscribe = jest.fn(() => () => {});
    startConnectLoop = jest.fn();
    stopConnectLoop = jest.fn();
  },
}));

// Mock @react-native-community/netinfo
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const View = require('react-native').View;
  const layoutAnimation = () => {
    const animation: Record<string, jest.Mock> = {};
    animation.duration = jest.fn(() => animation);
    animation.delay = jest.fn(() => animation);
    animation.easing = jest.fn(() => animation);
    animation.springify = jest.fn(() => animation);
    animation.stiffness = jest.fn(() => animation);
    animation.damping = jest.fn(() => animation);
    animation.mass = jest.fn(() => animation);
    return animation;
  };

  return {
    __esModule: true,
    default: {
      View,
      Text: require('react-native').Text,
      ScrollView: View,
      FlatList: require('react-native').FlatList,
      createAnimatedComponent: (component: any) => component,
    },
    useSharedValue: jest.fn((init = 0) => {
      const shared = { value: init, get: () => shared.value, set: (next: unknown) => {
        shared.value = next;
      } };
      return shared;
    }),
    useAnimatedStyle: jest.fn(fn => fn()),
    useAnimatedReaction: jest.fn(),
    cubicBezier: (...points: number[]) => ({ points }),
    useDerivedValue: jest.fn((fn: () => any) => ({ value: fn() })),
    useAnimatedProps: jest.fn((fn: () => any) => fn()),
    runOnJS: jest.fn((fn: any) => fn),
    interpolate: jest.fn((value: number, _input: number[], output: number[]) => output[0] ?? value),
    interpolateColor: jest.fn((_value: number, _input: number[], output: string[]) => output[0]),
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    ReduceMotion: {
      System: 'system',
      Always: 'always',
      Never: 'never',
    },
    useReducedMotion: jest.fn(() => false),
    withTiming: jest.fn((value, _config, cb) => {
      cb?.(true);
      return value;
    }),
    withSpring: jest.fn(value => value),
    withDecay: jest.fn(value => value),
    withDelay: jest.fn((_, value) => value),
    withRepeat: jest.fn(value => value),
    withSequence: jest.fn((...values) => values[0]),
    cancelAnimation: jest.fn(),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      quad: jest.fn(),
      cubic: jest.fn(),
      bezier: jest.fn(),
      in: jest.fn(fn => fn),
      out: jest.fn(fn => fn),
      inOut: jest.fn(fn => fn),
    },
    FadeIn: layoutAnimation(),
    FadeOut: layoutAnimation(),
    FadeInDown: layoutAnimation(),
    FadeInUp: layoutAnimation(),
    FadeInLeft: layoutAnimation(),
    FadeInRight: layoutAnimation(),
    FadeOutUp: layoutAnimation(),
    FadeOutDown: layoutAnimation(),
    SlideInDown: { duration: jest.fn(() => ({})) },
    SlideInUp: { duration: jest.fn(() => ({})) },
    SlideInLeft: { duration: jest.fn(() => ({})) },
    SlideInRight: { duration: jest.fn(() => ({})) },
    Layout: {},
    LinearTransition: layoutAnimation(),
    LayoutAnimationConfig: ({ children }: { children: React.ReactNode }) => children,
    useAnimatedRef: jest.fn(() => {
      const ref = () => -1;
      ref.current = null;
      return ref;
    }),
    useScrollOffset: jest.fn(() => ({ value: 0, get: () => 0, set: jest.fn() })),
    useFrameCallback: jest.fn(),
    measure: jest.fn(() => null),
    scrollTo: jest.fn(),
    runOnUI: jest.fn((fn: any) => fn),
    Keyframe: jest.fn(),
  };
});

// Mock expo-localization
jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [
    {
      languageTag: 'en-US',
      languageCode: 'en',
      textDirection: 'ltr',
      digitGroupingSeparator: ',',
      decimalSeparator: '.',
      measurementSystem: 'metric',
      currencyCode: 'USD',
      currencySymbol: '$',
      regionCode: 'US',
    },
  ]),
}));

// Mock react-native-mmkv
jest.mock('react-native-mmkv', () => {
  const createMockInstance = () => {
    const deleteFn = jest.fn();
    return {
      set: jest.fn(),
      getString: jest.fn(),
      getNumber: jest.fn(),
      getBoolean: jest.fn(),
      delete: deleteFn,
      remove: deleteFn,
      clearAll: jest.fn(),
      getAllKeys: jest.fn(() => []),
    };
  };

  return {
    MMKV: jest.fn(() => createMockInstance()),
    useMMKVString: jest.fn((_key: string) => [undefined, jest.fn()]),
    useMMKVNumber: jest.fn((_key: string) => [undefined, jest.fn()]),
    useMMKVBoolean: jest.fn((_key: string) => [undefined, jest.fn()]),
    useMMKVObject: jest.fn((_key: string) => [undefined, jest.fn()]),
    createMMKV: jest.fn(() => createMockInstance()),
  };
});

require('@/lib/i18n');

// Global window object setup for React Native testing
// @ts-expect-error
global.window = {};

// @ts-expect-error
global.window = global;

const { Dimensions } = require('react-native');

const windowMetrics = Dimensions.get('window');
const screenMetrics = Dimensions.get('screen');
Dimensions.set({
  window: { ...windowMetrics, fontScale: 1 },
  screen: { ...screenMetrics, fontScale: 1 },
});
