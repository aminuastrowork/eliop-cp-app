import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { COLORS, FONTS, RADII, SHADOWS } from '../../theme/tokens';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface AnimatedLogoLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SIZE_MAP = {
  sm: { box: 36, radius: 10, svg: 20 },
  md: { box: 48, radius: 14, svg: 28 },
  lg: { box: 56, radius: 16, svg: 32 },
} as const;

export function AnimatedLogoLoader({ size = 'md', label }: AnimatedLogoLoaderProps) {
  const dims = SIZE_MAP[size];
  const p0 = useRef(new Animated.Value(1)).current;
  const p1 = useRef(new Animated.Value(1)).current;
  const p2 = useRef(new Animated.Value(1)).current;
  const p3 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const makePulse = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 0.35,
            duration: 550,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(val, {
            toValue: 1,
            duration: 550,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ])
      );

    const a0 = makePulse(p0, 0);
    const a1 = makePulse(p1, 180);
    const a2 = makePulse(p2, 360);
    const a3 = makePulse(p3, 540);
    a0.start();
    a1.start();
    a2.start();
    a3.start();

    return () => {
      a0.stop();
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [p0, p1, p2, p3]);

  return (
    <View style={styles.wrap} accessibilityLabel={label || 'Loading'}>
      <View
        style={[
          styles.box,
          SHADOWS.elevated,
          {
            width: dims.box,
            height: dims.box,
            borderRadius: dims.radius,
          },
        ]}
      >
        <Svg width={dims.svg} height={dims.svg} viewBox="0 0 24 24">
          <AnimatedRect x="3" y="3" width="8" height="10" rx="1.5" fill="#ffffff" opacity={p0} />
          <AnimatedRect x="13" y="3" width="8" height="6" rx="1.5" fill="#34d399" opacity={p1} />
          <AnimatedRect x="13" y="11" width="8" height="10" rx="1.5" fill="#ffffff" opacity={p2} />
          <AnimatedRect x="3" y="15" width="8" height="6" rx="1.5" fill="#ffffff" opacity={p3} />
        </Svg>
      </View>
      {!!label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  box: {
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    letterSpacing: 0.3,
    color: COLORS.textMuted,
  },
});
