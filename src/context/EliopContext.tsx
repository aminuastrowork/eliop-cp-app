import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  AttendanceExceptionItem,
  BoardSummary,
  CRMContact,
  DeviceResetRequest,
  Employee,
  GeoCheckResult,
  HRAnnouncementItem,
  HRDocumentItem,
  HQSettings,
  LeaveRequestItem,
  ModuleId,
  OKRItem,
  Participant,
  ShiftRecord,
  SocialPost,
  TaskItem,
  UserProfile,
  WorkplanItem,
} from '../types/eliop';
import {
  BOARDS,
  CRM_CONTACTS,
  DEFAULT_USER,
  EMPLOYEES,
  INITIAL_SHIFTS,
  INITIAL_SOCIAL_POSTS,
  INITIAL_TASKS,
  OKRS,
  PARTICIPANTS,
  WORKPLAN_ITEMS,
} from '../data/mockData';
import {
  calculateDistanceMeters,
  ENOVATE_HQ,
  formatShortTime,
  isAfterLateThreshold,
} from '../utils/geo';
import { resolveAdminAccess } from '../utils/auth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchLiveAttendanceExceptions,
  fetchLiveBoards,
  fetchLiveCRM,
  fetchLiveHRAnnouncements,
  fetchLiveHRDocuments,
  fetchLiveLeaveRequests,
  fetchLiveOfficeLocation,
  fetchLiveOKRs,
  fetchLiveParticipants,
  fetchLiveProfile,
  fetchLiveStaff,
  fetchLiveWorkplan,
  liveAttendancePunch,
  reviewLiveAttendanceException,
  reviewLiveLeaveRequest,
  setLiveOfficeLocation,
} from '../lib/eliop-api';
import {
  cancelWorkdayReminders,
  scheduleWorkdayReminders,
  sendTestReminderNow,
} from '../lib/notifications';
import { getBiometricStatus, promptBiometricVerify } from '../lib/biometrics';

const STORAGE_KEYS = {
  AUTH: '@eliop/auth',
  CLOCK_IN_MS: '@eliop/clock_in_ms',
  CLOCK_IN_DIST: '@eliop/clock_in_dist',
  DEVICE_NAME: '@eliop/device_name',
  HQ_SETTINGS: '@eliop/hq_settings',
  AVATAR_URI: '@eliop/avatar_uri',
  PASSWORD: '@eliop/password',
  IS_ADMIN: '@eliop/is_admin',
  SHIFTS: '@eliop/shifts',
  TASKS: '@eliop/tasks',
  SOCIAL: '@eliop/social_posts',
  REMINDER_ON: '@eliop/reminder_on',
} as const;

const DEFAULT_HQ_SETTINGS: HQSettings = {
  name: ENOVATE_HQ.name,
  latitude: ENOVATE_HQ.latitude,
  longitude: ENOVATE_HQ.longitude,
  radiusMeters: ENOVATE_HQ.radiusMeters,
  lateDeductionNgn: ENOVATE_HQ.lateDeductionNgn,
  officeHoursLabel: ENOVATE_HQ.officeHoursLabel,
};

const INITIAL_DEVICE_REQUESTS: DeviceResetRequest[] = [
  {
    id: 'dr-1',
    employeeName: 'Ibrahim Bello',
    employeeEmail: 'ibrahim@enovatelab.org',
    currentDevice: 'HP ProBook 450',
    requestedDevice: 'ThinkPad X1 Carbon',
    reason: 'Upgraded finance workstation',
    status: 'Pending',
    requestedAt: 'Today, 09:40',
  },
];

function getDefaultDeviceName(): string {
  if (Platform.OS === 'web') return 'Linux PC';
  if (Platform.OS === 'ios') return 'iPhone (Expo)';
  return 'Android Device';
}

