import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Clock, LogOut, Plus, Search } from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { NAV_ITEMS } from '../../data/mockData';
import { COLORS, FONTS, RADII } from '../../theme/tokens';
import { ModuleIcon } from '../common/ModuleIcon';
import { ResponsiveModal } from './ResponsiveModal';

export function GlobalSearchModal() {
  const {
    isSearchOpen,
    setSearchOpen,
    setActiveModule,
    setSelectedEmployee,
    setLogTaskOpen,
    clockInTimestamp,
    confirmClockIn,
    clockOut,
    tasks,
    user,
    staffList,
    participants,
  } = useEliop();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const isClockedIn = clockInTimestamp !== null;

  const showClockAction =
    !q || 'clock in'.includes(q) || 'clock out'.includes(q) || 'shift'.includes(q);
  const showLogTaskAction =
    !q || 'log task'.includes(q) || 'new task'.includes(q) || 'task'.includes(q);

  const matchedModules = useMemo(
    () =>
      NAV_ITEMS.filter((item) => {
        if (item.id === 'admin' && !user.isAdmin) return false;
        return !q ? item.section === 'Core' : item.label.toLowerCase().includes(q);
      }).slice(0, 6),
    [q, user.isAdmin]
  );

  const matchedEmployees = useMemo(
    () =>
      q
        ? staffList
            .filter(
              (e) =>
                e.name.toLowerCase().includes(q) ||
                e.department.toLowerCase().includes(q) ||
                e.position.toLowerCase().includes(q)
            )
            .slice(0, 4)
        : [],
    [q, staffList]
  );

  const matchedTasks = useMemo(
    () =>
      q ? tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 4) : [],
    [q, tasks]
  );

  const matchedParticipants = useMemo(
    () =>
      q
        ? participants
            .filter(
              (p) =>
                p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
            )
            .slice(0, 3)
        : [],
    [q, participants]
  );

  const handleClose = () => {
    setQuery('');
    setSearchOpen(false);
  };

  return (
    <ResponsiveModal
      visible={isSearchOpen}
      onClose={handleClose}
      title="Command Palette"
      subtitle="Jump to any module, search staff, or trigger quick actions."
      maxWidth={560}
    >
      <View style={styles.searchBar}>
        <Search size={18} color={COLORS.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search or jump to... (e.g. Aminu, Peter, HR, Clock In)"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          autoFocus
        />
      </View>

      {(showClockAction || showLogTaskAction) && (
        <>
          <Text style={styles.groupLabel}>Quick Actions</Text>
          {showClockAction && (
            <Pressable
              onPress={async () => {
                handleClose();
                if (isClockedIn) {
                  await clockOut();
                } else {
                  await confirmClockIn();
                }
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              {isClockedIn ? (
                <LogOut size={17} color={COLORS.rose} />
              ) : (
                <Clock size={17} color={COLORS.emeraldDark} />
              )}
              <Text style={styles.resultTitle}>
                {isClockedIn ? 'Clock Out Now' : 'Clock In (Enovate Lab HQ)'}
              </Text>
              <Text style={styles.resultMeta}>Action</Text>
            </Pressable>
          )}
          {showLogTaskAction && (
            <Pressable
              onPress={() => {
                handleClose();
                setLogTaskOpen(true);
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              <Plus size={17} color={COLORS.navy} />
              <Text style={styles.resultTitle}>Log New Task</Text>
              <Text style={styles.resultMeta}>Action</Text>
            </Pressable>
          )}
        </>
      )}

      {matchedModules.length > 0 && (
        <>
          <Text style={styles.groupLabel}>{q ? 'Modules' : 'Quick Jump'}</Text>
          {matchedModules.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                setActiveModule(item.id);
                handleClose();
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              <ModuleIcon name={item.iconName} size={17} color={COLORS.navy} />
              <Text style={styles.resultTitle}>{item.label}</Text>
              <Text style={styles.resultMeta}>{item.section}</Text>
            </Pressable>
          ))}
        </>
      )}

      {matchedEmployees.length > 0 && (
        <>
          <Text style={styles.groupLabel}>Team Members</Text>
          {matchedEmployees.map((emp) => (
            <Pressable
              key={emp.id}
              onPress={() => {
                handleClose();
                setSelectedEmployee(emp);
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              <View style={styles.miniAvatar}>
                <Text style={styles.miniAvatarText}>{emp.initials}</Text>
              </View>
              <Text style={styles.resultTitle}>{emp.name}</Text>
              <Text style={styles.resultMeta}>{emp.position}</Text>
            </Pressable>
          ))}
        </>
      )}

      {matchedTasks.length > 0 && (
        <>
          <Text style={styles.groupLabel}>Tasks</Text>
          {matchedTasks.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                setActiveModule('board');
                setSearchOpen(false);
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              <Text style={styles.resultTitle}>{t.title}</Text>
              <Text style={styles.resultMeta}>{t.board}</Text>
            </Pressable>
          ))}
        </>
      )}

      {matchedParticipants.length > 0 && (
        <>
          <Text style={styles.groupLabel}>Participants</Text>
          {matchedParticipants.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => {
                setActiveModule('participants');
                setSearchOpen(false);
              }}
              style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
            >
              <Text style={styles.resultTitle}>{p.name}</Text>
              <Text style={styles.resultMeta}>{p.code}</Text>
            </Pressable>
          ))}
        </>
      )}
    </ResponsiveModal>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 44,
  },
  groupLabel: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginTop: 8,
    marginBottom: 6,
  },
  resultRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
  },
  resultPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  resultTitle: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  resultMeta: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatarText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '700',
  },
});
