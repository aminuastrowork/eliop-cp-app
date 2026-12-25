import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useEliop } from '../../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../../theme/tokens';
import { formatDurationHMS } from '../../utils/geo';

export function FloatingShiftPill() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= BREAKPOINTS.desktop;
  const { clockInTimestamp, elapsedSeconds, activeModule, setActiveModule, clockOut } =
    useEliop();

  if (clockInTimestamp === null) return null;
  if (activeModule === 'dashboard' || activeModule === 'attendance') return null;

  return (
    <View
      style={[
        styles.wrapper,
        SHADOWS.elevated,
        !isDesktop && styles.wrapperMobile,
      ]}
    >
      <Pressable
        onPress={() => setActiveModule('attendance')}
        style={styles.timerPart}
      >
        <View style={styles.greenDot} />
        <Text style={[styles.timerText, TABULAR_NUMS]}>
          {formatDurationHMS(elapsedSeconds)}
        </Text>
      </Pressable>

      <View style={styles.divider} />

      <Pressable
        onPress={clockOut}
        style={({ pressed }) => [
          styles.clockOutBtn,
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text style={styles.clockOutText}>Clock Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    backgroundColor: COLORS.navyDarkest,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.navyHover,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    zIndex: 40,
  },
  wrapperMobile: {
    bottom: 76,
    right: 16,
  },
  timerPart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 36,
    paddingRight: 10,
  },
  greenDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.emerald,
  },
  timerText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 13.5,
    color: COLORS.textInverse,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginRight: 6,
  },
  clockOutBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.rose,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clockOutText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.textInverse,
  },
});
