import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Award, Calendar, Check, FileText, FileWarning, Megaphone, Users, X } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { KUDOS_FEED } from '../data/mockData';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { formatNaira } from '../utils/geo';
import { StatusPill } from '../components/common/StatusPill';
import { SubTabs } from '../components/common/SubTabs';
import { DeclineReasonModal } from '../components/modals/DeclineReasonModal';

const HR_TABS = [
  'Overview',
  'Team Calendar',
  'Employees',
  'Leave',
  'Documents',
  'Payroll',
  'Performance',
  'Kudos',
  'Pulse',
  'Notices',
  'My Assets',
  'Compliance',
] as const;

type HRTab = (typeof HR_TABS)[number];

const MATRIX_DAYS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];

export function HRScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;
  const [activeTab, setActiveTab] = useState<HRTab>('Overview');
  const [declineLeaveId, setDeclineLeaveId] = useState<string | null>(null);
  const {
    user,
    setSelectedEmployee,
    staffList,
    hrDocuments,
    hrAnnouncements,
    leaveRequests,
    reviewLeave,
  } = useEliop();

  const renderOverview = () => (
    <View style={styles.sectionGap}>
      <View style={[styles.gridRow, isWide && styles.gridRowWide]}>
        <View style={[styles.card, SHADOWS.card, styles.flexOne]}>
          <View style={styles.kpiTop}>
            <Text style={styles.cardLabel}>Active Staff</Text>
            <Users size={18} color={COLORS.navy} />
          </View>
          <Text style={[styles.bigStat, TABULAR_NUMS]}>{staffList.length}</Text>
          <Text style={styles.mutedText}>11 on-site in Kano HQ · 1 on leave</Text>
        </View>

        <View style={[styles.card, SHADOWS.card, styles.flexOne]}>
          <View style={styles.kpiTop}>
            <Text style={styles.cardLabel}>Upcoming Milestones</Text>
            <Calendar size={18} color={COLORS.emerald} />
          </View>
          <View style={styles.milestoneList}>
            <Text style={styles.milestoneItem}>• Q4 Performance Cycle opens Jan 5</Text>
            <Text style={styles.milestoneItem}>• Fatima Zakari — 5 Year Anniversary</Text>
            <Text style={styles.milestoneItem}>• Monthly Payroll Cutoff — Dec 28</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderTeamCalendar = () => (
    <View style={[styles.card, SHADOWS.card]}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={styles.cardTitle}>Team Calendar · Dec 2026</Text>
          <Text style={styles.mutedText}>
            Tap any staff member to view profile details
          </Text>
        </View>
        <View style={styles.legendRow}>
          <StatusPill label="P Present" tone="emerald" />
          <StatusPill label="L Late" tone="amber" />
          <StatusPill label="A Absent" tone="rose" />
          <StatusPill label="I Incomplete" tone="slate" />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <Text style={[styles.colName, styles.thText]}>Employee</Text>
            {MATRIX_DAYS.map((d) => (
              <Text key={d} style={[styles.colDay, styles.thText, TABULAR_NUMS]}>
                {d}
              </Text>
            ))}
            <Text style={[styles.colMoney, styles.thText]}>Salary</Text>
            <Text style={[styles.colMoney, styles.thText]}>Deductions</Text>
            <Text style={[styles.colMoney, styles.thText]}>Projected Net</Text>
          </View>

          {staffList.map((emp) => {
            const net = emp.monthlySalary - emp.deductions;
            return (
              <Pressable
                key={emp.id}
                onPress={() => setSelectedEmployee(emp)}
                style={({ pressed }) => [
                  styles.tableRow,
                  styles.tableBodyRow,
                  pressed && { backgroundColor: COLORS.background },
                ]}
              >
                <View style={styles.colName}>
                  <Text style={styles.empLink}>{emp.name}</Text>
                  <Text style={styles.empDept}>{emp.department}</Text>
                </View>

                {emp.attendanceMatrix.map((code, i) => {
                  const badgeStyle =
                    code === 'P'
                      ? styles.codeP
                      : code === 'L'
                      ? styles.codeL
                      : code === 'A'
                      ? styles.codeA
                      : styles.codeI;
                  return (
                    <View key={`${emp.id}-${i}`} style={styles.colDay}>
                      <View style={[styles.codeBadge, badgeStyle]}>
                        <Text style={styles.codeText}>{code}</Text>
                      </View>
                    </View>
                  );
                })}

                <Text style={[styles.colMoney, styles.tdMoney, TABULAR_NUMS]}>
                  {formatNaira(emp.monthlySalary)}
                </Text>
                <Text
                  style={[
                    styles.colMoney,
                    styles.tdMoney,
                    TABULAR_NUMS,
                    emp.deductions > 0 && { color: COLORS.rose },
                  ]}
                >
                  {emp.deductions > 0 ? `-${formatNaira(emp.deductions)}` : '₦0'}
                </Text>
                <Text
                  style={[
                    styles.colMoney,
                    styles.tdMoney,
                    TABULAR_NUMS,
                    { fontWeight: '700', color: COLORS.navy },
                  ]}
                >
                  {formatNaira(net)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  const renderEmployees = () => (
    <View style={[styles.empGrid, isWide && styles.empGridWide]}>
      {staffList.map((emp) => (
        <Pressable
          key={emp.id}
          onPress={() => setSelectedEmployee(emp)}
          style={({ pressed }) => [
            styles.empCard,
            SHADOWS.card,
            isWide && styles.empCardWide,
            pressed && { borderColor: COLORS.navy },
          ]}
        >
          <View style={styles.empCardTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{emp.initials}</Text>
            </View>
            <StatusPill
              label={emp.status}
              tone={emp.status === 'Active' ? 'emerald' : 'amber'}
            />
          </View>
          <Text style={styles.empName}>{emp.name}</Text>
          <Text style={styles.empRole}>{emp.position}</Text>
          <Text style={styles.empMeta}>
            {emp.department} · {emp.location}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const renderDocuments = () => {
    const withGaps = staffList.filter((e) => e.missingDocs.length > 0);
    return (
      <View style={styles.sectionGap}>
        <View style={[styles.card, SHADOWS.card]}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>HR Documents</Text>
              <Text style={styles.mutedText}>
                Verified contracts, offer letters, NDAs, and ID copies
              </Text>
            </View>
            <StatusPill label={`${hrDocuments.length} files`} tone="navy" tabular />
          </View>

          {hrDocuments.length === 0 ? (
            <Text style={styles.mutedText}>No uploaded HR documents found for your account.</Text>
          ) : (
            hrDocuments.map((doc, idx) => (
              <View
                key={doc.id}
                style={[styles.docRow, idx < hrDocuments.length - 1 && styles.rowBorder]}
              >
                <View style={styles.docLeft}>
                  <FileText size={18} color={COLORS.navy} />
                  <View>
                    <Text style={styles.empLink}>{doc.title}</Text>
                    <Text style={styles.empDept}>
                      {doc.employeeName} · {doc.documentType}
                      {doc.uploadedAt ? ` · ${doc.uploadedAt}` : ''}
                    </Text>
                  </View>
                </View>
                <StatusPill label="Active" tone="emerald" />
              </View>
            ))
          )}
        </View>

        {withGaps.length > 0 && (
          <View style={[styles.card, SHADOWS.card]}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Document Gaps</Text>
                <Text style={styles.mutedText}>
                  Missing Contract, Offer Letter, NDA, or ID Copy records
                </Text>
              </View>
              <StatusPill label={`${withGaps.length} staff pending`} tone="amber" />
            </View>

            {withGaps.map((emp, idx) => (
              <Pressable
                key={emp.id}
                onPress={() => setSelectedEmployee(emp)}
                style={({ pressed }) => [
                  styles.docRow,
                  idx < withGaps.length - 1 && styles.rowBorder,
                  pressed && { backgroundColor: COLORS.background },
                ]}
              >
                <View style={styles.docLeft}>
                  <FileWarning size={18} color={COLORS.amberDark} />
                  <View>
                    <Text style={styles.empLink}>{emp.name}</Text>
                    <Text style={styles.empDept}>{emp.position}</Text>
                  </View>
                </View>
                <View style={styles.docPills}>
                  {emp.missingDocs.map((doc) => (
                    <StatusPill key={doc} label={`Missing: ${doc}`} tone="rose" />
                  ))}
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderLeave = () => (
    <View style={[styles.card, SHADOWS.card]}>
      <View style={styles.cardHeaderRow}>
        <View>
          <Text style={styles.cardTitle}>Leave Requests</Text>
          <Text style={styles.mutedText}>
            Approve or decline with a required reason
          </Text>
        </View>
        <StatusPill label={`${leaveRequests.length} requests`} tone="navy" tabular />
      </View>

      {leaveRequests.length === 0 ? (
        <Text style={styles.mutedText}>No leave requests found.</Text>
      ) : (
        leaveRequests.map((req, idx) => (
          <View
            key={req.id}
            style={[styles.docRow, idx < leaveRequests.length - 1 && styles.rowBorder]}
          >
            <View style={{ flex: 1, minWidth: 180, gap: 3 }}>
              <Text style={styles.empLink}>
                {req.employeeName} · {req.kind}
              </Text>
              <Text style={[styles.empDept, TABULAR_NUMS]}>
                {req.startDate} → {req.endDate}
              </Text>
              <Text style={styles.mutedText}>{req.reason}</Text>
              {!!req.reviewNotes && (
                <Text style={[styles.mutedText, { color: COLORS.rose }]}>
                  Note: {req.reviewNotes}
                </Text>
              )}
            </View>

            {req.status === 'pending' && user.isAdmin ? (
              <View style={styles.docPills}>
                <Pressable
                  onPress={() => reviewLeave(req.id, 'approve')}
                  style={styles.approveMiniBtn}
                >
                  <Check size={14} color={COLORS.textInverse} />
                  <Text style={styles.approveMiniText}>Approve</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDeclineLeaveId(req.id)}
                  style={styles.declineMiniBtn}
                >
                  <X size={14} color={COLORS.rose} />
                  <Text style={styles.declineMiniText}>Decline</Text>
                </Pressable>
              </View>
            ) : (
              <StatusPill
                label={req.status}
                tone={
                  req.status === 'approved'
                    ? 'emerald'
                    : req.status === 'rejected'
                    ? 'rose'
                    : 'amber'
                }
              />
            )}
          </View>
        ))
      )}
    </View>
  );

  const renderNotices = () => {
    const publishedOnly = hrAnnouncements.filter((a) => a.isPublished);
    return (
      <View style={styles.sectionGap}>
        {publishedOnly.length === 0 ? (
          <View style={[styles.card, SHADOWS.card, styles.emptySubCard]}>
            <Text style={styles.cardTitle}>News & Notices</Text>
            <Text style={styles.mutedText}>
              No published HR announcements yet. Unpublished drafts are hidden.
            </Text>
          </View>
        ) : (
          publishedOnly.map((item) => (
            <View key={item.id} style={[styles.card, SHADOWS.card]}>
              <View style={styles.kudosTop}>
                <View style={styles.kudosBadge}>
                  <Megaphone size={14} color={COLORS.navy} />
                  <Text style={[styles.kudosBadgeText, { color: COLORS.navy }]}>
                    {item.pinned ? 'Pinned · ' : ''}
                    {item.priority}
                  </Text>
                </View>
                <Text style={styles.mutedText}>{item.createdAt}</Text>
              </View>
              <Text style={styles.kudosTitle}>{item.title}</Text>
              <Text style={styles.kudosBody}>{item.body}</Text>
            </View>
          ))
        )}
      </View>
    );
  };

  const renderKudos = () => (
    <View style={styles.sectionGap}>
      {KUDOS_FEED.map((item) => (
        <View key={item.id} style={[styles.card, SHADOWS.card]}>
          <View style={styles.kudosTop}>
            <View style={styles.kudosBadge}>
              <Award size={15} color={COLORS.emeraldDark} />
              <Text style={styles.kudosBadgeText}>{item.badge}</Text>
            </View>
            <Text style={styles.mutedText}>{item.timeAgo}</Text>
          </View>
          <Text style={styles.kudosTitle}>
            {item.from} recognized {item.to}
          </Text>
          <Text style={styles.kudosBody}>{item.message}</Text>
        </View>
      ))}
    </View>
  );

  const renderGenericSubTab = (tabName: HRTab) => (
    <View style={[styles.card, SHADOWS.card, styles.emptySubCard]}>
      <Text style={styles.cardTitle}>{tabName}</Text>
      <Text style={styles.mutedText}>
        All {tabName.toLowerCase()} records for Enovate Lab are synced and up to date.
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Human Resources</Text>
        <Text style={styles.subtitle}>
          Staff directory, attendance matrix, compliance documents, and recognition
        </Text>
      </View>

      <SubTabs tabs={HR_TABS} activeTab={activeTab} onSelect={setActiveTab} />

      {activeTab === 'Overview' && renderOverview()}
      {activeTab === 'Team Calendar' && renderTeamCalendar()}
      {activeTab === 'Employees' && renderEmployees()}
      {activeTab === 'Leave' && renderLeave()}
      {activeTab === 'Documents' && renderDocuments()}
      {activeTab === 'Kudos' && renderKudos()}
      {activeTab === 'Notices' && renderNotices()}
      {!['Overview', 'Team Calendar', 'Employees', 'Leave', 'Documents', 'Kudos', 'Notices'].includes(activeTab) &&
        renderGenericSubTab(activeTab)}

      <DeclineReasonModal
        visible={!!declineLeaveId}
        title="Decline Leave Request"
        subtitle="A reason is required and will be saved to Operations Hub."
        onClose={() => setDeclineLeaveId(null)}
        onConfirmDecline={async (reason) => {
          if (declineLeaveId) {
            await reviewLeave(declineLeaveId, 'reject', reason);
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
  sectionGap: { gap: 14 },
  gridRow: { gap: 14 },
  gridRowWide: { flexDirection: 'row' },
  flexOne: { flex: 1 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardLabel: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  bigStat: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 34,
    color: COLORS.navy,
    marginBottom: 4,
  },
  mutedText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  milestoneList: { gap: 6, marginTop: 4 },
  milestoneItem: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  cardHeaderRow: {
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
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  tableHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableBodyRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSubtle,
    minHeight: 54,
  },
  thText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12,
    color: COLORS.textMuted,
  },
  colName: { width: 170, paddingRight: 10 },
  colDay: { width: 34, alignItems: 'center', textAlign: 'center' },
  colMoney: { width: 112, textAlign: 'right', paddingLeft: 8 },
  empLink: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.navy,
  },
  empDept: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  codeBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeP: { backgroundColor: COLORS.emeraldSoft },
  codeL: { backgroundColor: COLORS.amberSoft },
  codeA: { backgroundColor: COLORS.roseSoft },
  codeI: { backgroundColor: COLORS.surfaceSubtle },
  codeText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  tdMoney: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  empGrid: { gap: 12 },
  empGridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  empCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    gap: 6,
  },
  empCardWide: { width: '48.8%' },
  empCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textInverse,
  },
  empName: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  empRole: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  empMeta: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  docRow: {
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
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  docPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  kudosTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  kudosBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  kudosBadgeText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12,
    color: COLORS.emeraldDark,
  },
  kudosTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  kudosBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  emptySubCard: {
    gap: 6,
    paddingVertical: 28,
  },
  approveMiniBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.emerald,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  approveMiniText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.textInverse,
  },
  declineMiniBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  declineMiniText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.rose,
  },
});
