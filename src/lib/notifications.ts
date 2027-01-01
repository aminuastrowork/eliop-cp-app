import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHECKIN_CHANNEL_ID = 'attendance-reminders';
const REMINDER_TAG = 'eliop-workday-checkin';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHECKIN_CHANNEL_ID, {
    name: 'Workday Check-In Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
    enableVibrate: true,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await ensureAndroidChannel();
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleWorkdayReminders(
  hour = 8,
  minute = 45
): Promise<{ ok: boolean; count: number; message: string }> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      count: 0,
      message: 'Background push alarms are only supported on iOS and Android devices.',
    };
  }

  const granted = await requestNotificationPermission();
  if (!granted) {
    return {
      ok: false,
      count: 0,
      message: 'Notification permission denied. Enable notifications in Android Settings.',
    };
  }

  await cancelWorkdayReminders();

  // Expo weekday: 1 = Sunday, 2 = Monday ... 6 = Friday
  const weekdays = [2, 3, 4, 5, 6];
  for (const weekday of weekdays) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to Check In · Enovate Lab',
        body: 'Office hours start at 9:00 AM. Open ELIOP to clock in within the 100 m HQ radius.',
        sound: 'default',
        data: { tag: REMINDER_TAG, target: 'attendance' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour,
        minute,
        channelId: CHECKIN_CHANNEL_ID,
      },
    });
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return {
    ok: true,
    count: scheduled.length,
    message: `Scheduled Mon–Fri reminders at ${String(hour).padStart(2, '0')}:${String(
      minute
    ).padStart(2, '0')} (${scheduled.length} active triggers).`,
  };
}

export async function cancelWorkdayReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function sendTestReminderNow(): Promise<{ ok: boolean; message: string }> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      message: 'Test ring is available on iOS and Android builds.',
    };
  }
  const granted = await requestNotificationPermission();
  if (!granted) {
    return { ok: false, message: 'Notification permission is denied on this phone.' };
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'ELIOP Workday Reminder Test 🔔',
      body: 'Your 8:45 AM check-in reminder is configured with sound & vibration.',
      sound: 'default',
      data: { tag: REMINDER_TAG, target: 'attendance' },
    },
    trigger: null,
  });

  return { ok: true, message: 'Test notification triggered now.' };
}
