import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { formatNaira } from '../utils/geo';
import { HeroClockInCard } from '../components/attendance/HeroClockInCard';
import { PillTone, StatusPill } from '../components/common/StatusPill';

export function AttendanceScreen() {
  const { shifts } = useEliop();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subtitle}>
          Geo-fenced office punch card and verified shift history
        </Text>
      </View>

      <HeroClockInCard showShiftHistoryLink={false} />

      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Recent Shifts</Text>
          <StatusPill label={`${shifts.length} records`} tone="slate" tabular />
        </View>

        {shifts.map((shift, idx) => {
          let tone: PillTone = 'emerald';
          let badgeLabel = `Present · ${shift.clockIn}–${shift.clockOut ?? 'Active'}`;
          if (shift.status === 'Late') {
            tone = 'amber';
            badgeLabel = `Late · -${formatNaira(shift.deduction ?? 4000)}`;
          } else if (shift.status === 'Absent') {
            tone = 'rose';
            badgeLabel = 'Absent';
          }

          return (
            <View
              key={shift.id}
              style={[
                styles.shiftRow,
                idx < shifts.length - 1 && styles.shiftBorder,
              ]}
            >
              <View style={styles.shiftInfo}>
                <Text style={styles.shiftDate}>{shift.dateLabel}</Text>
                <View style={styles.locRow}>
                  <MapPin size={13} color={COLORS.textMuted} />
                  <Text style={styles.shiftLoc}>
                    {shift.location}
                    {shift.distanceMeters !== undefined
                      ? ` · ${shift.distanceMeters} m`
                      : ''}
                  </Text>
                </View>
                {shift.status === 'Late' && (
                  <Text style={[styles.timeSub, TABULAR_NUMS]}>
                    Clocked {shift.clockIn} – {shift.clockOut ?? '—'}
                  </Text>
                )}
              </View>
              <StatusPill label={badgeLabel} tone={tone} tabular />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 36,
    gap: 18,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  headerBlock: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    paddingVertical: 14,
  },
  shiftBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  shiftInfo: {
    gap: 4,
    flex: 1,
    minWidth: 180,
  },
  shiftDate: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  shiftLoc: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  timeSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
