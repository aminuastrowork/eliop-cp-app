import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme/tokens';
import { SubTabs } from '../components/common/SubTabs';
import { StatusPill } from '../components/common/StatusPill';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const WORKPLAN_TABS = ['2026 Timeline', 'Active Programs', 'Completed'] as const;
type WorkplanTab = (typeof WORKPLAN_TABS)[number];

export function WorkplanScreen() {
  const { workplanItems } = useEliop();
  const [tab, setTab] = useState<WorkplanTab>('2026 Timeline');

  const items = workplanItems.filter((w) => {
    if (tab === 'Active Programs') return w.status === 'In Progress';
    if (tab === 'Completed') return w.status === 'Completed';
    return true;
  });

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>Workplan · 2026</Text>
        <Text style={styles.subtitle}>
          Annual Gantt timeline across programs and strategic initiatives
        </Text>
      </View>

      <SubTabs tabs={WORKPLAN_TABS} activeTab={tab} onSelect={setTab} />

      <View style={[styles.card, SHADOWS.card]}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={[styles.row, styles.headerRow]}>
              <Text style={[styles.colProgram, styles.th]}>Program / Project</Text>
              {MONTHS.map((m, i) => (
                <Text key={`${m}-${i}`} style={[styles.colMonth, styles.th]}>
                  {m}
                </Text>
              ))}
              <Text style={[styles.colStatus, styles.th]}>Status</Text>
            </View>

            {items.map((item) => (
              <View key={item.id} style={[styles.row, styles.bodyRow]}>
                <View style={styles.colProgram}>
                  <Text style={styles.programTitle}>{item.program}</Text>
                  <Text style={styles.ownerText}>{item.owner}</Text>
                </View>

                {MONTHS.map((_, monthIdx) => {
                  const inSpan =
                    monthIdx >= item.startMonth && monthIdx <= item.endMonth;
                  const isStart = monthIdx === item.startMonth;
                  const isEnd = monthIdx === item.endMonth;
                  return (
                    <View key={monthIdx} style={styles.colMonth}>
                      {inSpan && (
                        <View
                          style={[
                            styles.barSegment,
                            { backgroundColor: item.color },
                            isStart && styles.barStart,
                            isEnd && styles.barEnd,
                          ]}
                        />
                      )}
                    </View>
                  );
                })}

                <View style={styles.colStatus}>
                  <StatusPill
                    label={item.status}
                    tone={
                      item.status === 'Completed'
                        ? 'emerald'
                        : item.status === 'In Progress'
                        ? 'navy'
                        : 'amber'
                    }
                  />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  headerRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bodyRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSubtle,
    minHeight: 56,
  },
  th: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12,
    color: COLORS.textMuted,
  },
  colProgram: {
    width: 210,
    paddingRight: 12,
  },
  colMonth: {
    width: 36,
    textAlign: 'center',
    justifyContent: 'center',
  },
  colStatus: {
    width: 110,
    paddingLeft: 12,
    alignItems: 'flex-end',
  },
  programTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  ownerText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  barSegment: {
    height: 14,
    width: '100%',
  },
  barStart: {
    borderTopLeftRadius: 7,
    borderBottomLeftRadius: 7,
  },
  barEnd: {
    borderTopRightRadius: 7,
    borderBottomRightRadius: 7,
  },
});