interface EliopContextValue {
  isReady: boolean;
  isAuthenticated: boolean;
  isLiveConnected: boolean;
  user: UserProfile;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ ok: boolean; message?: string }>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;

  // Profile & Auth
  updateAvatarUri: (uri: string | null) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<{ ok: boolean; message: string }>;
  switchDemoRole: (isAdmin: boolean) => Promise<void>;

  // Clock-in & Geo-fence
  clockInTimestamp: number | null;
  clockInDistance: number | null;
  elapsedSeconds: number;
  now: Date;
  hqCoords: { latitude: number; longitude: number };
  hqSettings: HQSettings;
  isCheckingGeo: boolean;
  geoResult: GeoCheckResult | null;
  initiateClockInCheck: () => Promise<void>;
  setHqToCurrentLocation: () => Promise<void>;
  updateHqSettings: (next: Partial<HQSettings>) => Promise<void>;
  simulateWithinRangeCheck: () => void;
  cancelGeoCheck: () => void;
  confirmClockIn: () => Promise<void>;
  clockOut: () => Promise<void>;

  // Device
  deviceName: string;
  updateDeviceName: (newName: string, reason?: string) => Promise<void>;
  deviceRequests: DeviceResetRequest[];
  reviewDeviceRequest: (id: string, decision: 'Approved' | 'Rejected') => void;

  // Live / Synced Module Data
  staffList: Employee[];
  toggleEmployeeAdmin: (empId: string) => void;
  okrs: OKRItem[];
  boards: BoardSummary[];
  crmContacts: CRMContact[];
  participants: Participant[];
  participantsTotal: number;
  workplanItems: WorkplanItem[];
  leaveRequests: LeaveRequestItem[];
  attendanceExceptions: AttendanceExceptionItem[];
  hrDocuments: HRDocumentItem[];
  hrAnnouncements: HRAnnouncementItem[];
  reviewLeave: (id: string, action: 'approve' | 'reject', reason?: string) => Promise<void>;
  reviewException: (id: string, action: 'approve' | 'reject', reason?: string) => Promise<void>;

  // Workday Reminders & Biometrics
  reminderEnabled: boolean;
  reminderStatus: string;
  biometricStatus: string;
  toggleWorkdayReminders: (enabled: boolean) => Promise<void>;
  triggerTestReminder: () => Promise<string>;
  testBiometricVerify: () => Promise<string>;

  shifts: ShiftRecord[];
  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id' | 'completed'>) => void;
  toggleTask: (taskId: string) => void;
  socialPosts: SocialPost[];
  addSocialPost: (post: Omit<SocialPost, 'id'>) => void;

  // Modals
  isLogTaskOpen: boolean;
  setLogTaskOpen: (open: boolean) => void;
  isDeviceModalOpen: boolean;
  setDeviceModalOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isProfileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  selectedEmployee: Employee | null;
  setSelectedEmployee: (emp: Employee | null) => void;
}

const EliopContext = createContext<EliopContextValue | undefined>(undefined);

