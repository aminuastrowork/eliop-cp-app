import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Plus } from 'lucide-react-native';
import { useEliop } from '../context/EliopContext';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS } from '../theme/tokens';
import { SubTabs } from '../components/common/SubTabs';
import { StatusPill } from '../components/common/StatusPill';

const BOARD_TABS = [
  'All Boards',
  'General Tasks Board',
  'Live Procurement',
  'Tenders & Grants',
  'Kollet AI Board',
] as const;

type BoardTab = (typeof BOARD_TABS)[number];

export function BoardsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= BREAKPOINTS.tablet;
  const [tab, setTab] = useState<string>('All Boards');
  const { setLogTaskOpen, boards } = useEliop();

  const boardTabs = ['All Boards', ...boards.map((b) => b.title)] as const;
  const activeBoard = boards.find((b) => b.title === tab);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Boards</Text>
          <Text style={styles.subtitle}>
            Kanban workflows across operations, procurement, grants, and AI
          </Text>
        </View>
        <Pressable
          onPress={() => setLogTaskOpen(true)}
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.9 }]}
        >
          <Plus size={16} color={COLORS.textInverse} />
          <Text style={styles.addBtnText}>New Card</Text>
        </Pressable>
      </View>

      <SubTabs tabs={boardTabs} activeTab={tab} onSelect={setTab} />

      {!activeBoard ? (
        <View style={[styles.grid, isWide && styles.gridWide]}>
          {boards.map((board) => {
            const totalItems = board.columns.reduce((acc, c) => acc + c.items.length, 0);
            return (
              <Pressable
                key={board.id}
                onPress={() => setTab(board.title as BoardTab)}
                style={({ pressed }) => [
                  styles.boardCard,
                  SHADOWS.card,
                  isWide && styles.boardCardWide,
                  { borderTopWidth: 4, borderTopColor: board.accentColor },
                  pressed && { opacity: 0.92 },
                ]}
              >
                <View style={styles.boardTop}>
                  <Text style={styles.boardTitle}>{board.title}</Text>
                  <StatusPill label={`${totalItems} cards`} tone="slate" tabular />
                </View>
                <Text style={styles.boardDesc}>{board.description}</Text>

                <View style={styles.colPreviewRow}>
                  {board.columns.map((col) => (
                    <View key={col.title} style={styles.colChip}>
                      <Text style={styles.colChipText}>
                        {col.title} ({col.items.length})
                      </Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.kanbanRow}>
            {activeBoard.columns.map((col) => (
              <View
                key={col.title}
                style={[
                  styles.kanbanCol,
                  SHADOWS.card,
                  { borderTopWidth: 3, borderTopColor: activeBoard.accentColor },
                ]}
              >
                <View style={styles.kanbanColHead}>
                  <Text style={styles.kanbanColTitle}>{col.title}</Text>
                  <StatusPill label={`${col.items.length}`} tone="slate" tabular />
                </View>
                {col.items.map((item) => (
                  <View key={item.id} style={styles.kanbanItem}>
                    <Text style={styles.kanbanItemTitle}>{item.title}</Text>
                    <View style={styles.kanbanMeta}>
                      <StatusPill label={item.tag} tone="navy" />
                      <View style={styles.assigneePill}>
                        <Text style={styles.assigneeText}>{item.assignee}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))}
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
  addBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtnText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.textInverse,
  },
  grid: { gap: 14 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  boardCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    gap: 10,
  },
  boardCardWide: { width: '48.8%' },
  boardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  boardTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 16.5,
    color: COLORS.textPrimary,
    flex: 1,
  },
  boardDesc: {
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  colPreviewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  colChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.sm,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  colChipText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  kanbanRow: {
    flexDirection: 'row',
    gap: 14,
    paddingBottom: 12,
  },
  kanbanCol: {
    width: 280,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  kanbanColHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  kanbanColTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  kanbanItem: {
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 10,
  },
  kanbanItemTitle: {
    fontFamily: FONTS.medium,
    fontWeight: '500',
    fontSize: 13.5,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  kanbanMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assigneePill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assigneeText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 10,
    color: COLORS.textInverse,
  },
});
