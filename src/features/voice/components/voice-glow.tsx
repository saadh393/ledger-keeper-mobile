import * as React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useUniwind } from 'uniwind';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const beams = [
  { id: 'glow-blue', color: '#4285f4', cx: '24%', rx: '36%', ry: '42%' },
  { id: 'glow-green', color: '#34a853', cx: '46%', rx: '30%', ry: '36%' },
  { id: 'glow-yellow', color: '#fbbc04', cx: '58%', rx: '18%', ry: '24%' },
  { id: 'glow-red', color: '#ea4335', cx: '72%', rx: '30%', ry: '38%' },
  { id: 'glow-purple', color: '#a142f4', cx: '88%', rx: '26%', ry: '34%' },
];

export function VoiceGlow() {
  const themeColors = useThemeColors();
  const { theme } = useUniwind();
  const reducedMotion = useReducedMotion();
  const breath = useSharedValue(0);
  const strength = theme === 'dark' ? 0.5 : 0.32;

  React.useEffect(() => {
    if (!reducedMotion)
      breath.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reducedMotion, breath]);

  const beamStyle = useAnimatedStyle(() => ({
    opacity: 0.8 + breath.get() * 0.2,
    transform: [{ scaleY: 1 + breath.get() * 0.14 }],
  }));

  return (
    <Animated.View testID="voice-glow" pointerEvents="none" entering={FadeIn.duration(420)} exiting={FadeOut.duration(260)} className="absolute inset-x-0 bottom-0 h-[220px]">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="glow-scrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={themeColors['paper-100']} stopOpacity={0} />
            <Stop offset="0.45" stopColor={themeColors['paper-100']} stopOpacity={0.85} />
            <Stop offset="0.7" stopColor={themeColors['paper-100']} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#glow-scrim)" />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: 'bottom' }, beamStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            {beams.map(beam => (
              <RadialGradient key={beam.id} id={beam.id} cx={beam.cx} cy="100%" rx={beam.rx} ry={beam.ry} fx={beam.cx} fy="100%">
                <Stop offset="0" stopColor={beam.color} stopOpacity={strength} />
                <Stop offset="0.6" stopColor={beam.color} stopOpacity={strength * 0.3} />
                <Stop offset="1" stopColor={beam.color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {beams.map(beam => <Rect key={beam.id} width="100%" height="100%" fill={`url(#${beam.id})`} />)}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
