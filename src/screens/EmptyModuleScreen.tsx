import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { ModuleId } from '../types/eliop';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme/tokens';
import { ModuleIcon } from '../components/common/ModuleIcon';
import { SubTabs } from '../components/common/SubTabs';

interface ModuleConfig {
  title: string;
  subtitle: string;
  iconName: string;
  tabs: readonly string[];
  emptyTitle: string;
  emptyBody: string;
  ctaLabel: string;
}

const MODULE_META: Record<
  Extract<
    ModuleId,
    | 'projects'
    | 'grants'
    | 'finance'
    | 'invoices'
    | 'receipts'
    | 'learning'
    | 'assets'
    | 'one_on_ones'
    | 'activity'
  >,
  ModuleConfig
> = {
  projects: {
    title: 'Projects',
    subtitle: 'Track client deliverables, internal builds, and milestones',
    iconName: 'FolderKanban',
    tabs: ['Active', 'Archived', 'Templates'],
    emptyTitle: 'No active project workspaces yet',
    emptyBody: 'Create a project workspace to group tasks, files, and team milestones.',
    ctaLabel: 'New Project',
  },
  grants: {
    title: 'Grants',
    subtitle: 'Institutional funding pipeline, compliance, and reporting',
    iconName: 'Award',
    tabs: ['Pipeline', 'Submitted', 'Reporting'],
    emptyTitle: 'No grant applications logged',
    emptyBody: 'Start tracking donor proposals, submission deadlines, and award disbursements.',
    ctaLabel: 'Add Grant',
  },
  finance: {
    title: 'Finance',
    subtitle: 'Budgets, cashflow summaries, and operational ledgers',
    iconName: 'Landmark',
    tabs: ['Overview', 'Budgets', 'Ledger'],
    emptyTitle: 'Finance ledger ready for Q4 reconciliation',
    emptyBody: 'Record a budget line or import monthly bank statements to begin.',
    ctaLabel: 'Record Entry',
  },
  invoices: {
    title: 'Invoices',
    subtitle: 'Partner billing, retainers, and payment status',
    iconName: 'FileText',
    tabs: ['All Invoices', 'Drafts', 'Paid'],
    emptyTitle: 'No pending invoices',
    emptyBody: 'Generate a branded Enovate Lab invoice for training or consulting partners.',
    ctaLabel: 'Create Invoice',
  },
  receipts: {
    title: 'Receipts',
    subtitle: 'Expense reimbursements and verified vendor receipts',
    iconName: 'Receipt',
    tabs: ['Pending Review', 'Approved', 'All'],
    emptyTitle: 'No unverified receipts',
    emptyBody: 'Upload an expense receipt to route it to Finance for reimbursement.',
    ctaLabel: 'Upload Receipt',
  },
  learning: {
    title: 'Learning',
    subtitle: 'Internal playbooks, engineering guides, and staff courses',
    iconName: 'BookOpen',
    tabs: ['Library', 'Assigned', 'Completed'],
    emptyTitle: 'Your learning queue is clear',
    emptyBody: 'Browse Enovate Lab technical playbooks or add a new team resource.',
    ctaLabel: 'Add Resource',
  },
  assets: {
    title: 'Assets',
    subtitle: 'Laptops, office equipment, and hardware assignments',
    iconName: 'Laptop',
    tabs: ['All Assets', 'Assigned', 'Maintenance'],
    emptyTitle: 'No unallocated hardware requests',
    emptyBody: 'Register a new workstation, router, or lab equipment serial number.',
    ctaLabel: 'Register Asset',
  },
  one_on_ones: {
    title: 'My 1:1s',
    subtitle: 'Check-ins, coaching notes, and action items with leadership',
    iconName: 'MessageSquare',
    tabs: ['Upcoming', 'Past Notes', 'Action Items'],
    emptyTitle: 'No upcoming 1:1s scheduled',
    emptyBody: 'Schedule a check-in with Ahmed Idris and add your talking points.',
    ctaLabel: 'Schedule 1:1',
  },
  activity: {
    title: 'Activity',
    subtitle: 'Daily engineering logs and operational updates',
    iconName: 'Activity',
    tabs: ['My Stream', 'Team Feed'],
    emptyTitle: 'No activity logged today',
    emptyBody: 'Log a quick update on what you shipped or unblocked today.',
    ctaLabel: 'Log Activity',
  },
};

export function EmptyModuleScreen({
  moduleId,
}: {
  moduleId: keyof typeof MODULE_META;
}) {
  const cfg = MODULE_META[moduleId];
  const [tab, setTab] = useState(cfg.tabs[0]);
  const [triggered, setTriggered] = useState(false);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>{cfg.title}</Text>
        <Text style={styles.subtitle}>{cfg.subtitle}</Text>
      </View>

      <SubTabs tabs={cfg.tabs} activeTab={tab} onSelect={setTab} />

      <View style={styles.emptyCard}>
        <View style={[styles.iconCircle, SHADOWS.card]}>
          <ModuleIcon name={cfg.iconName} size={24} color={COLORS.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>{cfg.emptyTitle}</Text>
        <Text style={styles.emptyBody}>{cfg.emptyBody}</Text>

        <Pressable
          onPress={() => setTriggered(true)}
          style={({ pressed }) => [styles.ctaBtn, pressed && { opacity: 0.9 }]}
        >
          <Plus size={16} color={COLORS.textInverse} />
          <Text style={styles.ctaText}>{cfg.ctaLabel}</Text>
        </Pressable>

        {triggered && (
          <Text style={styles.feedback}>
            Ready — {cfg.ctaLabel} workflow initialized for {tab}.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: {
    padding: 20,
    paddingBottom: 36,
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
  emptyCard: {
    backgroundColor: 'rgba(241, 245, 249, 0.55)',
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    maxWidth: 420,
    lineHeight: 20,
  },
  ctaBtn: {
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  ctaText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
  feedback: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.emeraldDark,
    marginTop: 6,
  },
});
