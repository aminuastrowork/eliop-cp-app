import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Activity,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
} from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { HeroClockInCard } from '../components/attendance/HeroClockInCard';
import { StatusPill } from '../components/common/StatusPill';

export function DashboardScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;
  const {
    user,
    tasks,
    toggleTask,
    setLogTaskOpen,
    setActiveModule,
    elapsedSeconds,
  } = useEliop();

  const firstName = user.name.split(' ')[0] || 'Aminu';
  const loggedHours = (elapsedSeconds / 3600).toFixed(1);
  const workloadPct = Math.min(100, Math.round((elapsedSeconds / 3600 / 40) * 100));

  const focusTasks = tasks.filter((t) => !t.completed).slice(0, 4);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Greeting */}
      <View style={styles.greetingBlock}>
        <Text style={styles.greeting}>Hallo, {firstName} 👋</Text>
        <Text style={styles.greetingSub}>
          Ready for a productive day at Enovate Lab
        </Text>
      </View>

      {/* Hero Clock-In Card */}
      <HeroClockInCard showShiftHistoryLink />

      {/* 4 Quick Action Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickRow}
      >
        <Pressable
          onPress={() => setLogTaskOpen(true)}
          style={({ pressed }) => [styles.quickPill, styles.quickPillPrimary, pressed && { opacity: 0.9 }]}
        >
          <Plus size={16} color={COLORS.textInverse} />
          <Text style={[styles.quickText, { color: COLORS.textInverse }]}>New Task</Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveModule('attendance')}
          style={({ pressed }) => [styles.quickPill, pressed && styles.quickPressed]}
        >
          <Clock size={16} color={COLORS.navy} />
          <Text style={styles.quickText}>Attendance</Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveModule('hr')}
          style={({ pressed }) => [styles.quickPill, pressed && styles.quickPressed]}
        >
          <CalendarOff size={16} color={COLORS.navy} />
          <Text style={styles.quickText}>Leave</Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveModule('activity')}
          style={({ pressed }) => [styles.quickPill, pressed && styles.quickPressed]}
        >
          <Activity size={16} color={COLORS.navy} />
          <Text style={styles.quickText}>Log Activity</Text>
        </Pressable>
      </ScrollView>

      {/* 2-Column KPI Strip */}
      <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
        <View style={[styles.kpiCard, SHADOWS.card]}>
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiTitle}>My Workload</Text>
            <StatusPill label="Weekly" tone="slate" />
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS]}>{loggedHours} / 40h</Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(4, workloadPct)}%`, backgroundColor: COLORS.navy },
              ]}
            />
          </View>
          <Text style={styles.kpiFoot}>Updates live with active shift timer</Text>
        </View>

        <Pressable
          onPress={() => setActiveModule('okr')}
          style={[styles.kpiCard, SHADOWS.card]}
        >
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiTitle}>Q3 OKRs</Text>
            <StatusPill label="On Track" tone="emerald" />
          </View>
          <Text style={[styles.kpiValue, TABULAR_NUMS]}>59%</Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: '59%', backgroundColor: COLORS.emerald },
              ]}
            />
          </View>
          <Text style={styles.kpiFoot}>3 active objectives · Q3 2026</Text>
        </Pressable>
      </View>

      {/* Today's Focus Card */}
      <View style={[styles.focusCard, SHADOWS.card]}>
        <View style={styles.focusHeader}>
          <View>
            <Text style={styles.focusTitle}>Today&apos;s Focus</Text>
            <Text style={styles.focusSub}>High-priority items assigned to you</Text>
          </View>
          <Pressable
            onPress={() => setActiveModule('board')}
            style={styles.allTasksLink}
          >
            <Text style={styles.allTasksText}>All tasks</Text>
            <ArrowRight size={15} color={COLORS.navy} />
          </Pressable>
        </View>

        {focusTasks.length === 0 ? (
          <Text style={styles.emptyFocus}>All focus tasks completed for today.</Text>
        ) : (
          focusTasks.map((task, idx) => (
            <Pressable
              key={task.id}
              onPress={() => toggleTask(task.id)}
              style={({ pressed }) => [
                styles.taskRow,
                idx < focusTasks.length - 1 && styles.taskRowBorder,
                pressed && { backgroundColor: COLORS.background },
              ]}
            >
              {task.completed ? (
                <CheckCircle2 size={20} color={COLORS.emerald} />
              ) : (
                <Circle size={20} color={COLORS.borderStrong} />
              )}
              <View style={styles.taskBody}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.completed && styles.taskCompleted,
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={styles.taskMeta}>
                  {task.board} · {task.dueLabel}
                </Text>
              </View>
              <StatusPill
                label={task.priority}
                tone={task.priority === 'High' ? 'rose' : 'slate'}
              />
            </Pressable>
          ))
        )}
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
  greetingBlock: {
    gap: 4,
  },
  greeting: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 26,
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  greetingSub: {
    fontFamily: FONTS.regular,
    fontSize: 14.5,
    color: COLORS.textSecondary,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 2,
  },
  quickPill: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickPillPrimary: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  quickPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  quickText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.navy,
  },
  kpiGrid: {
    gap: 14,
  },
  kpiGridWide: {
    flexDirection: 'row',
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    gap: 10,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  kpiValue: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  kpiFoot: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  focusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  focusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  focusTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  focusSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  allTasksLink: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
  },
  allTasksText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.navy,
  },
  taskRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  taskRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  taskBody: {
    flex: 1,
  },
  taskTitle: {
    fontFamily: FONTS.medium,
    fontWeight: '500',
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  taskMeta: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  emptyFocus: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    paddingVertical: 12,
  },
});
