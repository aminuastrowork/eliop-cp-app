import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../../theme/tokens';
import {
  ENOVATE_HQ,
  formatClockTime,
  formatDurationHMS,
  formatNaira,
  formatShortTime,
  getRemainingOfficeSeconds,
  isAfterLateThreshold,
} from '../../utils/geo';
import { GeoFenceRing } from './GeoFenceRing';
import { SlideToClockIn } from './SlideToClockIn';

interface HeroClockInCardProps {
  showShiftHistoryLink?: boolean;
}

export function HeroClockInCard({ showShiftHistoryLink = true }: HeroClockInCardProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;

  const {
    clockInTimestamp,
    elapsedSeconds,
    now,
    isCheckingGeo,
    geoResult,
    initiateClockInCheck,
    setHqToCurrentLocation,
    simulateWithinRangeCheck,
    confirmClockIn,
    clockOut,
    deviceName,
    setDeviceModalOpen,
    setActiveModule,
  } = useEliop();

  const isClockedIn = clockInTimestamp !== null;
  const clockInShort = isClockedIn ? formatShortTime(new Date(clockInTimestamp)) : '';
  const primaryTimeDisplay = isClockedIn
    ? formatDurationHMS(elapsedSeconds)
    : formatClockTime(now);

  const inRange = geoResult?.status === 'within_range';
  const displayDistance = geoResult?.distanceMeters ?? 47;
  const lateNow = isAfterLateThreshold(now);
  const remainingSeconds = getRemainingOfficeSeconds(now);
  const remainingLabel =
    remainingSeconds >= 0
      ? `Remaining today: ${formatDurationHMS(remainingSeconds)}`
      : `Overtime: +${formatDurationHMS(Math.abs(remainingSeconds))}`;

  return (
    <View style={[styles.card, SHADOWS.elevated]}>
      {/* Status & Location Pills */}
      <View style={styles.topPillsRow}>
        <View
          style={[
            styles.statusPill,
            isClockedIn
              ? styles.statusPillActive
              : inRange
              ? styles.statusPillActive
              : styles.statusPillWarn,
          ]}
        >
          <View
            style={[
              styles.dot,
              {
                backgroundColor:
                  isClockedIn || inRange ? COLORS.emerald : COLORS.amber,
              },
            ]}
          />
          <Text style={[styles.statusText, TABULAR_NUMS]}>
            {isClockedIn
              ? `Clocked In · ${clockInShort}`
              : inRange
              ? 'Within HQ Radius'
              : 'Outside HQ Radius'}
          </Text>
        </View>

        <View style={styles.locationPill}>
          <MapPin size={13} color={COLORS.emerald} />
          <Text style={styles.locationText}>Kano HQ</Text>
        </View>
      </View>

      {/* Main Content: Geo-Fence Ring + Digital Clock */}
      <View style={[styles.mainRow, isWide && styles.mainRowWide]}>
        <View style={styles.ringAndClock}>
          <GeoFenceRing
            distanceMeters={displayDistance}
            maxRadiusMeters={ENOVATE_HQ.radiusMeters}
            inRange={inRange || isClockedIn}
          />

          <View style={styles.clockBlock}>
            <Text style={styles.clockCaption}>
              {isClockedIn ? 'ACTIVE SHIFT TIMER' : 'CURRENT LOCAL TIME'}
            </Text>
            <Text style={[styles.clockDigits, TABULAR_NUMS]}>
              {primaryTimeDisplay}
            </Text>
            <View style={styles.hoursRow}>
              <Clock size={13} color={COLORS.navyTextMuted} />
              <Text style={styles.hoursText}>
                {ENOVATE_HQ.officeHoursLabel}
              </Text>
            </View>
            {isClockedIn && (
              <Text style={[styles.remainingHint, TABULAR_NUMS]}>
                {remainingLabel}
              </Text>
            )}
            {!isClockedIn && lateNow && (
              <Text style={[styles.lateHint, TABULAR_NUMS]}>
                Est. late deduction: {formatNaira(ENOVATE_HQ.lateDeductionNgn)}
              </Text>
            )}
          </View>
        </View>

        {/* Action Area: Slide-to-Clock-In or Clock Out Now */}
        <View style={[styles.actionWrap, isWide && styles.actionWrapWide]}>
          {isClockedIn ? (
            <Pressable
              onPress={clockOut}
              style={({ pressed }) => [
                styles.clockOutBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <LogOut size={18} color={COLORS.textInverse} />
              <Text style={styles.clockOutText}>Clock Out Now</Text>
            </Pressable>
          ) : inRange ? (
            <SlideToClockIn onComplete={confirmClockIn} />
          ) : (
            <View style={styles.fallbackBox}>
              <View style={styles.fallbackMsgRow}>
                <AlertTriangle size={16} color={COLORS.amber} />
                <Text style={styles.fallbackMsg}>
                  {geoResult?.message ??
                    'Location permission required to verify 100 m HQ radius.'}
                </Text>
              </View>
              <View style={styles.fallbackActions}>
                <Pressable
                  onPress={initiateClockInCheck}
                  disabled={isCheckingGeo}
                  style={styles.retryBtn}
                >
                  <RefreshCw size={14} color={COLORS.textInverse} />
                  <Text style={styles.retryText}>
                    {isCheckingGeo ? 'Checking...' : 'Retry GPS'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={setHqToCurrentLocation}
                  disabled={isCheckingGeo}
                  style={styles.demoBtn}
                >
                  <Text style={styles.demoText}>Set HQ Here</Text>
                </Pressable>
                <Pressable
                  onPress={simulateWithinRangeCheck}
                  style={styles.retryBtn}
                >
                  <Text style={styles.retryText}>Demo (47m)</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Device Verification Footer */}
      <View style={styles.footer}>
        <View style={styles.deviceRow}>
          <ShieldCheck size={15} color={COLORS.emerald} />
          <Text style={styles.deviceText}>
            ✓ Device verified · {deviceName}
          </Text>
          <Pressable
            onPress={() => setDeviceModalOpen(true)}
            style={styles.changeBtn}
          >
            <Text style={styles.changeText}>Change</Text>
          </Pressable>
          {!isClockedIn && (
            <>
              <Pressable
                onPress={initiateClockInCheck}
                style={styles.refreshGpsLink}
              >
                <RefreshCw size={12} color={COLORS.navyTextMuted} />
                <Text style={styles.refreshGpsText}>
                  {isCheckingGeo ? 'Checking GPS...' : 'Refresh GPS'}
                </Text>
              </Pressable>
              <Pressable
                onPress={setHqToCurrentLocation}
                style={styles.refreshGpsLink}
              >
                <MapPin size={12} color={COLORS.emerald} />
                <Text style={[styles.refreshGpsText, { color: COLORS.emerald }]}>
                  Set HQ Here
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {showShiftHistoryLink && (
          <Pressable
            onPress={() => setActiveModule('attendance')}
            style={styles.historyLink}
          >
            <Text style={styles.historyText}>Shift history</Text>
            <ArrowRight size={14} color={COLORS.emerald} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.navy,
    borderRadius: RADII.xxl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.navyHover,
  },
  topPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 18,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  statusPillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
  },
  statusPillWarn: {
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.textInverse,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  locationText: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: '#e2e8f0',
  },
  mainRow: {
    gap: 18,
  },
  mainRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ringAndClock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  clockBlock: {
    gap: 3,
    flexShrink: 1,
  },
  clockCaption: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 1,
    color: COLORS.navyTextMuted,
  },
  clockDigits: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 40,
    color: COLORS.textInverse,
    letterSpacing: -0.5,
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  hoursText: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: '#cbd5e1',
  },
  lateHint: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: '#fda4af',
    marginTop: 2,
  },
  remainingHint: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.emerald,
    marginTop: 3,
  },
  actionWrap: {
    width: '100%',
  },
  actionWrapWide: {
    width: 280,
  },
  clockOutBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.rose,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  clockOutText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textInverse,
  },
  fallbackBox: {
    backgroundColor: COLORS.navyDarkest,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 12,
    gap: 10,
  },
  fallbackMsgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fallbackMsg: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: '#e2e8f0',
  },
  fallbackActions: {
    flexDirection: 'row',
    gap: 8,
  },
  retryBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  retryText: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: COLORS.textInverse,
  },
  demoBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.emerald,
    justifyContent: 'center',
  },
  demoText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.emerald,
  },
  footer: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  deviceText: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: '#cbd5e1',
  },
  changeBtn: {
    minHeight: 32,
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  changeText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.emerald,
    textDecorationLine: 'underline',
  },
  refreshGpsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    minHeight: 32,
  },
  refreshGpsText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.navyTextMuted,
  },
  historyLink: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  historyText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.emerald,
  },
});
