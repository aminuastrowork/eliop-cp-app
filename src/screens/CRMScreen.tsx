import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Building2, Mail, Phone } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { formatNaira } from '../utils/geo';
import { StatusPill } from '../components/common/StatusPill';
import { SubTabs } from '../components/common/SubTabs';

const CRM_TABS = ['Contacts', 'Sales Pipeline'] as const;
type CRMTab = (typeof CRM_TABS)[number];

const STAGES = ['Qualified', 'Proposal', 'Negotiation', 'Won'] as const;

export function CRMScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;
  const [tab, setTab] = useState<CRMTab>('Contacts');
  const { crmContacts } = useEliop();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>CRM & Sales</Text>
        <Text style={styles.subtitle}>
          Partner relationships, institutional leads, and active deal pipeline
        </Text>
      </View>

      <SubTabs tabs={CRM_TABS} activeTab={tab} onSelect={setTab} />

      {tab === 'Contacts' ? (
        <View style={[styles.grid, isWide && styles.gridWide]}>
          {crmContacts.map((c) => (
            <View
              key={c.id}
              style={[styles.card, SHADOWS.card, isWide && styles.cardWide]}
            >
              <View style={styles.topRow}>
                <StatusPill
                  label={c.stage}
                  tone={c.stage === 'Won' ? 'emerald' : c.stage === 'Negotiation' ? 'amber' : 'navy'}
                />
                <Text style={[styles.dealVal, TABULAR_NUMS]}>
                  {formatNaira(c.valueNgn)}
                </Text>
              </View>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.role}>{c.role}</Text>
              <View style={styles.metaList}>
                <View style={styles.metaRow}>
                  <Building2 size={14} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{c.organization}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Mail size={14} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{c.email}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Phone size={14} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{c.phone}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.pipelineRow}>
            {STAGES.map((stage) => {
              const deals = crmContacts.filter((c) => c.stage === stage);
              const total = deals.reduce((sum, d) => sum + d.valueNgn, 0);
              return (
                <View key={stage} style={[styles.stageCol, SHADOWS.card]}>
                  <View style={styles.stageHead}>
                    <Text style={styles.stageTitle}>{stage}</Text>
                    <Text style={[styles.stageTotal, TABULAR_NUMS]}>
                      {formatNaira(total)}
                    </Text>
                  </View>
                  {deals.map((d) => (
                    <View key={d.id} style={styles.dealCard}>
                      <Text style={styles.dealOrg}>{d.organization}</Text>
                      <Text style={styles.dealOwner}>{d.name}</Text>
                      <Text style={[styles.dealAmount, TABULAR_NUMS]}>
                        {formatNaira(d.valueNgn)}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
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
  grid: { gap: 14 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  cardWide: { width: '48.8%' },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dealVal: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 14,
    color: COLORS.navy,
  },
  name: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  role: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  metaList: { gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  pipelineRow: {
    flexDirection: 'row',
    gap: 14,
    paddingBottom: 10,
  },
  stageCol: {
    width: 260,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  stageHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  stageTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  stageTotal: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12.5,
    color: COLORS.emeraldDark,
  },
  dealCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 4,
  },
  dealOrg: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  dealOwner: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  dealAmount: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 13.5,
    color: COLORS.navy,
    marginTop: 4,
  },
});
