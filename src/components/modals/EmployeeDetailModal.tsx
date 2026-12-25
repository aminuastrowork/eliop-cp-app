import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Mail, MapPin, Phone, Calendar, Building2, Banknote } from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { COLORS, FONTS, RADII, TABULAR_NUMS } from '../../theme/tokens';
import { formatNaira } from '../../utils/geo';
import { StatusPill } from '../common/StatusPill';
import { ResponsiveModal } from './ResponsiveModal';

export function EmployeeDetailModal() {
  const { selectedEmployee, setSelectedEmployee } = useEliop();
  const emp = selectedEmployee;

  if (!emp) return null;

  const statusTone =
    emp.status === 'Active' ? 'emerald' : emp.status === 'On Leave' ? 'amber' : 'navy';

  return (
    <ResponsiveModal
      visible={!!emp}
      onClose={() => setSelectedEmployee(null)}
      title="Employee Profile"
      maxWidth={480}
    >
      <View style={styles.heroRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{emp.initials}</Text>
        </View>
        <View style={styles.heroInfo}>
          <Text style={styles.name}>{emp.name}</Text>
          <Text style={styles.position}>{emp.position}</Text>
          <View style={styles.pillWrap}>
            <StatusPill label={emp.status} tone={statusTone} />
          </View>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Pressable
          onPress={() => Linking.openURL(`mailto:${emp.email}`).catch(() => {})}
          style={({ pressed }) => [styles.actionBtn, pressed && styles.actionBtnPressed]}
        >
          <Mail size={16} color={COLORS.navy} />
          <Text style={styles.actionText}>Email</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            Linking.openURL(`tel:${emp.phone.replace(/\s+/g, '')}`).catch(() => {})
          }
          style={({ pressed }) => [styles.actionBtn, pressed && styles.actionBtnPressed]}
        >
          <Phone size={16} color={COLORS.emeraldDark} />
          <Text style={[styles.actionText, { color: COLORS.emeraldDark }]}>Call</Text>
        </Pressable>
      </View>

      <View style={styles.detailCard}>
        <DetailRow icon={<Building2 size={16} color={COLORS.textMuted} />} label="Department" value={emp.department} />
        <DetailRow icon={<Mail size={16} color={COLORS.textMuted} />} label="Email" value={emp.email} />
        <DetailRow icon={<Phone size={16} color={COLORS.textMuted} />} label="Phone" value={emp.phone} />
        <DetailRow icon={<MapPin size={16} color={COLORS.textMuted} />} label="Location" value={emp.location} />
        <DetailRow icon={<Calendar size={16} color={COLORS.textMuted} />} label="Join Date" value={emp.joinDate} />
        <DetailRow
          icon={<Banknote size={16} color={COLORS.textMuted} />}
          label="Monthly Salary"
          value={formatNaira(emp.monthlySalary)}
          tabular
          last
        />
      </View>
    </ResponsiveModal>
  );
}

function DetailRow({
  icon,
  label,
  value,
  tabular = false,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tabular?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
      <View style={styles.detailLeft}>
        {icon}
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <Text style={[styles.detailValue, tabular && TABULAR_NUMS]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 20,
    color: COLORS.textInverse,
  },
  heroInfo: {
    flex: 1,
  },
  name: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  position: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  pillWrap: {
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  actionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  actionText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.navy,
  },
  detailCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  detailValue: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.textPrimary,
    textAlign: 'right',
    flexShrink: 1,
  },
});
