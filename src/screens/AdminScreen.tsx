import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check, MapPin, ShieldAlert, X } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { SubTabs } from '../components/common/SubTabs';
import { StatusPill } from '../components/common/StatusPill';
import { DeclineReasonModal } from '../components/modals/DeclineReasonModal';

const ADMIN_TABS = ['HQ Geo-Fence', 'Away Clock-Ins', 'Device Approvals', 'Staff & Roles'] as const;
type AdminTab = (typeof ADMIN_TABS)[number];

export function AdminScreen() {
  const {
    user,
    hqSettings,
    updateHqSettings,
    setHqToCurrentLocation,
    isCheckingGeo,
    deviceRequests,
    reviewDeviceRequest,
    attendanceExceptions,
    reviewException,
    staffList,
    toggleEmployeeAdmin,
  } = useEliop();

  const [tab, setTab] = useState<AdminTab>('HQ Geo-Fence');
  const [declineExceptionId, setDeclineExceptionId] = useState<string | null>(null);
  const [hqName, setHqName] = useState(hqSettings.name);
  const [latText, setLatText] = useState(String(hqSettings.latitude));
  const [lonText, setLonText] = useState(String(hqSettings.longitude));
  const [radiusText, setRadiusText] = useState(String(hqSettings.radiusMeters));
  const [deductionText, setDeductionText] = useState(String(hqSettings.lateDeductionNgn));
  const [savedMsg, setSavedMsg] = useState('');

  if (!user.isAdmin) {
    return (
      <View style={styles.deniedWrap}>
        <View style={[styles.deniedCard, SHADOWS.card]}>
          <ShieldAlert size={32} color={COLORS.rose} />
          <Text style={styles.deniedTitle}>Admin Access Required</Text>
          <Text style={styles.deniedBody}>
            Only Enovate Lab administrators can alter HQ geo-fence coordinates, approve device resets, or manage staff roles.
          </Text>
        </View>
      </View>
    );
  }

  const handleSaveHq = async () => {
    const lat = Number(latText);
    const lon = Number(lonText);
    const radius = Number(radiusText);
    const deduction = Number(deductionText);
    if (Number.isNaN(lat) || Number.isNaN(lon) || Number.isNaN(radius) || Number.isNaN(deduction)) {
      setSavedMsg('Please enter valid numeric coordinates, radius, and deduction.');
      return;
    }
    await updateHqSettings({
      name: hqName.trim() || hqSettings.name,
      latitude: lat,
      longitude: lon,
      radiusMeters: Math.max(20, radius),
      lateDeductionNgn: Math.max(0, deduction),
    });
    setSavedMsg('HQ geo-fence settings saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Admin Console</Text>
        <Text style={styles.subtitle}>
          Manage Enovate Lab HQ geo-fence rules, device approvals, and staff permissions
        </Text>
      </View>

      <SubTabs tabs={ADMIN_TABS} activeTab={tab} onSelect={setTab} />

      {tab === 'HQ Geo-Fence' && (
        <View style={[styles.card, SHADOWS.card]}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Office Location & Rules</Text>
            <Pressable
              onPress={async () => {
                await setHqToCurrentLocation();
                setLatText(String(hqSettings.latitude));
                setLonText(String(hqSettings.longitude));
              }}
              disabled={isCheckingGeo}
              style={styles.gpsBtn}
            >
              <MapPin size={14} color={COLORS.emeraldDark} />
              <Text style={styles.gpsBtnText}>
                {isCheckingGeo ? 'Reading GPS...' : 'Set HQ to Current GPS'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Office Name</Text>
            <TextInput value={hqName} onChangeText={setHqName} style={styles.input} />
          </View>

          <View style={styles.twoCol}>
            <View style={[styles.field, styles.flexOne]}>
              <Text style={styles.label}>Latitude</Text>
              <TextInput
                value={latText}
                onChangeText={setLatText}
                keyboardType="numeric"
                style={[styles.input, TABULAR_NUMS]}
              />
            </View>
            <View style={[styles.field, styles.flexOne]}>
              <Text style={styles.label}>Longitude</Text>
              <TextInput
                value={lonText}
                onChangeText={setLonText}
                keyboardType="numeric"
                style={[styles.input, TABULAR_NUMS]}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={[styles.field, styles.flexOne]}>
              <Text style={styles.label}>Geo-Fence Radius (m)</Text>
              <TextInput
                value={radiusText}
                onChangeText={setRadiusText}
                keyboardType="numeric"
                style={[styles.input, TABULAR_NUMS]}
              />
            </View>
            <View style={[styles.field, styles.flexOne]}>
              <Text style={styles.label}>Late Deduction (₦)</Text>
              <TextInput
                value={deductionText}
                onChangeText={setDeductionText}
                keyboardType="numeric"
                style={[styles.input, TABULAR_NUMS]}
              />
            </View>
          </View>

          {!!savedMsg && <Text style={styles.savedText}>{savedMsg}</Text>}

          <Pressable onPress={handleSaveHq} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Save HQ Settings</Text>
          </Pressable>
        </View>
      )}

      {tab === 'Away Clock-Ins' && (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={[styles.cardTitle, { marginBottom: 12 }]}>
            Away Clock-In Exceptions
          </Text>
          {attendanceExceptions.length === 0 ? (
            <Text style={styles.reqReason}>No away clock-in requests pending.</Text>
          ) : (
            attendanceExceptions.map((exc, idx) => (
              <View
                key={exc.id}
                style={[
                  styles.reqRow,
                  idx < attendanceExceptions.length - 1 && styles.rowBorder,
                ]}
              >
                <View style={styles.reqInfo}>
                  <Text style={styles.reqName}>
                    {exc.employeeName} · {exc.kind}
                  </Text>
                  <Text style={styles.reqMeta}>{exc.attendanceDate}</Text>
                  <Text style={styles.reqReason}>{exc.reason}</Text>
                  {!!exc.reviewNotes && (
                    <Text style={[styles.reqReason, { color: COLORS.rose }]}>
                      Note: {exc.reviewNotes}
                    </Text>
                  )}
                </View>

                {exc.status === 'pending' ? (
                  <View style={styles.reqActions}>
                    <Pressable
                      onPress={() => reviewException(exc.id, 'approve')}
                      style={styles.approveBtn}
                    >
                      <Check size={16} color={COLORS.textInverse} />
                      <Text style={styles.approveText}>Approve</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setDeclineExceptionId(exc.id)}
                      style={styles.rejectBtn}
                    >
                      <X size={16} color={COLORS.rose} />
                    </Pressable>
                  </View>
                ) : (
                  <StatusPill
                    label={exc.status}
                    tone={exc.status === 'approved' ? 'emerald' : 'rose'}
                  />
                )}
              </View>
            ))
          )}
        </View>
      )}

      {tab === 'Device Approvals' && (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={[styles.cardTitle, { marginBottom: 12 }]}>
            Device Reset Requests
          </Text>
          {deviceRequests.map((req, idx) => (
            <View
              key={req.id}
              style={[
                styles.reqRow,
                idx < deviceRequests.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={styles.reqInfo}>
                <Text style={styles.reqName}>{req.employeeName}</Text>
                <Text style={styles.reqMeta}>
                  {req.currentDevice} → {req.requestedDevice}
                </Text>
                <Text style={styles.reqReason}>
                  {req.reason} · {req.requestedAt}
                </Text>
              </View>

              {req.status === 'Pending' ? (
                <View style={styles.reqActions}>
                  <Pressable
                    onPress={() => reviewDeviceRequest(req.id, 'Approved')}
                    style={styles.approveBtn}
                  >
                    <Check size={16} color={COLORS.textInverse} />
                    <Text style={styles.approveText}>Approve</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => reviewDeviceRequest(req.id, 'Rejected')}
                    style={styles.rejectBtn}
                  >
                    <X size={16} color={COLORS.rose} />
                  </Pressable>
                </View>
              ) : (
                <StatusPill
                  label={req.status}
                  tone={req.status === 'Approved' ? 'emerald' : 'rose'}
                />
              )}
            </View>
          ))}
        </View>
      )}

      {tab === 'Staff & Roles' && (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={[styles.cardTitle, { marginBottom: 12 }]}>
            Role-Based Access Control
          </Text>
          {staffList.map((emp, idx) => (
            <View
              key={emp.id}
              style={[
                styles.reqRow,
                idx < staffList.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={styles.reqInfo}>
                <Text style={styles.reqName}>{emp.name}</Text>
                <Text style={styles.reqMeta}>
                  {emp.position} · {emp.email}
                </Text>
              </View>
              <Pressable
                onPress={() => toggleEmployeeAdmin(emp.id)}
                style={styles.roleToggleBtn}
              >
                <StatusPill
                  label={emp.isAdmin ? 'Admin' : 'Staff'}
                  tone={emp.isAdmin ? 'emerald' : 'slate'}
                />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      <DeclineReasonModal
        visible={!!declineExceptionId}
        title="Decline Away Clock-In"
        subtitle="Enter a reason to record on this attendance exception."
        onClose={() => setDeclineExceptionId(null)}
        onConfirmDecline={async (reason) => {
          if (declineExceptionId) {
            await reviewException(declineExceptionId, 'reject', reason);
          }
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: {
    padding: 20,
    paddingBottom: 96,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  headerBlock: { gap: 4, marginBottom: 16 },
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
  cardHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  gpsBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gpsBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.emeraldDark,
  },
  field: { marginBottom: 14 },
  twoCol: { flexDirection: 'row', gap: 12 },
  flexOne: { flex: 1 },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  savedText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.emeraldDark,
    marginBottom: 10,
  },
  primaryBtn: {
    minHeight: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
  reqRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  reqInfo: { flex: 1, minWidth: 200, gap: 3 },
  reqName: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  reqMeta: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  reqReason: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  reqActions: { flexDirection: 'row', gap: 8 },
  approveBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.emerald,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  approveText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.textInverse,
  },
  rejectBtn: {
    minHeight: 40,
    width: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleToggleBtn: {
    minHeight: 40,
    justifyContent: 'center',
  },
  deniedWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  deniedCard: {
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  deniedTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  deniedBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
