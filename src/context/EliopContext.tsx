import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  Employee,
  GeoCheckResult,
  ModuleId,
  ShiftRecord,
  SocialPost,
  TaskItem,
  UserProfile,
} from '../types/eliop';
import {
  DEFAULT_USER,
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

const STORAGE_KEYS = {
  AUTH: '@eliop/auth',
  CLOCK_IN_MS: '@eliop/clock_in_ms',
  CLOCK_IN_DIST: '@eliop/clock_in_dist',
  DEVICE_NAME: '@eliop/device_name',
  HQ_COORDS: '@eliop/hq_coords',
  SHIFTS: '@eliop/shifts',
  TASKS: '@eliop/tasks',
  SOCIAL: '@eliop/social_posts',
} as const;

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

  // Clock-in & Geo-fence
  clockInTimestamp: number | null;
  clockInDistance: number | null;
  elapsedSeconds: number;
  now: Date;
  // Geo-fence & HQ Coordinates
  hqCoords: { latitude: number; longitude: number };
  isCheckingGeo: boolean;
  geoResult: GeoCheckResult | null;
  initiateClockInCheck: () => Promise<void>;
  setHqToCurrentLocation: () => Promise<void>;
  simulateWithinRangeCheck: () => void;
  cancelGeoCheck: () => void;
  confirmClockIn: () => Promise<void>;
  clockOut: () => Promise<void>;

  // Device
  deviceName: string;
  updateDeviceName: (newName: string) => Promise<void>;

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
  selectedEmployee: Employee | null;
  setSelectedEmployee: (emp: Employee | null) => void;
}

const EliopContext = createContext<EliopContextValue | undefined>(undefined);

export function EliopProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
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
  const [hqCoords, setHqCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: ENOVATE_HQ.latitude,
    longitude: ENOVATE_HQ.longitude,
  });
  const [shifts, setShifts] = useState<ShiftRecord[]>(INITIAL_SHIFTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);

  const [isLogTaskOpen, setLogTaskOpen] = useState(false);
  const [isDeviceModalOpen, setDeviceModalOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Hydrate persisted state on mount
  useEffect(() => {
    (async () => {
      try {
        const [authRaw, clockMsRaw, clockDistRaw, devRaw, hqRaw, shiftsRaw, tasksRaw, socialRaw] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.AUTH),
            AsyncStorage.getItem(STORAGE_KEYS.CLOCK_IN_MS),
            AsyncStorage.getItem(STORAGE_KEYS.CLOCK_IN_DIST),
            AsyncStorage.getItem(STORAGE_KEYS.DEVICE_NAME),
            AsyncStorage.getItem(STORAGE_KEYS.HQ_COORDS),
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
            setHqCoords(parsedHq);
          }
        }
        if (shiftsRaw) setShifts(JSON.parse(shiftsRaw));
        if (tasksRaw) setTasks(JSON.parse(tasksRaw));
        if (socialRaw) setSocialPosts(JSON.parse(socialRaw));
      } catch {
        // Ignore hydration errors and fall back to defaults
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  // 1-second ticker for digital clock and live shift timer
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
      setUser((prev) => ({ ...prev, email: email.trim() }));
    }
    setIsAuthenticated(true);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'true');
  }, []);

  const signOut = useCallback(async () => {
    setIsAuthenticated(false);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH, 'false');
  }, []);

  const initiateClockInCheck = useCallback(async () => {
    setIsCheckingGeo(true);
    setGeoResult(null);

    const late = isAfterLateThreshold(new Date());
    const deduction = late ? ENOVATE_HQ.lateDeductionNgn : 0;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGeoResult({
          status: 'permission_denied',
          message:
            'Location permission was denied. Enable GPS access in your browser or device settings to verify you are within 100 m of Enovate Lab HQ.',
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
        hqCoords.latitude,
        hqCoords.longitude
      );

      if (distance <= ENOVATE_HQ.radiusMeters) {
        setGeoResult({
          status: 'within_range',
          distanceMeters: distance,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          message: `Within range (${distance} m / ${ENOVATE_HQ.radiusMeters} m radius)`,
          estimatedLateDeduction: deduction,
          isLate: late,
        });
      } else {
        setGeoResult({
          status: 'out_of_range',
          distanceMeters: distance,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          message: `Outside office geo-fence (${distance.toLocaleString()} m away · ${ENOVATE_HQ.radiusMeters} m max)`,
          estimatedLateDeduction: deduction,
          isLate: late,
        });
      }
    } catch {
      setGeoResult({
        status: 'error',
        message:
          'Unable to acquire GPS fix from this device. Check location services or use HQ verification fallback.',
        estimatedLateDeduction: deduction,
        isLate: late,
      });
    } finally {
      setIsCheckingGeo(false);
    }
  }, [hqCoords]);

  const setHqToCurrentLocation = useCallback(async () => {
    if (!user.isAdmin) {
      return;
    }
    setIsCheckingGeo(true);
    const late = isAfterLateThreshold(new Date());
    const deduction = late ? ENOVATE_HQ.lateDeductionNgn : 0;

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

      const nextHq = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setHqCoords(nextHq);
      await AsyncStorage.setItem(STORAGE_KEYS.HQ_COORDS, JSON.stringify(nextHq));

      setGeoResult({
        status: 'within_range',
        distanceMeters: 0,
        latitude: nextHq.latitude,
        longitude: nextHq.longitude,
        message: `HQ updated to your current location (0 m / ${ENOVATE_HQ.radiusMeters} m radius)`,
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
  }, [user.isAdmin]);

  // Run real GPS check once hydrated & authenticated
  useEffect(() => {
    if (isReady && isAuthenticated) {
      initiateClockInCheck();
    }
  }, [isReady, isAuthenticated, initiateClockInCheck]);

  const simulateWithinRangeCheck = useCallback(() => {
    const late = isAfterLateThreshold(new Date());
    const deduction = late ? ENOVATE_HQ.lateDeductionNgn : 0;
    setGeoResult({
      status: 'within_range',
      distanceMeters: 47,
      message: `Within range (47 m / ${ENOVATE_HQ.radiusMeters} m radius)`,
      estimatedLateDeduction: deduction,
      isLate: late,
    });
  }, []);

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
      deduction: late ? ENOVATE_HQ.lateDeductionNgn : undefined,
      location: ENOVATE_HQ.name,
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
  }, [clockInTimestamp, clockInDistance, shifts]);

  const updateDeviceName = useCallback(async (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setDeviceName(trimmed);
    await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_NAME, trimmed);
  }, []);

  const addTask = useCallback(
    (task: Omit<TaskItem, 'id' | 'completed'>) => {
      const created: TaskItem = {
        ...task,
        id: `t-${Date.now()}`,
        completed: false,
      };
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
        clockInTimestamp,
        clockInDistance,
        elapsedSeconds,
        now,
        hqCoords,
        isCheckingGeo,
        geoResult,
        initiateClockInCheck,
        setHqToCurrentLocation,
        simulateWithinRangeCheck,
        cancelGeoCheck,
        confirmClockIn,
        clockOut,
        deviceName,
        updateDeviceName,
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
