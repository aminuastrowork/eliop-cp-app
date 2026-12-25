import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, TABULAR_NUMS } from '../../theme/tokens';

export type PillTone = 'emerald' | 'rose' | 'amber' | 'navy' | 'slate';

interface StatusPillProps {
  label: string;
  tone?: PillTone;
  tabular?: boolean;
}

const TONE_MAP: Record<PillTone, { bg: string; border: string; text: string }> = {
  emerald: {
    bg: COLORS.emeraldSoft,
    border: COLORS.emeraldBorder,
    text: COLORS.emeraldDark,
  },
  rose: {
    bg: COLORS.roseSoft,
    border: COLORS.roseBorder,
    text: COLORS.rose,
  },
  amber: {
    bg: COLORS.amberSoft,
    border: COLORS.amberBorder,
    text: COLORS.amberDark,
  },
  navy: {
    bg: '#e0e7ff',
    border: '#c7d2fe',
    text: COLORS.navy,
  },
  slate: {
    bg: COLORS.surfaceSubtle,
    border: COLORS.border,
    text: COLORS.textSecondary,
  },
};

export function StatusPill({ label, tone = 'slate', tabular = false }: StatusPillProps) {
  const palette = TONE_MAP[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: palette.text },
          tabular && TABULAR_NUMS,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12,
  },
});
