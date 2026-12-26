import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Plus } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS, TABULAR_NUMS } from '../theme/tokens';
import { SubTabs } from '../components/common/SubTabs';
import { StatusPill } from '../components/common/StatusPill';
import { ResponsiveModal } from '../components/modals/ResponsiveModal';

const SOCIAL_TABS = ['Calendar · Dec 2026', 'Scheduled Queue'] as const;
type SocialTab = (typeof SOCIAL_TABS)[number];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Dec 1, 2026 is a Tuesday -> 1 leading blank cell (Mon)
const CALENDAR_CELLS: (number | null)[] = [
  null,
  ...Array.from({ length: 31 }, (_, i) => i + 1),
  null,
  null,
  null,
];

export function SocialScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;
  const { socialPosts, addSocialPost } = useEliop();
  const [tab, setTab] = useState<SocialTab>('Calendar · Dec 2026');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [dayText, setDayText] = useState('26');
  const [platform, setPlatform] = useState<'LinkedIn' | 'X' | 'Instagram'>('LinkedIn');

  const handleCreate = () => {
    const parsedDay = Math.min(31, Math.max(1, Number(dayText) || 26));
    if (!title.trim()) return;
    addSocialPost({
      day: parsedDay,
      platform,
      title: title.trim(),
      status: 'Scheduled',
    });
    setTitle('');
    setModalOpen(false);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Social Media</Text>
          <Text style={styles.subtitle}>
            December 2026 content calendar & publishing schedule
          </Text>
        </View>
        <Pressable
          onPress={() => setModalOpen(true)}
          style={({ pressed }) => [styles.newPostBtn, pressed && { opacity: 0.9 }]}
        >
          <Plus size={16} color={COLORS.textInverse} />
          <Text style={styles.newPostText}>New post</Text>
        </Pressable>
      </View>

      <SubTabs tabs={SOCIAL_TABS} activeTab={tab} onSelect={setTab} />

      {tab === 'Calendar · Dec 2026' ? (
        <View style={[styles.card, SHADOWS.card]}>
          <View style={styles.weekRow}>
            {WEEKDAYS.map((d) => (
              <Text key={d} style={styles.weekdayLabel}>
                {d}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {CALENDAR_CELLS.map((day, idx) => {
              const posts = day ? socialPosts.filter((p) => p.day === day) : [];
              const isToday = day === 25;
              return (
                <View
                  key={idx}
                  style={[
                    styles.dayCell,
                    !day && styles.emptyCell,
                    isToday && styles.todayCell,
                    !isWide && styles.dayCellMobile,
                  ]}
                >
                  {day !== null && (
                    <>
                      <Text
                        style={[
                          styles.dayNum,
                          TABULAR_NUMS,
                          isToday && { color: COLORS.emeraldDark, fontWeight: '700' },
                        ]}
                      >
                        {day}
                      </Text>
                      {posts.map((p) => (
                        <View key={p.id} style={styles.postChip}>
                          <Text numberOfLines={1} style={styles.postChipText}>
                            {p.platform}: {p.title}
                          </Text>
                        </View>
                      ))}
                    </>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={[styles.card, SHADOWS.card]}>
          {socialPosts.map((p, idx) => (
            <View
              key={p.id}
              style={[
                styles.queueRow,
                idx < socialPosts.length - 1 && styles.rowBorder,
              ]}
            >
              <View style={styles.queueLeft}>
                <Text style={[styles.queueDate, TABULAR_NUMS]}>
                  Dec {p.day}, 2026 · {p.platform}
                </Text>
                <Text style={styles.queueTitle}>{p.title}</Text>
              </View>
              <StatusPill
                label={p.status}
                tone={
                  p.status === 'Published'
                    ? 'emerald'
                    : p.status === 'Scheduled'
                    ? 'navy'
                    : 'amber'
                }
              />
            </View>
          ))}
        </View>
      )}

      <ResponsiveModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Social Post"
        subtitle="Add a post to the December 2026 calendar."
        maxWidth={460}
      >
        <View style={styles.field}>
          <Text style={styles.label}>Post Title / Caption Hook</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Enovate Lab 2027 Fellowship Open"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>December Day (1–31)</Text>
          <TextInput
            value={dayText}
            onChangeText={setDayText}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Platform</Text>
          <View style={styles.platformRow}>
            {(['LinkedIn', 'X', 'Instagram'] as const).map((plat) => (
              <Pressable
                key={plat}
                onPress={() => setPlatform(plat)}
                style={[
                  styles.platPill,
                  platform === plat && styles.platPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.platText,
                    platform === plat && { color: COLORS.textInverse },
                  ]}
                >
                  {plat}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleCreate}
          style={[styles.saveBtn, !title.trim() && { opacity: 0.45 }]}
        >
          <Text style={styles.saveBtnText}>Schedule Post</Text>
        </Pressable>
      </ResponsiveModal>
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
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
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
  newPostBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  newPostText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.textInverse,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayLabel: {
    width: '14.28%',
    textAlign: 'center',
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 12,
    color: COLORS.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    minHeight: 82,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 6,
    gap: 4,
    backgroundColor: COLORS.surface,
  },
  dayCellMobile: {
    minHeight: 60,
    padding: 4,
  },
  emptyCell: {
    backgroundColor: COLORS.background,
  },
  todayCell: {
    backgroundColor: COLORS.emeraldSoft,
  },
  dayNum: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  postChip: {
    backgroundColor: COLORS.navy,
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  postChipText: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: COLORS.textInverse,
  },
  queueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  queueLeft: { flex: 1, gap: 3 },
  queueDate: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  queueTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  field: { marginBottom: 14 },
  label: {
    fontFamily: FONTS.medium,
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
  platformRow: { flexDirection: 'row', gap: 8 },
  platPill: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  platPillActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  platText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  saveBtn: {
    minHeight: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.textInverse,
  },
});