export function EliopProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [storedPassword, setStoredPassword] = useState<string>('eliop2026');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');

  const [clockInTimestamp, setClockInTimestamp] = useState<number | null>(null);
  const [clockInDistance, setClockInDistance] = useState<number | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [isCheckingGeo, setIsCheckingGeo] = useState(false);
  const [geoResult, setGeoResult] = useState<GeoCheckResult | null>(() => {
    const late = isAfterLateThreshold(new Date());
    return {
      status: 'within_range',
      distanceMeters: 47,
      message: `Within range (47 m / ${ENOVATE_HQ.radiusMeters} m radius)`,
      estimatedLateDeduction: late ? ENOVATE_HQ.lateDeductionNgn : 0,
      isLate: late,
    };
  });

  const [deviceName, setDeviceName] = useState<string>(getDefaultDeviceName());
  const [hqSettings, setHqSettings] = useState<HQSettings>(DEFAULT_HQ_SETTINGS);
  const [deviceRequests, setDeviceRequests] =
    useState<DeviceResetRequest[]>(INITIAL_DEVICE_REQUESTS);

  const [staffList, setStaffList] = useState<Employee[]>(EMPLOYEES);
  const [okrs, setOkrs] = useState<OKRItem[]>(OKRS);
  const [boards, setBoards] = useState<BoardSummary[]>(BOARDS);
  const [crmContacts, setCrmContacts] = useState<CRMContact[]>(CRM_CONTACTS);
  const [participants, setParticipants] = useState<Participant[]>(PARTICIPANTS);
  const [participantsTotal, setParticipantsTotal] = useState<number>(809);
  const [workplanItems, setWorkplanItems] = useState<WorkplanItem[]>(WORKPLAN_ITEMS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>([]);
  const [attendanceExceptions, setAttendanceExceptions] = useState<AttendanceExceptionItem[]>([]);
  const [hrDocuments, setHrDocuments] = useState<HRDocumentItem[]>([]);
  const [hrAnnouncements, setHrAnnouncements] = useState<HRAnnouncementItem[]>([]);
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);
  const [reminderStatus, setReminderStatus] = useState<string>('Mon–Fri · 08:45 AM');
  const [biometricStatus, setBiometricStatus] = useState<string>('Checking...');

  const [shifts, setShifts] = useState<ShiftRecord[]>(INITIAL_SHIFTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);

  const [isLogTaskOpen, setLogTaskOpen] = useState(false);
  const [isDeviceModalOpen, setDeviceModalOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const hydrateLiveWorkspace = useCallback(async (userId: string, email: string) => {
    const profile = await fetchLiveProfile(userId);
    const fullName = profile?.full_name || email.split('@')[0] || 'Team Member';
    const parts = fullName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : fullName.slice(0, 2).toUpperCase();

    const roleStr = profile?.role || 'Staff';
    const isAdmin =
      ['super_admin', 'admin', 'hr', 'executive'].some((r) =>
        roleStr.toLowerCase().includes(r)
      ) || resolveAdminAccess({ email, position: roleStr });

    setUser({
      initials,
      name: fullName,
      email,
      role: roleStr.replace(/_/g, ' '),
      isAdmin,
      avatarUri: profile?.avatar_url || null,
    });
    setIsLiveConnected(true);

    // Sync live HQ coordinates & workspace modules in parallel
    const [
      hqLoc,
      liveStaff,
      liveOkrs,
      liveBoards,
      liveCrm,
      liveParts,
      liveWorkplan,
      liveLeaves,
      liveExceptions,
      liveDocs,
      liveNews,
    ] = await Promise.all([
      profile?.organization_id ? fetchLiveOfficeLocation(profile.organization_id) : Promise.resolve(null),
      fetchLiveStaff(),
      fetchLiveOKRs(),
      fetchLiveBoards(),
      fetchLiveCRM(),
      fetchLiveParticipants(),
      fetchLiveWorkplan(),
      fetchLiveLeaveRequests(profile?.organization_id),
      fetchLiveAttendanceExceptions(profile?.organization_id),
      fetchLiveHRDocuments(profile?.organization_id),
      fetchLiveHRAnnouncements(profile?.organization_id),
    ]);

    if (hqLoc) {
      setHqSettings((prev) => ({
        ...prev,
        latitude: hqLoc.latitude,
        longitude: hqLoc.longitude,
        radiusMeters: hqLoc.radius_meters || prev.radiusMeters,
      }));
    }
    if (liveStaff) setStaffList(liveStaff);
    if (liveOkrs) setOkrs(liveOkrs);
    if (liveBoards) setBoards(liveBoards);
    if (liveCrm) setCrmContacts(liveCrm);
    if (liveParts) {
      setParticipants(liveParts.items);
      setParticipantsTotal(liveParts.totalCount);
    }
    if (liveWorkplan) setWorkplanItems(liveWorkplan);
    if (liveLeaves) setLeaveRequests(liveLeaves);
    if (liveExceptions) setAttendanceExceptions(liveExceptions);
    if (liveDocs) setHrDocuments(liveDocs);
    if (liveNews) setHrAnnouncements(liveNews.filter((n) => n.isPublished));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [
          authRaw,
          clockMsRaw,
          clockDistRaw,
          devRaw,
          hqRaw,
          avatarRaw,
          pwRaw,
          adminRaw,
          shiftsRaw,
          tasksRaw,
          socialRaw,
          sessionRes,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.AUTH),
          AsyncStorage.getItem(STORAGE_KEYS.CLOCK_IN_MS),
          AsyncStorage.getItem(STORAGE_KEYS.CLOCK_IN_DIST),
          AsyncStorage.getItem(STORAGE_KEYS.DEVICE_NAME),
          AsyncStorage.getItem(STORAGE_KEYS.HQ_SETTINGS),
          AsyncStorage.getItem(STORAGE_KEYS.AVATAR_URI),
          AsyncStorage.getItem(STORAGE_KEYS.PASSWORD),
          AsyncStorage.getItem(STORAGE_KEYS.IS_ADMIN),
          AsyncStorage.getItem(STORAGE_KEYS.SHIFTS),
          AsyncStorage.getItem(STORAGE_KEYS.TASKS),
          AsyncStorage.getItem(STORAGE_KEYS.SOCIAL),
          isSupabaseConfigured ? supabase.auth.getSession() : Promise.resolve({ data: { session: null } }),
        ]);

        if (clockMsRaw) {
          const parsed = Number(clockMsRaw);
          if (!Number.isNaN(parsed) && parsed > 0) setClockInTimestamp(parsed);
        }
        if (clockDistRaw) {
          const parsed = Number(clockDistRaw);
          if (!Number.isNaN(parsed)) setClockInDistance(parsed);
        }
        if (devRaw) setDeviceName(devRaw);
        if (hqRaw) {
          const parsedHq = JSON.parse(hqRaw);
          if (typeof parsedHq?.latitude === 'number' && typeof parsedHq?.longitude === 'number') {
            setHqSettings({ ...DEFAULT_HQ_SETTINGS, ...parsedHq });
          }
        }
        if (pwRaw) setStoredPassword(pwRaw);
        if (shiftsRaw) setShifts(JSON.parse(shiftsRaw));
        if (tasksRaw) setTasks(JSON.parse(tasksRaw));
        if (socialRaw) setSocialPosts(JSON.parse(socialRaw));

        const liveSession = sessionRes?.data?.session;
        if (liveSession?.user) {
          setIsAuthenticated(true);
          await hydrateLiveWorkspace(
            liveSession.user.id,
            liveSession.user.email || DEFAULT_USER.email
          );
        } else if (!isSupabaseConfigured && authRaw === 'true') {
          setIsAuthenticated(true);
          if (avatarRaw || adminRaw !== null) {
            setUser((prev) => ({
              ...prev,
              avatarUri: avatarRaw || null,
              isAdmin: adminRaw === 'true' ? true : prev.isAdmin,
            }));
          }
        }
      } catch {
        // Ignore hydration errors
      } finally {
        setIsReady(true);
      }
    })();
  }, [hydrateLiveWorkspace]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const elapsedSeconds = clockInTimestamp
    ? Math.max(0, Math.floor((now.getTime() - clockInTimestamp) / 1000))
    : 0;

  const signIn = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        return { ok: false, message: 'Please enter your email and password.' };
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          return { ok: false, message: error.message };
        }
        if (data.user) {
          await hydrateLiveWorkspace(data.user.id, data.user.email || cleanEmail);
          setIsAuthenticated(true);
          await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true');
          return { ok: true };
        }
      }

      return { ok: false, message: 'Supabase is not configured.' };
    },
    [hydrateLiveWorkspace]
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      const cleanEmail = email.trim();
      if (!cleanEmail || !password || !fullName.trim()) {
        return { ok: false, message: 'Please enter your name, email, and password.' };
      }
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) return { ok: false, message: error.message };
        if (data.session?.user) {
          await hydrateLiveWorkspace(data.session.user.id, cleanEmail);
          setIsAuthenticated(true);
          return { ok: true };
        }
        return {
          ok: true,
          message: 'Account created. Check your email to confirm before signing in.',
        };
      }
      return { ok: false, message: 'Supabase is not configured.' };
    },
    [hydrateLiveWorkspace]
  );

  const signInDemo = useCallback(async () => {
    setIsLiveConnected(false);
    setUser(DEFAULT_USER);
    setIsAuthenticated(true);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true');
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsLiveConnected(false);
    setIsAuthenticated(false);
    setActiveModule('dashboard');
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'false');
  }, []);

  const updateAvatarUri = useCallback(async (uri: string | null) => {
    setUser((prev) => ({ ...prev, avatarUri: uri }));
    if (uri) {
      await AsyncStorage.setItem(STORAGE_KEYS.AVATAR_URI, uri);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.AVATAR_URI);
    }
  }, []);

  const changePassword = useCallback(
    async (current: string, next: string) => {
      if (!current.trim() || !next.trim()) {
        return { ok: false, message: 'Please fill in both password fields.' };
      }
      if (next.trim().length < 6) {
        return { ok: false, message: 'New password must be at least 6 characters.' };
      }
      if (isLiveConnected && isSupabaseConfigured) {
        const { error } = await supabase.auth.updateUser({ password: next.trim() });
        if (error) return { ok: false, message: error.message };
        return { ok: true, message: 'Password updated on your live ELIOP account.' };
      }
      if (current !== storedPassword && current !== '••••••••••') {
        return { ok: false, message: 'Current password is incorrect.' };
      }
      setStoredPassword(next.trim());
      await AsyncStorage.setItem(STORAGE_KEYS.PASSWORD, next.trim());
      return { ok: true, message: 'Password updated successfully.' };
    },
    [isLiveConnected, storedPassword]
  );

  const switchDemoRole = useCallback(async (isAdmin: boolean) => {
    setUser((prev) => ({ ...prev, isAdmin }));
    if (!isAdmin) {
      setActiveModule((curr) => (curr === 'admin' ? 'dashboard' : curr));
    }
    await AsyncStorage.setItem(STORAGE_KEYS.IS_ADMIN, String(isAdmin));
  }, []);

  const initiateClockInCheck = useCallback(async () => {
    setIsCheckingGeo(true);
    setGeoResult(null);

    const late = isAfterLateThreshold(new Date());
    const deduction = late ? hqSettings.lateDeductionNgn : 0;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGeoResult({
          status: 'permission_denied',
          message: `Location permission was denied. Enable GPS access to verify you are within ${hqSettings.radiusMeters} m of Enovate Lab HQ.`,
          estimatedLateDeduction: deduction,
          isLate: late,
        });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const distance = calculateDistanceMeters(
        position.coords.latitude,
        position.coords.longitude,
        hqSettings.latitude,
        hqSettings.longitude
      );

      if (distance <= hqSettings.radiusMeters) {
        setGeoResult({
          status: 'within_range',
          distanceMeters: distance,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          message: `Within range (${distance} m / ${hqSettings.radiusMeters} m radius)`,
          estimatedLateDeduction: deduction,
          isLate: late,
        });
      } else {
        setGeoResult({
          status: 'out_of_range',
          distanceMeters: distance,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          message: `Outside office geo-fence (${distance.toLocaleString()} m away · ${hqSettings.radiusMeters} m max)`,
          estimatedLateDeduction: deduction,
          isLate: late,
        });
      }
    } catch {
      setGeoResult({
        status: 'error',
        message: 'Unable to acquire GPS fix from this device. Check location services.',
        estimatedLateDeduction: deduction,
        isLate: late,
      });
    } finally {
      setIsCheckingGeo(false);
    }
  }, [hqSettings]);

  const setHqToCurrentLocation = useCallback(async () => {
    if (!user.isAdmin) return;
    setIsCheckingGeo(true);
    const late = isAfterLateThreshold(new Date());
    const deduction = late ? hqSettings.lateDeductionNgn : 0;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGeoResult({
          status: 'permission_denied',
          message: 'Location permission was denied. Enable GPS to set HQ to your current position.',
          estimatedLateDeduction: deduction,
          isLate: late,
        });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const updated: HQSettings = {
        ...hqSettings,
        latitude: Number(position.coords.latitude.toFixed(6)),
        longitude: Number(position.coords.longitude.toFixed(6)),
      };

      if (isLiveConnected) {
        await setLiveOfficeLocation(updated.latitude, updated.longitude, updated.radiusMeters).catch(
          () => {}
        );
      }

      setHqSettings(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.HQ_SETTINGS, JSON.stringify(updated));

      setGeoResult({
        status: 'within_range',
        distanceMeters: 0,
        latitude: updated.latitude,
        longitude: updated.longitude,
        message: `HQ updated to your current location (0 m / ${updated.radiusMeters} m radius)`,
        estimatedLateDeduction: deduction,
        isLate: late,
      });
    } catch {
      setGeoResult({
        status: 'error',
        message: 'Could not read GPS coordinates from this device.',
        estimatedLateDeduction: deduction,
        isLate: late,
      });
    } finally {
      setIsCheckingGeo(false);
    }
  }, [user.isAdmin, hqSettings, isLiveConnected]);

  const updateHqSettings = useCallback(
    async (partial: Partial<HQSettings>) => {
      if (!user.isAdmin) return;
      const updated = { ...hqSettings, ...partial };
      if (isLiveConnected) {
        await setLiveOfficeLocation(updated.latitude, updated.longitude, updated.radiusMeters).catch(
          () => {}
        );
      }
      setHqSettings(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.HQ_SETTINGS, JSON.stringify(updated));
    },
    [user.isAdmin, hqSettings, isLiveConnected]
  );

  useEffect(() => {
    if (isReady && isAuthenticated) {
      initiateClockInCheck();
    }
  }, [isReady, isAuthenticated, initiateClockInCheck]);

  const simulateWithinRangeCheck = useCallback(() => {
    const late = isAfterLateThreshold(new Date());
    const deduction = late ? hqSettings.lateDeductionNgn : 0;
    setGeoResult({
      status: 'within_range',
      distanceMeters: 47,
      message: `Within range (47 m / ${hqSettings.radiusMeters} m radius)`,
      estimatedLateDeduction: deduction,
      isLate: late,
    });
  }, [hqSettings]);

  const cancelGeoCheck = useCallback(() => {
    setGeoResult(null);
  }, []);

  const confirmClockIn = useCallback(async () => {
    const timestamp = Date.now();
    const dist = geoResult?.distanceMeters ?? 47;

    const bio = await promptBiometricVerify('Verify fingerprint to clock in');
    if (!bio.ok) {
      setGeoResult({
        status: 'error',
        distanceMeters: dist,
        message: bio.error || 'Fingerprint verification required.',
        estimatedLateDeduction: geoResult?.estimatedLateDeduction ?? 0,
        isLate: Boolean(geoResult?.isLate),
      });
      return;
    }

    if (isLiveConnected) {
      try {
        await liveAttendancePunch({
          action: 'in',
          lat: geoResult?.latitude ?? hqSettings.latitude,
          lng: geoResult?.longitude ?? hqSettings.longitude,
          deviceToken: deviceName,
        });
      } catch (err: any) {
        setGeoResult({
          status: 'error',
          distanceMeters: dist,
          message: err?.message || 'Clock-in rejected by Operations Hub server.',
          estimatedLateDeduction: geoResult?.estimatedLateDeduction ?? 0,
          isLate: Boolean(geoResult?.isLate),
        });
        return;
      }
    }
    setClockInTimestamp(timestamp);
    setClockInDistance(dist);
    setGeoResult(null);

    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.CLOCK_IN_MS, String(timestamp)),
      AsyncStorage.setItem(STORAGE_KEYS.CLOCK_IN_DIST, String(dist)),
    ]);
  }, [geoResult, isLiveConnected, hqSettings, deviceName]);

  const clockOut = useCallback(async () => {
    if (!clockInTimestamp) return;
    if (isLiveConnected) {
      await liveAttendancePunch({
        action: 'out',
        lat: hqSettings.latitude,
        lng: hqSettings.longitude,
        deviceToken: deviceName,
      }).catch(() => {});
    }
    const inDate = new Date(clockInTimestamp);
    const outDate = new Date();
    const late = isAfterLateThreshold(inDate);

    const newShift: ShiftRecord = {
      id: `sh-${Date.now()}`,
      dateLabel: outDate.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: late ? 'Late' : 'Present',
      clockIn: formatShortTime(inDate),
      clockOut: formatShortTime(outDate),
      deduction: late ? hqSettings.lateDeductionNgn : undefined,
      location: hqSettings.name,
      distanceMeters: clockInDistance ?? 47,
    };

    const updatedShifts = [newShift, ...shifts];
    setShifts(updatedShifts);
    setClockInTimestamp(null);
    setClockInDistance(null);

    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.CLOCK_IN_MS),
      AsyncStorage.removeItem(STORAGE_KEYS.CLOCK_IN_DIST),
      AsyncStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify(updatedShifts)),
    ]);
  }, [clockInTimestamp, clockInDistance, shifts, hqSettings, isLiveConnected, deviceName]);

  const updateDeviceName = useCallback(
    async (newName: string, reason?: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      if (!user.isAdmin) {
        const req: DeviceResetRequest = {
          id: `dr-${Date.now()}`,
          employeeName: user.name,
          employeeEmail: user.email,
          currentDevice: deviceName,
          requestedDevice: trimmed,
          reason: reason?.trim() || 'Device replacement',
          status: 'Pending',
          requestedAt: 'Just now',
        };
        setDeviceRequests((prev) => [req, ...prev]);
      }
      setDeviceName(trimmed);
      await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_NAME, trimmed);
    },
    [user, deviceName]
  );

  const reviewDeviceRequest = useCallback(
    (id: string, decision: 'Approved' | 'Rejected') => {
      if (!user.isAdmin) return;
      setDeviceRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: decision } : r))
      );
    },
    [user.isAdmin]
  );

  const toggleEmployeeAdmin = useCallback(
    (empId: string) => {
      if (!user.isAdmin) return;
      setStaffList((prev) =>
        prev.map((e) => (e.id === empId ? { ...e, isAdmin: !e.isAdmin } : e))
      );
    },
    [user.isAdmin]
  );

  const reviewLeave = useCallback(
    async (id: string, action: 'approve' | 'reject', reason?: string) => {
      if (!user.isAdmin) return;
      await reviewLiveLeaveRequest(id, action, reason);
      setLeaveRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: action === 'approve' ? 'approved' : 'rejected',
                reviewNotes: reason?.trim() || r.reviewNotes,
              }
            : r
        )
      );
    },
    [user.isAdmin]
  );

  const reviewException = useCallback(
    async (id: string, action: 'approve' | 'reject', reason?: string) => {
      if (!user.isAdmin) return;
      await reviewLiveAttendanceException(id, action, reason);
      setAttendanceExceptions((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: action === 'approve' ? 'approved' : 'rejected',
                reviewNotes: reason?.trim() || r.reviewNotes,
              }
            : r
        )
      );
    },
    [user.isAdmin]
  );

  const toggleWorkdayReminders = useCallback(async (enabled: boolean) => {
    setReminderEnabled(enabled);
    await AsyncStorage.setItem(STORAGE_KEYS.REMINDER_ON, String(enabled));
    if (enabled) {
      const res = await scheduleWorkdayReminders(8, 45);
      setReminderStatus(res.message);
    } else {
      await cancelWorkdayReminders();
      setReminderStatus('Reminders paused');
    }
  }, []);

  const triggerTestReminder = useCallback(async () => {
    const res = await sendTestReminderNow();
    setReminderStatus(res.message);
    return res.message;
  }, []);

  const testBiometricVerify = useCallback(async () => {
    const status = await getBiometricStatus();
    setBiometricStatus(status.label);
    if (!status.supported || !status.enrolled) {
      return status.label;
    }
    const res = await promptBiometricVerify('Verify ELIOP Fingerprint');
    return res.ok ? 'Fingerprint verified successfully.' : (res.error || 'Failed');
  }, []);

  useEffect(() => {
    getBiometricStatus()
      .then((s) => setBiometricStatus(s.label))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isReady && isAuthenticated && reminderEnabled) {
      scheduleWorkdayReminders(8, 45)
        .then((res) => setReminderStatus(res.message))
        .catch(() => {});
    }
  }, [isReady, isAuthenticated, reminderEnabled]);

  const addTask = useCallback(
    (task: Omit<TaskItem, 'id' | 'completed'>) => {
      const created: TaskItem = { ...task, id: `t-${Date.now()}`, completed: false };
      const updated = [created, ...tasks];
      setTasks(updated);
      AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated)).catch(() => {});
    },
    [tasks]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const updated = tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      setTasks(updated);
      AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated)).catch(() => {});
    },
    [tasks]
  );

  const addSocialPost = useCallback(
    (post: Omit<SocialPost, 'id'>) => {
      const created: SocialPost = { ...post, id: `sp-${Date.now()}` };
      const updated = [...socialPosts, created];
      setSocialPosts(updated);
      AsyncStorage.setItem(STORAGE_KEYS.SOCIAL, JSON.stringify(updated)).catch(() => {});
    },
    [socialPosts]
  );

  return (
    <EliopContext.Provider
      value={{
        isReady,
        isAuthenticated,
        isLiveConnected,
        user,
        activeModule,
        setActiveModule,
        signIn,
        signUp,
        signInDemo,
        signOut,
        updateAvatarUri,
        changePassword,
        switchDemoRole,
        clockInTimestamp,
        clockInDistance,
        elapsedSeconds,
        now,
        hqCoords: { latitude: hqSettings.latitude, longitude: hqSettings.longitude },
        hqSettings,
        isCheckingGeo,
        geoResult,
        initiateClockInCheck,
        setHqToCurrentLocation,
        updateHqSettings,
        simulateWithinRangeCheck,
        cancelGeoCheck,
        confirmClockIn,
        clockOut,
        deviceName,
        updateDeviceName,
        deviceRequests,
        reviewDeviceRequest,
        staffList,
        toggleEmployeeAdmin,
        okrs,
        boards,
        crmContacts,
        participants,
        participantsTotal,
        workplanItems,
        leaveRequests,
        attendanceExceptions,
        hrDocuments,
        hrAnnouncements,
        reviewLeave,
        reviewException,
        reminderEnabled,
        reminderStatus,
        biometricStatus,
        toggleWorkdayReminders,
        triggerTestReminder,
        testBiometricVerify,
        shifts,
        tasks,
        addTask,
        toggleTask,
        socialPosts,
        addSocialPost,
        isLogTaskOpen,
        setLogTaskOpen,
        isDeviceModalOpen,
        setDeviceModalOpen,
        isSearchOpen,
        setSearchOpen,
        isProfileOpen,
        setProfileOpen,
        selectedEmployee,
        setSelectedEmployee,
      }}
    >
      {children}
    </EliopContext.Provider>
  );
}

export function useEliop() {
  const ctx = useContext(EliopContext);
  if (!ctx) throw new Error('useEliop must be used within EliopProvider');
  return ctx;
}
