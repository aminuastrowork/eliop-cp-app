import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { StatusPill } from '../components/common/StatusPill';

export function ParticipantsScreen() {
  const { participants, participantsTotal } = useEliop();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
    );
  }, [query, participants]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.title}>Participants</Text>
          <Text style={styles.subtitle}>
            Registered program fellows, founders, and alumni
          </Text>
        </View>
        <StatusPill label={`${participantsTotal} participants`} tone="navy" tabular />
      </View>

      <View style={styles.searchWrap}>
        <Search size={16} color={COLORS.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, ENV ID, or email..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
      </View>

      <View style={[styles.listCard, SHADOWS.card]}>
        {filtered.map((p, idx) => (
          <View
            key={p.id}
            style={[
              styles.row,
              idx < filtered.length - 1 && styles.rowBorder,
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={styles.nameLine}>
                <Text style={styles.name}>{p.name}</Text>
                <Text style={[styles.code, TABULAR_NUMS]}>{p.code}</Text>
              </View>
              <Text style={styles.email}>
                {p.email} · {p.program} · {p.type} ({p.experienceLevel})
              </Text>
            </View>
            <StatusPill
              label={p.status}
              tone={
                p.status === 'Active'
                  ? 'emerald'
                  : p.status === 'Graduated'
                  ? 'navy'
                  : 'amber'
              }
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: {
    padding: 20,
    paddingBottom: 96,
    gap: 16,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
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
    marginTop: 2,
  },
  searchWrap: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  listCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
  },
  row: {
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
  rowLeft: { flex: 1, minWidth: 200, gap: 4 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  code: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.navy,
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  email: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
});
