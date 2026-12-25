import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
          { backgroundColor: darkBackground ? COLORS.emerald : COLORS.navy },
        ]}
      >
        <Text style={styles.markText}>E</Text>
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
  markText: {
    color: COLORS.textInverse,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    letterSpacing: -0.5,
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
