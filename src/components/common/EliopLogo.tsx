import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { COLORS, FONTS, RADII } from '../../theme/tokens';

interface EliopLogoProps {
  compact?: boolean;
  darkBackground?: boolean;
}

export function EliopLogo({ compact = false, darkBackground = false }: EliopLogoProps) {
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          { backgroundColor: darkBackground ? COLORS.navyDarkest : COLORS.navy },
        ]}
      >
        <Svg width={18} height={18} viewBox="0 0 24 24">
          <Rect x="3" y="3" width="8" height="10" rx="1.5" fill="#ffffff" />
          <Rect x="13" y="3" width="8" height="6" rx="1.5" fill="#34d399" />
          <Rect x="13" y="11" width="8" height="10" rx="1.5" fill="#ffffff" />
          <Rect x="3" y="15" width="8" height="6" rx="1.5" fill="#ffffff" />
        </Svg>
      </View>
      {!compact && (
        <View style={styles.textWrap}>
          <Text
            style={[
              styles.wordmark,
              { color: darkBackground ? COLORS.textInverse : COLORS.navy },
            ]}
          >
            ELIOP
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 34,
    height: 34,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    letterSpacing: 0.6,
  },
});
