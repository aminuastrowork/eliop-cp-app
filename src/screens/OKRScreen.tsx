import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { StatusPill } from '../components/common/StatusPill';
import { SubTabs } from '../components/common/SubTabs';

const OKR_TABS = ['Q3 2026', 'All Objectives', 'My OKRs'] as const;
type OKRTab = (typeof OKR_TABS)[number];

export function OKRScreen() {
  const { okrs, user } = useEliop();
  const [tab, setTab] = useState<OKRTab>('Q3 2026');

  const list =
    tab === 'My OKRs' ? okrs.filter((o) => o.owner.includes(user.name.split(' ')[0])) : okrs;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>OKR Manager</Text>
        <Text style={styles.subtitle}>
          Quarterly company objectives and measurable key results
        </Text>
      </View>

      <SubTabs tabs={OKR_TABS} activeTab={tab} onSelect={setTab} />

      <View style={styles.list}>
        {list.map((okr) => {
          const isOverdue = okr.status === 'Overdue';
          return (
            <View key={okr.id} style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardTop}>
                <StatusPill
                  label={okr.status}
                  tone={isOverdue ? 'rose' : 'emerald'}
                />
                <Text style={[styles.pctText, TABULAR_NUMS]}>
                  {okr.progress}%
                </Text>
              </View>

              <Text style={styles.objective}>{okr.objective}</Text>
              <Text style={styles.owner}>
                Owner: {okr.owner} · {okr.quarter}
              </Text>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${okr.progress}%`,
                      backgroundColor: isOverdue ? COLORS.rose : COLORS.emerald,
                    },
                  ]}
                />
              </View>

              <View style={styles.krList}>
                {okr.keyResults.map((kr) => (
                  <View key={kr.title} style={styles.krRow}>
                    <Text style={styles.krTitle}>{kr.title}</Text>
                    <Text style={[styles.krPct, TABULAR_NUMS]}>
                      {kr.progress}%
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>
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
  list: { gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pctText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  objective: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 16.5,
    color: COLORS.textPrimary,
  },
  owner: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    overflow: 'hidden',
    marginVertical: 4,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  krList: {
    marginTop: 4,
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  krRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  krTitle: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  krPct: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.navy,
  },
});
