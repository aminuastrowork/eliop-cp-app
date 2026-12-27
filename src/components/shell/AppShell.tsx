import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Target,
  X,
} from 'lucide-react-native';
import { useEliop } from '../../context/EliopContext';
import { NAV_ITEMS } from '../../data/mockData';
import { BREAKPOINTS, COLORS, FONTS, RADII, SHADOWS } from '../../theme/tokens';
import { ModuleId, NavSection } from '../../types/eliop';
import { EliopLogo } from '../common/EliopLogo';
import { ModuleIcon } from '../common/ModuleIcon';
import { FloatingShiftPill } from '../attendance/FloatingShiftPill';
import { StatusPill } from '../common/StatusPill';

const SECTIONS: NavSection[] = ['Core', 'Execution', 'Growth & Comms', 'Operations'];

const MOBILE_TABS: { id: ModuleId | 'more'; label: string }[] = [
  { id: 'dashboard', label: 'Home' },
  { id: 'attendance', label: 'Attend' },
  { id: 'board', label: 'Tasks' },
  { id: 'okr', label: 'OKR' },
  { id: 'more', label: 'More' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= BREAKPOINTS.desktop;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const {
    activeModule,
    setActiveModule,
    user,
    isLiveConnected,
    signOut,
    setLogTaskOpen,
    setSearchOpen,
    setProfileOpen,
  } = useEliop();

  // Cmd+K / Ctrl+K shortcut on Web
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => item.id !== 'admin' || user.isAdmin
  );
  const activeNav = visibleNavItems.find((n) => n.id === activeModule);
  const remainingModules = visibleNavItems.filter(
    (item) => !['dashboard', 'attendance', 'board', 'okr'].includes(item.id)
  );

  const renderDesktopSidebar = () => {
    const sidebarWidth = sidebarCollapsed ? 72 : 240;
    return (
      <View style={[styles.sidebar, { width: sidebarWidth }]}>
        <View style={styles.sidebarHeader}>
          <EliopLogo compact={sidebarCollapsed} darkBackground />
          <Pressable
            onPress={() => setSidebarCollapsed((c) => !c)}
            accessibilityLabel="Toggle sidebar"
            style={({ pressed }) => [
              styles.collapseBtn,
              pressed && { backgroundColor: COLORS.navyHover },
            ]}
          >
            {sidebarCollapsed ? (
              <ChevronRight size={16} color={COLORS.navyTextMuted} />
            ) : (
              <ChevronLeft size={16} color={COLORS.navyTextMuted} />
            )}
          </Pressable>
        </View>

        <ScrollView
          style={styles.sidebarScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sidebarScrollContent}
        >
          {SECTIONS.map((section) => {
            const items = visibleNavItems.filter((i) => i.section === section);
            return (
              <View key={section} style={styles.sectionBlock}>
                {!sidebarCollapsed && (
                  <Text style={styles.sectionTitle}>{section}</Text>
                )}
                {items.map((item) => {
                  const isActive = activeModule === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setActiveModule(item.id)}
                      style={({ pressed, hovered }: any) => [
                        styles.navItem,
                        sidebarCollapsed && styles.navItemCollapsed,
                        isActive && styles.navItemActive,
                        (pressed || hovered) && !isActive && styles.navItemHover,
                      ]}
                    >
                      <ModuleIcon
                        name={item.iconName}
                        size={18}
                        color={isActive ? COLORS.emerald : '#cbd5e1'}
                      />
                      {!sidebarCollapsed && (
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.navLabel,
                            isActive && styles.navLabelActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.sidebarFooter}>
          <Pressable
            onPress={() => setProfileOpen(true)}
            style={({ pressed }) => [
              styles.userRow,
              sidebarCollapsed && { justifyContent: 'center' },
              pressed && { opacity: 0.85 },
            ]}
          >
            {user.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={styles.userAvatarImg} />
            ) : (
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{user.initials}</Text>
              </View>
            )}
            {!sidebarCollapsed && (
              <View style={styles.userMeta}>
                <Text numberOfLines={1} style={styles.userName}>
                  {user.name}
                </Text>
                <Text numberOfLines={1} style={styles.userEmail}>
                  {user.email}
                </Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={signOut}
            style={({ pressed }) => [
              styles.signOutBtn,
              sidebarCollapsed && { justifyContent: 'center', paddingHorizontal: 0 },
              pressed && { backgroundColor: COLORS.navyHover },
            ]}
          >
            <LogOut size={16} color="#cbd5e1" />
            {!sidebarCollapsed && (
              <Text style={styles.signOutText}>Sign Out</Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <View style={styles.layoutRow}>
        {isDesktop && renderDesktopSidebar()}

        <View style={styles.mainColumn}>
          {/* Top Header */}
          <View style={styles.topHeader}>
            <View style={styles.headerLeft}>
              {!isDesktop ? (
                <EliopLogo />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={styles.headerModuleTitle}>
                    {activeNav?.label ?? 'Dashboard'}
                  </Text>
                  <StatusPill
                    label={isLiveConnected ? 'Live DB' : 'Demo'}
                    tone={isLiveConnected ? 'emerald' : 'slate'}
                  />
                </View>
              )}
            </View>

            <View style={styles.headerRight}>
              {isDesktop ? (
                <Pressable
                  onPress={() => setSearchOpen(true)}
                  style={({ pressed }) => [
                    styles.searchTrigger,
                    pressed && { backgroundColor: COLORS.surfaceSubtle },
                  ]}
                >
                  <Search size={15} color={COLORS.textMuted} />
                  <Text style={styles.searchPlaceholder}>Search or jump to...</Text>
                  <View style={styles.kbdBadge}>
                    <Text style={styles.kbdText}>Cmd+K</Text>
                  </View>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => setSearchOpen(true)}
                  accessibilityLabel="Search"
                  style={styles.iconBtn}
                >
                  <Search size={20} color={COLORS.textSecondary} />
                </Pressable>
              )}

              <Pressable
                onPress={() => setLogTaskOpen(true)}
                style={({ pressed }) => [
                  styles.logTaskBtn,
                  pressed && { backgroundColor: COLORS.navyHover },
                ]}
              >
                <Plus size={16} color={COLORS.textInverse} />
                <Text style={styles.logTaskText}>Log task</Text>
              </Pressable>
            </View>
          </View>

          {/* Main Content */}
          <View style={styles.contentWrap}>
            {children}
            <FloatingShiftPill />
          </View>

          {/* Mobile Floating Bottom Tab Bar */}
          {!isDesktop && (
            <SafeAreaView edges={['bottom']} style={styles.bottomBarSafe}>
              <View style={[styles.bottomBar, SHADOWS.elevated]}>
                {MOBILE_TABS.map((tab) => {
                  const isMore = tab.id === 'more';
                  const isActive =
                    !isMore && activeModule === tab.id;
                  const color = isActive ? COLORS.navy : COLORS.textMuted;

                  const renderTabIcon = () => {
                    switch (tab.id) {
                      case 'dashboard':
                        return <Home size={20} color={color} />;
                      case 'attendance':
                        return <Clock size={20} color={color} />;
                      case 'board':
                        return <CheckSquare size={20} color={color} />;
                      case 'okr':
                        return <Target size={20} color={color} />;
                      default:
                        return <MoreHorizontal size={20} color={color} />;
                    }
                  };

                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => {
                        if (isMore) {
                          setMoreOpen(true);
                        } else {
                          setActiveModule(tab.id as ModuleId);
                        }
                      }}
                      style={styles.bottomTab}
                    >
                      {renderTabIcon()}
                      <Text
                        style={[
                          styles.bottomTabLabel,
                          isActive && styles.bottomTabLabelActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </SafeAreaView>
          )}
        </View>
      </View>

      {/* Mobile "More" Slide-Up Bottom Sheet */}
      <Modal
        visible={moreOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMoreOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMoreOpen(false)} />
          <View style={[styles.sheetCard, SHADOWS.elevated]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Pressable
                onPress={() => {
                  setMoreOpen(false);
                  setProfileOpen(true);
                }}
              >
                <Text style={styles.sheetTitle}>All Modules</Text>
                <Text style={styles.sheetSubtitle}>
                  {user.name} · Tap to open My Profile
                </Text>
              </Pressable>
              <Pressable onPress={() => setMoreOpen(false)} style={styles.iconBtn}>
                <X size={20} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetGrid}
            >
              {remainingModules.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setActiveModule(item.id);
                      setMoreOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.sheetGridItem,
                      isActive && styles.sheetGridItemActive,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <View
                      style={[
                        styles.sheetIconWrap,
                        isActive && { backgroundColor: COLORS.navy },
                      ]}
                    >
                      <ModuleIcon
                        name={item.iconName}
                        size={20}
                        color={isActive ? COLORS.textInverse : COLORS.navy}
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.sheetItemLabel,
                        isActive && { color: COLORS.navy, fontWeight: '600' },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              onPress={() => {
                setMoreOpen(false);
                signOut();
              }}
              style={styles.sheetSignOut}
            >
              <LogOut size={16} color={COLORS.rose} />
              <Text style={styles.sheetSignOutText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  layoutRow: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    backgroundColor: COLORS.navy,
    borderRightWidth: 1,
    borderRightColor: COLORS.navyDarkest,
    justifyContent: 'space-between',
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.navyDarkest,
  },
  collapseBtn: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarScroll: {
    flex: 1,
  },
  sidebarScrollContent: {
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  sectionBlock: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
    color: COLORS.navyTextMuted,
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    marginBottom: 2,
  },
  navItemCollapsed: {
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  navItemActive: {
    backgroundColor: COLORS.navyDarkest,
  },
  navItemHover: {
    backgroundColor: COLORS.navyHover,
  },
  navLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: '#cbd5e1',
  },
  navLabelActive: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    color: COLORS.textInverse,
  },
  sidebarFooter: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.navyDarkest,
    gap: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarImg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.emerald,
  },
  userAvatarText: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 13,
    color: COLORS.navyDarkest,
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.textInverse,
  },
  userEmail: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.navyTextMuted,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 38,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  signOutText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#e2e8f0',
  },
  mainColumn: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topHeader: {
    height: 64,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerModuleTitle: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchTrigger: {
    minWidth: 240,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  kbdBadge: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  kbdText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logTaskBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logTaskText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 13.5,
    color: COLORS.textInverse,
  },
  contentWrap: {
    flex: 1,
  },
  bottomBarSafe: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  bottomBar: {
    height: 64,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  bottomTab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  bottomTabLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  bottomTabLabelActive: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    color: COLORS.navy,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 20, 43, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.xxl,
    borderTopRightRadius: RADII.xxl,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '78%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  sheetSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 16,
  },
  sheetGridItem: {
    width: '31%',
    minHeight: 82,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 8,
  },
  sheetGridItemActive: {
    borderColor: COLORS.navy,
    backgroundColor: '#eef2ff',
  },
  sheetIconWrap: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetItemLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  sheetSignOut: {
    minHeight: 46,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  sheetSignOutText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.rose,
  },
});
