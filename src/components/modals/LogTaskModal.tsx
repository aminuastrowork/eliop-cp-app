import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useEliop } from '../../context/EliopContext';
import { COLORS, FONTS, RADII } from '../../theme/tokens';
import { ResponsiveModal } from './ResponsiveModal';

const PRIORITIES = ['High', 'Medium', 'Low'] as const;
const BOARDS = ['General Tasks Board', 'CRM & Sales', 'OKR Manager', 'Kollet AI Board'];

export function LogTaskModal() {
  const { isLogTaskOpen, setLogTaskOpen, addTask, user } = useEliop();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [board, setBoard] = useState(BOARDS[0]);
  const [dueLabel, setDueLabel] = useState('Today, 5:00 PM');

  const handleSave = () => {
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      priority,
      board,
      dueLabel: dueLabel.trim() || 'Today',
      assignee: user.name,
    });
    setTitle('');
    setPriority('High');
    setLogTaskOpen(false);
  };

  return (
    <ResponsiveModal
      visible={isLogTaskOpen}
      onClose={() => setLogTaskOpen(false)}
      title="Log New Task"
      subtitle="Add an actionable item to your focus list and board."
    >
      <View style={styles.field}>
        <Text style={styles.label}>Task Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Follow up with Digiplus lead"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          autoFocus
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Priority</Text>
        <View style={styles.pillRow}>
          {PRIORITIES.map((p) => {
            const active = priority === p;
            return (
              <Pressable
                key={p}
                onPress={() => setPriority(p)}
                style={[styles.choicePill, active && styles.choicePillActive]}
              >
                <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{p}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Board</Text>
        <View style={styles.pillRow}>
          {BOARDS.map((b) => {
            const active = board === b;
            return (
              <Pressable
                key={b}
                onPress={() => setBoard(b)}
                style={[styles.choicePill, active && styles.choicePillActive]}
              >
                <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{b}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Due Time / Date</Text>
        <TextInput
          value={dueLabel}
          onChangeText={setDueLabel}
          placeholder="Today, 5:00 PM"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => setLogTaskOpen(false)}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
        >
          <Text style={styles.saveText}>Create Task</Text>
        </Pressable>
      </View>
    </ResponsiveModal>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    fontFamily: FONTS.medium,
    fontWeight: '500',
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choicePill: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  choicePillActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  choiceText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  choiceTextActive: {
    color: COLORS.textInverse,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  saveBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
});
