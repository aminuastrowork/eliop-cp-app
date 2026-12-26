import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  DeviceResetRequest,
  Employee,
  GeoCheckResult,
  HQSettings,
  ModuleId,
  ShiftRecord,
  SocialPost,
  TaskItem,
  UserProfile,
} from '../types/eliop';
import {
  DEFAULT_USER,
  EMPLOYEES,
  INITIAL_SHIFTS,
  INITIAL_SOCIAL_POSTS,
  INITIAL_TASKS,
} from '../data/mockData';
import {
  calculateDistanceMeters,
  ENOVATE_HQ,
  formatShortTime,
  isAfterLateThreshold,
} from '../utils/geo';
import { resolveAdminAccess } from '../utils/auth';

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
  user: UserProfile;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  signIn: (email?: string) => Promise<void>;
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

  // Staff Roles (Admin)
  staffList: Employee[];
  toggleEmployeeAdmin: (empId: string) => void;

  // Data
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

  const [shifts, setShifts] = useState<ShiftRecord[]>(INITIAL_SHIFTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);

  const [isLogTaskOpen, setLogTaskOpen] = useState(false);
  const [isDeviceModalOpen, setDeviceModalOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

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
        ]);

        if (authRaw === 'true') setIsAuthenticated(true);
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
        if (avatarRaw || adminRaw !== null) {
          setUser((prev) => ({
            ...prev,
            avatarUri: avatarRaw || null,
            isAdmin: adminRaw === 'true' ? true : prev.isAdmin,
          }));
        }
        if (pwRaw) setStoredPassword(pwRaw);
        if (shiftsRaw) setShifts(JSON.parse(shiftsRaw));
        if (tasksRaw) setTasks(JSON.parse(tasksRaw));
        if (socialRaw) setSocialPosts(JSON.parse(socialRaw));
      } catch {
        // Ignore hydration errors
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const elapsedSeconds = clockInTimestamp
    ? Math.max(0, Math.floor((now.getTime() - clockInTimestamp) / 1000))
    : 0;

  const signIn = useCallback(async (email?: string) => {
    if (email && email.trim()) {
      const clean = email.trim().toLowerCase();
      const matched = EMPLOYEES.find((e) => e.email.toLowerCase() === clean);
      if (matched) {
        const isAdminAccount = resolveAdminAccess({
          email: matched.email,
          department: matched.department,
          position: matched.position,
        });
        setUser((prev) => ({
          ...prev,
          initials: matched.initials,
          name: matched.name,
          email: matched.email,
          role: matched.position,
          isAdmin: isAdminAccount,
        }));
        await AsyncStorage.setItem(STORAGE_KEYS.IS_ADMIN, String(isAdminAccount));
      } else {
        const isAdminEmail = resolveAdminAccess({ email: email.trim() });
        setUser((prev) => ({ ...prev, email: email.trim(), isAdmin: isAdminEmail }));
        await AsyncStorage.setItem(STORAGE_KEYS.IS_ADMIN, String(isAdminEmail));
      }
    }
    setIsAuthenticated(true);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true');
  }, []);

  const signOut = useCallback(async () => {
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
      if (current !== storedPassword && current !== '••••••••••') {
        return { ok: false, message: 'Current password is incorrect.' };
      }
      setStoredPassword(next.trim());
      await AsyncStorage.setItem(STORAGE_KEYS.PASSWORD, next.trim());
      return { ok: true, message: 'Password updated successfully.' };
    },
    [storedPassword]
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
          message:
            `Location permission was denied. Enable GPS access to verify you are within ${hqSettings.radiusMeters} m of Enovate Lab HQ.`,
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
          message:
            'Location permission was denied. Enable browser/device location access to set HQ to your current position.',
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
  }, [user.isAdmin, hqSettings]);

  const updateHqSettings = useCallback(
    async (partial: Partial<HQSettings>) => {
      if (!user.isAdmin) return;
      const updated = { ...hqSettings, ...partial };
      setHqSettings(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.HQ_SETTINGS, JSON.stringify(updated));
    },
    [user.isAdmin, hqSettings]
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
    setClockInTimestamp(timestamp);
    setClockInDistance(dist);
    setGeoResult(null);

    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.CLOCK_IN_MS, String(timestamp)),
      AsyncStorage.setItem(STORAGE_KEYS.CLOCK_IN_DIST, String(dist)),
    ]);
  }, [geoResult]);

  const clockOut = useCallback(async () => {
    if (!clockInTimestamp) return;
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
  }, [clockInTimestamp, clockInDistance, shifts, hqSettings]);

  const updateDeviceName = useCallback(
    async (newName: string, reason?: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      if (user.isAdmin) {
        setDeviceName(trimmed);
        await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_NAME, trimmed);
      } else {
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
        setDeviceName(trimmed);
        await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_NAME, trimmed);
      }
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
        user,
        activeModule,
        setActiveModule,
        signIn,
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
