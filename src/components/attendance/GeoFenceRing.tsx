import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, FONTS, TABULAR_NUMS } from '../../theme/tokens';

interface GeoFenceRingProps {
  distanceMeters: number;
  maxRadiusMeters?: number;
  inRange: boolean;
}

export function GeoFenceRing({
  distanceMeters,
  maxRadiusMeters = 100,
  inRange,
}: GeoFenceRingProps) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const size = 96;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Higher fill when closer to HQ center
  const ratio = inRange
    ? Math.max(0.25, 1 - distanceMeters / (maxRadiusMeters * 1.25))
    : 0.22;
  const strokeDashoffset = circumference * (1 - ratio);
  const ringColor = inRange ? COLORS.emerald : COLORS.amber;

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.2],
  });
  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 0],
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>

      <View style={styles.centerContent}>
        <View style={styles.radarWrap}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                backgroundColor: ringColor,
                transform: [{ scale: pulseScale }],
                opacity: pulseOpacity,
              },
            ]}
          />
          <View style={[styles.radarDot, { backgroundColor: ringColor }]} />
        </View>
        <Text style={[styles.distText, TABULAR_NUMS]}>{distanceMeters}m</Text>
        <Text style={[styles.radiusSub, TABULAR_NUMS]}>/ {maxRadiusMeters}m</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarWrap: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  radarDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  distText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textInverse,
    lineHeight: 18,
  },
  radiusSub: {
    fontFamily: FONTS.medium,
    fontSize: 10.5,
    color: COLORS.navyTextMuted,
  },
});
